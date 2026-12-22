import ThemeToggle from "../common/ThemeToggle";
import { useState, useEffect, useRef } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import "../../styles/globals.css";
import "../../styles/mobilemenu.css";
import { useLanguage } from "../../context/LanguageContext";
import { useSiteSettings } from "../../context/SiteSettingsContext";

export default function Header() {
  const { language, setLanguage, t } = useLanguage();
  const settings = useSiteSettings();
  const location = useLocation();
  const navigate = useNavigate();
  const [isScrolled, setIsScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [activeSection, setActiveSection] = useState("home");
  const [isLanguageOpen, setIsLanguageOpen] = useState(false);
  const languageRef = useRef(null);

  const scrollToSection = (sectionId, smooth = true) => {
    const element = document.getElementById(sectionId);
    if (!element) return false;
    const headerOffset = 90;
    const top =
      element.getBoundingClientRect().top + window.pageYOffset - headerOffset;
    window.scrollTo({ top, behavior: smooth && !window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "smooth" : "auto" });
    setActiveSection(sectionId);
    return true;
  };

  // Add scroll effect to header
  useEffect(() => {
    if (location.pathname !== "/") return;
    const handleScroll = () => {
      if (window.scrollY > 50) {
        setIsScrolled(true);
      } else {
        setIsScrolled(false);
      }

      // Track active section
      const sections = ["home", "about", "tours", "testimonials", "contact"];
      const current = sections.find((section) => {
        const element = document.getElementById(section);
        if (element) {
          const rect = element.getBoundingClientRect();
          return rect.top <= 100 && rect.bottom >= 100;
        }
        return false;
      });

      if (current) {
        setActiveSection(current);
      }
    };

    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, [location.pathname]);

  useEffect(() => {
    if (location.pathname !== "/") return;
    const hashSection = location.hash.replace("#", "");
    if (!hashSection) return;
    // Wait one frame to ensure target section is rendered before scrolling.
    requestAnimationFrame(() => {
      scrollToSection(hashSection, false);
    });
  }, [location.pathname, location.hash]);

  // Prevent body scroll when menu is open
  useEffect(() => {
    if (menuOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "unset";
    }
    return () => {
      document.body.style.overflow = "unset";
    };
  }, [menuOpen]);

  useEffect(() => {
    const handleDocumentClick = (event) => {
      if (!languageRef.current?.contains(event.target)) {
        setIsLanguageOpen(false);
      }
    };

    const handleEscape = (event) => {
      if (event.key === "Escape") {
        setMenuOpen(false);
        setIsLanguageOpen(false);
      }
    };

    document.addEventListener("mousedown", handleDocumentClick);
    document.addEventListener("keydown", handleEscape);
    return () => {
      document.removeEventListener("mousedown", handleDocumentClick);
      document.removeEventListener("keydown", handleEscape);
    };
  }, []);

  const handleLanguageToggle = () => {
    setIsLanguageOpen((previous) => !previous);
  };

  const handleLanguageSelect = (value) => {
    setLanguage(value);
    setIsLanguageOpen(false);
  };

  const handleBurgerClick = () => {
    setMenuOpen(!menuOpen);
  };

  const handleLinkClick = () => {
    setMenuOpen(false);
    setIsLanguageOpen(false);
  };

  const handleNavClick = (event, sectionId) => {
    event.preventDefault();
    setMenuOpen(false);
    setIsLanguageOpen(false);

    if (location.pathname === "/") {
      scrollToSection(sectionId, true);
      navigate({search:location.search, hash:sectionId}, { replace:true });
      return;
    }

    navigate(`/#${sectionId}`);
  };

  const navLinks = [
    { id: "home", label: t.nav.home },
    { id: "about", label: t.nav.about },
    { id: "tours", label: t.nav.tours },
    { id: "testimonials", label: t.nav.testimonials },
    { id: "blog", label: t.nav.blog, to: "/blog" },
    { id: "contact", label: t.nav.contact },
  ];

  const languageOptions = [
    { value: "en", label: "EN", flag: "🇬🇧" },
    { value: "ge", label: "GE", flag: "🇬🇪" },
    { value: "ar", label: "العربية", flag: "" },
  ];
  const selectedLanguage =
    languageOptions.find((option) => option.value === language) ||
    languageOptions[0];

  return (
    <>
      <header className={`header ${isScrolled ? "scrolled" : ""}`}>
        <div className="logo">
          <a
            href="#home"
            aria-label="VanTravelGeorgia Home"
            onClick={(e) => handleNavClick(e, "home")}
          >
            <img src="/images/brand.webp" alt="VanTravelGeorgia Logo" />
          </a>
        </div>

        {/* Desktop Navigation */}
        <nav className="desktop-nav" aria-label="Main navigation">
          <ul className="nav-menu">
            {navLinks.map((link) => (
              <li key={link.id}>
                {link.to ? <Link to={link.to} className={location.pathname.startsWith(link.to) ? "nav-link active" : "nav-link"} onClick={handleLinkClick}>{link.label}</Link> : <a href={`#${link.id}`} onClick={(e) => handleNavClick(e, link.id)} className={`nav-link ${location.pathname === "/" && activeSection === link.id ? "active" : ""}`}>{link.label}</a>}
              </li>
            ))}
          </ul>
        </nav>

        {/* Right Side Actions */}
        <div className="nav">
          <ThemeToggle />
          <div className="lang-chose" ref={languageRef}>
            <label id="language-menu-label" className="visually-hidden">
              {t.nav.selectLanguage}
            </label>
            <button
              type="button"
              className={`lang-trigger ${isLanguageOpen ? "open" : ""}`}
              onClick={handleLanguageToggle}
              aria-haspopup="listbox"
              aria-expanded={isLanguageOpen}
              aria-labelledby="language-menu-label"
            >
              <span className="lang-current">
                <span className="lang-flag" aria-hidden="true">
                  {selectedLanguage.flag}
                </span>
                <span>{selectedLanguage.label}</span>
              </span>
              <span className="lang-caret" aria-hidden="true">
                ▾
              </span>
            </button>

            <div
              className={`lang-menu ${isLanguageOpen ? "open" : ""}`}
              inert={!isLanguageOpen}
              role="listbox"
              aria-label={t.nav.chooseLanguage}
            >
              {languageOptions.map((option) => (
                <button
                  key={option.value}
                  type="button"
                  role="option"
                  aria-selected={language === option.value}
                  className={`lang-option ${
                    language === option.value ? "active" : ""
                  }`}
                  onClick={() => handleLanguageSelect(option.value)}
                >
                  <span className="lang-flag" aria-hidden="true">
                    {option.flag}
                  </span>
                  <span>{option.label}</span>
                </button>
              ))}
            </div>
          </div>

          <button
            className={`burger ${menuOpen ? "active" : ""}`}
            onClick={handleBurgerClick}
            aria-label={language === 'ar' ? 'القائمة' : language === "ge" ? "მენიუ" : "Toggle mobile menu"}
            aria-expanded={menuOpen}
          >
            <span className="burger-line"></span>
            <span className="burger-line"></span>
            <span className="burger-line"></span>
          </button>
        </div>
      </header>

      {/* Mobile Menu Overlay */}
      <div
        className={`mobile-menu-overlay ${menuOpen ? "open" : ""}`}
        onClick={handleLinkClick}
        aria-hidden={!menuOpen}
      />

      {/* Mobile Menu */}
      <nav
        className={`mobile-menu ${menuOpen ? "open" : ""}`}
        inert={!menuOpen}
        aria-label="Mobile navigation"
      >
        <div className="mobile-menu-content">
          <ul className="mobile-menu-list">
            {navLinks.map((link) => (
              <li key={link.id}>
                {link.to ? <Link to={link.to} onClick={handleLinkClick}>{link.label}</Link> : <a href={`#${link.id}`} onClick={(e) => handleNavClick(e, link.id)}>{link.label}</a>}
              </li>
            ))}
          </ul>

          <div className="mobile-menu-footer">
            {(settings.facebook || settings.instagram || settings.whatsapp) && <p>{t.nav.mobileFollow}</p>}
                        <div className="mobile-social-icons">
              {settings.facebook && <a href={settings.facebook} aria-label="Facebook" target="_blank" rel="noreferrer">Facebook</a>}
              {settings.instagram && <a href={settings.instagram} aria-label="Instagram" target="_blank" rel="noreferrer">Instagram</a>}
              {settings.whatsapp && <a href={settings.whatsapp} aria-label="WhatsApp" target="_blank" rel="noreferrer">WhatsApp</a>}
            </div>
          </div>
        </div>
      </nav>
    </>
  );
}
