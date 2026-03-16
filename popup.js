// ─── STATE ─────────────────────────────────────────────
let state = {
  blockerEnabled: false,
  blockedSites: [],
  savedTabs: [],
  notes: '',
  customize: {
    darkMode: false,
    hideAds: false,
    readingMode: false,
    fontSize: 100,
    accentColor: '#7c6bff'
  }
};

// ─── INIT ───────────────────────────────────────────────
document.addEventListener('DOMContentLoaded', () => {
  chrome.storage.local.get(['proflow'], (result) => {
    if (result.proflow) {
      state = { ...state, ...result.proflow };
    }
    renderAll();
  });
});

function saveState() {
  chrome.storage.local.set({ proflow: state });
}

function renderAll() {
  renderBlocker();
  renderSavedTabs();
  renderNotes();
  renderCustomize();
}

// ─── TAB SWITCHING ──────────────────────────────────────
function switchTab(name) {
  document.querySelectorAll('.tab').forEach(t => t.classList.remove('active'));
  document.querySelectorAll('.panel').forEach(p => p.classList.remove('active'));
  event.currentTarget.classList.add('active');
  document.getElementById('panel-' + name).classList.add('active');
}

// ─── BLOCKER ────────────────────────────────────────────
function renderBlocker() {
  const toggle = document.getElementById('blockerToggle');
  toggle.classList.toggle('on', state.blockerEnabled);

  const list = document.getElementById('blockedList');
  if (state.blockedSites.length === 0) {
    list.innerHTML = `
      <div class="empty-state">
        <div class="empty-icon">🔓</div>
        <div class="empty-text">No sites blocked yet.<br/>Add domains above to block them.</div>
      </div>`;
    return;
  }
  list.innerHTML = state.blockedSites.map((site, i) => `
    <div class="blocked-item">
      <span class="blocked-domain">${site}</span>
      <button class="remove-btn" onclick="removeBlockedSite(${i})">×</button>
    </div>
  `).join('');
}

function toggleBlocker() {
  state.blockerEnabled = !state.blockerEnabled;
  saveState();
  renderBlocker();
  // Notify background to update blocking rules
  chrome.runtime.sendMessage({ type: 'UPDATE_BLOCKER', enabled: state.blockerEnabled, sites: state.blockedSites });
}

function addBlockedSite() {
  const input = document.getElementById('blockInput');
  let val = input.value.trim().toLowerCase().replace(/^https?:\/\//,'').replace(/\/.*$/,'');
  if (!val) return;
  if (!state.blockedSites.includes(val)) {
    state.blockedSites.push(val);
    saveState();
    renderBlocker();
    chrome.runtime.sendMessage({ type: 'UPDATE_BLOCKER', enabled: state.blockerEnabled, sites: state.blockedSites });
  }
  input.value = '';
}

function removeBlockedSite(index) {
  state.blockedSites.splice(index, 1);
  saveState();
  renderBlocker();
  chrome.runtime.sendMessage({ type: 'UPDATE_BLOCKER', enabled: state.blockerEnabled, sites: state.blockedSites });
}

// ─── TABS SAVER ─────────────────────────────────────────
function renderSavedTabs() {
  const list = document.getElementById('savedTabsList');
  if (state.savedTabs.length === 0) {
    list.innerHTML = `
      <div class="empty-state">
        <div class="empty-icon">📭</div>
        <div class="empty-text">No saved tabs yet.<br/>Save your current tabs above.</div>
      </div>`;
    return;
  }
  list.innerHTML = state.savedTabs.map((tab, i) => `
    <div class="saved-tab-item" onclick="openTab('${escHtml(tab.url)}')">
      <img class="tab-favicon" src="https://www.google.com/s2/favicons?domain=${escHtml(tab.url)}&sz=16" 
           onerror="this.src='data:image/svg+xml,<svg xmlns=%22http://www.w3.org/2000/svg%22 viewBox=%220 0 16 16%22><rect width=%2216%22 height=%2216%22 fill=%22%232a2a3d%22 rx=%223%22/></svg>'" />
      <div class="tab-info">
        <div class="tab-title">${escHtml(tab.title)}</div>
        <div class="tab-url">${escHtml(tab.url)}</div>
      </div>
      <button class="remove-btn" onclick="event.stopPropagation(); removeSavedTab(${i})">×</button>
    </div>
  `).join('');
}

function saveCurrentTab() {
  chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
    if (tabs[0]) {
      const tab = { title: tabs[0].title || tabs[0].url, url: tabs[0].url, savedAt: Date.now() };
      const exists = state.savedTabs.some(t => t.url === tab.url);
      if (!exists) {
        state.savedTabs.unshift(tab);
        saveState();
        renderSavedTabs();
      }
    }
  });
}

function saveAllTabs() {
  chrome.tabs.query({ currentWindow: true }, (tabs) => {
    const newTabs = tabs
      .filter(t => t.url && !t.url.startsWith('chrome://'))
      .map(t => ({ title: t.title || t.url, url: t.url, savedAt: Date.now() }))
      .filter(t => !state.savedTabs.some(s => s.url === t.url));
    state.savedTabs = [...newTabs, ...state.savedTabs];
    saveState();
    renderSavedTabs();
  });
}

function openTab(url) {
  chrome.tabs.create({ url });
}

function removeSavedTab(index) {
  state.savedTabs.splice(index, 1);
  saveState();
  renderSavedTabs();
}

// ─── NOTES ──────────────────────────────────────────────
function renderNotes() {
  document.getElementById('notesArea').value = state.notes;
}

document.addEventListener('DOMContentLoaded', () => {
  const area = document.getElementById('notesArea');
  if (area) {
    area.addEventListener('input', () => {
      state.notes = area.value;
      saveState();
    });
  }
});

function copyNotes() {
  const text = document.getElementById('notesArea').value;
  navigator.clipboard.writeText(text).then(() => {
    const status = document.getElementById('copyStatus');
    status.classList.add('show');
    setTimeout(() => status.classList.remove('show'), 2000);
  });
}

function clearNotes() {
  if (confirm('Clear all notes?')) {
    state.notes = '';
    saveState();
    renderNotes();
  }
}

// ─── CUSTOMIZE ──────────────────────────────────────────
function renderCustomize() {
  const c = state.customize;
  document.getElementById('darkToggle').classList.toggle('on', c.darkMode);
  document.getElementById('adsToggle').classList.toggle('on', c.hideAds);
  document.getElementById('readingToggle').classList.toggle('on', c.readingMode);
  document.getElementById('fontSizeVal').textContent = c.fontSize + '%';

  document.querySelectorAll('.color-swatch').forEach(s => {
    s.classList.toggle('selected', s.dataset.color === c.accentColor);
  });
}

function toggleCustomize(key) {
  state.customize[key] = !state.customize[key];
  saveState();
  renderCustomize();
}

function changeFontSize(delta) {
  state.customize.fontSize = Math.min(200, Math.max(50, state.customize.fontSize + delta * 10));
  saveState();
  renderCustomize();
}

function selectAccent(el) {
  state.customize.accentColor = el.dataset.color;
  saveState();
  renderCustomize();
}

function applyCustomizations() {
  chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
    if (tabs[0]) {
      chrome.tabs.sendMessage(tabs[0].id, {
        type: 'APPLY_CUSTOMIZE',
        customize: state.customize
      });
    }
  });
}

// ─── UTILS ──────────────────────────────────────────────
function escHtml(str) {
  if (!str) return '';
  return str.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
}
