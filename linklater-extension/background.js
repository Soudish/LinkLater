const DEFAULT_APP_URL = 'http://localhost:5178';

const MENU_IDS = {
  SAVE_PAGE: 'linklater-save-page',
  SAVE_LINK: 'linklater-save-link',
  SAVE_SELECTION: 'linklater-save-selection',
};

function normalizeBaseUrl(raw) {
  const trimmed = (raw || '').trim().replace(/\/+$/, '');
  if (!trimmed) return DEFAULT_APP_URL;
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === 'http:' || parsed.protocol === 'https:') {
      return parsed.origin;
    }
  } catch {
    // Fallback to default below
  }
  return DEFAULT_APP_URL;
}

async function getAppBaseUrl() {
  const result = await chrome.storage.sync.get({ appBaseUrl: DEFAULT_APP_URL });
  return normalizeBaseUrl(result.appBaseUrl);
}

async function openShareTab({ url = '', title = '', text = '', source = '' }) {
  const baseUrl = await getAppBaseUrl();
  const params = new URLSearchParams();
  if (url) params.set('url', url);
  if (title) params.set('title', title);
  if (text) params.set('text', text);
  if (source) params.set('source', source);

  const shareUrl = `${baseUrl}/share?${params.toString()}`;
  await chrome.tabs.create({ url: shareUrl });
}

chrome.runtime.onInstalled.addListener(() => {
  chrome.contextMenus.removeAll(() => {
    chrome.contextMenus.create({
      id: MENU_IDS.SAVE_PAGE,
      title: 'Save page to LinkLater',
      contexts: ['page'],
    });

    chrome.contextMenus.create({
      id: MENU_IDS.SAVE_LINK,
      title: 'Save link to LinkLater',
      contexts: ['link'],
    });

    chrome.contextMenus.create({
      id: MENU_IDS.SAVE_SELECTION,
      title: 'Save selection as note to LinkLater',
      contexts: ['selection'],
    });
  });
});

chrome.contextMenus.onClicked.addListener(async (info, tab) => {
  if (info.menuItemId === MENU_IDS.SAVE_LINK && info.linkUrl) {
    await openShareTab({
      url: info.linkUrl,
      title: info.selectionText || tab?.title || '',
    });
    return;
  }

  if (info.menuItemId === MENU_IDS.SAVE_SELECTION && info.selectionText) {
    await openShareTab({
      url: info.pageUrl || tab?.url || '',
      title: tab?.title || 'Saved Selection',
      text: info.selectionText,
      source: 'Note',
    });
    return;
  }

  if (info.menuItemId === MENU_IDS.SAVE_PAGE) {
    await openShareTab({
      url: info.pageUrl || tab?.url || '',
      title: tab?.title || '',
    });
  }
});
