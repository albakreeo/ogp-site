// Extra depth for four service pages: paid ads, tracking and analytics, SEO, CRO.
// Added after the Dec 2026 review (deliverables expanded, platforms and sectors, five FAQs).
// Facts are limited to what lib/site/data.ts states; review with OGP before launch.
import type { ServiceDepth, ServiceSlug } from "../content-types";

export const SERVICE_DEPTH_A: Partial<Record<ServiceSlug, ServiceDepth>> = {
  "paid-ads": {
    deliver: [
      {
        t: { en: "Account audit and structure", ar: "مراجعة الحسابات وهيكلتها" },
        d: {
          en: "We review your existing accounts on each platform and rebuild the structure where needed: campaigns split by goal, product or service, and region, so spend and results can be read clearly.",
          ar: "نراجع حساباتك الحالية على كل منصة ونعيد بناء هيكلها عند الحاجة: حملات مقسمة حسب الهدف والمنتج أو الخدمة والمنطقة، حتى يُقرأ الإنفاق والنتائج بوضوح.",
        },
      },
      {
        t: { en: "Campaign build on each platform", ar: "بناء الحملات على كل منصة" },
        d: {
          en: "Search, Shopping and Performance Max on Google, and campaigns that reach new customers on Meta, TikTok and Snapchat, each with the right objective, placements and targeting.",
          ar: "حملات البحث والتسوق وPerformance Max على قوقل، وحملات للوصول إلى عملاء جدد على ميتا وتيك توك وسناب شات، لكل منها الهدف والمواضع والاستهداف المناسب.",
        },
      },
      {
        t: { en: "Conversion tracking tied to real sales", ar: "تتبع تحويلات مرتبط بالمبيعات الفعلية" },
        d: {
          en: "Before launch we connect each platform to the actions that matter: purchases, leads, calls, WhatsApp messages or enrollments. The platforms then optimize toward buyers, not clicks.",
          ar: "قبل الإطلاق نربط كل منصة بالإجراءات المهمة فعلاً: المشتريات والطلبات والاتصالات ورسائل واتساب أو التسجيلات. وبذلك تُحسِّن المنصات حملاتها للوصول إلى المشترين لا إلى النقرات.",
        },
      },
      {
        t: { en: "Audience, keyword and creative testing", ar: "اختبار الجماهير والكلمات المفتاحية والتصاميم" },
        d: {
          en: "We test audiences, keywords, offers and ad formats against each other in a planned order, keep what brings revenue and stop what doesn't.",
          ar: "نختبر الجماهير والكلمات المفتاحية والعروض وأشكال الإعلانات بعضها مقابل بعض وفق ترتيب مخطط، ونُبقي ما يجلب الإيرادات ونوقف ما لا يجلبها.",
        },
      },
      {
        t: { en: "Wasted spend removed", ar: "إيقاف الإنفاق المهدر" },
        d: {
          en: "We exclude search terms, placements and audiences that spend without converting, so the budget is not drained by traffic that will never buy.",
          ar: "نستبعد عبارات البحث والمواضع والجماهير التي تستهلك الميزانية دون تحويل، حتى لا تُستنزف الميزانية في زيارات لن تشتري.",
        },
      },
      {
        t: { en: "Budget moved to what performs", ar: "نقل الميزانية إلى ما ينجح" },
        d: {
          en: "Spend is reviewed regularly and shifted between campaigns and platforms based on measured sales and leads, not on clicks or reach.",
          ar: "نراجع الإنفاق بشكل دوري وننقله بين الحملات والمنصات بناءً على المبيعات والطلبات المقاسة، لا على النقرات أو الوصول.",
        },
      },
      {
        t: { en: "Regular reports with recommendations", ar: "تقارير دورية مع توصيات" },
        d: {
          en: "Each report shows spend, results and return per platform and campaign, what changed since the last period, and what we recommend next. You keep full access to your ad accounts.",
          ar: "يعرض كل تقرير الإنفاق والنتائج والعائد لكل منصة وحملة، وما تغيّر منذ الفترة السابقة، وما نوصي به بعدها. وتحتفظ بصلاحية كاملة على حساباتك الإعلانية.",
        },
      },
    ],
    sections: [
      {
        h: { en: "Platforms and sectors", ar: "المنصات والقطاعات" },
        p: [
          {
            en: "As a Google Partner certified for Google Ads, we run Search, Shopping, Performance Max, YouTube and app campaigns on Google, along with Meta (Facebook and Instagram), TikTok and Snapchat. Each platform reaches people at a different moment. Google reaches people already searching for what you sell. Meta, TikTok and Snapchat reach them before they search, so the creative and the offer matter more there. We set the split between platforms from your data and your goal, and change it as measured results come in.",
            ar: "بصفتنا شريك قوقل المعتمد في الإعلانات، ندير على قوقل حملات البحث والتسوق وPerformance Max ويوتيوب وحملات التطبيقات، إلى جانب ميتا (فيسبوك وإنستقرام) وتيك توك وسناب شات. كل منصة تصل إلى الناس في لحظة مختلفة: قوقل تصل إلى من يبحث فعلاً عمّا تبيعه، بينما تصل ميتا وتيك توك وسناب شات إليهم قبل أن يبحثوا، ولذلك يصبح للتصميم والعرض وزن أكبر فيها. نحدد توزيع الميزانية بين المنصات بناءً على بياناتك وهدفك، ونعدّله كلما وصلت نتائج مقاسة جديدة.",
          },
          {
            en: "For online stores on Salla, Zid, Shopify or a custom build, campaigns are judged on purchases and revenue matched to the store's real orders, with product feeds for Shopping and catalog ads. For apps, we run install and re-engagement campaigns measured through Adjust, so each campaign is judged on in-app purchases rather than installs. That is how Tania Water's return on ad spend was measured, not estimated.",
            ar: "للمتاجر الإلكترونية على سلة أو زد أو شوبيفاي أو المتاجر المخصصة، تُقيَّم الحملات بالمشتريات والإيرادات المطابقة للطلبات الفعلية في المتجر، مع ربط كتالوج المنتجات بحملات التسوق وإعلانات الكتالوج. وللتطبيقات، ندير حملات التثبيت وإعادة التفاعل ونقيسها عبر Adjust، فتُقيَّم كل حملة بالمشتريات داخل التطبيق لا بعدد التثبيتات. وبهذه الطريقة قيس عائد مياه تانيا على الإنفاق الإعلاني قياساً لا تقديراً.",
          },
          {
            en: "For schools and education, campaigns target families within reach of the school, are planned around each intake, and every lead is followed to enrollment. For service businesses and clinics, the result is a call, a WhatsApp message or a booking, so we track all three and tie each one to its platform. That is how Drive 7 could compare four ad platforms on sales rather than clicks.",
            ar: "للمدارس والتعليم، تستهدف الحملات العائلات القريبة من المدرسة، وتُخطط حول كل فترة قبول، ويُتابع كل طلب حتى التسجيل الفعلي. ولشركات الخدمات والعيادات، تكون النتيجة اتصالاً أو رسالة واتساب أو حجزاً، فنتتبع الثلاثة معاً ونربط كلاً منها بمنصته. وبهذا استطاعت درايف ٧ أن تقارن أربع منصات إعلانية على أساس المبيعات لا النقرات.",
          },
        ],
      },
      {
        h: { en: "How we judge a campaign", ar: "كيف نحكم على الحملة" },
        p: [
          {
            en: "Every campaign has one main number agreed before launch: return on ad spend for a store, cost per enrollment for a school, cost per booked customer for a service business, or revenue per install for an app. Clicks, reach and click-through rate help diagnose problems, but they are not the goal. When a campaign looks good on clicks and weak on sales, we fix it or move its budget.",
            ar: "لكل حملة رقم رئيسي واحد نتفق عليه قبل الإطلاق: العائد على الإنفاق الإعلاني للمتجر، وتكلفة التسجيل للمدرسة، وتكلفة العميل الذي حجز لشركة الخدمات، والإيراد لكل تثبيت للتطبيق. النقرات والوصول ونسبة النقر تساعد في تشخيص المشكلات، لكنها ليست الهدف. وحين تبدو الحملة جيدة في النقرات وضعيفة في المبيعات، نعالجها أو ننقل ميزانيتها.",
          },
          {
            en: "We also compare platform reports with your own records. Each ad platform tends to claim credit for the same sale, so the figures in Meta and Google often add up to more than the store actually sold. We check results against your orders, CRM or enrollment list before making budget decisions.",
            ar: "ونقارن كذلك تقارير المنصات بسجلاتك أنت. فكل منصة إعلانية تميل إلى نسب عملية البيع نفسها إلى نفسها، ولذلك كثيراً ما يتجاوز مجموع أرقام ميتا وقوقل ما باعه المتجر فعلاً. لهذا نتحقق من النتائج مقابل طلباتك أو نظام إدارة العملاء أو قائمة التسجيلات قبل اتخاذ أي قرار يخص الميزانية.",
          },
        ],
      },
    ],
    faq: [
      {
        q: { en: "Which ad platform should I start with?", ar: "بأي منصة إعلانية أبدأ؟" },
        a: {
          en: "It depends on where your customers are and how they buy. If people already search for your product or service, Google Search is usually the first place to spend, because the demand already exists. If you need to create demand or your product sells visually, Meta, TikTok or Snapchat may come first. In the free audit we look at your market, budget and data, recommend a starting mix, and then adjust it on measured results.",
          ar: "يعتمد ذلك على مكان عملائك وطريقة شرائهم. إذا كان الناس يبحثون أصلاً عن منتجك أو خدمتك، فإعلانات البحث في قوقل غالباً هي أول ما يستحق الإنفاق، لأن الطلب موجود بالفعل. أما إذا كنت تحتاج إلى خلق الطلب أو كان منتجك يُباع بصورته، فقد تأتي ميتا أو تيك توك أو سناب شات أولاً. في التحليل المجاني ندرس سوقك وميزانيتك وبياناتك، ونوصي بمزيج للبداية، ثم نعدّله بناءً على النتائج المقاسة.",
        },
      },
      {
        q: { en: "Do you work with the ad accounts I already have?", ar: "هل تعملون على حساباتي الإعلانية الحالية؟" },
        a: {
          en: "Yes. We prefer to keep existing accounts, because their history helps the platforms' algorithms. We audit the structure, tracking and spend first, then fix what is wasting budget. The accounts stay in your company's name and you keep full admin access. If an account is badly set up, we usually rebuild the campaigns inside it rather than open a new one.",
          ar: "نعم. نفضّل الإبقاء على الحسابات الحالية، لأن سجلها السابق يساعد خوارزميات المنصات. نبدأ بمراجعة الهيكل والتتبع والإنفاق، ثم نعالج ما يهدر الميزانية. تبقى الحسابات باسم شركتك وتحتفظ بصلاحية المدير الكاملة. وإذا كان الحساب مُعداً بشكل سيئ، فعادةً نعيد بناء الحملات داخله بدلاً من فتح حساب جديد.",
        },
      },
      {
        q: { en: "How often do you change the campaigns?", ar: "كم مرة تُجرون تغييرات على الحملات؟" },
        a: {
          en: "Campaigns are checked regularly, but not changed for the sake of it. Each platform needs enough data before a change can be judged, so we make planned changes, give them time to collect results, and then decide. Budget shifts, new tests and paused campaigns are all listed in the next report, with the reason for each.",
          ar: "نراجع الحملات بشكل دوري، لكننا لا نغيّرها لمجرد التغيير. تحتاج كل منصة إلى بيانات كافية قبل أن يمكن الحكم على أي تعديل، لذلك نُجري تغييرات مخططة، ونمنحها وقتاً لجمع النتائج، ثم نقرر. ويُذكر كل نقل للميزانية وكل اختبار جديد وكل حملة موقوفة في التقرير التالي مع سبب كل منها.",
        },
      },
      {
        q: { en: "Why do the ad platforms report more sales than my store?", ar: "لماذا تعرض المنصات الإعلانية مبيعات أكثر من متجري؟" },
        a: {
          en: "Each platform counts a sale if the buyer saw or clicked one of its ads within its attribution window. When a customer sees an ad on Snapchat and later clicks one on Google, both platforms may claim the same order. That is why we compare platform figures with your real orders and use GA4 and your store or CRM data as the reference when deciding where the budget goes.",
          ar: "كل منصة تحتسب عملية البيع لنفسها إذا شاهد المشتري أحد إعلاناتها أو نقر عليه خلال فترة النسب الخاصة بها. فإذا شاهد العميل إعلاناً على سناب شات ثم نقر لاحقاً على إعلان في قوقل، قد تنسب المنصتان الطلب نفسه إليهما. لهذا نقارن أرقام المنصات بطلباتك الفعلية، ونعتمد على GA4 وبيانات متجرك أو نظام إدارة العملاء مرجعاً عند تحديد وجهة الميزانية.",
        },
      },
      {
        q: { en: "Can you run campaigns in both Arabic and English?", ar: "هل يمكنكم إدارة حملات بالعربية والإنجليزية معاً؟" },
        a: {
          en: "Yes. Many businesses in Saudi Arabia need both, with separate ad copy, keywords and landing pages for each language. Arabic search terms often differ from a direct translation of the English, and spellings vary, so keyword research is done in each language on its own. We also make sure each ad sends people to a page in the same language as the ad.",
          ar: "نعم. كثير من الأنشطة في السعودية تحتاج إلى اللغتين، مع نصوص إعلانية وكلمات مفتاحية وصفحات هبوط مستقلة لكل لغة. فعبارات البحث العربية تختلف غالباً عن الترجمة الحرفية للإنجليزية، وتتعدد طرق كتابة الكلمة الواحدة، لذلك نبحث عن الكلمات المفتاحية في كل لغة على حدة. ونحرص كذلك على أن يوجّه كل إعلان الزائر إلى صفحة بلغة الإعلان نفسها.",
        },
      },
    ],
  },

  "tracking-analytics": {
    deliver: [
      {
        t: { en: "Tracking plan", ar: "خطة التتبع" },
        d: {
          en: "A written list of the events that matter for your business, such as purchase, lead, call, WhatsApp click or enrollment, with the value of each and where it is recorded. It becomes the reference for every tag we set up.",
          ar: "قائمة مكتوبة بالأحداث المهمة لنشاطك، مثل الشراء والطلب والاتصال والنقر على واتساب أو التسجيل، مع قيمة كل حدث ومكان تسجيله. وتصبح هذه القائمة المرجع لكل وسم نُعدّه.",
        },
      },
      {
        t: { en: "Google Tag Manager setup", ar: "إعداد Google Tag Manager" },
        d: {
          en: "One GTM container that holds all tags, triggers and variables, clearly named and documented, so changes can be made without editing the site's code each time.",
          ar: "حاوية GTM واحدة تضم كل الوسوم والمشغلات والمتغيرات، بأسماء واضحة وتوثيق كامل، بحيث يمكن إجراء التعديلات دون تعديل كود الموقع في كل مرة.",
        },
      },
      {
        t: { en: "GA4 configuration", ar: "ضبط GA4" },
        d: {
          en: "GA4 set up with the right events and key conversions, e-commerce data where relevant, internal traffic filters, and links to Google Ads and Search Console.",
          ar: "إعداد GA4 بالأحداث والتحويلات الرئيسية الصحيحة، وبيانات التجارة الإلكترونية حيث يلزم، وتصفية الزيارات الداخلية، وربطه بإعلانات قوقل وSearch Console.",
        },
      },
      {
        t: { en: "Ad platform conversion tags", ar: "وسوم التحويل للمنصات الإعلانية" },
        d: {
          en: "Conversion tags for Meta, TikTok, Snapchat and Google Ads, firing on the same events as GA4 with purchase values. Where the setup allows, we add server-side sending such as the Meta Conversions API, so fewer conversions are lost.",
          ar: "وسوم تحويل لميتا وتيك توك وسناب شات وإعلانات قوقل تعمل على الأحداث نفسها المسجلة في GA4 مع قيم المشتريات. وحيث يسمح الإعداد، نضيف الإرسال من جهة الخادم مثل واجهة Conversions API من ميتا، ليقل عدد التحويلات الضائعة.",
        },
      },
      {
        t: { en: "Call, WhatsApp and form tracking", ar: "تتبع الاتصالات وواتساب والنماذج" },
        d: {
          en: "Clicks on call and WhatsApp buttons and completed forms recorded as conversions, with each lead tagged by source so it can be followed to a sale in your CRM or sheet.",
          ar: "تسجيل النقرات على أزرار الاتصال وواتساب والنماذج المكتملة كتحويلات، مع وسم كل طلب بمصدره ليمكن متابعته حتى البيع في نظام إدارة العملاء أو في جدول المتابعة.",
        },
      },
      {
        t: { en: "App measurement with Adjust", ar: "قياس التطبيقات عبر Adjust" },
        d: {
          en: "As a certified Adjust partner, we set up install, sign-up and purchase events with revenue, plus partner links to the ad platforms, so each paying user has one clear source.",
          ar: "بصفتنا شريك Adjust معتمد، نُعد أحداث التثبيت والتسجيل والشراء مع الإيرادات، إضافة إلى روابط الشركاء مع المنصات الإعلانية، ليكون لكل مستخدم يدفع مصدر واحد واضح.",
        },
      },
      {
        t: { en: "A dashboard you can read", ar: "لوحة تحكم سهلة القراءة" },
        d: {
          en: "One dashboard that shows spend, leads, sales and revenue by channel side by side, connected to the data sources, so you don't have to open five tools to answer one question.",
          ar: "لوحة تحكم واحدة تعرض الإنفاق والطلبات والمبيعات والإيرادات لكل قناة جنباً إلى جنب، مرتبطة بمصادر البيانات، فلا تحتاج إلى فتح خمس أدوات للإجابة عن سؤال واحد.",
        },
      },
      {
        t: { en: "Testing and data checks", ar: "الاختبار ومطابقة البيانات" },
        d: {
          en: "We test each event before and after launch, compare the numbers between the ad platforms, GA4 and your real orders, and document any gap that remains and why.",
          ar: "نختبر كل حدث قبل الإطلاق وبعده، ونقارن الأرقام بين المنصات الإعلانية وGA4 وطلباتك الفعلية، ونوثّق أي فجوة متبقية وسببها.",
        },
      },
    ],
    sections: [
      {
        h: { en: "Platforms and sectors", ar: "المنصات والقطاعات" },
        p: [
          {
            en: "The core tools are Google Tag Manager, GA4, the Meta pixel and Conversions API, the TikTok and Snapchat pixels, Google Ads conversion tracking, and Adjust for mobile apps. For dashboards we connect these sources so spend and results sit side by side. We work with stores and sites on Salla, Zid, Shopify and custom builds, and adapt the setup to what each platform allows, since hosted platforms limit which scripts can be added.",
            ar: "الأدوات الأساسية هي Google Tag Manager وGA4 وبكسل ميتا وواجهة Conversions API، وبكسلات تيك توك وسناب شات، وتتبع التحويلات في إعلانات قوقل، وAdjust لتطبيقات الجوال. وفي لوحات التحكم نربط هذه المصادر ليظهر الإنفاق والنتائج جنباً إلى جنب. نعمل مع المتاجر والمواقع على سلة وزد وشوبيفاي والمواقع المخصصة، ونكيّف الإعداد مع ما تسمح به كل منصة، لأن المنصات الجاهزة تحدّ من الأكواد التي يمكن إضافتها.",
          },
          {
            en: "What gets tracked depends on the sector. For online stores, the key events are add to cart, checkout and purchase with order value, matched to the store's real orders. For apps, Adjust records installs, sign-ups and in-app purchases per campaign. At Tania Water, revenue and ad spend were matched per campaign in Adjust, so the return is measured, not estimated.",
            ar: "ما نتتبعه يختلف حسب القطاع. في المتاجر الإلكترونية، الأحداث الأساسية هي الإضافة إلى السلة وبدء الدفع والشراء مع قيمة الطلب، مطابقةً للطلبات الفعلية في المتجر. وفي التطبيقات، يسجّل Adjust التثبيتات والتسجيلات والمشتريات داخل التطبيق لكل حملة. ولدى مياه تانيا، طابقنا الإيرادات والإنفاق الإعلاني لكل حملة في Adjust، فالعائد مُقاس وليس تقديراً.",
          },
          {
            en: "For schools, a submitted form is only the start: each lead carries its source, so the school can mark who actually enrolled and campaigns are judged on enrollments. For service businesses and clinics, many customers call or send a WhatsApp message instead of filling in a form, so call and WhatsApp tracking is the first thing we set up.",
            ar: "في المدارس، النموذج المرسل مجرد بداية: يحمل كل طلب مصدره، لتحدد المدرسة من سجّل فعلاً، وتُقيَّم الحملات بالتسجيلات. أما شركات الخدمات والعيادات، فكثير من عملائها يتصلون أو يرسلون رسالة واتساب بدلاً من تعبئة نموذج، لذلك يكون تتبع الاتصالات وواتساب أول ما نُعدّه.",
          },
        ],
      },
      {
        h: { en: "Common mistakes we fix", ar: "أخطاء شائعة نعالجها" },
        p: [
          {
            en: "Most accounts we review already have some tracking, often added over the years by different people. The problem is usually that it records the wrong actions, records them twice, or misses the ones that matter, and the ad platforms then learn from bad data. Typical issues we find and fix:",
            ar: "أغلب الحسابات التي نراجعها فيها تتبع بشكل ما، أضافه في الغالب أشخاص مختلفون على مدى سنوات. لكن المشكلة عادةً أنه يسجّل إجراءات خاطئة، أو يسجّلها مرتين، أو يغفل الإجراءات المهمة، فتتعلم المنصات الإعلانية من بيانات غير صحيحة. ومن المشكلات المعتادة التي نجدها ونعالجها:",
          },
        ],
        list: [
          { en: "Purchases counted twice because the thank-you page reloads or two tags fire", ar: "مشتريات تُحتسب مرتين لأن صفحة الشكر يُعاد تحميلها أو لأن وسمين يعملان معاً" },
          { en: "Conversions set on page views or button clicks instead of completed actions", ar: "تحويلات مضبوطة على مشاهدة صفحة أو نقرة زر بدلاً من إجراء مكتمل" },
          { en: "Calls and WhatsApp leads not tracked at all", ar: "اتصالات وطلبات واتساب لا تُتتبع إطلاقاً" },
          { en: "Ad platforms optimizing on a different event from the one reported to management", ar: "منصات إعلانية تُحسِّن على حدث يختلف عن الحدث الذي يُرفع للإدارة" },
          { en: "GA4 left on default settings, with no key events and no link to Google Ads", ar: "GA4 على إعداداته الافتراضية، دون أحداث رئيسية ودون ربط بإعلانات قوقل" },
        ],
      },
    ],
    faq: [
      {
        q: { en: "Why don't my GA4 numbers match my ad platforms?", ar: "لماذا لا تتطابق أرقام GA4 مع أرقام المنصات الإعلانية؟" },
        a: {
          en: "They count differently. GA4 usually credits the last channel a visitor came from, while each ad platform credits itself for a sale after a click on, or a view of, its ad. Consent choices, ad blockers and people switching devices add further gaps. Some difference is normal. The aim is to know why the numbers differ, keep the gap stable, and use one agreed source, usually your real orders, for decisions.",
          ar: "لأن كلاً منها يحتسب بطريقة مختلفة. فـGA4 ينسب البيع عادةً إلى آخر قناة جاء منها الزائر، بينما تنسب كل منصة إعلانية البيع لنفسها بعد النقر على إعلانها أو مشاهدته. كما تضيف خيارات الموافقة على ملفات الارتباط وأدوات حجب الإعلانات وتنقّل الناس بين الأجهزة فجوات أخرى. وجود بعض الاختلاف أمر طبيعي، والهدف أن نعرف سببه، ونُبقي الفجوة مستقرة، ونعتمد مصدراً واحداً متفقاً عليه للقرارات، وهو عادةً طلباتك الفعلية.",
        },
      },
      {
        q: { en: "Do I need server-side tracking?", ar: "هل أحتاج إلى التتبع من جهة الخادم؟" },
        a: {
          en: "Not always. Server-side tracking, such as the Meta Conversions API or a server-side GTM container, sends conversions from a server instead of the visitor's browser, so fewer are lost to ad blockers and browser limits. It is worth it when ad spend is significant and lost conversions weaken optimization. We review your setup and data first and recommend it only where it improves what you can measure.",
          ar: "ليس دائماً. التتبع من جهة الخادم، مثل واجهة Conversions API من ميتا أو حاوية GTM على الخادم، يرسل التحويلات من خادم بدلاً من متصفح الزائر، فيقل ما يضيع منها بسبب أدوات حجب الإعلانات وقيود المتصفحات. ويستحق هذا الإعداد عندما يكون الإنفاق الإعلاني كبيراً وتُضعف التحويلات الضائعة أداء الحملات. نراجع إعدادك وبياناتك أولاً، ولا نوصي به إلا حيث يحسّن ما يمكنك قياسه.",
        },
      },
      {
        q: { en: "Can you track WhatsApp conversations and phone calls?", ar: "هل يمكنكم تتبع محادثات واتساب والمكالمات الهاتفية؟" },
        a: {
          en: "We track the click on a WhatsApp or call button as a conversion and tag each lead with its source. Whether a conversation became a sale depends on what happens after the click, so we agree with your team on a simple way to record outcomes, in a CRM or a shared sheet. Those outcomes then feed the reports and, where the platform supports it, the ad accounts.",
          ar: "نتتبع النقر على زر واتساب أو الاتصال كتحويل، ونسم كل طلب بمصدره. أما معرفة ما إذا تحولت المحادثة إلى بيع فتعتمد على ما يحدث بعد النقر، لذلك نتفق مع فريقك على طريقة بسيطة لتسجيل النتائج، في نظام إدارة العملاء أو في جدول مشترك. ثم تُغذّي هذه النتائج التقارير، وتُرسل إلى الحسابات الإعلانية حيث تدعم المنصة ذلك.",
        },
      },
      {
        q: { en: "Will tracking slow down my site?", ar: "هل يبطئ التتبع موقعي؟" },
        a: {
          en: "Done properly, the effect is small. Loading tags through one GTM container, removing old and duplicate tags, and avoiding heavy scripts often leaves a site lighter than before the cleanup. We check page speed before and after the setup and tell you if any tag has a noticeable cost, so you can decide whether it is worth keeping.",
          ar: "إذا نُفّذ بشكل صحيح فالأثر محدود. فتحميل الوسوم عبر حاوية GTM واحدة، وإزالة الوسوم القديمة والمكررة، وتجنب الأكواد الثقيلة، كثيراً ما يجعل الموقع أخف مما كان قبل التنظيف. نقيس سرعة الصفحات قبل الإعداد وبعده، ونخبرك إن كان لأي وسم أثر ملحوظ، لتقرر إن كان يستحق الإبقاء عليه.",
        },
      },
      {
        q: { en: "Who owns the tracking setup and the data?", ar: "لمن تعود ملكية إعداد التتبع والبيانات؟" },
        a: {
          en: "You do. GTM, GA4, the ad accounts and Adjust stay in your company's name, and we work through the access you grant. Everything we set up is documented: which events exist, what triggers them and where they are sent. If you later bring the work in-house or move to another team, the setup and its documentation stay with you.",
          ar: "تعود إليك. تبقى حسابات GTM وGA4 والحسابات الإعلانية وAdjust باسم شركتك، ونعمل من خلال الصلاحيات التي تمنحها لنا. وكل ما نُعدّه موثّق: الأحداث الموجودة، وما يشغّلها، والجهات التي تُرسل إليها. وإذا قررت لاحقاً أن تتولى العمل داخلياً أو تنتقل إلى فريق آخر، يبقى الإعداد وتوثيقه لديك.",
        },
      },
    ],
  },

  seo: {
    deliver: [
      {
        t: { en: "Technical audit", ar: "تدقيق تقني" },
        d: {
          en: "A full crawl of the site to find what keeps pages out of results: indexing errors, broken links, duplicate pages, redirect chains and missing structured data, listed by priority.",
          ar: "فحص شامل للموقع لاكتشاف ما يُبقي الصفحات خارج النتائج: أخطاء الفهرسة، والروابط المعطلة، والصفحات المكررة، وسلاسل التحويل، وغياب البيانات المنظمة، مرتبة حسب الأولوية.",
        },
      },
      {
        t: { en: "Technical fixes", ar: "إصلاحات تقنية" },
        d: {
          en: "We fix the issues found, or write clear tasks for your developer: mobile page speed, correct canonical and language tags between Arabic and English, sitemaps and structured data.",
          ar: "نُصلح المشكلات المكتشفة، أو نكتب مهام واضحة لمطوّر موقعك: سرعة الصفحات على الجوال، ووسوم الصفحة الأساسية واللغة الصحيحة بين العربية والإنجليزية، وخرائط الموقع والبيانات المنظمة.",
        },
      },
      {
        t: { en: "Keyword research for Saudi Arabia", ar: "بحث كلمات مفتاحية للسوق السعودي" },
        d: {
          en: "Research in Arabic and English based on how Saudi customers actually search, including dialect terms and spelling variants, grouped by intent so each group gets one page.",
          ar: "بحث بالعربية والإنجليزية مبني على طريقة بحث العملاء في السعودية فعلاً، بما في ذلك الكلمات العامية وصيغ الكتابة المختلفة، مجمّعة حسب نية البحث لتخصَّص لكل مجموعة صفحة واحدة.",
        },
      },
      {
        t: { en: "Service and category pages", ar: "صفحات الخدمات والأقسام" },
        d: {
          en: "New or rewritten service, category and product pages built around those keyword groups, with clear headings, useful answers and internal links that help both visitors and search engines.",
          ar: "صفحات خدمات وأقسام ومنتجات جديدة أو معاد كتابتها حول مجموعات الكلمات المفتاحية، بعناوين واضحة وإجابات مفيدة وروابط داخلية تخدم الزوار ومحركات البحث معاً.",
        },
      },
      {
        t: { en: "Google Business Profile", ar: "الملف التجاري في قوقل" },
        d: {
          en: "A complete profile with the right categories, services, hours, photos and location details, plus a simple process for asking customers for reviews and replying to them.",
          ar: "ملف مكتمل بالفئات والخدمات وساعات العمل والصور وبيانات الموقع الصحيحة، مع طريقة بسيطة لطلب المراجعات من العملاء والرد عليها.",
        },
      },
      {
        t: { en: "Local presence for each branch", ar: "حضور محلي لكل فرع" },
        d: {
          en: "For businesses with several locations, a profile and a location page for each branch, with the same name, address and phone details wherever the business is listed.",
          ar: "للأنشطة التي لديها أكثر من موقع، ملف وصفحة خاصة لكل فرع، مع توحيد الاسم والعنوان ورقم الهاتف في كل مكان يظهر فيه النشاط.",
        },
      },
      {
        t: { en: "Search Console and conversion tracking", ar: "Search Console وتتبع التحويلات" },
        d: {
          en: "Google Search Console set up and linked to GA4, with leads and sales from organic search tracked as conversions, so SEO is judged on business results, not only rankings.",
          ar: "إعداد Google Search Console وربطه بـGA4، مع تتبع الطلبات والمبيعات القادمة من البحث المجاني كتحويلات، ليُحكم على تحسين محركات البحث بنتائج العمل لا بالترتيب وحده.",
        },
      },
      {
        t: { en: "Regular reports", ar: "تقارير دورية" },
        d: {
          en: "Rankings for target keywords, organic visits, leads from search, and Maps actions such as calls and direction requests, with the work planned for the next period.",
          ar: "ترتيب الكلمات المفتاحية المستهدفة، والزيارات المجانية، والطلبات القادمة من البحث، والإجراءات في الخرائط مثل الاتصالات وطلبات الاتجاهات، مع العمل المخطط للفترة القادمة.",
        },
      },
    ],
    sections: [
      {
        h: { en: "Platforms and sectors", ar: "المنصات والقطاعات" },
        p: [
          {
            en: "Most of the work is for Google Search and Google Maps, since Google is the main search engine in Saudi Arabia. We use Google Search Console, GA4 and crawling tools to find issues and measure progress, and work with sites on Salla, Zid, Shopify and custom builds. Each platform has its own limits on URLs, speed and structured data, so the technical plan is adapted to what your platform allows.",
            ar: "يتركز أغلب العمل على بحث قوقل وخرائط قوقل، لأن قوقل هو محرك البحث الرئيسي في السعودية. نستخدم Google Search Console وGA4 وأدوات فحص المواقع لاكتشاف المشكلات وقياس التقدم، ونعمل مع المواقع على سلة وزد وشوبيفاي والمواقع المخصصة. ولكل منصة حدودها في الروابط والسرعة والبيانات المنظمة، لذلك نكيّف الخطة التقنية مع ما تسمح به منصتك.",
          },
          {
            en: "For online stores, the focus is category and product pages, filters that don't create thousands of duplicate pages, and product structured data. For schools and education, it is a page for each program and stage, the admission information parents search for before each intake, and a strong Maps profile for families searching nearby.",
            ar: "في المتاجر الإلكترونية، يكون التركيز على صفحات الأقسام والمنتجات، وعلى عوامل التصفية حتى لا تُنشئ آلاف الصفحات المكررة، وعلى البيانات المنظمة للمنتجات. وفي المدارس والتعليم، يكون على صفحة لكل برنامج ومرحلة، ومعلومات القبول التي يبحث عنها أولياء الأمور قبل كل فترة تسجيل، وملف قوي في الخرائط للعائلات التي تبحث بالقرب منها.",
          },
          {
            en: "For service businesses and clinics, local search matters most: a complete Google Business Profile, genuine reviews, and a page for each service and branch. For apps, SEO plays a smaller role. It supports the website that explains the app and helps it rank for the problem the app solves, while the app store page itself is handled within our mobile apps service.",
            ar: "أما شركات الخدمات والعيادات، فالبحث المحلي هو الأهم لها: ملف تجاري مكتمل في قوقل، ومراجعات حقيقية، وصفحة لكل خدمة وفرع. وفي التطبيقات، يكون دور تحسين محركات البحث أصغر، إذ يدعم الموقع الذي يشرح التطبيق ويساعده على الظهور في عمليات البحث عن المشكلة التي يحلها، بينما تُعالَج صفحة التطبيق في المتجر ضمن خدمة تطبيقات الجوال.",
          },
        ],
      },
      {
        h: { en: "How SEO results are measured", ar: "كيف تُقاس نتائج تحسين محركات البحث" },
        p: [
          {
            en: "Rankings are a means, not the result. We track rankings for the keywords that bring buyers, but we report on what they lead to: organic visits to the pages that sell, forms, calls and WhatsApp clicks from organic search, and calls and direction requests from your Maps profile. For stores, organic revenue is tracked in GA4 next to the paid channels.",
            ar: "الترتيب وسيلة وليس النتيجة. نتابع ترتيب الكلمات المفتاحية التي تجلب المشترين، لكن تقاريرنا تركز على ما يؤدي إليه: الزيارات المجانية إلى الصفحات التي تبيع، والنماذج والاتصالات والنقرات على واتساب القادمة من البحث المجاني، والاتصالات وطلبات الاتجاهات من ملفك في الخرائط. وفي المتاجر، تُتتبع الإيرادات من البحث المجاني في GA4 إلى جانب القنوات المدفوعة.",
          },
          {
            en: "SEO builds over months, not days. New pages need time to be crawled and to earn trust, and competitors keep working too. That is why each report shows what was done, what moved and what comes next, so you can follow progress step by step instead of waiting for one final verdict.",
            ar: "تحسين محركات البحث يُبنى على مدى أشهر لا أيام. فالصفحات الجديدة تحتاج إلى وقت لتُفحص وتكتسب الثقة، والمنافسون يواصلون العمل أيضاً. ولهذا يعرض كل تقرير ما أُنجز، وما تغيّر، وما الخطوة التالية، لتتابع التقدم خطوة بخطوة بدلاً من انتظار حكم نهائي واحد.",
          },
        ],
      },
    ],
    faq: [
      {
        q: { en: "Should I invest in SEO or in paid ads?", ar: "هل أستثمر في تحسين محركات البحث أم في الإعلانات المدفوعة؟" },
        a: {
          en: "They do different jobs. Paid ads bring traffic as soon as campaigns run and stop when spending stops. SEO takes longer, but it brings visits you don't pay for per click and keeps working while your pages hold their positions. Many businesses use ads for immediate demand and SEO to depend less on ads over time. In the free audit we look at your search demand and competition and recommend a balance.",
          ar: "لكل منهما دور مختلف. الإعلانات المدفوعة تجلب الزيارات بمجرد تشغيل الحملات وتتوقف بتوقف الإنفاق. أما تحسين محركات البحث فيحتاج وقتاً أطول، لكنه يجلب زيارات لا تدفع مقابل كل نقرة منها، ويستمر أثره ما دامت صفحاتك تحافظ على مواقعها. كثير من الأنشطة تستخدم الإعلانات للطلب الفوري، وتحسين محركات البحث لتقليل اعتمادها على الإعلانات مع الوقت. وفي التحليل المجاني ندرس حجم البحث والمنافسة في مجالك ونوصي بالتوازن المناسب.",
        },
      },
      {
        q: { en: "Do you write Arabic content or translate it from English?", ar: "هل تكتبون المحتوى العربي أم تترجمونه من الإنجليزية؟" },
        a: {
          en: "We write Arabic content for Arabic searchers. Saudi customers often search with different words than an English translation would suggest, including dialect terms and several spellings of the same word. Arabic and English pages cover the same service but are built around each language's own keywords, and are linked with the correct language tags so Google shows each visitor the right version.",
          ar: "نكتب المحتوى العربي لمن يبحث بالعربية. فالعملاء في السعودية كثيراً ما يبحثون بكلمات تختلف عمّا توحي به الترجمة من الإنجليزية، بما في ذلك الكلمات العامية وأكثر من طريقة لكتابة الكلمة نفسها. تغطي الصفحات العربية والإنجليزية الخدمة نفسها، لكن كلاً منها مبني على الكلمات المفتاحية الخاصة بلغته، وترتبط ببعضها بوسوم اللغة الصحيحة ليعرض قوقل لكل زائر النسخة المناسبة.",
        },
      },
      {
        q: { en: "How do reviews affect my Google Maps ranking?", ar: "كيف تؤثر المراجعات في ترتيبي على خرائط قوقل؟" },
        a: {
          en: "Reviews are one of the factors Google uses for local results, together with relevance to the search and distance from the searcher. The number, recency and content of reviews matter, and so do your replies. We help you set up a simple way to ask real customers for reviews after a visit or purchase. We never buy or write fake reviews: they break Google's rules and can get a profile suspended.",
          ar: "المراجعات من العوامل التي يعتمد عليها قوقل في النتائج المحلية، إلى جانب صلة النشاط بعملية البحث وقربه من الباحث. ويهم عدد المراجعات وحداثتها ومحتواها، وكذلك ردودك عليها. نساعدك على وضع طريقة بسيطة لطلب المراجعات من عملائك الحقيقيين بعد الزيارة أو الشراء. ولا نشتري مراجعات ولا نكتب مراجعات مزيفة أبداً، فهي مخالفة لقواعد قوقل وقد تؤدي إلى إيقاف الملف.",
        },
      },
      {
        q: { en: "Can you fix technical SEO on a Salla or Zid store?", ar: "هل يمكنكم إصلاح المشكلات التقنية في متجر على سلة أو زد؟" },
        a: {
          en: "Partly. Hosted platforms like Salla and Zid control parts of the code, so some issues can only be fixed by the platform. Within what it allows, we improve page titles and descriptions, category and product content, internal links, image sizes and indexing settings. We tell you clearly which issues are within reach and which are platform limits, so the effort goes where it can make a difference.",
          ar: "جزئياً. فالمنصات الجاهزة مثل سلة وزد تتحكم في أجزاء من الكود، وبعض المشكلات لا يمكن إصلاحها إلا من جهة المنصة نفسها. وضمن ما تسمح به، نحسّن عناوين الصفحات وأوصافها، ومحتوى الأقسام والمنتجات، والروابط الداخلية، وأحجام الصور، وإعدادات الفهرسة. ونوضح لك أي المشكلات في متناولنا وأيها من حدود المنصة، ليُوجَّه الجهد إلى حيث يُحدث فرقاً.",
        },
      },
      {
        q: { en: "Will I lose rankings if I redesign or move my site?", ar: "هل أخسر ترتيبي إذا أعدت تصميم موقعي أو نقلته؟" },
        a: {
          en: "You can, if old URLs are removed without redirects or ranking content is dropped. Before a redesign or migration, we map each important old URL to its new one, keep the content that ranks, and check the new site's technical setup before it goes live. After launch we watch Search Console for errors and fix them. If you are planning a redesign, involve SEO before the new site is built.",
          ar: "قد يحدث ذلك إذا حُذفت الروابط القديمة دون تحويلها، أو أُزيل المحتوى الذي يحقق ترتيباً. قبل إعادة التصميم أو النقل، نربط كل رابط قديم مهم بالرابط الجديد المقابل له، ونحافظ على المحتوى الذي يتصدر النتائج، ونفحص الإعداد التقني للموقع الجديد قبل إطلاقه. وبعد الإطلاق نتابع Search Console لرصد الأخطاء وإصلاحها. وإن كنت تخطط لإعادة تصميم، فمن الأفضل إشراك تحسين محركات البحث قبل بناء الموقع الجديد.",
        },
      },
    ],
  },

  cro: {
    deliver: [
      {
        t: { en: "Funnel analysis", ar: "تحليل مسار العميل" },
        d: {
          en: "We map each step from ad click to purchase, form or booking, and measure how many visitors are lost at each one, by device, channel and page.",
          ar: "نرسم كل خطوة من النقر على الإعلان حتى الشراء أو النموذج أو الحجز، ونقيس عدد الزوار الذين نخسرهم في كل خطوة، حسب الجهاز والقناة والصفحة.",
        },
      },
      {
        t: { en: "Tracking check first", ar: "التحقق من التتبع أولاً" },
        d: {
          en: "Before any analysis, we check that the funnel events are recorded correctly. A drop-off caused by broken tracking looks like a real problem, so this step comes first.",
          ar: "قبل أي تحليل، نتأكد من أن أحداث المسار تُسجَّل بشكل صحيح. فالتسرّب الناتج عن خلل في التتبع يبدو كأنه مشكلة حقيقية، ولذلك تأتي هذه الخطوة أولاً.",
        },
      },
      {
        t: { en: "Session recordings and heatmaps", ar: "تسجيلات الجلسات والخرائط الحرارية" },
        d: {
          en: "We watch how real visitors scroll, tap and hesitate on key pages, especially on mobile, to see what the numbers alone don't explain.",
          ar: "نراقب كيف يتصفح الزوار الحقيقيون الصفحات المهمة وأين ينقرون وأين يترددون، خاصة على الجوال، لنرى ما لا تفسّره الأرقام وحدها.",
        },
      },
      {
        t: { en: "Page and checkout review", ar: "مراجعة الصفحات وخطوات الدفع" },
        d: {
          en: "A review of landing pages, product pages, forms and checkout against common causes of drop-off: unclear offers, slow loading, long forms, missing payment options and costs that appear late.",
          ar: "مراجعة صفحات الهبوط وصفحات المنتجات والنماذج وخطوات الدفع مقابل الأسباب الشائعة للتسرّب: العروض غير الواضحة، والتحميل البطيء، والنماذج الطويلة، وغياب وسائل الدفع، والتكاليف التي تظهر متأخرة.",
        },
      },
      {
        t: { en: "A prioritized list of fixes", ar: "قائمة إصلاحات مرتبة حسب الأولوية" },
        d: {
          en: "Every issue goes into one list ranked by expected impact and effort, so the changes most likely to raise revenue are made first.",
          ar: "تدخل كل مشكلة في قائمة واحدة مرتبة حسب الأثر المتوقع والجهد المطلوب، لتُنفَّذ أولاً التغييرات الأقرب إلى رفع الإيرادات.",
        },
      },
      {
        t: { en: "A/B tests with clear success criteria", ar: "اختبارات A/B بمعايير نجاح واضحة" },
        d: {
          en: "Larger changes are tested against the current version with one agreed success measure, such as orders, revenue per visitor or completed bookings, and run until the result is clear.",
          ar: "تُختبر التغييرات الأكبر مقابل النسخة الحالية بمقياس نجاح واحد متفق عليه، مثل الطلبات أو الإيراد لكل زائر أو الحجوزات المكتملة، ويستمر الاختبار حتى تتضح النتيجة.",
        },
      },
      {
        t: { en: "Landing page and checkout improvements", ar: "تحسين صفحات الهبوط وخطوات الدفع" },
        d: {
          en: "We build the winning changes, or write clear specifications for your developer, in Arabic and English, with right-to-left layouts done properly.",
          ar: "ننفّذ التغييرات الناجحة، أو نكتب مواصفات واضحة لمطوّر موقعك، بالعربية والإنجليزية، مع ضبط صحيح للاتجاه من اليمين إلى اليسار.",
        },
      },
      {
        t: { en: "A record of every test", ar: "سجل لكل اختبار" },
        d: {
          en: "Each test is documented: what changed, why, what happened and what we learned, so results build on each other instead of being forgotten.",
          ar: "يُوثَّق كل اختبار: ما الذي تغيّر، ولماذا، وماذا حدث، وما الذي تعلمناه، لتتراكم النتائج بعضها فوق بعض بدلاً من أن تُنسى.",
        },
      },
    ],
    sections: [
      {
        h: { en: "Platforms and sectors", ar: "المنصات والقطاعات" },
        p: [
          {
            en: "We use GA4 and Google Tag Manager for funnel data, session recording and heatmap tools for behavior, and A/B testing tools for experiments. The site can run on Salla, Zid, Shopify or a custom build. Hosted platforms limit how much of the checkout can be changed, so on those we focus on product pages, the cart, offers and the steps before payment, and use what the platform allows for the rest.",
            ar: "نستخدم GA4 وGoogle Tag Manager لبيانات المسار، وأدوات تسجيل الجلسات والخرائط الحرارية لفهم السلوك، وأدوات اختبارات A/B للتجارب. يمكن أن يعمل الموقع على سلة أو زد أو شوبيفاي أو أن يكون مبنياً بشكل مخصص. والمنصات الجاهزة تحدّ مما يمكن تغييره في خطوات الدفع، لذلك نركز فيها على صفحات المنتجات والسلة والعروض والخطوات التي تسبق الدفع، ونستفيد مما تسمح به المنصة في الباقي.",
          },
          {
            en: "For online stores, the work centers on product pages, cart and checkout: delivery costs shown early, the payment options customers expect, and fewer steps on mobile. For service businesses and clinics, the conversion is a call, a WhatsApp message or a booking, so we test how easy it is to reach you from every page, the length of booking forms, and how clearly prices or next steps are explained.",
            ar: "في المتاجر الإلكترونية، يتركز العمل على صفحات المنتجات والسلة وخطوات الدفع: إظهار تكلفة التوصيل مبكراً، وتوفير وسائل الدفع التي يتوقعها العملاء، وتقليل الخطوات على الجوال. أما في شركات الخدمات والعيادات، فالتحويل هو اتصال أو رسالة واتساب أو حجز، لذلك نختبر سهولة التواصل معك من كل صفحة، وطول نماذج الحجز، ومدى وضوح الأسعار أو الخطوات التالية.",
          },
          {
            en: "For apps, we look at the path from ad or web page to install, then from sign-up to first purchase, using the in-app events recorded in Adjust to find where new users stop. For schools and education, the same approach applies to enrollment pages: clear fees and dates, a short inquiry form, and a direct WhatsApp option for parents with questions.",
            ar: "وفي التطبيقات، ندرس المسار من الإعلان أو صفحة الموقع حتى التثبيت، ثم من التسجيل حتى أول عملية شراء، مستعينين بالأحداث داخل التطبيق المسجلة في Adjust لمعرفة أين يتوقف المستخدمون الجدد. وفي المدارس والتعليم، نطبّق المنهج نفسه على صفحات التسجيل: رسوم ومواعيد واضحة، ونموذج استفسار قصير، وخيار تواصل مباشر عبر واتساب لأولياء الأمور الذين لديهم أسئلة.",
          },
        ],
      },
      {
        h: { en: "When testing makes sense", ar: "متى يكون الاختبار مجدياً" },
        p: [
          {
            en: "A/B testing needs volume. With few visitors or orders, a test can take too long to reach a reliable result. In that case we start by fixing clear problems found in the funnel and the recordings, such as a broken form or a slow mobile page, and compare results before and after. Formal testing starts once there is enough traffic to trust the outcome.",
            ar: "تحتاج اختبارات A/B إلى حجم كافٍ من البيانات. فمع قلة الزوار أو الطلبات، قد يستغرق الاختبار وقتاً طويلاً قبل الوصول إلى نتيجة موثوقة. في هذه الحالة نبدأ بإصلاح المشكلات الواضحة التي يكشفها تحليل المسار والتسجيلات، مثل نموذج معطل أو صفحة بطيئة على الجوال، ونقارن النتائج قبل الإصلاح وبعده. ونبدأ الاختبارات المنهجية عندما تكفي الزيارات للوثوق بالنتيجة.",
          },
          {
            en: "From you we need access to the analytics tool, GTM and the site or store admin, and a clear view of what a conversion is worth, so tests are judged on revenue and not only on clicks or sign-ups. If your developer makes the changes, we agree on a simple process for building and releasing each test.",
            ar: "ونحتاج منك إلى صلاحية الوصول إلى أداة التحليلات وGTM ولوحة إدارة الموقع أو المتجر، وإلى تصور واضح لقيمة كل تحويل، حتى تُقيَّم الاختبارات بالإيرادات لا بالنقرات أو التسجيلات وحدها. وإذا كان مطوّر موقعك هو من ينفّذ التغييرات، نتفق معه على طريقة بسيطة لبناء كل اختبار وإطلاقه.",
          },
        ],
      },
    ],
    faq: [
      {
        q: { en: "How is CRO different from redesigning my website?", ar: "ما الفرق بين تحسين معدل التحويل وإعادة تصميم الموقع؟" },
        a: {
          en: "A redesign changes everything at once, usually based on taste, and afterwards it is hard to know what helped and what hurt. CRO changes specific parts of the path to purchase, based on where visitors actually drop off, and measures each change. The site may end up looking quite different over time, but every change has a reason and a measured result behind it.",
          ar: "إعادة التصميم تغيّر كل شيء دفعة واحدة، وغالباً حسب الذوق، ويصعب بعدها معرفة ما الذي ساعد وما الذي أضر. أما تحسين معدل التحويل فيغيّر أجزاء محددة من الطريق إلى الشراء، بناءً على المواضع التي يغادر فيها الزوار فعلاً، ويقيس أثر كل تغيير. قد يبدو الموقع مختلفاً تماماً مع مرور الوقت، لكن وراء كل تغيير سبب ونتيجة مقاسة.",
        },
      },
      {
        q: { en: "How much traffic do I need for A/B testing?", ar: "كم أحتاج من الزيارات لإجراء اختبارات A/B؟" },
        a: {
          en: "It depends on how many conversions you get, not just visits. A page with many visitors but few orders still needs a long time to show a clear winner. In the analysis we estimate whether your current volume can support reliable tests. If it can't, we start with fixes that don't need testing, such as broken steps and slow pages, and keep testing for larger, uncertain changes.",
          ar: "يعتمد ذلك على عدد التحويلات لا على عدد الزيارات فقط. فالصفحة التي يزورها كثيرون وتأتي بطلبات قليلة تحتاج إلى وقت طويل قبل أن تُظهر نسخة فائزة بوضوح. في مرحلة التحليل نقدّر ما إذا كان حجمك الحالي يكفي لاختبارات موثوقة. وإن لم يكن كذلك، نبدأ بإصلاحات لا تحتاج إلى اختبار، مثل الخطوات المعطلة والصفحات البطيئة، ونخصص الاختبارات للتغييرات الأكبر التي لا تُعرف نتيجتها مسبقاً.",
        },
      },
      {
        q: { en: "Which changes usually make the biggest difference?", ar: "ما التغييرات التي تُحدث عادةً الفرق الأكبر؟" },
        a: {
          en: "It varies by site, which is why we analyze before changing anything. Common causes of lost sales include slow mobile pages, delivery costs that appear only at checkout, long forms, missing payment methods customers expect, and offers that don't match the ad that brought the visitor. The analysis shows which of these apply to your funnel and in what order to fix them.",
          ar: "يختلف ذلك من موقع لآخر، ولهذا نحلل قبل أن نغيّر أي شيء. من الأسباب الشائعة لخسارة المبيعات: بطء الصفحات على الجوال، وتكاليف التوصيل التي لا تظهر إلا عند الدفع، والنماذج الطويلة، وغياب وسائل الدفع التي يتوقعها العملاء، والعروض التي لا تطابق الإعلان الذي جاء منه الزائر. ويُظهر التحليل أيها ينطبق على مسار عملائك، وبأي ترتيب نعالجها.",
        },
      },
      {
        q: { en: "Do you need to change my store's theme or code?", ar: "هل تحتاجون إلى تعديل قالب متجري أو الكود الخاص به؟" },
        a: {
          en: "Not always. Many improvements are content and layout changes inside the store admin: product page structure, offer wording, trust information or form fields. Some need theme or code changes, which we build or specify for your developer. On hosted platforms like Salla and Zid, we work within what the platform allows and tell you which changes are possible before planning them.",
          ar: "ليس دائماً. كثير من التحسينات تعديلات في المحتوى والتخطيط من داخل لوحة إدارة المتجر: هيكل صفحة المنتج، وصياغة العرض، ومعلومات الثقة، أو حقول النموذج. وبعضها يتطلب تعديل القالب أو الكود، فننفّذه أو نكتب مواصفاته لمطوّر متجرك. وفي المنصات الجاهزة مثل سلة وزد، نعمل ضمن ما تسمح به المنصة، ونوضح لك التغييرات الممكنة قبل التخطيط لها.",
        },
      },
      {
        q: { en: "How does CRO help my paid ads?", ar: "كيف يساعد تحسين معدل التحويل إعلاناتي المدفوعة؟" },
        a: {
          en: "When more visitors convert, each riyal of ad spend brings back more revenue without raising the budget. More conversions also give the platforms' algorithms more data to find similar buyers. That is why CRO and paid ads work best together: the ads bring the right visitors, and CRO makes sure the page they land on turns more of them into customers.",
          ar: "عندما يتحول عدد أكبر من الزوار إلى عملاء، يعود كل ريال تنفقه على الإعلانات بإيراد أعلى دون زيادة الميزانية. كما أن زيادة التحويلات تمنح خوارزميات المنصات بيانات أكثر للعثور على مشترين مشابهين. ولهذا يعمل تحسين معدل التحويل والإعلانات المدفوعة معاً بأفضل شكل: الإعلانات تجلب الزوار المناسبين، وتحسين التحويل يضمن أن الصفحة التي يصلون إليها تحوّل عدداً أكبر منهم إلى عملاء.",
        },
      },
    ],
  },
};
