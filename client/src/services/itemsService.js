import { localDb } from '../db/dexieDb';
import { isSupabaseConfigured, supabase } from './supabaseClient';
import { validateItemInput } from '../utils/validators';

export { validateItemInput };

function isNavigatorOnline() {
  return typeof navigator === 'undefined' ? true : navigator.onLine;
}

function mapRemoteRowToLocal(row) {
  return {
    local_id: `remote_${row.id}`,
    remote_id: row.id,
    user_id: row.user_id,
    url: row.url || '',
    title: row.title || '',
    description: row.description || '',
    personal_note: row.personal_note || '',
    source: row.source || 'Web',
    is_favorite: Boolean(row.is_favorite),
    is_archived: Boolean(row.is_archived),
    created_at: row.created_at,
    updated_at: row.updated_at,
    sync_status: 'synced',
  };
}

function buildRemotePayload(item, userId) {
  return {
    user_id: userId,
    url: item.url || null,
    title: item.title,
    description: item.description || '',
    personal_note: item.personal_note || '',
    source: item.source || 'Web',
    is_favorite: Boolean(item.is_favorite),
    is_archived: Boolean(item.is_archived),
  };
}

function isNetworkFailure(error) {
  if (!isNavigatorOnline()) return true;
  const msg = (error?.message || '').toLowerCase();
  return (
    msg.includes('failed to fetch') ||
    msg.includes('networkerror') ||
    msg.includes('load failed') ||
    msg.includes('fetch')
  );
}

/**
 * Reads all saved items for a user from Dexie, ordered newest first.
 */
export async function getLocalSavedItems(userId) {
  if (!userId) return [];
  const rows = await localDb.saved_items.where('user_id').equals(userId).toArray();
  return rows.sort((a, b) => new Date(b.created_at) - new Date(a.created_at));
}

export async function getPendingSyncCount(userId) {
  if (!userId) return 0;
  const [pendingItems, pendingTags, pendingCols, pendingDeletes] =
    await Promise.all([
      localDb.saved_items
        .where('user_id')
        .equals(userId)
        .filter((item) => item.sync_status === 'pending')
        .count(),
      localDb.tags
        .where('user_id')
        .equals(userId)
        .filter((tag) => tag.sync_status === 'pending')
        .count(),
      localDb.collections
        .where('user_id')
        .equals(userId)
        .filter((col) => col.sync_status === 'pending')
        .count(),
      localDb.sync_queue
        .where('status')
        .equals('pending')
        .filter((entry) => entry.user_id === userId && entry.action === 'delete')
        .count(),
    ]);
  return pendingItems + pendingTags + pendingCols + pendingDeletes;
}

/**
 * Flushes pending local sync_queue mutations to Supabase and pulls latest items.
 */
export async function syncSavedItems(userId) {
  if (!userId || !isSupabaseConfigured || !supabase || !isNavigatorOnline()) {
    return {
      synced: false,
      items: await getLocalSavedItems(userId),
      pendingCount: await getPendingSyncCount(userId),
      error: null,
    };
  }

  const queueEntries = await localDb.sync_queue
    .where('status')
    .equals('pending')
    .filter((entry) => entry.entity_type === 'saved_items' && entry.user_id === userId)
    .sortBy('id');

  for (const entry of queueEntries) {
    try {
      if (entry.action === 'create') {
        const localItem = await localDb.saved_items.get(entry.entity_local_id);
        if (!localItem) {
          await localDb.sync_queue.delete(entry.id);
          continue;
        }

        const { data, error } = await supabase
          .from('saved_items')
          .insert(buildRemotePayload(localItem, userId))
          .select()
          .single();

        if (error) throw error;

        const syncedRow = mapRemoteRowToLocal(data);
        await localDb.transaction(
          'rw',
          localDb.saved_items,
          localDb.sync_queue,
          async () => {
            await localDb.saved_items.delete(localItem.local_id);
            await localDb.saved_items.put(syncedRow);
            await localDb.sync_queue.delete(entry.id);
          }
        );
      } else if (entry.action === 'update') {
        const localItem = await localDb.saved_items.get(entry.entity_local_id);
        if (!localItem || !localItem.remote_id) {
          await localDb.sync_queue.delete(entry.id);
          continue;
        }

        const { data, error } = await supabase
          .from('saved_items')
          .update(buildRemotePayload(localItem, userId))
          .eq('id', localItem.remote_id)
          .eq('user_id', userId)
          .select()
          .single();

        if (error) throw error;

        await localDb.saved_items.put({
          ...mapRemoteRowToLocal(data),
          local_id: localItem.local_id,
        });
        await localDb.sync_queue.delete(entry.id);
      } else if (entry.action === 'delete') {
        if (entry.remote_id) {
          const { error } = await supabase
            .from('saved_items')
            .delete()
            .eq('id', entry.remote_id)
            .eq('user_id', userId);
          if (error) throw error;
        }
        await localDb.sync_queue.delete(entry.id);
      }
    } catch (error) {
      if (isNetworkFailure(error)) {
        return {
          synced: false,
          items: await getLocalSavedItems(userId),
          pendingCount: await getPendingSyncCount(userId),
          error: null,
        };
      }
      return {
        synced: false,
        items: await getLocalSavedItems(userId),
        pendingCount: await getPendingSyncCount(userId),
        error: error.message || 'Failed to sync pending changes.',
      };
    }
  }

  const { data: remoteRows, error: fetchError } = await supabase
    .from('saved_items')
    .select('*')
    .eq('user_id', userId)
    .order('created_at', { ascending: false });

  if (fetchError) {
    return {
      synced: false,
      items: await getLocalSavedItems(userId),
      pendingCount: await getPendingSyncCount(userId),
      error: isNetworkFailure(fetchError)
        ? null
        : fetchError.message || 'Unable to fetch saved items from cloud.',
    };
  }

  const mappedRemote = (remoteRows || []).map(mapRemoteRowToLocal);

  await localDb.transaction('rw', localDb.saved_items, async () => {
    const pendingLocal = await localDb.saved_items
      .where('user_id')
      .equals(userId)
      .filter((item) => item.sync_status === 'pending')
      .toArray();

    await localDb.saved_items.where('user_id').equals(userId).delete();
    if (mappedRemote.length > 0) {
      await localDb.saved_items.bulkPut(mappedRemote);
    }
    if (pendingLocal.length > 0) {
      await localDb.saved_items.bulkPut(pendingLocal);
    }
  });

  return {
    synced: true,
    items: await getLocalSavedItems(userId),
    pendingCount: await getPendingSyncCount(userId),
    error: null,
  };
}

/**
 * Checks whether the same user already saved this normalized URL.
 */
async function findDuplicateUrl(userId, normalizedUrl, excludeLocalId = null) {
  if (!normalizedUrl) return null;
  const target = normalizedUrl.toLowerCase();
  const existing = await localDb.saved_items
    .where('user_id')
    .equals(userId)
    .filter(
      (item) =>
        item.local_id !== excludeLocalId &&
        (item.url || '').toLowerCase() === target
    )
    .first();
  return existing || null;
}

export async function createSavedItem(userId, rawInput) {
  if (!userId) {
    return { item: null, error: 'You must be signed in to save content.' };
  }

  const validation = validateItemInput(rawInput);
  if (!validation.valid) {
    return { item: null, error: validation.error };
  }

  const payload = validation.data;
  const duplicate = await findDuplicateUrl(userId, payload.url);
  if (duplicate) {
    return {
      item: null,
      error: `This URL is already saved as "${duplicate.title}".`,
    };
  }

  const now = new Date().toISOString();

  if (isSupabaseConfigured && supabase && isNavigatorOnline()) {
    const { data, error } = await supabase
      .from('saved_items')
      .insert(buildRemotePayload(payload, userId))
      .select()
      .single();

    if (!error && data) {
      const localItem = mapRemoteRowToLocal(data);
      await localDb.saved_items.put(localItem);
      return { item: localItem, error: null, offline: false };
    }

    if (error && !isNetworkFailure(error)) {
      return {
        item: null,
        error: error.message || 'Unable to save item to cloud.',
      };
    }
  }

  const localId = `local_${crypto.randomUUID()}`;
  const offlineItem = {
    local_id: localId,
    remote_id: null,
    user_id: userId,
    ...payload,
    created_at: now,
    updated_at: now,
    sync_status: 'pending',
  };

  await localDb.transaction(
    'rw',
    localDb.saved_items,
    localDb.sync_queue,
    async () => {
      await localDb.saved_items.put(offlineItem);
      await localDb.sync_queue.add({
        entity_type: 'saved_items',
        entity_local_id: localId,
        remote_id: null,
        user_id: userId,
        action: 'create',
        created_at: now,
        status: 'pending',
      });
    }
  );

  return { item: offlineItem, error: null, offline: true };
}

export async function updateSavedItem(userId, localId, rawInput) {
  if (!userId || !localId) {
    return { item: null, error: 'Invalid item reference.' };
  }

  const existing = await localDb.saved_items.get(localId);
  if (!existing || existing.user_id !== userId) {
    return { item: null, error: 'Saved item not found.' };
  }

  const mergedInput = {
    ...existing,
    ...rawInput,
  };

  const validation = validateItemInput(mergedInput);
  if (!validation.valid) {
    return { item: null, error: validation.error };
  }

  const payload = validation.data;
  const duplicate = await findDuplicateUrl(userId, payload.url, localId);
  if (duplicate) {
    return {
      item: null,
      error: `Another saved item already uses this URL ("${duplicate.title}").`,
    };
  }

  const now = new Date().toISOString();

  if (existing.remote_id && isSupabaseConfigured && supabase && isNavigatorOnline()) {
    const { data, error } = await supabase
      .from('saved_items')
      .update(buildRemotePayload(payload, userId))
      .eq('id', existing.remote_id)
      .eq('user_id', userId)
      .select()
      .single();

    if (!error && data) {
      const updated = {
        ...mapRemoteRowToLocal(data),
        local_id: existing.local_id,
      };
      await localDb.saved_items.put(updated);
      return { item: updated, error: null, offline: false };
    }

    if (error && !isNetworkFailure(error)) {
      return {
        item: null,
        error: error.message || 'Unable to update item.',
      };
    }
  }

  const updatedLocal = {
    ...existing,
    ...payload,
    updated_at: now,
    sync_status: 'pending',
  };

  await localDb.transaction(
    'rw',
    localDb.saved_items,
    localDb.sync_queue,
    async () => {
      await localDb.saved_items.put(updatedLocal);
      if (existing.remote_id) {
        const alreadyQueued = await localDb.sync_queue
          .where('entity_local_id')
          .equals(localId)
          .filter((e) => e.status === 'pending' && e.action === 'update')
          .first();

        if (!alreadyQueued) {
          await localDb.sync_queue.add({
            entity_type: 'saved_items',
            entity_local_id: localId,
            remote_id: existing.remote_id,
            user_id: userId,
            action: 'update',
            created_at: now,
            status: 'pending',
          });
        }
      }
    }
  );

  return { item: updatedLocal, error: null, offline: true };
}

export async function deleteSavedItem(userId, localId) {
  if (!userId || !localId) {
    return { error: 'Invalid item reference.' };
  }

  const existing = await localDb.saved_items.get(localId);
  if (!existing || existing.user_id !== userId) {
    return { error: 'Saved item not found.' };
  }

  if (existing.remote_id && isSupabaseConfigured && supabase && isNavigatorOnline()) {
    const { error } = await supabase
      .from('saved_items')
      .delete()
      .eq('id', existing.remote_id)
      .eq('user_id', userId);

    if (!error) {
      await localDb.transaction(
        'rw',
        localDb.saved_items,
        localDb.sync_queue,
        async () => {
          await localDb.saved_items.delete(localId);
          await localDb.sync_queue
            .where('entity_local_id')
            .equals(localId)
            .delete();
        }
      );
      return { error: null, offline: false };
    }

    if (!isNetworkFailure(error)) {
      return { error: error.message || 'Unable to delete item.' };
    }
  }

  await localDb.transaction(
    'rw',
    localDb.saved_items,
    localDb.sync_queue,
    async () => {
      await localDb.saved_items.delete(localId);
      await localDb.sync_queue.where('entity_local_id').equals(localId).delete();

      if (existing.remote_id) {
        await localDb.sync_queue.add({
          entity_type: 'saved_items',
          entity_local_id: localId,
          remote_id: existing.remote_id,
          user_id: userId,
          action: 'delete',
          created_at: new Date().toISOString(),
          status: 'pending',
        });
      }
    }
  );

  return { error: null, offline: true };
}
