// Blog articles, batch 1: ad budget, ROAS vs ROI vs CAC, WhatsApp and call tracking.
// All example figures are hypothetical and labelled as such. Case facts are quoted from data.ts.
import type { Article } from "../content-types";

export const ARTICLES_1: Article[] = [
  {
    slug: "how-to-calculate-ad-budget",
    category: "paid-advertising",
    date: "2026-12-02",
    title: {
      en: "How to calculate your monthly ad budget from a revenue target",
      ar: "كيف تحسب ميزانيتك الإعلانية الشهرية انطلاقاً من هدف الإيرادات",
    },
    metaTitle: {
      en: "How to Calculate Your Monthly Ad Budget",
      ar: "كيف تحسب ميزانية إعلاناتك الشهرية",
    },
    description: {
      en: "Work out your monthly ad budget backwards from a revenue target: visits, conversion rate, order value, cost per click and break-even ROAS for your margin.",
      ar: "احسب ميزانيتك الإعلانية الشهرية عكسياً من هدف الإيرادات: الزيارات ومعدل التحويل ومتوسط الطلب وتكلفة النقرة ونقطة التعادل للعائد حسب هامش ربحك.",
    },
    lead: {
      en: "Most businesses pick an ad budget by feel and then judge it by feel. A better way is to start from the revenue you need and work backwards to the visits, the cost and the return that keeps you profitable.",
      ar: "تحدد أغلب الشركات ميزانية الإعلانات بالتقدير ثم تحكم عليها بالتقدير أيضاً. الطريقة الأفضل أن تبدأ من الإيراد الذي تحتاجه، ثم تعود خطوة خطوة إلى عدد الزيارات والتكلفة والعائد الذي يبقيك رابحاً.",
    },
    sections: [
      {
        h: { en: "Start from revenue, not from the budget", ar: "ابدأ من الإيراد لا من الميزانية" },
        p: [
          {
            en: "If the first question is how much to spend on ads, the answer usually has no logic behind it: last year's figure, a guess about what a competitor spends, or whatever is left at the end of the month. The question that gives a usable answer is the reverse one: how much revenue do we want from paid channels next month, and what does it take to get there?",
            ar: "إذا كان السؤال الأول هو كم ننفق على الإعلانات، فالجواب غالباً لا يستند إلى منطق: رقم العام الماضي، أو تخمين لما ينفقه منافس، أو ما يتبقى من المال آخر الشهر. السؤال الذي يعطي جواباً قابلاً للاستخدام هو العكس: كم إيراداً نريد من القنوات المدفوعة الشهر القادم، وما الذي يلزم للوصول إليه؟",
          },
          {
            en: "Revenue from a website, store or app breaks down into three numbers you can measure: monthly visits × conversion rate × average order value. It is the same formula behind the growth simulator on our homepage. Once you know the revenue target and two of the three inputs, the third follows, and from the number of visits you can work out the cost.",
            ar: "الإيراد من أي موقع أو متجر أو تطبيق يتكون من ثلاثة أرقام يمكن قياسها: الزيارات الشهرية × معدل التحويل × متوسط قيمة الطلب. وهي المعادلة نفسها التي يعتمد عليها محاكي النمو في صفحتنا الرئيسية. عندما تعرف هدف الإيراد واثنين من هذه المدخلات الثلاثة، يمكنك استنتاج الثالث، ومن عدد الزيارات تصل إلى التكلفة.",
          },
        ],
        list: [
          {
            en: "Monthly visits: sessions that arrive on your site or app from the channel you are planning.",
            ar: "الزيارات الشهرية: الجلسات التي تصل إلى موقعك أو تطبيقك من القناة التي تخطط لها.",
          },
          {
            en: "Conversion rate: the share of those visits that end in an order, a booking or a qualified lead.",
            ar: "معدل التحويل: نسبة هذه الزيارات التي تنتهي بطلب شراء أو حجز أو عميل محتمل مؤهل.",
          },
          {
            en: "Average order value: revenue divided by the number of orders, excluding VAT and after cancellations.",
            ar: "متوسط قيمة الطلب: الإيراد مقسوماً على عدد الطلبات، دون ضريبة القيمة المضافة وبعد خصم الطلبات الملغاة.",
          },
        ],
      },
      {
        h: { en: "Take the three inputs from your own data", ar: "خذ المدخلات الثلاثة من بياناتك أنت" },
        p: [
          {
            en: "Use your own numbers wherever you have them, not averages from someone else's article. Conversion rate and order value differ widely between a perfume store on Salla, a clinic taking bookings and a B2B supplier, so a borrowed benchmark can be off by several times.",
            ar: "استخدم أرقامك الخاصة كلما توفرت، لا متوسطات منقولة من مقال لجهة أخرى. معدل التحويل ومتوسط الطلب يختلفان كثيراً بين متجر عطور على سلة وعيادة تستقبل الحجوزات ومورد يبيع للشركات، لذلك قد يكون الرقم المنقول بعيداً عن واقعك بأضعاف.",
          },
          {
            en: "GA4 gives you conversion rate by channel and campaign. Your store dashboard on Salla, Zid or Shopify gives you orders and revenue. Google Ads and the Meta, TikTok and Snapchat ad managers give you cost per click. Take the last three months so that one unusual week does not distort the average, and look at paid traffic separately from organic and direct visits, because they usually convert differently.",
            ar: "يعطيك GA4 معدل التحويل حسب القناة والحملة. ولوحة متجرك على سلة أو زد أو Shopify تعطيك عدد الطلبات والإيرادات. أما إعلانات قوقل ومديرو الإعلانات في ميتا وتيك توك وسناب شات فتعطيك تكلفة النقرة. خذ بيانات آخر ثلاثة أشهر حتى لا يشوّه أسبوع استثنائي واحد المتوسط، وافصل الزيارات المدفوعة عن الزيارات المجانية والمباشرة، لأنها عادةً لا تتحول بالمعدل نفسه.",
          },
          {
            en: "If you are new and have no history, run a small test budget for two to four weeks to get real figures before you commit to a full plan. A plan built on estimates is still better than no plan, but mark which numbers are guesses and replace them as soon as real data arrives.",
            ar: "إذا كان نشاطك جديداً ولا تملك بيانات سابقة، فشغّل ميزانية تجريبية صغيرة لمدة أسبوعين إلى أربعة أسابيع للحصول على أرقام حقيقية قبل الالتزام بخطة كاملة. الخطة المبنية على تقديرات أفضل من غياب الخطة، لكن حدّد بوضوح أي الأرقام تخمينية واستبدلها فور وصول البيانات الفعلية.",
          },
        ],
      },
      {
        h: { en: "A worked example with hypothetical numbers", ar: "مثال تطبيقي بأرقام افتراضية" },
        p: [
          {
            en: "The figures below are invented round numbers for illustration only. They are not results from a client and not market averages. Suppose an online store wants 300,000 riyals of monthly revenue from paid ads. Its average order value is 300 riyals, its paid traffic converts at 2%, and its average cost per click across platforms is 1.5 riyals.",
            ar: "الأرقام التالية أرقام مدوّرة افتراضية للتوضيح فقط، وليست نتائج عميل ولا متوسطات للسوق. لنفترض أن متجراً إلكترونياً يريد 300,000 ريال إيرادات شهرية من الإعلانات المدفوعة، ومتوسط قيمة الطلب لديه 300 ريال، ومعدل تحويل زياراته المدفوعة 2%، ومتوسط تكلفة النقرة عبر المنصات 1.5 ريال.",
          },
        ],
        list: [
          { en: "Orders needed: 300,000 ÷ 300 = 1,000 orders.", ar: "الطلبات المطلوبة: 300,000 ÷ 300 = 1,000 طلب." },
          { en: "Visits needed: 1,000 ÷ 0.02 = 50,000 paid visits.", ar: "الزيارات المطلوبة: 1,000 ÷ 0.02 = 50,000 زيارة مدفوعة." },
          { en: "Monthly budget: 50,000 × 1.5 = 75,000 riyals.", ar: "الميزانية الشهرية: 50,000 × 1.5 = 75,000 ريال." },
          { en: "Expected return on ad spend (ROAS): 300,000 ÷ 75,000 = 4.", ar: "العائد المتوقع على الإنفاق الإعلاني (ROAS): 300,000 ÷ 75,000 = 4." },
        ],
      },
      {
        h: { en: "Find your break-even ROAS from your margin", ar: "احسب نقطة التعادل للعائد من هامش ربحك" },
        p: [
          {
            en: "The 75,000 riyals in the example is a starting estimate, not a promise. Cost per click changes with the season, the platform and the audience, and new visitors often convert at a lower rate than returning ones. Treat the result as the budget to start with and the list of numbers to watch, and run the calculation again every month with actual data.",
            ar: "مبلغ 75,000 ريال في المثال تقدير للبداية وليس وعداً. فتكلفة النقرة تتغير حسب الموسم والمنصة والجمهور، والزوار الجدد غالباً يتحولون بمعدل أقل من الزوار العائدين. تعامل مع النتيجة على أنها ميزانية الانطلاق وقائمة الأرقام التي يجب مراقبتها، وأعد الحساب كل شهر بالبيانات الفعلية.",
          },
          {
            en: "ROAS is revenue divided by ad spend. A ROAS of 4 sounds good, but whether it makes money depends on your margin. The test is break-even ROAS, which equals 1 ÷ margin.",
            ar: "العائد على الإنفاق الإعلاني هو الإيراد مقسوماً على الإنفاق. قد يبدو عائد 4 جيداً، لكن تحقيقه للربح يعتمد على هامشك. والمقياس هنا هو نقطة التعادل للعائد، وتساوي 1 ÷ الهامش.",
          },
          {
            en: "Use the margin left after the cost of goods, shipping, payment gateway fees and losses from returns or refused cash-on-delivery orders, not the markup on the price tag. In the example, if that margin is 40%, break-even ROAS is 1 ÷ 0.4 = 2.5. Below 2.5, every riyal of ads loses money on the first order. Above it, ads add profit.",
            ar: "استخدم الهامش المتبقي بعد تكلفة البضاعة والشحن ورسوم بوابة الدفع وخسائر المرتجعات والطلبات المرفوضة عند الدفع عند الاستلام، لا نسبة الزيادة على سعر الشراء. في مثالنا، إذا كان هذا الهامش 40%، فنقطة التعادل 1 ÷ 0.4 = 2.5. تحت 2.5 يخسر كل ريال إعلاني في الطلب الأول، وفوقها تضيف الإعلانات ربحاً.",
          },
          {
            en: "Check the example: 300,000 riyals of revenue at a 40% margin leaves 120,000 riyals. After 75,000 riyals of ad spend, that is 45,000 riyals before fixed costs such as salaries and rent. The same arithmetic gives you a maximum cost per click: average order value × conversion rate × margin = 300 × 0.02 × 0.4 = 2.4 riyals. If clicks cost more than that, the plan loses money unless another input improves.",
            ar: "لنتحقق من المثال: إيراد 300,000 ريال بهامش 40% يترك 120,000 ريال، وبعد خصم 75,000 ريال للإعلانات يبقى 45,000 ريال قبل التكاليف الثابتة كالرواتب والإيجار. والحساب نفسه يعطيك الحد الأعلى لتكلفة النقرة: متوسط الطلب × معدل التحويل × الهامش = 300 × 0.02 × 0.4 = 2.4 ريال. إذا تجاوزت تكلفة النقرة هذا الرقم، فالخطة خاسرة ما لم يتحسن مدخل آخر.",
          },
          {
            en: "Repeat customers change the picture. If many customers buy again within a few months, you can accept a first-order ROAS close to break-even, because the profit comes from later orders. Do this only when your own data shows that repeat purchases actually happen.",
            ar: "العملاء الذين يكررون الشراء يغيّرون الصورة. إذا كان كثير من عملائك يشترون مرة أخرى خلال بضعة أشهر، يمكنك قبول عائد قريب من نقطة التعادل في الطلب الأول، لأن الربح يأتي من الطلبات اللاحقة. لكن افعل ذلك فقط عندما تثبت بياناتك أن الشراء المتكرر يحدث فعلاً.",
          },
        ],
      },
      {
        h: { en: "What to change when the numbers don't work", ar: "ماذا تغيّر إذا لم تنجح الأرقام" },
        p: [
          {
            en: "Suppose clicks in your category cost 3 riyals instead of 1.5. The same 50,000 visits would then cost 150,000 riyals, ROAS would fall to 2, and with a break-even of 2.5 the plan loses money. A bigger budget does not fix that. You have three levers, each matching one part of the formula. Work on conversion rate first when you can: sending paid traffic to a page that does not convert wastes money on every visit, while a better page improves every visit you are already paying for.",
            ar: "لنفترض أن تكلفة النقرة في مجالك 3 ريالات بدلاً من 1.5. عندها تكلف الزيارات الخمسون ألفاً 150,000 ريال، وينخفض العائد إلى 2، ومع نقطة تعادل عند 2.5 تصبح الخطة خاسرة. زيادة الميزانية لا تحل المشكلة. لديك ثلاث أدوات، كل واحدة منها تقابل جزءاً من المعادلة. ابدأ بمعدل التحويل كلما أمكن: إرسال زيارات مدفوعة إلى صفحة لا تحوّل يهدر المال في كل زيارة، بينما تحسين الصفحة يرفع قيمة كل زيارة تدفع ثمنها أصلاً.",
          },
        ],
        list: [
          {
            en: "Conversion rate: a faster page, a clearer offer, a shorter checkout or a dedicated landing page. Going from 2% to 3% cuts the visits you need by a third.",
            ar: "معدل التحويل: صفحة أسرع وعرض أوضح وخطوات دفع أقصر أو صفحة هبوط مخصصة. الانتقال من 2% إلى 3% يخفض الزيارات المطلوبة بمقدار الثلث.",
          },
          {
            en: "Average order value: bundles, a free-shipping threshold and relevant add-ons. A higher order value means fewer orders for the same revenue.",
            ar: "متوسط قيمة الطلب: الباقات، وحد أدنى للشحن المجاني، ومنتجات مكمّلة مناسبة. ارتفاع متوسط الطلب يعني طلبات أقل للإيراد نفسه.",
          },
          {
            en: "Cost per click: tighter targeting, more relevant ads, negative keywords on Google, and moving spend from expensive platforms to cheaper ones that still sell.",
            ar: "تكلفة النقرة: استهداف أدق وإعلانات أكثر صلة وكلمات مفتاحية سلبية على قوقل، ونقل الإنفاق من المنصات المكلفة إلى منصات أرخص تحقق مبيعات فعلاً.",
          },
        ],
      },
      {
        h: { en: "Plan by channel and keep room for tests", ar: "خطّط لكل قناة واترك مساحة للاختبار" },
        p: [
          {
            en: "The blended calculation gives you a total. Then split it by channel, because a Google search click from someone typing a product name usually converts better, and costs more, than a click from a TikTok or Snapchat video. Run the same formula for each platform with its own cost per click and conversion rate.",
            ar: "الحساب الإجمالي يعطيك رقماً كلياً، ثم عليك توزيعه على القنوات، لأن النقرة من بحث قوقل لشخص يكتب اسم منتج غالباً تتحول بمعدل أعلى وتكلف أكثر من نقرة قادمة من فيديو على تيك توك أو سناب شات. طبّق المعادلة نفسها على كل منصة بتكلفة النقرة ومعدل التحويل الخاصين بها.",
          },
          {
            en: "Set aside part of the budget, for example 10% to 20%, for tests: new audiences, new creatives or a platform you have not tried yet. Without tests, the plan only repeats last month. Allow for the learning period too: new campaigns on Meta and Google need some days of stable spend before delivery settles, so do not judge them on the first few days.",
            ar: "خصص جزءاً من الميزانية، مثلاً من 10% إلى 20%، للاختبارات: جماهير جديدة أو تصاميم جديدة أو منصة لم تجربها بعد. بدون اختبارات تكرر الخطة الشهر الماضي فقط. وضع في الحسبان فترة التعلم أيضاً، فالحملات الجديدة على ميتا وقوقل تحتاج أياماً من الإنفاق المستقر قبل أن يستقر أداؤها، فلا تحكم عليها من أيامها الأولى.",
          },
          {
            en: "If you sell through calls or WhatsApp rather than an online checkout, add one step: visits × lead rate × lead-to-sale rate × average deal value. The lead-to-sale rate comes from your sales team or CRM, which is why calls and WhatsApp conversations need to be tracked before you set the budget.",
            ar: "إذا كنت تبيع عبر الاتصالات أو واتساب بدلاً من الدفع الإلكتروني، فأضف خطوة واحدة: الزيارات × معدل العملاء المحتملين × نسبة تحوّل العميل المحتمل إلى بيع × متوسط قيمة الصفقة. نسبة التحول إلى بيع تأتي من فريق المبيعات أو نظام إدارة العملاء، ولهذا يجب تتبع الاتصالات ومحادثات واتساب قبل تحديد الميزانية.",
          },
        ],
      },
      {
        h: { en: "Review every month against real revenue", ar: "راجع كل شهر مقابل الإيراد الفعلي" },
        p: [
          {
            en: "A budget built this way is a hypothesis you test. Each month, compare the planned visits, conversion rate, order value and cost per click with what actually happened. Use revenue from your store or CRM, not the revenue each ad platform reports, because every platform counts conversions its own way and two of them can claim the same sale. Then set next month's budget from the actual numbers.",
            ar: "الميزانية المبنية بهذه الطريقة فرضية تختبرها. قارن كل شهر الزيارات ومعدل التحويل ومتوسط الطلب وتكلفة النقرة المخطط لها بما حدث فعلاً. واعتمد على الإيراد المسجل في متجرك أو نظام إدارة العملاء، لا الإيراد الذي تعرضه كل منصة إعلانية، لأن كل منصة تحسب التحويلات بطريقتها، وقد تنسب منصتان عملية البيع نفسها إلى نفسيهما. ثم حدد ميزانية الشهر التالي بناءً على الأرقام الفعلية.",
          },
        ],
        list: [
          { en: "Which input moved furthest from the plan?", ar: "أي المدخلات ابتعد أكثر عن الخطة؟" },
          { en: "Is real ROAS above break-even on each platform?", ar: "هل العائد الفعلي أعلى من نقطة التعادل على كل منصة؟" },
          { en: "Is money going to campaigns with no tracked sales?", ar: "هل هناك إنفاق يذهب إلى حملات بلا مبيعات متتبعة؟" },
        ],
      },
    ],
    closing: {
      text: {
        en: "If you want this calculation done with your own store or CRM data, and campaigns run against your break-even number rather than clicks, we can help. Start with a free audit of your ad accounts and tracking.",
        ar: "إذا أردت إجراء هذا الحساب على بيانات متجرك أو نظام إدارة عملائك، وإدارة الحملات وفق نقطة التعادل لا وفق النقرات، فنحن نساعدك. ابدأ بتحليل مجاني لحساباتك الإعلانية وإعدادات التتبع.",
      },
      anchor: {
        en: "paid advertising management in Saudi Arabia",
        ar: "إدارة الإعلانات المدفوعة في السعودية",
      },
      service: "paid-ads",
    },
  },
  {
    slug: "roas-vs-roi",
    category: "paid-advertising",
    date: "2026-12-02",
    title: {
      en: "ROAS vs ROI vs CAC: which number to judge your ads by",
      ar: "ROAS أم ROI أم CAC: بأي رقم تحكم على إعلاناتك؟",
    },
    metaTitle: {
      en: "ROAS vs ROI vs CAC: Which Ad Metric to Use",
      ar: "ROAS أم ROI أم CAC: أي مقياس تعتمد؟",
    },
    description: {
      en: "ROAS, ROI and CAC measure different things. Learn which to judge ads by, why platform ROAS differs from real revenue, and how your margin sets the target.",
      ar: "ROAS وROI وCAC تقيس أشياء مختلفة. تعرّف على المقياس الذي تحكم به على إعلاناتك، ولماذا يختلف عائد المنصات عن الإيراد الفعلي، وكيف يحدد هامشك الهدف.",
    },
    lead: {
      en: "Ad platforms put ROAS at the top of every report, but a high ROAS can still lose money. Here is what ROAS, ROI and CAC each tell you, and which one should decide your budget.",
      ar: "تضع المنصات الإعلانية العائد على الإنفاق في أعلى كل تقرير، لكن العائد المرتفع قد يخفي خسارة. إليك ما يخبرك به كل من ROAS وROI وCAC، وأيها يجب أن يحدد ميزانيتك.",
    },
    sections: [
      {
        h: { en: "Three numbers, three different questions", ar: "ثلاثة أرقام وثلاثة أسئلة مختلفة" },
        p: [
          {
            en: "These metrics are often used as if they meant the same thing. They do not. Each one answers a different question, and mixing them up leads to wrong budget decisions.",
            ar: "تُستخدم هذه المقاييس كثيراً وكأنها تعني الشيء نفسه، وهي ليست كذلك. كل منها يجيب عن سؤال مختلف، والخلط بينها يقود إلى قرارات خاطئة في الميزانية.",
          },
          {
            en: "ROAS counts only media spend and ignores every other cost. ROI includes the costs, so it tells you whether you made money. CAC ignores revenue and looks at customers, which makes it useful for subscriptions, apps, schools and services, where one customer pays many times.",
            ar: "العائد على الإنفاق الإعلاني يحسب الإنفاق على الإعلانات فقط ويتجاهل بقية التكاليف. أما العائد على الاستثمار فيشمل التكاليف، ولذلك يخبرك هل ربحت أم لا. وتكلفة اكتساب العميل تتجاهل الإيراد وتركز على العملاء، ما يجعلها مفيدة للاشتراكات والتطبيقات والمدارس والخدمات، حيث يدفع العميل الواحد مرات كثيرة.",
          },
        ],
        list: [
          {
            en: "ROAS (return on ad spend) = revenue from ads ÷ ad spend. How much revenue each riyal of spend brought in.",
            ar: "ROAS (العائد على الإنفاق الإعلاني) = الإيراد من الإعلانات ÷ الإنفاق الإعلاني. كم إيراداً جلب كل ريال أُنفق.",
          },
          {
            en: "ROI (return on investment) = (profit − cost) ÷ cost. Whether the money came back with a profit once all costs are counted.",
            ar: "ROI (العائد على الاستثمار) = (الربح − التكلفة) ÷ التكلفة. هل عاد المال مع ربح بعد احتساب جميع التكاليف.",
          },
          {
            en: "CAC (customer acquisition cost) = acquisition spend ÷ number of new customers. What it costs to win one new customer.",
            ar: "CAC (تكلفة اكتساب العميل) = إنفاق الاكتساب ÷ عدد العملاء الجدد. كم يكلفك الحصول على عميل جديد واحد.",
          },
        ],
      },
      {
        h: { en: "One month, four answers: a hypothetical example", ar: "شهر واحد وأربع إجابات: مثال افتراضي" },
        p: [
          {
            en: "The numbers here are invented for illustration and do not describe any client. A store spends 20,000 riyals in a month on Meta and Google. The two platforms together report 100,000 riyals of purchases. The store's own system shows 80,000 riyals from the same campaigns, after cancellations and returns and excluding VAT. The margin after product cost, shipping and payment fees is 35%, and 400 of the orders came from new customers. The same month gives a different answer depending on which number you look at:",
            ar: "الأرقام هنا افتراضية للتوضيح ولا تصف أي عميل. متجر ينفق 20,000 ريال في الشهر على ميتا وقوقل، وتعرض المنصتان معاً مشتريات بقيمة 100,000 ريال. أما نظام المتجر نفسه فيسجل 80,000 ريال من الحملات ذاتها بعد خصم الإلغاءات والمرتجعات ودون ضريبة القيمة المضافة. الهامش بعد تكلفة المنتج والشحن ورسوم الدفع 35%، و400 من الطلبات جاءت من عملاء جدد. والشهر نفسه يعطي إجابة مختلفة حسب الرقم الذي تنظر إليه:",
          },
        ],
        list: [
          { en: "Platform-reported ROAS: 100,000 ÷ 20,000 = 5.", ar: "العائد حسب المنصات: 100,000 ÷ 20,000 = 5." },
          { en: "Real ROAS: 80,000 ÷ 20,000 = 4.", ar: "العائد الفعلي: 80,000 ÷ 20,000 = 4." },
          { en: "Gross profit: 80,000 × 0.35 = 28,000 riyals, minus 20,000 of ad spend = 8,000 riyals.", ar: "إجمالي الربح: 80,000 × 0.35 = 28,000 ريال، ناقص 20,000 للإعلانات = 8,000 ريال." },
          { en: "ROI on ad spend: 8,000 ÷ 20,000 = 40%.", ar: "العائد على الاستثمار في الإعلانات: 8,000 ÷ 20,000 = 40%." },
          { en: "CAC: 20,000 ÷ 400 = 50 riyals per new customer.", ar: "تكلفة اكتساب العميل: 20,000 ÷ 400 = 50 ريالاً لكل عميل جديد." },
          {
            en: "ROI with all marketing costs: if agency fees and creative production add 6,000 riyals, the full cost is 26,000 and ROI is (28,000 − 26,000) ÷ 26,000, about 8%. This is the number the business owner actually feels.",
            ar: "العائد على الاستثمار بكل تكاليف التسويق: إذا أضافت أتعاب الوكالة وإنتاج التصاميم 6,000 ريال، تصبح التكلفة الكاملة 26,000 ريال، ويكون العائد (28,000 − 26,000) ÷ 26,000، أي نحو 8%. وهذا هو الرقم الذي يشعر به صاحب النشاط فعلاً.",
          },
        ],
      },
      {
        h: { en: "Why platform ROAS differs from real revenue", ar: "لماذا يختلف عائد المنصات عن الإيراد الفعلي" },
        p: [
          {
            en: "A gap between the ad dashboard and the store is normal. What matters is knowing where it comes from, so you can correct for it instead of arguing with the dashboards. The usual causes are these:",
            ar: "وجود فرق بين لوحة الإعلانات والمتجر أمر طبيعي. المهم أن تعرف مصدره حتى تصححه بدلاً من الجدال مع لوحات التحكم. وهذه أكثر الأسباب شيوعاً:",
          },
        ],
        list: [
          {
            en: "Attribution windows: by default Meta credits a purchase made within 7 days of a click or 1 day of viewing an ad. A person who saw the ad and bought later through a Google search can be counted by both.",
            ar: "نوافذ الإسناد: افتراضياً تنسب ميتا عملية الشراء إذا تمت خلال 7 أيام من النقر أو يوم واحد من مشاهدة الإعلان. والشخص الذي شاهد الإعلان ثم اشترى لاحقاً عبر بحث قوقل قد تحتسبه المنصتان معاً.",
          },
          {
            en: "Overlap between platforms: each one reports what it saw, so adding up Google, Meta, TikTok and Snapchat often gives more sales than the store recorded.",
            ar: "التداخل بين المنصات: كل منصة تعرض ما رأته، لذلك يعطي جمع أرقام قوقل وميتا وتيك توك وسناب شات غالباً مبيعات أكثر مما سجله المتجر.",
          },
          {
            en: "Modelled conversions: when consent choices or browser limits block direct measurement, platforms estimate part of the conversions.",
            ar: "التحويلات المقدّرة: عندما تمنع خيارات الموافقة أو قيود المتصفح القياس المباشر، تقدّر المنصات جزءاً من التحويلات بالنمذجة.",
          },
          {
            en: "VAT and shipping: the pixel may send the order total including 15% VAT and delivery fees, which are not your revenue.",
            ar: "الضريبة والشحن: قد يرسل البكسل إجمالي الطلب شاملاً ضريبة القيمة المضافة 15% ورسوم التوصيل، وهي ليست إيراداً لك.",
          },
          {
            en: "Cancellations, returns and refused cash-on-delivery parcels: the pixel fires at checkout, and nothing reverses it when the order fails.",
            ar: "الإلغاءات والمرتجعات والطلبات المرفوضة عند الدفع عند الاستلام: يُطلق البكسل الحدث عند إتمام الطلب، ولا شيء يلغيه إذا فشل الطلب لاحقاً.",
          },
          {
            en: "Tracking errors: a purchase event that fires again when the thank-you page reloads, or events lost because of a broken tag.",
            ar: "أخطاء التتبع: حدث شراء يتكرر عند إعادة تحميل صفحة الشكر، أو أحداث تضيع بسبب وسم معطل.",
          },
        ],
      },
      {
        h: { en: "How your margin sets the ROAS target", ar: "كيف يحدد هامش ربحك هدف العائد" },
        p: [
          {
            en: "The minimum ROAS a business needs is its break-even ROAS: 1 ÷ margin. Use the margin left after cost of goods, shipping, payment fees and returns, not the markup on the price tag.",
            ar: "الحد الأدنى للعائد الذي يحتاجه أي نشاط هو نقطة التعادل: 1 ÷ الهامش. استخدم الهامش المتبقي بعد تكلفة البضاعة والشحن ورسوم الدفع والمرتجعات، لا نسبة الزيادة على سعر الشراء.",
          },
          {
            en: "This is why copying someone else's target ROAS is a mistake. A ROAS of 3 loses money for an electronics store on thin margins and is a strong result for a business with high margins. Set your target above break-even, with room for overheads and profit. In the example above, a 35% margin puts break-even at about 2.9, so a real ROAS of 4 is profitable, while the platforms' figure of 5 overstates how profitable.",
            ar: "لهذا السبب يُعد نسخ هدف العائد من نشاط آخر خطأً. فعائد 3 يعني خسارة لمتجر إلكترونيات بهامش ضعيف، ونتيجة قوية لنشاط بهامش مرتفع. ضع هدفك فوق نقطة التعادل مع مساحة للمصاريف العامة والربح. في المثال السابق، يضع هامش 35% نقطة التعادل عند نحو 2.9، فالعائد الفعلي 4 مربح، بينما يبالغ رقم المنصات 5 في تقدير هذا الربح.",
          },
        ],
        list: [
          { en: "20% margin: break-even ROAS of 5.", ar: "هامش 20%: نقطة التعادل عند عائد 5." },
          { en: "35% margin: break-even ROAS of about 2.9.", ar: "هامش 35%: نقطة التعادل عند عائد 2.9 تقريباً." },
          { en: "50% margin: break-even ROAS of 2.", ar: "هامش 50%: نقطة التعادل عند عائد 2." },
          { en: "70% margin, as with some services and digital products: break-even ROAS of about 1.4.", ar: "هامش 70%، كما في بعض الخدمات والمنتجات الرقمية: نقطة التعادل عند عائد 1.4 تقريباً." },
        ],
      },
      {
        h: { en: "Which number should decide the budget", ar: "أي رقم يجب أن يحدد الميزانية" },
        p: [
          {
            en: "Use each metric for the decision it is good at; the summary at the end of this section shows which. Mixing up the time scales is where most confusion starts.",
            ar: "استخدم كل مقياس في القرار الذي يناسبه، والملخص في نهاية هذا القسم يوضح ذلك. فمعظم الالتباس يبدأ من خلط الأطر الزمنية.",
          },
          {
            en: "If customers come back, CAC becomes the most useful number. When a typical customer buys several times a year, a first-order ROAS near break-even can be worth it. Compare CAC with the gross profit a customer brings over a period you can actually measure, such as 6 or 12 months, rather than an optimistic lifetime estimate.",
            ar: "إذا كان العملاء يعودون للشراء، تصبح تكلفة اكتساب العميل أهم رقم. فعندما يشتري العميل المعتاد عدة مرات في السنة، قد يستحق عائد الطلب الأول القريب من نقطة التعادل. قارن تكلفة الاكتساب بإجمالي الربح الذي يحققه العميل خلال فترة يمكنك قياسها فعلاً، مثل 6 أو 12 شهراً، بدلاً من تقدير متفائل لقيمته طوال عمره.",
          },
          {
            en: "For businesses that sell through calls, WhatsApp or visits, such as schools, clinics and car services, in-platform ROAS is often empty because the sale happens on the phone or in person. There, cost per lead and cost per actual sale taken from the CRM are the numbers that matter.",
            ar: "أما الأنشطة التي تبيع عبر الاتصالات أو واتساب أو الزيارات، كالمدارس والعيادات وخدمات السيارات، فغالباً يكون العائد داخل المنصة فارغاً لأن البيع يتم بالهاتف أو حضورياً. وهنا تكون تكلفة العميل المحتمل وتكلفة البيع الفعلي المأخوذة من نظام إدارة العملاء هي الأرقام المهمة.",
          },
        ],
        list: [
          {
            en: "Daily and weekly campaign decisions: in-platform ROAS or cost per purchase, because it is fast and it is what the bidding algorithm works with. Compare it with a target adjusted for that platform's usual overcount.",
            ar: "قرارات الحملات اليومية والأسبوعية: العائد أو تكلفة الشراء داخل المنصة، لأنه سريع وهو ما تعمل عليه خوارزمية المزايدة. قارنه بهدف معدّل حسب مقدار المبالغة المعتاد في تلك المنصة.",
          },
          {
            en: "Monthly budget decisions: real ROAS from your own revenue, compared with break-even.",
            ar: "قرارات الميزانية الشهرية: العائد الفعلي من إيراداتك أنت، مقارنة بنقطة التعادل.",
          },
          {
            en: "Quarterly decisions on channels and growth: ROI with all costs included, and CAC compared with the profit a customer brings over time.",
            ar: "القرارات الفصلية حول القنوات والنمو: العائد على الاستثمار بكل التكاليف، وتكلفة اكتساب العميل مقارنة بالربح الذي يحققه العميل مع الوقت.",
          },
        ],
      },
      {
        h: { en: "Correct the gap and define the number", ar: "صحّح الفرق وعرّف الرقم" },
        p: [
          {
            en: "Fix what can be fixed: send order value without VAT and shipping, deduplicate events with an event ID when you use both the pixel and a server-side connection such as Meta's Conversions API, and remove cancelled orders. For the rest, pick one source of truth, such as your store, your CRM or a measurement partner, and track the ratio between each platform's reported revenue and that source. Then you know how far to discount each dashboard.",
            ar: "أصلح ما يمكن إصلاحه: أرسل قيمة الطلب دون الضريبة والشحن، وامنع تكرار الأحداث بمعرّف الحدث عند استخدام البكسل مع ربط من جهة الخادم مثل Conversions API من ميتا، واستبعد الطلبات الملغاة. وفيما تبقى، اختر مصدراً واحداً للحقيقة، مثل متجرك أو نظام إدارة العملاء أو شريك قياس، وتابع النسبة بين الإيراد الذي تعرضه كل منصة وهذا المصدر. عندها تعرف بكم تخصم من أرقام كل لوحة.",
          },
          {
            en: "A return figure only means something when you know what was counted. In our work with Tania Water Company, sales were tracked through Adjust from ad to purchase, and revenue and ad spend were matched per campaign in Adjust, so the ×5.6 return on ad spend is measured, not estimated. For Ghiras Al-Akhlaq private school, the ×5.2 figure compares first-year tuition revenue from enrolled students with total ad spend.",
            ar: "رقم العائد لا يعني شيئاً إلا إذا عرفت ما الذي احتُسب فيه. في عملنا مع شركة تانيا للمياه، تُتبعت المبيعات عبر Adjust من الإعلان حتى الشراء، وطوبقت الإيرادات والإنفاق الإعلاني لكل حملة في Adjust، فالعائد ×5.6 على الإنفاق الإعلاني مُقاس وليس تقديراً. وفي مدرسة غراس الأخلاق الأهلية، يقارن رقم ×5.2 إيرادات الرسوم للسنة الأولى من الطلاب المسجلين بإجمالي الإنفاق الإعلاني.",
          },
          {
            en: "Whatever metric you choose, write the definition down: which revenue (gross or net, with or without VAT), which time window and which costs. Without a fixed definition, this month's number cannot be compared with last month's, and a better-looking report may only mean a different way of counting.",
            ar: "أياً كان المقياس الذي تختاره، اكتب تعريفه بوضوح: أي إيراد (إجمالي أم صافٍ، بالضريبة أم بدونها)، وأي إطار زمني، وأي تكاليف. بدون تعريف ثابت لا يمكن مقارنة رقم هذا الشهر بالشهر الماضي، وقد يعني التقرير الأفضل شكلاً مجرد طريقة مختلفة في الحساب.",
          },
        ],
      },
    ],
    closing: {
      text: {
        en: "We run Google, Meta, TikTok and Snapchat campaigns against real revenue and your break-even ROAS, not against the platforms' own reports. A free audit shows where your current numbers stand.",
        ar: "ندير حملات قوقل وميتا وتيك توك وسناب شات وفق الإيراد الفعلي ونقطة التعادل الخاصة بك، لا وفق تقارير المنصات نفسها. والتحليل المجاني يوضح لك أين تقف أرقامك الحالية.",
      },
      anchor: {
        en: "paid advertising management in Saudi Arabia",
        ar: "إدارة الإعلانات المدفوعة في السعودية",
      },
      service: "paid-ads",
    },
  },
  {
    slug: "track-whatsapp-and-call-conversions",
    category: "conversion-tracking",
    date: "2026-12-02",
    title: {
      en: "How to track WhatsApp clicks and phone calls from your ads",
      ar: "كيف تتتبع نقرات واتساب والمكالمات الهاتفية القادمة من إعلاناتك",
    },
    metaTitle: {
      en: "How to Track WhatsApp and Call Conversions",
      ar: "كيف تتتبع تحويلات واتساب والمكالمات",
    },
    description: {
      en: "Track WhatsApp clicks and calls from ads with GTM, GA4 key events, call tracking numbers and offline conversion import, then match them to real sales.",
      ar: "تتبّع نقرات واتساب والمكالمات القادمة من الإعلانات عبر GTM وأحداث GA4 الرئيسية وأرقام تتبع المكالمات واستيراد التحويلات، ثم اربطها بالمبيعات الفعلية.",
    },
    lead: {
      en: "In Saudi Arabia many customers never fill in a form: they tap the WhatsApp button or call. If those contacts are not tracked, ad platforms optimise for the wrong people and your reports undercount what the ads bring.",
      ar: "كثير من العملاء في السعودية لا يملؤون أي نموذج، بل يضغطون زر واتساب أو يتصلون مباشرة. وإذا لم تُتتبع هذه التواصلات، تُحسّن المنصات الإعلانية حملاتها على الأشخاص الخطأ، وتُظهر تقاريرك أقل مما تجلبه الإعلانات فعلاً.",
    },
    sections: [
      {
        h: { en: "Why calls and WhatsApp break normal tracking", ar: "لماذا تُربك الاتصالات وواتساب التتبع المعتاد" },
        p: [
          {
            en: "An online purchase ends on a thank-you page that a pixel can see. A WhatsApp chat or a phone call leaves the website: the visitor taps a link, and the conversation continues in an app the site cannot see. GA4 and the ad platforms see a click at most, and nothing about whether the chat turned into a sale.",
            ar: "الشراء الإلكتروني ينتهي بصفحة شكر يراها البكسل. أما محادثة واتساب أو المكالمة الهاتفية فتخرج من الموقع: يضغط الزائر رابطاً، وتكمل المحادثة في تطبيق لا يراه الموقع. في أحسن الأحوال يرى GA4 والمنصات الإعلانية نقرة، ولا يعرفون شيئاً عن تحوّل المحادثة إلى عملية بيع.",
          },
          {
            en: "So tracking has two levels. The first is the contact: someone tapped the WhatsApp or call button, which you can measure on the site. The second is the outcome: the contact became a booking or a sale, which only your team or your CRM knows. Good tracking captures both and links them.",
            ar: "لذلك للتتبع مستويان. الأول هو التواصل: شخص ضغط زر واتساب أو الاتصال، وهذا يمكن قياسه في الموقع. والثاني هو النتيجة: تحوّل التواصل إلى حجز أو بيع، وهذا لا يعرفه إلا فريقك أو نظام إدارة العملاء. التتبع الجيد يسجل المستويين ويربط بينهما.",
          },
        ],
      },
      {
        h: { en: "Step 1: track WhatsApp and call clicks in Google Tag Manager", ar: "الخطوة 1: تتبع نقرات واتساب والاتصال في Google Tag Manager" },
        p: [
          {
            en: "In Google Tag Manager, enable the built-in Click URL variable. Then create a Just Links click trigger that fires when Click URL contains wa.me or api.whatsapp.com for WhatsApp, and a second one for Click URL starting with tel: for calls. If your buttons are not plain links, for example a chat widget or a button that opens WhatsApp through JavaScript, use an All Elements trigger with a CSS selector, or ask your developer to push a dataLayer event when the button is tapped.",
            ar: "في Google Tag Manager، فعّل المتغير المدمج Click URL. ثم أنشئ مشغّل نقرات من نوع Just Links يعمل عندما يحتوي Click URL على wa.me أو api.whatsapp.com لواتساب، ومشغّلاً ثانياً عندما يبدأ Click URL بـ tel: للاتصال. إذا لم تكن الأزرار روابط عادية، كأداة محادثة أو زر يفتح واتساب عبر JavaScript، فاستخدم مشغّل All Elements مع محدد CSS، أو اطلب من المطور إرسال حدث إلى dataLayer عند الضغط على الزر.",
          },
          {
            en: "Connect each trigger to the tags listed below. Then test everything in GTM Preview mode and in GA4 DebugView, including on a phone, since most taps happen on mobile. Check that one tap sends exactly one event.",
            ar: "اربط كل مشغّل بالوسوم المذكورة أدناه، ثم اختبر كل شيء في وضع المعاينة Preview في GTM وفي DebugView داخل GA4، وعلى الجوال أيضاً، لأن معظم الضغطات تحدث من الجوال. وتأكد أن الضغطة الواحدة ترسل حدثاً واحداً فقط.",
          },
        ],
        list: [
          {
            en: "A GA4 event tag with a clear name such as whatsapp_click or phone_click, plus parameters for the page and the button position.",
            ar: "وسم حدث في GA4 باسم واضح مثل whatsapp_click أو phone_click، مع معاملات تحدد الصفحة وموضع الزر.",
          },
          {
            en: "A Google Ads conversion tag for the same click, set as a secondary conversion at first.",
            ar: "وسم تحويل في إعلانات قوقل للنقرة نفسها، يُضبط في البداية كتحويل ثانوي.",
          },
          {
            en: "The Meta Pixel Contact event and the equivalent events for TikTok and Snapchat.",
            ar: "حدث Contact في بكسل ميتا والأحداث المقابلة في تيك توك وسناب شات.",
          },
        ],
      },
      {
        h: { en: "Step 2: mark them as key events in GA4, with care", ar: "الخطوة 2: اجعلها أحداثاً رئيسية في GA4 بحذر" },
        p: [
          {
            en: "In GA4, mark whatsapp_click and phone_click as key events (the name GA4 now uses for what it used to call conversions). They will then appear in acquisition reports by channel, source and campaign, and you can import them into Google Ads if you need them there.",
            ar: "في GA4، اجعل whatsapp_click وphone_click أحداثاً رئيسية (Key events)، وهو الاسم الذي يستخدمه GA4 الآن لما كان يُسمى سابقاً التحويلات. ستظهر عندها في تقارير الاكتساب حسب القناة والمصدر والحملة، ويمكنك استيرادها إلى إعلانات قوقل عند الحاجة.",
          },
          {
            en: "A click is intent, not a sale. Many people tap WhatsApp and never send a message, or call outside working hours and get no answer. If the ad platforms bid on clicks as their main goal, they will find more people who tap, not more people who buy. Use clicks as a signal at the start and while volumes are low, then move bidding to qualified leads or sales once you can send them back, as described in step 4. Do not give a click an inflated value just to make reports look better.",
            ar: "النقرة تعني نية وليست بيعاً. كثيرون يضغطون زر واتساب ولا يرسلون أي رسالة، أو يتصلون خارج ساعات العمل فلا يجدون رداً. إذا كانت المنصات الإعلانية تزايد على النقرات كهدف رئيسي، فستجد مزيداً ممن يضغطون، لا مزيداً ممن يشترون. استخدم النقرات كإشارة في البداية وعندما تكون الأعداد قليلة، ثم انقل المزايدة إلى العملاء المؤهلين أو المبيعات حين تتمكن من إرسالها إلى المنصات كما في الخطوة 4. ولا تعطِ النقرة قيمة مبالغاً فيها لمجرد تحسين شكل التقارير.",
          },
        ],
      },
      {
        h: { en: "Step 3: use call tracking numbers for phone calls", ar: "الخطوة 3: استخدم أرقام تتبع المكالمات" },
        p: [
          {
            en: "A tel: click only counts calls from people who tap the number on your site. People who read the number and dial it from another phone, or who call straight from the ad, are missed. Call tracking fills that gap, and the main options are listed below.",
            ar: "نقرة tel: تحتسب فقط مكالمات من يضغطون الرقم في موقعك. أما من يقرأ الرقم ويتصل به من هاتف آخر، أو يتصل مباشرة من الإعلان، فلا يُحتسب. وتتبع المكالمات يسد هذه الفجوة، وأهم خياراته مذكورة أدناه.",
          },
          {
            en: "Record calls only after telling the caller, and in line with Saudi Arabia's Personal Data Protection Law (PDPL). Track missed calls as well: a missed call from an ad is a lead you paid for and lost, and missed calls by hour show when you need more people answering the phone.",
            ar: "لا تسجّل المكالمات إلا بعد إبلاغ المتصل، وبما يتوافق مع نظام حماية البيانات الشخصية في السعودية. وتتبّع المكالمات الفائتة أيضاً، فالمكالمة الفائتة القادمة من إعلان هي عميل محتمل دفعت ثمنه وخسرته، وتوزيع المكالمات الفائتة على ساعات اليوم يوضح متى تحتاج عدداً أكبر ممن يردون على الهاتف.",
          },
        ],
        list: [
          {
            en: "Call assets in Google Ads let people call straight from the ad. Google can report these calls in detail when it uses Google forwarding numbers, which are offered only in some countries, so check what your account supports in Saudi Arabia.",
            ar: "أصول الاتصال في إعلانات قوقل تتيح الاتصال مباشرة من الإعلان. ويمكن لقوقل عرض تفاصيل هذه المكالمات عند استخدام أرقام التحويل من قوقل، وهي متاحة في بعض الدول فقط، فتحقق مما يدعمه حسابك في السعودية.",
          },
          {
            en: "Dynamic number insertion: a call tracking service shows a different number for each source or visitor session, so every call is tied to its channel, campaign and sometimes keyword. Check that the provider offers local Saudi numbers and that calls forward reliably to your line.",
            ar: "الإدراج الديناميكي للأرقام: تعرض خدمة تتبع المكالمات رقماً مختلفاً لكل مصدر أو جلسة زائر، فترتبط كل مكالمة بقناتها وحملتها وأحياناً بالكلمة المفتاحية. تأكد أن المزود يوفر أرقاماً سعودية محلية وأن تحويل المكالمات إلى خطك يعمل بثبات.",
          },
          {
            en: "A fixed number per channel: a separate number for Snapchat ads, your Google Business Profile or a printed flyer. Less detail, but simple to run.",
            ar: "رقم ثابت لكل قناة: رقم مستقل لإعلانات سناب شات، وآخر لملفك التجاري على قوقل، وثالث لمطبوعة ورقية. تفاصيل أقل، لكنه سهل التشغيل.",
          },
        ],
      },
      {
        h: { en: "Step 4: match each contact to a real sale", ar: "الخطوة 4: اربط كل تواصل بعملية بيع فعلية" },
        p: [
          {
            en: "Most setups skip this step, and it is the one that matters most. The goal is to know, for each WhatsApp chat or call, whether it became a sale, and to send that result back to the ad platform so its bidding learns from buyers rather than clicks.",
            ar: "تتجاهل معظم الإعدادات هذه الخطوة، وهي الأهم. الهدف أن تعرف لكل محادثة واتساب أو مكالمة هل تحولت إلى بيع، وأن ترسل هذه النتيجة إلى المنصة الإعلانية لتتعلم المزايدة من المشترين لا من النقرات.",
          },
          {
            en: "A hypothetical example with invented numbers: a clinic gets 200 WhatsApp clicks from Google in a month, 120 conversations actually start, 40 people are qualified and 15 book an appointment. Clicks alone say Google brought 200 leads. The CRM says 15 bookings. Uploading those 15 bookings with their value teaches the bidding to look for more people like them. These are the steps that make it possible:",
            ar: "مثال افتراضي بأرقام غير حقيقية: عيادة تتلقى 200 نقرة واتساب من قوقل في شهر، تبدأ منها 120 محادثة فعلاً، و40 شخصاً مؤهلون، و15 يحجزون موعداً. النقرات وحدها تقول إن قوقل جلب 200 عميل محتمل، بينما يقول نظام إدارة العملاء إن هناك 15 حجزاً. ورفع هذه الحجوزات الخمسة عشر مع قيمتها يعلّم المزايدة البحث عن أشخاص يشبهونهم. وهذه هي الخطوات التي تجعل ذلك ممكناً:",
          },
        ],
        list: [
          {
            en: "Capture the click ID: store the gclid from Google, the fbclid from Meta and the ttclid from TikTok when the visitor lands, and pass it on, either as a short reference code in the pre-filled WhatsApp message or into the CRM with the lead.",
            ar: "احفظ معرّف النقرة: خزّن gclid من قوقل وfbclid من ميتا وttclid من تيك توك عند وصول الزائر، ثم مرّره إما كرمز مرجعي قصير في رسالة واتساب المعبأة مسبقاً، أو إلى نظام إدارة العملاء مع بيانات العميل المحتمل.",
          },
          {
            en: "Click-to-WhatsApp ads: if you use the WhatsApp Business Platform (the API) through a provider, messages that start from these ads arrive with referral data that identifies the ad, and your CRM can store it.",
            ar: "إعلانات النقر إلى واتساب: إذا كنت تستخدم منصة واتساب للأعمال (الـ API) عبر مزود خدمة، تصل الرسائل التي تبدأ من هذه الإعلانات ومعها بيانات إحالة تحدد الإعلان، ويمكن لنظام إدارة العملاء حفظها.",
          },
          {
            en: "Record the outcome: the sales team marks each conversation in the CRM as qualified, booked or sold, with its value.",
            ar: "سجّل النتيجة: يصنّف فريق المبيعات كل محادثة في نظام إدارة العملاء كمؤهلة أو محجوزة أو مباعة، مع قيمتها.",
          },
          {
            en: "Send it back: upload sales to Google Ads through offline conversion import or enhanced conversions for leads, and to Meta through the Conversions API, which also handles offline events. Upload regularly, daily if you can, and within each platform's time limits. When you match by phone number or email, the platforms accept them hashed; make sure your privacy notice covers this use and that you have a lawful basis for it under the PDPL.",
            ar: "أعد إرسال النتائج: ارفع المبيعات إلى إعلانات قوقل عبر استيراد التحويلات غير المتصلة أو التحويلات المحسّنة للعملاء المحتملين، وإلى ميتا عبر Conversions API التي تستقبل الأحداث غير المتصلة أيضاً. ارفعها بانتظام، يومياً إن أمكن، وضمن المهل الزمنية لكل منصة. وعند المطابقة برقم الجوال أو البريد الإلكتروني تقبل المنصات هذه البيانات بعد تشفيرها بالتجزئة، فتأكد أن إشعار الخصوصية لديك يغطي هذا الاستخدام وأن لديك أساساً نظامياً له وفق نظام حماية البيانات الشخصية.",
          },
        ],
      },
      {
        h: { en: "Build one report from ad to sale", ar: "ابنِ تقريراً واحداً من الإعلان حتى البيع" },
        p: [
          {
            en: "The end result should be one report that shows spend, clicks, WhatsApp chats, calls, qualified leads, sales and revenue for each channel. It can be a Looker Studio dashboard that combines GA4, the ad platforms and a CRM export, or your CRM's own reports if they hold the ad source.",
            ar: "النتيجة النهائية يجب أن تكون تقريراً واحداً يعرض لكل قناة الإنفاق والنقرات ومحادثات واتساب والمكالمات والعملاء المؤهلين والمبيعات والإيرادات. قد يكون لوحة في Looker Studio تجمع GA4 والمنصات الإعلانية وملفاً مصدّراً من نظام إدارة العملاء، أو تقارير نظام إدارة العملاء نفسه إن كان يحفظ مصدر الإعلان.",
          },
          {
            en: "This is how we worked with Drive 7, a car tinting and protection company: we ran campaigns across four ad platforms, tracked calls, WhatsApp messages and bookings, and shifted budget between platforms based on sales, not clicks. Total sales attributed to the campaigns came to more than ×10 total spend on the four platforms.",
            ar: "بهذه الطريقة عملنا مع درايف ٧، شركة تظليل وحماية سيارات: أدرنا حملات عبر أربع منصات إعلانية، وتتبعنا الاتصالات ورسائل واتساب والحجوزات، ووزعنا الميزانية بين المنصات حسب المبيعات لا النقرات. وتجاوز إجمالي المبيعات المنسوبة للحملات ×10 مقارنة بإجمالي الإنفاق على المنصات الأربع.",
          },
        ],
        list: [
          {
            en: "Do WhatsApp clicks in GA4 and conversations started in WhatsApp roughly line up? A large gap points to a tracking or button problem.",
            ar: "هل تتقارب نقرات واتساب في GA4 مع المحادثات التي بدأت فعلاً في واتساب؟ الفرق الكبير يشير إلى مشكلة في التتبع أو في الزر.",
          },
          {
            en: "Are calls being answered, and at what hours are they missed?",
            ar: "هل يُرد على المكالمات، وفي أي ساعات تفوت؟",
          },
          {
            en: "Which campaign has the lowest cost per sale, not just the lowest cost per lead?",
            ar: "أي حملة لديها أقل تكلفة لكل عملية بيع، لا أقل تكلفة لكل عميل محتمل فقط؟",
          },
        ],
      },
    ],
    closing: {
      text: {
        en: "We set up WhatsApp, call and form tracking, connect it to your CRM and send real sales back to Google, Meta, TikTok and Snapchat, so your campaigns learn from buyers.",
        ar: "نجهز تتبع واتساب والاتصالات والنماذج، ونربطه بنظام إدارة عملائك، ونرسل المبيعات الفعلية إلى قوقل وميتا وتيك توك وسناب شات، لتتعلم حملاتك من المشترين.",
      },
      anchor: {
        en: "conversion tracking and analytics setup",
        ar: "إعداد تتبع التحويلات والتحليلات",
      },
      service: "tracking-analytics",
    },
  },
];
