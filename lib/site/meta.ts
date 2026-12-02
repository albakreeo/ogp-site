// Search titles (≤ 58 characters) and descriptions (140–155 characters) for the inner pages,
// written to the targets in the pre-launch review. Keyed by Arabic path; each entry has both languages.
import type { T } from "./data";

export const META: Record<string, { title?: T; description: T }> = {
  "/services": {
    title: { en: "Digital Marketing Services in Riyadh | OGP", ar: "أفضل شركات التسويق في الرياض: خدمات OGP الرقمية" },
    description: {
      en: "Eight performance marketing services in Riyadh: paid ads, tracking, SEO, CRO, websites, apps, landing pages and retargeting, all measured against revenue.",
      ar: "ثماني خدمات تسويق بالأداء في الرياض: إعلانات مدفوعة، تتبع، SEO، تحسين التحويل، مواقع، تطبيقات، صفحات هبوط وإعادة استهداف، وكلها تُقاس بالإيرادات.",
    },
  },
  "/services/paid-ads": {
    title: { en: "Paid Ads Management in Riyadh | Google, Meta, TikTok", ar: "إدارة الإعلانات المدفوعة في الرياض | قوقل وميتا وتيك توك" },
    description: {
      en: "Google, Meta, TikTok and Snapchat campaigns managed against one number: the revenue each riyal brings back. 10×+ return for Drive 7. Free audit for you.",
      ar: "إدارة حملات قوقل وميتا وتيك توك وسناب شات على رقم واحد: الإيرادات التي يعيدها كل ريال. عائد يتجاوز ×10 لدرايف ٧. اطلب تحليلاً مجانياً لحساباتك.",
    },
  },
  "/services/tracking-analytics": {
    description: {
      en: "GTM, GA4, pixels, server-side tracking and Adjust for apps: conversion tracking that shows which campaign brought each call, order and sale. Free audit.",
      ar: "GTM وGA4 والبكسلات والتتبع من الخادم وAdjust للتطبيقات: تتبع تحويلات يبيّن أي حملة جلبت كل اتصال وطلب وعملية بيع. اطلب فحصاً مجانياً للتتبع لديك.",
    },
  },
  "/services/seo": {
    description: {
      en: "SEO in Saudi Arabia: technical fixes, Arabic and English content and Google Maps, so customers searching for your service find you first. Free SEO audit.",
      ar: "تحسين محركات البحث في السعودية: إصلاحات تقنية ومحتوى عربي وإنجليزي وخرائط قوقل، ليجدك العملاء الذين يبحثون عن خدمتك قبل غيرك. اطلب تحليلاً مجانياً.",
    },
  },
  "/services/cro": {
    description: {
      en: "Conversion rate optimization: we find where visitors drop off, test changes to pages and forms, and turn more of your current traffic into customers.",
      ar: "تحسين معدل التحويل: نكتشف أين يتوقف الزوار، ونختبر التعديلات على الصفحات والنماذج، لنحوّل عدداً أكبر من زياراتك الحالية إلى عملاء يدفعون فعلاً.",
    },
  },
  "/services/web-ecommerce": {
    description: {
      en: "Websites and online stores in Saudi Arabia built to sell: fast, Arabic and English, with tracking built in from day one so every order is measured.",
      ar: "مواقع ومتاجر إلكترونية في السعودية مبنية للبيع: سريعة، بالعربية والإنجليزية، مع تتبع مدمج من اليوم الأول بحيث يُقاس كل طلب ومصدره بدقة وبشكل مستمر.",
    },
  },
  "/services/mobile-apps": {
    title: { en: "Mobile App Marketing & Measurement | OGP", ar: "تسويق تطبيقات الجوال وقياسها | OGP" },
    description: {
      en: "App growth with measurement from install to purchase: Adjust attribution, campaigns for paying users, not installs. 5.6× return for Tania Water.",
      ar: "نمو التطبيقات بقياس من التثبيت حتى الشراء: إسناد عبر Adjust وحملات تستهدف المستخدمين الذين يدفعون لا التثبيتات. عائد ×5.6 لمياه تانيا. تحليل مجاني.",
    },
  },
  "/services/landing-pages": {
    description: {
      en: "Landing pages for campaigns, launches and enrollments, built around one action and tied to precise tracking. 5.2× first-year return for Ghiras Al-Akhlaq.",
      ar: "صفحات هبوط للحملات والإطلاقات والتسجيل، مبنية حول إجراء واحد ومرتبطة بتتبع دقيق. عائد ×5.2 في السنة الأولى لمدارس غراس الأخلاق. اطلب تحليلاً مجانياً.",
    },
  },
  "/services/retargeting": {
    description: {
      en: "Retargeting that wins back visitors who did not buy or book, with audiences built from real behaviour and regular reports on the sales it brings back.",
      ar: "إعادة استهداف تستعيد الزوار الذين لم يشتروا أو يحجزوا، بجماهير مبنية على سلوكهم الفعلي، مع تقارير دورية بالمبيعات التي أعادتها الحملات إليك.",
    },
  },
  "/work": {
    description: {
      en: "Verified client results: 5.6× ROAS for Tania Water, 5.2× for Ghiras Al-Akhlaq, 10×+ for Drive 7 and 8× order growth for Daleel Store, with methods.",
      ar: "نتائج موثقة لعملائنا: عائد ×5.6 لمياه تانيا، و×5.2 لغراس الأخلاق، وأكثر من ×10 لدرايف ٧، ونمو ×8 في طلبات دليل ستور، مع شرح طريقة القياس لكل منها.",
    },
  },
  "/work/tania-water": {
    title: { en: "Tania Water Case Study: 5.6× ROAS | OGP", ar: "دراسة حالة مياه تانيا: عائد ×5.6 | OGP" },
    description: {
      en: "How OGP reached a 5.6× return on ad spend for the Tania Water app, with every sale tracked through Adjust from the ad to the purchase. Read the case study.",
      ar: "كيف حققت OGP عائداً ×5.6 على الإنفاق الإعلاني لتطبيق مياه تانيا، مع تتبع كل عملية بيع عبر Adjust من الإعلان حتى الشراء. اقرأ دراسة الحالة كاملة.",
    },
  },
  "/work/ghiras-alakhlaq": {
    description: {
      en: "Ghiras Al-Akhlaq private school: 5.2× first-year revenue against ad spend, from the ad to actual enrollment, with a dedicated enrollment landing page.",
      ar: "مدارس غراس الأخلاق الأهلية: إيرادات السنة الأولى ×5.2 مقابل الإنفاق الإعلاني، من الإعلان حتى التسجيل الفعلي، عبر صفحة هبوط مخصصة لاستقبال طلبات التسجيل.",
    },
  },
  "/work/drive-7": {
    description: {
      en: "Drive 7 car tinting and protection: more than 10× total sales against ad spend across four ad platforms, with calls and bookings tracked to each campaign.",
      ar: "درايف ٧ لتظليل وحماية السيارات: إجمالي مبيعات يتجاوز ×10 مقابل الإنفاق الإعلاني عبر أربع منصات، مع ربط الاتصالات والحجوزات بكل حملة على حدة.",
    },
  },
  "/work/daleel-store": {
    description: {
      en: "Daleel Store digital cards: monthly orders up 8× compared with the start of our work, across all digital platforms. See what we did and how we measured it.",
      ar: "دليل ستور للبطاقات الرقمية: نمت الطلبات الشهرية ×8 مقارنة ببداية عملنا معهم، عبر جميع المنصات الرقمية. تعرّف على ما قمنا به وكيف قسنا النتيجة.",
    },
  },
  "/industries": {
    title: { en: "Industries We Serve in Saudi Arabia | OGP", ar: "القطاعات التي نخدمها في السعودية | OGP" },
    description: {
      en: "Performance marketing for online stores, mobile apps, schools and education, and service businesses and clinics in Saudi Arabia, measured by what you sell.",
      ar: "تسويق بالأداء للمتاجر الإلكترونية وتطبيقات الجوال والمدارس والتعليم وشركات الخدمات والعيادات في السعودية، يُقاس بما تبيعه فعلاً لا بالنقرات.",
    },
  },
  "/industries/ecommerce": {
    description: {
      en: "Marketing for online stores in Saudi Arabia: campaigns judged by orders and revenue, product feeds, retargeting and checkout fixes that lift sales.",
      ar: "تسويق المتاجر الإلكترونية في السعودية: حملات تُقيَّم بالطلبات والإيرادات، وكتالوج المنتجات، وإعادة الاستهداف، وتحسين صفحة الدفع لرفع المبيعات.",
    },
  },
  "/industries/mobile-apps": {
    title: { en: "Mobile App Marketing in Saudi Arabia | OGP", ar: "تسويق تطبيقات الجوال في السعودية | OGP" },
    description: {
      en: "App marketing measured from install to purchase: Adjust attribution, campaigns tuned for paying users and reports that show the real cost of each customer.",
      ar: "تسويق التطبيقات مقاس من التثبيت حتى الشراء: إسناد عبر Adjust، وحملات موجهة للمستخدمين الذين يدفعون، وتقارير دورية تكشف التكلفة الحقيقية لكل عميل.",
    },
  },
  "/industries/education": {
    title: { en: "Marketing for Schools & Education in Saudi | OGP", ar: "تسويق المدارس والتعليم في السعودية | OGP" },
    description: {
      en: "Marketing for schools, institutes and education apps: leads followed to actual enrollment, a page per intake, in Arabic and English. 5.2× for Ghiras.",
      ar: "تسويق المدارس والمعاهد وتطبيقات التعليم: متابعة كل طلب حتى التسجيل الفعلي، وصفحة مخصصة لكل فترة قبول، بالعربية والإنجليزية. عائد ×5.2 لغراس الأخلاق.",
    },
  },
  "/industries/services": {
    title: { en: "Marketing for Service Businesses & Clinics | OGP", ar: "تسويق شركات الخدمات والعيادات | OGP" },
    description: {
      en: "Marketing for service companies and clinics in Saudi Arabia: calls, WhatsApp messages and bookings tracked to each campaign. 10×+ sales return for Drive 7.",
      ar: "تسويق شركات الخدمات والعيادات في السعودية: تتبع الاتصالات ورسائل واتساب والحجوزات لكل حملة. عائد مبيعات يتجاوز ×10 لدرايف ٧. اطلب تحليلاً مجانياً.",
    },
  },
  "/process": {
    description: {
      en: "How OGP works, step by step: the first meeting, the audit of your accounts and tracking, the plan, launch, regular reports and scaling what brings revenue.",
      ar: "كيف تعمل OGP خطوة بخطوة: الاجتماع الأول، وتحليل حساباتك والتتبع لديك، والخطة، والإطلاق، والتقارير الدورية، ثم توسيع ما يجلب الإيرادات فعلاً.",
    },
  },
  "/about": {
    description: {
      en: "OGP is a Riyadh performance marketing agency: Google Partner, certified Adjust partner, 50+ brands served and SAR 7M+ in managed ad budgets over 8+ years.",
      ar: "OGP وكالة تسويق بالأداء في الرياض: شريك قوقل، وشريك Adjust معتمد، خدمنا أكثر من 50 علامة تجارية وأدرنا ميزانيات تتجاوز 7 ملايين ريال خلال 8 أعوام.",
    },
  },
  "/faq": {
    description: {
      en: "Answers before you start: how OGP prices its work, when results appear, what reports include, contract terms, minimum ad budget and how we measure results.",
      ar: "إجابات قبل أن تبدأ: كيف تسعّر OGP عملها، ومتى تظهر النتائج، وماذا تتضمن التقارير، وشروط العقد، والحد الأدنى للميزانية الإعلانية، وطريقة قياس النتائج.",
    },
  },
  "/free-audit": {
    description: {
      en: "Request a free audit of your ad accounts, tracking and growth opportunities in Saudi Arabia. We reply within one business day, with no commitment at all.",
      ar: "اطلب تحليلاً مجانياً لحساباتك الإعلانية والتتبع لديك وفرص النمو في السوق السعودي. نرد عليك خلال يوم عمل واحد، ومن دون أي التزام من جهتك على الإطلاق.",
    },
  },
  "/engagement": {
    description: {
      en: "Three ways to work with OGP in Saudi Arabia: Launch, Growth and Partnership. See what each level includes and the ad spend it suits, then book an audit.",
      ar: "ثلاث طرق للعمل مع OGP في السعودية: الانطلاق والنمو والشراكة. اعرف ما يشمله كل مستوى من خدمات والإنفاق الإعلاني الذي يناسبه، ثم اطلب تحليلك المجاني.",
    },
  },
  "/blog": {
    description: {
      en: "Practical articles on paid ads, conversion tracking, conversion rate and SEO for businesses in Saudi Arabia, written by the OGP team in Riyadh.",
      ar: "مقالات عملية عن الإعلانات المدفوعة وتتبع التحويلات وتحسين معدل التحويل وتحسين محركات البحث للشركات في السعودية، يكتبها فريق OGP المتخصص في الرياض.",
    },
  },
  "/blog/category/paid-advertising": {
    description: {
      en: "Articles on paid advertising in Saudi Arabia: ad budgets, bidding, ROAS and campaign structure on Google, Meta, TikTok and Snapchat, judged by revenue.",
      ar: "مقالات عن الإعلانات المدفوعة في السعودية: الميزانية والمزايدة والعائد على الإنفاق وهيكلة الحملات على قوقل وميتا وتيك توك وسناب شات، مقيسة بالإيراد الفعلي.",
    },
  },
  "/blog/category/conversion-tracking": {
    description: {
      en: "Articles on conversion tracking in Saudi Arabia: GA4, Tag Manager, pixels, call and WhatsApp tracking, and how to know which ad brought which sale.",
      ar: "مقالات عن تتبع التحويلات في السعودية: GA4 وGoogle Tag Manager والبكسلات وتتبع الاتصالات وواتساب، وكيف تعرف بدقة أي إعلان جاء بأي عملية بيع في متجرك.",
    },
  },
  "/blog/category/conversion-rate": {
    description: {
      en: "Articles on conversion rate optimization: why visitors leave without buying, and the page, offer and checkout changes that turn more into customers.",
      ar: "مقالات عن تحسين معدل التحويل: لماذا يغادر الزوار دون شراء، وما التغييرات في الصفحة والعرض وخطوات الدفع التي تحوّل عدداً أكبر منهم إلى عملاء يدفعون فعلاً.",
    },
  },
  "/blog/category/seo": {
    description: {
      en: "Articles on SEO for Saudi websites: Arabic and English search, technical foundations and content that brings customers from Google in Saudi Arabia.",
      ar: "مقالات عن تحسين محركات البحث للمواقع السعودية: البحث بالعربية والإنجليزية والأساس التقني والمحتوى الذي يجلب العملاء من نتائج قوقل في السعودية والخليج.",
    },
  },
};
