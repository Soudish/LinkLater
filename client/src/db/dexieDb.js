import Dexie from 'dexie';

/**
 * Local IndexedDB database powered by Dexie.js for offline-first storage
 * and background synchronization with Supabase PostgreSQL.
 */
class LinkLaterDexieDB extends Dexie {
  constructor() {
    super('linklater_local_db');

    this.version(1).stores({
      saved_items:
        '&local_id, remote_id, user_id, source, is_favorite, is_archived, created_at, updated_at, sync_status',
      tags: '&local_id, remote_id, user_id, name, [user_id+name], sync_status',
      item_tags: '[item_local_id+tag_local_id], item_local_id, tag_local_id',
      collections:
        '&local_id, remote_id, user_id, name, updated_at, sync_status',
      collection_items:
        '[collection_local_id+item_local_id], collection_local_id, item_local_id',
      sync_queue: '++id, entity_type, entity_local_id, action, created_at, status',
    });
  }
}

export const localDb = new LinkLaterDexieDB();

/**
 * Verifies that IndexedDB / Dexie can open and read/write cleanly.
 */
export async function checkLocalDbHealth(userId = null) {
  try {
    await localDb.open();
    const itemCount = userId
      ? await localDb.saved_items.where('user_id').equals(userId).count()
      : await localDb.saved_items.count();
    const pendingSyncCount = await localDb.sync_queue
      .where('status')
      .equals('pending')
      .count();

    return {
      ok: true,
      itemCount,
      pendingSyncCount,
    };
  } catch (error) {
    return {
      ok: false,
      error: error?.message || 'Unable to open IndexedDB',
    };
  }
}

/**
 * Removes locally cached records for a specific user (or entire queue if empty).
 */
export async function clearUserLocalData(userId) {
  if (!userId) return;

  await localDb.transaction(
    'rw',
    localDb.saved_items,
    localDb.tags,
    localDb.item_tags,
    localDb.collections,
    localDb.collection_items,
    localDb.sync_queue,
    async () => {
      const userItems = await localDb.saved_items
        .where('user_id')
        .equals(userId)
        .toArray();
      const itemLocalIds = userItems.map((item) => item.local_id);

      const userTags = await localDb.tags
        .where('user_id')
        .equals(userId)
        .toArray();
      const tagLocalIds = userTags.map((tag) => tag.local_id);

      const userCollections = await localDb.collections
        .where('user_id')
        .equals(userId)
        .toArray();
      const collectionLocalIds = userCollections.map((col) => col.local_id);

      if (itemLocalIds.length > 0) {
        await localDb.item_tags.where('item_local_id').anyOf(itemLocalIds).delete();
        await localDb.collection_items
          .where('item_local_id')
          .anyOf(itemLocalIds)
          .delete();
        await localDb.sync_queue
          .where('entity_local_id')
          .anyOf(itemLocalIds)
          .delete();
      }
      if (tagLocalIds.length > 0) {
        await localDb.item_tags.where('tag_local_id').anyOf(tagLocalIds).delete();
        await localDb.sync_queue
          .where('entity_local_id')
          .anyOf(tagLocalIds)
          .delete();
      }
      if (collectionLocalIds.length > 0) {
        await localDb.collection_items
          .where('collection_local_id')
          .anyOf(collectionLocalIds)
          .delete();
        await localDb.sync_queue
          .where('entity_local_id')
          .anyOf(collectionLocalIds)
          .delete();
      }

      await localDb.saved_items.where('user_id').equals(userId).delete();
      await localDb.tags.where('user_id').equals(userId).delete();
      await localDb.collections.where('user_id').equals(userId).delete();
    }
  );
}
