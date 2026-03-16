// ProFlow — Content Script

chrome.runtime.onMessage.addListener((msg) => {
  if (msg.type === 'APPLY_CUSTOMIZE') {
    applyCustomize(msg.customize);
  }
});

function applyCustomize(c) {
  // Remove old proflow style
  const old = document.getElementById('proflow-style');
  if (old) old.remove();

  const style = document.createElement('style');
  style.id = 'proflow-style';
  let css = '';

  // Font size
  if (c.fontSize !== 100) {
    css += `html { font-size: ${c.fontSize}% !important; }\n`;
  }

  // Dark mode
  if (c.darkMode) {
    css += `
      html, body {
        background: #0f0f13 !important;
        color: #e0e0e8 !important;
      }
      * {
        background-color: transparent !important;
        color: inherit !important;
        border-color: #2a2a3d !important;
      }
      img, video, canvas, svg { filter: brightness(0.85); }
      a { color: ${c.accentColor} !important; }
    `;
  }

  // Hide ads
  if (c.hideAds) {
    css += `
      [class*="ad-"], [class*="-ad"], [id*="ad-"], [id*="-ad"],
      [class*="banner"], [class*="sponsor"], [class*="promoted"],
      [aria-label*="advertisement"], [aria-label*="ad"],
      ins.adsbygoogle, .adsbygoogle,
      [data-ad-slot], [data-ad-unit],
      iframe[src*="doubleclick"], iframe[src*="googlesyndication"],
      div[id^="google_ads"], div[class*="GoogleAds"] {
        display: none !important;
        visibility: hidden !important;
        height: 0 !important;
        overflow: hidden !important;
      }
    `;
  }

  // Reading mode
  if (c.readingMode) {
    css += `
      body > *:not(main):not(article):not([role="main"]):not(#main):not(.main):not(.content):not(.post):not(.article) {
        opacity: 0.15 !important;
      }
      main, article, [role="main"], #main, .main, .content, .post, .article {
        max-width: 720px !important;
        margin: 40px auto !important;
        padding: 20px 24px !important;
        font-size: 18px !important;
        line-height: 1.8 !important;
        font-family: Georgia, serif !important;
        opacity: 1 !important;
      }
    `;
  }

  style.textContent = css;
  document.head.appendChild(style);

  // Show brief confirmation toast
  showToast('⚡ ProFlow applied!', c.accentColor);
}

function showToast(message, color) {
  const old = document.getElementById('proflow-toast');
  if (old) old.remove();

  const toast = document.createElement('div');
  toast.id = 'proflow-toast';
  toast.textContent = message;
  toast.style.cssText = `
    position: fixed;
    bottom: 24px;
    right: 24px;
    z-index: 999999;
    background: #13131a;
    color: #e8e8f0;
    border: 1px solid ${color};
    border-radius: 10px;
    padding: 10px 16px;
    font-family: 'DM Mono', monospace;
    font-size: 13px;
    box-shadow: 0 4px 20px rgba(0,0,0,0.4);
    animation: proflowFadeIn 0.3s ease;
  `;

  const keyframes = document.createElement('style');
  keyframes.textContent = `
    @keyframes proflowFadeIn {
      from { opacity: 0; transform: translateY(10px); }
      to { opacity: 1; transform: translateY(0); }
    }
  `;
  document.head.appendChild(keyframes);
  document.body.appendChild(toast);

  setTimeout(() => {
    toast.style.opacity = '0';
    toast.style.transition = 'opacity 0.3s';
    setTimeout(() => toast.remove(), 300);
  }, 2500);
}
