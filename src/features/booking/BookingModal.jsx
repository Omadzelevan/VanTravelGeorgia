import { bookingAr } from '../../data/ar';
import { travelToday } from '../../utils/travelDate';
import { useEffect, useRef, useState } from "react";
import { useLanguage } from "../../context/LanguageContext";
import { formatMoney } from "../../utils/formatMoney";
import { trackAnalyticsEvent } from "../../utils/analytics";
// import PropTypes from "prop-types";
import "../../styles/bookingmodal.css";

const API_BASE = (import.meta.env.VITE_API_BASE || "/api").replace(/\/+$/, "");

export default function BookingModal({ isOpen, onClose, tour }) {
  const { language } = useLanguage();
  const minimum = tour.groupSizeMin || 1;
  const maximum = Math.min(20, tour.groupSizeMax || 20);
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: "",
    date: "",
    guests: minimum,
    message: "",
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [errorText, setErrorText] = useState("");
  const [fieldErrors, setFieldErrors] = useState({});
  const [reference, setReference] = useState("");
  const [receiptQueued, setReceiptQueued] = useState(false);
  const [requestId, setRequestId] = useState(() => window.crypto.randomUUID());
  const modalRef = useRef(null);
  const closeButtonRef = useRef(null);
  const onCloseRef = useRef(onClose);
  const errorSummaryRef = useRef(null);
  const lastAttemptRef = useRef(null);
  const copy = language === 'ar' ? bookingAr : language === 'ge' ? {
    close: 'დახურვა', title: 'მოითხოვე ტური', name: 'სრული სახელი *', email: 'ელფოსტის მისამართი *', phone: 'ტელეფონის ნომერი *', date: 'სასურველი თარიღი *', guests: 'სტუმრების რაოდენობა', message: 'დამატებითი მოთხოვნა (არასავალდებულო)', messagePlaceholder: 'დაწერეთ სპეციალური მოთხოვნა ან შეკითხვა…',
    perPerson: 'ფასი ერთ სტუმარზე:', guestCount: 'სტუმრების რაოდენობა:', total: 'სავარაუდო ჯამი:', submit: 'ტურის მოთხოვნის გაგზავნა', submitting: 'იგზავნება…', disclaimer: 'მოთხოვნა დადასტურებული არ არის. ჩვენი გუნდი ხელმისაწვდომობას შეამოწმებს და დაგიკავშირდებათ.',
    received: 'მოთხოვნა მიღებულია', thanks: 'გმადლობთ, რომ მოითხოვეთ ტური:', reference: 'მოთხოვნის ნომერი:', receipt: 'მოთხოვნის მიღების წერილი გაიგზავნა მისამართზე', delayed: 'მოთხოვნა შენახულია, ელფოსტის გაგზავნა შეფერხდა:', notConfirmed: 'ტური ჯერ დადასტურებული არ არის. ხელმისაწვდომობის შემოწმების შემდეგ დაგიკავშირდებით.',
    genericError: 'მოთხოვნა ვერ გაიგზავნა. შეამოწმეთ მონაცემები და სცადეთ ხელახლა.',
  } : {
    close: 'Close', title: 'Request Your Tour', name: 'Full Name *', email: 'Email Address *', phone: 'Phone Number *', date: 'Preferred Date *', guests: 'Number of Guests', message: 'Special Requests (Optional)', messagePlaceholder: 'Any special requirements or questions…',
    perPerson: 'Price per person:', guestCount: 'Number of guests:', total: 'Estimated total:', submit: 'Send Tour Request', submitting: 'Sending…', disclaimer: 'Your request is not confirmed. Our team will check availability and contact you.',
    received: 'Request received', thanks: 'Thanks for requesting:', reference: 'Reference:', receipt: 'A request receipt was accepted for delivery to', delayed: 'The request was saved, but email delivery is delayed for', notConfirmed: 'The tour is not confirmed yet. Our team will contact you after checking availability.',
    genericError: 'The request could not be sent. Check your details and try again.',
  };
  function closeModal() {
    if (isSuccess) {
      setFormData({ name: '', email: '', phone: '', date: '', guests: minimum, message: '' });
      setRequestId(window.crypto.randomUUID());
      lastAttemptRef.current = null;
    }
    setIsSuccess(false); setErrorText(''); setFieldErrors({}); setReference(''); setReceiptQueued(false);
    onClose();
  }
  useEffect(() => { onCloseRef.current = closeModal; });
  useEffect(() => { if (errorText) errorSummaryRef.current?.focus(); }, [errorText]);
  useEffect(() => {
    if (!isOpen) return undefined;
    const previouslyFocused = document.activeElement;
    const overflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    closeButtonRef.current?.focus();
    const handleKeyDown = (event) => {
      if (event.key === "Escape" && !isSubmitting) {
        event.preventDefault();
        onCloseRef.current();
        return;
      }
      if (event.key !== "Tab") return;
      const focusable = modalRef.current?.querySelectorAll('a[href], button:not([disabled]), input:not([disabled]), textarea:not([disabled]), select:not([disabled]), [tabindex]:not([tabindex="-1"])');
      if (!focusable?.length) return;
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus(); }
      else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus(); }
    };
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("keydown", handleKeyDown);
      document.body.style.overflow = overflow;
      previouslyFocused?.focus?.();
    };
  }, [isOpen, isSubmitting]);

  useEffect(() => {
    if (isOpen) trackAnalyticsEvent('booking_form_open', { tour_id: String(tour.id) });
  }, [isOpen, tour.id]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setErrorText('');
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
    setFieldErrors((previous) => ({ ...previous, [name]: '' }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorText("");
    setFieldErrors({});
    setIsSubmitting(true);
    const requestPayload = {
      tourId: tour.id,
      name: formData.name.trim(),
      email: formData.email.trim(),
      phone: formData.phone.trim(),
      date: formData.date,
      guests: Number(formData.guests),
      language,
      message: formData.message.trim(),
    };
    const fingerprint = JSON.stringify(requestPayload);
    const activeRequestId = lastAttemptRef.current && lastAttemptRef.current.fingerprint !== fingerprint
      ? window.crypto.randomUUID()
      : requestId;
    lastAttemptRef.current = { fingerprint, requestId: activeRequestId };
    if (activeRequestId !== requestId) setRequestId(activeRequestId);
    const controller = new AbortController();
    const timeoutId = window.setTimeout(() => controller.abort(), 30_000);

    try {
      const response = await fetch(`${API_BASE}/bookings`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        signal: controller.signal,
        body: JSON.stringify({ ...requestPayload, requestId: activeRequestId }),
      });

      const data = await response.json().catch(() => ({}));
      if (!response.ok || !data.success) {
        if (Array.isArray(data.errors)) {
          const mapped = {};
          for (const message of data.errors) {
            const normalized = String(message).toLowerCase();
            const field = ['name', 'email', 'phone', 'date', 'guests', 'message'].find((key) => normalized.includes(key));
            if (field) mapped[field] = message;
          }
          setFieldErrors(mapped);
        }
        throw new Error(data.message || "Booking request failed");
      }

      setIsSuccess(true);
      setFieldErrors({});
      setReference(data.reference || "");
      setReceiptQueued(data.emailDelivery?.[1] === true);
      trackAnalyticsEvent('generate_lead', { lead_type: 'tour_request', tour_id: String(tour.id), value: totalPrice, currency: tour.currency || 'USD', guests: Number(formData.guests) });
    } catch (error) {
      setErrorText(language !== 'en' ? copy.genericError : (error.message || copy.genericError));
    } finally {
      window.clearTimeout(timeoutId);
      setIsSubmitting(false);
    }
  };

  const totalPrice = tour.price * formData.guests;

  if (!isOpen) return null;

  return (
      <div className="booking-modal-overlay" onClick={isSubmitting ? undefined : closeModal}>
      <div className="booking-modal" ref={modalRef} role="dialog" aria-modal="true" aria-labelledby="booking-modal-title" onClick={(e) => e.stopPropagation()}>
          <button ref={closeButtonRef} type="button" className="modal-close" onClick={closeModal} disabled={isSubmitting} aria-label={copy.close}>
          ✕
        </button>

        {!isSuccess ? (
          <>
            <div className="request-layout">
            <aside className="request-trip">
              <img src={tour.image} alt="" onError={e => { e.currentTarget.hidden = true; }} />
              <div>
                <p className="modal-tour-title">{tour.title}</p>
                <p>{[tour.location, tour.duration].filter(Boolean).join(' · ')}</p>
              </div>
            </aside>
            <div className="request-fields">
            <div className="modal-header">
              <h2 id="booking-modal-title">{copy.title}</h2>
            </div>

            <form className="booking-form" onSubmit={handleSubmit}>
              <div className="form-row">
                <div className="form-group">
                  <label htmlFor="name">{copy.name}</label>
                  <input
                    type="text"
                    id="name"
                    name="name"
                    value={formData.name}
                    onChange={handleChange}
                    autoComplete="name"
                    aria-invalid={fieldErrors.name ? 'true' : undefined}
                    aria-describedby={fieldErrors.name ? 'booking-name-error' : undefined}
                    required
                  />
                  {fieldErrors.name && <span id="booking-name-error" className="booking-error">{language === 'ge' ? 'შეამოწმეთ სახელი.' : language === 'ar' ? 'تحقق من الاسم' : fieldErrors.name}</span>}
                </div>

                <div className="form-group">
                  <label htmlFor="email">{copy.email}</label>
                  <input
                    type="email"
                    id="email"
                    name="email"
                    value={formData.email}
                    onChange={handleChange}
                    autoComplete="email"
                    aria-invalid={fieldErrors.email ? 'true' : undefined}
                    aria-describedby={fieldErrors.email ? 'booking-email-error' : undefined}
                    required
                  />
                  {fieldErrors.email && <span id="booking-email-error" className="booking-error">{language === 'ge' ? 'შეამოწმეთ ელფოსტის მისამართი.' : language === 'ar' ? 'تحقق من البريد الإلكتروني' : fieldErrors.email}</span>}
                </div>
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label htmlFor="phone">{copy.phone}</label>
                  <input
                    type="tel"
                    id="phone"
                    name="phone"
                    value={formData.phone}
                    onChange={handleChange}
                    autoComplete="tel"
                    aria-invalid={fieldErrors.phone ? 'true' : undefined}
                    aria-describedby={fieldErrors.phone ? 'booking-phone-error' : undefined}
                    required
                  />
                  {fieldErrors.phone && <span id="booking-phone-error" className="booking-error">{language === 'ge' ? 'შეამოწმეთ ტელეფონის ნომერი.' : language === 'ar' ? 'تحقق من رقم الهاتف' : fieldErrors.phone}</span>}
                </div>

                <div className="form-group">
                  <label htmlFor="date">{copy.date}</label>
                  <input
                    type="date"
                    id="date"
                    name="date"
                    value={formData.date}
                    onChange={handleChange}
                    min={travelToday()}
                    required
                    aria-invalid={fieldErrors.date ? 'true' : undefined}
                    aria-describedby={fieldErrors.date ? 'booking-date-error' : undefined}
                  />
                  {fieldErrors.date && <span id="booking-date-error" className="booking-error">{language === 'ge' ? 'შეამოწმეთ სასურველი თარიღი.' : language === 'ar' ? 'تحقق من التاريخ' : fieldErrors.date}</span>}
                </div>
              </div>

              <div className="form-group guest-field">
                <label htmlFor="guests">{copy.guests}</label>
                <div className="guests-selector">
                  <button
                    disabled={formData.guests === minimum}
                    aria-label={language === 'ar' ? 'إنقاص العدد' : language === 'ge' ? 'სტუმრის გამოკლება' : 'Remove guest'}
                    type="button"
                    onClick={() =>
                      setFormData((prev) => ({
                        ...prev,
                        guests: Math.max(minimum, prev.guests - 1),
                      }))
                    }
                    className="guests-btn"
                  >
                    -
                  </button>
                  <input
                    type="number"
                    id="guests"
                    name="guests"
                    value={formData.guests}
                    onChange={handleChange}
                    min={minimum}
                    max={maximum}
                    readOnly
                    aria-invalid={fieldErrors.guests ? 'true' : undefined}
                    aria-describedby={fieldErrors.guests ? 'booking-guests-error' : undefined}
                  />
                  <button
                    disabled={formData.guests === maximum}
                    aria-label={language === 'ar' ? 'زيادة العدد' : language === 'ge' ? 'სტუმრის დამატება' : 'Add guest'}
                    type="button"
                    onClick={() =>
                      setFormData((prev) => ({
                        ...prev,
                        guests: Math.min(maximum, prev.guests + 1),
                      }))
                    }
                    className="guests-btn"
                  >
                    +
                  </button>
                </div>
                {fieldErrors.guests && <span id="booking-guests-error" className="booking-error">{language === 'ge' ? 'სტუმრების რაოდენობა უნდა იყოს 1-დან 20-მდე.' : language === 'ar' ? 'تحقق من عدد المسافرين' : fieldErrors.guests}</span>}
              </div>

              <div className="form-group">
                <label htmlFor="message">{copy.message}</label>
                <textarea
                  id="message"
                  name="message"
                  value={formData.message}
                  onChange={handleChange}
                  rows="2" maxLength={2000}
                  placeholder={copy.messagePlaceholder}
                  aria-invalid={fieldErrors.message ? 'true' : undefined}
                  aria-describedby={fieldErrors.message ? 'booking-message-error' : undefined}
                ></textarea>
                {fieldErrors.message && <span id="booking-message-error" className="booking-error">{language === 'ge' ? 'შეამოწმეთ დამატებითი მოთხოვნა.' : language === 'ar' ? 'تحقق من الرسالة' : fieldErrors.message}</span>}
              </div>

              <div className="request-total" aria-live="polite">
                <div>{copy.total}<small>{formatMoney(tour.price, tour.currency, language)} × {formData.guests}</small></div>
                <strong>{formatMoney(totalPrice, tour.currency, language)}</strong>
              </div>
              <button
                type="submit"
                className="submit-booking-btn"
                disabled={isSubmitting}
              >
                {isSubmitting ? (
                  <span className="loading-spinner">{copy.submitting}</span>
                ) : (
                  copy.submit
                )}
              </button>

              <p className="booking-disclaimer">
                {copy.disclaimer}
              </p>
              {errorText ? <p ref={errorSummaryRef} id="booking-error-summary" className="booking-error" role="alert" tabIndex="-1">{errorText}</p> : null}
            </form>
            </div></div>
          </>
        ) : (
          <div className="success-message">
            <div className="success-icon">✓</div>
            <h2 id="booking-modal-title">{copy.received}</h2>
            <p>
              {copy.thanks} <strong>{tour.title}</strong>.
            </p>
            {reference && <p>{copy.reference} <strong>{reference}</strong></p>}
            <p>
              {receiptQueued ? `${copy.receipt} ` : `${copy.delayed} `}
              <strong>{formData.email}</strong>.
            </p>
            <p className="success-note">
              {copy.notConfirmed}
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
