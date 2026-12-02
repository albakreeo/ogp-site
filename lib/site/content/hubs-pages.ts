// Extra depth for the services and industries hubs, the about page and the process page,
// as the Dec 2026 review asks: an opening that targets the broad term, two lines per grid item,
// and fuller About and Process pages, since both are read before a client commits.
import type { HubDepth, Section } from "../content-types";

export const SERVICES_HUB: HubDepth = {
  intro: [
    {
      h: { en: "Digital marketing services in Riyadh, built around measurement", ar: "خدمات التسويق الرقمي في الرياض مبنية على القياس" },
      p: [
        {
          en: "OGP provides digital marketing services in Riyadh and across Saudi Arabia for businesses that want to see what their marketing returns. The eight services below cover the full path a customer takes: the ad that reaches them, the site or app they land on, the tracking that records what they do, and the follow-up that brings them back if they leave. You do not need all eight. We usually recommend starting with tracking and paid ads, then adding other services once the data shows where growth is being lost.",
          ar: "تقدم OGP خدمات التسويق الرقمي في الرياض وفي أنحاء المملكة العربية السعودية للشركات التي تريد أن ترى بوضوح ما يعود به تسويقها من مبيعات وطلبات. تغطي الخدمات الثماني أدناه المسار الكامل الذي يمر به العميل: الإعلان الذي يصل إليه، والموقع أو التطبيق الذي يدخله، والتتبع الذي يسجل ما يفعله، والمتابعة التي تعيده إن غادر دون شراء. ولا تحتاجون إلى الخدمات الثماني كلها، فنحن ننصح عادةً بالبدء بالتتبع والإعلانات المدفوعة، ثم إضافة غيرهما عندما تكشف البيانات أين يضيع النمو. وتوضح السطور تحت كل خدمة متى يحتاج النشاط إليها، لتعرفوا من أين تبدؤون.",
        },
      ],
    },
  ],
  items: {
    "paid-ads": {
      en: "You need managed paid ads when you already spend on Google, Meta, TikTok or Snapchat but cannot say which campaign pays back, or when you want sales to grow faster than organic reach allows.",
      ar: "تحتاجون إلى إدارة الإعلانات المدفوعة عندما تنفقون فعلاً على قوقل أو ميتا أو تيك توك أو سناب شات دون أن تعرفوا أي حملة تعود بربح، أو عندما تريدون نمواً في المبيعات أسرع مما يتيحه الوصول المجاني وحده.",
    },
    "tracking-analytics": {
      en: "Start here if your ad platforms, store and analytics tool show different numbers, or if you are about to raise ad spend. Without reliable tracking, every other service is judged by guesswork.",
      ar: "ابدؤوا من هنا إذا كانت منصاتكم الإعلانية ومتجركم وأداة التحليلات تعرض أرقاماً مختلفة، أو إذا كنتم على وشك رفع الإنفاق الإعلاني. فبدون تتبع موثوق، يُحكم على كل خدمة أخرى بالتخمين.",
    },
    seo: {
      en: "SEO suits businesses whose customers already search for what they sell, in Arabic or English. It builds traffic you do not pay for click by click, and Google Maps brings in customers searching nearby.",
      ar: "يناسب تحسين محركات البحث الشركات التي يبحث عملاؤها أصلاً عما تبيعه، بالعربية أو الإنجليزية. فهو يبني زيارات لا تدفعون مقابل كل نقرة فيها، وتجلب خرائط قوقل العملاء الذين يبحثون بالقرب منكم.",
    },
    cro: {
      en: "CRO is for sites that already get steady traffic but turn too few visitors into buyers or leads. A higher conversion rate makes every riyal of ad spend bring back more, without buying more clicks.",
      ar: "تحسين معدل التحويل مناسب للمواقع التي تصلها زيارات منتظمة لكن نسبة قليلة من زوارها تشتري أو تسجل. ورفع معدل التحويل يجعل كل ريال من الإنفاق الإعلاني يعود بأكثر، دون شراء نقرات إضافية.",
    },
    "web-ecommerce": {
      en: "Choose this when your current site is slow on phones, hard to update, or was built without tracking. A new site or store gives your campaigns a page that can actually sell.",
      ar: "اختاروا هذه الخدمة إذا كان موقعكم الحالي بطيئاً على الجوال أو صعب التحديث أو بُني دون تتبع من البداية. فالموقع أو المتجر الجديد يمنح حملاتكم صفحة قادرة على البيع فعلاً، لا مجرد واجهة للعرض.",
    },
    "mobile-apps": {
      en: "For apps that pay for installs but cannot see which campaigns bring users who pay. With Adjust in place, each install and purchase is tied to its source before budgets grow.",
      ar: "للتطبيقات التي تدفع مقابل التثبيتات ولا ترى بوضوح أي الحملات تجلب مستخدمين يدفعون فعلاً. ومع إعداد Adjust بشكل صحيح، يُربط كل تثبيت وكل عملية شراء بمصدرها قبل زيادة الميزانيات.",
    },
    "landing-pages": {
      en: "Useful when you launch an offer, an enrollment season or a new product and ad traffic still goes to a general page. A dedicated page keeps the visitor on one message and one action.",
      ar: "مفيدة عند إطلاق عرض أو موسم تسجيل أو منتج جديد بينما ما زالت الزيارات الإعلانية تُوجَّه إلى صفحة عامة. فالصفحة المخصصة تُبقي الزائر أمام رسالة واحدة وإجراء واحد، وتسجل كل طلب يصل منها.",
    },
    retargeting: {
      en: "Worth adding once campaigns bring steady traffic, because most first visits end without a purchase. Retargeting reaches the people who showed interest, and the reports show what each audience returns.",
      ar: "تستحق الإضافة حين تجلب الحملات زيارات منتظمة، لأن معظم الزيارات الأولى تنتهي دون شراء. فإعادة الاستهداف تصل إلى من أبدوا اهتماماً بمنتج أو خدمة، والتقارير توضح ما يعود به كل جمهور من هؤلاء.",
    },
  },
};

export const INDUSTRIES_HUB: HubDepth = {
  intro: [
    {
      h: { en: "Performance marketing by industry in Saudi Arabia", ar: "التسويق بالأداء حسب القطاع في السعودية" },
      p: [
        {
          en: "Performance marketing means judging advertising by a result you can count, such as an order, a paying user, an enrollment or a booking, rather than by reach. In Saudi Arabia the channels are largely the same across industries: Google, Meta, TikTok and Snapchat, plus WhatsApp for conversations. What changes from one industry to another is the result being counted, the time a customer takes to decide, and where that decision is recorded: in the store, the app, the school's admissions office or the clinic's booking system.",
          ar: "التسويق بالأداء يعني أن يُقاس الإعلان بنتيجة يمكن عدّها، كطلب شراء أو مستخدم يدفع أو تسجيل أو حجز، لا بعدد من شاهده أو نقر عليه. وفي السعودية تتشابه القنوات إلى حد كبير بين القطاعات: قوقل وميتا وتيك توك وسناب شات، إضافة إلى واتساب للمحادثات مع العملاء. أما ما يختلف من قطاع لآخر فهو النتيجة التي تُعدّ، والوقت الذي يحتاجه العميل ليتخذ قراره، والمكان الذي يُسجَّل فيه هذا القرار: في المتجر، أو في التطبيق، أو في مكتب القبول بالمدرسة، أو في نظام الحجز بالعيادة.",
        },
        {
          en: "That is why we work by industry. The tracking, the landing pages and the way a budget is judged are set up around how your customers actually buy. A store can see a return within the same visit, while a school may wait for an intake season before an inquiry becomes an enrollment. Each industry page below explains what we measure, which services matter most, and, where we have one, a client result from that sector.",
          ar: "لهذا نعمل حسب القطاع. فالتتبع وصفحات الهبوط وطريقة الحكم على الميزانية تُبنى كلها حول الطريقة التي يشتري بها عملاؤكم فعلاً، لا حول قالب واحد يُطبَّق على الجميع. قد يرى المتجر العائد خلال الزيارة نفسها، بينما قد تنتظر المدرسة موسم القبول حتى يتحول الاستفسار إلى تسجيل. وتشرح صفحة كل قطاع أدناه ما نقيسه فيه، والخدمات الأهم له، ونتيجة حققناها لعميل في ذلك القطاع متى توفرت. ونبدأ مع كل عميل جديد بتحديد هذه النتيجة قبل أي إطلاق.",
        },
      ],
    },
    {
      h: { en: "What we measure in each industry", ar: "ما الذي نقيسه في كل قطاع" },
      p: [
        {
          en: "For an online store, the measure is a paid order, checked against the store's own records. For an app, it is a user who signs up and pays, measured through Adjust rather than counted by installs. For a school, it is an enrollment, which only the admissions office can confirm. For a clinic or service center, it is a call, a WhatsApp message or a booking that turns into a visit. Setting the right measure at the start decides what the ad platforms learn to look for.",
          ar: "في المتجر الإلكتروني، المقياس هو الطلب المدفوع، ونتحقق منه مقابل سجلات المتجر نفسه. وفي التطبيق، هو المستخدم الذي يسجل ويدفع، ويُقاس عبر Adjust لا بعدد التثبيتات. وفي المدرسة، هو التسجيل الفعلي، ولا يؤكده إلا مكتب القبول. وفي العيادة أو مركز الخدمة، هو الاتصال أو رسالة واتساب أو الحجز الذي يتحول إلى زيارة. وتحديد المقياس الصحيح من البداية هو ما يحدد ما تتعلم المنصات الإعلانية البحث عنه، فإن كان المقياس خاطئاً، تعلمت المنصات جلب نتائج لا تفيد نشاطكم. ولهذا نتفق معكم على هذا المقياس قبل إطلاق أي حملة.",
        },
      ],
    },
  ],
  items: {
    ecommerce: {
      en: "For Salla, Zid and custom-built stores. We match the purchases reported by ad platforms to the store's real orders, use that data to decide which products and channels get more budget, and bring back shoppers who left items in the cart.",
      ar: "لمتاجر سلة وزد والمتاجر المبنية خصيصاً. نطابق المشتريات التي تعرضها المنصات الإعلانية مع الطلبات الفعلية المسجلة في المتجر، ونستخدم هذه البيانات لتحديد المنتجات والقنوات التي تستحق ميزانية أكبر، ثم نعيد المتسوقين الذين تركوا منتجات في السلة دون إكمال الطلب. وهكذا يصبح العائد على الإنفاق رقماً يمكن الوثوق به.",
    },
    "mobile-apps": {
      en: "For apps that sell products or subscriptions inside the app. An install is only the first step, so we measure through Adjust all the way to sign-up and purchase, and judge each campaign by the users who go on to pay.",
      ar: "للتطبيقات التي تبيع منتجات أو اشتراكات داخل التطبيق. التثبيت مجرد خطوة أولى، ولا يعني أن المستخدم سيدفع، لذلك نقيس عبر Adjust حتى التسجيل والشراء داخل التطبيق، ونحكم على كل حملة بعدد المستخدمين الذين يدفعون فعلاً وبما يعودون به. وتُبنى قرارات الميزانية على هذه الأرقام وحدها.",
    },
    education: {
      en: "For private schools, institutes and education apps. An enrollment decision takes time and usually involves parents, so we follow each inquiry from the ad to the admissions office and judge campaigns by seats filled, not forms received.",
      ar: "للمدارس الأهلية والمعاهد والتطبيقات التعليمية. قرار التسجيل يأخذ وقتاً ويشارك فيه أولياء الأمور عادةً، لذلك نتابع كل استفسار من الإعلان مروراً بالتواصل حتى مكتب القبول، ونحكم على الحملات بالمقاعد المحجوزة فعلاً لا بعدد النماذج المستلمة. ويمكن أن نبني صفحة تسجيل مخصصة لكل موسم قبول بالعربية والإنجليزية.",
    },
    services: {
      en: "For service centers, clinics and other local businesses where the customer calls, sends a WhatsApp message or books a visit. We record each contact, tie it to the campaign that brought it, and strengthen your presence on Google Maps.",
      ar: "لمراكز الخدمة والعيادات وغيرها من الأعمال المحلية التي يتصل بها العميل أو يراسلها عبر واتساب أو يحجز فيها زيارة. نسجل كل اتصال ورسالة وحجز، ونربط كلاً منها بالحملة التي جاءت به، ونقوّي حضوركم في خرائط قوقل أمام من يبحثون بالقرب منكم، فتعرفون أي منصة تجلب عملاء يحجزون فعلاً.",
    },
  },
};

export const ABOUT_SECTIONS: Section[] = [
  {
    h: { en: "Why OGP is built around measurement", ar: "لماذا بُنيت OGP حول القياس" },
    p: [
      {
        en: "OGP was built on a plain observation: many businesses in the region spend real money on advertising with no reliable way to see what it returns. The platforms report clicks and views, the store or CRM reports sales, and the two numbers rarely match. We set up the agency to close that gap. Our experience is in tracking engineering and performance analytics, and every service we offer, from ads to websites, starts with knowing which riyal brought which sale.",
        ar: "قامت أونلاين جروث بارتنر على ملاحظة واضحة: كثير من الشركات في المنطقة تنفق مبالغ حقيقية على الإعلانات دون طريقة موثوقة لمعرفة ما تعود به. فالمنصات الإعلانية تعرض النقرات والمشاهدات، والمتجر أو نظام إدارة العملاء يعرض المبيعات، ونادراً ما يتطابق الرقمان. أسسنا الوكالة لسد هذه الفجوة بين ما يُنفق وما يُباع. خبرتنا في هندسة التتبع وتحليلات الأداء، وكل خدمة نقدمها، من الإعلانات المدفوعة إلى المواقع والتطبيقات، تبدأ من معرفة أي ريال جاء بأي عملية بيع. ومن هنا جاء اسمنا: شريك نمو، لا مجرد منفذ حملات.",
      },
    ],
  },
  {
    h: { en: "How we work with clients", ar: "كيف نعمل مع عملائنا" },
    p: [
      {
        en: "We work in the open. You see the same numbers we see, the changes we make and the reasons behind them. Your ad accounts, analytics properties, pixels and data are created in your name or stay in your name, and we work in them with access you grant and can remove at any time. If we stop working together, everything we built for you stays with you: the campaigns, the tracking setup and the full history of results.",
        ar: "نعمل بوضوح تام مع كل عميل. ترون الأرقام نفسها التي نراها، والتغييرات التي نجريها على الحملات وأسباب كل تغيير. تُنشأ حساباتكم الإعلانية وخصائص التحليلات والبكسلات والبيانات باسمكم أو تبقى باسمكم، ونعمل عليها بصلاحيات تمنحونها لنا ويمكنكم سحبها في أي وقت. وإذا انتهى تعاوننا، يبقى كل ما بنيناه لكم عندكم: الحملات وإعداد التتبع وسجل النتائج كاملاً، فلا تبدؤون من الصفر مع أي جهة بعدنا. ونجيب عن أي سؤال حول الإنفاق أو النتائج بالأرقام لا بالانطباعات.",
      },
      {
        en: "We also keep to one order of work: tracking is checked before budget is spent, so the first riyal of a campaign is already measured. If the measurement is not ready, we say so and fix it first, even when that means launching later. A campaign launched without it can look busy, but there is no way to tell whether it pays.",
        ar: "ونلتزم كذلك بترتيب واحد للعمل لا نتجاوزه: يُراجَع التتبع ويُختبر قبل إنفاق الميزانية، ليكون أول ريال في الحملة مقاساً من البداية. وإذا لم يكن القياس جاهزاً، نقول ذلك بصراحة ونصلحه أولاً، حتى لو تأخر الإطلاق. فالحملة التي تنطلق بلا قياس قد تبدو نشطة ومليئة بالنقرات، لكن لا توجد طريقة لمعرفة إن كانت تربح أم تستنزف الميزانية. ويشمل ذلك التحقق من أن كل اتصال ورسالة وطلب يصل إلى المنصات بالقيمة الصحيحة.",
      },
    ],
  },
  {
    h: { en: "What our Google and Adjust partnerships mean for you", ar: "ماذا تعني لكم شراكتنا مع قوقل وAdjust" },
    p: [
      {
        en: "OGP is a Google Partner for Google Ads and a certified Adjust Solutions Partner. Google gives Partner status to agencies that meet its requirements for certified staff, account performance and ad spend, so your Google Ads account is run by a team Google has assessed. Adjust is a mobile measurement platform that attributes each app install and in-app purchase to the campaign behind it. As a certified partner, we set it up and read its data correctly, so app budgets are judged on paying users rather than installs.",
        ar: "OGP شريك قوقل المعتمد في إعلانات قوقل، وشريك حلول Adjust المعتمد. تمنح قوقل صفة الشريك للوكالات التي تستوفي متطلباتها في شهادات الفريق وأداء الحسابات وحجم الإنفاق، أي أن حسابكم في إعلانات قوقل يديره فريق قيّمته قوقل نفسها وفق معاييرها. أما Adjust فهي منصة لقياس التطبيقات تنسب كل تثبيت وكل عملية شراء داخل التطبيق إلى الحملة التي جاءت بها، حتى عند الإعلان على عدة منصات في الوقت نفسه. وبصفتنا شريكاً معتمداً، نُعدّها ونقرأ بياناتها بشكل صحيح، فتُقيَّم ميزانيات التطبيقات بالمستخدمين الذين يدفعون لا بعدد التثبيتات. وتعني الشراكتان معاً أن قياس إعلاناتكم على الويب وداخل التطبيقات يتم بأدوات معتمدة وبطريقة يمكن مراجعتها.",
      },
    ],
  },
  {
    h: { en: "Focused on Saudi Arabia and the Gulf", ar: "تركيز على السعودية والخليج" },
    p: [
      {
        en: "We work with businesses in Saudi Arabia and the Gulf, and the market shapes how we plan. Customers here move between Arabic and English, browse mostly on their phones, and often prefer to call or send a WhatsApp message instead of filling in a form. Snapchat and TikTok also carry more weight here than in many other markets. We plan campaigns, pages and tracking around these habits, which is why call and WhatsApp tracking sits at the center of our measurement work.",
        ar: "نعمل مع الشركات في السعودية والخليج، وطبيعة هذا السوق تحدد طريقة تخطيطنا لكل حملة. فالعملاء هنا يتنقلون بين العربية والإنجليزية، ويتصفحون غالباً من الجوال، وكثيراً ما يفضلون الاتصال أو إرسال رسالة واتساب على تعبئة نموذج في الموقع. كما أن لسناب شات وتيك توك وزناً أكبر هنا مقارنة بكثير من الأسواق الأخرى. لذلك نخطط الحملات والصفحات والتتبع حول هذه العادات، ونكتب المحتوى بالعربية والإنجليزية، ولهذا أيضاً يحتل تتبع الاتصالات وواتساب مكاناً أساسياً في عملنا على القياس.",
      },
    ],
  },
  {
    h: { en: "Results we can show", ar: "نتائج يمكن عرضها" },
    p: [
      {
        en: "Our case studies report results the way we report to clients: one number, and how it was measured. Tania Water reached a 5.6× return on ad spend through its app, Ghiras Al-Akhlaq School 5.2× first-year revenue against ad spend, Drive 7 more than 10× sales against spend across four platforms, and Daleel Store eight times its monthly orders. Each case page explains what we did and how the figure was calculated.",
        ar: "تعرض دراسات الحالة لدينا النتائج بالطريقة نفسها التي نرفع بها التقارير لعملائنا: رقم واحد، وطريقة قياسه بوضوح. حققت مياه تانيا عائداً ×5.6 على الإنفاق الإعلاني عبر تطبيقها، وحققت مدارس غراس الأخلاق إيرادات سنة أولى ×5.2 مقابل الإنفاق الإعلاني، وحققت درايف ٧ مبيعات تتجاوز ×10 مقابل الإنفاق عبر أربع منصات إعلانية، ونمت طلبات دليل ستور الشهرية ثمانية أضعاف. وتشرح صفحة كل حالة ما قمنا به، وكيف حُسب الرقم، وما الذي يمكن أن يعنيه ذلك لنشاط مشابه.",
      },
    ],
  },
];

export const PROCESS_SECTIONS: Section[] = [
  {
    h: { en: "What the first weeks consist of", ar: "مما تتكون الأسابيع الأولى" },
    p: [
      {
        en: "The start of the work follows a set order. First we get access and review what already exists: the ad accounts, the analytics setup, the site or app, and past results. Then we build or repair tracking and confirm that it records real conversions. Only after that do we prepare campaigns, landing pages and ad creative, agree on them with you, and launch. The first period after launch goes to checking the data and cutting waste, before any scaling.",
        ar: "تسير بداية العمل بترتيب ثابت. نبدأ بالحصول على الصلاحيات ومراجعة ما هو قائم: الحسابات الإعلانية، وإعداد التحليلات، والموقع أو التطبيق، والنتائج السابقة وما تعلمتموه منها. ثم نبني التتبع أو نصلحه ونتأكد أنه يسجل التحويلات الحقيقية. بعد ذلك فقط نجهز الحملات وصفحات الهبوط والتصاميم الإعلانية، ونتفق عليها معكم، ثم نطلقها. وتُخصص الفترة الأولى بعد الإطلاق للتحقق من البيانات وإيقاف الهدر، قبل أي توسع في الميزانية. ونطلعكم على كل خطوة قبل الانتقال إلى التي تليها.",
      },
    ],
  },
  {
    h: { en: "What we need from you", ar: "ما نحتاجه منكم" },
    p: [
      {
        en: "To do the work properly we need access, not ownership. That means access to your ad accounts on Google, Meta, TikTok and Snapchat, to Google Analytics and Google Tag Manager, and to your store, app measurement or CRM, so we can compare platform figures with your real orders, enrollments or bookings. We also need one person on your side who can approve plans, answer questions about products, prices, stock or capacity, and tell us when something in the business changes.",
        ar: "لننجز العمل كما يجب نحتاج إلى صلاحيات وصول، لا إلى ملكية. أي الوصول إلى حساباتكم الإعلانية على قوقل وميتا وتيك توك وسناب شات، وإلى Google Analytics وGoogle Tag Manager، وإلى متجركم أو أداة قياس التطبيق أو نظام إدارة علاقات العملاء (CRM)، لنقارن أرقام المنصات بطلباتكم أو تسجيلاتكم أو حجوزاتكم الفعلية. ونحتاج كذلك إلى شخص واحد من طرفكم يعتمد الخطط، ويجيب عن أسئلة المنتجات والأسعار والمخزون أو الطاقة الاستيعابية، ويخبرنا حين يتغير شيء في النشاط. ولا نطلب كلمات المرور، بل صلاحيات تُمنح من داخل كل منصة وتبقى تحت سيطرتكم.",
      },
    ],
  },
  {
    h: { en: "How tracking is checked before spend", ar: "كيف نتحقق من التتبع قبل الإنفاق" },
    p: [
      {
        en: "Before a campaign goes live, we test every conversion we plan to optimize for. We place test orders, submit forms, start WhatsApp chats and make calls, then confirm that each one appears in Google Analytics, in the ad platform and, where relevant, in Adjust or your CRM, with the right value and source. Where the numbers disagree, we find the reason and fix it. Campaigns launch only when the events the platforms will learn from are the ones that matter to your business.",
        ar: "قبل إطلاق أي حملة، نختبر كل تحويل ننوي التحسين على أساسه. ننفذ طلبات تجريبية، ونرسل نماذج، ونبدأ محادثات واتساب، ونجري اتصالات، ثم نتأكد أن كلاً منها يظهر في Google Analytics وفي المنصة الإعلانية، وفي Adjust أو نظام إدارة العملاء عند الحاجة، بالقيمة والمصدر الصحيحين. وحين تختلف الأرقام نبحث عن السبب ونصلحه. ولا تنطلق الحملات إلا عندما تكون الأحداث التي ستتعلم منها المنصات هي الأحداث التي تهم نشاطكم فعلاً. ونوثّق ما اختبرناه ونتائجه، لتعرفوا بالضبط ما الذي يُقاس وما الذي لم يُقس بعد.",
      },
    ],
  },
  {
    h: { en: "Reports and review meetings", ar: "التقارير واجتماعات المراجعة" },
    p: [
      {
        en: "You receive regular reports, and we meet with you regularly to go through them. The meeting is where a report turns into decisions: we explain what moved and why, show what we changed, and agree on the next steps together. Between reports you can open your ad accounts and dashboard at any time, so nothing depends on waiting for the next one.",
        ar: "تصلكم تقارير دورية، ونجتمع معكم بانتظام لمناقشتها بنداً بنداً. وفي الاجتماع يتحول التقرير إلى قرارات: نشرح ما تغيّر في الأرقام ولماذا، ونعرض ما عدّلناه في الحملات والصفحات، ونتفق معكم على الخطوات التالية وأولوياتها. ويمكنكم كذلك فتح حساباتكم الإعلانية ولوحة التحكم في أي وقت بين التقارير، فلا شيء يتوقف على انتظار التقرير القادم، ولا تُخفى عنكم أي معلومة.",
      },
    ],
  },
  {
    h: { en: "How decisions to move budget are made", ar: "كيف تُتخذ قرارات نقل الميزانية" },
    p: [
      {
        en: "Budget moves on measured results, not on platform claims or impressions. We compare channels and campaigns on the cost of a real conversion and the revenue it brings back, using your own sales data where we have it. New campaigns get enough time and data before they are judged, and money moves in steps rather than all at once, so each change can be checked. Changes to your total budget are always your decision: we bring the numbers and a recommendation.",
        ar: "تنتقل الميزانية بناءً على نتائج مقاسة، لا على ما تنسبه المنصات لنفسها ولا على مرات الظهور. نقارن القنوات والحملات بتكلفة التحويل الحقيقي والإيراد الذي يعود به، مستخدمين بيانات مبيعاتكم متى توفرت. وتحصل الحملات الجديدة على وقت وبيانات كافية قبل الحكم عليها، وتُنقل الأموال على مراحل لا دفعة واحدة، ليمكن التحقق من أثر كل تغيير قبل الخطوة التالية. أما تغيير إجمالي الميزانية فقراره لكم دائماً، ونحن نقدم الأرقام والتوصية، ونشرح سبب كل نقل للميزانية في التقرير التالي.",
      },
    ],
  },
  {
    h: { en: "When something doesn't work", ar: "عندما لا ينجح شيء ما" },
    p: [
      {
        en: "Not every test succeeds, and we report the ones that fail as clearly as the ones that work. When a campaign, audience or page underperforms, we check the tracking first, then look at the offer, the page and the targeting. We pause or cut what does not pay back and move its budget to what does. If the problem sits outside advertising, such as pricing, stock or how leads are followed up, we tell you directly.",
        ar: "ليس كل اختبار ينجح، ونعرض في تقاريرنا ما لم ينجح بالوضوح نفسه الذي نعرض به ما نجح. وعندما يتراجع أداء حملة أو جمهور أو صفحة، نبدأ بفحص التتبع للتأكد أن الأرقام صحيحة، ثم ننظر في العرض والصفحة والاستهداف. نوقف ما لا يعود بعائد وننقل ميزانيته إلى ما يعود. وإذا كانت المشكلة خارج الإعلانات، كالأسعار أو المخزون أو طريقة متابعة الطلبات، نخبركم بذلك مباشرة ونقترح ما يمكن فعله. فمعرفة ما لا ينجح مبكراً توفر ميزانية يمكن توجيهها إلى ما ينجح.",
      },
    ],
  },
];
