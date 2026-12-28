/* Minimal, opt-out-capable traffic analytics for Kartičky. No study data is sent. */
(() => {
  'use strict';
  const site = 'simonblatnicky.github.io';
  const base = '/karti-ky/';
  if (location.hostname !== site || !location.pathname.startsWith(base)) return;
  const websiteId = 'ab581ff0-e659-4d4b-8371-26bf3dd44031';
  const optOutKey = 'karticky-analytics-optout-v1';
  const sections = Object.freeze({latinTab:'sekce-latina', muscleTab:'sekce-svaly', englishTab:'sekce-anglictina', massageTab:'sekce-masaze'});
  const allowedEvents = new Set(Object.values(sections));
  const pending = new Set(), sent = new Set();
  const preference = document.getElementById('trafficAnalyticsPreference');
  const status = document.getElementById('trafficAnalyticsStatus');
  let optedOut = false, storageAvailable = true, loaded = false, tracker = null;
  try { optedOut = localStorage.getItem(optOutKey) === '1'; } catch (_) { storageAvailable = false; }
  const browserOptOut = () => navigator.globalPrivacyControl === true || navigator.doNotTrack === '1' || window.doNotTrack === '1';
  const enabled = () => storageAvailable && !optedOut && !browserOptOut();
  // Only page URLs (without parameters), basic technical attributes, and approved section events.
  window.kartickyAnalyticsBeforeSend = (type, payload) => {
    if (!enabled() || type !== 'event' || !payload || (payload.name && !allowedEvents.has(payload.name))) return false;
    const clean = {...payload, url:location.pathname, referrer:''};
    delete clean.data;
    delete clean.distinctId;
    return clean;
  };
  function flush() {
    if (!enabled() || !loaded || typeof window.umami?.track !== 'function') return;
    for (const event of pending) {
      pending.delete(event);
      if (sent.has(event)) continue;
      sent.add(event);
      try { Promise.resolve(window.umami.track(event)).catch(() => {}); } catch (_) {}
    }
  }
  function section(id) {
    const name = sections[id];
    if (!name || !enabled() || sent.has(name)) return;
    pending.add(name);
    flush();
  }
  function setStatus() {
    if (!preference || !status) return;
    preference.checked = enabled();
    preference.disabled = !storageAvailable || browserOptOut();
    status.textContent = !storageAvailable ? 'Měření je vypnuté: nastavení soukromí nelze uložit.' :
      browserOptOut() ? 'Měření je vypnuté podle nastavení soukromí prohlížeče.' :
      enabled() ? 'Měření návštěvnosti je povolené.' : 'Měření návštěvnosti je vypnuté.';
  }
  function start() {
    if (!enabled() || tracker) return;
    tracker = document.createElement('script');
    tracker.defer = true;
    tracker.src = 'https://cloud.umami.is/script.js';
    tracker.setAttribute('data-website-id', websiteId);
    tracker.setAttribute('data-domains', site);
    tracker.setAttribute('data-exclude-search','true');
    tracker.setAttribute('data-exclude-hash','true');
    tracker.setAttribute('data-do-not-track','true');
    tracker.setAttribute('data-performance','false');
    tracker.setAttribute('data-errors','false');
    tracker.setAttribute('data-before-send','kartickyAnalyticsBeforeSend');
    tracker.referrerPolicy = 'no-referrer';
    tracker.onload = () => { loaded = true; flush(); };
    tracker.onerror = () => { tracker.remove(); tracker = null; loaded = false; };
    document.head.append(tracker);
  }
  function initialSection() {
    for (const id of Object.keys(sections)) {
      const button = document.getElementById(id);
      if (button && (button.getAttribute('aria-selected') === 'true' || button.classList.contains('active'))) {
        section(id); break;
      }
    }
  }
  document.addEventListener('click', event => {
    const button = event.target instanceof Element ? event.target.closest('button') : null;
    if (button) section(button.id);
  }, true);
  preference?.addEventListener('change', () => {
    optedOut = !preference.checked;
    try { localStorage.setItem(optOutKey, optedOut ? '1' : '0'); } catch (_) { storageAvailable = false; }
    if (!enabled()) { pending.clear(); }
    else if (loaded) {
      // A returning visitor who re-enables tracking can count from this moment forward.
      try { Promise.resolve(window.umami?.track()).catch(() => {}); } catch (_) {}
      initialSection();
    } else { start(); initialSection(); }
    setStatus();
  });
  window.addEventListener('storage', event => {
    if (event.key !== optOutKey) return;
    optedOut = event.newValue === '1';
    if (!enabled()) pending.clear(); else { start(); initialSection(); }
    setStatus();
  });
  setStatus();
  start();
  initialSection();
})();
