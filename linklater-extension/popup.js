const DEFAULT_APP_URL = 'http://localhost:5178';

const titleInput = document.getElementById('title-input');
const urlInput = document.getElementById('url-input');
const noteInput = document.getElementById('note-input');
const appUrlInput = document.getElementById('app-url-input');
const saveAppUrlBtn = document.getElementById('save-app-url-btn');
const saveForm = document.getElementById('save-form');
const statusMsg = document.getElementById('status-msg');

function showStatus(text, isError = false) {
  statusMsg.textContent = text;
  statusMsg.classList.toggle('error', isError);
  statusMsg.hidden = false;
}

function normalizeBaseUrl(raw) {
  const trimmed = (raw || '').trim().replace(/\/+$/, '');
  if (!trimmed) return null;
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === 'http:' || parsed.protocol === 'https:') {
      return parsed.origin;
    }
    return null;
  } catch {
    return null;
  }
}

async function initPopup() {
  const [{ appBaseUrl }, tabs] = await Promise.all([
    chrome.storage.sync.get({ appBaseUrl: DEFAULT_APP_URL }),
    chrome.tabs.query({ active: true, currentWindow: true }),
  ]);

  appUrlInput.value = normalizeBaseUrl(appBaseUrl) || DEFAULT_APP_URL;

  const activeTab = tabs[0];
  if (activeTab) {
    titleInput.value = activeTab.title || '';
    const tabUrl = activeTab.url || '';
    if (tabUrl.startsWith('http://') || tabUrl.startsWith('https://')) {
      urlInput.value = tabUrl;
    } else {
      showStatus(
        'This browser tab is not a web page URL. You can still save a text note.',
        false
      );
    }
  }
}

saveAppUrlBtn.addEventListener('click', async () => {
  const normalized = normalizeBaseUrl(appUrlInput.value);
  if (!normalized) {
    showStatus('Enter a valid http:// or https:// app URL.', true);
    return;
  }
  await chrome.storage.sync.set({ appBaseUrl: normalized });
  appUrlInput.value = normalized;
  showStatus(`Saved Web App URL: ${normalized}`, false);
});

saveForm.addEventListener('submit', async (event) => {
  event.preventDefault();

  const { appBaseUrl } = await chrome.storage.sync.get({
    appBaseUrl: DEFAULT_APP_URL,
  });
  const baseUrl = normalizeBaseUrl(appBaseUrl) || DEFAULT_APP_URL;

  const params = new URLSearchParams();
  if (urlInput.value.trim()) params.set('url', urlInput.value.trim());
  if (titleInput.value.trim()) params.set('title', titleInput.value.trim());
  if (noteInput.value.trim()) params.set('text', noteInput.value.trim());

  const targetUrl = `${baseUrl}/share?${params.toString()}`;
  await chrome.tabs.create({ url: targetUrl });
  window.close();
});

initPopup();
