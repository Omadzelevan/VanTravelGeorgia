import { useParams } from 'react-router-dom';
import Seo from '../components/seo/Seo';
import NotFound from "./NotFound";
import Footer from '../components/layout/Footer';
import { useLanguage } from '../context/LanguageContext';
import { useSiteSettings } from '../context/SiteSettingsContext';
import '../styles/blog.css';

const policyMap = {
  privacy: { en: 'Privacy policy', ge: 'კონფიდენციალურობის პოლიტიკა', key: 'privacyPolicy' },
  cancellation: { en: 'Cancellation policy', ge: 'გაუქმების წესი', key: 'cancellationPolicy' },
  terms: { en: 'Terms of service', ge: 'მომსახურების პირობები', key: 'termsOfService' }
};

export default function PolicyPage() {
  const { kind } = useParams();
  const { language } = useLanguage();
  const settings = useSiteSettings();
  if (!Object.hasOwn(policyMap, kind)) return <NotFound />;
  const policy = policyMap[kind];
  const title = language === 'ge' ? policy.ge : policy.en;
  const text = settings[language === 'ge' ? `${policy.key}Ge` : policy.key] || '';
  return <><main className="blog-page">
    <Seo title={`${title} | VanTravelGeorgia`} description={title} path={`/policies/${kind}`} noindex={!text} image="/images/logo.png" />
    <article className="blog-article"><h1>{title}</h1>{text ? <div className="blog-body">{text}</div> : <p role="status">{language === 'ge' ? 'ეს დოკუმენტი ჯერ ბიზნესის მიერ არ არის შევსებული.' : 'This policy has not been supplied by the business yet.'}</p>}</article>
  </main><Footer />
  </>;
}
