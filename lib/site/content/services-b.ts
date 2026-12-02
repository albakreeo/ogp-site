// Extra depth for four service pages (web-ecommerce, mobile-apps, landing-pages, retargeting),
// added after the Dec 2026 pre-launch review. Facts are limited to what lib/site/data.ts states.
import type { ServiceDepth, ServiceSlug } from "../content-types";

export const SERVICE_DEPTH_B: Partial<Record<ServiceSlug, ServiceDepth>> = {
  "web-ecommerce": {
    deliver: [
      {
        t: { en: "Site structure and a page plan around your sales path", ar: "هيكل الموقع وخطة الصفحات حول مسار البيع" },
        d: {
          en: "Before any design, we map how a visitor moves from the first page to the order, call or booking. The page plan follows that path, so every page has one job and a clear next step.",
          ar: "قبل أي تصميم، نرسم الطريق الذي يسلكه الزائر من أول صفحة حتى الطلب أو الاتصال أو الحجز. وتُبنى خطة الصفحات على هذا الطريق، فيكون لكل صفحة دور واحد وخطوة تالية واضحة.",
        },
      },
      {
        t: { en: "Arabic and English design, right-to-left done properly", ar: "تصميم عربي وإنجليزي مع دعم صحيح للاتجاه من اليمين لليسار" },
        d: {
          en: "Both languages are designed as equals, not as a translation pasted into a template. Layout, icons, numbers and forms are mirrored correctly for Arabic, and each language has its own pages.",
          ar: "نصمم اللغتين بالقدر نفسه من العناية، لا ترجمةً تُلصق داخل قالب جاهز. ويُعكس التخطيط والأيقونات والأرقام والنماذج بشكل صحيح للعربية، ولكل لغة صفحاتها الخاصة.",
        },
      },
      {
        t: { en: "Store setup on Salla, Zid, Shopify or a custom build", ar: "إعداد المتجر على سلة أو زد أو شوبيفاي أو بناء مخصص" },
        d: {
          en: "We set up the store on the platform that fits your products and operations. That covers categories, product pages, payment and shipping settings, and the store's main information pages.",
          ar: "نجهز المتجر على المنصة التي تناسب منتجاتك وطريقة عملك. ويشمل ذلك الأقسام وصفحات المنتجات وإعدادات الدفع والشحن والصفحات التعريفية الأساسية للمتجر.",
        },
      },
      {
        t: { en: "Product and service pages built to sell", ar: "صفحات منتجات وخدمات مبنية للبيع" },
        d: {
          en: "Each product or service page is structured around the questions buyers ask before they pay: price, delivery, returns and how to order. The main action stays visible on every screen size.",
          ar: "تُبنى كل صفحة منتج أو خدمة حول الأسئلة التي يطرحها المشتري قبل الدفع: السعر والتوصيل والاسترجاع وطريقة الطلب. ويبقى الإجراء الرئيسي ظاهراً على كل مقاسات الشاشات.",
        },
      },
      {
        t: { en: "Speed on phones from the start", ar: "سرعة على الجوال من البداية" },
        d: {
          en: "Most Saudi visitors browse on mobile, so pages are built and checked on phones first. We compress images, keep scripts light and test loading speed before launch, not after complaints.",
          ar: "أغلب الزوار في السعودية يتصفحون من الجوال، لذلك تُبنى الصفحات وتُفحص على الجوال أولاً. نضغط الصور ونخفف البرمجيات ونختبر سرعة التحميل قبل الإطلاق، لا بعد وصول الشكاوى.",
        },
      },
      {
        t: { en: "Technical SEO in the first version", ar: "تحسين محركات البحث التقني في النسخة الأولى" },
        d: {
          en: "Clean URLs, page titles, descriptions, headings, structured data and a sitemap are set before launch. The site goes live ready to be indexed in Arabic and English, so organic search can grow on top of it.",
          ar: "نضبط الروابط وعناوين الصفحات وأوصافها والعناوين الداخلية والبيانات المنظمة وخريطة الموقع قبل الإطلاق. فينطلق الموقع جاهزاً للفهرسة بالعربية والإنجليزية، ليُبنى عليه نمو الزيارات من البحث.",
        },
      },
      {
        t: { en: "Full tracking set up before launch", ar: "تتبع كامل قبل الإطلاق" },
        d: {
          en: "GA4, Google Tag Manager, pixels for Meta, TikTok, Snapchat and Google Ads, and events for purchases, forms, calls and WhatsApp clicks are installed and tested before the site goes live. The first campaign starts with real data.",
          ar: "نثبّت GA4 وGoogle Tag Manager وبكسلات ميتا وتيك توك وسناب شات وإعلانات قوقل، وأحداث المشتريات والنماذج والاتصالات ونقرات واتساب، ونختبرها قبل إطلاق الموقع. فتبدأ أول حملة ببيانات حقيقية.",
        },
      },
    ],
    sections: [
      {
        h: { en: "Platforms and sectors", ar: "المنصات والقطاعات" },
        p: [
          {
            en: "Most online stores in Saudi Arabia run on Salla or Zid, which handle Arabic, local payment methods and shipping companies without extra work. Shopify suits brands that sell across several Gulf countries or need its wider range of apps. A custom build makes sense when the business has its own booking flow, pricing rules or system connections that a store platform cannot handle. We recommend the platform after the audit, based on your products, your team and how you sell, not on our own preference.",
            ar: "تعمل أغلب المتاجر الإلكترونية في السعودية على سلة أو زد، وهما تدعمان العربية ووسائل الدفع المحلية وشركات الشحن دون عمل إضافي. ويناسب شوبيفاي العلامات التي تبيع في أكثر من دولة خليجية أو تحتاج إلى مجموعة أوسع من التطبيقات. أما البناء المخصص فيكون مناسباً حين يكون للنشاط مسار حجز خاص أو قواعد تسعير أو ربط بأنظمة لا تستوعبها منصات المتاجر. ونوصي بالمنصة بعد التحليل، بناءً على منتجاتك وفريقك وطريقة بيعك، لا على تفضيلنا.",
          },
          {
            en: "The site also changes with the sector. For an online store, the work centers on category pages, product pages and a short checkout. For a school or institute, it is programs, admission details and an enrollment form that records each lead. For a service business or clinic, it is service pages, location and tracked call, WhatsApp and booking buttons. For an app business, the website explains the app and sends visitors to the App Store or Google Play with links that keep the campaign source.",
            ar: "ويختلف الموقع كذلك باختلاف القطاع. في المتجر الإلكتروني يتركز العمل على صفحات الأقسام والمنتجات وخطوات دفع قصيرة. وفي المدرسة أو المعهد يتركز على البرامج وتفاصيل القبول ونموذج تسجيل يحفظ كل طلب. وفي شركات الخدمات والعيادات يتركز على صفحات الخدمات والموقع الجغرافي وأزرار اتصال وواتساب وحجز متتبَّعة. أما في نشاط التطبيقات فيشرح الموقع التطبيق ويوجّه الزوار إلى App Store أو Google Play بروابط تحفظ مصدر الحملة.",
          },
        ],
      },
      {
        h: { en: "What we need from you", ar: "ما نحتاجه منك" },
        p: [
          {
            en: "A site that sells needs input that only you have. The faster it is ready, the sooner the build moves from plan to launch. We send a clear list after the audit. It also helps to name one person on your side who approves each stage, so decisions don't go in circles and feedback arrives in one place.",
            ar: "الموقع الذي يبيع يحتاج إلى معلومات لا يملكها أحد غيرك، وكلما جهزت هذه المعلومات أسرع انتقل العمل أسرع من الخطة إلى الإطلاق. نرسل لك قائمة واضحة بعد التحليل. ويساعد كذلك أن تحدد شخصاً واحداً من جهتك يعتمد كل مرحلة، حتى لا تدور القرارات في حلقة مفرغة، وتصل إلينا الملاحظات من مصدر واحد.",
          },
        ],
        list: [
          { en: "Your products or services, with prices and the details customers ask about", ar: "منتجاتك أو خدماتك، مع الأسعار والتفاصيل التي يسأل عنها العملاء" },
          { en: "Logo, brand colors and any photos you own", ar: "الشعار وألوان الهوية وأي صور تملكها" },
          { en: "Access to the domain, the store platform and your ad accounts", ar: "صلاحية الوصول إلى النطاق ومنصة المتجر وحساباتك الإعلانية" },
          { en: "Payment, shipping and return terms as they apply today", ar: "شروط الدفع والشحن والاسترجاع المعمول بها حالياً" },
        ],
      },
    ],
    faq: [
      {
        q: { en: "Should I use Salla, Zid, Shopify or a custom build?", ar: "هل أختار سلة أو زد أو شوبيفاي أو بناءً مخصصاً؟" },
        a: {
          en: "It depends on what you sell and how you operate. Salla and Zid fit most stores that sell inside Saudi Arabia: they are easy to run day to day and support local payments and shipping. Shopify suits brands selling across several Gulf countries. A custom build is worth it only when your sales process cannot fit a platform. After the audit we give you a written recommendation with the reasons behind it.",
          ar: "يعتمد ذلك على ما تبيعه وطريقة عملك. سلة وزد تناسبان أغلب المتاجر التي تبيع داخل السعودية، فإدارتهما اليومية سهلة وتدعمان الدفع والشحن المحليين. ويناسب شوبيفاي العلامات التي تبيع في أكثر من دولة خليجية. أما البناء المخصص فلا يستحق تكلفته إلا حين لا تستوعب المنصات طريقة بيعك. وبعد التحليل نقدم لك توصية مكتوبة مع أسبابها.",
        },
      },
      {
        q: { en: "I already have a store. Will you rebuild it or improve it?", ar: "لدي متجر قائم. هل تعيدون بناءه أم تحسّنونه؟" },
        a: {
          en: "We start by auditing what you have: speed, structure, tracking and the path to purchase. If the platform is sound, we usually improve the existing store, because a rebuild takes time and can disturb your search rankings. If the audit shows the platform itself is holding sales back, we explain why and propose a move, with redirects so your existing pages keep their search value.",
          ar: "نبدأ بتحليل ما لديك: السرعة والهيكل والتتبع وطريق الشراء. فإن كانت المنصة سليمة، نحسّن المتجر الحالي في الغالب، لأن إعادة البناء تأخذ وقتاً وقد تؤثر على ترتيبك في نتائج البحث. وإن أظهر التحليل أن المنصة نفسها تعيق المبيعات، نشرح السبب ونقترح الانتقال، مع تحويل الروابط القديمة حتى تحتفظ صفحاتك الحالية بقيمتها في البحث.",
        },
      },
      {
        q: { en: "Do you only build the site, or do you also market it?", ar: "هل تبنون الموقع فقط أم تسوّقون له أيضاً؟" },
        a: {
          en: "We can do either, but the site is built with marketing in mind in both cases. Tracking, pixels and a clean page structure are in place at launch, so whether you run ads with us or with another team, the data is ready. The same applies to SEO and conversion optimization: the site is already set up to measure them, so that work can start without rebuilding anything.",
          ar: "يمكننا القيام بالأمرين، لكن الموقع يُبنى مع مراعاة التسويق في الحالتين. فالتتبع والبكسلات وهيكل الصفحات الواضح جاهزة عند الإطلاق، لذلك تكون البيانات حاضرة سواء أدرت إعلاناتك معنا أو مع فريق آخر. والأمر نفسه ينطبق على تحسين محركات البحث وتحسين معدل التحويل: الموقع مهيأ لقياسهما، فيبدأ العمل عليهما دون إعادة بناء أي شيء.",
        },
      },
      {
        q: { en: "How do you handle Arabic and English on the same site?", ar: "كيف تتعاملون مع العربية والإنجليزية في الموقع نفسه؟" },
        a: {
          en: "Each language gets its own pages and URLs, with the Arabic layout done properly from right to left: mirrored navigation, correct number and date formats, and forms that work in both directions. Content is adapted for each audience instead of being machine-translated. Search engines are told which page is the Arabic or English version, so each one can rank for searches in its own language.",
          ar: "لكل لغة صفحاتها وروابطها الخاصة، مع تخطيط عربي صحيح من اليمين إلى اليسار: قوائم معكوسة، وصيغ أرقام وتواريخ صحيحة، ونماذج تعمل في الاتجاهين. ويُكيَّف المحتوى لكل جمهور بدلاً من الترجمة الآلية. ونوضح لمحركات البحث أي صفحة هي النسخة العربية وأيها النسخة الإنجليزية، لتظهر كل واحدة منهما في عمليات البحث التي تتم بلغتها.",
        },
      },
      {
        q: { en: "What happens after launch?", ar: "ماذا يحدث بعد الإطلاق؟" },
        a: {
          en: "Launch is the point where real data starts. We check that every tracked event fires correctly with live traffic, then review where visitors drop off and which pages bring orders or leads. Any follow-up work, such as fixes, new pages, campaigns or conversion tests, is agreed in a written plan, so you know what is included before it starts.",
          ar: "الإطلاق هو اللحظة التي تبدأ فيها البيانات الحقيقية. نتأكد أن كل حدث متتبَّع يعمل بشكل صحيح مع الزيارات الفعلية، ثم نراجع أين يتوقف الزوار وأي الصفحات تجلب الطلبات أو الاستفسارات. وأي عمل لاحق، مثل الإصلاحات أو الصفحات الجديدة أو الحملات أو اختبارات التحويل، يُتفق عليه في خطة مكتوبة، لتعرف ما يشمله قبل أن يبدأ.",
        },
      },
    ],
  },

  "mobile-apps": {
    deliver: [
      {
        t: { en: "Adjust setup: events and revenue", ar: "إعداد Adjust: الأحداث والإيرادات" },
        d: {
          en: "We write the event plan for your app, such as sign-up, first purchase and repeat purchase, and how revenue is sent to Adjust. Your developers add it to the app, and we check the data before any campaign relies on it.",
          ar: "نكتب خطة الأحداث لتطبيقك، مثل التسجيل وأول عملية شراء والشراء المتكرر، وطريقة إرسال الإيرادات إلى Adjust. يضيفها مطوروك إلى التطبيق، ونتحقق نحن من البيانات قبل أن تعتمد عليها أي حملة إعلانية.",
        },
      },
      {
        t: { en: "Partner links and platform connections", ar: "روابط الشركاء والربط بالمنصات" },
        d: {
          en: "A tracking link for each campaign and partner, and Adjust connected to Google, Meta, TikTok and Snapchat. The platforms then receive the in-app events they need to optimize for buyers instead of installs.",
          ar: "رابط تتبع لكل حملة وكل شريك، وربط Adjust بقوقل وميتا وتيك توك وسناب شات. فتستقبل المنصات أحداث التطبيق التي تحتاجها لتستهدف المشترين بدلاً من مجرد التثبيتات.",
        },
      },
      {
        t: { en: "App campaigns on Google, Meta, TikTok and Snapchat", ar: "حملات تطبيقات على قوقل وميتا وتيك توك وسناب شات" },
        d: {
          en: "Install and re-engagement campaigns built around the events that matter for your app. Each campaign is judged on purchases and revenue, the same way campaigns were judged at Tania Water.",
          ar: "حملات تثبيت وإعادة تفاعل مبنية حول الأحداث المهمة لتطبيقك. وتُقيَّم كل حملة بالمشتريات والإيرادات، بالطريقة نفسها التي قُيّمت بها الحملات لدى مياه تانيا.",
        },
      },
      {
        t: { en: "Deep links from ads and web to the app", ar: "روابط عميقة من الإعلانات والموقع إلى التطبيق" },
        d: {
          en: "Links from ads, your website and messages that open the right screen in the app, or the store page if the app is not installed yet. Users reach the product or offer they clicked on, not the home screen.",
          ar: "روابط من الإعلانات وموقعك والرسائل تفتح الشاشة المناسبة داخل التطبيق، أو صفحة المتجر إن لم يكن التطبيق مثبتاً بعد. فيصل المستخدم إلى المنتج أو العرض الذي نقر عليه، لا إلى الشاشة الرئيسية.",
        },
      },
      {
        t: { en: "Web and app measured together", ar: "قياس الموقع والتطبيق معاً" },
        d: {
          en: "For businesses with both a website and an app, we connect the two in measurement. A user who discovers you on the web and buys in the app keeps the source that brought them, instead of being lost between two reports.",
          ar: "للأنشطة التي تملك موقعاً وتطبيقاً معاً، نربط الاثنين في القياس. فالمستخدم الذي يكتشفك عبر الموقع ويشتري من التطبيق يبقى منسوباً إلى المصدر الذي جاء به، بدلاً من أن يضيع بين تقريرين.",
        },
      },
      {
        t: { en: "Cohort reports: retention and revenue per channel", ar: "تقارير الشرائح: الاحتفاظ والإيرادات لكل قناة" },
        d: {
          en: "Reports that follow each group of users from the week they installed: how many come back, how many buy and what they spend, split by channel and campaign. This shows which sources bring users who stay and pay.",
          ar: "تقارير تتابع كل مجموعة من المستخدمين منذ أسبوع تثبيتهم: كم منهم يعود، وكم يشتري، وكم ينفق، موزعة حسب القناة والحملة. فتتضح المصادر التي تجلب مستخدمين يبقون ويدفعون.",
        },
      },
      {
        t: { en: "App store page improvements", ar: "تحسين صفحات المتاجر" },
        d: {
          en: "Changes to your App Store and Google Play pages: title, description, screenshots and Arabic and English text. The aim is that more of the people who reach your page from an ad go on to install.",
          ar: "تحسينات على صفحتك في App Store وGoogle Play: العنوان والوصف ولقطات الشاشة والنصوص العربية والإنجليزية. والهدف أن يثبّت التطبيق عدد أكبر ممن يصلون إلى صفحتك من الإعلان.",
        },
      },
    ],
    sections: [
      {
        h: { en: "Platforms and sectors", ar: "المنصات والقطاعات" },
        p: [
          {
            en: "Measurement runs on Adjust, where we are a certified partner, for both the App Store and Google Play versions of your app. Campaigns run on Google, whose app campaigns reach users across Search, YouTube and Google Play, and on Meta, TikTok and Snapchat. On iOS, Apple's privacy rules limit what the platforms can see about each user, so we read Adjust and each platform's own iOS reporting side by side to keep results as clear as the data allows.",
            ar: "يعمل القياس عبر Adjust، ونحن شريك معتمد لديها، لنسختي تطبيقك على App Store وGoogle Play. وتعمل الحملات على قوقل، التي تصل حملات التطبيقات فيها إلى المستخدمين عبر البحث ويوتيوب وGoogle Play، وعلى ميتا وتيك توك وسناب شات. وعلى نظام iOS تحدّ قواعد الخصوصية لدى Apple مما تراه المنصات عن كل مستخدم، لذلك نقرأ بيانات Adjust وتقارير iOS الخاصة بكل منصة جنباً إلى جنب، لتبقى النتائج واضحة بقدر ما تسمح به البيانات.",
          },
          {
            en: "What we optimize for depends on the app. For shopping and delivery apps, the key events are the first purchase and how often users reorder. For service and booking apps, it is a completed booking. For education apps, it is a registration or a paid subscription. Online stores that also have an app usually need web and app measured together, so campaigns can send each user to wherever they are most likely to buy.",
            ar: "يختلف ما نحسّن الحملات من أجله باختلاف التطبيق. ففي تطبيقات التسوق والتوصيل، الأحداث الأهم هي أول عملية شراء وعدد مرات إعادة الطلب. وفي تطبيقات الخدمات والحجز هو الحجز المكتمل. وفي تطبيقات التعليم هو التسجيل أو الاشتراك المدفوع. أما المتاجر الإلكترونية التي تملك تطبيقاً أيضاً، فتحتاج عادةً إلى قياس الموقع والتطبيق معاً، لتوجّه الحملات كل مستخدم إلى المكان الذي يُرجَّح أن يشتري منه.",
          },
        ],
      },
      {
        h: { en: "Common mistakes we fix", ar: "أخطاء شائعة نعالجها" },
        p: [
          {
            en: "Most app accounts we audit have the same few problems. None of them is hard to fix, but each one makes the platforms optimize for the wrong users and makes the reports hard to trust. Fixing them usually comes before any change to budgets or creative, because better campaigns cannot fix data that is wrong at the source.",
            ar: "أغلب حسابات التطبيقات التي نحللها تتكرر فيها المشكلات القليلة نفسها. لا يصعب إصلاح أي منها، لكن كل واحدة منها تدفع المنصات إلى استهداف المستخدمين الخطأ، وتجعل التقارير غير جديرة بالثقة. لذلك يأتي إصلاحها عادةً قبل أي تغيير في الميزانيات أو التصاميم الإعلانية، لأن تحسين الحملات لا يعالج بيانات خاطئة من مصدرها الأصلي.",
          },
        ],
        list: [
          { en: "Campaigns judged on installs while buyers come from elsewhere", ar: "حملات تُقيَّم بالتثبيتات بينما يأتي المشترون من مصادر أخرى" },
          { en: "Purchase events firing twice, or revenue sent without its currency", ar: "أحداث شراء تُسجَّل مرتين، أو إيرادات تُرسل دون عملتها" },
          { en: "Each platform claiming the same user as its own", ar: "كل منصة تنسب المستخدم نفسه لنفسها" },
          { en: "Ads sending existing users to the store page instead of into the app", ar: "إعلانات توجّه المستخدمين الحاليين إلى صفحة المتجر بدلاً من داخل التطبيق" },
        ],
      },
    ],
    faq: [
      {
        q: { en: "Why do we need Adjust if the ad platforms already report installs?", ar: "لماذا نحتاج Adjust إن كانت المنصات الإعلانية تعرض التثبيتات أصلاً؟" },
        a: {
          en: "Each platform counts the installs it believes it caused, and the totals often add up to more users than you actually gained. Adjust sits in the middle and gives each install one source, using the same rules for every platform. It also records what users do after installing, so you can compare channels on purchases and revenue, not on the numbers each platform reports about itself.",
          ar: "كل منصة تحسب التثبيتات التي تعتقد أنها السبب فيها، وكثيراً ما يتجاوز المجموع عدد المستخدمين الذين حصلت عليهم فعلاً. يقف Adjust في المنتصف وينسب كل تثبيت إلى مصدر واحد، بالقواعد نفسها لكل المنصات. كما يسجل ما يفعله المستخدم بعد التثبيت، فتقارن القنوات بالمشتريات والإيرادات، لا بالأرقام التي تعلنها كل منصة عن نفسها.",
        },
      },
      {
        q: { en: "Do we need to change the app's code?", ar: "هل نحتاج إلى تعديل برمجة التطبيق؟" },
        a: {
          en: "Some changes are needed, because the Adjust SDK and the in-app events live inside the app. Your developers make those changes. We give them a written event plan that says what to record, when, and with which values, then test the data in Adjust before campaigns use it. If Adjust is already installed, we start by checking what it records and fix only the gaps.",
          ar: "نعم، تلزم بعض التعديلات، لأن حزمة Adjust البرمجية وأحداث التطبيق موجودة داخل التطبيق نفسه. يتولى مطوروك هذه التعديلات، ونقدم لهم خطة أحداث مكتوبة توضح ما يُسجَّل ومتى وبأي قيم، ثم نختبر البيانات في Adjust قبل أن تعتمد عليها الحملات. وإن كان Adjust مثبتاً مسبقاً، نبدأ بفحص ما يسجله ونعالج النواقص فقط.",
        },
      },
      {
        q: { en: "How do you measure results on iOS with Apple's privacy rules?", ar: "كيف تقيسون النتائج على iOS مع قواعد الخصوصية لدى Apple؟" },
        a: {
          en: "Apple limits user-level tracking for people who don't give permission, so iOS data is less detailed than Android data. We set up Adjust and each platform's iOS reporting so the most important events are still counted, and we compare the totals with the revenue recorded in your own system. Decisions on iOS are made on those combined numbers, not on any single report.",
          ar: "تحدّ Apple من تتبع المستخدم بشكل فردي لمن لا يمنح الإذن، لذلك تكون بيانات iOS أقل تفصيلاً من بيانات Android. نُعد Adjust وتقارير iOS في كل منصة بحيث تُحتسب أهم الأحداث رغم ذلك، ونقارن المجاميع بالإيرادات المسجلة في نظامك. وتُبنى قرارات iOS على هذه الأرقام مجتمعة، لا على تقرير واحد بمفرده.",
        },
      },
      {
        q: { en: "Should our campaigns aim for installs or purchases?", ar: "هل تستهدف حملاتنا التثبيتات أم المشتريات؟" },
        a: {
          en: "Purchases, or the event closest to revenue that happens often enough for the platforms to learn from. Installs are cheap to buy and easy to report, but many of those users never open the app twice. When purchases are too few at first, we start with an earlier event, such as a completed sign-up, and move to purchases once there is enough volume.",
          ar: "المشتريات، أو أقرب حدث إلى الإيراد يتكرر بما يكفي لكي تتعلم منه خوارزميات المنصات. فالتثبيتات رخيصة وسهلة العرض في التقارير، لكن كثيراً من أصحابها لا يفتحون التطبيق مرة ثانية أبداً. وحين تكون المشتريات قليلة في البداية، نبدأ بحدث أسبق مثل إكمال التسجيل، ثم ننتقل إلى المشتريات عندما يصبح عددها كافياً.",
        },
      },
      {
        q: { en: "Can you help before our app launches?", ar: "هل يمكنكم المساعدة قبل إطلاق تطبيقنا؟" },
        a: {
          en: "Yes, and it is the easiest time to get measurement right. Before launch we agree the event plan with your developers, prepare the Adjust setup and partner links, and review the App Store and Google Play pages. The first campaigns then start with clean data, instead of fixing tracking while budget is already being spent.",
          ar: "نعم، بل هو أسهل وقت لضبط القياس بشكل صحيح. فقبل الإطلاق نتفق مع مطوريك على خطة الأحداث التي ستُسجَّل، ونجهز إعداد Adjust وروابط الشركاء، ونراجع صفحتي التطبيق في App Store وGoogle Play. وبذلك تبدأ أولى الحملات ببيانات سليمة، بدلاً من إصلاح التتبع في الوقت الذي تُصرف فيه الميزانية على الإعلانات بالفعل.",
        },
      },
    ],
  },

  "landing-pages": {
    deliver: [
      {
        t: { en: "Copy and structure matched to each campaign", ar: "نص وهيكل مطابق لكل حملة" },
        d: {
          en: "The headline, offer and images repeat what the ad promised, so visitors know at once they are in the right place. Each page carries one offer and one main action.",
          ar: "يكرر العنوان والعرض والصور ما وعد به الإعلان، فيعرف الزائر فوراً أنه في المكان الصحيح. وتحمل كل صفحة عرضاً واحداً وإجراءً رئيسياً واحداً.",
        },
      },
      {
        t: { en: "Arabic and English, built mobile-first", ar: "بالعربية والإنجليزية، مصممة للجوال أولاً" },
        d: {
          en: "Pages are designed for phones first, where most ad clicks happen, then adapted for larger screens. Arabic and English versions are built separately, with a proper right-to-left layout.",
          ar: "تُصمم الصفحات للجوال أولاً، حيث تحدث أغلب النقرات على الإعلانات، ثم تُكيَّف للشاشات الأكبر. وتُبنى النسختان العربية والإنجليزية كلٌّ على حدة، مع تخطيط صحيح من اليمين إلى اليسار.",
        },
      },
      {
        t: { en: "Short forms, WhatsApp and call buttons", ar: "نماذج قصيرة وأزرار واتساب واتصال" },
        d: {
          en: "Forms ask only for what your team needs to follow up, often a name and a phone number. WhatsApp and call buttons stay within reach for visitors who prefer to talk.",
          ar: "لا تطلب النماذج إلا ما يحتاجه فريقك للمتابعة، وغالباً يكفي الاسم ورقم الجوال. وتبقى أزرار واتساب والاتصال في متناول الزائر الذي يفضّل التواصل المباشر.",
        },
      },
      {
        t: { en: "Fast loading on mobile networks", ar: "تحميل سريع على شبكات الجوال" },
        d: {
          en: "Light pages with compressed images and few scripts, checked on phones before launch. A slow page loses visitors you have already paid to bring.",
          ar: "صفحات خفيفة بصور مضغوطة وبرمجيات قليلة، تُفحص على الجوال قبل الإطلاق. فالصفحة البطيئة تخسر زواراً دفعت بالفعل ثمن وصولهم.",
        },
      },
      {
        t: { en: "Lead tracking to the ad platforms and your CRM", ar: "تتبع الطلبات إلى المنصات الإعلانية ونظام إدارة العملاء" },
        d: {
          en: "Every form, call and WhatsApp click is recorded in GA4 and sent as a conversion to Google, Meta, TikTok and Snapchat. Leads can also go straight to your CRM, so your team follows up while the visitor is still interested.",
          ar: "يُسجَّل كل نموذج واتصال ونقرة واتساب في GA4 ويُرسل كتحويل إلى قوقل وميتا وتيك توك وسناب شات. ويمكن أن تصل الطلبات مباشرة إلى نظام إدارة العملاء لديك، ليتابعها فريقك والزائر ما زال مهتماً.",
        },
      },
      {
        t: { en: "Variants for A/B testing", ar: "نسخ متعددة لاختبارات A/B" },
        d: {
          en: "Two or more versions of a headline, offer or form, with traffic split between them and a success measure agreed in advance. The version that brings more qualified leads stays.",
          ar: "نسختان أو أكثر من العنوان أو العرض أو النموذج، تُوزَّع الزيارات بينها بمعيار نجاح متفق عليه مسبقاً. وتبقى النسخة التي تجلب طلبات أكثر جدية.",
        },
      },
      {
        t: { en: "Leads followed to the final result", ar: "متابعة الطلب حتى النتيجة النهائية" },
        d: {
          en: "Where your team records what happens to each lead, we link that outcome back to the ad, as we did from ad to enrollment at Ghiras Al-Akhlaq. Campaigns are then judged on customers, not on form fills.",
          ar: "حين يسجل فريقك ما يحدث لكل طلب، نربط هذه النتيجة بالإعلان الذي جاء منه، كما فعلنا من الإعلان حتى التسجيل لدى غراس الأخلاق. فتُقيَّم الحملات بالعملاء الفعليين، لا بعدد النماذج المعبأة.",
        },
      },
    ],
    sections: [
      {
        h: { en: "Platforms and sectors", ar: "المنصات والقطاعات" },
        p: [
          {
            en: "A landing page can sit inside your existing site or store, including Salla, Zid and Shopify, or stand alone on a subdomain when a campaign needs full control over speed and layout. Either way, it connects to Google Ads, Meta, TikTok and Snapchat through GA4, Google Tag Manager and each platform's conversion tag, with call and WhatsApp tracking on top. The choice depends on who needs to edit the page and how many campaigns will use it.",
            ar: "يمكن أن تكون صفحة الهبوط داخل موقعك أو متجرك الحالي، بما في ذلك سلة وزد وشوبيفاي، أو صفحة مستقلة على نطاق فرعي حين تحتاج الحملة إلى تحكم كامل في السرعة والتصميم. وفي الحالتين ترتبط بإعلانات قوقل وميتا وتيك توك وسناب شات عبر GA4 وGoogle Tag Manager ووسم التحويل الخاص بكل منصة، إضافة إلى تتبع الاتصالات وواتساب. ويعتمد الاختيار على من يحتاج إلى تعديل الصفحة وعدد الحملات التي ستستخدمها.",
          },
          {
            en: "The page changes with the sector. For schools and institutes, it is built for one intake, with programs, admission steps and an enrollment form aimed at parents near the school. That is the approach behind Ghiras Al-Akhlaq: 5.2× first-year revenue vs. ad spend, measured from the ad to actual enrollment. For service businesses and clinics, the goal is a booking or a call. For online stores, it is a page for one product or seasonal offer that leads straight to the cart. For apps, it sends visitors to the right store.",
            ar: "وتختلف الصفحة باختلاف القطاع. فللمدارس والمعاهد تُبنى لفترة قبول واحدة، بالبرامج وخطوات القبول ونموذج تسجيل موجّه لأولياء الأمور القريبين من المدرسة. وهذا هو النهج الذي حقق لغراس الأخلاق إيرادات سنة أولى بلغت ×5.2 مقابل الإنفاق الإعلاني، مقاسة من الإعلان حتى التسجيل الفعلي. ولشركات الخدمات والعيادات يكون الهدف حجزاً أو اتصالاً. وللمتاجر الإلكترونية صفحة لمنتج واحد أو عرض موسمي تقود مباشرة إلى السلة. وللتطبيقات توجّه الزائر إلى المتجر المناسب.",
          },
        ],
      },
      {
        h: { en: "Common mistakes we fix", ar: "أخطاء شائعة نعالجها" },
        p: [
          {
            en: "Most campaigns that send traffic to a weak page are paying for clicks that had little chance to convert. The fixes are rarely about design taste. They are about removing distractions, matching the message to the ad, cutting the form down to what is needed and making sure every lead is recorded. Each of these problems costs money every day it stays in place. These are the problems we see most often when we audit existing pages.",
            ar: "أغلب الحملات التي توجّه الزيارات إلى صفحة ضعيفة تدفع ثمن نقرات فرصتها في التحويل قليلة. ونادراً ما يكون الإصلاح مسألة ذوق في التصميم، بل يتعلق بإزالة ما يشتت الانتباه، ومطابقة الرسالة للإعلان، واختصار النموذج إلى ما يلزم فقط، والتأكد من تسجيل كل طلب. وكل مشكلة من هذه المشكلات تكلّفك مالاً في كل يوم تبقى فيه دون إصلاح. وهذه أكثر المشكلات التي نراها عند تحليل الصفحات القائمة.",
          },
        ],
        list: [
          { en: "One page used for every campaign, so no message can be compared", ar: "صفحة واحدة لكل الحملات، فلا يمكن مقارنة أي رسالة" },
          { en: "Menus and links that lead visitors away from the offer", ar: "قوائم وروابط تأخذ الزائر بعيداً عن العرض" },
          { en: "Forms asking for details the sales team never uses", ar: "نماذج تطلب بيانات لا يستخدمها فريق المبيعات أبداً" },
          { en: "Calls and WhatsApp messages that are not tracked at all", ar: "اتصالات ورسائل واتساب لا تُتتبع إطلاقاً" },
        ],
      },
    ],
    faq: [
      {
        q: { en: "Why not send ads to my main website?", ar: "لماذا لا أوجّه الإعلانات إلى موقعي الرئيسي؟" },
        a: {
          en: "Your main website has to serve everyone: new visitors, existing customers, job seekers and partners. A visitor who clicked on one offer has to search for it among all of that. A landing page shows only that offer and one action, matches the ad's wording and loads fast. It also gives each campaign its own measurement, so you can see which message actually brings leads.",
          ar: "موقعك الرئيسي يخدم الجميع: الزوار الجدد والعملاء الحاليين والباحثين عن عمل والشركاء. والزائر الذي نقر على عرض واحد يضطر للبحث عنه بين كل ذلك. أما صفحة الهبوط فتعرض هذا العرض وإجراءً واحداً فقط، وتطابق صياغة الإعلان وتُحمَّل بسرعة. كما تمنح كل حملة قياسها الخاص، فترى أي رسالة تجلب الطلبات فعلاً.",
        },
      },
      {
        q: { en: "How many landing pages do I need?", ar: "كم صفحة هبوط أحتاج؟" },
        a: {
          en: "One for each distinct offer or audience, not one for each ad. A school with one intake may need a single enrollment page in Arabic and English. A clinic with several services usually needs a page per main service, because people searching for each one want different answers. We propose the number in the plan, based on your campaigns and what each page needs to prove.",
          ar: "صفحة لكل عرض أو جمهور مختلف، لا لكل إعلان. فالمدرسة التي لديها فترة قبول واحدة قد تكفيها صفحة تسجيل واحدة بالعربية والإنجليزية. أما العيادة التي تقدم خدمات متعددة فتحتاج عادةً إلى صفحة لكل خدمة رئيسية، لأن الباحث عن كل خدمة يريد إجابات مختلفة. ونقترح العدد في الخطة، بناءً على حملاتك وما يجب أن تثبته كل صفحة.",
        },
      },
      {
        q: { en: "Do you write the page copy, or do we?", ar: "هل تكتبون نصوص الصفحة أم نكتبها نحن؟" },
        a: {
          en: "We write it, in Arabic and English, based on your offer and on what the ad says. You provide the facts: what is included, who it is for, prices or admission terms, and the questions customers usually ask. You review and approve the text before launch. Nothing goes live with a claim you have not confirmed, because a page that overpromises brings leads your team cannot close.",
          ar: "نكتبها نحن بالعربية والإنجليزية، بناءً على عرضك وما يقوله الإعلان. وتزودنا أنت بالمعلومات: ما الذي يشمله العرض، ولمن هو، والأسعار أو شروط القبول، والأسئلة التي يطرحها العملاء عادةً. ثم تراجع النص وتعتمده قبل الإطلاق. ولا يُنشر أي ادعاء لم تؤكده، لأن الصفحة التي تبالغ في وعودها تجلب طلبات لا يستطيع فريقك إتمامها.",
        },
      },
      {
        q: { en: "Can leads go straight to my sales team or CRM?", ar: "هل يمكن أن تصل الطلبات مباشرة إلى فريق المبيعات أو نظام إدارة العملاء؟" },
        a: {
          en: "Yes. Form leads can be sent to your CRM or to the inbox your team already uses, with the campaign source attached. Calls and WhatsApp clicks are recorded as conversions too. The faster a lead is contacted, the better the chance it turns into a customer, so we agree with you where leads should go and who receives them before the page goes live.",
          ar: "نعم. يمكن إرسال طلبات النماذج إلى نظام إدارة العملاء لديك أو إلى البريد الذي يستخدمه فريقك، مع مصدر الحملة مرفقاً بكل طلب. كما تُسجَّل الاتصالات ونقرات واتساب كتحويلات أيضاً. وكلما كان التواصل مع الطلب أسرع زادت فرصة تحوله إلى عميل، لذلك نتفق معك قبل الإطلاق على وجهة الطلبات ومن يستقبلها.",
        },
      },
      {
        q: { en: "How do you know which version of a page works better?", ar: "كيف تعرفون أي نسخة من الصفحة تعمل بشكل أفضل؟" },
        a: {
          en: "We run an A/B test: traffic from the same campaign is split between two versions, and only one thing changes, such as the headline, the offer or the form. The success measure is agreed before the test starts, ideally qualified leads rather than raw form fills. The test runs until there is enough data to decide, and the winning version becomes the new starting point.",
          ar: "نجري اختبار A/B: تُقسَّم الزيارات القادمة من الحملة نفسها بين نسختين، ولا يتغير إلا عنصر واحد، مثل العنوان أو العرض أو النموذج. ويُتفق على معيار النجاح قبل بدء الاختبار، ويُفضَّل أن يكون الطلبات الجادة لا مجرد عدد النماذج المعبأة. ويستمر الاختبار حتى تتوفر بيانات كافية للحكم، ثم تصبح النسخة الفائزة نقطة البداية الجديدة.",
        },
      },
    ],
  },

  retargeting: {
    deliver: [
      {
        t: { en: "Audiences by step: viewers, cart, checkout, past buyers", ar: "شرائح حسب المرحلة: المشاهدون، السلة، الدفع، المشترون السابقون" },
        d: {
          en: "Separate audiences for people who viewed a product or service, added to cart, started checkout or a form, and those who already bought. Each step shows a different level of intent and gets its own budget and message.",
          ar: "شرائح منفصلة لمن شاهد منتجاً أو خدمة، ومن أضاف إلى السلة، ومن بدأ الدفع أو النموذج، ومن اشترى بالفعل. فكل مرحلة تعكس مستوى مختلفاً من الاهتمام، ولها ميزانيتها ورسالتها الخاصة.",
        },
      },
      {
        t: { en: "Messages and offers for each audience", ar: "رسائل وعروض لكل شريحة" },
        d: {
          en: "A reminder of the product someone viewed, an answer to the usual doubt at checkout, a new product for past buyers. Discounts are used where they pay off, not handed to everyone who visited.",
          ar: "تذكير بالمنتج الذي شاهده الزائر، وإجابة عن التردد المعتاد عند الدفع، ومنتج جديد للمشترين السابقين. وتُستخدم الخصومات حيث تحقق عائداً، لا تُمنح لكل من زار الموقع.",
        },
      },
      {
        t: { en: "Product ads from your catalog", ar: "إعلانات منتجات من كتالوجك" },
        d: {
          en: "For online stores, ads that show the exact products a visitor viewed, fed from your product catalog. Prices and availability in the ads follow the store, so people are not shown items that are out of stock.",
          ar: "للمتاجر الإلكترونية، إعلانات تعرض المنتجات نفسها التي شاهدها الزائر، مأخوذة من كتالوج منتجاتك. وتتبع الأسعار والتوفر في الإعلانات بيانات المتجر، فلا تُعرض على الناس منتجات نفدت.",
        },
      },
      {
        t: { en: "Exclusions and frequency caps", ar: "الاستبعاد وحدود تكرار الظهور" },
        d: {
          en: "Recent buyers are excluded from ads for what they just bought, and frequency caps limit how often one person sees your ads. Your audience doesn't tire of you, and budget isn't spent on people who have already converted.",
          ar: "يُستبعد من اشترى حديثاً من إعلانات المنتج الذي اشتراه، وتحدّ قيود التكرار من عدد مرات ظهور إعلاناتك للشخص نفسه. فلا يملّ جمهورك منك، ولا تُصرف الميزانية على من أتم التحويل بالفعل.",
        },
      },
      {
        t: { en: "Re-engagement for app users", ar: "إعادة تفاعل مستخدمي التطبيق" },
        d: {
          en: "For apps, campaigns that bring inactive users back with deep links to the right screen, measured through Adjust. Returning users are counted separately from new installs, so each type of campaign is judged on its own results.",
          ar: "للتطبيقات، حملات تعيد المستخدمين غير النشطين بروابط عميقة إلى الشاشة المناسبة، مع القياس عبر Adjust. ويُحتسب المستخدمون العائدون بشكل منفصل عن التثبيتات الجديدة، فيُقيَّم كل نوع من الحملات بنتائجه.",
        },
      },
      {
        t: { en: "Regular reports: spend, revenue and return per audience", ar: "تقارير دورية: الإنفاق والإيرادات والعائد لكل شريحة" },
        d: {
          en: "One report with spend, revenue and return for each audience and platform. You see which step of the funnel pays back and where money is lost, without opening four ad accounts.",
          ar: "تقرير واحد يعرض الإنفاق والإيرادات والعائد لكل شريحة ولكل منصة. فترى أي مرحلة من مسار العميل تحقق عائداً وأين تضيع الأموال، دون الحاجة إلى فتح أربعة حسابات إعلانية.",
        },
      },
      {
        t: { en: "Clear recommendations for the next period", ar: "توصيات واضحة للفترة القادمة" },
        d: {
          en: "Each report ends with what to do next: which audiences to scale, which messages to change and what to stop. The recommendations are written in plain language, so decisions don't wait for a meeting.",
          ar: "ينتهي كل تقرير بالخطوة التالية: أي الشرائح نوسّعها، وأي الرسائل نغيّرها، وما الذي نوقفه. وتُكتب التوصيات بلغة واضحة، فلا تنتظر القرارات اجتماعاً.",
        },
      },
    ],
    sections: [
      {
        h: { en: "Platforms and sectors", ar: "المنصات والقطاعات" },
        p: [
          {
            en: "Audiences are built from your own website and app data: GA4 and Google Ads, the Meta, TikTok and Snapchat pixels, and Adjust for apps. Customer lists, such as past buyers or registered users, can be uploaded to the platforms in encrypted form where their rules allow it. Google reaches people across Search, YouTube and partner sites, while Meta, TikTok and Snapchat reach them in the feeds they open every day. We use the platforms where your audience actually spends time.",
            ar: "تُبنى الشرائح من بيانات موقعك وتطبيقك: GA4 وإعلانات قوقل، وبكسلات ميتا وتيك توك وسناب شات، وAdjust للتطبيقات. ويمكن رفع قوائم العملاء، مثل المشترين السابقين أو المستخدمين المسجلين، إلى المنصات بصيغة مشفرة حيث تسمح قواعدها بذلك. وتصل قوقل إلى الناس عبر البحث ويوتيوب والمواقع الشريكة، بينما تصل ميتا وتيك توك وسناب شات إليهم في المحتوى الذي يتصفحونه كل يوم. ونستخدم المنصات التي يقضي فيها جمهورك وقته فعلاً.",
          },
          {
            en: "Each sector needs a different setup. Online stores focus on cart and checkout abandoners and on past buyers for repeat orders. At Daleel Store, bringing back visitors who didn't complete their order was part of the work behind 8× growth in monthly orders, compared with the month our work started. Apps focus on inactive users. Service businesses and clinics retarget people who viewed a service or started a booking. Schools remind parents who visited the enrollment page but did not apply.",
            ar: "ولكل قطاع إعداد مختلف. فالمتاجر الإلكترونية تركز على من ترك السلة أو خطوة الدفع، وعلى المشترين السابقين لتكرار الطلب. ولدى دليل ستور، كانت استعادة الزوار الذين لم يكملوا طلباتهم جزءاً من العمل الذي حقق نمواً ×8 في الطلبات الشهرية مقارنة بالشهر الذي بدأنا فيه العمل. وتركز التطبيقات على المستخدمين غير النشطين. وتعيد شركات الخدمات والعيادات استهداف من شاهد خدمة أو بدأ حجزاً. أما المدارس فتذكّر أولياء الأمور الذين زاروا صفحة التسجيل ولم يقدموا الطلب.",
          },
        ],
      },
      {
        h: { en: "Common mistakes we fix", ar: "أخطاء شائعة نعالجها" },
        p: [
          {
            en: "Retargeting often looks like the best campaign in the account, because it reaches people who were already close to buying. That makes it easy to over-credit. We compare audiences against each other, look at new versus returning customers, and keep retargeting budget in proportion to the traffic that feeds it. These are the problems we find most often in existing accounts.",
            ar: "كثيراً ما تبدو إعادة الاستهداف أفضل حملة في الحساب، لأنها تصل إلى أشخاص كانوا قريبين من الشراء أصلاً، وهذا يجعل المبالغة في نسب الفضل إليها أمراً سهلاً. لذلك نقارن الشرائح ببعضها، وننظر إلى العملاء الجدد مقابل العائدين، ونبقي ميزانية إعادة الاستهداف متناسبة مع الزيارات التي تغذيها. وهذه أكثر المشكلات التي نجدها في الحسابات القائمة.",
          },
        ],
        list: [
          { en: "One audience of all visitors with one message", ar: "شريحة واحدة لكل الزوار برسالة واحدة" },
          { en: "Buyers still seeing ads for the product they bought", ar: "مشترون ما زالوا يشاهدون إعلانات المنتج الذي اشتروه" },
          { en: "No frequency cap, so the same people see the ad again and again", ar: "غياب حدود التكرار، فيرى الأشخاص أنفسهم الإعلان مرة بعد مرة" },
          { en: "Audience windows that don't match how long customers take to decide", ar: "مدد شرائح لا تتناسب مع الوقت الذي يحتاجه العميل ليقرر" },
        ],
      },
    ],
    faq: [
      {
        q: { en: "Doesn't retargeting annoy customers?", ar: "ألا تزعج إعادة الاستهداف العملاء؟" },
        a: {
          en: "It does when it is done badly: the same ad, shown too often, for too long, including to people who already bought. We set frequency caps, exclude recent buyers, and change the message as the person moves through the steps. Someone who viewed a product once sees a few reminders. Someone who left a full cart sees a more direct message for a shorter period.",
          ar: "نعم، حين تُنفَّذ بشكل سيئ: الإعلان نفسه يظهر كثيراً ولمدة طويلة، حتى لمن اشترى بالفعل. لذلك نضع حدوداً لتكرار الظهور، ونستبعد من اشترى حديثاً، ونغيّر الرسالة كلما تقدم الشخص في مراحل الشراء. فمن شاهد منتجاً مرة واحدة يرى بضع رسائل تذكير، ومن ترك سلة ممتلئة يرى رسالة أكثر مباشرة لفترة أقصر.",
        },
      },
      {
        q: { en: "How long should someone stay in a retargeting audience?", ar: "كم يبقى الشخص في شريحة إعادة الاستهداف؟" },
        a: {
          en: "As long as your customers usually take to decide. A digital card or a low-priced product is often bought the same day or not at all, so short windows work best. A school enrollment or a higher-value service can take weeks of comparison, so the window is longer and the messages change over time. We set the first windows from your data and adjust them based on results.",
          ar: "بقدر الوقت الذي يحتاجه عملاؤك عادةً لاتخاذ القرار. فالبطاقة الرقمية أو المنتج منخفض السعر يُشترى غالباً في اليوم نفسه أو لا يُشترى، لذلك تناسبه المدد القصيرة. أما التسجيل في مدرسة أو خدمة أعلى قيمة فقد يستغرق أسابيع من المقارنة، فتكون المدة أطول وتتغير الرسائل مع الوقت. ونحدد المدد الأولى من بياناتك ثم نعدّلها حسب النتائج.",
        },
      },
      {
        q: { en: "What if my audience is too small to retarget?", ar: "ماذا لو كان جمهوري أصغر من أن يُعاد استهدافه؟" },
        a: {
          en: "Small audiences are common for new sites and niche services. We start with the steps that show the most intent, such as cart, checkout or a started form, and combine smaller steps where needed. We may also use a longer window or fewer platforms so each audience has enough people to deliver. As paid campaigns bring more traffic, the audiences grow and can be split again.",
          ar: "الجماهير الصغيرة شائعة في المواقع الجديدة والخدمات المتخصصة. نبدأ بالمراحل التي تعكس أعلى اهتمام، مثل السلة أو الدفع أو نموذج بدأ الزائر تعبئته، وندمج المراحل الصغيرة عند الحاجة. وقد نطيل مدة الشريحة أو نقلل عدد المنصات حتى يكون في كل شريحة عدد كافٍ من الأشخاص. ومع زيادة الزيارات من الحملات المدفوعة، تكبر الشرائح ويمكن تقسيمها من جديد.",
        },
      },
      {
        q: { en: "How do you know the sales wouldn't have happened anyway?", ar: "كيف تعرفون أن المبيعات لم تكن لتحدث دون إعادة الاستهداف؟" },
        a: {
          en: "Some of them would have, and an honest report says so. We look at how many retargeted buyers were already returning customers, compare results between audiences and time windows, and where budget allows, hold back part of an audience from seeing ads to compare the two groups. Budget then goes to the audiences where retargeting clearly adds sales, not to the ones that only collect credit.",
          ar: "بعضها كان سيحدث بالفعل، والتقرير الصادق يقول ذلك. لذلك ننظر إلى عدد المشترين من إعادة الاستهداف الذين كانوا عملاء عائدين أصلاً، ونقارن النتائج بين الشرائح والمدد الزمنية، وحين تسمح الميزانية نحجب الإعلانات عن جزء من الشريحة لنقارن بين المجموعتين. ثم تذهب الميزانية إلى الشرائح التي تضيف فيها إعادة الاستهداف مبيعات واضحة، لا إلى تلك التي تكتفي بنسب الفضل لنفسها.",
        },
      },
      {
        q: { en: "What does a report from you include?", ar: "ماذا يتضمن التقرير الذي تقدمونه؟" },
        a: {
          en: "Spend, revenue or leads, and return for each audience and platform, compared with the previous period. It shows which messages worked, where frequency is too high, and how retargeting sales compare with new-customer sales. It ends with clear recommendations: what to scale, what to change and what to stop. You also keep full access to your ad accounts, so you can check any number yourself.",
          ar: "الإنفاق والإيرادات أو الطلبات والعائد لكل شريحة ولكل منصة، مقارنة بالفترة السابقة. ويوضح الرسائل التي نجحت، والمواضع التي يرتفع فيها تكرار الظهور، وكيف تقارن مبيعات إعادة الاستهداف بمبيعات العملاء الجدد. وينتهي بتوصيات واضحة: ما نوسّعه وما نغيّره وما نوقفه. وتحتفظ بصلاحية كاملة على حساباتك الإعلانية، لتتحقق من أي رقم بنفسك.",
        },
      },
    ],
  },
};
