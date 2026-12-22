import DestinationFilms from "./components/tour/DestinationFilms";
import { trackContactClick } from "./utils/analytics";
import {
  Routes,
  Route,
  Navigate,
  useLocation,
} from "react-router-dom";
import { lazy, Suspense, useState, useEffect, useLayoutEffect, useMemo } from "react";
import Header from "./components/layout/Header";
import Home from "./pages/Home";
import TourGallery from "./components/tour/TourGallery";
import TourDetail from "./components/tour/TourDetail";
import About from "./pages/About";
import Contact from "./pages/Contact";
import Testimonials from "./pages/Testimonials";
import NotFound from "./pages/NotFound";
import Blog from "./pages/Blog";
import AnalyticsConsent from "./components/common/AnalyticsConsent";
import PolicyPage from "./pages/PolicyPage";
import Footer from "./components/layout/Footer";
import { LanguageProvider, useLanguage } from "./context/LanguageContext";
import { SiteSettingsProvider } from "./context/SiteSettingsContext";
import Seo from "./components/seo/Seo";
import { useSiteSettings } from "./context/SiteSettingsContext";
const Admin = lazy(() => import("./pages/Admin"));
const ADMIN_UI_ENABLED = import.meta.env.VITE_ENABLE_ADMIN === "true";

function HomePage() {
  const [subject, setSubject] = useState("");
  function openFeedback() {
    setSubject("feedback");
    const name = document.getElementById("contact-name");
    name?.focus({ preventScroll: true });
    name?.scrollIntoView({ block: "center" });
  }
  const { language } = useLanguage();
  const ka = language === "ge";
  const settings = useSiteSettings();
  const businessJsonLd = useMemo(() => {

    return {
      "@context": "https://schema.org",
      "@type": "TravelAgency",
      name: "VanTravelGeorgia",
      url: import.meta.env.VITE_SITE_URL || globalThis.location?.origin || "",
      image: `${import.meta.env.VITE_SITE_URL || globalThis.location?.origin || ""}/images/logo.png`,
      areaServed: { "@type": "Country", name: "Georgia" },
      ...(settings.phone ? { telephone: settings.phone } : {}),
      ...(settings.email ? { email: settings.email } : {}),
      ...(settings.address ? { address: settings.address } : {})
    };
  }, [settings.phone, settings.email, settings.address]);
  return (
    <>
      <Seo
        title={language === "ar" ? "جولات خاصة في جورجيا | VanTravelGeorgia" : ka ? "ინდივიდუალური ტურები საქართველოში | VanTravelGeorgia" : "Private Tours in Georgia | VanTravelGeorgia"}
        description={language === "ar" ? "استكشف مسارات جورجيا واطلب موعدًا لجولتك الخاصة." : ka ? "აირჩიეთ ტური საქართველოში და მოითხოვეთ სასურველი თარიღი. ჩვენი გუნდი შეამოწმებს ხელმისაწვდომობას." : "Browse private tours in Georgia, compare itineraries and request dates for your group. Our team checks availability before confirming."}
        path="/"
        image={settings.bannerImage || "/images/gergeti-1920.webp"}
        jsonLd={businessJsonLd}
      />
      <main><Home />
      <TourGallery />
      <DestinationFilms />
      <About />
      <Testimonials onFeedback={openFeedback} />
      <Contact subject={subject} setSubject={setSubject} /></main>
      <Footer></Footer>
    </>
  );
}

function ScrollToTop() {
  const location = useLocation();

  useEffect(() => {
    if (!("scrollRestoration" in window.history)) return;
    const previous = window.history.scrollRestoration;
    window.history.scrollRestoration = "manual";
    return () => {
      window.history.scrollRestoration = previous;
    };
  }, []);

  useLayoutEffect(() => {
    if (location.hash) return;
    window.scrollTo({ top: 0, behavior: "auto" });
  }, [location.pathname, location.hash]);

  return null;
}

function App() {
  return (
    <LanguageProvider>
      <SiteSettingsProvider>
        <ScrollToTop />
        <div className="App" onClick={trackContactClick}>
          <Header />
          <AnalyticsConsent />
          <Routes>
            <Route path="/" element={<HomePage />} />
            <Route path="/blog" element={<Blog />} />
            <Route path="/blog/:slug" element={<Blog />} />
            <Route path="/policies/:kind" element={<PolicyPage />} />
            <Route path="/tour/:id" element={<TourDetail />} />
            <Route
              path="/admin"
              element={
                ADMIN_UI_ENABLED ? (
                  <>
                    <Seo
                      title="Admin | VanTravelGeorgia"
                      description="Admin dashboard for VanTravelGeorgia."
                      path="/admin"
                      noindex
                      image="/images/logo.png"
                    />
                    <Suspense fallback={<p role="status">Loading…</p>}><Admin /></Suspense>
                  </>
                ) : (
                  <Navigate to="/" replace />
                )
              }
            />
            <Route path="*" element={<NotFound />} />
          </Routes>
        </div>
      </SiteSettingsProvider>
    </LanguageProvider>
  );
}

export default App;
