import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { destinations, smallPhoto } from "../data/destinations";
import "../styles/home.css";
import { useLanguage } from "../context/LanguageContext";
import { useSiteSettings } from "../context/SiteSettingsContext";

const heroSources = {
  Kazbegi: { src: "/images/hero/gergeti.webp", mobile: "/images/hero/gergeti-840.webp", width: 1920 },
  Kakheti: { src: "/images/hero/kakheti.webp", mobile: "/images/hero/kakheti-840.webp", width: 1920 },
  Batumi: { src: "/images/hero/batumi.webp", mobile: "/images/hero/batumi-840.webp", width: 1920 },
  Ushguli: { src: "/images/hero/ushguli.webp", mobile: "/images/hero/ushguli-840.webp", width: 1920 },
  Tbilisi: { src: "/images/hero/tbilisi.webp", mobile: "/images/hero/tbilisi-840.webp", width: 1920 },
};

const slides = destinations.map(({ name, ge, ar, gallery }) => {
  const hero = heroSources[name];
  return name === "Kazbegi" ? {
    ar: "كنيسة غيرغيتي · كازبيغي", name: "Gergeti Trinity Church · Kazbegi", ge: "გერგეტის სამება · ყაზბეგი",
    ...hero,
  } : { name, ge, ar, ...(hero || { src: gallery[0], width: 1280 }) };
});

const motionPreference = () => window.matchMedia("(prefers-reduced-motion: reduce)");
function subscribeToMotion(onChange) {
  const media = motionPreference();
  media.addEventListener("change", onChange);
  return () => media.removeEventListener("change", onChange);
}

export default function Hero() {
  const { t, language } = useLanguage();
  const settings = useSiteSettings();
  const ar = language === "ar";
  const ka = language === "ge";
  const [index, setIndex] = useState(0);
  const reducedMotion = useSyncExternalStore(subscribeToMotion, () => motionPreference().matches, () => false);
  const [manualPause, setPaused] = useState(null);
  const [flight,setFlight]=useState(null)
  const player=useRef(null)
  const [failed,setFailed]=useState(false)
  const airborne=!failed && (flight ?? (!reducedMotion && !settings.bannerImage && !globalThis.navigator?.connection?.saveData))
  const paused = manualPause ?? reducedMotion
  const flightTitle=ar?'فوق سفانيتي':ka?'სვანეთის თავზე':'Above Svaneti'
  const flightCaption=ar?'شخارا · محاكاة ثلاثية الأبعاد':ka?'შხარა · 3D სიმულაცია':'Shkhara · 3D simulation'
  useEffect(()=>{
    if(!airborne)return
    const video=player.current
    let visible=true
    const sync=()=>{
      if(paused || document.hidden || !visible)video.pause()
      else video.play().catch(error=>{if(error.name==='NotAllowedError')setPaused(true)})
    }
    const observer=new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;sync()})
    observer.observe(video)
    document.addEventListener('visibilitychange',sync)
    sync()
    return ()=>{observer.disconnect();document.removeEventListener('visibilitychange',sync);video.pause()}
  },[paused,airborne])


  useEffect(() => {
    if (paused || airborne) return;
    const timer = setInterval(() => setIndex(current => (current + 1) % slides.length), 6000);
    return () => clearInterval(timer);
  }, [paused,airborne]);

  function move(step) {
    setFlight(false);
    setPaused(true);
    setIndex(current => (current + step + slides.length) % slides.length);
  }

  const caption = index === 0 && settings.bannerImage ? "" : ar ? slides[index].ar : ka ? slides[index].ge : slides[index].name;
  return <section id="home" className="landscape">
    {slides.map(({ src, width }, i) => {
      const custom = i === 0 && settings.bannerImage;
      const mobile = slides[i].mobile || (i === 0 ? "/images/gergeti-840.webp" : smallPhoto(src));
      return <img key={src} alt="" className={!airborne && index === i ? "visible-slide" : ""}
        fetchPriority={i === 0 ? "high" : "low"} src={custom || src}
        srcSet={custom ? undefined : `${mobile} ${i === 0 ? 840 : 640}w, ${src} ${width}w`}
        sizes="100vw" />;
    })}
    {airborne && <video className="hero-flight" aria-hidden="true" ref={player} muted playsInline loop
      poster="/images/svaneti-flight.webp" onError={e=>{if(e.target===e.currentTarget)setFailed(true)}}>
      <source media="(max-width: 800px)" src="/svaneti-small.mp4" type="video/mp4"/>
      <source src="/svaneti.webm" type="video/webm"/>
      <source src="/svaneti.mp4" type="video/mp4"/>
    </video>}
    <div className="journey-intro">
      <span>{ar ? t.home.kicker : ka ? "ინდივიდუალური ტურები" : "Private tours in Georgia"}</span>
      <h1>{(ar ? settings.bannerTitleAr : ka ? settings.bannerTitleGe : settings.bannerTitle) ||
        (ar ? "جورجيا" : ka ? "საქართველო" : "Georgia")}<i>.</i></h1>
      <p>{ar ? t.home.description : ka ? "კავკასიონის მწვერვალებიდან შავი ზღვის სანაპირომდე. აირჩიე შენი გზა." : "From the peaks of the Caucasus to the Black Sea. Choose your own route."}</p>
      <a href="#tours">{t.home.viewTours} <b aria-hidden="true">↓</b></a>
      <a href="#map">{ar ? 'استكشف الخريطة' : ka ? 'რუკა' : 'Explore map'} ↗</a>
    </div>
    <div className="slide-rail" dir="ltr">
      {slides.map((item,i)=><button key={item.name} aria-pressed={!airborne && index===i} onClick={()=>move(i-index)}>
        <b>0{i+1}</b>{ar ? destinations[i].ar : ka ? item.ge.split(' · ').at(-1) : destinations[i].name}
      </button>)}
    </div>
    <div className="landscape-controls" role="group" aria-label={ar ? "التحكم بالصور" : ka ? "ფოტოების მართვა" : "Slideshow controls"}>
      {!failed && <button className="aerial" aria-pressed={airborne} onClick={()=>{
        if(airborne){setIndex(3);setFlight(false);setPaused(true)}
        else {setFlight(true);setPaused(false)}
      }}><span aria-hidden="true">◈</span>{flightTitle}</button>}
      <small aria-live={paused ? "polite" : "off"}>{airborne ? flightCaption : caption}</small>
      <div className="landscape-switch">
        <button type="button" onClick={() => move(airborne ? 2-index : -1)} aria-label={ar ? "الصورة السابقة" : ka ? "წინა ფოტო" : "Previous photo"}>←</button>
        <output aria-live="off">{airborne ? '3D' : [index+1,' / ',slides.length]}</output>
        <button type="button" onClick={() => move(airborne ? 4-index : 1)} aria-label={ar ? "الصورة التالية" : ka ? "შემდეგი ფოტო" : "Next photo"}>→</button>
        <button type="button" onClick={() => setPaused(!paused)}
          aria-label={airborne ? (paused ? (ar?'تشغيل الرحلة':ka?'ფრენის გაგრძელება':'Play flight') : (ar?'إيقاف الرحلة':ka?'ფრენის შეჩერება':'Pause flight')) : paused ? (ar ? "تشغيل العرض" : ka ? "სლაიდშოუს გაგრძელება" : "Play slideshow") : (ar ? "إيقاف العرض" : ka ? "სლაიდშოუს შეჩერება" : "Pause slideshow")}>
          <svg viewBox="0 0 16 16" width="16" height="16" fill="currentColor" aria-hidden="true">
            <path d={paused ? "M3 1L15 8 3 15Z" : "M3 2h3v12H3zM10 2h3v12h-3z"} />
          </svg>
        </button>
      </div>
    </div>
  </section>;
}
