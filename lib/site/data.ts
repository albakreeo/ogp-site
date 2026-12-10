// Content of the inner pages (services, case studies, industries, about, process, FAQ, free audit),
// in Arabic and English. Text marked "review" in the handover must be checked by OGP before launch.

import type { IconName } from "./sprite";

export type T = { ar: string; en: string };
export type ServiceSlug =
  | "paid-ads"
  | "tracking-analytics"
  | "seo"
  | "cro"
  | "web-ecommerce"
  | "mobile-apps"
  | "landing-pages"
  | "retargeting";
export type IndustrySlug = "ecommerce" | "mobile-apps" | "education" | "services";
export type CaseSlug = "tania-water" | "ghiras-alakhlaq" | "drive-7" | "daleel-store";

export type Service = {
  slug: ServiceSlug;
  icon: IconName;
  core?: boolean;
  name: T;
  short: T;
  h1: T;
  lead: T;
  proof?: T;
  problems: { t: T; d: T }[];
  deliver: T[];
  industries: IndustrySlug[];
  caseSlug?: CaseSlug;
  related: ServiceSlug[];
  meta: { title: T; description: T };
};

export const SERVICES: Service[] = [
  {
    slug: "paid-ads",
    icon: "target",
    core: true,
    name: { en: "Paid ads", ar: "الإعلانات المدفوعة" },
    short: {
      en: "Google, Meta, TikTok and Snapchat, managed for return on spend, not impressions.",
      ar: "قوقل وميتا وتيك توك وسناب شات، بإدارة مبنية على العائد من الإنفاق لا على مرات الظهور.",
    },
    h1: { en: "Paid advertising management in Saudi Arabia", ar: "إدارة الإعلانات المدفوعة في السعودية" },
    lead: {
      en: "We run your Google, Meta, TikTok and Snapchat campaigns against one number: the revenue each riyal of spend brings back.",
      ar: "ندير حملاتك على قوقل وميتا وتيك توك وسناب شات وفق رقم واحد: الإيراد الذي يعود به كل ريال تنفقه.",
    },
    proof: { en: "10×+ return at Drive 7", ar: "عائد ×10+ لدى درايف ٧" },
    problems: [
      {
        t: { en: "Spend with no clear return", ar: "إنفاق بلا عائد واضح" },
        d: {
          en: "The budget goes out every month, but nobody can say which campaign brought which sale.",
          ar: "الميزانية تُصرف كل شهر، ولا أحد يستطيع أن يقول أي حملة جاءت بأي عملية بيع.",
        },
      },
      {
        t: { en: "Results that are not measured", ar: "نتائج غير مقاسة" },
        d: {
          en: "Platforms report clicks and views, while calls, orders and enrollments go unrecorded.",
          ar: "المنصات تعرض النقرات والمشاهدات، بينما لا تُسجَّل الاتصالات والطلبات والتسجيلات.",
        },
      },
      {
        t: { en: "Campaigns left on autopilot", ar: "حملات تُترك دون تحسين" },
        d: {
          en: "Campaigns are launched once and left running, with no testing and no shift of budget to what works.",
          ar: "تُطلق الحملات مرة واحدة وتُترك تعمل، دون اختبارات ودون نقل الميزانية لما ينجح فعلاً.",
        },
      },
    ],
    deliver: [
      { en: "Account structure and campaign build on each platform", ar: "هيكلة الحسابات وبناء الحملات على كل منصة" },
      { en: "Conversion tracking linked to real sales and leads", ar: "ربط تتبع التحويلات بالمبيعات والطلبات الفعلية" },
      { en: "Audience, keyword and creative testing", ar: "اختبار الجماهير والكلمات المفتاحية والتصاميم الإعلانية" },
      { en: "Budget moved regularly to the best-performing channels", ar: "نقل الميزانية باستمرار إلى القنوات الأفضل أداءً" },
      { en: "Regular reports with clear recommendations", ar: "تقارير دورية مع توصيات واضحة" },
    ],
    industries: ["ecommerce", "mobile-apps", "education", "services"],
    caseSlug: "drive-7",
    related: ["tracking-analytics", "landing-pages", "cro"],
    meta: {
      title: { en: "Paid Ads Management in Riyadh | Google, Meta, TikTok | OGP", ar: "إدارة الإعلانات المدفوعة في الرياض | قوقل وميتا وتيك توك | OGP" },
      description: {
        en: "Google, Meta, TikTok and Snapchat ads managed for return on ad spend, with conversion tracking tied to real sales. Get a free audit.",
        ar: "إدارة إعلانات قوقل وميتا وتيك توك وسناب شات بهدف العائد على الإنفاق، مع تتبع تحويلات مرتبط بالمبيعات الفعلية. اطلب تحليلك المجاني.",
      },
    },
  },
  {
    slug: "tracking-analytics",
    icon: "chart",
    core: true,
    name: { en: "Tracking and analytics", ar: "التتبع والتحليلات" },
    short: {
      en: "GTM, GA4, pixels and dashboards: measurement that proves what actually brings in revenue.",
      ar: "GTM وGA4 والبكسلات ولوحات التحكم: قياس يثبت ما الذي يجلب الإيرادات فعلاً.",
    },
    h1: { en: "Conversion tracking and analytics", ar: "تتبع التحويلات والتحليلات" },
    lead: {
      en: "We set up GTM, GA4, ad pixels and dashboards so every call, order and sign-up is recorded and tied to the channel that brought it.",
      ar: "نجهز GTM وGA4 وبكسلات الإعلانات ولوحات التحكم بحيث يُسجَّل كل اتصال وطلب وتسجيل، ويُنسب إلى القناة التي جاءت به.",
    },
    proof: { en: "Measurement verified via Adjust", ar: "قياس موثّق عبر Adjust" },
    problems: [
      {
        t: { en: "Numbers that don't match", ar: "أرقام لا تتطابق" },
        d: {
          en: "The ad platforms, the store and the analytics tool each report a different figure.",
          ar: "المنصات الإعلانية والمتجر وأداة التحليلات، كلٌّ منها يعرض رقماً مختلفاً.",
        },
      },
      {
        t: { en: "Ads optimized on the wrong signal", ar: "تحسين الإعلانات على إشارة خاطئة" },
        d: {
          en: "Without the right conversion events, the platforms' algorithms optimize for clicks instead of buyers.",
          ar: "بدون أحداث التحويل الصحيحة، تُحسِّن خوارزميات المنصات من أجل النقرات بدلاً من المشترين.",
        },
      },
      {
        t: { en: "Decisions made on gut feeling", ar: "قرارات مبنية على الانطباع" },
        d: {
          en: "With no reliable dashboard, budget decisions are made on impressions rather than data.",
          ar: "في غياب لوحة تحكم موثوقة، تُتخذ قرارات الميزانية بالانطباع لا بالبيانات.",
        },
      },
    ],
    deliver: [
      { en: "Tracking plan: which events matter for your business", ar: "خطة تتبع: ما الأحداث المهمة لنشاطك" },
      { en: "Google Tag Manager and GA4 setup", ar: "إعداد Google Tag Manager وGA4" },
      { en: "Meta, TikTok, Snapchat and Google Ads conversion tags", ar: "وسوم التحويل لميتا وتيك توك وسناب شات وإعلانات قوقل" },
      { en: "Call, WhatsApp and form tracking", ar: "تتبع الاتصالات وواتساب والنماذج" },
      { en: "App measurement with Adjust, from install to purchase", ar: "قياس التطبيقات عبر Adjust من التثبيت حتى الشراء" },
      { en: "A dashboard that shows spend, leads and revenue together", ar: "لوحة تحكم تعرض الإنفاق والطلبات والإيرادات معاً" },
    ],
    industries: ["ecommerce", "mobile-apps", "education", "services"],
    caseSlug: "tania-water",
    related: ["paid-ads", "mobile-apps", "cro"],
    meta: {
      title: { en: "Conversion Tracking & Analytics: GTM, GA4, Pixels | OGP", ar: "تتبع التحويلات والتحليلات: GTM وGA4 والبكسلات | OGP" },
      description: {
        en: "GTM, GA4, ad pixels, call and WhatsApp tracking and dashboards that tie every sale to its channel. Adjust certified partner in Riyadh.",
        ar: "إعداد GTM وGA4 وبكسلات الإعلانات وتتبع الاتصالات وواتساب ولوحات تحكم تربط كل عملية بيع بقناتها. شريك Adjust معتمد في الرياض.",
      },
    },
  },
  {
    slug: "seo",
    icon: "search",
    name: { en: "SEO and Google Maps", ar: "تحسين محركات البحث وخرائط قوقل" },
    short: {
      en: "Technical and local-content optimization that captures existing demand in the Saudi market.",
      ar: "تحسين تقني ومحتوى محلي يلتقط الطلب الموجود في السوق السعودي.",
    },
    h1: { en: "SEO and Google Maps optimization", ar: "تحسين محركات البحث والظهور في خرائط قوقل" },
    lead: {
      en: "We fix the technical base of your site, build Arabic and English content around what Saudi customers search for, and strengthen your Google Business Profile.",
      ar: "نُصلح الأساس التقني لموقعك، ونبني محتوى عربياً وإنجليزياً حول ما يبحث عنه العملاء في السعودية، ونقوّي ملفك التجاري في قوقل.",
    },
    problems: [
      {
        t: { en: "Invisible for the searches that sell", ar: "غياب عن عمليات البحث التي تبيع" },
        d: {
          en: "Customers search for your service every day and find competitors first.",
          ar: "العملاء يبحثون عن خدمتك يومياً ويجدون المنافسين أولاً.",
        },
      },
      {
        t: { en: "Technical issues hold the site back", ar: "مشاكل تقنية تُعيق الموقع" },
        d: {
          en: "Slow pages, missing structured data and indexing errors keep good pages out of results.",
          ar: "الصفحات البطيئة وغياب البيانات المنظمة وأخطاء الفهرسة تُبقي الصفحات الجيدة خارج النتائج.",
        },
      },
      {
        t: { en: "Weak local presence", ar: "حضور محلي ضعيف" },
        d: {
          en: "An incomplete Google Maps profile loses the customers searching nearby.",
          ar: "ملف خرائط قوقل غير المكتمل يخسر العملاء الذين يبحثون بالقرب منك.",
        },
      },
    ],
    deliver: [
      { en: "Technical audit and fixes: speed, indexing, structured data", ar: "تدقيق تقني وإصلاحات: السرعة والفهرسة والبيانات المنظمة" },
      { en: "Keyword research for the Saudi market in Arabic and English", ar: "بحث كلمات مفتاحية للسوق السعودي بالعربية والإنجليزية" },
      { en: "Service and category pages written to rank", ar: "صفحات خدمات وأقسام مكتوبة لتتصدر النتائج" },
      { en: "Google Business Profile optimization and reviews", ar: "تحسين الملف التجاري في قوقل والمراجعات" },
      { en: "Regular ranking and organic traffic reports", ar: "تقارير دورية للترتيب والزيارات المجانية" },
    ],
    industries: ["ecommerce", "education", "services"],
    related: ["web-ecommerce", "landing-pages", "tracking-analytics"],
    meta: {
      title: { en: "SEO & Google Maps Optimization in Saudi Arabia | OGP", ar: "تحسين محركات البحث وخرائط قوقل في السعودية | OGP" },
      description: {
        en: "Technical SEO, Arabic and English content and Google Business Profile optimization that capture existing demand in the Saudi market.",
        ar: "تحسين تقني ومحتوى عربي وإنجليزي وتحسين الملف التجاري في قوقل لالتقاط الطلب الموجود في السوق السعودي.",
      },
    },
  },
  {
    slug: "cro",
    icon: "funnel",
    name: { en: "Conversion rate optimization", ar: "تحسين معدل التحويل" },
    short: {
      en: "User journeys, A/B tests and landing pages: more revenue from the same visits.",
      ar: "رحلة المستخدم واختبارات A/B وصفحات الهبوط: إيرادات أعلى من نفس الزيارات.",
    },
    h1: { en: "Conversion rate optimization (CRO)", ar: "تحسين معدل التحويل (CRO)" },
    lead: {
      en: "We find where visitors drop off between the ad and the order, and fix it with tested changes, so the same traffic brings more revenue.",
      ar: "نحدد أين يتوقف الزوار بين الإعلان والطلب، ونعالج ذلك بتغييرات مختبرة، ليأتي نفس عدد الزيارات بإيرادات أعلى.",
    },
    problems: [
      {
        t: { en: "Traffic that doesn't buy", ar: "زيارات لا تشتري" },
        d: {
          en: "Visits keep growing while orders stay flat.",
          ar: "الزيارات في ازدياد بينما الطلبات ثابتة.",
        },
      },
      {
        t: { en: "Drop-offs nobody has found", ar: "نقاط تسرّب لم يكتشفها أحد" },
        d: {
          en: "Visitors leave at the cart, the form or the payment step, and no one knows why.",
          ar: "الزوار يغادرون عند السلة أو النموذج أو خطوة الدفع، ولا أحد يعرف السبب.",
        },
      },
      {
        t: { en: "Changes based on opinion", ar: "تغييرات مبنية على الآراء" },
        d: {
          en: "Pages are redesigned on taste, with no test to show whether revenue went up.",
          ar: "تُعاد تصميم الصفحات حسب الذوق، دون اختبار يثبت ارتفاع الإيرادات.",
        },
      },
    ],
    deliver: [
      { en: "Funnel analysis from ad click to purchase", ar: "تحليل مسار العميل من النقرة على الإعلان حتى الشراء" },
      { en: "Session recordings and heatmap review", ar: "مراجعة تسجيلات الجلسات والخرائط الحرارية" },
      { en: "A prioritized list of fixes by expected impact", ar: "قائمة إصلاحات مرتبة حسب الأثر المتوقع" },
      { en: "A/B tests with clear success criteria", ar: "اختبارات A/B بمعايير نجاح واضحة" },
      { en: "Landing page and checkout improvements", ar: "تحسين صفحات الهبوط وخطوات الدفع" },
    ],
    industries: ["ecommerce", "mobile-apps", "services"],
    related: ["landing-pages", "tracking-analytics", "paid-ads"],
    meta: {
      title: { en: "Conversion Rate Optimization (CRO) Agency in Riyadh | OGP", ar: "تحسين معدل التحويل CRO في الرياض | OGP" },
      description: {
        en: "Funnel analysis, A/B tests and landing page improvements that turn the same visits into more orders and revenue.",
        ar: "تحليل مسار العميل واختبارات A/B وتحسين صفحات الهبوط لتحويل نفس الزيارات إلى طلبات وإيرادات أكثر.",
      },
    },
  },
  {
    slug: "web-ecommerce",
    icon: "store",
    name: { en: "Websites and online stores", ar: "المواقع والمتاجر الإلكترونية" },
    short: {
      en: "Built around one goal: more sales, not just a nice display.",
      ar: "مبنية حول هدف واحد: زيادة المبيعات، لا مجرد عرض جميل.",
    },
    h1: { en: "Websites and online stores built to sell", ar: "مواقع ومتاجر إلكترونية مبنية للبيع" },
    lead: {
      en: "We build fast, bilingual websites and stores with measurement built in from day one, so marketing can prove what each page earns.",
      ar: "نبني مواقع ومتاجر سريعة وثنائية اللغة، بقياس مدمج من اليوم الأول، ليثبت التسويق ما تحققه كل صفحة.",
    },
    proof: { en: "8× monthly orders at Daleel Store", ar: "نمو ×8 في الطلبات الشهرية لدى دليل ستور" },
    problems: [
      {
        t: { en: "A site that looks good but doesn't sell", ar: "موقع جميل لا يبيع" },
        d: {
          en: "Design decisions were made for looks, not for the path to purchase.",
          ar: "قرارات التصميم اتُّخذت من أجل الشكل، لا من أجل الطريق إلى الشراء.",
        },
      },
      {
        t: { en: "Slow on phones", ar: "بطء على الجوال" },
        d: {
          en: "Most Saudi visitors browse on mobile, and every second of loading costs orders.",
          ar: "أغلب الزوار في السعودية يتصفحون من الجوال، وكل ثانية تحميل تكلّف طلبات.",
        },
      },
      {
        t: { en: "No tracking built in", ar: "لا يوجد تتبع مدمج" },
        d: {
          en: "Without events and pixels from launch, ad campaigns start blind.",
          ar: "بدون أحداث وبكسلات منذ الإطلاق، تبدأ الحملات الإعلانية دون رؤية.",
        },
      },
    ],
    deliver: [
      { en: "Site structure and page plan around your sales path", ar: "هيكل الموقع وخطة الصفحات حول مسار البيع" },
      { en: "Arabic and English design, right-to-left done properly", ar: "تصميم عربي وإنجليزي مع دعم صحيح للاتجاه من اليمين لليسار" },
      { en: "Store setup on Salla, Zid, Shopify or a custom build", ar: "إعداد المتجر على سلة أو زد أو شوبيفاي أو بناء مخصص" },
      { en: "Speed and technical SEO from the start", ar: "السرعة وتحسين محركات البحث التقني من البداية" },
      { en: "Full tracking set up before launch", ar: "تتبع كامل قبل الإطلاق" },
    ],
    industries: ["ecommerce", "education", "services"],
    related: ["landing-pages", "seo", "cro"],
    meta: {
      title: { en: "Website & Online Store Development in Riyadh | OGP", ar: "تصميم المواقع والمتاجر الإلكترونية في الرياض | OGP" },
      description: {
        en: "Fast Arabic and English websites and online stores with tracking built in from day one, designed around one goal: more sales.",
        ar: "مواقع ومتاجر إلكترونية سريعة بالعربية والإنجليزية مع تتبع مدمج من اليوم الأول، مصممة لهدف واحد: زيادة المبيعات.",
      },
    },
  },
  {
    slug: "mobile-apps",
    icon: "phone",
    name: { en: "Mobile apps", ar: "تطبيقات الجوال" },
    short: {
      en: "Built-in measurement of every user’s source, from install to purchase.",
      ar: "قياس مدمج لمصدر كل مستخدم، من التثبيت حتى الشراء.",
    },
    h1: { en: "Mobile app growth and measurement", ar: "نمو تطبيقات الجوال وقياسها" },
    lead: {
      en: "As a certified Adjust partner, we measure every install and in-app purchase back to the campaign that drove it, then grow the channels that pay off.",
      ar: "بصفتنا شريك Adjust معتمد، نقيس كل تثبيت وكل عملية شراء داخل التطبيق ونربطها بالحملة التي جاءت بها، ثم ننمّي القنوات المربحة.",
    },
    proof: { en: "Certified Adjust partner", ar: "شريك Adjust معتمد" },
    problems: [
      {
        t: { en: "Installs without revenue", ar: "تثبيتات بلا إيرادات" },
        d: {
          en: "Campaigns are judged on installs, while the users who actually buy come from elsewhere.",
          ar: "تُقيَّم الحملات بعدد التثبيتات، بينما المستخدمون الذين يشترون فعلاً يأتون من مصادر أخرى.",
        },
      },
      {
        t: { en: "Attribution gaps", ar: "فجوات في نسب المصدر" },
        d: {
          en: "Without a mobile measurement partner, platforms claim the same user twice.",
          ar: "بدون شريك قياس للتطبيقات، تنسب المنصات المستخدم نفسه لنفسها مرتين.",
        },
      },
      {
        t: { en: "No link between app and web", ar: "لا ربط بين التطبيق والموقع" },
        d: {
          en: "Users who discover you on the web and buy in the app are lost between two reports.",
          ar: "المستخدمون الذين يكتشفونك عبر الموقع ويشترون من التطبيق يضيعون بين تقريرين.",
        },
      },
    ],
    deliver: [
      { en: "Adjust setup: events, revenue and partner links", ar: "إعداد Adjust: الأحداث والإيرادات وروابط الشركاء" },
      { en: "App campaigns on Google, Meta, TikTok and Snapchat", ar: "حملات تطبيقات على قوقل وميتا وتيك توك وسناب شات" },
      { en: "Deep links from ads and web to the app", ar: "روابط عميقة من الإعلانات والموقع إلى التطبيق" },
      { en: "Cohort reports: retention and revenue per channel", ar: "تقارير الشرائح: الاحتفاظ والإيرادات لكل قناة" },
      { en: "App store page improvements", ar: "تحسين صفحات المتاجر" },
    ],
    industries: ["mobile-apps", "ecommerce", "services"],
    caseSlug: "tania-water",
    related: ["tracking-analytics", "paid-ads", "retargeting"],
    meta: {
      title: { en: "Mobile App Growth & Adjust Measurement in Saudi Arabia | OGP", ar: "نمو تطبيقات الجوال والقياس عبر Adjust في السعودية | OGP" },
      description: {
        en: "Certified Adjust partner: app install campaigns measured to in-app revenue on Google, Meta, TikTok and Snapchat.",
        ar: "شريك Adjust معتمد: حملات تثبيت تطبيقات تُقاس حتى الإيرادات داخل التطبيق على قوقل وميتا وتيك توك وسناب شات.",
      },
    },
  },
  {
    slug: "landing-pages",
    icon: "page",
    name: { en: "Landing pages", ar: "صفحات الهبوط" },
    short: {
      en: "Pages built for campaigns and launches, tied to precise measurement.",
      ar: "صفحات مخصصة للحملات والإطلاقات، مرتبطة بقياس دقيق.",
    },
    h1: { en: "Landing pages for campaigns and launches", ar: "صفحات هبوط للحملات والإطلاقات" },
    lead: {
      en: "One page, one offer, one action. We build landing pages that match the ad that sent the visitor, load fast on phones and record every lead.",
      ar: "صفحة واحدة، عرض واحد، إجراء واحد. نبني صفحات هبوط تطابق الإعلان الذي جاء منه الزائر، وتُحمَّل بسرعة على الجوال، وتسجل كل طلب.",
    },
    proof: { en: "5.2× at Ghiras Al-Akhlaq", ar: "×5.2 لدى غراس الأخلاق" },
    problems: [
      {
        t: { en: "Ads sent to the homepage", ar: "إعلانات تُوجَّه للصفحة الرئيسية" },
        d: {
          en: "Visitors land on a general page and have to look for the offer they clicked on.",
          ar: "يصل الزائر إلى صفحة عامة ويضطر للبحث عن العرض الذي نقر عليه.",
        },
      },
      {
        t: { en: "Forms that lose leads", ar: "نماذج تُضيّع العملاء" },
        d: {
          en: "Long forms and slow pages lose visitors at the last step.",
          ar: "النماذج الطويلة والصفحات البطيئة تخسر الزوار في الخطوة الأخيرة.",
        },
      },
      {
        t: { en: "No way to compare offers", ar: "لا طريقة لمقارنة العروض" },
        d: {
          en: "Without separate pages and tracking, you can't tell which message works.",
          ar: "بدون صفحات منفصلة وتتبع، لا يمكنك معرفة أي رسالة تنجح.",
        },
      },
    ],
    deliver: [
      { en: "Copy and structure matched to each campaign", ar: "نص وهيكل مطابق لكل حملة" },
      { en: "Arabic and English, built mobile-first", ar: "بالعربية والإنجليزية، مصممة للجوال أولاً" },
      { en: "Short forms, WhatsApp and call buttons", ar: "نماذج قصيرة وأزرار واتساب واتصال" },
      { en: "Lead tracking to the ad platforms and your CRM", ar: "تتبع الطلبات إلى المنصات الإعلانية ونظام إدارة العملاء" },
      { en: "Variants for A/B testing", ar: "نسخ متعددة لاختبارات A/B" },
    ],
    industries: ["education", "services", "ecommerce"],
    caseSlug: "ghiras-alakhlaq",
    related: ["paid-ads", "cro", "tracking-analytics"],
    meta: {
      title: { en: "Landing Page Design for Ad Campaigns in Riyadh | OGP", ar: "تصميم صفحات الهبوط للحملات الإعلانية في الرياض | OGP" },
      description: {
        en: "Fast, bilingual landing pages matched to each ad campaign, with short forms and lead tracking to the ad platforms.",
        ar: "صفحات هبوط سريعة وثنائية اللغة مطابقة لكل حملة إعلانية، بنماذج قصيرة وتتبع للطلبات إلى المنصات الإعلانية.",
      },
    },
  },
  {
    slug: "retargeting",
    icon: "repeat",
    name: { en: "Retargeting and reports", ar: "إعادة الاستهداف والتقارير" },
    short: {
      en: "Winning back visitors who didn’t complete, with regular reports and clear recommendations.",
      ar: "استعادة الزوار الذين لم يكملوا، مع تقارير دورية وتوصيات واضحة.",
    },
    h1: { en: "Retargeting and performance reporting", ar: "إعادة الاستهداف وتقارير الأداء" },
    lead: {
      en: "Most visitors don't buy on the first visit. We bring them back with the right message at the right step, and report clearly on what each audience returns.",
      ar: "أغلب الزوار لا يشترون من الزيارة الأولى. نعيدهم بالرسالة المناسبة في المرحلة المناسبة، ونقدم تقارير واضحة عمّا تحققه كل شريحة.",
    },
    problems: [
      {
        t: { en: "Warm visitors left behind", ar: "زوار مهتمون يُتركون" },
        d: {
          en: "People who viewed a product or started a form never hear from you again.",
          ar: "من شاهد منتجاً أو بدأ نموذجاً لا يسمع منك مرة أخرى.",
        },
      },
      {
        t: { en: "The same ad for everyone", ar: "الإعلان نفسه للجميع" },
        d: {
          en: "New visitors and cart abandoners see the same message.",
          ar: "الزائر الجديد ومن ترك السلة يشاهدان الرسالة نفسها.",
        },
      },
      {
        t: { en: "Reports without decisions", ar: "تقارير بلا قرارات" },
        d: {
          en: "Long reports full of metrics, with no answer to what to do next.",
          ar: "تقارير طويلة مليئة بالمؤشرات، دون إجابة عن الخطوة التالية.",
        },
      },
    ],
    deliver: [
      { en: "Audiences by step: viewers, cart, checkout, past buyers", ar: "شرائح حسب المرحلة: المشاهدون، السلة، الدفع، المشترون السابقون" },
      { en: "Messages and offers for each audience", ar: "رسائل وعروض لكل شريحة" },
      { en: "Frequency caps so ads don't tire your audience", ar: "حدود لتكرار الظهور حتى لا تُرهق جمهورك" },
      { en: "Regular reports: spend, revenue and return per audience", ar: "تقارير دورية: الإنفاق والإيرادات والعائد لكل شريحة" },
      { en: "Clear recommendations for the next period", ar: "توصيات واضحة للفترة القادمة" },
    ],
    industries: ["ecommerce", "mobile-apps", "services"],
    caseSlug: "daleel-store",
    related: ["paid-ads", "tracking-analytics", "cro"],
    meta: {
      title: { en: "Retargeting Campaigns & Performance Reports | OGP Riyadh", ar: "حملات إعادة الاستهداف وتقارير الأداء | OGP الرياض" },
      description: {
        en: "Retargeting by funnel step on Google, Meta, TikTok and Snapchat, with regular reports and clear recommendations.",
        ar: "إعادة استهداف حسب مرحلة العميل على قوقل وميتا وتيك توك وسناب شات، مع تقارير دورية وتوصيات واضحة.",
      },
    },
  },
];

/** The four working steps shown on every service page. */
export const SERVICE_STEPS: { t: T; d: T }[] = [
  {
    t: { en: "Analysis", ar: "التحليل" },
    d: { en: "We review your accounts, site and tracking, and agree on the numbers that matter.", ar: "نراجع حساباتك وموقعك والتتبع، ونتفق على الأرقام المهمة." },
  },
  {
    t: { en: "Plan", ar: "الخطة" },
    d: { en: "A written plan with channels, budget, priorities and pricing, approved before we start.", ar: "خطة مكتوبة بالقنوات والميزانية والأولويات والتسعير، تُعتمد قبل البدء." },
  },
  {
    t: { en: "Execution", ar: "التنفيذ" },
    d: { en: "Tracking first, then campaigns, pages and tests, launched step by step.", ar: "التتبع أولاً، ثم الحملات والصفحات والاختبارات، تُطلق خطوة بخطوة." },
  },
  {
    t: { en: "Measure and optimize", ar: "القياس والتحسين" },
    d: { en: "Regular reports and budget moved to what brings revenue.", ar: "تقارير دورية ونقل الميزانية إلى ما يجلب الإيرادات." },
  },
];

export type Case = {
  slug: CaseSlug;
  client: T;
  industry: IndustrySlug;
  services: ServiceSlug[];
  big: string;
  metric: T;
  tag: T;
  goal: T;
  did: T[];
  measured: T;
  meta: { title: T; description: T };
};

export const CASES: Case[] = [
  {
    slug: "tania-water",
    client: { en: "Tania Water Company", ar: "مياه تانيا - شركة تانيا للمياه" },
    industry: "mobile-apps",
    services: ["tracking-analytics", "mobile-apps", "paid-ads"],
    big: "×5.6",
    metric: { en: "return on ad spend within a short period", ar: "عائد على الإنفاق الإعلاني خلال فترة وجيزة" },
    tag: { en: "Verified measurement through Adjust", ar: "قياس موثّق عبر Adjust" },
    goal: {
      en: "Grow sales through Tania's app and know exactly which campaigns bring paying customers.",
      ar: "زيادة المبيعات عبر تطبيق تانيا ومعرفة الحملات التي تجلب عملاء يدفعون بدقة.",
    },
    did: [
      { en: "Set up sales tracking through Adjust, from ad to purchase", ar: "إعداد تتبع المبيعات عبر Adjust من الإعلان حتى الشراء" },
      { en: "Ran campaigns judged on revenue, not installs", ar: "إدارة حملات تُقيَّم بالإيرادات لا بعدد التثبيتات" },
      { en: "Moved budget to the channels with the best measured return", ar: "نقل الميزانية إلى القنوات ذات العائد المقاس الأعلى" },
    ],
    measured: {
      en: "Revenue and ad spend matched per campaign in Adjust, so the return is measured, not estimated.",
      ar: "مطابقة الإيرادات والإنفاق الإعلاني لكل حملة في Adjust، فالعائد مُقاس وليس تقديراً.",
    },
    meta: {
      title: { en: "Tania Water: 5.6× Return on Ad Spend | OGP Case Study", ar: "مياه تانيا: عائد ×5.6 على الإنفاق الإعلاني | دراسة حالة OGP" },
      description: {
        en: "How OGP grew Tania Water's app sales to a 5.6× return on ad spend, with every sale measured through Adjust.",
        ar: "كيف رفعت OGP مبيعات تطبيق مياه تانيا إلى عائد ×5.6 على الإنفاق الإعلاني، مع قياس كل عملية بيع عبر Adjust.",
      },
    },
  },
  {
    slug: "ghiras-alakhlaq",
    client: { en: "Ghiras Al-Akhlaq – Private School", ar: "غراس الأخلاق - مدرسة أهلية" },
    industry: "education",
    services: ["landing-pages", "paid-ads", "tracking-analytics"],
    big: "×5.2",
    metric: { en: "first-year revenue vs. ad spend, from the ad to actual enrollment", ar: "إيرادات السنة الأولى مقابل الإنفاق الإعلاني، من الإعلان حتى التسجيل الفعلي" },
    tag: { en: "Custom enrollment landing page", ar: "بناء صفحة خاصة للتسجيل" },
    goal: {
      en: "Fill seats for the new school year and see which ads lead to real enrollments, not just inquiries.",
      ar: "ملء المقاعد للعام الدراسي الجديد ومعرفة الإعلانات التي تؤدي إلى تسجيل فعلي، لا مجرد استفسارات.",
    },
    did: [
      { en: "Built a dedicated enrollment landing page", ar: "بناء صفحة هبوط مخصصة للتسجيل" },
      { en: "Ran paid campaigns aimed at parents in the school's area", ar: "إدارة حملات مدفوعة موجهة لأولياء الأمور في نطاق المدرسة" },
      { en: "Tracked each lead from the ad through to enrollment", ar: "تتبع كل طلب من الإعلان حتى التسجيل" },
    ],
    measured: {
      en: "First-year tuition revenue from enrolled students compared with total ad spend.",
      ar: "مقارنة إيرادات الرسوم للسنة الأولى من الطلاب المسجلين بإجمالي الإنفاق الإعلاني.",
    },
    meta: {
      title: { en: "Ghiras Al-Akhlaq School: 5.2× Revenue vs. Ad Spend | OGP", ar: "مدارس غراس الأخلاق: إيرادات ×5.2 مقابل الإنفاق | OGP" },
      description: {
        en: "A custom enrollment landing page and tracked campaigns brought Ghiras Al-Akhlaq 5.2× first-year revenue vs. ad spend.",
        ar: "صفحة تسجيل مخصصة وحملات متتبعة حققت لمدارس غراس الأخلاق إيرادات سنة أولى ×5.2 مقابل الإنفاق الإعلاني.",
      },
    },
  },
  {
    slug: "drive-7",
    client: { en: "Drive 7 – Car Tinting & Protection", ar: "درايف ٧ - شركة تظليل وحماية سيارات" },
    industry: "services",
    services: ["paid-ads", "tracking-analytics", "retargeting"],
    big: "×10+",
    metric: { en: "total sales vs. ad spend, across four ad platforms", ar: "إجمالي المبيعات مقابل الإنفاق الإعلاني، عبر أربع منصات إعلانية" },
    tag: { en: "Multi-channel", ar: "متعدد القنوات" },
    goal: {
      en: "Bring more booked customers to the service centers and know which platform pays off.",
      ar: "جلب عملاء أكثر يحجزون في مراكز الخدمة ومعرفة المنصة الأكثر ربحاً.",
    },
    did: [
      { en: "Ran campaigns across four ad platforms", ar: "إدارة حملات عبر أربع منصات إعلانية" },
      { en: "Tracked calls, WhatsApp messages and bookings", ar: "تتبع الاتصالات ورسائل واتساب والحجوزات" },
      { en: "Shifted budget between platforms based on sales, not clicks", ar: "توزيع الميزانية بين المنصات حسب المبيعات لا النقرات" },
    ],
    measured: {
      en: "Total sales attributed to the campaigns compared with total spend on the four platforms.",
      ar: "مقارنة إجمالي المبيعات المنسوبة للحملات بإجمالي الإنفاق على المنصات الأربع.",
    },
    meta: {
      title: { en: "Drive 7: 10×+ Sales vs. Ad Spend on 4 Platforms | OGP", ar: "درايف ٧: مبيعات ×10+ مقابل الإنفاق على 4 منصات | OGP" },
      description: {
        en: "Multi-channel paid ads with call and WhatsApp tracking brought Drive 7 more than 10× total sales vs. ad spend.",
        ar: "إعلانات متعددة القنوات مع تتبع الاتصالات وواتساب حققت لدرايف ٧ مبيعات تتجاوز ×10 مقابل الإنفاق الإعلاني.",
      },
    },
  },
  {
    slug: "daleel-store",
    client: { en: "Daleel Store – digital cards", ar: "دليل ستور - البطاقات الرقمية" },
    industry: "ecommerce",
    services: ["paid-ads", "retargeting", "tracking-analytics"],
    big: "×8",
    metric: { en: "growth in monthly orders vs. the start of our work, across all digital platforms", ar: "نمو في الطلبات الشهرية مقارنة ببداية العمل، عبر جميع المنصات الرقمية" },
    tag: { en: "Sustained growth", ar: "نمو مستدام" },
    goal: {
      en: "Grow monthly orders steadily, not in one-off spikes.",
      ar: "تنمية الطلبات الشهرية بشكل مستمر، لا بقفزات عابرة.",
    },
    did: [
      { en: "Ran campaigns across the store's digital platforms", ar: "إدارة الحملات عبر المنصات الرقمية للمتجر" },
      { en: "Brought back visitors who didn't complete their order", ar: "استعادة الزوار الذين لم يكملوا طلباتهم" },
      { en: "Reviewed results regularly and scaled what worked", ar: "مراجعة النتائج دورياً وتوسيع ما ينجح" },
    ],
    measured: {
      en: "Monthly orders compared with the month our work started.",
      ar: "مقارنة الطلبات الشهرية بالشهر الذي بدأنا فيه العمل.",
    },
    meta: {
      title: { en: "Daleel Store: 8× Growth in Monthly Orders | OGP Case Study", ar: "دليل ستور: نمو ×8 في الطلبات الشهرية | دراسة حالة OGP" },
      description: {
        en: "How Daleel Store grew monthly orders eightfold with campaigns and retargeting across all its digital platforms.",
        ar: "كيف نمت طلبات دليل ستور الشهرية ثمانية أضعاف عبر الحملات وإعادة الاستهداف على جميع منصاته الرقمية.",
      },
    },
  },
];

export type Industry = {
  slug: IndustrySlug;
  name: T;
  short: T;
  h1: T;
  lead: T;
  needs: { t: T; d: T }[];
  services: ServiceSlug[];
  meta: { title: T; description: T };
};

export const INDUSTRIES: Industry[] = [
  {
    slug: "ecommerce",
    name: { en: "Online stores", ar: "المتاجر الإلكترونية" },
    short: { en: "More orders and a higher return from the same budget.", ar: "طلبات أكثر وعائد أعلى من الميزانية نفسها." },
    h1: { en: "Performance marketing for online stores", ar: "التسويق بالأداء للمتاجر الإلكترونية" },
    lead: {
      en: "From Salla and Zid stores to custom builds: we tie every order to the ad that brought it, then grow the channels that pay off.",
      ar: "من متاجر سلة وزد إلى المتاجر المخصصة: نربط كل طلب بالإعلان الذي جاء به، ثم ننمّي القنوات المربحة.",
    },
    needs: [
      { t: { en: "Return on ad spend you can trust", ar: "عائد على الإنفاق يمكن الوثوق به" }, d: { en: "Purchase tracking matched to the store's real orders.", ar: "تتبع للمشتريات مطابق للطلبات الفعلية في المتجر." } },
      { t: { en: "Fewer abandoned carts", ar: "سلال متروكة أقل" }, d: { en: "Retargeting and checkout fixes that bring buyers back.", ar: "إعادة استهداف وتحسين خطوات الدفع لإعادة المشترين." } },
      { t: { en: "Steady growth, not spikes", ar: "نمو مستمر لا قفزات" }, d: { en: "Budget moved to the products and channels that sell.", ar: "نقل الميزانية إلى المنتجات والقنوات التي تبيع." } },
    ],
    services: ["paid-ads", "tracking-analytics", "retargeting", "cro", "web-ecommerce"],
    meta: {
      title: { en: "Marketing Agency for Online Stores in Saudi Arabia | OGP", ar: "وكالة تسويق للمتاجر الإلكترونية في السعودية | OGP" },
      description: {
        en: "Paid ads, purchase tracking, retargeting and CRO for online stores in Saudi Arabia, measured against real orders.",
        ar: "إعلانات مدفوعة وتتبع للمشتريات وإعادة استهداف وتحسين تحويل للمتاجر الإلكترونية في السعودية، مقاسة بالطلبات الفعلية.",
      },
    },
  },
  {
    slug: "mobile-apps",
    name: { en: "Apps", ar: "التطبيقات" },
    short: { en: "Installs measured all the way to in-app revenue.", ar: "تثبيتات تُقاس حتى الإيرادات داخل التطبيق." },
    h1: { en: "Growth marketing for mobile apps", ar: "تسويق النمو لتطبيقات الجوال" },
    lead: {
      en: "As a certified Adjust partner, we measure installs, sign-ups and purchases per campaign, and grow the users who actually pay.",
      ar: "بصفتنا شريك Adjust معتمد، نقيس التثبيتات والتسجيلات والمشتريات لكل حملة، وننمّي المستخدمين الذين يدفعون فعلاً.",
    },
    needs: [
      { t: { en: "Reliable attribution", ar: "نسب موثوق للمصدر" }, d: { en: "Adjust set up so each install has one clear source.", ar: "إعداد Adjust بحيث يكون لكل تثبيت مصدر واحد واضح." } },
      { t: { en: "Paying users, not just installs", ar: "مستخدمون يدفعون لا مجرد تثبيتات" }, d: { en: "Campaigns optimized on purchases and retention.", ar: "حملات محسّنة على المشتريات والاحتفاظ بالمستخدمين." } },
      { t: { en: "Web and app working together", ar: "الموقع والتطبيق معاً" }, d: { en: "Deep links that carry users from ads and web into the app.", ar: "روابط عميقة تنقل المستخدمين من الإعلانات والموقع إلى التطبيق." } },
    ],
    services: ["mobile-apps", "tracking-analytics", "paid-ads", "retargeting"],
    meta: {
      title: { en: "App Marketing Agency & Adjust Partner in Saudi Arabia | OGP", ar: "وكالة تسويق التطبيقات وشريك Adjust في السعودية | OGP" },
      description: {
        en: "App install and re-engagement campaigns measured to in-app revenue with Adjust, for apps in Saudi Arabia and the Gulf.",
        ar: "حملات تثبيت وإعادة تفاعل للتطبيقات تُقاس حتى الإيرادات داخل التطبيق عبر Adjust، للتطبيقات في السعودية والخليج.",
      },
    },
  },
  {
    slug: "education",
    name: { en: "Education", ar: "التعليم" },
    short: { en: "Enrollments tracked from the ad to the signed seat.", ar: "تسجيلات تُتتبع من الإعلان حتى المقعد المحجوز." },
    h1: { en: "Marketing for schools and education", ar: "التسويق للمدارس والتعليم" },
    lead: {
      en: "Schools, institutes and education apps: we bring parents and students to dedicated enrollment pages and measure every enrollment back to its ad.",
      ar: "للمدارس والمعاهد وتطبيقات التعليم: نوصل أولياء الأمور والطلاب إلى صفحات تسجيل مخصصة ونقيس كل تسجيل حتى إعلانه.",
    },
    needs: [
      { t: { en: "Enrollments, not just inquiries", ar: "تسجيلات لا مجرد استفسارات" }, d: { en: "Leads followed through to actual enrollment.", ar: "متابعة الطلبات حتى التسجيل الفعلي." } },
      { t: { en: "A season-ready enrollment page", ar: "صفحة تسجيل جاهزة للموسم" }, d: { en: "A dedicated page for each intake, in Arabic and English.", ar: "صفحة مخصصة لكل فترة قبول، بالعربية والإنجليزية." } },
      { t: { en: "Local targeting", ar: "استهداف محلي" }, d: { en: "Campaigns aimed at families within reach of the school.", ar: "حملات موجهة للعائلات القريبة من المدرسة." } },
    ],
    services: ["landing-pages", "paid-ads", "tracking-analytics", "seo"],
    meta: {
      title: { en: "Marketing Agency for Schools & Education in Saudi Arabia | OGP", ar: "وكالة تسويق للمدارس والتعليم في السعودية | OGP" },
      description: {
        en: "Enrollment landing pages and paid campaigns for schools and education, with every enrollment tracked back to its ad.",
        ar: "صفحات تسجيل وحملات مدفوعة للمدارس والتعليم، مع تتبع كل تسجيل حتى الإعلان الذي جاء منه.",
      },
    },
  },
  {
    slug: "services",
    name: { en: "Services and clinics", ar: "الخدمات والعيادات" },
    short: { en: "More calls and bookings, each traced to its channel.", ar: "اتصالات وحجوزات أكثر، كلٌّ منها منسوب لقناته." },
    h1: { en: "Marketing for service businesses and clinics", ar: "التسويق لشركات الخدمات والعيادات" },
    lead: {
      en: "For service centers, clinics and local businesses: we bring calls, WhatsApp messages and bookings, and show which platform brought each one.",
      ar: "لمراكز الخدمة والعيادات والأنشطة المحلية: نجلب الاتصالات ورسائل واتساب والحجوزات، ونوضح المنصة التي جاءت بكل منها.",
    },
    needs: [
      { t: { en: "Calls and WhatsApp tracked", ar: "تتبع الاتصالات وواتساب" }, d: { en: "Every call and message recorded and tied to its campaign.", ar: "تسجيل كل اتصال ورسالة وربطها بحملتها." } },
      { t: { en: "Found on Google Maps", ar: "الظهور في خرائط قوقل" }, d: { en: "A strong local profile for customers searching nearby.", ar: "ملف محلي قوي للعملاء الذين يبحثون بالقرب منك." } },
      { t: { en: "Budget on the platforms that book", ar: "الميزانية على المنصات التي تجلب الحجوزات" }, d: { en: "Spend shifted to the channels that bring paying customers.", ar: "نقل الإنفاق إلى القنوات التي تجلب عملاء يدفعون." } },
    ],
    services: ["paid-ads", "tracking-analytics", "seo", "landing-pages"],
    meta: {
      title: { en: "Marketing Agency for Service Businesses & Clinics in Riyadh | OGP", ar: "وكالة تسويق لشركات الخدمات والعيادات في الرياض | OGP" },
      description: {
        en: "Paid ads, call and WhatsApp tracking and Google Maps optimization that bring service businesses and clinics more bookings.",
        ar: "إعلانات مدفوعة وتتبع للاتصالات وواتساب وتحسين خرائط قوقل لجلب حجوزات أكثر لشركات الخدمات والعيادات.",
      },
    },
  },
];

/** Common questions: price, timing, reports, contract, budget, measurement. Review with OGP before launch. */
export const FAQ: { q: T; a: T }[] = [
  {
    q: { en: "How much do your services cost?", ar: "كم تكلفة خدماتكم؟" },
    a: {
      en: "It depends on the scope: the services, the number of platforms and markets, and the work needed. After the free audit we send a clear written plan and price, and nothing starts until you approve it.",
      ar: "تعتمد على نطاق العمل: الخدمات وعدد المنصات والأسواق وحجم العمل المطلوب. بعد التحليل المجاني نرسل لك خطة وتسعيراً واضحين مكتوبين، ولا يبدأ العمل إلا بعد موافقتك.",
    },
  },
  {
    q: { en: "How soon will I see results?", ar: "متى أرى النتائج؟" },
    a: {
      en: "The first weeks go to the audit, tracking setup and launch. We then judge results on measured data over the following months, not on the first few days, and share progress in every report.",
      ar: "تُخصص الأسابيع الأولى للتحليل وإعداد التتبع والإطلاق. بعدها نقيّم النتائج على بيانات مقاسة خلال الأشهر التالية، لا على الأيام الأولى، ونشاركك التقدم في كل تقرير.",
    },
  },
  {
    q: { en: "What reports will I get?", ar: "ما التقارير التي سأحصل عليها؟" },
    a: {
      en: "Regular performance reports showing spend, leads or sales, and the return per channel, with clear recommendations for the next period. You also keep full access to your ad accounts and data.",
      ar: "تقارير أداء دورية تعرض الإنفاق والطلبات أو المبيعات والعائد لكل قناة، مع توصيات واضحة للفترة القادمة. وتحتفظ بصلاحية كاملة على حساباتك الإعلانية وبياناتك.",
    },
  },
  {
    q: { en: "Do I have to sign a long contract?", ar: "هل أحتاج إلى توقيع عقد طويل؟" },
    a: {
      en: "The terms, duration and deliverables are set out in the plan we agree on before starting, so you know exactly what you are committing to.",
      ar: "تُحدد الشروط والمدة والمخرجات في الخطة التي نتفق عليها قبل البدء، لتعرف بالضبط ما الذي تلتزم به.",
    },
  },
  {
    q: { en: "Is there a minimum ad budget?", ar: "هل يوجد حد أدنى للميزانية الإعلانية؟" },
    a: {
      en: "The right budget depends on your market and goals. In the free audit we tell you honestly whether your current budget is enough to reach them, and where to start if it isn't.",
      ar: "الميزانية المناسبة تعتمد على سوقك وأهدافك. في التحليل المجاني نخبرك بصراحة إن كانت ميزانيتك الحالية كافية لتحقيقها، ومن أين تبدأ إن لم تكن كذلك.",
    },
  },
  {
    q: { en: "How do you measure results?", ar: "كيف تقيسون النتائج؟" },
    a: {
      en: "We set up tracking before launching anything: GA4, Google Tag Manager, ad pixels, call and WhatsApp tracking, and Adjust for apps. Results are measured against your real sales, orders or enrollments.",
      ar: "نُعد التتبع قبل إطلاق أي شيء: GA4 وGoogle Tag Manager وبكسلات الإعلانات وتتبع الاتصالات وواتساب، وAdjust للتطبيقات. وتُقاس النتائج بمبيعاتك وطلباتك أو تسجيلاتك الفعلية.",
    },
  },
];

export const findService = (s: string) => SERVICES.find((x) => x.slug === s);
export const findCase = (s: string) => CASES.find((x) => x.slug === s);
export const INDUSTRY_ICON: Record<IndustrySlug, IconName> = { ecommerce: "store", "mobile-apps": "phone", education: "book", services: "users" };

export const findIndustry = (s: string) => INDUSTRIES.find((x) => x.slug === s);
