// The platforms and tools OGP works on: the homepage grid and the /tools/[slug] pages.
// Copy comes from Omar's December 2026 design prototype.
import type { ServiceSlug, T } from "../data";
import type { IconName } from "../sprite";

const n = (en: string, ar: string): T => ({ en, ar });

export type Tool = { slug: string; icon: IconName; name: T; kind: T; lead: T; uses: { t: T; d: T }[]; deliver: T[]; faq: { q: T; a: T }[]; services: ServiceSlug[] };

export const TOOLS: Tool[] = [
  {
    slug: "google-ads",
    icon: "target",
    name: n("Google Ads", "Google Ads"),
    kind: n("Search and display ads platform", "منصة إعلانات البحث والعرض"),
    lead: n("We build Google Ads campaigns around purchase intent and connect them to tracking so the return of every keyword and campaign is visible.", "نبني حملات Google Ads على نية الشراء، ونربطها بالتتبع حتى يظهر عائد كل كلمة وكل حملة."),
    uses: [
      { t: n("Search campaigns", "حملات البحث"), d: n("We target buying and service keywords and exclude terms that burn budget without orders.", "نستهدف كلمات الشراء والخدمة ونستبعد الكلمات التي تستهلك الميزانية دون طلبات.") },
      { t: n("Shopping and Performance Max", "حملات المتاجر و Performance Max"), d: n("We organize the product feed and separate winning products from weak ones to direct spend.", "نرتب موجز المنتجات ونفصل المنتجات الرابحة عن الضعيفة لنوجه الإنفاق.") },
      { t: n("Video and display", "حملات الفيديو والعرض"), d: n("We use them for reach and retargeting once a visitor audience exists.", "نستخدمها للوصول وإعادة الاستهداف بعد بناء جمهور من الزوار.") },
    ],
    deliver: [
      n("Account structure and campaign split", "هيكلة الحساب وتقسيم الحملات"),
      n("Enhanced conversions setup", "إعداد التحويلات المحسنة"),
      n("Regular search terms review", "مراجعة دورية لمصطلحات البحث"),
      n("A clear return and cost per order report", "تقرير عائد وتكلفة طلب واضح"),
    ],
    faq: [
      { q: n("Do you guarantee the top position in ads?", "هل تضمنون المركز الأول في الإعلانات؟"), a: n("No. The auction changes constantly, and we work on raising return on spend, not a fixed position.", "لا. المزاد يتغير باستمرار، ونعمل على رفع العائد على الإنفاق لا على مركز ثابت.") },
      { q: n("When do results appear?", "متى تظهر النتائج؟"), a: n("First signals appear within a few weeks, and decisions settle once enough data is collected.", "تبدأ الإشارات الأولى خلال أسابيع قليلة، وتستقر القرارات بعد جمع بيانات كافية.") },
    ],
    services: ["paid-ads", "tracking-analytics", "landing-pages"],
  },
  {
    slug: "meta",
    icon: "users",
    name: n("Meta", "Meta"),
    kind: n("Facebook and Instagram ads", "إعلانات فيسبوك وإنستغرام"),
    lead: n("We design Meta ads around clear creative and a studied audience, and measure actual orders, not engagement alone.", "نصمم إعلانات Meta حول إبداع واضح وجمهور مدروس، ونقيس الطلبات الفعلية لا التفاعل فقط."),
    uses: [
      { t: n("Customer acquisition", "اكتساب العملاء"), d: n("Sales and lead campaigns that target cold audiences by interest and behavior.", "حملات مبيعات وليدز تستهدف جمهورا جديدا بحسب الاهتمام والسلوك.") },
      { t: n("Retargeting", "إعادة الاستهداف"), d: n("We reach website visitors and abandoned carts again with tailored offers.", "نعيد الوصول لزوار الموقع والسلات المتروكة بعروض مخصصة.") },
      { t: n("Creative testing", "اختبار الإبداع"), d: n("We test images, video and copy on a measured budget and scale the winner.", "نختبر الصور والفيديو والنصوص بميزانية محسوبة ونوسع الفائز.") },
    ],
    deliver: [
      n("Pixel and Conversions API setup", "إعداد البكسل وواجهة التحويلات"),
      n("Campaign and audience structure", "هيكل حملات وجماهير"),
      n("Creative plan and tests", "خطة إبداع واختبارات"),
      n("Regular reports with decisions", "تقارير دورية بالقرارات"),
    ],
    faq: [
      { q: n("Is the pixel enough on its own?", "هل يكفي البكسل وحده؟"), a: n("It is better to pair it with the Conversions API to reduce data loss after privacy limits.", "الأفضل ربطه بواجهة التحويلات لتقليل فقد البيانات بعد قيود الخصوصية.") },
      { q: n("How much creative do I need?", "كم أحتاج من المواد الإبداعية؟"), a: n("We start with a small set of ideas, test them, then add based on results.", "نبدأ بعدد صغير من الأفكار ونختبرها ثم نضيف بحسب النتائج.") },
    ],
    services: ["paid-ads", "retargeting", "tracking-analytics"],
  },
  {
    slug: "snapchat",
    icon: "pin",
    name: n("Snapchat", "Snapchat"),
    kind: n("Snapchat ads", "إعلانات سناب شات"),
    lead: n("Snapchat is strong in Saudi Arabia, and we use it for store and app campaigns with clear order measurement.", "سناب شات قوي في السعودية، ونستخدمه لحملات المتاجر والتطبيقات مع قياس واضح للطلب."),
    uses: [
      { t: n("Sales campaigns", "حملات المبيعات"), d: n("Store and catalog ads that reach users close to buying.", "إعلانات متجر وكتالوج تصل المستخدم القريب من الشراء.") },
      { t: n("App installs", "تثبيت التطبيقات"), d: n("Install campaigns linked to an app measurement tool to measure real users.", "حملات تثبيت مرتبطة بأداة قياس التطبيقات لقياس المستخدم الفعلي.") },
      { t: n("Vertical creative", "الإبداع العمودي"), d: n("Short videos in a full-screen format that fits viewing behavior.", "فيديوهات قصيرة بصيغة تناسب الشاشة الكاملة وسلوك المشاهدة.") },
    ],
    deliver: [
      n("Pixel and events setup", "إعداد البكسل والأحداث"),
      n("Campaign structure by goal", "هيكل حملات حسب الهدف"),
      n("Ongoing creative testing", "اختبار مستمر للإبداع"),
      n("Cost per order report", "تقرير تكلفة الطلب"),
    ],
    faq: [
      { q: n("Does Snapchat suit every business?", "هل يناسب سناب كل الأنشطة؟"), a: n("It suits stores, apps and services aimed at younger audiences, and we test before scaling.", "يناسب المتاجر والتطبيقات والخدمات الموجهة للجمهور الشاب، ونختبره قبل التوسع.") },
      { q: n("How does it differ from Meta?", "ما الفرق بينه وبين Meta؟"), a: n("The audience and content style differ, and we split budget by each platform results.", "الجمهور وأسلوب المحتوى مختلفان، ونوزع الميزانية بحسب نتائج كل منصة.") },
    ],
    services: ["paid-ads", "mobile-apps", "retargeting"],
  },
  {
    slug: "tiktok",
    icon: "bolt",
    name: n("TikTok", "TikTok"),
    kind: n("TikTok ads", "إعلانات تيك توك"),
    lead: n("We use TikTok to reach a new audience with short content native to the platform, then measure the resulting orders.", "نستخدم تيك توك للوصول إلى جمهور جديد بمحتوى قصير يشبه المنصة، ثم نقيس الطلبات الناتجة."),
    uses: [
      { t: n("Product discovery", "اكتشاف المنتج"), d: n("Ads in the feed that introduce the product to the audience quickly.", "إعلانات تظهر في صفحة المشاهدة وتعرف الجمهور بالمنتج بسرعة.") },
      { t: n("Creator content", "محتوى المبدعين"), d: n("We rely on a realistic content style instead of traditional ads.", "نعتمد على أسلوب المحتوى الواقعي بدل الإعلان التقليدي.") },
      { t: n("Install and sales campaigns", "حملات التثبيت والمبيعات"), d: n("Campaigns linked to the pixel and app measurement.", "حملات مرتبطة بالبكسل وقياس التطبيقات.") },
    ],
    deliver: [
      n("Pixel and events setup", "إعداد البكسل والأحداث"),
      n("Video concept and script", "فكرة وسيناريو الفيديو"),
      n("Campaign and audience structure", "هيكل الحملات والجماهير"),
      n("Regular reports", "تقارير دورية"),
    ],
    faq: [
      { q: n("Does it need costly production?", "هل يحتاج إنتاجا مكلفا؟"), a: n("No. Simple realistic content often beats heavy production on this platform.", "لا. المحتوى البسيط الواقعي غالبا أفضل من الإنتاج الثقيل على هذه المنصة.") },
      { q: n("How do we measure the result?", "كيف نقيس النتيجة؟"), a: n("With the pixel, conversions and order source in the analytics tool.", "بالبكسل والتحويلات ومصدر الطلب في أداة التحليلات.") },
    ],
    services: ["paid-ads", "landing-pages", "retargeting"],
  },
  {
    slug: "ga4",
    icon: "chart",
    name: n("GA4", "GA4"),
    kind: n("Google Analytics", "تحليلات قوقل"),
    lead: n("We configure GA4 so events reflect real visitor behavior and tie every order to its source and campaign.", "نضبط GA4 بحيث تعكس الأحداث السلوك الفعلي للزائر، وتربط كل طلب بمصدره وحملته."),
    uses: [
      { t: n("Event plan", "خطة الأحداث"), d: n("We define key events from view to purchase and name them consistently.", "نحدد الأحداث المهمة من المشاهدة حتى الشراء ونسميها بشكل موحد.") },
      { t: n("Conversions and attribution", "التحويلات والإسناد"), d: n("We set up conversions and link them to Google and Meta ads.", "نضبط التحويلات ونربطها بإعلانات قوقل وMeta.") },
      { t: n("Reports", "التقارير"), d: n("Reports that answer management questions, not long lists of numbers.", "تقارير تجيب عن أسئلة الإدارة لا قوائم أرقام طويلة.") },
    ],
    deliver: [
      n("Review of the current setup", "مراجعة الإعداد الحالي"),
      n("A documented event plan", "خطة أحداث موثقة"),
      n("Event testing before sign-off", "اختبار الأحداث قبل الاعتماد"),
      n("A main measurement dashboard", "لوحة قياس رئيسية"),
    ],
    faq: [
      { q: n("Is GA4 a replacement for GTM?", "هل GA4 بديل عن GTM؟"), a: n("No. GA4 analyzes data and GTM manages the tags that send it.", "لا. GA4 يحلل البيانات وGTM يدير الوسوم التي ترسلها.") },
      { q: n("Why do its numbers differ from the ad platform?", "لماذا تختلف أرقامه عن لوحة الإعلان؟"), a: n("Different attribution models and counting windows, and we explain the gaps in the report.", "اختلاف نموذج الإسناد ونافذة الحساب، ونشرح الفروق بوضوح في التقرير.") },
    ],
    services: ["tracking-analytics", "cro", "seo"],
  },
  {
    slug: "gtm",
    icon: "code",
    name: n("GTM", "GTM"),
    kind: n("Google Tag Manager", "مدير وسوم قوقل"),
    lead: n("We use GTM to manage tags in one place, so tracking can be added and changed without editing code every time.", "نستخدم GTM لإدارة الوسوم في مكان واحد، فنضيف التتبع ونعدله دون الاعتماد على تعديل الكود كل مرة."),
    uses: [
      { t: n("Tag management", "إدارة الوسوم"), d: n("Analytics and ad tags under one organized container.", "وسوم التحليلات والإعلانات تحت حاوية واحدة منظمة.") },
      { t: n("Data layer", "طبقة البيانات"), d: n("We pass order and product data accurately to the tools.", "نمرر بيانات الطلب والمنتج بدقة إلى الأدوات.") },
      { t: n("Testing and publishing", "الاختبار والنشر"), d: n("We test every change in preview mode before publishing.", "نختبر كل تغيير في وضع المعاينة قبل نشره.") },
    ],
    deliver: [
      n("An organized, documented container", "حاوية منظمة وموثقة"),
      n("A data layer for stores", "طبقة بيانات للمتاجر"),
      n("Tested, documented handover", "اختبار وتسليم موثق"),
      n("Access management", "إدارة الصلاحيات"),
    ],
    faq: [
      { q: n("Does GTM slow the site?", "هل يبطئ GTM الموقع؟"), a: n("It adds a small load, which we limit by removing unneeded tags.", "يضيف حملا بسيطا، ونحد منه بإزالة الوسوم غير اللازمة.") },
      { q: n("Who owns the container?", "من يملك الحاوية؟"), a: n("The container is in your name, and you keep full access.", "الحاوية باسمك أنت، ونمنحك صلاحية كاملة.") },
    ],
    services: ["tracking-analytics", "landing-pages", "web-ecommerce"],
  },
  {
    slug: "adjust",
    icon: "phone",
    name: n("Adjust", "Adjust"),
    kind: n("App measurement and attribution", "قياس وإسناد التطبيقات"),
    lead: n("We connect app campaigns to Adjust to know which ad each user came from, how long they stay and how much they spend.", "نربط حملات التطبيق بـ Adjust لنعرف من أي إعلان جاء كل مستخدم، وكم يبقى وكم ينفق."),
    uses: [
      { t: n("Install attribution", "إسناد التثبيت"), d: n("Tying each install to the campaign and ad it came from.", "ربط كل تثبيت بالحملة والإعلان الذي جاء منه.") },
      { t: n("In-app events", "الأحداث داخل التطبيق"), d: n("We track sign-up, purchase and subscription to measure user quality.", "نتابع التسجيل والشراء والاشتراك لقياس جودة المستخدم.") },
      { t: n("Retention analysis", "تحليل الاحتفاظ"), d: n("We compare acquisition sources by user retention and value.", "نقارن مصادر الاكتساب بحسب بقاء المستخدم وقيمته.") },
    ],
    deliver: [
      n("Links and events setup", "إعداد الروابط والأحداث"),
      n("Ad platform integration", "ربط المنصات الإعلانية"),
      n("Attribution testing", "اختبار الإسناد"),
      n("A user quality report", "تقرير جودة المستخدم"),
    ],
    faq: [
      { q: n("Do I need Adjust if I run ads?", "هل أحتاج Adjust إذا كان لدي إعلانات؟"), a: n("Yes, to know user quality, not only install counts.", "نعم لتعرف جودة المستخدم لا عدد التثبيتات فقط.") },
      { q: n("Does it support iOS and Android?", "هل يدعم iOS وأندرويد؟"), a: n("Yes, taking iOS privacy limits into account.", "نعم، مع مراعاة قيود الخصوصية على iOS.") },
    ],
    services: ["mobile-apps", "paid-ads", "tracking-analytics"],
  },
  {
    slug: "looker-studio",
    icon: "layers",
    name: n("Looker Studio", "Looker Studio"),
    kind: n("Reporting dashboards", "لوحات التقارير"),
    lead: n("We build Looker Studio dashboards that put spend and orders on one page management can read quickly.", "نبني لوحات Looker Studio تجمع الإنفاق والطلبات في صفحة واحدة تقرأها الإدارة بسرعة."),
    uses: [
      { t: n("Executive dashboard", "لوحة تنفيذية"), d: n("A few indicators that answer one question: is spend working?", "مؤشرات قليلة تجيب عن سؤال واحد: هل يعمل الإنفاق؟") },
      { t: n("Channel dashboard", "لوحة القنوات"), d: n("Comparing platforms by spend, cost and return.", "مقارنة المنصات بالإنفاق والتكلفة والعائد.") },
      { t: n("Automatic refresh", "تحديث تلقائي"), d: n("Data refreshes from its sources without manual copying.", "البيانات تتحدث من مصادرها دون نسخ يدوي.") },
    ],
    deliver: [
      n("Data source connection", "ربط مصادر البيانات"),
      n("A clear visual dashboard", "لوحة بصرية واضحة"),
      n("A guide on how to read it", "شرح طريقة القراءة"),
      n("Viewing access for the team", "صلاحيات المشاهدة للفريق"),
    ],
    faq: [
      { q: n("Is it free?", "هل هو مجاني؟"), a: n("The tool is free, though some data connectors may be needed depending on the source.", "الأداة نفسها مجانية، وقد تحتاج موصلات بيانات بحسب المصدر.") },
      { q: n("Can it be shared with management?", "هل يمكن مشاركتها مع الإدارة؟"), a: n("Yes, with a view-only link.", "نعم برابط بصلاحية مشاهدة فقط.") },
    ],
    services: ["tracking-analytics", "paid-ads", "cro"],
  },
  {
    slug: "salla",
    icon: "store",
    name: n("Salla", "سلة"),
    kind: n("Store platform", "منصة متاجر"),
    lead: n("We work on Salla stores: tracking setup, product and cart page improvement, and linking ads to actual orders.", "نعمل على متاجر سلة: ضبط التتبع وتحسين صفحات المنتج والسلة، وربط الإعلانات بالطلبات الفعلية."),
    uses: [
      { t: n("Tracking inside Salla", "التتبع داخل سلة"), d: n("Linking GA4, Meta, Snapchat and TikTok with purchase events.", "ربط GA4 وMeta وسناب وتيك توك مع أحداث الشراء.") },
      { t: n("Product page improvement", "تحسين صفحات المنتج"), d: n("Titles, images, descriptions and offers that support the buying decision.", "عنوان وصور ووصف وعروض تدعم قرار الشراء.") },
      { t: n("Speed and conversion", "السرعة والتحويل"), d: n("Reviewing heavy apps and speeding up mobile pages.", "مراجعة التطبيقات الثقيلة وتسريع الصفحات على الجوال.") },
    ],
    deliver: [
      n("A store setup audit", "فحص إعداد المتجر"),
      n("Event and order tracking", "تتبع الأحداث والطلبات"),
      n("A page improvement plan", "خطة تحسين الصفحات"),
      n("A performance report", "تقرير الأداء"),
    ],
    faq: [
      { q: n("Do you migrate my store to Salla?", "هل تنقلون متجري إلى سلة؟"), a: n("We start with analysis then define what is needed, explaining steps and risks before execution.", "نبدأ بالتحليل ثم نحدد ما يلزم، ونشرح الخطوات والمخاطر قبل التنفيذ.") },
      { q: n("Do you edit the store without my approval?", "هل تعدلون المتجر دون إذني؟"), a: n("No. We make no change to a live store without explicit approval.", "لا. لا ننفذ تعديلا على متجر حي دون موافقة صريحة.") },
    ],
    services: ["web-ecommerce", "cro", "tracking-analytics"],
  },
  {
    slug: "zid",
    icon: "store",
    name: n("Zid", "زد"),
    kind: n("Store platform", "منصة متاجر"),
    lead: n("We work on Zid stores to set up measurement and improve the buying experience, linking campaigns to real orders.", "نعمل على متاجر زد لضبط القياس وتحسين تجربة الشراء، وربط الحملات بالطلبات الحقيقية."),
    uses: [
      { t: n("Tags and events", "الوسوم والأحداث"), d: n("Setting up ad and analytics tags and purchase events.", "إعداد وسوم الإعلانات والتحليلات وأحداث الشراء.") },
      { t: n("Pages and offers", "الصفحات والعروض"), d: n("Improving product, cart and checkout to raise completion.", "تحسين المنتج والسلة والدفع لزيادة الإتمام.") },
      { t: n("Reports", "التقارير"), d: n("Combining store data and the ad dashboard in one report.", "ربط بيانات المتجر ولوحة الإعلانات في تقرير واحد.") },
    ],
    deliver: [
      n("A store setup audit", "فحص إعداد المتجر"),
      n("Documented tracking", "تتبع موثق"),
      n("Prioritized improvement recommendations", "توصيات تحسين مرتبة"),
      n("Regular reports", "تقارير دورية"),
    ],
    faq: [
      { q: n("Does the service include store design?", "هل الخدمة تشمل تصميم المتجر؟"), a: n("We focus on measurement and conversion, and store design is a separate service when needed.", "نركز على القياس والتحويل، وتصميم المتجر خدمة منفصلة عند الحاجة.") },
      { q: n("Do you need access?", "هل تحتاجون صلاحيات؟"), a: n("We ask for the minimum access needed, in your name.", "نطلب أقل صلاحية تكفي، وباسمك أنت.") },
    ],
    services: ["web-ecommerce", "cro", "tracking-analytics"],
  },
  {
    slug: "woocommerce",
    icon: "globe",
    name: n("WooCommerce", "WooCommerce"),
    kind: n("WordPress stores", "متاجر ووردبريس"),
    lead: n("We build and improve WooCommerce stores with speed and accurate tracking so the store knows the source of every order.", "نبني ونحسن متاجر WooCommerce بسرعة وتتبع دقيق، بحيث يعرف المتجر مصدر كل طلب."),
    uses: [
      { t: n("Performance and speed", "الأداء والسرعة"), d: n("Cutting heavy plugins and optimizing images and caching.", "تقليل الإضافات الثقيلة وتحسين الصور والتخزين المؤقت.") },
      { t: n("Data layer and events", "طبقة البيانات والأحداث"), d: n("Sending product and order data to GA4 and ad platforms.", "إرسال بيانات المنتج والطلب إلى GA4 والمنصات الإعلانية.") },
      { t: n("Checkout and shipping", "الدفع والشحن"), d: n("Simplifying checkout steps to suit the Gulf market.", "تبسيط خطوات الدفع بما يناسب السوق الخليجي.") },
    ],
    deliver: [
      n("A technical store audit", "فحص تقني للمتجر"),
      n("Full event tracking", "تتبع كامل للأحداث"),
      n("A speed plan", "خطة تسريع"),
      n("A checkout improvement report", "تقرير تحسين الدفع"),
    ],
    faq: [
      { q: n("Is WooCommerce right for my store?", "هل WooCommerce مناسب لمتجري؟"), a: n("It suits those who want full flexibility, and we compare it with Salla and Zid based on your needs.", "يناسب من يريد مرونة كاملة، ونقارنه بسلة وزد بحسب احتياجك.") },
      { q: n("Do you handle hosting?", "هل تعتنون بالاستضافة؟"), a: n("We recommend suitable specs, and hosting stays in your name.", "ننصح بمواصفات مناسبة، وتبقى الاستضافة باسمك.") },
    ],
    services: ["web-ecommerce", "cro", "seo"],
  },
];

export const findTool = (s: string) => TOOLS.find((x) => x.slug === s);
