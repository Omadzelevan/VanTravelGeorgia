import { useLanguage } from "../context/LanguageContext";

export default function About() {
  const { language, t } = useLanguage();
  const ka = language === 'ge';
  return <section className="guide" id="about">
    <div><h2>{t.about.title}</h2>
      <p>{ka ? 'VanTravelGeorgia-სთან ერთად შეგიძლიათ დაგეგმოთ ინდივიდუალური მოგზაურობა საქართველოში. მოგვწერეთ თქვენი ჯგუფის, ინტერესებისა და სასურველი თარიღის შესახებ.' : 'Plan a private trip in Georgia with VanTravelGeorgia. Tell us who’s travelling, what interests you and when you’d like to go.'}</p>
      <a href="#contact">{t.home.contactUs} →</a>
    </div>
    <div><h2>{ka ? 'ხშირი კითხვები' : 'Before you travel'}</h2>
      <details><summary>{ka ? 'როდის დასტურდება ჯავშანი?' : 'When is my trip confirmed?'}</summary>
        {ka ? 'მოთხოვნის ნომერი მხოლოდ მიღებას ადასტურებს. დაელოდეთ გუნდის დასტურს.' : 'Your reference acknowledges receipt. Wait for a separate confirmation from our team before making travel arrangements.'}</details>
      <details><summary>{ka ? 'როგორ ითვლება ფასი?' : 'How is the price calculated?'}</summary>
        {ka ? 'ერთი სტუმრის ფასი მრავლდება სტუმრების რაოდენობაზე. საბოლოო ფასი გუნდთან გადაამოწმეთ.' : 'The estimate multiplies the per-person price by your group size. Check the inclusions on the tour page and agree the final total with our team.'}</details>
      <details><summary>{ka ? 'როგორ გავაუქმო ჯავშანი?' : 'What if my plans change?'}</summary>
        {ka ? 'დაგვიკავშირდით და მიუთითეთ მოთხოვნის ნომერი. ' : 'Contact us with your reference. Ask about any charges before confirming. '}
        <a href="/policies/cancellation">{ka ? 'გაუქმების წესი' : 'Cancellation policy'}</a></details>
    </div>
  </section>;
}
