/* eslint-disable react-refresh/only-export-components */
import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { publicSiteConfig } from '../utils/siteConfig.js';

const SiteSettingsContext = createContext({ ...publicSiteConfig, businessHoursGe: '', bannerTitleGe: '' });
const API_BASE = (import.meta.env.VITE_API_BASE || '/api').replace(/\/+$/, '');

export function SiteSettingsProvider({ children }) {
  const [settings, setSettings] = useState(() => ({ ...publicSiteConfig, businessHoursGe: '', bannerTitleGe: '' }));
  useEffect(() => {
    const controller = new AbortController();
    fetch(`${API_BASE}/settings`, { signal: controller.signal })
      .then((response) => response.ok ? response.json() : Promise.reject(new Error('Settings unavailable')))
      .then((data) => setSettings((current) => ({ ...current, ...(data.settings || {}) })))
      .catch((error) => { if (error.name !== 'AbortError') return; });
    return () => controller.abort();
  }, []);
  const value = useMemo(() => settings, [settings]);
  return <SiteSettingsContext.Provider value={value}>{children}</SiteSettingsContext.Provider>;
}

export function useSiteSettings() {
  return useContext(SiteSettingsContext);
}
