# VanTravelGeorgia staff guide / თანამშრომლის ინსტრუქცია

## English

### Sign in and permissions

Open `/admin` on the approved site and sign in with your individual account. Use **Sign out** when finished, especially on a shared device. Admins can manage every section and accounts. Editors can manage tours, images, posts, and reviews; they cannot see bookings or customer email logs.

### Process a booking request

1. Open **Bookings** and search by request number, guest, email, phone, or tour. A new request is **pending**; its receipt email only confirms that the request was received.
2. Contact the guest and check actual availability, date, group size, pickup details, and final price. If the agreed final amount differs from the initial quote, update **Final total** before confirming.
3. Add staff-only details in **Internal note**. These notes are not sent to the guest.
4. Change the status to **confirmed** only after the business has checked availability and agreed on the conditions. The system then sends a confirmation email in the guest's selected language. Use **cancelled** when the request is declined or cancelled. Do not use **completed** until the trip has taken place.
5. If the agreed travel date changes, edit the date in the booking row. The system saves it and sends a bilingual date update. The new date starts a fresh reminder schedule.
6. Record received payments manually in **Payment status**. Revenue summaries include only records marked as paid; payment collection is not integrated.
7. Export the filtered list with **Download CSV** when needed.

Reminders are scheduled from the selected travel date: one and two calendar days beforehand. Since the form stores a date but no start time, these messages say “tomorrow” or “in two days,” rather than claiming an exact hour. A feedback request is scheduled after the trip date for confirmed/completed requests.

### Update tours and images

In **Tours**, edit the English and Georgian fields together, check the price/currency and published box, and save. Group size, difficulty, pickup and weather details appear only when entered. The public site uses the selected language; untranslated optional details are hidden.

In **Media**, upload JPEG, PNG or WebP up to 8 MB. Copy the displayed HTTPS URL into the tour's main image/gallery, a post cover, or the home banner. Add meaningful alt text for each language. An image in use cannot be deleted; first replace its URL in every page that uses it.

### Posts and reviews

Open **Posts → Add post**. Choose the language, enter a title and write the post body. The URL slug is generated from the title and can be edited. Each language needs a unique slug within that language. Upload a cover or paste an HTTPS image URL. **Preview** shows the content before saving. **Save post** saves the selected status. Choose **Published** as an administrator to display it publicly, then use **View post** to check the result. Switching admin tabs keeps the open form in memory. Save a draft before refreshing or signing out.

Save posts as **draft** while editing. Use a distinct URL slug per language if the wording differs, and publish only after proofreading both languages. Reviews stay hidden until a genuine source link and the customer's publication consent have been recorded. Never invent a review or mark consent without permission.

### Email delivery and accounts

Review **Email log** for failures. Fix the underlying provider/configuration issue before using **Retry**. Each message is limited to ten attempts; receipt success does not mean the trip is confirmed. Keep at least one active admin account. Give each staff member their own login; editors should not share admin credentials.

### Business information and recovery

Use **Site settings** for verified contact channels, social links, working hours, banner text, and approved English/Georgian privacy, cancellation, and terms text. If a policy field is empty, the public page explains that the policy has not been supplied.

Follow the backup and restore procedure in the repository README. Keep provider-managed database snapshots enabled, take a fresh backup before major changes, and periodically restore a copy to a separate database to check that bookings, accounts, tours, media, settings, posts, and email history can be recovered.

## ქართული

### შესვლა და უფლებები

დამტკიცებულ საიტზე გახსენით `/admin` და შედით თქვენი პირადი ანგარიშით. მუშაობის დასრულებისას დააჭირეთ **Sign out**-ს, განსაკუთრებით საერთო მოწყობილობაზე. ადმინისტრატორს ყველა განყოფილებასა და ანგარიშზე აქვს წვდომა. რედაქტორს შეუძლია ტურების, სურათების, პოსტებისა და შეფასებების მართვა; ჯავშნებსა და მომხმარებლის ელფოსტის ისტორიას ვერ ხედავს.

### ჯავშნის მოთხოვნის დამუშავება

1. გახსენით **Bookings** და მოძებნეთ მოთხოვნის ნომრით, სტუმრის სახელით, ელფოსტით, ტელეფონით ან ტურით. ახალი მოთხოვნა არის **pending** — მიღების წერილი მხოლოდ იმას ადასტურებს, რომ მოთხოვნა მიღებულია.
2. დაუკავშირდით სტუმარს და გადაამოწმეთ რეალური ხელმისაწვდომობა, თარიღი, ჯგუფის ზომა, შეხვედრის ადგილი და საბოლოო ფასი. თუ შეთანხმებული თანხა საწყისი შეთავაზებისგან განსხვავდება, დადასტურებამდე შეცვალეთ **Final total**.
3. თანამშრომლისთვის განკუთვნილი ინფორმაცია ჩაწერეთ **Internal note**-ში. ეს შენიშვნა სტუმარს არ ეგზავნება.
4. სტატუსი შეცვალეთ **confirmed**-ზე მხოლოდ ხელმისაწვდომობისა და პირობების შეთანხმების შემდეგ. სისტემა სტუმარს მის მიერ არჩეულ ენაზე უგზავნის დადასტურების წერილს. უარის ან გაუქმებისას გამოიყენეთ **cancelled**. **completed** გამოიყენეთ მხოლოდ ტურის ჩატარების შემდეგ.
5. შეთანხმებული თარიღის შეცვლისას ჯავშნის ველში განაახლეთ თარიღი. სისტემა შეინახავს ცვლილებას და სტუმარს ორენოვან შეტყობინებას გაუგზავნის; ახალი თარიღისთვის შეხსენებები თავიდან დაიგეგმება.
6. მიღებული თანხა ხელით მიუთითეთ **Payment status**-ში. შემოსავლის შეჯამებაში ითვლება მხოლოდ **paid** სტატუსის ჩანაწერები; გადახდების მიღება სისტემაში ჩაშენებული არ არის.
7. საჭიროებისას გაფილტრული სია ჩამოტვირთეთ **Download CSV**-ით.

შეხსენებები იგეგმება არჩეული თარიღის მიხედვით — ერთი და ორი კალენდარული დღით ადრე. ფორმა მხოლოდ თარიღს ინახავს და არა დაწყების საათს, ამიტომ წერილში მითითებულია „ხვალ“ ან „ორ დღეში“ და არა ზუსტი საათი. დადასტურებული/დასრულებული მოთხოვნებისთვის ტურის თარიღის შემდეგ იგეგმება შეფასების მოთხოვნა.

### ტურებისა და სურათების განახლება

**Tours**-ში ერთდროულად განაახლეთ ინგლისური და ქართული ველები, გადაამოწმეთ ფასი/ვალუტა და გამოქვეყნების მონიშვნა, შემდეგ შეინახეთ. ჯგუფის ზომა, სირთულე, შეხვედრის ადგილი და ამინდის გეგმა გამოჩნდება მხოლოდ შევსების შემთხვევაში. საიტი არჩეულ ენას აჩვენებს; უთარგმნელი არასავალდებულო დეტალები დამალულია.

**Media**-ში ატვირთეთ JPEG, PNG ან WebP, მაქსიმუმ 8 MB. დააკოპირეთ HTTPS ბმული და ჩასვით ტურის მთავარ სურათში/გალერეაში, პოსტის ყდაში ან მთავარ ბანერში. ორივე ენაზე მიუთითეთ სურათის შინაარსის აღმწერი ტექსტი. გამოყენებული სურათის წაშლა შეუძლებელია — ჯერ შეცვალეთ მისი ბმული ყველა გვერდზე.

### პოსტები და შეფასებები

გახსენით **Posts → Add post**. აირჩიეთ ენა და შეავსეთ სათაური და პოსტის ტექსტი. ბმულის ბოლო ნაწილი (**URL slug**) სათაურიდან ავტომატურად იქმნება. მისი შეცვლა შეგიძლიათ. ერთ ენაზე ერთი და იგივე ბმული ორჯერ ვერ გამოიყენება. ატვირთეთ ყდის ფოტო ან ჩასვით სურათის HTTPS ბმული. **Preview** გაჩვენებთ პოსტს შენახვამდე. **Save post** ინახავს არჩეული სტატუსით. ბლოგზე გამოსაქვეყნებლად ადმინისტრატორმა უნდა აირჩიოს **Published** და შეინახოს პოსტი. შედეგს ნახავთ **View post**-ით. პანელის ჩანართებს შორის გადასვლისას ტექსტი დროებით ინახება. გვერდის გადატვირთვამდე ან ანგარიშიდან გასვლამდე შეინახეთ მონახაზი.

რედაქტირებისას პოსტი შეინახეთ **draft** სტატუსით. სხვადასხვა ენისთვის გამოიყენეთ განსხვავებული URL slug, თუ სათაური/მისამართი განსხვავდება; გამოქვეყნებამდე ორივე ენა გადაამოწმეთ. შეფასება დამალული რჩება, სანამ ნამდვილი წყაროს ბმული და მომხმარებლის გამოქვეყნების თანხმობა არ იქნება მითითებული. არ გამოიგონოთ შეფასება და თანხმობა მომხმარებლის ნებართვის გარეშე არ მონიშნოთ.

### წერილების გაგზავნა და ანგარიშები

**Email log**-ში შეამოწმეთ ჩავარდნილი წერილები. **Retry**-მდე მოაგვარეთ პროვაიდერის ან კონფიგურაციის მიზეზი. თითო წერილს მაქსიმუმ ათი მცდელობა აქვს; მიღების წერილი ტურის დადასტურებას არ ნიშნავს. შეინარჩუნეთ მინიმუმ ერთი აქტიური ადმინისტრატორის ანგარიში. თითოეულ თანამშრომელს ჰქონდეს ცალკე შესვლა; ადმინისტრატორის მონაცემები არ გააზიაროთ.

### ბიზნესის მონაცემები და აღდგენა

**Site settings**-ში მიუთითეთ მხოლოდ გადამოწმებული საკონტაქტო არხები, სოციალური ბმულები, სამუშაო საათები, ბანერის ტექსტი და დამტკიცებული ქართული/ინგლისური კონფიდენციალურობის, გაუქმებისა და მომსახურების პირობები. ცარიელ პოლიტიკის ველზე საჯარო გვერდი განმარტავს, რომ ტექსტი ჯერ არ არის მოწოდებული.

სარეზერვო ასლისა და აღდგენის წესისთვის მიჰყევით საცავის README-ს. ჩართული გქონდეთ პროვაიდერის მიერ მართული მონაცემთა ბაზის snapshots, დიდი ცვლილების წინ შექმენით ახალი ასლი და პერიოდულად აღადგინეთ ცალკე სატესტო ბაზაში, რომ გადაამოწმოთ ჯავშნების, ანგარიშების, ტურების, მედიის, პარამეტრების, პოსტებისა და წერილების ისტორიის აღდგენა.

## Release notes

In production the catalog starts with database records only. New tours default to draft. Editor changes remove a live tour from publication until an administrator approves it. Coordinate edits before saving. Do not publish demonstration content. Check availability manually and confirm pricing before changing a pending request to confirmed. If another operator changed the status, refresh before deciding again. Reconcile provider acceptance before retrying failed mail. Wait at least a minute between attempts. The dashboard share is current confirmed plus completed requests divided by total requests.

## განახლება

საჯარო საიტზე ჩანს მხოლოდ ბაზაში გამოქვეყნებული ტურები. ახალი ტური თავდაპირველად მონახაზია. რედაქტორის მიერ შეცვლილი ტური ხელახლა უნდა გამოაქვეყნოს ადმინისტრატორმა. ცვლილების შენახვამდე შეუთანხმდით გუნდს. არ გამოაქვეყნოთ სადემონსტრაციო მონაცემები. მოთხოვნის დადასტურებამდე გადაამოწმეთ თავისუფალი ადგილები და ფასი. თუ სტატუსი სხვა თანამშრომელმა შეცვალა, განაახლეთ გვერდი. წერილის ხელახლა გაგზავნამდე გადაამოწმეთ მიმწოდებლის ჩანაწერი და დაელოდეთ მინიმუმ ერთ წუთს.

## ტურის ფოტოები და ვიდეოები / Destination media

არსებულ ტურებში ფოტოები ავტომატურად არ იცვლება. **Tours → Edit** განყოფილებაში ჩასვით არჩეული ფოტოს მისამართი **Main image URL** ველში. **Gallery image URLs** ველში თითოეული მისამართი ცალკე ხაზზე შეიტანეთ. პირველ ფოტოს ტურის გვერდის თავში დაინახავთ. **Video URL** ველში ჩასვით YouTube-ის ბმული. მთავარ გვერდზე ვიდეოების სია ცალკეა.

Existing tours keep their saved media. In **Tours → Edit**, paste one path into **Main image URL** and one path per line into **Gallery image URLs**. The first gallery image opens the tour page. Paste the YouTube link into **Video URL**. The home page film selection is separate.

| მიმართულება / Place | ფოტოები / Photos | ვიდეო / Video |
| --- | --- | --- |
| ყაზბეგი / Kazbegi | `/images/places/gergeti.webp`<br>`/images/places/stepantsminda.webp`<br>`/images/places/ananuri.webp` | https://www.youtube.com/watch?v=Lff7Hm7x1pU |
| კახეთი / Kakheti | `/images/places/vineyard.webp`<br>`/images/places/sighnaghi.webp`<br>`/images/places/tsinandali.webp` | https://www.youtube.com/watch?v=89SS_gs66KI |
| ბათუმი / Batumi | `/images/places/batumi.webp`<br>`/images/places/ali-nino.webp`<br>`/images/places/batumi-dusk.webp` | https://www.youtube.com/watch?v=BKx7-KjSjA4 |
| უშგული / Ushguli | `/images/places/ushguli.webp`<br>`/images/places/towers.webp`<br>`/images/places/svaneti.webp` | https://www.youtube.com/watch?v=hqVaMXfaovk |
| თბილისი / Tbilisi | `/images/places/tbilisi.webp`<br>`/images/places/narikala.webp`<br>`/images/places/old-town.webp` | https://www.youtube.com/watch?v=LqCfRNuVpYQ |
