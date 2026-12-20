import { useEffect, useState, useSyncExternalStore } from "react";
import { destinations, smallPhoto } from "../data/destinations";
import "../styles/home.css";
import { useLanguage } from "../context/LanguageContext";
import { useSiteSettings } from "../context/SiteSettingsContext";

const slides = destinations.map(({ name, ge, gallery }) => name === "Kazbegi" ? {
  name: "Gergeti Trinity Church · Kazbegi", ge: "გერგეტის სამება · ყაზბეგი",
  src: "/images/gergeti-1920.webp", width: 1920,
} : { name, ge, src: gallery[0], width: name === "Batumi" ? 1440 : 1280 });

const motionPreference = () => window.matchMedia("(prefers-reduced-motion: reduce)");
function subscribeToMotion(onChange) {
  const media = motionPreference();
  media.addEventListener("change", onChange);
  return () => media.removeEventListener("change", onChange);
}

export default function Hero() {
  const { t, language } = useLanguage();
  const settings = useSiteSettings();
  const ka = language === "ge";
  const [index, setIndex] = useState(0);
  const reducedMotion = useSyncExternalStore(subscribeToMotion, () => motionPreference().matches, () => false);
  const [manualPause, setPaused] = useState(null);
  const paused = manualPause ?? reducedMotion;

  useEffect(() => {
    if (paused) return;
    const timer = setInterval(() => setIndex(current => (current + 1) % slides.length), 6000);
    return () => clearInterval(timer);
  }, [paused]);

  function move(step) {
    setPaused(true);
    setIndex(current => (current + step + slides.length) % slides.length);
  }

  const caption = index === 0 && settings.bannerImage ? "" : ka ? slides[index].ge : slides[index].name;
  return <section id="home" className="landscape">
    {slides.map(({ src, width }, i) => {
      const custom = i === 0 && settings.bannerImage;
      const mobile = i === 0 ? "/images/gergeti-840.webp" : smallPhoto(src);
      return <img key={src} alt="" className={index === i ? "visible-slide" : ""}
        fetchPriority={i === 0 ? "high" : "low"} src={custom || src}
        srcSet={custom ? undefined : `${mobile} ${i === 0 ? 840 : 640}w, ${src} ${width}w`}
        sizes="100vw" />;
    })}
    <div>
      <span>{ka ? "ინდივიდუალური ტურები" : "Private tours in Georgia"}</span>
      <h1>{(ka ? settings.bannerTitleGe : settings.bannerTitle) || (ka ? <>აღმოაჩინე<br/>საქართველო</> : <>Georgia, at<br/><em>your pace.</em></>)}</h1>
      <p>{ka ? "აირჩიეთ მარშრუტი და სასურველი თარიღი. ჩვენი გუნდი ხელმისაწვდომობას შეამოწმებს და დაგიკავშირდებათ." : "Choose a route and request your dates. Our team checks availability before confirming your trip."}</p>
      <a href="#tours">{t.home.viewTours} <b aria-hidden="true">↓</b></a>
      <a href="#contact">{t.home.contactUs}</a>
    </div>
    <div className="landscape-controls" role="group" aria-label={ka ? "ფოტოების მართვა" : "Slideshow controls"}>
      <small aria-live={paused ? "polite" : "off"}>{caption}</small>
      <div className="landscape-switch">
        <button type="button" onClick={() => move(-1)} aria-label={ka ? "წინა ფოტო" : "Previous photo"}>←</button>
        <output aria-live="off">{index + 1} / {slides.length}</output>
        <button type="button" onClick={() => move(1)} aria-label={ka ? "შემდეგი ფოტო" : "Next photo"}>→</button>
        <button type="button" onClick={() => setPaused(!paused)}
          aria-label={paused ? (ka ? "სლაიდშოუს გაგრძელება" : "Play slideshow") : (ka ? "სლაიდშოუს შეჩერება" : "Pause slideshow")}>
          <svg viewBox="0 0 16 16" width="16" height="16" fill="currentColor" aria-hidden="true">
            <path d={paused ? "M3 1L15 8 3 15Z" : "M3 2h3v12H3zM10 2h3v12h-3z"} />
          </svg>
        </button>
      </div>
    </div>
  </section>;
}
