// Extra depth for the case study and industry pages (Dec 2026 review).
// Honesty rule: every fact about a client comes from CASES in ../data. Starting figures, timeframes and
// what did not work are not known yet, so none are stated here. The sections describe the client's goal,
// the challenge typical for that setup, the approach, how the figure was measured, and what it means for
// a similar business.
import type { CaseDepth, CaseSlug, IndustryDepth, IndustrySlug } from "../content-types";

export const CASE_DEPTH: Record<CaseSlug, CaseDepth> = {
  "tania-water": {
    sections: [
      {
        h: { en: "The starting point", ar: "نقطة البداية" },
        p: [
          {
            en: "Tania Water Company sells through its own app. The goal it set was direct: grow sales through the app, and know exactly which campaigns bring customers who pay. An app can attract installs quickly once ads are running, but an install is not an order. Until each purchase can be traced back to the campaign that produced it, a rising budget only proves that money is going out, not that it is coming back as revenue.",
            ar: "تبيع شركة تانيا للمياه عبر تطبيقها الخاص، وكان الهدف الذي وضعته واضحاً: زيادة المبيعات عبر التطبيق، ومعرفة الحملات التي تجلب عملاء يدفعون فعلاً بدقة. وشقّا هذا الهدف مرتبطان ببعضهما. فالتطبيق يستطيع أن يجذب تثبيتات كثيرة بسرعة بمجرد تشغيل الإعلانات، لكن التثبيت ليس طلب شراء. وما لم يكن بالإمكان إرجاع كل عملية شراء إلى الحملة التي جاءت بها، فإن ارتفاع الميزانية لا يثبت سوى أن المال يُصرف، لا أنه يعود على شكل إيرادات حقيقية للشركة.",
          },
        ],
      },
      {
        h: { en: "Why app campaigns are hard to judge", ar: "لماذا يصعب تقييم حملات التطبيقات" },
        p: [
          {
            en: "Most app advertising is reported in installs, because that is the number every ad platform can count on its own. Each platform also reports conversions from its own point of view, so a user who saw an ad on one network and later clicked an ad on another can be claimed by both. Added together, the platform reports describe more sales than the app actually made.",
            ar: "تُقاس أغلب إعلانات التطبيقات بعدد التثبيتات، لأنه الرقم الذي تستطيع كل منصة إعلانية أن تحسبه بنفسها. كما تعرض كل منصة التحويلات من زاويتها الخاصة، فالمستخدم الذي شاهد إعلاناً على شبكة ثم نقر لاحقاً على إعلان في شبكة أخرى قد تنسبه المنصتان لنفسيهما معاً. وعند جمع تقارير المنصات يظهر عدد مبيعات أكبر مما حققه التطبيق فعلاً. والقرارات المبنية على هذه التقارير تكافئ عادةً القنوات الأقدر على نسب النتائج لنفسها، لا القنوات التي تجلب المشترين.",
          },
          {
            en: "There is a second gap between the install and the purchase. Some users install and never order, some order once, and some come back again and again. A campaign that brings many cheap installs can still lose money if those users rarely buy, while a campaign with fewer, more expensive installs can be the most profitable one in the account. Without purchase data tied to each campaign, there is no way to tell these cases apart.",
            ar: "وهناك فجوة أخرى بين التثبيت والشراء. فبعض المستخدمين يثبّتون التطبيق ولا يطلبون أبداً، وبعضهم يطلب مرة واحدة، وبعضهم يعود ويطلب مراراً. والحملة التي تجلب تثبيتات كثيرة رخيصة قد تخسر المال إذا كان مستخدموها نادراً ما يشترون، بينما قد تكون الحملة ذات التثبيتات الأقل والأغلى هي الأكثر ربحاً في الحساب كله. ومن دون بيانات شراء مرتبطة بكل حملة، لا توجد طريقة للتمييز بين هذه الحالات، وتستمر الميزانية في الذهاب إلى المكان الخطأ.",
          },
        ],
      },
      {
        h: { en: "How the work was done", ar: "كيف نُفّذ العمل" },
        p: [
          {
            en: "We started with measurement. As a certified Adjust partner, we set up sales tracking through Adjust, from the ad to the purchase. Done properly, this means each install is attributed to one source and each purchase in the app carries its revenue value, so revenue can be read per campaign. Campaigns were then run and judged on revenue rather than installs, and budget was moved to the channels with the best measured return.",
            ar: "بدأنا بالقياس، لأن كل قرار لاحق كان يعتمد عليه. وبصفتنا شريك Adjust معتمد، أعددنا تتبع المبيعات عبر Adjust من الإعلان حتى الشراء. والإعداد الصحيح يعني أن يُنسب كل تثبيت إلى مصدر واحد، وأن تحمل كل عملية شراء داخل التطبيق قيمتها المالية، بحيث يمكن قراءة الإيرادات لكل حملة على حدة. بعد ذلك أُديرت الحملات وقُيّمت بالإيرادات لا بعدد التثبيتات، ونُقلت الميزانية إلى القنوات ذات العائد المقاس الأعلى.",
          },
        ],
        list: [
          { en: "Adjust setup: one source per install, and purchase events that carry their revenue value", ar: "إعداد Adjust: مصدر واحد لكل تثبيت، وأحداث شراء تحمل قيمتها المالية" },
          { en: "Partner links so each ad network reports into the same measurement", ar: "روابط الشركاء بحيث تُقاس كل شبكة إعلانية في المكان نفسه" },
          { en: "Campaigns organized so each one can be read on its own revenue", ar: "تنظيم الحملات بحيث تُقرأ إيرادات كل حملة على حدة" },
          { en: "Regular reviews of revenue per campaign, with budget moved toward the best measured return", ar: "مراجعة دورية للإيرادات لكل حملة، ونقل الميزانية نحو العائد المقاس الأعلى" },
        ],
      },
      {
        h: { en: "How the 5.6× figure was measured", ar: "كيف قيس رقم ×5.6" },
        p: [
          {
            en: "The return was calculated in Adjust, by matching the revenue recorded for each campaign with the ad spend on that same campaign. Revenue here means the value of purchases made in the app by users that Adjust attributed to a campaign. Spend means the cost of that campaign over the same period. Dividing the first by the second gives the return on ad spend per campaign, and adding the campaigns together gives the figure for the account as a whole.",
            ar: "حُسب العائد داخل Adjust، بمطابقة الإيرادات المسجلة لكل حملة مع الإنفاق الإعلاني على الحملة نفسها. والإيرادات هنا هي قيمة المشتريات التي أجراها داخل التطبيق مستخدمون نسبهم Adjust إلى حملة بعينها. أما الإنفاق فهو تكلفة تلك الحملة خلال الفترة نفسها. وبقسمة الأول على الثاني نحصل على العائد على الإنفاق الإعلاني لكل حملة، وبجمع الحملات معاً نحصل على الرقم الخاص بالحساب كله.",
          },
          {
            en: "We did not use the conversion numbers reported inside the ad platforms for this result. Each platform measures with its own rules and its own attribution window, and it has no view of what other networks did with the same user. Adjust sits in the app itself and assigns each user to one source, so a purchase is counted once. That is why the case states that the return is measured, not estimated.",
            ar: "لم نعتمد في هذه النتيجة على أرقام التحويلات التي تعرضها المنصات الإعلانية داخل حساباتها. فكل منصة تقيس بقواعدها الخاصة ونافذة النسب الخاصة بها، ولا ترى ما فعلته الشبكات الأخرى مع المستخدم نفسه. أما Adjust فيعمل داخل التطبيق نفسه وينسب كل مستخدم إلى مصدر واحد، فتُحتسب كل عملية شراء مرة واحدة فقط. ولهذا تنص دراسة الحالة على أن العائد مُقاس وليس تقديراً.",
          },
        ],
      },
      {
        h: { en: "Questions to ask before a similar project", ar: "أسئلة تطرحها قبل مشروع مشابه" },
        p: [
          {
            en: "Before spending more on app campaigns, it helps to answer a few questions honestly. If the answers are unclear, measurement is the place to start, because every campaign decision after that will rest on it. These are the questions we work through with app owners at the start of a project, and the ones worth asking of any report you receive.",
            ar: "قبل زيادة الإنفاق على حملات التطبيق، من المفيد أن تجيب بصراحة عن عدد من الأسئلة. فإذا كانت الإجابات غير واضحة، فالقياس هو نقطة البداية الصحيحة، لأن كل قرار لاحق يخص الحملات سيقوم عليه. وهذه هي الأسئلة التي نراجعها مع أصحاب التطبيقات في بداية أي مشروع، وهي أيضاً الأسئلة التي تستحق أن تطرحها على أي تقرير يصلك من أي جهة تدير إعلاناتك.",
          },
        ],
        list: [
          { en: "Does every install have exactly one source, or do several networks claim it?", ar: "هل لكل تثبيت مصدر واحد فقط، أم أن أكثر من شبكة إعلانية تنسبه لنفسها؟" },
          { en: "Do purchase events in the app carry their real revenue value?", ar: "هل تحمل أحداث الشراء داخل التطبيق قيمتها الحقيقية من الإيرادات؟" },
          { en: "Can you see revenue per campaign, not only per network?", ar: "هل تستطيع رؤية الإيرادات لكل حملة على حدة، لا لكل شبكة فقط؟" },
          { en: "Are campaigns optimized on purchases, or still on installs?", ar: "هل تُحسَّن الحملات على أساس المشتريات، أم ما زالت تُحسَّن على أساس التثبيتات؟" },
          { en: "When a platform report and your own sales data disagree, which do you trust, and why?", ar: "عندما يختلف تقرير المنصة عن بيانات مبيعاتك أنت، أيهما تصدّق، ولماذا؟" },
        ],
      },
      {
        h: { en: "What this means for a similar app", ar: "ماذا يعني هذا لتطبيق مشابه" },
        p: [
          {
            en: "If your app sells something, the question to ask of every campaign is how much revenue its users generated, not how many installs it produced. Getting there usually starts with a measurement partner set up correctly, purchase events that carry real values, and campaigns organized so each can be read on its own. In a free audit we check how your app is measured today and where the gaps are.",
            ar: "إذا كان تطبيقك يبيع شيئاً، فالسؤال الذي يجب طرحه على كل حملة هو: كم من الإيرادات حقق مستخدموها؟ لا: كم تثبيتاً جلبت؟ والوصول إلى هذه الإجابة يبدأ عادةً بشريك قياس مُعد بشكل صحيح، وأحداث شراء تحمل قيماً حقيقية، وحملات منظمة بحيث تُقرأ كل منها على حدة. وعندما تكتمل هذه الأسس، تتوقف قرارات الميزانية عن أن تكون مسألة رأي. وفي التحليل المجاني نراجع كيف يُقاس تطبيقك اليوم وأين توجد الفجوات.",
          },
        ],
      },
    ],
  },

  "ghiras-alakhlaq": {
    sections: [
      {
        h: { en: "The starting point", ar: "نقطة البداية" },
        p: [
          {
            en: "Ghiras Al-Akhlaq is a private school. Its goal was to fill seats for the new school year and to see which ads lead to real enrollments, not just inquiries. For a school, the difference between the two is large. An inquiry costs little to generate: a parent fills in a form or sends a message to ask about fees. An enrollment is a family's decision to place a child in the school for a full year, and that is the outcome that pays for the advertising.",
            ar: "غراس الأخلاق مدرسة أهلية، وكان هدفها ملء المقاعد للعام الدراسي الجديد، ومعرفة الإعلانات التي تؤدي إلى تسجيل فعلي لا مجرد استفسارات. والفرق بين الأمرين كبير بالنسبة للمدرسة. فالاستفسار سهل الحصول عليه: ولي أمر يملأ نموذجاً أو يرسل رسالة يسأل فيها عن الرسوم. أما التسجيل فهو قرار الأسرة بأن تُلحق ابنها أو ابنتها بالمدرسة لعام دراسي كامل، وهذه هي النتيجة التي تغطي تكلفة الإعلان فعلاً وتبرر الاستمرار فيه.",
          },
        ],
      },
      {
        h: { en: "Why school marketing is hard to measure", ar: "لماذا يصعب قياس تسويق المدارس" },
        p: [
          {
            en: "Enrollment does not happen on the website. A parent sees an ad, asks a question, often visits the school, compares it with others nearby, and enrolls later through the school's own office. By the time the enrollment is recorded, the link to the original ad is usually lost. Ad platforms see the form submission and stop there, so a campaign that brings many casual inquiries can look better than one that brings fewer families who actually enroll.",
            ar: "التسجيل لا يتم على الموقع الإلكتروني. فولي الأمر يشاهد الإعلان، ثم يسأل، وغالباً يزور المدرسة ويقارنها بمدارس أخرى قريبة، ثم يسجّل لاحقاً عبر مكتب القبول في المدرسة. وعندما يُسجَّل الطالب أخيراً، تكون الصلة بالإعلان الأصلي قد ضاعت في أغلب الأحيان. فالمنصات الإعلانية ترى إرسال النموذج وتتوقف عنده، ولذلك قد تبدو الحملة التي تجلب استفسارات عابرة كثيرة أفضل من حملة تجلب عدداً أقل من الأسر التي تسجّل فعلاً.",
          },
          {
            en: "Targeting is a second issue. A school serves families within a reasonable distance, so broad campaigns spend part of their budget on parents who would never make the daily trip. Sending ads to a general homepage adds to the problem, because a parent who clicked on an enrollment message then has to search for fees, admission steps and contact details on their own.",
            ar: "والاستهداف مسألة أخرى. فالمدرسة تخدم الأسر التي تسكن على مسافة معقولة منها، والحملات الواسعة تصرف جزءاً من ميزانيتها على أولياء أمور لن يقطعوا هذه المسافة يومياً. ويزيد الأمر سوءاً توجيه الإعلانات إلى الصفحة الرئيسية العامة، لأن ولي الأمر الذي نقر على رسالة عن التسجيل يضطر بعدها للبحث بنفسه عن الرسوم وخطوات القبول وبيانات التواصل. وكل خطوة إضافية في تلك اللحظة فرصة لأن يغادر ويتجه إلى مدرسة أخرى.",
          },
        ],
      },
      {
        h: { en: "How the work was done", ar: "كيف نُفّذ العمل" },
        p: [
          {
            en: "We built a dedicated enrollment landing page instead of relying on the school's general site. A page like this carries one offer and one action, loads quickly on phones and keeps the form short, so a parent who clicks an ad lands exactly on what the ad promised. Paid campaigns were aimed at parents in the school's area, and each lead was tracked from the ad through to enrollment, so the school could see which campaigns produced students and not only questions.",
            ar: "بنينا صفحة هبوط مخصصة للتسجيل بدلاً من الاعتماد على الموقع العام للمدرسة. وصفحة من هذا النوع تحمل عرضاً واحداً وإجراءً واحداً، وتُحمَّل بسرعة على الجوال، وتُبقي النموذج قصيراً، بحيث يصل ولي الأمر الذي نقر على الإعلان إلى ما وعده به الإعلان تماماً. ووُجّهت الحملات المدفوعة لأولياء الأمور في نطاق المدرسة، وتُتبّع كل طلب من الإعلان حتى التسجيل، لتعرف المدرسة أي الحملات جاءت بطلاب فعليين لا بأسئلة فقط.",
          },
        ],
        list: [
          { en: "A landing page built only for enrollment, matched to the message of the ads", ar: "صفحة هبوط مبنية للتسجيل فقط، ومطابقة لرسالة الإعلانات" },
          { en: "Campaigns aimed at families within reach of the school", ar: "حملات موجهة للأسر القريبة من المدرسة" },
          { en: "Each lead stored together with the campaign it came from", ar: "حفظ كل طلب مع الحملة التي جاء منها" },
          { en: "Leads followed through the admission process until enrollment was confirmed or not", ar: "متابعة الطلبات خلال إجراءات القبول حتى يتأكد التسجيل أو عدمه" },
        ],
      },
      {
        h: { en: "How the 5.2× figure was measured", ar: "كيف قيس رقم ×5.2" },
        p: [
          {
            en: "The figure compares first-year tuition revenue from the students who enrolled with the total ad spend. Enrolled students were matched to the leads that came through the campaigns, so the revenue side includes only families who arrived through the advertising and completed enrollment. First-year tuition was used because it is the amount the school receives for that intake, not a forecast of what a student might pay over the years that follow.",
            ar: "يقارن هذا الرقم إيرادات الرسوم للسنة الأولى من الطلاب الذين سجّلوا فعلاً بإجمالي الإنفاق الإعلاني. وقد طوبق الطلاب المسجلون مع الطلبات التي وصلت عبر الحملات، فلا يشمل جانب الإيرادات إلا الأسر التي جاءت من الإعلانات وأكملت التسجيل. واعتُمدت رسوم السنة الأولى لأنها المبلغ الذي تحصل عليه المدرسة فعلاً عن هذه الدفعة من الطلاب، لا توقعاً لما قد يدفعه الطالب خلال السنوات التالية.",
          },
          {
            en: "We did not use inquiry counts or the conversions reported by the ad platforms. A platform records a lead the moment a form is sent, and it has no knowledge of whether that family later enrolled. Measuring against confirmed enrollments and the fees attached to them means the result reflects revenue the school actually received, compared with every riyal spent on ads.",
            ar: "لم نعتمد على عدد الاستفسارات ولا على التحويلات التي تعرضها المنصات الإعلانية. فالمنصة تسجّل الطلب لحظة إرسال النموذج، ولا تعرف شيئاً عمّا إذا كانت الأسرة قد سجّلت لاحقاً أم لا. أما القياس على التسجيلات المؤكدة والرسوم المرتبطة بها فيعني أن النتيجة تعكس إيرادات حصلت عليها المدرسة فعلاً، مقارنةً بكل ريال صُرف على الإعلانات. وهو اختبار أدق من تكلفة الاستفسار، وأنفع عند تحديد ميزانية العام التالي.",
          },
        ],
      },
      {
        h: { en: "Questions to ask before a similar project", ar: "أسئلة تطرحها قبل مشروع مشابه" },
        p: [
          {
            en: "Schools that want a result like this can start by checking a few points before the next intake. Most of them are not about advertising at all, but about how inquiries are recorded and followed up. If the answers are unclear, the campaigns will be hard to judge, however well they are run.",
            ar: "المدارس التي تريد نتيجة مشابهة تستطيع أن تبدأ بمراجعة عدد من النقاط قبل فترة القبول القادمة. وأغلب هذه النقاط لا تتعلق بالإعلانات نفسها، بل بطريقة تسجيل الاستفسارات ومتابعتها داخل المدرسة. فإذا كانت الإجابات غير واضحة، سيصعب الحكم على الحملات مهما كانت إدارتها جيدة، وستبقى قرارات الميزانية قائمة على الانطباع لا على التسجيلات الفعلية.",
          },
        ],
        list: [
          { en: "Does every inquiry keep the campaign it came from?", ar: "هل يحتفظ كل استفسار بالحملة التي جاء منها؟" },
          { en: "Who follows up each inquiry, and how quickly?", ar: "من يتابع كل استفسار، وما مدى سرعة المتابعة؟" },
          { en: "Can the admissions team mark which inquiries enrolled?", ar: "هل يستطيع فريق القبول أن يحدد الاستفسارات التي انتهت بتسجيل فعلي؟" },
          { en: "Is there a page built for this intake, with current fees and dates?", ar: "هل توجد صفحة مخصصة لفترة القبول هذه، بالرسوم والمواعيد الحالية؟" },
          { en: "Are ads limited to families within reach of the school?", ar: "هل تقتصر الإعلانات على الأسر التي تسكن في نطاق يسمح لها بالوصول إلى المدرسة؟" },
        ],
      },
      {
        h: { en: "What this means for another school", ar: "ماذا يعني هذا لمدرسة أخرى" },
        p: [
          {
            en: "If your school or institute judges marketing by the number of inquiries, the first step is to connect those inquiries to enrollments. That usually takes a dedicated page for each intake, a lead record that keeps the source campaign, and a simple way for the admissions team to mark which leads enrolled. With that in place, budget can move toward the campaigns that bring students, not just questions. In a free audit we review how your enrollments are tracked today.",
            ar: "إذا كانت مدرستك أو معهدك يقيّم التسويق بعدد الاستفسارات، فالخطوة الأولى هي ربط هذه الاستفسارات بالتسجيلات. ويتطلب ذلك عادةً صفحة مخصصة لكل فترة قبول، وسجلاً للطلبات يحفظ الحملة التي جاء منها كل طلب، وطريقة بسيطة يحدد بها فريق القبول الطلبات التي انتهت بتسجيل. وعندها يمكن نقل الميزانية نحو الحملات التي تجلب طلاباً لا أسئلة فقط. وفي التحليل المجاني نراجع كيف تُتتبّع تسجيلاتكم اليوم.",
          },
        ],
      },
    ],
  },

  "drive-7": {
    sections: [
      {
        h: { en: "The starting point", ar: "نقطة البداية" },
        p: [
          {
            en: "Drive 7 is a car tinting and protection company with service centers. Its goal was to bring more booked customers to those centers and to know which ad platform pays off. Customers in this business rarely complete a purchase online. They see an ad, call or send a WhatsApp message to ask about prices and availability, and then book a visit. The sale happens at the service center, sometimes well after the first contact, which makes it hard to connect back to the ad.",
            ar: "درايف ٧ شركة تظليل وحماية سيارات لديها مراكز خدمة، وكان هدفها جلب عملاء أكثر يحجزون في هذه المراكز، ومعرفة المنصة الإعلانية الأكثر ربحاً. والعملاء في هذا النشاط نادراً ما يُتمّون الشراء عبر الإنترنت. فهم يشاهدون الإعلان، ثم يتصلون أو يرسلون رسالة واتساب للسؤال عن الأسعار والمواعيد المتاحة، ثم يحجزون زيارة. وتتم عملية البيع في مركز الخدمة، أحياناً بعد وقت من التواصل الأول، مما يجعل ربطها بالإعلان أمراً صعباً.",
          },
        ],
      },
      {
        h: { en: "Why service businesses lose track of their ads", ar: "لماذا تفقد شركات الخدمات أثر إعلاناتها" },
        p: [
          {
            en: "When most leads arrive by phone and WhatsApp, the ad platforms see very little. They record a click on the ad and perhaps a visit to the page, but not the conversation that followed or the booking that came out of it. Each platform then optimizes toward the signal it can see, which is usually clicks. Budgets end up following the cheapest clicks rather than the customers who actually book and pay.",
            ar: "عندما تصل أغلب الطلبات عبر الهاتف وواتساب، لا ترى المنصات الإعلانية إلا القليل. فهي تسجّل النقرة على الإعلان وربما زيارة الصفحة، لكنها لا ترى المحادثة التي تلت ذلك ولا الحجز الذي نتج عنها. ثم تُحسِّن كل منصة أداءها نحو الإشارة التي تستطيع رؤيتها، وهي النقرات في الغالب. وينتهي الأمر بأن تتبع الميزانية النقرات الأرخص بدلاً من العملاء الذين يحجزون ويدفعون فعلاً، دون أن ينتبه أحد إلى ذلك.",
          },
          {
            en: "Running on several platforms makes this harder. Each platform reports its own results in its own way, and none of them sees the others. A customer might notice the brand on one network, search for it later on another, and then call. Without a shared record of calls, messages and bookings, there is no fair way to compare the platforms or decide where the next riyal should go.",
            ar: "والعمل على أكثر من منصة يزيد الأمر صعوبة. فكل منصة تعرض نتائجها بطريقتها الخاصة، ولا ترى أياً من المنصات الأخرى. وقد يلاحظ العميل العلامة التجارية على شبكة، ثم يبحث عنها لاحقاً على شبكة أخرى، ثم يتصل. ومن دون سجل مشترك للاتصالات والرسائل والحجوزات، لا توجد طريقة عادلة لمقارنة المنصات أو تحديد أين يُصرف الريال التالي، فتفوز بالميزانية غالباً المنصة الأكثر سخاءً في نسب النتائج لنفسها.",
          },
        ],
      },
      {
        h: { en: "How the work was done", ar: "كيف نُفّذ العمل" },
        p: [
          {
            en: "We ran campaigns across four ad platforms and tracked the actions that matter in this business: phone calls, WhatsApp messages and bookings. Each of these was recorded and tied to its campaign, so every platform could be judged on the same basis. Budget was then shifted between platforms according to sales, not clicks. Retargeting was part of the service mix, keeping the brand in front of people who had shown interest but had not yet booked.",
            ar: "أدرنا حملات عبر أربع منصات إعلانية، وتتبعنا الإجراءات المهمة في هذا النشاط: الاتصالات الهاتفية ورسائل واتساب والحجوزات. وسُجّل كل منها ورُبط بحملته، بحيث تُقيَّم كل المنصات على الأساس نفسه. ثم وُزّعت الميزانية بين المنصات حسب المبيعات لا النقرات. وكانت إعادة الاستهداف جزءاً من الخدمات المقدمة، لإبقاء العلامة التجارية أمام من أبدوا اهتماماً ولم يحجزوا بعد، حتى يعودوا عندما يكونون جاهزين للحجز.",
          },
        ],
        list: [
          { en: "Call tracking that ties each call to the campaign that produced it", ar: "تتبع الاتصالات بحيث يُربط كل اتصال بالحملة التي جاءت به" },
          { en: "WhatsApp clicks and messages recorded with their source", ar: "تسجيل نقرات ورسائل واتساب مع مصدرها" },
          { en: "Bookings linked back to the contact that started them", ar: "ربط الحجوزات بالتواصل الذي بدأها" },
          { en: "Budget moved between the platforms based on the sales each one produced", ar: "نقل الميزانية بين المنصات حسب المبيعات التي حققتها كل منصة" },
        ],
      },
      {
        h: { en: "How the 10×+ figure was measured", ar: "كيف قيس رقم ×10+" },
        p: [
          {
            en: "The figure compares total sales attributed to the campaigns with total spend on the four platforms. Sales were attributed through the tracked calls, WhatsApp messages and bookings, each linked to the campaign that started it. Spend is the full amount paid to the four platforms, not the cost of the best one alone. Comparing total against total keeps the result honest: weaker campaigns are included in the spend, so the figure is not built from the best performers only.",
            ar: "يقارن هذا الرقم إجمالي المبيعات المنسوبة للحملات بإجمالي الإنفاق على المنصات الأربع. ونُسبت المبيعات عبر الاتصالات ورسائل واتساب والحجوزات المتتبعة، وكلٌّ منها مرتبط بالحملة التي بدأته. أما الإنفاق فهو كامل المبلغ المدفوع للمنصات الأربع، لا تكلفة أفضلها وحدها. ومقارنة الإجمالي بالإجمالي تُبقي النتيجة صادقة: فالحملات الأضعف داخلة في حساب الإنفاق، ولذلك لا يقوم الرقم على أفضل الحملات أداءً فقط.",
          },
          {
            en: "We did not add up the results each platform reported about itself. Those reports overlap, because more than one platform can claim the same customer, and they miss most phone and WhatsApp conversions entirely. Counting sales from the tracked contacts and bookings means each customer is counted once, against a spend figure that covers every platform used.",
            ar: "لم نجمع النتائج التي أعلنتها كل منصة عن نفسها. فهذه التقارير تتداخل، لأن أكثر من منصة قد تنسب العميل نفسه لنفسها، كما أنها تُغفل أغلب المحادثات الهاتفية ومحادثات واتساب تماماً. أما احتساب المبيعات من الاتصالات والحجوزات المتتبعة فيعني أن كل عميل يُحسب مرة واحدة، مقابل رقم إنفاق يشمل كل المنصات المستخدمة. وهذا ما يسمح بمعرفة المنصة الأكثر ربحاً، لا الاكتفاء بمعرفة أن الإعلانات ككل حققت نتيجة.",
          },
        ],
      },
      {
        h: { en: "Questions to ask before a similar project", ar: "أسئلة تطرحها قبل مشروع مشابه" },
        p: [
          {
            en: "Service businesses that want to judge their platforms the same way can start by answering a few questions. They are simple questions, but the answers decide whether budget can be moved with confidence or only by guesswork. If several answers are no, tracking comes before any change to the campaigns.",
            ar: "شركات الخدمات التي تريد تقييم منصاتها الإعلانية بالطريقة نفسها تستطيع أن تبدأ بعدد من الأسئلة. وهي أسئلة بسيطة، لكن إجاباتها تحدد ما إذا كان نقل الميزانية سيتم بثقة مبنية على بيانات، أم بالتخمين. فإذا كانت الإجابة عن عدد منها بالنفي، فإن إعداد التتبع يأتي أولاً قبل أي تغيير في الحملات أو في توزيع الميزانية بين المنصات.",
          },
        ],
        list: [
          { en: "Is every call from an ad recorded with its campaign?", ar: "هل يُسجَّل كل اتصال قادم من إعلان مع الحملة التي جاء منها؟" },
          { en: "Are WhatsApp clicks and conversations tracked, not just counted?", ar: "هل تُتتبَّع نقرات واتساب ومحادثاته وتُنسب لمصدرها، لا أن تُعدّ فقط؟" },
          { en: "Can a booking be traced back to the call or message that started it?", ar: "هل يمكن إرجاع كل حجز إلى الاتصال أو الرسالة التي بدأته؟" },
          { en: "Are all platforms judged on the same records, rather than on their own reports?", ar: "هل تُقيَّم كل المنصات على السجلات نفسها، لا على تقاريرها الخاصة؟" },
          { en: "Does the team know which missed calls came from paid ads?", ar: "هل يعرف الفريق أي الاتصالات الفائتة جاءت من الإعلانات المدفوعة؟" },
        ],
      },
      {
        h: { en: "What this means for a similar service business", ar: "ماذا يعني هذا لنشاط خدمي مشابه" },
        p: [
          {
            en: "If your customers call or message before they book, your ad reports are probably missing most of your results. The first fix is to record every call, WhatsApp message and booking with its source, so all platforms are judged on the same thing. Only then can budget move to the platforms that bring paying customers. This applies to service centers, clinics and other local businesses alike. In a free audit we check what your tracking records today and what it misses.",
            ar: "إذا كان عملاؤك يتصلون أو يراسلونك قبل أن يحجزوا، فالأرجح أن تقاريرك الإعلانية تُغفل معظم نتائجك. والإصلاح الأول هو تسجيل كل اتصال ورسالة واتساب وحجز مع مصدره، بحيث تُقيَّم كل المنصات على الشيء نفسه. وبعدها فقط يمكن نقل الميزانية إلى المنصات التي تجلب عملاء يدفعون. وينطبق هذا على مراكز الخدمة والعيادات والأنشطة المحلية الأخرى على حد سواء. وفي التحليل المجاني نراجع ما يسجّله التتبع لديك اليوم وما يفوته.",
          },
        ],
      },
    ],
  },

  "daleel-store": {
    sections: [
      {
        h: { en: "The starting point", ar: "نقطة البداية" },
        p: [
          {
            en: "Daleel Store sells digital cards online. Its goal was to grow monthly orders steadily, not in one-off spikes. That goal shapes the whole approach. Spikes are easy to produce with a large promotion or a burst of spending, and they usually fade as soon as the push stops. Steady growth means building demand that keeps coming back month after month, and checking each month whether the gains held or slipped back.",
            ar: "يبيع دليل ستور البطاقات الرقمية عبر الإنترنت، وكان هدفه تنمية الطلبات الشهرية بشكل مستمر لا بقفزات عابرة. وهذا الهدف يحدد طريقة العمل كلها. فالقفزات سهلة التحقيق بعرض ترويجي كبير أو بزيادة مفاجئة في الإنفاق، لكنها تتلاشى عادةً بمجرد توقف هذا الدفع. أما النمو المستمر فيعني بناء طلب يتجدد شهراً بعد شهر، والتحقق في كل شهر من أن المكاسب ثبتت ولم تتراجع، قبل اتخاذ أي قرار بالتوسع.",
          },
        ],
      },
      {
        h: { en: "Why steady growth is harder than a spike", ar: "لماذا النمو المستمر أصعب من القفزة" },
        p: [
          {
            en: "Digital products are bought quickly and compared easily. A shopper can find similar cards in other stores in moments, so price, trust and speed of delivery decide the sale. Many visitors look at a product and leave without ordering, often intending to come back later. If the store has no way to reach them again, that interest is lost, and the next month starts from zero, with new spending needed to find new visitors.",
            ar: "المنتجات الرقمية تُشترى بسرعة وتُقارن بسهولة. فالمتسوق يستطيع أن يجد بطاقات مشابهة في متاجر أخرى خلال لحظات، ولذلك يحسم البيعَ السعرُ والثقةُ وسرعةُ التسليم. وكثير من الزوار يشاهدون المنتج ويغادرون دون طلب، وفي نيتهم غالباً أن يعودوا لاحقاً. فإذا لم يكن لدى المتجر وسيلة للوصول إليهم مرة أخرى، ضاع هذا الاهتمام، وبدأ الشهر التالي من الصفر، مع الحاجة إلى إنفاق جديد للعثور على زوار جدد.",
          },
          {
            en: "Selling across several digital platforms adds a measurement problem. Each platform reports its own sales, and the same order can appear in more than one report. When the totals do not match the store's actual orders, it becomes hard to tell which campaigns are driving growth and which are only taking credit for it. Scaling the wrong campaign can produce a short spike that the store then cannot sustain, which is the opposite of the goal.",
            ar: "والبيع عبر عدة منصات رقمية يضيف مشكلة في القياس. فكل منصة تعرض مبيعاتها الخاصة، وقد يظهر الطلب نفسه في أكثر من تقرير. وعندما لا تتطابق الأرقام الإجمالية مع الطلبات الفعلية في المتجر، يصعب التمييز بين الحملات التي تقود النمو فعلاً والحملات التي تنسب النتائج لنفسها فقط. وتوسيع الحملة الخطأ قد يصنع قفزة قصيرة لا يستطيع المتجر الحفاظ عليها، وهذا عكس الهدف تماماً.",
          },
        ],
      },
      {
        h: { en: "How the work was done", ar: "كيف نُفّذ العمل" },
        p: [
          {
            en: "We ran campaigns across the store's digital platforms and brought back visitors who did not complete their order. Retargeting done well separates visitors by how far they went, from viewing a product to starting checkout, and gives each group a message suited to that step instead of the same ad for everyone. Results were reviewed regularly, and what worked was scaled, so growth came from campaigns that held up over time rather than from a single push.",
            ar: "أدرنا الحملات عبر المنصات الرقمية للمتجر، واستعدنا الزوار الذين لم يكملوا طلباتهم. وإعادة الاستهداف المتقنة تفصل الزوار حسب المرحلة التي وصلوا إليها، من مشاهدة المنتج حتى بدء الدفع، وتمنح كل مجموعة رسالة تناسب مرحلتها بدلاً من الإعلان نفسه للجميع. وكانت النتائج تُراجع دورياً، ويُوسَّع ما ينجح منها، بحيث يأتي النمو من حملات ثبت أداؤها مع الوقت لا من دفعة واحدة عابرة.",
          },
        ],
        list: [
          { en: "Separate audiences for product viewers, cart abandoners and checkout starters", ar: "شرائح منفصلة لمن شاهد المنتج ومن ترك السلة ومن بدأ الدفع" },
          { en: "A message and offer suited to each step", ar: "رسالة وعرض يناسبان كل مرحلة" },
          { en: "Frequency limits so returning ads do not tire the audience", ar: "حدود لتكرار الظهور حتى لا تُرهق الإعلانات الجمهور" },
          { en: "Regular reviews that compare orders month to month before scaling", ar: "مراجعات دورية تقارن الطلبات شهراً بشهر قبل التوسع" },
        ],
      },
      {
        h: { en: "How the 8× figure was measured", ar: "كيف قيس رقم ×8" },
        p: [
          {
            en: "The figure compares monthly orders with the month our work started. Orders here are the store's own orders, counted across all its digital platforms, not the purchases reported by the ad networks. The month we began serves as the baseline, and later months are compared with it. Counting orders rather than revenue keeps the comparison simple to check: a count of orders is not affected by changes in prices or in the mix of cards sold.",
            ar: "يقارن هذا الرقم الطلبات الشهرية بالشهر الذي بدأنا فيه العمل. والطلبات هنا هي طلبات المتجر نفسه، محسوبة عبر جميع منصاته الرقمية، لا المشتريات التي تعرضها الشبكات الإعلانية. ويُعد الشهر الذي بدأنا فيه نقطة الأساس، وتُقارن به الأشهر التالية. واحتساب عدد الطلبات بدلاً من الإيرادات يجعل المقارنة سهلة التحقق، لأن عدد الطلبات لا يتأثر بتغير الأسعار أو بتغير أنواع البطاقات المباعة.",
          },
          {
            en: "Platform-reported conversions were not used, because each network counts the sales it believes it influenced, and those claims overlap. A single order can appear in several reports. The store's order records count each purchase once. Comparing monthly totals with the starting month also tests the goal directly: growth that came from a single spike would show up as one strong month followed by a fall, not as orders that keep growing.",
            ar: "لم نعتمد على التحويلات التي تعرضها المنصات، لأن كل شبكة تحتسب المبيعات التي تعتقد أنها أثّرت فيها، وهذه الادعاءات تتداخل، فقد يظهر الطلب الواحد في عدة تقارير. أما سجلات الطلبات في المتجر فتحتسب كل عملية شراء مرة واحدة. كما أن مقارنة الإجمالي الشهري بشهر البداية تختبر الهدف مباشرة: فالنمو القائم على قفزة واحدة سيظهر شهراً قوياً يليه تراجع، لا طلبات تستمر في النمو.",
          },
        ],
      },
      {
        h: { en: "Questions to ask before a similar project", ar: "أسئلة تطرحها قبل مشروع مشابه" },
        p: [
          {
            en: "Stores that want growth that lasts can test their setup with a few questions. The answers show whether the store can tell real growth from a spike, and whether it has any way to bring back visitors who leave. If the answers are unclear, fixing measurement and retargeting usually comes before raising the budget.",
            ar: "المتاجر التي تريد نمواً يدوم تستطيع أن تختبر إعدادها الحالي بعدد من الأسئلة. وتُظهر الإجابات ما إذا كان المتجر قادراً على التمييز بين النمو الحقيقي والقفزة العابرة، وما إذا كانت لديه أي وسيلة لاستعادة الزوار الذين يغادرون دون طلب. فإذا كانت الإجابات غير واضحة، فإن إصلاح القياس وإعادة الاستهداف يأتي عادةً قبل رفع الميزانية الإعلانية.",
          },
        ],
        list: [
          { en: "Do the purchase totals in your ad platforms match the orders in your store?", ar: "هل تتطابق أرقام المشتريات في منصاتك الإعلانية مع الطلبات المسجلة في متجرك؟" },
          { en: "Is each order counted once, whichever platform it came from?", ar: "هل يُحتسب كل طلب مرة واحدة فقط، أياً كانت المنصة التي جاء منها؟" },
          { en: "Do visitors who left the cart see a different message from new visitors?", ar: "هل يشاهد من ترك السلة رسالة مختلفة عن الرسالة التي يشاهدها الزائر الجديد؟" },
          { en: "Do you compare each month's orders with earlier months before scaling?", ar: "هل تقارن طلبات كل شهر بالأشهر السابقة قبل أن تقرر التوسع؟" },
          { en: "Which campaigns would you cut first if the budget fell, and why?", ar: "أي الحملات ستوقفها أولاً إذا انخفضت الميزانية، ولماذا؟" },
        ],
      },
      {
        h: { en: "What this means for a similar store", ar: "ماذا يعني هذا لمتجر مشابه" },
        p: [
          {
            en: "If your store has had good months that did not last, the cause is often a reliance on new visitors with nothing in place to bring back the ones who left. Steady growth usually comes from a few things working together: campaigns judged on real orders, retargeting by step, and regular reviews that scale only what holds up. In a free audit we compare your platform reports with your actual orders and show where the gaps are.",
            ar: "إذا مرّت على متجرك أشهر جيدة لم تستمر، فالسبب غالباً هو الاعتماد على زوار جدد دون وسيلة لاستعادة من غادروا. والنمو المستمر يأتي عادةً من عدة عناصر تعمل معاً: حملات تُقيَّم بالطلبات الفعلية، وإعادة استهداف حسب المرحلة، ومراجعات دورية لا تُوسِّع إلا ما يثبت أداؤه. وفي التحليل المجاني نقارن تقارير المنصات لديك بطلباتك الفعلية، ونوضح أين توجد الفجوات وما الذي يمكن إصلاحه أولاً.",
          },
        ],
      },
    ],
  },
};

export const INDUSTRY_DEPTH: Record<IndustrySlug, IndustryDepth> = {
  ecommerce: {
    sections: [
      {
        h: { en: "Problems specific to online stores", ar: "مشاكل خاصة بالمتاجر الإلكترونية" },
        p: [
          {
            en: "Many stores in Saudi Arabia run on Salla or Zid, and those platforms make it easy to add a pixel in a few clicks. The difficulty is that a basic setup does not always send the full order value, may count the same purchase twice when a customer reloads the confirmation page, and can miss orders paid through some methods. The ad platform then learns from incomplete data, and the return it reports drifts away from what the store actually earned.",
            ar: "تعمل متاجر كثيرة في السعودية على سلة أو زد، وهذه المنصات تجعل إضافة البكسل أمراً سهلاً ببضع نقرات. لكن المشكلة أن الإعداد الأساسي لا يرسل دائماً القيمة الكاملة للطلب، وقد يحتسب عملية الشراء نفسها مرتين عندما يعيد العميل تحميل صفحة التأكيد، وقد يُغفل طلبات مدفوعة ببعض وسائل الدفع. فتتعلم المنصة الإعلانية من بيانات ناقصة، ويبتعد العائد الذي تعرضه شيئاً فشيئاً عمّا حققه المتجر فعلاً من إيرادات.",
          },
          {
            en: "Margins are the second issue. Return on ad spend looks the same whether it comes from a high-margin product or one sold close to cost, but the profit is very different. Promotions and discount codes add to this: they lift orders in the short term and can train customers to wait for the next offer. A store that scales campaigns on the reported return alone can grow sales while profit stays flat, and only notices when the month closes.",
            ar: "والمسألة الثانية هي هامش الربح. فالعائد على الإنفاق الإعلاني يبدو متساوياً سواء جاء من منتج بهامش ربح مرتفع أو من منتج يُباع قريباً من تكلفته، لكن الربح مختلف تماماً. وتزيد العروض وأكواد الخصم من ذلك، فهي ترفع الطلبات على المدى القصير، وقد تعوّد العملاء على انتظار العرض التالي. والمتجر الذي يوسّع حملاته بناءً على العائد المعلن وحده قد تنمو مبيعاته بينما يبقى ربحه ثابتاً، ولا يلاحظ ذلك إلا عند إغلاق حسابات الشهر.",
          },
        ],
      },
      {
        h: { en: "How we measure results for a store", ar: "كيف نقيس النتائج للمتجر" },
        p: [
          {
            en: "For an online store the measure is the order, as recorded in the store itself. We set up purchase tracking so that each order is sent to the ad platforms and to GA4 once, with its real value, and we compare those totals with the store's order records regularly. When the numbers diverge, we find out why before moving budget. Reports show spend, orders and return per channel, so decisions rest on orders the store can see in its own dashboard.",
            ar: "في المتجر الإلكتروني يكون المقياس هو الطلب كما يُسجَّل في المتجر نفسه. نُعد تتبع المشتريات بحيث يُرسَل كل طلب إلى المنصات الإعلانية وإلى GA4 مرة واحدة وبقيمته الحقيقية، ونقارن هذه الأرقام بسجلات الطلبات في المتجر بشكل دوري. وعندما تختلف الأرقام، نبحث عن السبب قبل نقل أي ميزانية. وتعرض التقارير الإنفاق والطلبات والعائد لكل قناة، لتقوم القرارات على طلبات يراها صاحب المتجر في لوحة التحكم الخاصة به.",
          },
        ],
        list: [
          { en: "Purchase events sent once per order, with the correct value", ar: "حدث شراء يُرسل مرة واحدة لكل طلب، بالقيمة الصحيحة" },
          { en: "Orders from every payment method recorded", ar: "تسجيل الطلبات من جميع وسائل الدفع" },
          { en: "Platform totals compared with the store's own order records", ar: "مقارنة أرقام المنصات بسجلات الطلبات في المتجر" },
          { en: "Product and category data available for reporting", ar: "توفر بيانات المنتجات والأقسام في التقارير" },
          { en: "Returns and cancellations accounted for when the return is calculated", ar: "احتساب المرتجعات والطلبات الملغاة عند حساب العائد على الإنفاق" },
          { en: "A regular check that every campaign points to the right products", ar: "مراجعة دورية للتأكد من أن كل حملة مرتبطة بالمنتجات الصحيحة" },
        ],
      },
      {
        h: { en: "An example from our work: Daleel Store", ar: "مثال من عملنا: دليل ستور" },
        p: [
          {
            en: "Daleel Store sells digital cards, and its goal was to grow monthly orders steadily rather than in one-off spikes. We ran campaigns across the store's digital platforms, brought back visitors who did not complete their order, and reviewed results regularly to scale what worked. Monthly orders grew to eight times the level of the month our work started, across all its digital platforms. The comparison uses the store's monthly orders against that starting month, not figures reported by the ad networks.",
            ar: "يبيع دليل ستور البطاقات الرقمية، وكان هدفه تنمية الطلبات الشهرية بشكل مستمر لا بقفزات عابرة. أدرنا الحملات عبر المنصات الرقمية للمتجر، واستعدنا الزوار الذين لم يكملوا طلباتهم، وراجعنا النتائج دورياً لتوسيع ما ينجح. ونمت الطلبات الشهرية إلى ثمانية أضعاف مستواها في الشهر الذي بدأنا فيه العمل، عبر جميع منصاته الرقمية. وتعتمد المقارنة على طلبات المتجر الشهرية مقابل شهر البداية، لا على الأرقام التي تعرضها الشبكات الإعلانية. وتشرح دراسة الحالة الكاملة طريقة القياس بالتفصيل.",
          },
        ],
      },
      {
        h: { en: "Common mistakes we see in this sector", ar: "أخطاء شائعة في هذا القطاع" },
        p: [
          {
            en: "The same mistakes come up again and again in online store advertising. None of them is hard to fix, but each one quietly moves budget toward the wrong campaigns. They are worth checking first in any store account, because the fix usually costs far less than the spend it protects.",
            ar: "تتكرر الأخطاء نفسها كثيراً في إعلانات المتاجر الإلكترونية. ولا يصعب إصلاح أي منها، لكن كل خطأ ينقل الميزانية بهدوء نحو الحملات الخطأ، دون أن يظهر ذلك بوضوح في التقارير الشهرية. ولذلك تستحق المراجعة أولاً في أي حساب إعلاني لمتجر، لأن تكلفة إصلاحها أقل بكثير عادةً من الإنفاق الإعلاني الذي تحميه كل شهر.",
          },
        ],
        list: [
          { en: "Judging campaigns on the return the platform reports, without checking it against store orders", ar: "تقييم الحملات بالعائد الذي تعرضه المنصة، دون مقارنته بطلبات المتجر الفعلية" },
          { en: "Sending all ad traffic to the homepage instead of the product or category in the ad", ar: "توجيه كل زيارات الإعلانات إلى الصفحة الرئيسية بدلاً من المنتج أو القسم المعروض في الإعلان" },
          { en: "Running the same ad for new visitors and for people who left a full cart", ar: "عرض الإعلان نفسه على الزائر الجديد وعلى من ترك سلة ممتلئة" },
        ],
      },
      {
        h: { en: "What a first conversation covers", ar: "ماذا يتناول الحديث الأول" },
        p: [
          {
            en: "A first conversation with a store usually covers the platform the store runs on, the channels in use today, and how orders are currently tracked. We ask which products and categories matter most for profit, how often promotions run, and what the store's own order reports show compared with the ad platforms. From there we can say where measurement needs fixing first, and whether the budget is enough to reach the goal. The free audit turns this into a written list of opportunities. We also ask what has been tried before and how it went, so the plan does not repeat work that already failed.",
            ar: "يتناول الحديث الأول مع المتجر عادةً المنصة التي يعمل عليها، والقنوات المستخدمة حالياً، وطريقة تتبع الطلبات اليوم. ونسأل عن المنتجات والأقسام الأهم من حيث الربح، وعن عدد مرات تشغيل العروض، وعمّا تُظهره تقارير الطلبات في المتجر مقارنةً بالمنصات الإعلانية. ومن هنا نستطيع أن نحدد أين يحتاج القياس إلى إصلاح أولاً، وهل الميزانية كافية للوصول إلى الهدف. ويحوّل التحليل المجاني ذلك إلى قائمة مكتوبة بالفرص المتاحة وأولوياتها. كما نسأل عمّا جُرّب من قبل وكيف كانت نتائجه، حتى لا تكرر الخطة عملاً سبق أن فشل، ولا تبدأ من الصفر فيما نجح بالفعل.",
          },
        ],
      },
    ],
  },

  "mobile-apps": {
    sections: [
      {
        h: { en: "Problems specific to app marketing", ar: "مشاكل خاصة بتسويق التطبيقات" },
        p: [
          {
            en: "App campaigns are easy to buy by the install, and that is where many go wrong. Install volume depends heavily on the bid and the placement, so a campaign can look efficient while bringing users who open the app once and never return. App store pages, device privacy settings and the delay between install and first purchase all make the path harder to follow than a website checkout. Without a measurement partner, each network fills the gaps with its own estimates.",
            ar: "من السهل شراء حملات التطبيقات على أساس التثبيت، وهنا يبدأ الخطأ في كثير من الأحيان. فعدد التثبيتات يعتمد بدرجة كبيرة على المزايدة ومكان ظهور الإعلان، وقد تبدو الحملة فعّالة بينما تجلب مستخدمين يفتحون التطبيق مرة واحدة ولا يعودون. كما أن صفحات المتاجر وإعدادات الخصوصية في الأجهزة والفاصل الزمني بين التثبيت وأول عملية شراء، كلها تجعل المسار أصعب في التتبع من الشراء عبر الموقع. ومن دون شريك قياس، تملأ كل شبكة هذه الفجوات بتقديراتها الخاصة.",
          },
          {
            en: "Apps also live alongside a website. Many users first meet a brand on the web, then install the app to order. If the two are measured separately, the web report shows a visitor who never bought and the app report shows an install with no source. Deep links that carry the user, and the campaign, from the ad or the site into the right screen of the app close that gap and shorten the path to the first purchase.",
            ar: "كما أن التطبيق يعمل عادةً إلى جانب موقع إلكتروني. فكثير من المستخدمين يتعرفون على العلامة التجارية عبر الموقع أولاً، ثم يثبّتون التطبيق ليطلبوا منه. وإذا قيس الاثنان كلٌّ على حدة، يُظهر تقرير الموقع زائراً لم يشترِ أبداً، ويُظهر تقرير التطبيق تثبيتاً بلا مصدر. والروابط العميقة التي تنقل المستخدم ومعه بيانات الحملة من الإعلان أو الموقع إلى الشاشة المناسبة داخل التطبيق تسد هذه الفجوة، وتختصر الطريق إلى أول عملية شراء.",
          },
        ],
      },
      {
        h: { en: "How we measure results for an app", ar: "كيف نقيس النتائج للتطبيق" },
        p: [
          {
            en: "For an app the measure is the paying user. As a certified Adjust partner, we set up Adjust so each install has one source and each purchase event carries its revenue. Campaigns are then read on revenue and on how many users come back, grouped by when they installed. That lets us compare channels fairly: not by how many users they bring, but by how much those users spend over time, and how many of them stay.",
            ar: "في التطبيقات يكون المقياس هو المستخدم الذي يدفع. وبصفتنا شريك Adjust معتمد، نُعد Adjust بحيث يكون لكل تثبيت مصدر واحد، ويحمل كل حدث شراء قيمته من الإيرادات. ثم تُقرأ الحملات بالإيرادات وبعدد المستخدمين الذين يعودون، مجمّعين حسب فترة التثبيت. وهذا يتيح مقارنة القنوات بعدل: لا بعدد المستخدمين الذين تجلبهم، بل بما ينفقه هؤلاء المستخدمون مع الوقت، وبعدد من يبقى منهم ويستمر في استخدام التطبيق.",
          },
        ],
        list: [
          { en: "Events for install, sign-up, first purchase and repeat purchase, with revenue values", ar: "أحداث للتثبيت والتسجيل وأول شراء وتكرار الشراء، مع قيم الإيرادات" },
          { en: "Partner links for each ad network, so every install has one source", ar: "روابط الشركاء لكل شبكة إعلانية، ليكون لكل تثبيت مصدر واحد" },
          { en: "Cohort reports showing retention and revenue per channel", ar: "تقارير الشرائح التي تعرض الاحتفاظ والإيرادات لكل قناة" },
          { en: "Re-engagement audiences for users who installed but have not purchased", ar: "شرائح لإعادة التفاعل مع المستخدمين الذين ثبّتوا التطبيق ولم يشتروا بعد" },
          { en: "Deep links tested from each ad and from the website into the app", ar: "اختبار الروابط العميقة من كل إعلان ومن الموقع إلى داخل التطبيق" },
        ],
      },
      {
        h: { en: "An example from our work: Tania Water", ar: "مثال من عملنا: مياه تانيا" },
        p: [
          {
            en: "Tania Water Company wanted to grow sales through its app and know exactly which campaigns bring paying customers. We set up sales tracking through Adjust from the ad to the purchase, ran campaigns judged on revenue rather than installs, and moved budget to the channels with the best measured return. The result was a 5.6× return on ad spend within a short period, calculated by matching revenue and ad spend per campaign in Adjust, so the return is measured, not estimated.",
            ar: "أرادت شركة تانيا للمياه زيادة مبيعاتها عبر تطبيقها، ومعرفة الحملات التي تجلب عملاء يدفعون بدقة. أعددنا تتبع المبيعات عبر Adjust من الإعلان حتى الشراء، وأدرنا حملات تُقيَّم بالإيرادات لا بعدد التثبيتات، ونقلنا الميزانية إلى القنوات ذات العائد المقاس الأعلى. وكانت النتيجة عائداً قدره ×5.6 على الإنفاق الإعلاني خلال فترة وجيزة، حُسب بمطابقة الإيرادات والإنفاق الإعلاني لكل حملة في Adjust، فالعائد مُقاس وليس تقديراً. وتشرح دراسة الحالة الكاملة طريقة القياس بالتفصيل.",
          },
        ],
      },
      {
        h: { en: "Common mistakes we see in this sector", ar: "أخطاء شائعة في هذا القطاع" },
        p: [
          {
            en: "App advertising has its own set of common mistakes. Each of them makes campaigns look better or worse than they really are, and leads the budget in the wrong direction. They are easy to miss, because the reports still look busy and the install numbers keep rising while revenue tells a different story.",
            ar: "لإعلانات التطبيقات أخطاؤها الشائعة الخاصة بها. وكل خطأ منها يجعل الحملات تبدو أفضل أو أسوأ مما هي عليه فعلاً، فيقود الميزانية في الاتجاه الخطأ، وقد يستمر ذلك طويلاً قبل أن ينتبه إليه أحد، لأن التقارير تبدو مزدحمة بالأرقام، وعدد التثبيتات يواصل الارتفاع بينما تحكي الإيرادات الفعلية داخل التطبيق قصة مختلفة تماماً.",
          },
        ],
        list: [
          { en: "Reporting success in installs while revenue goes unmeasured", ar: "قياس النجاح بعدد التثبيتات بينما تبقى الإيرادات دون قياس" },
          { en: "Adding up what each network reports, so the same user is counted more than once", ar: "جمع ما تعرضه كل شبكة، فيُحتسب المستخدم نفسه أكثر من مرة" },
          { en: "Sending ad traffic to the app store page when the user already has the app", ar: "توجيه زيارات الإعلانات إلى صفحة المتجر بينما التطبيق مثبّت لدى المستخدم أصلاً" },
        ],
      },
      {
        h: { en: "What a first conversation covers", ar: "ماذا يتناول الحديث الأول" },
        p: [
          {
            en: "A first conversation about an app covers how installs and purchases are measured today, which ad networks are running, and whether a measurement partner is already in place. We ask what a paying user looks like for your app, how long a new user usually takes to make a first purchase, and how the website and the app relate to each other. That tells us whether to start with measurement, with campaigns, or with both, and the free audit puts it in writing. We also ask what has been tried before and how it went, so the plan does not repeat work that already failed.",
            ar: "يتناول الحديث الأول حول التطبيق طريقة قياس التثبيتات والمشتريات اليوم، والشبكات الإعلانية المستخدمة، وهل يوجد شريك قياس مُعد بالفعل. ونسأل عن صفة المستخدم الذي يدفع في تطبيقك، وكم يستغرق المستخدم الجديد عادةً قبل أول عملية شراء، وكيف يرتبط الموقع بالتطبيق. ومن ذلك نعرف هل نبدأ بالقياس أم بالحملات أم بالاثنين معاً، ثم يضع التحليل المجاني ذلك كله في خطة مكتوبة واضحة يمكنك مراجعتها قبل أي التزام. كما نسأل عمّا جُرّب من قبل وكيف كانت نتائجه، حتى لا تكرر الخطة عملاً سبق أن فشل، ولا تبدأ من الصفر فيما نجح بالفعل.",
          },
        ],
      },
    ],
  },

  education: {
    sections: [
      {
        h: { en: "Problems specific to schools and education", ar: "مشاكل خاصة بالمدارس والتعليم" },
        p: [
          {
            en: "Education marketing runs on a calendar. Demand builds before each intake and drops once seats are filled, so campaigns that start late miss the families who decide early, and campaigns that run after registration closes waste budget. Each intake needs its own page and its own message, ready before demand peaks. A page left over from last year, with old fees or dates, costs trust at the moment a parent is comparing schools.",
            ar: "يسير التسويق التعليمي وفق تقويم واضح. فالطلب يتزايد قبل كل فترة قبول، ثم ينخفض بعد امتلاء المقاعد، ولذلك تفوّت الحملات التي تبدأ متأخرة الأسر التي تحسم قرارها مبكراً، بينما تهدر الحملات التي تستمر بعد إغلاق التسجيل ميزانيتها. وكل فترة قبول تحتاج صفحتها ورسالتها الخاصة، جاهزة قبل ذروة الطلب. والصفحة المتبقية من العام الماضي برسوم أو مواعيد قديمة تُضعف الثقة في اللحظة التي يقارن فيها ولي الأمر بين المدارس.",
          },
          {
            en: "The buyer is also not the student. For a school, parents decide, and they look at distance, fees, curriculum, values and how the school communicates. Institutes and training centers often deal with adult learners who compare course length and certification. In both cases the decision takes time and usually involves a call, a visit or a WhatsApp conversation before anyone enrolls, so the marketing has to support that whole path, not just the first click.",
            ar: "كما أن صاحب القرار ليس الطالب في الغالب. ففي المدارس يقرر أولياء الأمور، وهم ينظرون إلى المسافة والرسوم والمنهج والقيم وطريقة تواصل المدرسة معهم. أما المعاهد ومراكز التدريب فتتعامل غالباً مع متعلمين بالغين يقارنون مدة الدورة والشهادة التي تمنحها. وفي الحالتين يستغرق القرار وقتاً، ويمر عادةً باتصال أو زيارة أو محادثة واتساب قبل التسجيل، ولذلك يجب أن يدعم التسويق هذا المسار كاملاً، لا النقرة الأولى فقط.",
          },
        ],
      },
      {
        h: { en: "How we measure results in education", ar: "كيف نقيس النتائج في التعليم" },
        p: [
          {
            en: "In education the measure is the enrollment, not the inquiry. We record every lead with the campaign it came from and agree with the admissions team on a simple way to mark which leads enrolled. Revenue is then calculated from the fees of those enrolled students and compared with ad spend. This shows which campaigns bring students and which bring only questions, and it is the basis for moving budget while the intake is still open.",
            ar: "في التعليم يكون المقياس هو التسجيل لا الاستفسار. نسجّل كل طلب مع الحملة التي جاء منها، ونتفق مع فريق القبول على طريقة بسيطة لتحديد الطلبات التي انتهت بتسجيل فعلي. ثم تُحسب الإيرادات من رسوم الطلاب المسجلين وتُقارن بالإنفاق الإعلاني. وهذا يوضح أي الحملات تجلب طلاباً وأيها تجلب أسئلة فقط، وهو الأساس الذي نعتمد عليه في نقل الميزانية بين الحملات ما دامت فترة القبول مفتوحة.",
          },
        ],
        list: [
          { en: "The source campaign saved with every inquiry", ar: "حفظ الحملة المصدر مع كل استفسار" },
          { en: "A clear status for each lead: contacted, visited, enrolled or not", ar: "حالة واضحة لكل طلب: تم التواصل، تمت الزيارة، تم التسجيل أو لم يتم" },
          { en: "Fees of enrolled students compared with ad spend", ar: "مقارنة رسوم الطلاب المسجلين بالإنفاق الإعلاني" },
          { en: "A dedicated page for each intake, in Arabic and English", ar: "صفحة مخصصة لكل فترة قبول، بالعربية والإنجليزية" },
          { en: "Campaign results reviewed during the intake, not only after it ends", ar: "مراجعة نتائج الحملات أثناء فترة القبول نفسها، لا بعد انتهائها فقط" },
        ],
      },
      {
        h: { en: "An example from our work: Ghiras Al-Akhlaq", ar: "مثال من عملنا: غراس الأخلاق" },
        p: [
          {
            en: "Ghiras Al-Akhlaq is a private school that wanted to fill seats for the new school year and see which ads lead to real enrollments, not just inquiries. We built a dedicated enrollment landing page, ran paid campaigns aimed at parents in the school's area, and tracked each lead from the ad through to enrollment. First-year tuition revenue from enrolled students reached 5.2 times total ad spend. The figure is based on fees from actual enrollments, not on inquiries or platform-reported leads.",
            ar: "غراس الأخلاق مدرسة أهلية أرادت ملء المقاعد للعام الدراسي الجديد، ومعرفة الإعلانات التي تؤدي إلى تسجيل فعلي لا مجرد استفسارات. بنينا صفحة هبوط مخصصة للتسجيل، وأدرنا حملات مدفوعة موجهة لأولياء الأمور في نطاق المدرسة، وتتبعنا كل طلب من الإعلان حتى التسجيل. وبلغت إيرادات رسوم السنة الأولى من الطلاب المسجلين ×5.2 من إجمالي الإنفاق الإعلاني. ويقوم هذا الرقم على رسوم تسجيلات فعلية، لا على الاستفسارات ولا على الطلبات التي تعرضها المنصات. وتشرح دراسة الحالة الكاملة طريقة القياس بالتفصيل.",
          },
        ],
      },
      {
        h: { en: "Common mistakes we see in this sector", ar: "أخطاء شائعة في هذا القطاع" },
        p: [
          {
            en: "Schools and institutes tend to repeat a few mistakes from one intake to the next. Most of them come from treating an inquiry as the end of the process rather than the start. Fixing them rarely needs a bigger budget. It usually needs better records, earlier planning and a closer link between marketing and the admissions team.",
            ar: "تميل المدارس والمعاهد إلى تكرار عدد من الأخطاء من فترة قبول إلى أخرى. وأغلبها ينبع من التعامل مع الاستفسار على أنه نهاية المسار، بينما هو في الحقيقة بدايته فقط. وإصلاحها نادراً ما يحتاج إلى ميزانية أكبر، بل يحتاج عادةً إلى سجلات أدق، وتخطيط أبكر، وتواصل أوثق بين فريق التسويق وفريق القبول.",
          },
        ],
        list: [
          { en: "Counting inquiries as the result and never checking how many enrolled", ar: "اعتبار الاستفسارات هي النتيجة، دون التحقق من عدد من سجّلوا فعلاً" },
          { en: "Starting campaigns after many families have already chosen a school", ar: "بدء الحملات بعد أن تكون أسر كثيرة قد اختارت مدرستها بالفعل" },
          { en: "Using one general page for every grade, program and intake", ar: "استخدام صفحة عامة واحدة لكل الصفوف والبرامج وفترات القبول" },
          { en: "Targeting a whole city when families mostly come from nearby districts", ar: "استهداف مدينة كاملة بينما تأتي الأسر في الغالب من الأحياء القريبة" },
        ],
      },
      {
        h: { en: "What a first conversation covers", ar: "ماذا يتناول الحديث الأول" },
        p: [
          {
            en: "A first conversation with a school or institute covers the next intake and when registration opens, how inquiries arrive today, and how the admissions team records them. We ask which grades or programs have seats to fill, the area the school draws families from, and whether there is already a page built for enrollment. From that we can plan the page, the campaigns and the tracking in time for the intake, and the free audit sets it out in writing. We also ask what has been tried before and how it went, so the plan does not repeat work that already failed.",
            ar: "يتناول الحديث الأول مع المدرسة أو المعهد فترة القبول القادمة وموعد فتح التسجيل، وكيف تصل الاستفسارات اليوم، وكيف يسجّلها فريق القبول. ونسأل عن الصفوف أو البرامج التي فيها مقاعد شاغرة، والنطاق الجغرافي الذي تأتي منه الأسر، وهل توجد صفحة مخصصة للتسجيل بالفعل. ومن ذلك نخطط للصفحة والحملات والتتبع في الوقت المناسب قبل فترة القبول، ثم يضع التحليل المجاني ذلك كله في خطة مكتوبة واضحة. كما نسأل عمّا جُرّب من قبل وكيف كانت نتائجه، حتى لا تكرر الخطة عملاً سبق أن فشل، ولا تبدأ من الصفر فيما نجح بالفعل.",
          },
        ],
      },
    ],
  },

  services: {
    sections: [
      {
        h: { en: "Problems specific to service businesses and clinics", ar: "مشاكل خاصة بشركات الخدمات والعيادات" },
        p: [
          {
            en: "Service businesses sell through conversation. A customer sees an ad, calls or sends a WhatsApp message to ask about price and availability, and books if the answer is good. Most of this happens outside the website, so the ad platforms never see it. They optimize toward clicks and page visits instead, and budget follows the cheapest clicks. The business sees the phone ringing but cannot say which campaign made it ring, or which platform deserves more budget.",
            ar: "شركات الخدمات تبيع عبر المحادثة. فالعميل يشاهد الإعلان، ثم يتصل أو يرسل رسالة واتساب يسأل فيها عن السعر والمواعيد المتاحة، ويحجز إذا أقنعه الرد. ومعظم ذلك يحدث خارج الموقع الإلكتروني، فلا تراه المنصات الإعلانية أبداً. وبدلاً من ذلك تُحسِّن أداءها نحو النقرات وزيارات الصفحات، فتتبع الميزانية النقرات الأرخص. ويرى صاحب النشاط الهاتف يرن، لكنه لا يستطيع أن يحدد الحملة التي جعلته يرن، ولا المنصة التي تستحق ميزانية أكبر.",
          },
          {
            en: "How the lead is handled matters as much as the ad. A missed call or a slow WhatsApp reply can lose a customer the campaign already paid for, and the ad report will never show it. Local search adds another layer: many customers look on Google Maps for a service nearby, and an incomplete profile with few reviews sends them to a competitor. Clinics face the same pattern, with extra care needed in how medical services are advertised.",
            ar: "وطريقة التعامل مع الطلب لا تقل أهمية عن الإعلان نفسه. فالاتصال الفائت أو الرد المتأخر على واتساب قد يُضيّع عميلاً دفعت الحملة ثمن الوصول إليه، ولن يظهر ذلك في أي تقرير إعلاني. ويضيف البحث المحلي طبقة أخرى، فكثير من العملاء يبحثون في خرائط قوقل عن خدمة قريبة منهم، والملف غير المكتمل أو قليل المراجعات يرسلهم إلى المنافس. وتواجه العيادات النمط نفسه، مع حاجة إلى عناية أكبر في طريقة الإعلان عن الخدمات الطبية.",
          },
        ],
      },
      {
        h: { en: "How we measure results for a service business", ar: "كيف نقيس النتائج لشركات الخدمات" },
        p: [
          {
            en: "For a service business the measure is the booking and the sale that follows it. We track calls and WhatsApp messages from each campaign, record bookings with their source, and compare sales from those bookings with ad spend on each platform. Calls and messages are also reviewed for quality, so a campaign that brings many short or irrelevant calls is not mistaken for a good one. Every platform is judged on the same records.",
            ar: "في شركات الخدمات يكون المقياس هو الحجز والبيع الذي يليه. نتتبع الاتصالات ورسائل واتساب القادمة من كل حملة، ونسجّل الحجوزات مع مصدرها، ونقارن المبيعات الناتجة عن هذه الحجوزات بالإنفاق الإعلاني على كل منصة. كما نراجع جودة الاتصالات والرسائل، حتى لا تُعد الحملة التي تجلب اتصالات قصيرة أو غير ذات صلة حملة جيدة لمجرد كثرة اتصالاتها. وتُقيَّم كل منصة على السجلات نفسها، لا على ما تعلنه هي عن نفسها.",
          },
        ],
        list: [
          { en: "Call tracking per campaign", ar: "تتبع الاتصالات لكل حملة" },
          { en: "WhatsApp clicks and messages recorded with their source", ar: "تسجيل نقرات ورسائل واتساب مع مصدرها" },
          { en: "Bookings recorded with the campaign that brought them", ar: "تسجيل الحجوزات مع الحملة التي جاءت بها" },
          { en: "Google Business Profile calls and direction requests reviewed", ar: "مراجعة الاتصالات وطلبات الاتجاهات من الملف التجاري في قوقل" },
          { en: "Missed calls and slow replies flagged for the team", ar: "تنبيه الفريق إلى الاتصالات الفائتة والردود المتأخرة على الرسائل" },
          { en: "Bookings that turned into sales separated from those that did not", ar: "فصل الحجوزات التي تحولت إلى مبيعات عن تلك التي لم تتحول" },
        ],
      },
      {
        h: { en: "An example from our work: Drive 7", ar: "مثال من عملنا: درايف ٧" },
        p: [
          {
            en: "Drive 7 is a car tinting and protection company that wanted more booked customers at its service centers and to know which platform pays off. We ran campaigns across four ad platforms, tracked calls, WhatsApp messages and bookings, and shifted budget between platforms based on sales, not clicks. Total sales attributed to the campaigns came to more than ten times total spend on the four platforms, counted from tracked contacts and bookings rather than from the platforms' own reports.",
            ar: "درايف ٧ شركة تظليل وحماية سيارات أرادت جلب عملاء أكثر يحجزون في مراكز الخدمة، ومعرفة المنصة الأكثر ربحاً. أدرنا حملات عبر أربع منصات إعلانية، وتتبعنا الاتصالات ورسائل واتساب والحجوزات، ووزّعنا الميزانية بين المنصات حسب المبيعات لا النقرات. وتجاوز إجمالي المبيعات المنسوبة للحملات عشرة أضعاف إجمالي الإنفاق على المنصات الأربع، محسوباً من الاتصالات والحجوزات المتتبعة لا من تقارير المنصات نفسها. وتشرح دراسة الحالة الكاملة طريقة القياس بالتفصيل.",
          },
        ],
      },
      {
        h: { en: "Common mistakes we see in this sector", ar: "أخطاء شائعة في هذا القطاع" },
        p: [
          {
            en: "Service businesses and clinics often make the same few mistakes with paid ads. Each one hides where bookings really come from, so budget stays where it is instead of moving to what works. Most of them can be fixed with tracking and a few changes in how the team handles incoming calls and messages.",
            ar: "كثيراً ما تقع شركات الخدمات والعيادات في الأخطاء نفسها مع الإعلانات المدفوعة. وكل خطأ منها يُخفي المصدر الحقيقي للحجوزات، فتبقى الميزانية في مكانها بدلاً من أن تنتقل إلى ما ينجح فعلاً. ويمكن إصلاح معظمها بإعداد التتبع، وببعض التغييرات في طريقة تعامل الفريق مع الاتصالات والرسائل الواردة، دون الحاجة إلى زيادة الميزانية.",
          },
        ],
        list: [
          { en: "Optimizing campaigns for clicks because calls and messages are not tracked", ar: "تحسين الحملات على النقرات لأن الاتصالات والرسائل غير متتبعة" },
          { en: "Counting every call as a lead, including short or irrelevant ones", ar: "احتساب كل اتصال طلباً، بما في ذلك الاتصالات القصيرة أو غير ذات الصلة" },
          { en: "Leaving the Google Maps profile incomplete while paying for ads in the same area", ar: "ترك الملف في خرائط قوقل غير مكتمل مع الدفع مقابل إعلانات في المنطقة نفسها" },
        ],
      },
      {
        h: { en: "What a first conversation covers", ar: "ماذا يتناول الحديث الأول" },
        p: [
          {
            en: "A first conversation with a service business or clinic covers how customers reach you today, whether by call, WhatsApp, walk-in or online booking, and who answers them. We ask which services bring the most value, which areas you serve, and how bookings are recorded. We also look at your Google Maps profile. We also ask what has been tried before and how it went, so the plan does not repeat work that already failed. From that we can tell what tracking is missing and where budget is likely wasted, and the free audit sets out the next steps in writing.",
            ar: "يتناول الحديث الأول مع شركة الخدمات أو العيادة الطرق التي يصل بها العملاء إليكم اليوم، سواء بالاتصال أو واتساب أو الزيارة المباشرة أو الحجز عبر الإنترنت، ومن يتولى الرد عليهم. ونسأل عن الخدمات الأعلى قيمة، والمناطق التي تخدمونها، وطريقة تسجيل الحجوزات. كما نراجع ملفكم في خرائط قوقل. كما نسأل عمّا جُرّب من قبل وكيف كانت نتائجه، حتى لا تكرر الخطة عملاً سبق أن فشل، ولا تبدأ من الصفر فيما نجح بالفعل. ومن ذلك نحدد ما ينقص التتبع، وأين يُهدر جزء من الميزانية على الأرجح، ثم يضع التحليل المجاني الخطوات التالية في خطة مكتوبة.",
          },
        ],
      },
    ],
  },
};
