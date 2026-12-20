import "../styles/home.css";
import { useLanguage } from "../context/LanguageContext";
import { useSiteSettings } from "../context/SiteSettingsContext";

export default function Hero() {
  const { t, language } = useLanguage();
  const settings = useSiteSettings();
  const ka = language === "ge";
  return <section id="home" className="landscape">
    <img alt="" fetchPriority="high" src={settings.bannerImage || "/images/gergeti-1920.webp"}
      srcSet={settings.bannerImage ? undefined : "/images/gergeti-840.webp 840w, /images/gergeti-1920.webp 1920w"} sizes="100vw" />
    <div>
      <span>{ka ? "ინდივიდუალური ტურები" : "Private tours in Georgia"}</span>
      <h1>{(ka ? settings.bannerTitleGe : settings.bannerTitle) || (ka ? <>აღმოაჩინე<br/>საქართველო</> : <>Georgia, at<br/><em>your pace.</em></>)}</h1>
      <p>{ka ? "აირჩიეთ მარშრუტი და სასურველი თარიღი. ჩვენი გუნდი ხელმისაწვდომობას შეამოწმებს და დაგიკავშირდებათ." : "Choose a route and request your dates. Our team checks availability before confirming your trip."}</p>
      <a href="#tours">{t.home.viewTours} <b aria-hidden="true">↓</b></a>
      <a href="#contact">{t.home.contactUs}</a>
    </div>
    {!settings.bannerImage && <small>{ka ? "გერგეტის სამება · ყაზბეგი" : "Gergeti Trinity Church · Kazbegi"}</small>}
  </section>;
}
