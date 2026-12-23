import { Explore } from "./Explore";
import { useState } from "react";
import ToursCard from "./TourCard";
import TourFilters from "./TourFilters";
import BookingModal from "../../features/booking/BookingModal";
import "../../styles/tours.css";
import { useLanguage } from "../../context/LanguageContext";
import { useTours } from "../../services/useTours";

export default function TourGallery() {
  const { t, language } = useLanguage();
  const { tours, loading, error, preview } = useTours();
  const [filter, setFilter] = useState("all");
  const [isBookingOpen, setIsBookingOpen] = useState(false);
  const [selectedTour, setSelectedTour] = useState(null);

  const ka = language === "ge";
  const [query, setQuery] = useState("");
  const filteredTours = (
    filter === "all" ? tours : tours.filter((tour) => tour.category === filter)).filter(tour =>
    [tour.title, tour.location].join(" ").toLocaleLowerCase().includes(query.trim().toLocaleLowerCase())
  );

  const handleQuickBook = (tourData) => {
    const tour = tours.find((t) => t.id === tourData.id);
    setSelectedTour(tour);
    setIsBookingOpen(true);
  };

  return (
    <>
    <section className="tour-gallery" id="tours">
      <p className="section-index" aria-hidden="true">01 / {language === 'ar' ? 'اكتشف' : ka ? 'აღმოაჩინე' : 'DISCOVER'}</p>
      <h2>{t.tours.title}</h2>
      {preview && <p className="catalog-preview-note" role="status">{language === 'ar' ? 'وضع المعاينة المحلية — بيانات الجولة التجريبية' : ka ? 'ლოკალური preview — სადემონსტრაციო ტურის მონაცემები' : 'Local preview — demo tour data'}</p>}
      {tours.length > 0 && <>
        <input className="route-search" type="search" aria-label={language === 'ar' ? 'البحث عن جولة' : ka ? "ტურის ძიება" : "Search tours"}
          placeholder={language === 'ar' ? 'ابحث عن جولة أو وجهة' : ka ? "ტური ან ადგილი" : "Search by tour or destination"} value={query} onChange={event => setQuery(event.target.value)} />
      <TourFilters activeFilter={filter} setFilter={setFilter} categories={[...new Set(tours.map((tour) => tour.category).filter(Boolean))]} />
      </>}
      {!filteredTours.length && <p role="status" className="notice">
        {loading ? (language === 'ar' ? 'جارٍ التحميل…' : ka ? "იტვირთება…" : "Loading…") : error ? (language === 'ar' ? 'تعذر تحميل الجولات.' : ka ? "ტურების ჩატვირთვა ვერ მოხერხდა." : "Tours could not be loaded.") :
        tours.length ? (language === 'ar' ? 'لا توجد نتائج. جرّب وجهة أو فئة أخرى.' : ka ? "ტური ვერ მოიძებნა." : "No matches. Try another destination or category.") :
        (language === 'ar' ? 'لا توجد جولات متاحة حاليًا.' : ka ? "ამჟამად ტურები არ არის." : "No tours are listed right now.")} <a href="#contact">{t.home.contactUs}</a>
      </p>}
      <div className="tour-grid">
        {filteredTours.map((tour) => (
          <ToursCard
            key={tour.id}
            {...tour}
            tour={tour}
            onQuickBook={handleQuickBook}
          />
        ))}
      </div>

      {/* Booking Modal */}
      {selectedTour && (
        <BookingModal
          key={selectedTour.id}
          isOpen={isBookingOpen}
          onClose={() => setIsBookingOpen(false)}
          tour={selectedTour}
        />
      )}
    </section>
    <Explore tours={tours} />
    </>
  );
}
