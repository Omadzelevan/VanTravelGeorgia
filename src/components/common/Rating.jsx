export default function Rating({ value, onChange, ka = false, required = false }) {
  return <fieldset className="rating-picker">
    <legend>{ka ? 'შეფასება' : 'Rating'}{!required && (ka ? ' (არასავალდებულო)' : ' (optional)')}</legend>
    <div>
      {[1,2,3,4,5].map(star => <label key={star}>
        <input type="radio" name="rating" value={star} checked={value === star}
          aria-label={ka ? `${star} / 5 ვარსკვლავი` : `${star} out of 5 stars`}
          required={required} onChange={() => onChange(star)} />
        <span aria-hidden="true" className={value >= star ? 'filled' : ''}>{value >= star ? '★' : '☆'}</span>
      </label>)}
      {!!value && !required && <button type="button" onClick={() => onChange(0)}>{ka ? 'გასუფთავება' : 'Clear'}</button>}
    </div>
  </fieldset>;
}
