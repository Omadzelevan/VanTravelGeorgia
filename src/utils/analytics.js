import { publicSiteConfig } from './siteConfig.js';

const CONSENT_KEY = 'vtg_analytics_consent';
let initialized = false;

export function enableAnalytics() {
  const id = publicSiteConfig.analyticsId;
  if (!/^G-[A-Z0-9]+$/.test(id) || initialized || typeof window === 'undefined') return;
  initialized = true;
  window.dataLayer = window.dataLayer || [];
  window.gtag = function gtag() { window.dataLayer.push(arguments); };
  window.gtag('js', new Date());
  window.gtag('consent', 'default', { analytics_storage: 'granted', ad_storage: 'denied', ad_user_data: 'denied', ad_personalization: 'denied' });
  window.gtag('config', id, { send_page_view: true, allow_google_signals: false, allow_ad_personalization_signals: false });
  const script = document.createElement('script');
  script.async = true;
  script.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(id)}`;
  document.head.appendChild(script);
}

export function trackAnalyticsEvent(name, params = {}) {
  if (typeof window === 'undefined' || localStorage.getItem(CONSENT_KEY) !== 'accepted') return;
  if (window.gtag) window.gtag('event', name, params);
}

export function getAnalyticsConsent() {
  return typeof localStorage === 'undefined' ? null : localStorage.getItem(CONSENT_KEY);
}

export function setAnalyticsConsent(value) {
  localStorage.setItem(CONSENT_KEY, value);
  if (value === 'accepted') enableAnalytics();
}
