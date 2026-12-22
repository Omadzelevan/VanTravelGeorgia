import { useLanguage } from "../../context/LanguageContext";

export default function ThemeToggle() {
  const {language} = useLanguage();
  const ka = language === 'ge';
  function toggle() {
    const root = document.documentElement;
    const next = root.dataset.theme === 'dark' ? 'light' : 'dark';
    root.dataset.theme = next;
    try { localStorage.setItem('vtg-theme', next); } catch { /* use this tab only */ }
  }
  return <button className="theme-toggle" type="button" onClick={toggle}>
    <svg viewBox="0 0 24 24" width="21" height="21" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" aria-hidden="true">
      <path className="moon" d="M20.8 14A9 9 0 0 1 10 3.2 9 9 0 1 0 20.8 14Z"/>
      <g className="sun"><circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5"/></g>
    </svg>
    <span className="visually-hidden moon">{language === 'ar' ? 'الوضع الليلي' : ka ? 'ღამის რეჟიმის ჩართვა' : 'Switch to night mode'}</span>
    <span className="visually-hidden sun">{language === 'ar' ? 'الوضع النهاري' : ka ? 'დღის რეჟიმის ჩართვა' : 'Switch to day mode'}</span>
  </button>;
}
