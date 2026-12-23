import '../styles/testimonials.css';
import { useLanguage } from '../context/LanguageContext';
import { useReviews } from '../services/useReviews';

export default function Testimonials({ onFeedback }) {
  const { t, language } = useLanguage();
  const reviews = useReviews().filter((review) => review.language === language);
  return (
    <section className="testimonials" id="testimonials">
      <div className="testimonials-header">
        <p className="section-index" aria-hidden="true">04 / {language === 'ar' ? 'تجارب' : language === 'ge' ? 'შთაბეჭდილებები' : 'STORIES'}</p>
        <h2>{t.testimonials.title}</h2>
        <p className="testimonials-subtitle">{t.testimonials.subtitle}</p>
        {reviews.length === 0 ? <p className="testimonials-empty">{t.testimonials.empty}</p> : <div className="reviews-grid">
          {reviews.map((review) => <article className="testimonial-card" key={review._id}>
            <div className="testimonial-header"><div className="testimonial-avatar" aria-hidden="true">{review.displayName?.charAt(0)}</div><div className="testimonial-info"><h3>{review.displayName}</h3>{review.location && <p className="testimonial-location">{review.location}</p>}</div></div>
            <p className="testimonial-rating" aria-label={language === 'ar' ? `${review.rating} نجوم` : language === 'ge' ? `${review.rating} ვარსკვლავი 5-დან` : `${review.rating} out of 5 stars`}>{'★'.repeat(review.rating)}</p>
            <p className="testimonial-text">{review.body}</p>
            {review.response && <p className="review-response"><strong>{language === 'ar' ? 'الرد:' : language === 'ge' ? 'პასუხი:' : 'Response:'}</strong> {review.response}</p>}
            <a className="review-source" href={review.sourceUrl} target="_blank" rel="noreferrer">{language === 'ar' ? 'عرض التقييم الأصلي' : language === 'ge' ? 'წყაროს ნახვა' : 'View original review'}</a>
          </article>)}
        </div>}
        <button className="leave-feedback" type="button" onClick={onFeedback}>
          {language === 'ar' ? 'شارك تجربتك' : language === 'ge' ? 'დაგვიტოვეთ შეფასება' : 'Leave feedback'} →
        </button>
      </div>
    </section>
  );
}
