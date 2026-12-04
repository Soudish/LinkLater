export const SOURCE_OPTIONS = [
  'Web',
  'YouTube',
  'Instagram',
  'Blog',
  'GitHub',
  'Article',
  'Note',
  'Other',
];

/**
 * Normalizes and validates an optional URL string.
 * Returns { valid: boolean, normalizedUrl: string, error?: string }.
 */
export function validateOptionalUrl(rawUrl) {
  const trimmed = (rawUrl || '').trim();
  if (!trimmed) {
    return { valid: true, normalizedUrl: '' };
  }

  let candidate = trimmed;
  if (!/^[a-zA-Z][a-zA-Z\d+\-.]*:/.test(candidate)) {
    candidate = `https://${candidate}`;
  }

  try {
    const parsed = new URL(candidate);
    if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
      return {
        valid: false,
        normalizedUrl: trimmed,
        error: 'Only http:// and https:// URLs are supported.',
      };
    }
    return { valid: true, normalizedUrl: parsed.toString() };
  } catch {
    return {
      valid: false,
      normalizedUrl: trimmed,
      error: 'Please enter a valid URL (e.g., https://example.com/article).',
    };
  }
}

/**
 * Infers a clean platform/source label from a URL when none is manually chosen.
 */
export function detectSourceFromUrl(rawUrl) {
  const trimmed = (rawUrl || '').trim();
  if (!trimmed) return 'Note';

  try {
    const host = new URL(
      /^[a-zA-Z][a-zA-Z\d+\-.]*:/.test(trimmed) ? trimmed : `https://${trimmed}`
    ).hostname.toLowerCase();

    if (host.includes('youtube.com') || host.includes('youtu.be')) return 'YouTube';
    if (host.includes('instagram.com')) return 'Instagram';
    if (host.includes('github.com')) return 'GitHub';
    if (
      host.includes('medium.com') ||
      host.includes('substack.com') ||
      host.includes('dev.to') ||
      host.includes('hashnode.')
    ) {
      return 'Blog';
    }
    return 'Web';
  } catch {
    return 'Web';
  }
}

/**
 * Formats an ISO timestamp into a concise readable date.
 */
export function formatSavedDate(isoString) {
  if (!isoString) return 'Unknown date';
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) return 'Unknown date';

  return new Intl.DateTimeFormat(undefined, {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  }).format(date);
}

/**
 * Extracts the first http(s) URL embedded inside shared text (common on mobile share sheets).
 */
export function extractUrlFromText(text) {
  if (!text) return { extractedUrl: '', remainingText: '' };
  const match = text.match(/https?:\/\/[^\s<>"']+/i);
  if (!match) {
    return { extractedUrl: '', remainingText: text.trim() };
  }
  const extractedUrl = match[0].replace(/[),.;!?]+$/, '');
  const remainingText = text
    .replace(extractedUrl, '')
    .replace(/\s{2,}/g, ' ')
    .trim();
  return { extractedUrl, remainingText };
}

/**
 * Extracts a clean hostname for card display.
 */
export function getHostname(rawUrl) {
  if (!rawUrl) return '';
  try {
    return new URL(rawUrl).hostname.replace(/^www\./, '');
  } catch {
    return rawUrl;
  }
}
