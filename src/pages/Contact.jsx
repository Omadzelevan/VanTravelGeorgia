import Rating from "../components/common/Rating";
import { useState } from "react";
import "../styles/contact.css";
import { useLanguage } from "../context/LanguageContext";
import { useSiteSettings } from "../context/SiteSettingsContext";
import { trackAnalyticsEvent } from "../utils/analytics";

const API_BASE = (import.meta.env.VITE_API_BASE || "/api").replace(/\/+$/, "");

const initialFormData = {
  name: "",
  email: "",
  phone: "",
  message: "",
};

export default function Contact({ subject, setSubject }) {
  const { t, language } = useLanguage();
  const settings = useSiteSettings();
  const [formData, setFormData] = useState(initialFormData);
  const [rating, setRating] = useState(0);
  const feedback = subject === "feedback";
  const ka = language === "ge";
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [status, setStatus] = useState({ type: "", text: "" });

  const handleChange = (event) => {
    const { name, value } = event.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setStatus({ type: "", text: "" });

    setIsSubmitting(true);

    try {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 15_000);
      let response;
      try {
        response = await fetch(`${API_BASE}/contact`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          signal: controller.signal,
          body: JSON.stringify({
            name: formData.name.trim(),
            email: formData.email.trim(),
            phone: formData.phone.trim(),
            subject: feedback && rating ? `Feedback (${rating}/5)` : subject,
            message: formData.message.trim(),
          }),
        });
      } finally {
        clearTimeout(timeoutId);
      }

      const data = await response.json().catch(() => ({}));
      if (!response.ok) {
        const validationDetails = Array.isArray(data.errors)
          ? data.errors.join(", ")
          : "";
        throw new Error(
          validationDetails || data.message || "Failed to send message"
        );
      }

      setStatus({
        type: "success",
        text: t.contact.success,
      });
      trackAnalyticsEvent('generate_lead', { lead_type: 'contact_message' });
      setFormData(initialFormData);
      setRating(0);
      setSubject("");
    } catch (error) {
      setStatus({
        type: "error",
        text:
          error.name === "AbortError"
            ? t.contact.timeout
            : t.contact.fail,
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <section className="contact" id="contact">
      <div className="contact-container">
        <div className="contact-content">
          <h2>{t.contact.title}</h2>
          <p className="contact-intro">{t.contact.intro}</p>

          {(settings.phone || settings.email || settings.address || settings.businessHours || settings.businessHoursGe) && <div className="contact-info">
            {settings.phone && <div className="info-card">
              <span className="info-icon">📞</span>
              <h3>{t.contact.phone}</h3>
              <a href={`tel:${settings.phone}`}>{settings.phone}</a>
            </div>}

            {settings.email && <div className="info-card">
              <span className="info-icon">✉️</span>
              <h3>{t.contact.email}</h3>
              <a href={`mailto:${settings.email}`}>{settings.email}</a>
            </div>}

            {settings.address && <div className="info-card">
              <span className="info-icon">📍</span>
              <h3>{t.contact.location}</h3>
              <p>{settings.address}</p>
            </div>}
            {(language === 'ar' ? settings.businessHoursAr || settings.businessHours : language === 'ge' ? settings.businessHoursGe || settings.businessHours : settings.businessHours) && <div className="info-card">
              <span className="info-icon" aria-hidden="true">🕒</span>
              <h3>{language === 'ar' ? 'ساعات العمل' : language === 'ge' ? 'სამუშაო საათები' : 'Business hours'}</h3>
              <p>{language === 'ar' ? settings.businessHoursAr || settings.businessHours : language === 'ge' ? settings.businessHoursGe || settings.businessHours : settings.businessHours}</p>
            </div>}
          </div>}

          {(settings.facebook || settings.instagram || settings.whatsapp) && <div className="social-links">
            <h3>{t.contact.followUs}</h3>
            <div className="social-icons">
              {settings.facebook && <a href={settings.facebook} aria-label="Facebook" className="social-icon" target="_blank" rel="noreferrer">
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  width="24"
                  height="24"
                  viewBox="0 0 24 24"
                  fill="currentColor"
                >
                  <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z" />
                </svg>
              </a>}
              {settings.instagram && <a href={settings.instagram} aria-label="Instagram" className="social-icon" target="_blank" rel="noreferrer">
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  width="24"
                  height="24"
                  viewBox="0 0 24 24"
                  fill="currentColor"
                >
                  <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z" />
                </svg>
              </a>}
              {settings.whatsapp && <a href={settings.whatsapp} aria-label="WhatsApp" className="social-icon" target="_blank" rel="noreferrer">
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  width="24"
                  height="24"
                  viewBox="0 0 24 24"
                  fill="currentColor"
                >
                  <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z" />
                </svg>
              </a>}
            </div>
          </div>}
        </div>

        <div className="contact-form-wrapper">
          <form className="contact-form" onSubmit={handleSubmit}>
            <h3>{feedback ? (language === 'ar' ? 'شاركنا تجربتك' : ka ? 'გაგვიზიარეთ შთაბეჭდილება' : 'Share your experience') : t.contact.formTitle}</h3>
            {status.text ? (
              <p
                className={`form-alert ${
                  status.type === "success" ? "is-success" : "is-error"
                }`}
                role={status.type === "error" ? "alert" : "status"}
              >
                {status.text}
              </p>
            ) : null}

            <div className="form-group">
              <label htmlFor="contact-name">{t.contact.nameLabel}</label>
              <input
                type="text"
                id="contact-name"
                name="name"
                placeholder={t.contact.namePlaceholder}
                value={formData.name}
                onChange={handleChange}
                required
              />
            </div>

            <div className="form-group">
              <label htmlFor="contact-email">{t.contact.emailLabel}</label>
              <input
                type="email"
                id="contact-email"
                name="email"
                placeholder={t.contact.emailPlaceholder}
                value={formData.email}
                onChange={handleChange}
                required
              />
            </div>

            <div className="form-group">
              <label htmlFor="contact-phone">{t.contact.phoneLabel}</label>
              <input
                type="tel"
                id="contact-phone"
                name="phone"
                placeholder={t.contact.phonePlaceholder}
                value={formData.phone}
                onChange={handleChange}
              />
            </div>

            <div className="form-group">
              <label htmlFor="subject">{t.contact.subjectLabel}</label>
              <select
                id="subject"
                name="subject"
                className="topic-select"
                value={subject}
                onChange={event => setSubject(event.target.value)}
                required
              >
                <option value="">{t.contact.topicPlaceholder}</option>
                <option value="booking">{t.contact.topicBooking}</option>
                <option value="custom">{t.contact.topicCustom}</option>
                <option value="question">{t.contact.topicQuestion}</option>
                <option value="feedback">{t.contact.topicFeedback}</option>
              </select>
            </div>

            {feedback && <><Rating ar={language === 'ar'} value={rating} onChange={setRating} ka={ka} />
              <p className="feedback-note">{language === 'ar' ? 'تصل ملاحظاتك إلى فريقنا ولن تُنشر تلقائيًا.' : ka ? 'შეფასება მხოლოდ გუნდს გაეგზავნება. საიტზე ავტომატურად არ გამოქვეყნდება.' : 'Your feedback goes to our team and won’t be published automatically.'}</p></>}
            <div className="form-group">
              <label htmlFor="contact-message">{t.contact.messageLabel}</label>
              <textarea
                id="contact-message"
                name="message"
                rows="4" minLength={10} maxLength={2000}
                placeholder={feedback ? (language === 'ar' ? 'كيف كانت رحلتك؟' : ka ? "როგორი იყო თქვენი მოგზაურობა?" : "How was your trip?") : t.contact.messagePlaceholder}
                value={formData.message}
                onChange={handleChange}
                required
              ></textarea>
            </div>

            <button type="submit" className="submit-btn" disabled={isSubmitting}>
              <span>{isSubmitting ? t.contact.sending : feedback ? (language === 'ar' ? 'إرسال الملاحظات' : ka ? "შეფასების გაგზავნა" : "Send feedback") : t.contact.send}</span>
              <svg
                xmlns="http://www.w3.org/2000/svg"
                width="20"
                height="20"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <line x1="22" y1="2" x2="11" y2="13"></line>
                <polygon points="22 2 15 22 11 13 2 9 22 2"></polygon>
              </svg>
            </button>
          </form>
        </div>
      </div>
    </section>
  );
}
