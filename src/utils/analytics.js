import { publicSiteConfig } from './siteConfig.js';

const CONSENT_KEY = 'vtg_analytics_consent';
let initialized = false;

export function enableAnalytics() {
  const id = publicSiteConfig.analyticsId;
  if (typeof window !== 'undefined' && window.location.pathname.startsWith('/admin')) return;
  if (!/^G-[A-Z0-9]+$/.test(id) || initialized || typeof window === 'undefined') return;
  initialized = true;
  window.dataLayer = window.dataLayer || [];
  window.gtag = function gtag() { window.dataLayer.push(arguments); };
  window.gtag('js', new Date());
  window.gtag('consent', 'default', { analytics_storage: 'granted', ad_storage: 'denied', ad_user_data: 'denied', ad_personalization: 'denied' });
  window.gtag('config', id, { send_page_view: true, page_location: window.location.origin + window.location.pathname, page_referrer: '', allow_google_signals: false, allow_ad_personalization_signals: false });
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

export function trackContactClick(event) {
  const anchor = event.target.closest('a');
  if (!anchor) return;
  const channel = anchor.getAttribute('aria-label') === 'WhatsApp' ? 'whatsapp'
    : anchor.protocol === 'mailto:' ? 'email' : anchor.protocol === 'tel:' ? 'phone' : '';
  if (channel) trackAnalyticsEvent('contact_click', { channel });
}
