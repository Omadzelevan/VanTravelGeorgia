import { ModelButton } from "./Explore";
import { Film } from "./DestinationFilms";
import { smallPhoto } from "../../data/destinations";
import { trackAnalyticsEvent } from '../../utils/analytics';
import { useParams, useNavigate } from "react-router-dom";
import { useEffect, useState } from "react";
import BookingModal from "../../features/booking/BookingModal";
import "../../styles/tourdetail.css";
import Seo from "../seo/Seo";
import { useTours } from "../../services/useTours";
import { formatMoney } from "../../utils/formatMoney";
import { useSiteSettings } from "../../context/SiteSettingsContext";
import { useLanguage } from "../../context/LanguageContext";

function buildPexelsSrcSet(url) {
  if (!url.includes("pexels.com")) return undefined;
  return [640, 960, 1280, 1600]
    .map((width) => `${url.replace(/w=\d+/, `w=${width}`)} ${width}w`)
    .join(", ");
}
export default function TourDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { t, language } = useLanguage();
  const { tours, loading, error } = useTours();
  const settings = useSiteSettings();
  const [isBookingOpen, setIsBookingOpen] = useState(false);
  const [activeImageIndex, setActiveImageIndex] = useState(0);
  const tour = tours.find((item) => String(item.id) === id);
  const heroImages = tour?.gallery?.length
    ? tour.gallery
    : tour?.image
    ? [tour.image]
    : [];
  const currentImageIndex = heroImages.length
    ? activeImageIndex % heroImages.length
    : 0;

  useEffect(() => {
    if (tour?.id) trackAnalyticsEvent('view_item', { tour_id: String(tour.id) });
  }, [tour?.id]);

  if (!tour && loading) return <div className="tour-not-found" role="status">{language === 'ar' ? 'جارٍ تحميل الجولة…' : language === "ge" ? "იტვირთება…" : "Loading tour…"}</div>;
  if (!tour && error) return <main className="notice"><p role="alert">{language === 'ar' ? 'تعذّر تحميل الجولة.' : language === 'ge' ? 'ტურის ჩატვირთვა ვერ მოხერხდა.' : 'We could not load this tour.'}</p><a href="/#contact">{t.home.contactUs}</a></main>;
  if (!tour) {
    return (
      <div className="tour-not-found">
        <Seo
          title={t.tours.detail.notFound}
          description={t.tours.detail.notFound}
          path={`/tour/${id}`}
          noindex
          image="/images/logo.png"
        />
        <h2>{t.tours.detail.notFound}</h2>
        <button onClick={() => navigate("/")}>{t.tours.detail.backToTours}</button>
      </div>
    );
  }

  const handleBooking = () => {
    setIsBookingOpen(true);
  };

  const handlePrevImage = () => {
    const size = heroImages.length;
    if (!size) return;
    setActiveImageIndex((previous) => ((previous % size) - 1 + size) % size);
  };

  const handleNextImage = () => {
    const size = heroImages.length;
    if (!size) return;
    setActiveImageIndex((previous) => (previous + 1) % size);
  };

  return (
    <div className="tour-detail">
      <nav className="crumb" aria-label={language === 'ar' ? 'مسار التنقل' : language === "ge" ? "ნავიგაცია" : "Breadcrumb"}><a href={language === 'ar' ? '/?lang=ar' : language === "ge" ? "/?lang=ka" : "/"}>{t.nav.home}</a> / <span aria-current="page">{tour.title}</span></nav>
      <Seo
        title={`${tour.seoTitle || tour.title} | VanTravelGeorgia`}
        description={tour.seoDescription || tour.description}
        path={`/tour/${tour.id}`}
        image={tour.image}
        jsonLd={{
          "@context": "https://schema.org",
          "@graph": [{
          "@type": "TouristTrip",
          name: tour.title,
          description: tour.description,


          provider: { "@type": "TravelAgency", name: "VanTravelGeorgia" },
          itinerary: { "@type": "Place", name: tour.location },
          offers: {
            "@type": "Offer",
            priceCurrency: tour.currency || "USD",
            price: tour.price,
          },
          }, {
            "@type": "BreadcrumbList",
            itemListElement: [
              { "@type": "ListItem", position: 1, name: t.nav.home, item: (import.meta.env.VITE_SITE_URL || window.location.origin) + (language === 'ar' ? '/?lang=ar' : language === "ge" ? "/?lang=ka" : "/") },
              { "@type": "ListItem", position: 2, name: tour.title }
            ]
          }]
        }}
      />
      {/* Hero Section */}
      <div className="tour-detail-hero">
        <div className="tour-detail-hero-slides" aria-hidden="true">
          {heroImages.map((img, index) => (
            <img
              key={img}
              src={img}
              onError={(event) => { event.currentTarget.removeAttribute("srcset"); event.currentTarget.src = '/images/travel-placeholder.svg'; }}
              srcSet={buildPexelsSrcSet(img)}
              sizes="100vw"
              alt=""
              loading={index === 0 ? "eager" : "lazy"}
              decoding="async"
              className={`tour-detail-hero-slide ${
                index === currentImageIndex ? "active" : ""
              }`}
            />
          ))}
        </div>
        <div className="tour-detail-hero-overlay">
          <button
            className="back-button"
            onClick={() => navigate("/#tours")}
            aria-label={t.tours.detail.back}
          >
            ← {t.tours.detail.back}
          </button>
          <div className="tour-detail-hero-content">
            <span className="tour-category-badge">{t.tours.filters[tour.category] || tour.category}</span>
            {tour.demo && <strong className="sample-label">{language === 'ar' ? 'جولة تجريبية' : language === "ge" ? "სადემონსტრაციო ტური" : "Demo tour"}</strong>}
            <h1>{tour.title}</h1>
            <div className="tour-meta">
              <span>📍 {tour.location}</span>
              <span>⏱️ {tour.duration}</span>
          <span className="tour-price">
            {formatMoney(tour.price, tour.currency, language)} {t.tours.detail.perPerson}
          </span>
            </div>
          </div>

          {heroImages.length > 1 && <div className="tour-detail-hero-gallery">
            <button
              type="button"
              className="hero-gallery-nav"
              onClick={handlePrevImage}
              aria-label={language === 'ar' ? 'الصورة السابقة' : language === "ge" ? "წინა ფოტო" : "Previous image"}
            >
              ←
            </button>
            <div className="hero-gallery-thumbs">
              {heroImages.map((img, index) => (
                <button
                  key={`${img}-${index}`}
                  type="button"
                  className={`hero-thumb ${
                    index === currentImageIndex ? "active" : ""
                  }`}
                  onClick={() => setActiveImageIndex(index)}
                  aria-label={`${language === 'ar' ? 'عرض الصورة' : language === "ge" ? "ფოტო" : "Show image"} ${index + 1}`}
                >
                  <img
                    src={smallPhoto(img)}
                    onError={(event) => { event.currentTarget.removeAttribute("srcset"); event.currentTarget.src = '/images/travel-placeholder.svg'; }}
                    srcSet={buildPexelsSrcSet(img)}
                    sizes="96px"
                    alt=""
                    loading={index < 3 ? "eager" : "lazy"}
                    decoding="async"
                  />
                </button>
              ))}
            </div>
            <button
              type="button"
              className="hero-gallery-nav"
              onClick={handleNextImage}
              aria-label={language === 'ar' ? 'الصورة التالية' : language === "ge" ? "შემდეგი ფოტო" : "Next image"}
            >
              →
            </button>
          </div>}
        </div>
      </div>

      <div className="tour-detail-container">
        {/* Main Content */}
        <div className="tour-detail-main">
          {/* Description */}
          <section className="tour-section">
            <h2>{t.tours.detail.about}</h2>
            <p>{tour.description}</p>
            {(/ushguli|svaneti|სვანეთ|უშგულ|سفانيتي|أوشغولي/i.test([tour.title,tour.location,tour.image,...(tour.gallery || [])].join(' '))) && <ModelButton />}
          </section>

          {/* Highlights */}
          <section className="tour-section">
            <h2>{t.tours.detail.highlights}</h2>
            <ul className="highlights-list">
              {tour.highlights.map((highlight, index) => (
                <li key={index}>
                  <span className="check-icon">✓</span>
                  {highlight}
                </li>
              ))}
            </ul>
          </section>

          {/* Itinerary */}
          <section className="tour-section">
            <h2>{t.tours.detail.itinerary}</h2>
            <div className="itinerary">
              {tour.itinerary.map((day) => (
                <div key={day.day} className="itinerary-day">
                  <h3>
                    {t.tours.detail.day} {day.day}: {day.title}
                  </h3>
                  <ul>
                    {day.activities.map((activity, index) => (
                      <li key={index}>{activity}</li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </section>

          {/* What's Included */}
          <section className="tour-section">
            <h2>{t.tours.detail.included}</h2>
            <ul className="included-list">
              {tour.included.map((item, index) => (
                <li key={index}>
                  <span className="check-icon">✓</span>
                  {item}
                </li>
              ))}
            </ul>
          </section>

          {tour.excluded?.length > 0 && <section className="tour-section"><h2>{t.tours.detail.excluded}</h2><ul>{tour.excluded.map((item, index) => <li key={index}>{item}</li>)}</ul></section>}
          {tour.weatherPlan && <section className="tour-section"><h2>{t.tours.detail.weatherPlan}</h2><p>{tour.weatherPlan}</p></section>}
          {tour.videoUrl && <section className="tour-section"><h2>{t.tours.detail.video}</h2><Film key={tour.videoUrl} videoUrl={tour.videoUrl} title={tour.title} poster={tour.image} /></section>}
          {(((language === 'ar' && settings.cancellationPolicyAr) || settings[language === 'ge' ? 'cancellationPolicyGe' : 'cancellationPolicy'])) && <section className="tour-section"><h2>{t.tours.detail.cancellationPolicy}</h2><p className="policy-copy">{((language === 'ar' && settings.cancellationPolicyAr) || settings[language === 'ge' ? 'cancellationPolicyGe' : 'cancellationPolicy'])}</p></section>}

          {/* Gallery */}
          <section className="tour-section">
            <h2>{t.tours.detail.gallery}</h2>
            <div className="tour-gallery-grid">
              {heroImages.map((img, index) => (
                <img
                  key={index}
                  src={img}
                  onError={(event) => { event.currentTarget.removeAttribute("srcset"); event.currentTarget.src = '/images/travel-placeholder.svg'; }}
                  srcSet={buildPexelsSrcSet(img)}
                  sizes="(max-width: 768px) 100vw, 50vw"
                  alt={`${tour.title} - ${index + 1}`}
                  loading="lazy"
                  decoding="async"
                />
              ))}
            </div>
          </section>
        </div>

        {/* Sidebar */}
        <aside className="tour-detail-sidebar">
          <div className="booking-card">
            <div className="booking-price">
              <span className="price-label">{t.tours.detail.from}</span>
              <span className="price-amount">{formatMoney(tour.price, tour.currency, language)}</span>
              <span className="price-person">{t.tours.detail.perPerson}</span>
            </div>

            <div className="booking-info">
              <div className="info-row">
                <span className="info-label">{t.tours.detail.duration}</span>
                <span className="info-value">{tour.duration}</span>
              </div>
              <div className="info-row">
                <span className="info-label">{t.tours.detail.location}</span>
                <span className="info-value">{tour.location}</span>
              </div>
              {tour.pickupLocation && <div className="info-row"><span className="info-label">{t.tours.detail.pickup}</span><span className="info-value">{tour.pickupLocation}</span></div>}
              {tour.groupSizeMin != null && tour.groupSizeMax != null && <div className="info-row"><span className="info-label">{t.tours.detail.groupSize}</span><span className="info-value">{tour.groupSizeMin}–{tour.groupSizeMax}</span></div>}
              {tour.difficulty && <div className="info-row"><span className="info-label">{t.tours.detail.difficulty}</span><span className="info-value">{t.tours.detail.difficulties[tour.difficulty] || tour.difficulty}</span></div>}
              <div className="info-row">
                <span className="info-label">{t.tours.detail.category}</span>
                <span className="info-value">{t.tours.filters[tour.category] || tour.category}</span>
              </div>
            </div>

            <button className="book-now-btn" onClick={handleBooking}>
              {t.tours.detail.bookNow}
            </button>

            <p className="booking-note">{t.tours.detail.bookingNote}</p>
            <a className="policy-link" href="/policies/cancellation">{t.contact.cancellationPolicy}</a>
            {!isBookingOpen && <button className="mobile-request" onClick={handleBooking}>{t.tours.detail.bookNow} · {formatMoney(tour.price, tour.currency, language)} {t.tours.detail.perPerson}</button>}
          </div>
        </aside>
      </div>

      {/* Booking Modal */}
      <BookingModal
        isOpen={isBookingOpen}
        onClose={() => setIsBookingOpen(false)}
        tour={tour}
      />
    </div>
  );
}
