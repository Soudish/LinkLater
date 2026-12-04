import assert from 'node:assert/strict';
import test from 'node:test';
import {
  detectSourceFromUrl,
  extractUrlFromText,
  getHostname,
  validateOptionalUrl,
} from '../src/utils/urlUtils.js';
import { validateItemInput } from '../src/utils/validators.js';
import {
  buildAllKnowledgeConnections,
  computeTagJaccardScore,
  DEFAULT_MIN_SIMILARITY,
  findRelatedItemsForItem,
  formatSimilarityPercent,
} from '../src/services/connectionsService.js';

test('URL validation & platform detection handles valid, missing, and invalid URLs', () => {
  assert.deepEqual(validateOptionalUrl(''), { valid: true, normalizedUrl: '' });

  const normalized = validateOptionalUrl('youtube.com/watch?v=abc123');
  assert.equal(normalized.valid, true);
  assert.equal(normalized.normalizedUrl, 'https://youtube.com/watch?v=abc123');
  assert.equal(detectSourceFromUrl(normalized.normalizedUrl), 'YouTube');
  assert.equal(getHostname(normalized.normalizedUrl), 'youtube.com');

  assert.equal(detectSourceFromUrl('https://www.instagram.com/reel/xyz/'), 'Instagram');
  assert.equal(detectSourceFromUrl('https://github.com/user/repo'), 'GitHub');
  assert.equal(detectSourceFromUrl(''), 'Note');

  const ftp = validateOptionalUrl('ftp://example.com/file');
  assert.equal(ftp.valid, false);

  const bad = validateOptionalUrl('not a valid url :::');
  assert.equal(bad.valid, false);
});

test('Share text URL extraction handles Android share captions and plain notes', () => {
  const withUrl = extractUrlFromText('Watch this great talk https://youtu.be/xyz123! #java');
  assert.equal(withUrl.extractedUrl, 'https://youtu.be/xyz123');
  assert.equal(withUrl.remainingText, 'Watch this great talk ! #java');

  const plainText = extractUrlFromText('Remember to review Java executor pools');
  assert.equal(plainText.extractedUrl, '');
  assert.equal(plainText.remainingText, 'Remember to review Java executor pools');
});

test('Saved item validation enforces title, valid URL, and non-empty body', () => {
  assert.equal(validateItemInput({ title: '   ', url: 'https://a.com' }).valid, false);
  assert.equal(validateItemInput({ title: 'Only Title' }).valid, false);
  assert.equal(
    validateItemInput({ title: 'Invalid', url: 'javascript:alert(1)' }).valid,
    false
  );

  const validSnippet = validateItemInput({
    title: 'Thread Pool Note',
    personal_note: 'Use Executors.newFixedThreadPool carefully',
  });
  assert.equal(validSnippet.valid, true);
  assert.equal(validSnippet.data.source, 'Note');
  assert.equal(validSnippet.data.url, '');

  const validLink = validateItemInput({
    title: 'Java Concurrency',
    url: 'https://dev.to/java/concurrency',
    description: 'Concurrency guide',
  });
  assert.equal(validLink.valid, true);
  assert.equal(validLink.data.source, 'Blog');
});

test('Jaccard similarity matches spec examples, enforces user isolation, and handles untagged/archived items', () => {
  const java = { local_id: 't_java', name: 'Java' };
  const threads = { local_id: 't_threads', name: 'Threads' };
  const collections = { local_id: 't_collections', name: 'Collections' };
  const os = { local_id: 't_os', name: 'OS' };

  assert.equal(DEFAULT_MIN_SIMILARITY, 0.3);
  assert.equal(formatSimilarityPercent(1), '100%');
  assert.equal(formatSimilarityPercent(1 / 3), '33.3%');

  const s1 = computeTagJaccardScore([java, threads], [java, threads]);
  assert.equal(s1.score, 1);
  assert.equal(s1.sharedTags.length, 2);

  const s2 = computeTagJaccardScore([java, threads], [java, collections]);
  assert.ok(Math.abs(s2.score - 1 / 3) < 1e-9);

  const items = [
    { local_id: 'i1', user_id: 'user-a', title: 'Java Multithreading Tutorial', is_archived: false, created_at: '2026-01-01T00:00:00Z' },
    { local_id: 'i2', user_id: 'user-a', title: 'Thread Lifecycle Explained', is_archived: false, created_at: '2026-01-02T00:00:00Z' },
    { local_id: 'i3', user_id: 'user-a', title: 'Java Collections Framework', is_archived: false, created_at: '2026-01-03T00:00:00Z' },
    { local_id: 'i4', user_id: 'user-a', title: 'Operating System Processes', is_archived: false, created_at: '2026-01-04T00:00:00Z' },
    { local_id: 'i5', user_id: 'user-a', title: 'Untagged Item', is_archived: false, created_at: '2026-01-05T00:00:00Z' },
    { local_id: 'i6', user_id: 'user-a', title: 'Archived Java Item', is_archived: true, created_at: '2026-01-06T00:00:00Z' },
    { local_id: 'i7', user_id: 'user-b', title: 'Other User Java Item', is_archived: false, created_at: '2026-01-07T00:00:00Z' },
  ];

  const tagMap = new Map([
    ['i1', [java, threads]],
    ['i2', [java, threads]],
    ['i3', [java, collections]],
    ['i4', [os]],
    ['i5', []],
    ['i6', [java, threads]],
    ['i7', [java, threads]],
  ]);

  const related = findRelatedItemsForItem(items[0], items, tagMap);
  assert.equal(related.length, 2);
  assert.equal(related[0].item.local_id, 'i2');
  assert.equal(related[0].similarityPercent, '100%');
  assert.equal(related[1].item.local_id, 'i3');
  assert.equal(related[1].similarityPercent, '33.3%');

  // Strict user isolation: user-b's item never appears in user-a's connections
  const allPairsUserA = buildAllKnowledgeConnections(items, tagMap, { userId: 'user-a' });
  assert.equal(allPairsUserA.length, 3);
  assert.ok(
    allPairsUserA.every(
      (p) => p.itemA.user_id === 'user-a' && p.itemB.user_id === 'user-a'
    )
  );
});
