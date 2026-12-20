import {
  BrowserRouter as Router,
  Routes,
  Route,
  Navigate,
  useLocation,
} from "react-router-dom";
import { useEffect, useLayoutEffect, useMemo } from "react";
import "./App.css";
import Header from "./components/layout/Header";
import Home from "./pages/Home";
import TourGallery from "./components/tour/TourGallery";
import TourDetail from "./components/tour/TourDetail";
import About from "./pages/About";
import Contact from "./pages/Contact";
import Testimonials from "./pages/Testimonials";
import Admin from "./pages/Admin";
import Blog from "./pages/Blog";
import AnalyticsConsent from "./components/common/AnalyticsConsent";
import PolicyPage from "./pages/PolicyPage";
import Footer from "./components/layout/Footer";
import { LanguageProvider } from "./context/LanguageContext";
import { SiteSettingsProvider } from "./context/SiteSettingsContext";
import Seo from "./components/seo/Seo";
import { useSiteSettings } from "./context/SiteSettingsContext";
const ADMIN_UI_ENABLED = import.meta.env.VITE_ENABLE_ADMIN === "true";

function HomePage() {
  const settings = useSiteSettings();
  const businessJsonLd = useMemo(() => {
    if (!settings.phone && !settings.email && !settings.address) return undefined;
    return {
      "@context": "https://schema.org",
      "@type": "TravelAgency",
      name: "VanTravelGeorgia",
      url: import.meta.env.VITE_SITE_URL || window.location.origin,
      image: `${import.meta.env.VITE_SITE_URL || window.location.origin}/images/logo.png`,
      areaServed: { "@type": "Country", name: "Georgia" },
      ...(settings.phone ? { telephone: settings.phone } : {}),
      ...(settings.email ? { email: settings.email } : {}),
      ...(settings.address ? { address: settings.address } : {})
    };
  }, [settings.phone, settings.email, settings.address]);
  return (
    <>
      <Seo
        title="VanTravelGeorgia | Private Tours in Georgia"
        description="Private tours across Georgia: mountains, wine regions, coastal routes and cultural adventures with VanTravelGeorgia."
        path="/"
        image="/images/logo.png"
        jsonLd={businessJsonLd}
      />
      <main><Home />
      <TourGallery />
      <About />
      <Testimonials />
      <Contact /></main>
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
      <Router>
        <ScrollToTop />
        <div className="App">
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
                    <Admin />
                  </>
                ) : (
                  <Navigate to="/" replace />
                )
              }
            />
          </Routes>
        </div>
      </Router>
      </SiteSettingsProvider>
    </LanguageProvider>
  );
}

export default App;
