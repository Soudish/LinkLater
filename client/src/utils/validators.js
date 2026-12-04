import { detectSourceFromUrl, validateOptionalUrl } from './urlUtils.js';

/**
 * Validates and normalizes saved item input before persisting to Supabase or Dexie.
 */
export function validateItemInput(input) {
  const title = (input.title || '').trim();
  if (!title) {
    return { valid: false, error: 'Title is required.' };
  }
  if (title.length > 500) {
    return { valid: false, error: 'Title must be 500 characters or fewer.' };
  }

  const urlCheck = validateOptionalUrl(input.url);
  if (!urlCheck.valid) {
    return { valid: false, error: urlCheck.error };
  }

  const normalizedUrl = urlCheck.normalizedUrl;
  const description = (input.description || '').trim();
  const personalNote = (input.personal_note || '').trim();
  const source =
    (input.source || '').trim() || detectSourceFromUrl(normalizedUrl);

  if (!normalizedUrl && !personalNote && !description) {
    return {
      valid: false,
      error: 'Provide a URL, description, or personal note for this item.',
    };
  }

  return {
    valid: true,
    data: {
      url: normalizedUrl,
      title,
      description,
      personal_note: personalNote,
      source,
      is_favorite: Boolean(input.is_favorite),
      is_archived: Boolean(input.is_archived),
    },
  };
}
