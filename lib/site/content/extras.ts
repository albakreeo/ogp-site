// Sections the December 2026 design adds to the service and sector pages. Copy comes from Omar's prototype.
import type { IndustrySlug, ServiceSlug, T } from "../data";
import type { IconName } from "../sprite";

const n = (en: string, ar: string): T => ({ en, ar });

type Item = { icon: IconName; t: T; d: T };
export type ServiceExtra = {
  /** Three check points on the service card. */
  points: T[];
  /** "Indicators we measure". */
  kpis: Item[];
  /** "Common mistakes we avoid". */
  mistakes: T[];
  /** Tools and platforms used for this service. */
  tools: (string | T)[];
  /** What the price depends on. */
  pricing: T[];
};

export const SERVICE_EXTRA: Record<ServiceSlug, ServiceExtra> = {
  "paid-ads": {
    points: [n("Search and social campaigns", "حملات بحث وسوشيال"), n("Structure and ongoing optimization", "هيكلة وتحسين مستمر"), n("A clear return report", "تقرير عائد واضح")],
    kpis: [
      { icon: "target", t: n("Return on ad spend (ROAS)", "عائد الإنفاق ROAS"), d: n("How many riyals of revenue per riyal of ads", "كم ريالا من الإيراد مقابل كل ريال إعلان") },
      { icon: "clock", t: n("Cost per acquisition (CPA)", "تكلفة الاكتساب CPA"), d: n("How much you pay to get an order or lead", "كم تدفع لتحصل على طلب أو ليد") },
      { icon: "chart", t: n("Conversion rate", "معدل التحويل"), d: n("Share of visitors who take the desired action", "نسبة الزوار الذين يتخذون الإجراء المطلوب") },
      { icon: "users", t: n("Lead quality", "جودة الليد"), d: n("Share of leads that turn into sales", "نسبة الليدز التي تتحول إلى مبيعات") },
      { icon: "repeat", t: n("Customer lifetime value (LTV)", "قيمة العميل LTV"), d: n("How much the customer pays during their relationship with you", "كم يدفع العميل خلال علاقته بك") },
      { icon: "funnel", t: n("Impression share", "حصة الظهور"), d: n("Your position against competitors in the auction", "موقعك أمام المنافسين في المزاد") },
    ],
    mistakes: [
      n("Spending on generic keywords with no purchase intent", "الإنفاق على كلمات عامة بلا نية شراء"),
      n("Running all platforms at once with no order", "تشغيل كل المنصات دفعة واحدة بلا ترتيب"),
      n("One creative repeated for months until the audience tires of it", "إبداع واحد يتكرر شهورا حتى يمله الجمهور"),
      n("Judging the campaign by clicks, not orders", "الحكم على الحملة بالنقرات لا بالطلبات"),
    ],
    tools: ["Google Ads", "Meta Ads", "Snapchat Ads", "TikTok Ads", "GA4", "GTM", "Looker Studio"],
    pricing: [
      n("Number of platforms", "عدد المنصات"),
      n("Budget size and competition", "حجم الميزانية والمنافسة"),
      n("Number of products and offers", "عدد المنتجات والعروض"),
      n("Need for creative and landing pages", "الحاجة إلى إبداع وصفحات هبوط"),
    ],
  },
  "tracking-analytics": {
    points: [n("GA4 and GTM", "GA4 وGTM"), n("Conversions API", "Conversions API"), n("Measurement dashboards", "لوحات قياس")],
    kpis: [
      { icon: "check", t: n("Event accuracy", "دقة الأحداث"), d: n("Share of events recorded correctly against actual", "نسبة الأحداث المسجلة صحيحة مقابل الفعلية") },
      { icon: "target", t: n("Attributed conversions", "التحويلات المسندة"), d: n("Orders linked to their source", "عدد الطلبات المرتبطة بمصدرها") },
      { icon: "funnel", t: n("Funnel leakage", "تسرب القمع"), d: n("Where visitors leave before buying", "أين يغادر الزائر قبل الشراء") },
      { icon: "phone", t: n("Calls", "المكالمات"), d: n("Calls and WhatsApp attributed to campaigns", "المكالمات والواتساب المنسوبة للحملات") },
      { icon: "chart", t: n("Revenue by source", "الإيراد حسب المصدر"), d: n("Which channel brings actual money", "أي قناة تجلب مالا فعليا") },
      { icon: "shield", t: n("Data quality", "جودة البيانات"), d: n("Differences between Google, Meta and your system", "فروق قوقل وميتا مع نظامك") },
    ],
    mistakes: [
      n("Installing one pixel without an event plan", "تثبيت بكسل واحد دون خطة أحداث"),
      n("Repeating the same event twice", "تكرار الحدث نفسه مرتين"),
      n("Neglecting server-side tracking after browser restrictions", "إهمال التتبع من الخادم بعد قيود المتصفحات"),
      n("Not testing conversions after every site change", "عدم اختبار التحويلات بعد كل تعديل على الموقع"),
    ],
    tools: ["GA4", "GTM", "Conversions API", "Meta Pixel", "Snap Pixel", "TikTok Pixel", "Looker Studio"],
    pricing: [
      n("Number of events", "عدد الأحداث"),
      n("Platform type (Salla/Zid/custom)", "نوع المنصة (سلة/زد/مخصص)"),
      n("Number of ad channels", "عدد قنوات الإعلان"),
      n("Need for call tracking", "الحاجة إلى تتبع المكالمات"),
    ],
  },
  "seo": {
    points: [n("Commercial SEO", "SEO تجاري"), n("Content and links", "محتوى وروابط"), n("Visibility in AI", "ظهور في الذكاء الاصطناعي")],
    kpis: [
      { icon: "search", t: n("Visibility", "الظهور"), d: n("Times you appeared in search results", "عدد مرات ظهورك في نتائج البحث") },
      { icon: "users", t: n("Organic clicks", "النقرات العضوية"), d: n("Visits that came from Google", "زيارات جاءت من قوقل") },
      { icon: "target", t: n("Keyword ranking", "ترتيب الكلمات"), d: n("Your position for commercial keywords", "موقعك للكلمات التجارية") },
      { icon: "page", t: n("Indexed pages", "الصفحات المفهرسة"), d: n("Pages Google sees and serves", "صفحات تراها قوقل وتخدمها") },
      { icon: "phone", t: n("Organic orders", "الطلبات العضوية"), d: n("Leads and orders from search", "ليدز وطلبات من البحث") },
      { icon: "globe", t: n("Citation in AI answers", "الاقتباس في الذكاء الاصطناعي"), d: n("Your visibility in AI engine answers", "ظهورك في إجابات محركات الذكاء الاصطناعي") },
    ],
    mistakes: [
      n("Writing generic articles with no purchase intent", "كتابة مقالات عامة بلا نية شراء"),
      n("Repeating the keyword on more than one page", "تكرار الكلمة في أكثر من صفحة"),
      n("Neglecting mobile speed", "إهمال سرعة الجوال"),
      n("Buying cheap links that harm the site", "شراء روابط رخيصة تضر بالموقع"),
    ],
    tools: ["Search Console", "GA4", "Semrush", "Screaming Frog", "PageSpeed", "Schema.org"],
    pricing: [
      n("Site size", "حجم الموقع"),
      n("Competition strength", "قوة المنافسة"),
      n("Number of cities and languages", "عدد المدن واللغات"),
      n("Amount of content required", "كمية المحتوى المطلوب"),
    ],
  },
  "cro": {
    points: [n("Visitor behavior analysis", "تحليل سلوك الزائر"), n("A/B tests", "اختبارات A/B"), n("Reducing cart abandonment", "تقليل ترك السلة")],
    kpis: [
      { icon: "funnel", t: n("Conversion rate", "معدل التحويل"), d: n("Share of visitors converting into orders", "نسبة الزوار المتحولين إلى طلبات") },
      { icon: "store", t: n("Checkout completion", "إتمام الدفع"), d: n("Share who complete payment after the cart", "نسبة من يكملون الدفع بعد السلة") },
      { icon: "alert", t: n("Bounce rate", "الارتداد"), d: n("Visitors leave from the first page", "زوار يغادرون من أول صفحة") },
      { icon: "clock", t: n("Load time", "زمن التحميل"), d: n("Page speed on mobile", "سرعة الصفحات على الجوال") },
      { icon: "mail", t: n("Cart recovery", "استرجاع السلة"), d: n("Orders recovered from abandoned carts", "طلبات مستردة من السلات المهجورة") },
      { icon: "chart", t: n("Average order value", "متوسط الطلب"), d: n("Order value after optimization", "قيمة الطلب بعد التحسين") },
    ],
    mistakes: [
      n("Changing several elements together so the winner is unknown", "تغيير عدة عناصر معا فلا يعرف الفائز"),
      n("Stopping the test too early", "إيقاف الاختبار مبكرا"),
      n("Ignoring the mobile experience", "تجاهل تجربة الجوال"),
      n("Copying others' experiments without understanding your audience", "نسخ تجارب غيرك دون فهم جمهورك"),
    ],
    tools: ["Clarity", "Hotjar", "GA4", "VWO", n("Salla", "سلة"), n("Zid", "زد")],
    pricing: [
      n("Number of optimized pages", "عدد الصفحات المحسنة"),
      n("Traffic volume", "حجم الزيارات"),
      n("Technical complexity", "التعقيد التقني"),
      n("Number of monthly tests", "عدد الاختبارات الشهرية"),
    ],
  },
  "web-ecommerce": {
    points: [n("Salla, Zid and WooCommerce", "سلة وزد وووكومرس"), n("Design that sells", "تصميم يبيع"), n("Speed and tracking", "سرعة وتتبع")],
    kpis: [
      { icon: "bolt", t: n("Loading speed", "سرعة التحميل"), d: n("Page load time on mobile", "زمن تحميل الصفحة على الجوال") },
      { icon: "store", t: n("Checkout completion rate", "نسبة إتمام الشراء"), d: n("Who starts and completes checkout", "من يبدأ الدفع ويكمله") },
      { icon: "page", t: n("Product coverage", "تغطية المنتجات"), d: n("Products ready for indexing", "عدد المنتجات الجاهزة للأرشفة") },
      { icon: "funnel", t: n("Tracking", "التتبع"), d: n("Purchase events recorded correctly", "أحداث الشراء المسجلة صحيحة") },
      { icon: "shield", t: n("Security", "الأمان"), d: n("Payment and shipping stability", "استقرار الدفع والشحن") },
      { icon: "users", t: n("Mobile experience", "تجربة الجوال"), d: n("Ease of browsing and buying on mobile", "سهولة التصفح والشراء بالجوال") },
    ],
    mistakes: [
      n("Building the store before defining products and audience", "بناء المتجر قبل تحديد المنتجات والجمهور"),
      n("Ignoring tracking even after launch", "تجاهل التتبع حتى بعد الإطلاق"),
      n("Heavy images slow down pages", "صور ثقيلة تبطئ الصفحات"),
      n("Complicated checkout steps", "تعقيد خطوات الدفع"),
    ],
    tools: [n("Salla", "سلة"), n("Zid", "زد"), "WooCommerce", "Shopify", "Figma", "GA4"],
    pricing: [
      n("Number of products", "عدد المنتجات"),
      n("Payment and shipping integrations", "تكاملات الدفع والشحن"),
      n("Custom design", "التصميم المخصص"),
      n("Migration from a previous platform", "الهجرة من منصة سابقة"),
    ],
  },
  "mobile-apps": {
    points: [n("Adjust measurement and attribution", "قياس وإسناد Adjust"), n("Install campaigns", "حملات التثبيت"), n("Retention analysis", "تحليل الاحتفاظ")],
    kpis: [
      { icon: "phone", t: n("Installs", "التثبيتات"), d: n("Installs from each source", "عدد التثبيتات من كل مصدر") },
      { icon: "users", t: n("Active users", "المستخدمون النشطون"), d: n("Who actually uses the app", "من يستخدم التطبيق فعلا") },
      { icon: "target", t: n("Valuable user cost", "تكلفة المستخدم القيم"), d: n("Cost of someone completing an important event", "تكلفة من يكمل حدثا مهما") },
      { icon: "repeat", t: n("Retention", "الاحتفاظ"), d: n("Who returns after 7 and 30 days", "من يعود بعد 7 و30 يوما") },
      { icon: "store", t: n("Revenue per user", "الإيراد لكل مستخدم"), d: n("User value", "قيمة المستخدم") },
      { icon: "shield", t: n("Suspicious installs", "التثبيتات المشبوهة"), d: n("Share of fraud detected", "نسبة الاحتيال المرصود") },
    ],
    mistakes: [
      n("Judging the campaign by install cost only", "الحكم على الحملة بتكلفة التثبيت فقط"),
      n("Not defining the valuable event", "عدم تعريف الحدث القيم"),
      n("Integrating an SDK with no event plan", "دمج SDK دون خطة أحداث"),
      n("Ignoring source quality", "تجاهل جودة المصدر"),
    ],
    tools: ["Adjust", "Firebase", "Google App Campaigns", "Meta App Ads", "Snapchat", "TikTok"],
    pricing: [
      n("Number of platforms (iOS/Android)", "عدد المنصات (iOS/Android)"),
      n("Number of events", "عدد الأحداث"),
      n("Spend size", "حجم الإنفاق"),
      n("Having a development team", "وجود فريق تطوير"),
    ],
  },
  "landing-pages": {
    points: [n("Design for campaigns", "تصميم للحملات"), n("Offer testing", "اختبار العروض"), n("Forms and WhatsApp", "نماذج وواتساب")],
    kpis: [
      { icon: "funnel", t: n("Conversion rate", "معدل التحويل"), d: n("Registration or order rate", "نسبة التسجيل أو الطلب") },
      { icon: "bolt", t: n("Speed", "السرعة"), d: n("Page load on mobile", "تحميل الصفحة على الجوال") },
      { icon: "mail", t: n("Form completion", "إتمام النموذج"), d: n("Who starts and completes the form", "من يبدأ النموذج ويكمله") },
      { icon: "phone", t: n("WhatsApp clicks", "نقرات واتساب"), d: n("Direct contact from the page", "تواصل مباشر من الصفحة") },
      { icon: "clock", t: n("Time on page", "زمن البقاء"), d: n("Visitor interest in the offer", "اهتمام الزائر بالعرض") },
      { icon: "chart", t: n("Cost per lead", "تكلفة الليد"), d: n("Cost per registration", "تكلفة كل تسجيل") },
    ],
    mistakes: [
      n("A page carrying more than one offer", "صفحة تحمل أكثر من عرض"),
      n("A form with many fields", "نموذج بحقول كثيرة"),
      n("A headline that doesn't match the ad", "عنوان لا يطابق الإعلان"),
      n("Lack of trust and guarantees", "غياب الثقة والضمان"),
    ],
    tools: ["Figma", "HTML/CSS", "GA4", "GTM", "Clarity", "CRM"],
    pricing: [
      n("Number of pages", "عدد الصفحات"),
      n("Number of test versions", "عدد النسخ للاختبار"),
      n("CRM integration", "التكامل مع CRM"),
      n("Need for content writing", "الحاجة إلى كتابة المحتوى"),
    ],
  },
  "retargeting": {
    points: [n("Visitor audience", "جمهور الزوار"), n("Abandoned carts", "سلات مهجورة"), n("Custom offers", "عروض مخصصة")],
    kpis: [
      { icon: "users", t: n("Audience size", "حجم الجمهور"), d: n("Number of visitors that can be targeted", "عدد الزوار القابلين للاستهداف") },
      { icon: "repeat", t: n("Return rate", "معدل العودة"), d: n("Who returns after the ad", "من يعود بعد الإعلان") },
      { icon: "alert", t: n("Recovered carts", "السلات المستردة"), d: n("Orders from abandoned carts", "طلبات من سلات مهجورة") },
      { icon: "chart", t: n("Segment return", "عائد الشريحة"), d: n("The return of each segment separately", "عائد كل شريحة على حدة") },
      { icon: "clock", t: n("Frequency", "التكرار"), d: n("Times the ad was seen", "عدد مرات رؤية الإعلان") },
      { icon: "target", t: n("Recovery cost", "تكلفة الاسترجاع"), d: n("Cost of winning back a buyer", "تكلفة إعادة المشتري") },
    ],
    mistakes: [
      n("Targeting all visitors with one message", "استهداف كل الزوار برسالة واحدة"),
      n("Not excluding buyers", "عدم استبعاد المشترين"),
      n("Excessive frequency annoys the visitor", "تكرار مفرط يزعج الزائر"),
      n("Fixed discount offers with no testing", "عروض خصم ثابتة بلا اختبار"),
    ],
    tools: ["Meta", "Snapchat", "TikTok", "Google Display", "GA4", "GTM"],
    pricing: [
      n("Traffic volume", "حجم الزيارات"),
      n("Number of segments", "عدد الشرائح"),
      n("Number of channels", "عدد القنوات"),
      n("Need for new creative", "الحاجة إلى إبداع جديد"),
    ],
  },
};

export const INDUSTRY_FAQ: Record<IndustrySlug, { q: T; a: T }[]> = {
  "ecommerce": [
    { q: n("Do you work with Salla and Zid?", "هل تعملون مع سلة وزد؟"), a: n("Yes, and WooCommerce too, and we link them to tracking and campaigns.", "نعم، ومع ووكومرس أيضا، ونربطها بالتتبع والحملات.") },
    { q: n("Do you cover seasons?", "هل تغطون المواسم؟"), a: n("We plan for seasons early with budgets and creative prepared in advance.", "نخطط للمواسم مبكرا بميزانيات وإبداع مسبقين.") },
    { q: n("What is the most important indicator for my store?", "ما أهم مؤشر لمتجري؟"), a: n("Return on spend, order cost and checkout completion rate.", "عائد الإنفاق وتكلفة الطلب ونسبة إتمام الشراء.") },
  ],
  "mobile-apps": [
    { q: n("What types of apps do you serve?", "ما أنواع التطبيقات التي تخدمونها؟"), a: n("Delivery, booking, store, education and service apps.", "تطبيقات التوصيل والحجز والمتاجر والتعليم والخدمات.") },
    { q: n("Do you help with ASO?", "هل تساعدون في ASO؟"), a: n("We review the app page as part of the acquisition plan.", "نراجع صفحة التطبيق كجزء من خطة الاكتساب.") },
    { q: n("How do you measure quality?", "كيف تقيسون الجودة؟"), a: n("By value events like purchase and booking, not installs alone.", "بأحداث قيمة مثل الشراء والحجز لا بالتثبيت وحده.") },
  ],
  "education": [
    { q: n("Do you manage registration campaigns?", "هل تديرون حملات التسجيل؟"), a: n("Yes, from the ad through the registration page to measurement.", "نعم، من الإعلان حتى صفحة التسجيل والقياس.") },
    { q: n("How do you reduce unqualified leads?", "كيف تقللون الليدز غير المؤهلة؟"), a: n("By qualification questions in the form and sharper targeting.", "بأسئلة تأهيل في النموذج واستهداف أدق.") },
    { q: n("Is it suitable for short courses?", "هل تناسب الدورات القصيرة؟"), a: n("Yes, with an intensive plan for the registration season.", "نعم، بخطة مكثفة لموسم التسجيل.") },
  ],
  "services": [
    { q: n("Do you track calls?", "هل تتتبعون المكالمات؟"), a: n("Yes, and also WhatsApp and forms.", "نعم، وكذلك واتساب والنماذج.") },
    { q: n("Do you cover multiple cities?", "هل تغطون مدنا متعددة؟"), a: n("Yes, with local campaigns for each city.", "نعم، بحملات محلية لكل مدينة.") },
    { q: n("How do you measure closing?", "كيف تقيسون الإغلاق؟"), a: n("By linking the lead to the sales outcome in your sheet or system.", "بربط الليد بنتيجة المبيعات في جدولكم أو نظامكم.") },
  ],
};

/** Seasons calendar on the sector pages. */
export const SEASONS: { t: T; d: T }[] = [
  { t: n("Ramadan", "رمضان"), d: n("Planning creative and offers two months ahead", "تخطيط الإبداع والعروض قبل شهرين") },
  { t: n("Eid", "العيد"), d: n("Gift campaigns and fast delivery", "حملات الهدايا والتوصيل السريع") },
  { t: n("Saudi National Day", "اليوم الوطني"), d: n("Seasonal offers with local creative", "عروض موسمية بإبداع محلي") },
  { t: n("White Friday", "الجمعة البيضاء"), d: n("Raising the budget with clear goals", "رفع الميزانية بأهداف واضحة") },
  { t: n("Back to school", "العودة للمدارس"), d: n("Family and registration campaigns", "حملات الأسر والتسجيل") },
  { t: n("Winter and travel season", "موسم الشتاء والسفر"), d: n("Custom offers by category", "عروض مخصصة حسب الفئة") },
];
