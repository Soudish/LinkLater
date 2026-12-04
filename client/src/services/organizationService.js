import { localDb } from '../db/dexieDb';
import { isSupabaseConfigured, supabase } from './supabaseClient';
import { getLocalSavedItems } from './itemsService';

function isNavigatorOnline() {
  return typeof navigator === 'undefined' ? true : navigator.onLine;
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

function mapRemoteTag(row) {
  return {
    local_id: `remote_tag_${row.id}`,
    remote_id: row.id,
    user_id: row.user_id,
    name: row.name,
    created_at: row.created_at,
    sync_status: 'synced',
  };
}

function mapRemoteCollection(row) {
  return {
    local_id: `remote_col_${row.id}`,
    remote_id: row.id,
    user_id: row.user_id,
    name: row.name,
    description: row.description || '',
    created_at: row.created_at,
    updated_at: row.updated_at,
    sync_status: 'synced',
  };
}

export async function getLocalOrganizationData(userId) {
  if (!userId) {
    return {
      tags: [],
      collections: [],
      itemTags: [],
      collectionItems: [],
    };
  }

  const [tags, collections, items] = await Promise.all([
    localDb.tags.where('user_id').equals(userId).toArray(),
    localDb.collections.where('user_id').equals(userId).toArray(),
    getLocalSavedItems(userId),
  ]);

  const itemIds = new Set(items.map((i) => i.local_id));
  const tagIds = new Set(tags.map((t) => t.local_id));
  const colIds = new Set(collections.map((c) => c.local_id));

  const [allItemTags, allCollectionItems] = await Promise.all([
    localDb.item_tags.toArray(),
    localDb.collection_items.toArray(),
  ]);

  return {
    tags: tags.sort((a, b) => a.name.localeCompare(b.name)),
    collections: collections.sort((a, b) => a.name.localeCompare(b.name)),
    itemTags: allItemTags.filter(
      (link) => itemIds.has(link.item_local_id) && tagIds.has(link.tag_local_id)
    ),
    collectionItems: allCollectionItems.filter(
      (link) =>
        colIds.has(link.collection_local_id) && itemIds.has(link.item_local_id)
    ),
  };
}

/**
 * Syncs tags, collections, and junction links (item_tags, collection_items)
 * between Dexie and Supabase PostgreSQL.
 */
export async function syncOrganizationData(userId) {
  if (!userId || !isSupabaseConfigured || !supabase || !isNavigatorOnline()) {
    return {
      synced: false,
      ...(await getLocalOrganizationData(userId)),
      error: null,
    };
  }

  // 1. Flush pending tag & collection queue entries
  const orgEntries = await localDb.sync_queue
    .where('status')
    .equals('pending')
    .filter(
      (entry) =>
        entry.user_id === userId &&
        (entry.entity_type === 'tags' || entry.entity_type === 'collections')
    )
    .sortBy('id');

  for (const entry of orgEntries) {
    try {
      if (entry.entity_type === 'tags') {
        if (entry.action === 'create') {
          const localTag = await localDb.tags.get(entry.entity_local_id);
          if (!localTag) {
            await localDb.sync_queue.delete(entry.id);
            continue;
          }
          const { data, error } = await supabase
            .from('tags')
            .insert({ user_id: userId, name: localTag.name })
            .select()
            .single();
          if (error) throw error;
          const synced = mapRemoteTag(data);
          await localDb.transaction(
            'rw',
            localDb.tags,
            localDb.item_tags,
            localDb.sync_queue,
            async () => {
              const links = await localDb.item_tags
                .where('tag_local_id')
                .equals(localTag.local_id)
                .toArray();
              await localDb.item_tags
                .where('tag_local_id')
                .equals(localTag.local_id)
                .delete();
              if (links.length > 0) {
                await localDb.item_tags.bulkPut(
                  links.map((l) => ({
                    item_local_id: l.item_local_id,
                    tag_local_id: synced.local_id,
                  }))
                );
              }
              await localDb.tags.delete(localTag.local_id);
              await localDb.tags.put(synced);
              await localDb.sync_queue.delete(entry.id);
            }
          );
        } else if (entry.action === 'update') {
          const localTag = await localDb.tags.get(entry.entity_local_id);
          if (!localTag?.remote_id) {
            await localDb.sync_queue.delete(entry.id);
            continue;
          }
          const { data, error } = await supabase
            .from('tags')
            .update({ name: localTag.name })
            .eq('id', localTag.remote_id)
            .eq('user_id', userId)
            .select()
            .single();
          if (error) throw error;
          await localDb.tags.put({
            ...mapRemoteTag(data),
            local_id: localTag.local_id,
          });
          await localDb.sync_queue.delete(entry.id);
        } else if (entry.action === 'delete') {
          if (entry.remote_id) {
            const { error } = await supabase
              .from('tags')
              .delete()
              .eq('id', entry.remote_id)
              .eq('user_id', userId);
            if (error) throw error;
          }
          await localDb.sync_queue.delete(entry.id);
        }
      }

      if (entry.entity_type === 'collections') {
        if (entry.action === 'create') {
          const localCol = await localDb.collections.get(entry.entity_local_id);
          if (!localCol) {
            await localDb.sync_queue.delete(entry.id);
            continue;
          }
          const { data, error } = await supabase
            .from('collections')
            .insert({
              user_id: userId,
              name: localCol.name,
              description: localCol.description || '',
            })
            .select()
            .single();
          if (error) throw error;
          const synced = mapRemoteCollection(data);
          await localDb.transaction(
            'rw',
            localDb.collections,
            localDb.collection_items,
            localDb.sync_queue,
            async () => {
              const links = await localDb.collection_items
                .where('collection_local_id')
                .equals(localCol.local_id)
                .toArray();
              await localDb.collection_items
                .where('collection_local_id')
                .equals(localCol.local_id)
                .delete();
              if (links.length > 0) {
                await localDb.collection_items.bulkPut(
                  links.map((l) => ({
                    collection_local_id: synced.local_id,
                    item_local_id: l.item_local_id,
                  }))
                );
              }
              await localDb.collections.delete(localCol.local_id);
              await localDb.collections.put(synced);
              await localDb.sync_queue.delete(entry.id);
            }
          );
        } else if (entry.action === 'update') {
          const localCol = await localDb.collections.get(entry.entity_local_id);
          if (!localCol?.remote_id) {
            await localDb.sync_queue.delete(entry.id);
            continue;
          }
          const { data, error } = await supabase
            .from('collections')
            .update({
              name: localCol.name,
              description: localCol.description || '',
            })
            .eq('id', localCol.remote_id)
            .eq('user_id', userId)
            .select()
            .single();
          if (error) throw error;
          await localDb.collections.put({
            ...mapRemoteCollection(data),
            local_id: localCol.local_id,
          });
          await localDb.sync_queue.delete(entry.id);
        } else if (entry.action === 'delete') {
          if (entry.remote_id) {
            const { error } = await supabase
              .from('collections')
              .delete()
              .eq('id', entry.remote_id)
              .eq('user_id', userId);
            if (error) throw error;
          }
          await localDb.sync_queue.delete(entry.id);
        }
      }
    } catch (error) {
      if (isNetworkFailure(error)) {
        return {
          synced: false,
          ...(await getLocalOrganizationData(userId)),
          error: null,
        };
      }
      return {
        synced: false,
        ...(await getLocalOrganizationData(userId)),
        error: error.message || 'Failed to sync tags or collections.',
      };
    }
  }

  // 2. Pull fresh tags, collections, and junction tables from Supabase
  const [tagsRes, colsRes, itemTagsRes, colItemsRes] = await Promise.all([
    supabase
      .from('tags')
      .select('*')
      .eq('user_id', userId)
      .order('name', { ascending: true }),
    supabase
      .from('collections')
      .select('*')
      .eq('user_id', userId)
      .order('name', { ascending: true }),
    supabase.from('item_tags').select('item_id, tag_id'),
    supabase.from('collection_items').select('collection_id, item_id'),
  ]);

  const firstError =
    tagsRes.error || colsRes.error || itemTagsRes.error || colItemsRes.error;
  if (firstError) {
    return {
      synced: false,
      ...(await getLocalOrganizationData(userId)),
      error: isNetworkFailure(firstError)
        ? null
        : firstError.message || 'Failed to load tags and collections.',
    };
  }

  const remoteTags = (tagsRes.data || []).map(mapRemoteTag);
  const remoteCols = (colsRes.data || []).map(mapRemoteCollection);

  const localItems = await getLocalSavedItems(userId);
  const itemLocalByRemoteId = new Map(
    localItems
      .filter((i) => i.remote_id != null)
      .map((i) => [String(i.remote_id), i.local_id])
  );
  const tagLocalByRemoteId = new Map(
    remoteTags.map((t) => [String(t.remote_id), t.local_id])
  );
  const colLocalByRemoteId = new Map(
    remoteCols.map((c) => [String(c.remote_id), c.local_id])
  );

  const mappedItemTags = (itemTagsRes.data || [])
    .map((row) => ({
      item_local_id: itemLocalByRemoteId.get(String(row.item_id)),
      tag_local_id: tagLocalByRemoteId.get(String(row.tag_id)),
    }))
    .filter((link) => link.item_local_id && link.tag_local_id);

  const mappedColItems = (colItemsRes.data || [])
    .map((row) => ({
      collection_local_id: colLocalByRemoteId.get(String(row.collection_id)),
      item_local_id: itemLocalByRemoteId.get(String(row.item_id)),
    }))
    .filter((link) => link.collection_local_id && link.item_local_id);

  await localDb.transaction(
    'rw',
    localDb.tags,
    localDb.collections,
    localDb.item_tags,
    localDb.collection_items,
    async () => {
      const pendingTags = await localDb.tags
        .where('user_id')
        .equals(userId)
        .filter((t) => t.sync_status === 'pending')
        .toArray();
      const pendingCols = await localDb.collections
        .where('user_id')
        .equals(userId)
        .filter((c) => c.sync_status === 'pending')
        .toArray();

      await localDb.tags.where('user_id').equals(userId).delete();
      if (remoteTags.length > 0) await localDb.tags.bulkPut(remoteTags);
      if (pendingTags.length > 0) await localDb.tags.bulkPut(pendingTags);

      await localDb.collections.where('user_id').equals(userId).delete();
      if (remoteCols.length > 0) await localDb.collections.bulkPut(remoteCols);
      if (pendingCols.length > 0) await localDb.collections.bulkPut(pendingCols);

      const userItemIds = localItems.map((i) => i.local_id);
      if (userItemIds.length > 0) {
        await localDb.item_tags.where('item_local_id').anyOf(userItemIds).delete();
        await localDb.collection_items
          .where('item_local_id')
          .anyOf(userItemIds)
          .delete();
      }

      if (mappedItemTags.length > 0) {
        await localDb.item_tags.bulkPut(mappedItemTags);
      }
      if (mappedColItems.length > 0) {
        await localDb.collection_items.bulkPut(mappedColItems);
      }
    }
  );

  return {
    synced: true,
    ...(await getLocalOrganizationData(userId)),
    error: null,
  };
}

// ============================================================
// Tag CRUD
// ============================================================

export async function createTag(userId, rawName) {
  const name = (rawName || '').trim();
  if (!userId) return { tag: null, error: 'Not authenticated.' };
  if (!name) return { tag: null, error: 'Tag name is required.' };
  if (name.length > 100) {
    return { tag: null, error: 'Tag name must be 100 characters or fewer.' };
  }

  const existing = await localDb.tags
    .where('user_id')
    .equals(userId)
    .filter((t) => t.name.toLowerCase() === name.toLowerCase())
    .first();

  if (existing) {
    return { tag: null, error: `Tag "${existing.name}" already exists.` };
  }

  if (isSupabaseConfigured && supabase && isNavigatorOnline()) {
    const { data, error } = await supabase
      .from('tags')
      .insert({ user_id: userId, name })
      .select()
      .single();

    if (!error && data) {
      const localTag = mapRemoteTag(data);
      await localDb.tags.put(localTag);
      return { tag: localTag, error: null };
    }
    if (error && !isNetworkFailure(error)) {
      return { tag: null, error: error.message || 'Unable to create tag.' };
    }
  }

  const now = new Date().toISOString();
  const localTag = {
    local_id: `local_tag_${crypto.randomUUID()}`,
    remote_id: null,
    user_id: userId,
    name,
    created_at: now,
    sync_status: 'pending',
  };

  await localDb.transaction('rw', localDb.tags, localDb.sync_queue, async () => {
    await localDb.tags.put(localTag);
    await localDb.sync_queue.add({
      entity_type: 'tags',
      entity_local_id: localTag.local_id,
      remote_id: null,
      user_id: userId,
      action: 'create',
      created_at: now,
      status: 'pending',
    });
  });

  return { tag: localTag, error: null };
}

export async function renameTag(userId, tagLocalId, rawName) {
  const name = (rawName || '').trim();
  if (!userId || !tagLocalId) return { tag: null, error: 'Invalid tag.' };
  if (!name) return { tag: null, error: 'Tag name is required.' };
  if (name.length > 100) {
    return { tag: null, error: 'Tag name must be 100 characters or fewer.' };
  }

  const existing = await localDb.tags.get(tagLocalId);
  if (!existing || existing.user_id !== userId) {
    return { tag: null, error: 'Tag not found.' };
  }

  const duplicate = await localDb.tags
    .where('user_id')
    .equals(userId)
    .filter(
      (t) =>
        t.local_id !== tagLocalId && t.name.toLowerCase() === name.toLowerCase()
    )
    .first();

  if (duplicate) {
    return { tag: null, error: `Tag "${duplicate.name}" already exists.` };
  }

  if (existing.remote_id && isSupabaseConfigured && supabase && isNavigatorOnline()) {
    const { data, error } = await supabase
      .from('tags')
      .update({ name })
      .eq('id', existing.remote_id)
      .eq('user_id', userId)
      .select()
      .single();

    if (!error && data) {
      const updated = { ...mapRemoteTag(data), local_id: existing.local_id };
      await localDb.tags.put(updated);
      return { tag: updated, error: null };
    }
    if (error && !isNetworkFailure(error)) {
      return { tag: null, error: error.message || 'Unable to rename tag.' };
    }
  }

  const updatedLocal = { ...existing, name, sync_status: 'pending' };
  await localDb.transaction('rw', localDb.tags, localDb.sync_queue, async () => {
    await localDb.tags.put(updatedLocal);
    if (existing.remote_id) {
      await localDb.sync_queue.add({
        entity_type: 'tags',
        entity_local_id: tagLocalId,
        remote_id: existing.remote_id,
        user_id: userId,
        action: 'update',
        created_at: new Date().toISOString(),
        status: 'pending',
      });
    }
  });

  return { tag: updatedLocal, error: null };
}

export async function deleteTag(userId, tagLocalId) {
  const existing = await localDb.tags.get(tagLocalId);
  if (!existing || existing.user_id !== userId) {
    return { error: 'Tag not found.' };
  }

  if (existing.remote_id && isSupabaseConfigured && supabase && isNavigatorOnline()) {
    const { error } = await supabase
      .from('tags')
      .delete()
      .eq('id', existing.remote_id)
      .eq('user_id', userId);
    if (error && !isNetworkFailure(error)) {
      return { error: error.message || 'Unable to delete tag.' };
    }
  }

  await localDb.transaction(
    'rw',
    localDb.tags,
    localDb.item_tags,
    localDb.sync_queue,
    async () => {
      await localDb.item_tags.where('tag_local_id').equals(tagLocalId).delete();
      await localDb.tags.delete(tagLocalId);
      await localDb.sync_queue.where('entity_local_id').equals(tagLocalId).delete();
      if (existing.remote_id && !isNavigatorOnline()) {
        await localDb.sync_queue.add({
          entity_type: 'tags',
          entity_local_id: tagLocalId,
          remote_id: existing.remote_id,
          user_id: userId,
          action: 'delete',
          created_at: new Date().toISOString(),
          status: 'pending',
        });
      }
    }
  );

  return { error: null };
}

// ============================================================
// Collection CRUD
// ============================================================

export async function createCollection(userId, { name: rawName, description }) {
  const name = (rawName || '').trim();
  const cleanDesc = (description || '').trim();
  if (!userId) return { collection: null, error: 'Not authenticated.' };
  if (!name) return { collection: null, error: 'Collection name is required.' };
  if (name.length > 150) {
    return {
      collection: null,
      error: 'Collection name must be 150 characters or fewer.',
    };
  }

  const existing = await localDb.collections
    .where('user_id')
    .equals(userId)
    .filter((c) => c.name.toLowerCase() === name.toLowerCase())
    .first();

  if (existing) {
    return {
      collection: null,
      error: `Collection "${existing.name}" already exists.`,
    };
  }

  if (isSupabaseConfigured && supabase && isNavigatorOnline()) {
    const { data, error } = await supabase
      .from('collections')
      .insert({ user_id: userId, name, description: cleanDesc })
      .select()
      .single();

    if (!error && data) {
      const localCol = mapRemoteCollection(data);
      await localDb.collections.put(localCol);
      return { collection: localCol, error: null };
    }
    if (error && !isNetworkFailure(error)) {
      return {
        collection: null,
        error: error.message || 'Unable to create collection.',
      };
    }
  }

  const now = new Date().toISOString();
  const localCol = {
    local_id: `local_col_${crypto.randomUUID()}`,
    remote_id: null,
    user_id: userId,
    name,
    description: cleanDesc,
    created_at: now,
    updated_at: now,
    sync_status: 'pending',
  };

  await localDb.transaction(
    'rw',
    localDb.collections,
    localDb.sync_queue,
    async () => {
      await localDb.collections.put(localCol);
      await localDb.sync_queue.add({
        entity_type: 'collections',
        entity_local_id: localCol.local_id,
        remote_id: null,
        user_id: userId,
        action: 'create',
        created_at: now,
        status: 'pending',
      });
    }
  );

  return { collection: localCol, error: null };
}

export async function updateCollection(
  userId,
  colLocalId,
  { name: rawName, description }
) {
  const name = (rawName || '').trim();
  const cleanDesc = (description || '').trim();
  if (!userId || !colLocalId) {
    return { collection: null, error: 'Invalid collection.' };
  }
  if (!name) return { collection: null, error: 'Collection name is required.' };
  if (name.length > 150) {
    return {
      collection: null,
      error: 'Collection name must be 150 characters or fewer.',
    };
  }

  const existing = await localDb.collections.get(colLocalId);
  if (!existing || existing.user_id !== userId) {
    return { collection: null, error: 'Collection not found.' };
  }

  const duplicate = await localDb.collections
    .where('user_id')
    .equals(userId)
    .filter(
      (c) =>
        c.local_id !== colLocalId && c.name.toLowerCase() === name.toLowerCase()
    )
    .first();

  if (duplicate) {
    return {
      collection: null,
      error: `Collection "${duplicate.name}" already exists.`,
    };
  }

  if (existing.remote_id && isSupabaseConfigured && supabase && isNavigatorOnline()) {
    const { data, error } = await supabase
      .from('collections')
      .update({ name, description: cleanDesc })
      .eq('id', existing.remote_id)
      .eq('user_id', userId)
      .select()
      .single();

    if (!error && data) {
      const updated = {
        ...mapRemoteCollection(data),
        local_id: existing.local_id,
      };
      await localDb.collections.put(updated);
      return { collection: updated, error: null };
    }
    if (error && !isNetworkFailure(error)) {
      return {
        collection: null,
        error: error.message || 'Unable to update collection.',
      };
    }
  }

  const updatedLocal = {
    ...existing,
    name,
    description: cleanDesc,
    updated_at: new Date().toISOString(),
    sync_status: 'pending',
  };

  await localDb.transaction(
    'rw',
    localDb.collections,
    localDb.sync_queue,
    async () => {
      await localDb.collections.put(updatedLocal);
      if (existing.remote_id) {
        await localDb.sync_queue.add({
          entity_type: 'collections',
          entity_local_id: colLocalId,
          remote_id: existing.remote_id,
          user_id: userId,
          action: 'update',
          created_at: new Date().toISOString(),
          status: 'pending',
        });
      }
    }
  );

  return { collection: updatedLocal, error: null };
}

export async function deleteCollection(userId, colLocalId) {
  const existing = await localDb.collections.get(colLocalId);
  if (!existing || existing.user_id !== userId) {
    return { error: 'Collection not found.' };
  }

  if (existing.remote_id && isSupabaseConfigured && supabase && isNavigatorOnline()) {
    const { error } = await supabase
      .from('collections')
      .delete()
      .eq('id', existing.remote_id)
      .eq('user_id', userId);
    if (error && !isNetworkFailure(error)) {
      return { error: error.message || 'Unable to delete collection.' };
    }
  }

  await localDb.transaction(
    'rw',
    localDb.collections,
    localDb.collection_items,
    localDb.sync_queue,
    async () => {
      await localDb.collection_items
        .where('collection_local_id')
        .equals(colLocalId)
        .delete();
      await localDb.collections.delete(colLocalId);
      await localDb.sync_queue.where('entity_local_id').equals(colLocalId).delete();
      if (existing.remote_id && !isNavigatorOnline()) {
        await localDb.sync_queue.add({
          entity_type: 'collections',
          entity_local_id: colLocalId,
          remote_id: existing.remote_id,
          user_id: userId,
          action: 'delete',
          created_at: new Date().toISOString(),
          status: 'pending',
        });
      }
    }
  );

  return { error: null };
}

// ============================================================
// Item <-> Tag & Item <-> Collection Assignments
// ============================================================

export async function setTagsForItem(userId, itemLocalId, tagLocalIds) {
  const uniqueTagIds = [...new Set(tagLocalIds || [])];
  const item = await localDb.saved_items.get(itemLocalId);
  if (!item || item.user_id !== userId) {
    return { error: 'Saved item not found.' };
  }

  const tags = await Promise.all(uniqueTagIds.map((id) => localDb.tags.get(id)));
  const validTags = tags.filter((t) => t && t.user_id === userId);

  if (
    item.remote_id &&
    isSupabaseConfigured &&
    supabase &&
    isNavigatorOnline() &&
    validTags.every((t) => t.remote_id != null)
  ) {
    const { error: delError } = await supabase
      .from('item_tags')
      .delete()
      .eq('item_id', item.remote_id);

    if (delError && !isNetworkFailure(delError)) {
      return { error: delError.message || 'Unable to update item tags.' };
    }

    if (validTags.length > 0) {
      const { error: insError } = await supabase.from('item_tags').insert(
        validTags.map((t) => ({
          item_id: item.remote_id,
          tag_id: t.remote_id,
        }))
      );
      if (insError && !isNetworkFailure(insError)) {
        return { error: insError.message || 'Unable to assign tags.' };
      }
    }
  }

  await localDb.transaction('rw', localDb.item_tags, async () => {
    await localDb.item_tags.where('item_local_id').equals(itemLocalId).delete();
    if (validTags.length > 0) {
      await localDb.item_tags.bulkPut(
        validTags.map((t) => ({
          item_local_id: itemLocalId,
          tag_local_id: t.local_id,
        }))
      );
    }
  });

  return { error: null };
}

export async function setCollectionsForItem(userId, itemLocalId, colLocalIds) {
  const uniqueColIds = [...new Set(colLocalIds || [])];
  const item = await localDb.saved_items.get(itemLocalId);
  if (!item || item.user_id !== userId) {
    return { error: 'Saved item not found.' };
  }

  const cols = await Promise.all(
    uniqueColIds.map((id) => localDb.collections.get(id))
  );
  const validCols = cols.filter((c) => c && c.user_id === userId);

  if (
    item.remote_id &&
    isSupabaseConfigured &&
    supabase &&
    isNavigatorOnline() &&
    validCols.every((c) => c.remote_id != null)
  ) {
    const { error: delError } = await supabase
      .from('collection_items')
      .delete()
      .eq('item_id', item.remote_id);

    if (delError && !isNetworkFailure(delError)) {
      return {
        error: delError.message || 'Unable to update item collections.',
      };
    }

    if (validCols.length > 0) {
      const { error: insError } = await supabase.from('collection_items').insert(
        validCols.map((c) => ({
          collection_id: c.remote_id,
          item_id: item.remote_id,
        }))
      );
      if (insError && !isNetworkFailure(insError)) {
        return {
          error: insError.message || 'Unable to assign collections.',
        };
      }
    }
  }

  await localDb.transaction('rw', localDb.collection_items, async () => {
    await localDb.collection_items
      .where('item_local_id')
      .equals(itemLocalId)
      .delete();
    if (validCols.length > 0) {
      await localDb.collection_items.bulkPut(
        validCols.map((c) => ({
          collection_local_id: c.local_id,
          item_local_id: itemLocalId,
        }))
      );
    }
  });

  return { error: null };
}

export async function addItemToCollection(userId, colLocalId, itemLocalId) {
  const [col, item] = await Promise.all([
    localDb.collections.get(colLocalId),
    localDb.saved_items.get(itemLocalId),
  ]);
  if (!col || col.user_id !== userId || !item || item.user_id !== userId) {
    return { error: 'Collection or item not found.' };
  }

  if (
    col.remote_id &&
    item.remote_id &&
    isSupabaseConfigured &&
    supabase &&
    isNavigatorOnline()
  ) {
    const { error } = await supabase
      .from('collection_items')
      .upsert(
        { collection_id: col.remote_id, item_id: item.remote_id },
        { onConflict: 'collection_id,item_id' }
      );
    if (error && !isNetworkFailure(error)) {
      return { error: error.message || 'Unable to add item to collection.' };
    }
  }

  await localDb.collection_items.put({
    collection_local_id: colLocalId,
    item_local_id: itemLocalId,
  });

  return { error: null };
}

export async function removeItemFromCollection(userId, colLocalId, itemLocalId) {
  const [col, item] = await Promise.all([
    localDb.collections.get(colLocalId),
    localDb.saved_items.get(itemLocalId),
  ]);
  if (!col || col.user_id !== userId || !item || item.user_id !== userId) {
    return { error: 'Collection or item not found.' };
  }

  if (
    col.remote_id &&
    item.remote_id &&
    isSupabaseConfigured &&
    supabase &&
    isNavigatorOnline()
  ) {
    const { error } = await supabase
      .from('collection_items')
      .delete()
      .eq('collection_id', col.remote_id)
      .eq('item_id', item.remote_id);
    if (error && !isNetworkFailure(error)) {
      return {
        error: error.message || 'Unable to remove item from collection.',
      };
    }
  }

  await localDb.collection_items.delete([colLocalId, itemLocalId]);
  return { error: null };
}
