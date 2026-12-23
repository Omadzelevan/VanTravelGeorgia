import "../../styles/footer.css";
import { useLanguage } from "../../context/LanguageContext";
import { useSiteSettings } from "../../context/SiteSettingsContext";
import { useTours } from "../../services/useTours";

export default function Footer() {
  const { t, language } = useLanguage();
  const settings = useSiteSettings();
  const { tours } = useTours();
  const currentYear = new Date().getFullYear();

  return (
    <footer className="footer">
      <div className="footer-container">
        {/* Logo & Description */}
        <div className="footer-section footer-brand">
          <div className="footer-logo">
            <img src="/images/brand.webp" alt="VanTravelGeorgia Logo" />
          </div>
          <p className="footer-description">
            {t.footer.description}
          </p>
          <p><a href="https://commons.wikimedia.org/wiki/File:Gergeti_Trinity_Church_and_Kuru_mountain_range_as_seen_from_Kazbek_slopes,_Georgia.jpg">Gergeti © Vyacheslav Argenberg</a> · <a href="https://creativecommons.org/licenses/by/4.0/">CC BY 4.0</a> (WebP, crop)</p>
          {(settings.facebook || settings.instagram || settings.whatsapp) && <div className="footer-social">
            {settings.facebook && <a href={settings.facebook} aria-label="Facebook" className="social-link" target="_blank" rel="noreferrer">Facebook</a>}
            {settings.instagram && <a href={settings.instagram} aria-label="Instagram" className="social-link" target="_blank" rel="noreferrer">Instagram</a>}
            {settings.whatsapp && <a href={settings.whatsapp} aria-label="WhatsApp" className="social-link" target="_blank" rel="noreferrer">WhatsApp</a>}
          </div>}
        </div>

        {/* Quick Links */}
        <div className="footer-section">
          <h3 className="footer-title">{t.footer.quickLinks}</h3>
          <ul className="footer-links">
            <li><a href="/#home">{t.nav.home}</a></li>
            <li><a href="/#about">{t.footer.aboutUs}</a></li>
            <li><a href="/#tours">{t.footer.ourTours}</a></li>
            <li><a href="/#testimonials">{t.nav.testimonials}</a></li>
            <li><a href="/#contact">{t.nav.contact}</a></li>
            <li><a href="/blog">{t.nav.blog}</a></li>
          </ul>
        </div>

        {/* Popular Tours */}
        <div className="footer-section">
          <h3 className="footer-title">{t.footer.popularTours}</h3>
          <ul className="footer-links">
            {tours.slice(0, 5).map((tour) => <li key={tour.id}><a href={`/tour/${tour.id}`}>{tour.title}</a></li>)}
          </ul>
        </div>

        {/* Contact Info */}
        {(settings.phone || settings.email || settings.address || settings.businessHours || settings.businessHoursGe) && <div className="footer-section">
          <h3 className="footer-title">{t.footer.contactInfo}</h3>
          <ul className="footer-contact">
            {settings.phone && <li>
              <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"></path>
              </svg>
              <a href={`tel:${settings.phone}`}>{settings.phone}</a>
            </li>}
            {settings.email && <li>
              <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"></path>
                <polyline points="22,6 12,13 2,6"></polyline>
              </svg>
              <a href={`mailto:${settings.email}`}>{settings.email}</a>
            </li>}
            {settings.address && <li>
              <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"></path>
                <circle cx="12" cy="10" r="3"></circle>
              </svg>
              <span>{settings.address}</span>
            </li>}
            {(language === 'ar' ? settings.businessHoursAr || settings.businessHours : language === 'ge' ? settings.businessHoursGe || settings.businessHours : settings.businessHours) && <li><span aria-hidden="true">🕒</span><span>{language === 'ar' ? settings.businessHoursAr || settings.businessHours : language === 'ge' ? settings.businessHoursGe || settings.businessHours : settings.businessHours}</span></li>}
          </ul>
        </div>}
      </div>

      {/* Footer Bottom */}
      <div className="footer-bottom">
        <div className="footer-bottom-content">
          <p>
            &copy; {currentYear} VanTravelGeorgia. {t.footer.rights}
          </p>
          <div className="footer-bottom-links">
            <a href="/policies/privacy">{t.footer.privacy}</a><span>•</span>
            <a href="/policies/cancellation">{t.contact.cancellationPolicy}</a><span>•</span>
            <a href="/policies/terms">{t.footer.terms}</a>
            <span>•</span><a href="/photo-credits.txt">{language === 'ar' ? 'مصادر الصور' : language === "ge" ? "ფოტოების ავტორები" : "Photo credits"}</a>
          </div>
        </div>
      </div>
    </footer>
  );
}
