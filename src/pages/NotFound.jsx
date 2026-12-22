import { Link } from 'react-router-dom';
import Seo from '../components/seo/Seo';
import { useLanguage } from '../context/LanguageContext';

export default function NotFound() {
  const { language, t } = useLanguage();
  const title = language === 'ar' ? 'الصفحة غير موجودة' : language === 'ge' ? 'გვერდი ვერ მოიძებნა' : 'Page not found';
  return <main className="notice">
    <Seo title={title} description={title} path={window.location.pathname} noindex />
    <h1>404 · {title}</h1>
    <Link to="/#tours">{t.home.viewTours}</Link>
  </main>;
}
