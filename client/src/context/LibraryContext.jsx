import {
  createContext,
  useCallback,
  useEffect,
  useMemo,
  useState,
} from 'react';
import { useAuth } from '../hooks/useAuth';
import {
  createSavedItem,
  deleteSavedItem,
  getLocalSavedItems,
  getPendingSyncCount,
  syncSavedItems,
  updateSavedItem,
} from '../services/itemsService';
import {
  addItemToCollection,
  createCollection,
  createTag,
  deleteCollection,
  deleteTag,
  getLocalOrganizationData,
  removeItemFromCollection,
  renameTag,
  setCollectionsForItem,
  setTagsForItem,
  syncOrganizationData,
  updateCollection,
} from '../services/organizationService';

export const LibraryContext = createContext(null);

export function LibraryProvider({ children }) {
  const { user, isAuthenticated } = useAuth();
  const userId = user?.id ?? null;

  const [items, setItems] = useState([]);
  const [tags, setTags] = useState([]);
  const [collections, setCollections] = useState([]);
  const [itemTags, setItemTagsState] = useState([]);
  const [collectionItems, setCollectionItemsState] = useState([]);

  const [loading, setLoading] = useState(true);
  const [syncing, setSyncing] = useState(false);
  const [pendingSyncCount, setPendingSyncCount] = useState(0);
  const [syncError, setSyncError] = useState(null);

  const [modalState, setModalState] = useState({
    open: false,
    mode: 'create',
    item: null,
    prefill: null,
  });

  const reloadLocal = useCallback(async () => {
    if (!userId) {
      setItems([]);
      setTags([]);
      setCollections([]);
      setItemTagsState([]);
      setCollectionItemsState([]);
      setPendingSyncCount(0);
      return;
    }

    const [localItems, orgData, pending] = await Promise.all([
      getLocalSavedItems(userId),
      getLocalOrganizationData(userId),
      getPendingSyncCount(userId),
    ]);

    setItems(localItems);
    setTags(orgData.tags);
    setCollections(orgData.collections);
    setItemTagsState(orgData.itemTags);
    setCollectionItemsState(orgData.collectionItems);
    setPendingSyncCount(pending);
  }, [userId]);

  const refreshAndSync = useCallback(async () => {
    if (!userId) return;
    setSyncing(true);
    setSyncError(null);
    try {
      const itemsResult = await syncSavedItems(userId);
      const orgResult = await syncOrganizationData(userId);
      const pending = await getPendingSyncCount(userId);

      setItems(itemsResult.items);
      setTags(orgResult.tags);
      setCollections(orgResult.collections);
      setItemTagsState(orgResult.itemTags);
      setCollectionItemsState(orgResult.collectionItems);
      setPendingSyncCount(pending);

      const err = itemsResult.error || orgResult.error;
      if (err) {
        setSyncError(err);
      }
    } catch (err) {
      setSyncError(err?.message || 'Unable to synchronize library.');
    } finally {
      setSyncing(false);
    }
  }, [userId]);

  useEffect(() => {
    let active = true;

    async function bootstrap() {
      if (!isAuthenticated || !userId) {
        if (active) {
          setItems([]);
          setTags([]);
          setCollections([]);
          setItemTagsState([]);
          setCollectionItemsState([]);
          setPendingSyncCount(0);
          setLoading(false);
        }
        return;
      }

      setLoading(true);
      await reloadLocal();
      if (active) {
        setLoading(false);
      }
      await refreshAndSync();
    }

    bootstrap();

    const handleOnline = () => {
      if (isAuthenticated && userId) {
        refreshAndSync();
      }
    };

    window.addEventListener('online', handleOnline);
    return () => {
      active = false;
      window.removeEventListener('online', handleOnline);
    };
  }, [isAuthenticated, userId, reloadLocal, refreshAndSync]);

  // Derived lookup maps for fast UI rendering
  const {
    itemTagsByItemId,
    itemCollectionsByItemId,
    collectionItemIdsByColId,
    tagUsageCount,
  } = useMemo(() => {
    const tagById = new Map(tags.map((t) => [t.local_id, t]));
    const colById = new Map(collections.map((c) => [c.local_id, c]));

    const nextItemTags = new Map();
    const nextTagCounts = new Map();

    for (const link of itemTags) {
      const tag = tagById.get(link.tag_local_id);
      if (!tag) continue;
      const list = nextItemTags.get(link.item_local_id) || [];
      list.push(tag);
      nextItemTags.set(link.item_local_id, list);
      nextTagCounts.set(
        tag.local_id,
        (nextTagCounts.get(tag.local_id) || 0) + 1
      );
    }

    const nextItemCols = new Map();
    const nextColItems = new Map();

    for (const link of collectionItems) {
      const col = colById.get(link.collection_local_id);
      if (!col) continue;
      const list = nextItemCols.get(link.item_local_id) || [];
      list.push(col);
      nextItemCols.set(link.item_local_id, list);

      const itemSet = nextColItems.get(col.local_id) || new Set();
      itemSet.add(link.item_local_id);
      nextColItems.set(col.local_id, itemSet);
    }

    return {
      itemTagsByItemId: nextItemTags,
      itemCollectionsByItemId: nextItemCols,
      collectionItemIdsByColId: nextColItems,
      tagUsageCount: nextTagCounts,
    };
  }, [tags, collections, itemTags, collectionItems]);

  const saveNewItem = useCallback(
    async (input, { tagIds, collectionIds } = {}) => {
      const res = await createSavedItem(userId, input);
      if (res.error || !res.item) return res;

      if (Array.isArray(tagIds) && tagIds.length > 0) {
        await setTagsForItem(userId, res.item.local_id, tagIds);
      }
      if (Array.isArray(collectionIds) && collectionIds.length > 0) {
        await setCollectionsForItem(userId, res.item.local_id, collectionIds);
      }

      await reloadLocal();
      return res;
    },
    [userId, reloadLocal]
  );

  const editItem = useCallback(
    async (localId, input, options = {}) => {
      const res = await updateSavedItem(userId, localId, input);
      if (res.error) return res;

      if (Array.isArray(options.tagIds)) {
        await setTagsForItem(userId, localId, options.tagIds);
      }
      if (Array.isArray(options.collectionIds)) {
        await setCollectionsForItem(userId, localId, options.collectionIds);
      }

      await reloadLocal();
      return res;
    },
    [userId, reloadLocal]
  );

  const removeItem = useCallback(
    async (localId) => {
      const res = await deleteSavedItem(userId, localId);
      if (!res.error) {
        await reloadLocal();
      }
      return res;
    },
    [userId, reloadLocal]
  );

  const toggleFavorite = useCallback(
    async (item) => editItem(item.local_id, { is_favorite: !item.is_favorite }),
    [editItem]
  );

  const toggleArchive = useCallback(
    async (item) => editItem(item.local_id, { is_archived: !item.is_archived }),
    [editItem]
  );

  // Tags actions
  const addTag = useCallback(
    async (name) => {
      const res = await createTag(userId, name);
      if (!res.error) await reloadLocal();
      return res;
    },
    [userId, reloadLocal]
  );

  const editTag = useCallback(
    async (tagLocalId, name) => {
      const res = await renameTag(userId, tagLocalId, name);
      if (!res.error) await reloadLocal();
      return res;
    },
    [userId, reloadLocal]
  );

  const removeTag = useCallback(
    async (tagLocalId) => {
      const res = await deleteTag(userId, tagLocalId);
      if (!res.error) await reloadLocal();
      return res;
    },
    [userId, reloadLocal]
  );

  const updateItemTags = useCallback(
    async (itemLocalId, tagLocalIds) => {
      const res = await setTagsForItem(userId, itemLocalId, tagLocalIds);
      if (!res.error) await reloadLocal();
      return res;
    },
    [userId, reloadLocal]
  );

  // Collections actions
  const addCollection = useCallback(
    async (payload) => {
      const res = await createCollection(userId, payload);
      if (!res.error) await reloadLocal();
      return res;
    },
    [userId, reloadLocal]
  );

  const editCollection = useCallback(
    async (colLocalId, payload) => {
      const res = await updateCollection(userId, colLocalId, payload);
      if (!res.error) await reloadLocal();
      return res;
    },
    [userId, reloadLocal]
  );

  const removeCollection = useCallback(
    async (colLocalId) => {
      const res = await deleteCollection(userId, colLocalId);
      if (!res.error) await reloadLocal();
      return res;
    },
    [userId, reloadLocal]
  );

  const updateItemCollections = useCallback(
    async (itemLocalId, colLocalIds) => {
      const res = await setCollectionsForItem(userId, itemLocalId, colLocalIds);
      if (!res.error) await reloadLocal();
      return res;
    },
    [userId, reloadLocal]
  );

  const assignItemToCollection = useCallback(
    async (colLocalId, itemLocalId) => {
      const res = await addItemToCollection(userId, colLocalId, itemLocalId);
      if (!res.error) await reloadLocal();
      return res;
    },
    [userId, reloadLocal]
  );

  const unassignItemFromCollection = useCallback(
    async (colLocalId, itemLocalId) => {
      const res = await removeItemFromCollection(
        userId,
        colLocalId,
        itemLocalId
      );
      if (!res.error) await reloadLocal();
      return res;
    },
    [userId, reloadLocal]
  );

  const openCreateModal = useCallback((prefill = null) => {
    setModalState({ open: true, mode: 'create', item: null, prefill });
  }, []);

  const openEditModal = useCallback((item) => {
    setModalState({ open: true, mode: 'edit', item, prefill: null });
  }, []);

  const closeModal = useCallback(() => {
    setModalState({ open: false, mode: 'create', item: null, prefill: null });
  }, []);

  const value = useMemo(
    () => ({
      items,
      tags,
      collections,
      itemTagsByItemId,
      itemCollectionsByItemId,
      collectionItemIdsByColId,
      tagUsageCount,
      loading,
      syncing,
      pendingSyncCount,
      syncError,
      modalState,
      refreshAndSync,
      saveNewItem,
      editItem,
      removeItem,
      toggleFavorite,
      toggleArchive,
      addTag,
      editTag,
      removeTag,
      updateItemTags,
      addCollection,
      editCollection,
      removeCollection,
      updateItemCollections,
      assignItemToCollection,
      unassignItemFromCollection,
      openCreateModal,
      openEditModal,
      closeModal,
    }),
    [
      items,
      tags,
      collections,
      itemTagsByItemId,
      itemCollectionsByItemId,
      collectionItemIdsByColId,
      tagUsageCount,
      loading,
      syncing,
      pendingSyncCount,
      syncError,
      modalState,
      refreshAndSync,
      saveNewItem,
      editItem,
      removeItem,
      toggleFavorite,
      toggleArchive,
      addTag,
      editTag,
      removeTag,
      updateItemTags,
      addCollection,
      editCollection,
      removeCollection,
      updateItemCollections,
      assignItemToCollection,
      unassignItemFromCollection,
      openCreateModal,
      openEditModal,
      closeModal,
    ]
  );

  return (
    <LibraryContext.Provider value={value}>{children}</LibraryContext.Provider>
  );
}
