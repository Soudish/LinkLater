export const DEFAULT_MIN_SIMILARITY = 0.3;
const THRESHOLD_STORAGE_KEY = 'linklater_min_similarity';

/**
 * Reads the user's configured minimum similarity threshold (0.1..1.0),
 * falling back to DEFAULT_MIN_SIMILARITY (0.30).
 */
export function getStoredMinSimilarity() {
  if (typeof localStorage === 'undefined') return DEFAULT_MIN_SIMILARITY;
  const raw = Number(localStorage.getItem(THRESHOLD_STORAGE_KEY));
  if (Number.isFinite(raw) && raw >= 0.1 && raw <= 1) {
    return raw;
  }
  return DEFAULT_MIN_SIMILARITY;
}

/**
 * Persists the user's configured minimum similarity threshold (0.1..1.0).
 */
export function setStoredMinSimilarity(value) {
  if (typeof localStorage === 'undefined') return;
  const clamped = Math.min(1, Math.max(0.1, Number(value) || DEFAULT_MIN_SIMILARITY));
  localStorage.setItem(THRESHOLD_STORAGE_KEY, String(clamped));
}

/**
 * Formats a 0..1 similarity ratio into a clean percentage string (e.g., 100%, 33.3%).
 */
export function formatSimilarityPercent(score) {
  const pct = score * 100;
  return Number.isInteger(pct) ? `${pct}%` : `${pct.toFixed(1)}%`;
}

/**
 * Computes tag-based Jaccard similarity between two tag lists:
 * Score(A, B) = |Tags(A) ∩ Tags(B)| / |Tags(A) ∪ Tags(B)|
 *
 * Designed as a standalone, pure scorer so semantic/AI scorers can later
 * combine with or replace this strategy without changing UI consumers.
 */
export function computeTagJaccardScore(tagsA = [], tagsB = []) {
  if (!Array.isArray(tagsA) || !Array.isArray(tagsB)) {
    return { score: 0, sharedTags: [], unionCount: 0 };
  }
  if (tagsA.length === 0 || tagsB.length === 0) {
    return { score: 0, sharedTags: [], unionCount: 0 };
  }

  const mapA = new Map();
  for (const tag of tagsA) {
    const key = String(tag.local_id || tag.name || '').toLowerCase();
    if (key && !mapA.has(key)) {
      mapA.set(key, tag);
    }
  }

  const mapB = new Map();
  for (const tag of tagsB) {
    const key = String(tag.local_id || tag.name || '').toLowerCase();
    if (key && !mapB.has(key)) {
      mapB.set(key, tag);
    }
  }

  if (mapA.size === 0 || mapB.size === 0) {
    return { score: 0, sharedTags: [], unionCount: 0 };
  }

  const sharedTags = [];
  for (const [key, tag] of mapA.entries()) {
    if (mapB.has(key)) {
      sharedTags.push(tag);
    }
  }

  const unionCount = new Set([...mapA.keys(), ...mapB.keys()]).size;
  const score = unionCount === 0 ? 0 : sharedTags.length / unionCount;

  return {
    score,
    sharedTags,
    unionCount,
  };
}

/**
 * Builds a human-readable explanation for why two items are connected.
 */
export function buildConnectionReason({ score, sharedTags, unionCount }) {
  const tagNames = sharedTags.map((t) => t.name).join(', ');
  const pct = formatSimilarityPercent(score);
  return `Shares ${sharedTags.length} of ${unionCount} unique ${
    unionCount === 1 ? 'tag' : 'tags'
  } (${tagNames}) — ${pct} match`;
}

/**
 * Finds related items for a target saved item belonging to the same user.
 * - Excludes the target item itself
 * - Enforces same-user ownership
 * - Handles items without tags gracefully
 * - Filters by minThreshold (default 0.30 = 30%)
 * - Sorts by similarity descending
 */
export function findRelatedItemsForItem(
  targetItem,
  allItems = [],
  itemTagsByItemId = new Map(),
  {
    minThreshold = DEFAULT_MIN_SIMILARITY,
    includeArchived = false,
    limit = 20,
  } = {}
) {
  if (!targetItem) return [];

  const targetTags = itemTagsByItemId.get(targetItem.local_id) || [];
  if (targetTags.length === 0) return [];

  const related = [];

  for (const candidate of allItems) {
    if (!candidate) continue;
    if (candidate.local_id === targetItem.local_id) continue;
    if (candidate.user_id !== targetItem.user_id) continue;
    if (!includeArchived && candidate.is_archived) continue;

    const candidateTags = itemTagsByItemId.get(candidate.local_id) || [];
    if (candidateTags.length === 0) continue;

    const metrics = computeTagJaccardScore(targetTags, candidateTags);
    if (metrics.sharedTags.length === 0 || metrics.score < minThreshold) {
      continue;
    }

    related.push({
      item: candidate,
      score: metrics.score,
      similarityPercent: formatSimilarityPercent(metrics.score),
      sharedTags: metrics.sharedTags,
      unionCount: metrics.unionCount,
      reason: buildConnectionReason(metrics),
    });
  }

  related.sort((a, b) => {
    if (b.score !== a.score) return b.score - a.score;
    if (b.sharedTags.length !== a.sharedTags.length) {
      return b.sharedTags.length - a.sharedTags.length;
    }
    return new Date(b.item.created_at) - new Date(a.item.created_at);
  });

  return limit > 0 ? related.slice(0, limit) : related;
}

/**
 * Computes all unique connected pairs across a user's saved items above
 * minThreshold, sorted from highest similarity to lowest.
 */
export function buildAllKnowledgeConnections(
  allItems = [],
  itemTagsByItemId = new Map(),
  {
    userId = null,
    minThreshold = DEFAULT_MIN_SIMILARITY,
    includeArchived = false,
  } = {}
) {
  const eligible = allItems.filter((item) => {
    if (!item) return false;
    if (userId && item.user_id !== userId) return false;
    if (!includeArchived && item.is_archived) return false;
    const tags = itemTagsByItemId.get(item.local_id) || [];
    return tags.length > 0;
  });

  const pairs = [];

  for (let i = 0; i < eligible.length; i += 1) {
    const itemA = eligible[i];
    const tagsA = itemTagsByItemId.get(itemA.local_id) || [];

    for (let j = i + 1; j < eligible.length; j += 1) {
      const itemB = eligible[j];
      if (itemA.user_id !== itemB.user_id) continue;

      const tagsB = itemTagsByItemId.get(itemB.local_id) || [];
      const metrics = computeTagJaccardScore(tagsA, tagsB);

      if (metrics.sharedTags.length === 0 || metrics.score < minThreshold) {
        continue;
      }

      pairs.push({
        id: `${itemA.local_id}__${itemB.local_id}`,
        itemA,
        itemB,
        score: metrics.score,
        similarityPercent: formatSimilarityPercent(metrics.score),
        sharedTags: metrics.sharedTags,
        unionCount: metrics.unionCount,
        reason: buildConnectionReason(metrics),
      });
    }
  }

  pairs.sort((a, b) => {
    if (b.score !== a.score) return b.score - a.score;
    if (b.sharedTags.length !== a.sharedTags.length) {
      return b.sharedTags.length - a.sharedTags.length;
    }
    return (
      new Date(b.itemA.created_at) - new Date(a.itemA.created_at)
    );
  });

  return pairs;
}
