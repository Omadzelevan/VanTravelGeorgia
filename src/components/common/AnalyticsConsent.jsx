import { useEffect, useState } from 'react';
import { useLanguage } from '../../context/LanguageContext';
import { getAnalyticsConsent, setAnalyticsConsent } from '../../utils/analytics';
import { publicSiteConfig } from '../../utils/siteConfig';
import '../../styles/analytics-consent.css';

export default function AnalyticsConsent() {
  const { language } = useLanguage();
  const [choice, setChoice] = useState(() => getAnalyticsConsent());
  useEffect(() => {
    if (choice === 'accepted') setAnalyticsConsent('accepted');
  }, [choice]);
  if (!publicSiteConfig.analyticsId || choice) return null;
  const text = language === 'ar' ? 'تساعدنا ملفات التحليلات الاختيارية في فهم استخدام الموقع دون جمع الأسماء أو عناوين البريد أو أرقام الهواتف.' : language === 'ge'
    ? 'ანალიტიკური ქუქიები გვეხმარება გავიგოთ, როგორ იყენებენ საიტს. შეგროვებული მოვლენის მონაცემები არ შეიცავს სახელს, ელფოსტას ან ტელეფონს.'
    : 'Optional analytics cookies help us understand how the site is used. Tracked events do not include names, email addresses or phone numbers.';
  const accept = language === 'ar' ? 'السماح بالتحليلات' : language === 'ge' ? 'თანხმობა' : 'Accept analytics';
  const reject = language === 'ar' ? 'رفض' : language === 'ge' ? 'უარი' : 'Decline';
  return <aside className="analytics-consent" aria-label={language === 'ar' ? 'خيارات ملفات تعريف الارتباط' : language === 'ge' ? 'ქუქიების არჩევანი' : 'Cookie choices'}>
    <p>{text}</p>
    <div><button onClick={() => { setAnalyticsConsent('accepted'); setChoice('accepted'); }}>{accept}</button><button onClick={() => { setAnalyticsConsent('declined'); setChoice('declined'); }}>{reject}</button></div>
  </aside>;
}
