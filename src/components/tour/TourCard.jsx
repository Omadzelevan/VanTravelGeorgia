import { Link } from "react-router-dom";
import { formatMoney } from "../../utils/formatMoney";
import { useLanguage } from "../../context/LanguageContext";
import { ModelButton } from "./Explore";
// import PropTypes from "prop-types";

function buildPexelsSrcSet(url) {
  if (!url.includes("pexels.com")) return undefined;
  return [480, 768, 1080]
    .map((width) => `${url.replace(/w=\d+/, `w=${width}`)} ${width}w`)
    .join(", ");
}

function buildImageSrcSet(url) {
  return buildPexelsSrcSet(url);
}

export default function ToursCard({
  id,
  title,
  location,
  duration,
  price,
  currency = "USD",
  image,
  imageAlt,
  demo,
  tour,
  onQuickBook,
}) {
  const { t, language } = useLanguage();
  const handleQuickBook = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (onQuickBook) {
      onQuickBook({ id, title, price });
    }
  };

  return (
    <article className="tour-card">
      <Link to={`/tour/${id}${language === 'ar' ? '?lang=ar' : ''}`} className="tour-card-link" aria-label={`${title} — ${language === 'ar' ? 'التفاصيل' : language === 'ge' ? 'დეტალები' : 'details'}`}>
      <div className="tour-image">
        <div className="tour-image-slides" aria-hidden="true">
          <img src={image} srcSet={buildImageSrcSet(image)} sizes="(max-width: 768px) 100vw, 33vw"
            onError={(event) => { event.currentTarget.removeAttribute("srcset"); event.currentTarget.src = "/images/travel-placeholder.svg"; }}
            alt={imageAlt || title} loading="lazy" decoding="async" className="tour-image-slide active" />
        </div>
      </div>
      <div className="tour-info">
        <span className="tour-3d-badge" aria-label={language === 'ar' ? 'تجربة ثلاثية الأبعاد متاحة' : language === 'ge' ? '3D გამოცდილება ხელმისაწვდომია' : '3D experience available'}>3D</span>
        {demo && <span className="sample-label">{language === 'ar' ? 'جولة تجريبية' : language === "ge" ? "სადემონსტრაციო ტური" : "Demo tour"}</span>}
        <h3>{title}</h3>
        <p className="tour-location">{location}</p>
        <div className="tour-footer">
          <span className="tour-duration">{duration}</span>
          <span className="tour-price">{formatMoney(price, currency, language)} <small>{t.tours.detail.perPerson}</small></span>
        </div>
      </div>
      </Link>
      <div className="tour-overlay">
        <ModelButton tour={tour || { id, title, location, image }} />
        <button type="button" className="quick-book-btn" onClick={handleQuickBook}>
          {language === 'ar' ? 'طلب جولة' : language === 'ge' ? 'ტურის მოთხოვნა' : 'Request tour'}
        </button>
        <Link to={`/tour/${id}${language === 'ar' ? '?lang=ar' : ''}`} className="view-details">{language === 'ar' ? 'عرض التفاصيل' : language === 'ge' ? 'დეტალების ნახვა' : 'View details'} →</Link>
      </div>
    </article>
  );
}
