// Blog articles, batch 2: GA4 purchase tracking, landing page conversion fixes, Arabic SEO.
// Examples in these articles are hypothetical; OGP case facts are quoted exactly as in data.ts.
import type { Article } from "../content-types";

export const ARTICLES_2: Article[] = [
  // 1. GA4 + GTM purchase tracking checklist
  {
    slug: "ga4-tracking-checklist-for-online-stores",
    category: "conversion-tracking",
    date: "2026-12-02",
    title: {
      en: "GA4 purchase tracking checklist for Saudi online stores on Salla, Zid and custom builds",
      ar: "قائمة فحص تتبع المشتريات في GA4 للمتاجر السعودية على سلة وزد والمتاجر المبرمجة خصيصاً",
    },
    metaTitle: {
      en: "GA4 Purchase Tracking Checklist for Saudi Stores",
      ar: "قائمة فحص تتبع المشتريات في GA4 للمتاجر السعودية",
    },
    description: {
      en: "A GA4 and GTM checklist for Salla, Zid and custom stores: ecommerce events, SAR values, deduplication, Meta CAPI, consent and checks against real orders.",
      ar: "قائمة فحص عملية لإعداد GA4 وGTM في متاجر سلة وزد والمتاجر الخاصة: أحداث التجارة الإلكترونية، والقيمة بالريال، ومنع التكرار، وواجهة ميتا، والموافقة.",
    },
    lead: {
      en: "If GA4 shows 40 sales for yesterday and your store dashboard shows 55, every budget decision built on that report is shaky. This checklist covers what we check first on a Saudi online store, in the order we check it.",
      ar: "إذا عرض GA4 أربعين عملية بيع ليوم أمس بينما تعرض لوحة متجرك خمساً وخمسين، فكل قرار ميزانية مبني على هذا التقرير يقف على أرض هشة. تجمع هذه القائمة ما نفحصه أولاً في أي متجر سعودي، بالترتيب الذي نفحصه به.",
    },
    sections: [
      {
        h: { en: "Start with a short tracking plan", ar: "ابدأ بخطة تتبع قصيرة" },
        p: [
          {
            en: "Before opening Google Tag Manager, list what to measure and where each number comes from. For most stores the list is short: product views, add to cart, checkout start, the payment step and the purchase. Add any action that matters to your business, such as a WhatsApp click for a store that closes part of its sales in chat.",
            ar: "قبل أن تفتح Google Tag Manager، دوّن ما تحتاج إلى قياسه ومن أين يأتي كل رقم. القائمة قصيرة في معظم المتاجر: مشاهدة المنتج، والإضافة إلى السلة، وبدء الدفع، وخطوة الدفع، ثم الشراء. أضف إليها أي إجراء يهم نشاطك، مثل النقر على زر واتساب إذا كان متجرك يُتم جزءاً من مبيعاته عبر المحادثة.",
          },
          {
            en: "Then decide which system is the source of truth for each number. For orders and revenue, the store backend (Salla, Zid or your own database) is always the reference. GA4 and the ad platforms are measurement tools. They will never match the store to the last riyal, and the goal is a small, stable gap that you can explain, not a perfect match.",
            ar: "ثم حدد أي نظام هو المرجع لكل رقم. في الطلبات والإيرادات يبقى نظام المتجر نفسه (سلة أو زد أو قاعدة بياناتك الخاصة) هو المرجع دائماً. أما GA4 والمنصات الإعلانية فهي أدوات قياس، ولن تتطابق مع المتجر حتى آخر ريال. الهدف فجوة صغيرة وثابتة تستطيع تفسيرها، لا تطابق كامل.",
          },
        ],
        list: [
          {
            en: "The list of events you will track and the page or step where each one fires.",
            ar: "قائمة الأحداث التي ستتبعها، والصفحة أو الخطوة التي يُطلق فيها كل حدث.",
          },
          {
            en: "Who owns the GTM container, the GA4 property and the ad accounts. Keep them under a company account, not a personal email.",
            ar: "من يملك حاوية GTM وخاصية GA4 والحسابات الإعلانية. يجب أن تكون تحت حساب الشركة، لا تحت البريد الشخصي لمستقل.",
          },
        ],
      },
      {
        h: { en: "Ecommerce events in GA4: exact names and parameters", ar: "أحداث التجارة الإلكترونية في GA4: الأسماء والمعاملات بدقة" },
        p: [
          {
            en: "GA4 has a recommended set of ecommerce events, and its monetization reports only fill in when you use the exact names and parameters. Custom names such as order_done will be recorded but will not fill those reports.",
            ar: "لدى GA4 مجموعة أحداث موصى بها للتجارة الإلكترونية، ولا تمتلئ تقارير الإيرادات فيه إلا إذا استخدمت الأسماء والمعاملات نفسها بالضبط. الأسماء المخصصة مثل order_done ستُسجَّل، لكنها لن تملأ تلك التقارير.",
          },
          {
            en: "On Salla and Zid, check what the built-in integration already sends before you add tags of your own. The events they send depend on the integration and its version. Open GTM Preview mode or GA4 DebugView, place a test order, and read what actually fires. On a custom build, ask your developer to push these events into the data layer with order details taken from the backend, not copied from the text on the page.",
            ar: "في سلة وزد، افحص ما يرسله التكامل الجاهز قبل أن تضيف وسومك الخاصة. وتختلف الأحداث المرسلة بحسب التكامل وإصداره. افتح وضع المعاينة (Preview) في GTM أو شاشة DebugView في GA4، ونفّذ طلباً تجريبياً، واقرأ ما يُطلق فعلاً. وفي المتجر المبرمج خصيصاً، اطلب من المبرمج إرسال هذه الأحداث إلى طبقة البيانات بتفاصيل الطلب القادمة من الخادم، لا المنسوخة من نصوص الصفحة.",
          },
        ],
        list: [
          {
            en: "view_item on the product page, with an items array: item_id, item_name, price and quantity.",
            ar: "view_item في صفحة المنتج، مع مصفوفة items تحتوي item_id وitem_name وprice وquantity.",
          },
          { en: "add_to_cart and remove_from_cart.", ar: "add_to_cart وremove_from_cart." },
          { en: "begin_checkout when the checkout opens.", ar: "begin_checkout عند فتح صفحة الدفع." },
          {
            en: "add_shipping_info and add_payment_info for the checkout steps, which show where buyers stop.",
            ar: "add_shipping_info وadd_payment_info لخطوات الدفع، وهما يكشفان أين يتوقف المشترون.",
          },
          {
            en: "purchase on confirmation, with transaction_id, value, currency, tax, shipping and items. Mark it as a key event (formerly a conversion) and import it into Google Ads.",
            ar: "purchase عند تأكيد الطلب، مع transaction_id وvalue وcurrency وtax وshipping وitems. اجعله حدثاً رئيسياً (key event، أي التحويل سابقاً) واستورده إلى إعلانات قوقل.",
          },
        ],
      },
      {
        h: { en: "Purchase value and currency: SAR, VAT and shipping", ar: "قيمة الشراء والعملة: الريال والضريبة والشحن" },
        p: [
          {
            en: "The currency parameter must be the ISO code SAR on every purchase event. Without it, GA4 cannot calculate revenue correctly, and a wrong code (for example USD left over from a theme default) converts your sales at the wrong rate. Check that the property's reporting currency is set to Saudi riyal as well.",
            ar: "يجب أن تكون قيمة معامل currency هي الرمز SAR في كل حدث شراء. بدونه لا يستطيع GA4 حساب الإيرادات بشكل صحيح، والرمز الخاطئ (مثل USD المتبقي من إعدادات القالب الافتراضية) يحوّل مبيعاتك بسعر صرف خاطئ. وتأكد كذلك أن عملة التقارير في إعدادات الخاصية هي الريال السعودي.",
          },
          {
            en: "Then decide what value means and keep it the same everywhere: product subtotal after discounts, with or without the 15% VAT, with or without shipping. GA4, Google Ads, Meta and your finance reports should all use one definition, or their return on ad spend figures cannot be compared. A common choice is to send revenue excluding VAT and shipping as value, and to send tax and shipping as their own parameters.",
            ar: "ثم حدد ماذا تعني القيمة (value) والتزم بالتعريف نفسه في كل مكان: مجموع المنتجات بعد الخصم، مع ضريبة القيمة المضافة 15% أو بدونها، ومع الشحن أو بدونه. يجب أن يستخدم GA4 وإعلانات قوقل وميتا وتقاريرك المالية تعريفاً واحداً، وإلا فلن تستطيع مقارنة أرقام العائد على الإنفاق الإعلاني فيها. من الخيارات الشائعة إرسال الإيراد دون الضريبة والشحن في value، وإرسال الضريبة والشحن في معاملاتهما المستقلة.",
          },
          {
            en: "Also watch for values sent as text, with Arabic-Indic digits or separators, such as ١٬٢٥٠ or “1,250 SAR”. The value must be a plain number such as 1250.",
            ar: "وانتبه أيضاً للقيم المرسلة كنص، أو بالأرقام الهندية، أو مع فواصل، مثل ١٬٢٥٠ أو «1,250 ر.س». يجب أن تكون القيمة رقماً مجرداً مثل 1250.",
          },
        ],
      },
      {
        h: { en: "Deduplication: count each order once", ar: "منع التكرار: احسب كل طلب مرة واحدة" },
        p: [
          {
            en: "Duplicate purchases are a frequent reason GA4 shows more revenue than the store. The usual causes are a confirmation page that reloads, a customer who returns to it from an email link, a platform integration and a GTM tag that both send purchase, or a hard-coded gtag snippet left in the theme after the move to GTM.",
            ar: "تكرار المشتريات سبب متكرر لظهور إيرادات في GA4 أعلى من المتجر. وأشهر الأسباب: صفحة تأكيد يُعاد تحميلها، أو عميل يعود إليها من رابط في البريد، أو تكامل المنصة ووسم في GTM يرسلان حدث الشراء معاً، أو كود gtag مثبت يدوياً في القالب بقي بعد الانتقال إلى GTM.",
          },
          {
            en: "Payment redirects create the opposite problem. Mada, Apple Pay, card 3-D Secure and buy-now-pay-later providers such as Tabby and Tamara can send the buyer to another domain and back. If the buyer closes the tab before returning, the browser purchase tag never fires. Add these payment domains to the unwanted referrals list in GA4 as well, so a sale is not credited to the payment provider instead of the ad.",
            ar: "وتُحدث تحويلات الدفع المشكلة المعاكسة. فمدى وApple Pay والتحقق الثلاثي للبطاقات (3-D Secure) وخدمات الشراء الآن والدفع لاحقاً مثل تابي وتمارا قد تنقل المشتري إلى نطاق آخر ثم تعيده. فإذا أغلق المشتري الصفحة قبل العودة، لا يُطلق وسم الشراء في المتصفح أبداً. أضف نطاقات الدفع هذه إلى قائمة الإحالات غير المرغوب فيها في GA4، حتى لا تُنسب عملية البيع إلى مزود الدفع بدلاً من الإعلان.",
          },
        ],
        list: [
          {
            en: "Send a unique transaction_id with every purchase, using the store order number. GA4 uses it to drop repeated purchases with the same ID, but treat that as a safety net, not a fix.",
            ar: "أرسل transaction_id فريداً مع كل عملية شراء، واستخدم فيه رقم الطلب في المتجر. يستخدمه GA4 لاستبعاد المشتريات المكررة بالمعرّف نفسه، لكن اعتبر ذلك شبكة أمان لا حلاً.",
          },
          {
            en: "Fire purchase from one source only: either the platform integration or your GTM tag.",
            ar: "أطلق حدث الشراء من مصدر واحد فقط: إما تكامل المنصة وإما وسم GTM الخاص بك.",
          },
          {
            en: "On a custom build, record that the order was tracked, in a cookie or in the backend, so a reload does not send it again.",
            ar: "في المتجر المبرمج خصيصاً، سجّل أن الطلب قد تُتبّع، في ملف تعريف ارتباط أو في الخادم، حتى لا يُرسل مرة أخرى عند إعادة التحميل.",
          },
        ],
      },
      {
        h: { en: "Meta Conversions API and server-side tagging", ar: "واجهة التحويلات من ميتا والتتبع من جهة الخادم" },
        p: [
          {
            en: "Browser tags lose data to ad blockers, browser privacy limits and closed tabs. Sending the purchase from the server as well closes part of that gap. For Meta this is the Conversions API (CAPI). For GA4 and Google Ads it is usually a server-side Google Tag Manager container, together with enhanced conversions. Salla and Zid may offer a built-in CAPI connection, which is the simplest route; a custom store can send events from its backend or through server-side GTM. TikTok and Snapchat have their own server APIs that work on the same principle.",
            ar: "تفقد الوسوم في المتصفح جزءاً من البيانات بسبب مانعات الإعلانات وقيود الخصوصية في المتصفحات والصفحات التي تُغلق مبكراً. وإرسال حدث الشراء من الخادم أيضاً يسد جزءاً من هذه الفجوة. في ميتا يتم ذلك عبر واجهة التحويلات (Conversions API أو CAPI). وفي GA4 وإعلانات قوقل يتم عادة عبر حاوية GTM من جهة الخادم مع التحويلات المحسّنة (enhanced conversions). قد توفر سلة وزد ربطاً جاهزاً مع CAPI، وهو أبسط طريق، أما المتجر المبرمج خصيصاً فيرسل الأحداث من خادمه أو عبر GTM من جهة الخادم. ولدى تيك توك وسناب شات واجهات خادم خاصة بهما تعمل بالمبدأ نفسه.",
          },
          {
            en: "When the same purchase arrives from both the pixel and the server, Meta removes the duplicate only if both carry the same event name and the same event_id. Use the order number, or a value built from it, as the event_id in both. Then open Events Manager and check deduplication and Event Match Quality. Hashed email and phone number (with the 966 country code) help Meta match the purchase to a person. Use the Test Events tool before going live.",
            ar: "عندما يصل حدث الشراء نفسه من البكسل ومن الخادم، لا تحذف ميتا النسخة المكررة إلا إذا حمل الاثنان اسم الحدث نفسه وقيمة event_id نفسها. استخدم رقم الطلب، أو قيمة مبنية عليه، كقيمة event_id في الحالتين. ثم افتح مدير الأحداث (Events Manager) وتحقق من إزالة التكرار ومن جودة مطابقة الأحداث (Event Match Quality). فالبريد الإلكتروني ورقم الجوال المشفّران (مع رمز الدولة 966) يساعدان ميتا على ربط عملية الشراء بشخص محدد. وجرّب كل شيء بأداة اختبار الأحداث (Test Events) قبل التشغيل الفعلي.",
          },
        ],
      },
      {
        h: { en: "Consent and privacy under the Saudi PDPL", ar: "الموافقة والخصوصية وفق نظام حماية البيانات الشخصية" },
        p: [
          {
            en: "Saudi Arabia's Personal Data Protection Law (PDPL) is in force, and enforcement began in September 2024. It covers data such as names, phone numbers and email addresses, which is exactly what CAPI and enhanced conversions send. Treat this section as a practical checklist, not legal advice, and have your privacy policy reviewed by a lawyer.",
            ar: "نظام حماية البيانات الشخصية في السعودية نافذ، وبدأ تطبيقه الإلزامي في سبتمبر 2024. وهو يشمل بيانات مثل الأسماء وأرقام الجوال وعناوين البريد الإلكتروني، وهي بالضبط ما ترسله واجهة CAPI والتحويلات المحسّنة. تعامل مع هذا القسم كقائمة فحص عملية لا كاستشارة قانونية، واطلب من محامٍ مراجعة سياسة الخصوصية لديك.",
          },
        ],
        list: [
          {
            en: "A clear privacy policy in Arabic and English that names the analytics and advertising tools you use.",
            ar: "سياسة خصوصية واضحة بالعربية والإنجليزية تذكر أدوات التحليلات والإعلانات التي تستخدمها.",
          },
          {
            en: "A consent banner that lets visitors accept or refuse non-essential tracking, and tags that respect the choice. Google Consent Mode v2 passes that choice to GA4 and Google Ads.",
            ar: "شريط موافقة يتيح للزائر قبول التتبع غير الضروري أو رفضه، ووسوم تحترم اختياره. ووضع الموافقة الإصدار الثاني من قوقل (Consent Mode v2) ينقل هذا الاختيار إلى GA4 وإعلانات قوقل.",
          },
          {
            en: "Customer data sent to ad platforms only in hashed form, and only where your policy covers it.",
            ar: "بيانات العملاء لا تُرسل إلى المنصات الإعلانية إلا مشفّرة، وفي الحدود التي تغطيها سياستك.",
          },
        ],
      },
      {
        h: { en: "Check GA4 against store orders every week", ar: "قارن GA4 بطلبات المتجر كل أسبوع" },
        p: [
          {
            en: "Tracking breaks quietly. A theme update removes the data layer, a new payment method skips the confirmation page, an app adds a second purchase tag. A short weekly check catches it.",
            ar: "يتعطل التتبع بصمت. تحديث للقالب يحذف طبقة البيانات، أو طريقة دفع جديدة تتجاوز صفحة التأكيد، أو تطبيق يضيف وسم شراء ثانياً. والمراجعة الأسبوعية القصيرة تكشف ذلك.",
          },
          {
            en: "Take a hypothetical store with 200 orders in a week and 170 purchases in GA4, a gap of 15%. If the gap was also around 15% last month, you can still compare channels inside GA4. If it was 5% last month, something changed; check that week's releases and settings first.",
            ar: "لنأخذ متجراً افتراضياً سجّل 200 طلب في أسبوع، بينما سجّل GA4 مئة وسبعين عملية شراء، أي فجوة 15%. إذا كانت الفجوة قريبة من 15% في الشهر الماضي أيضاً، فلا يزال بإمكانك مقارنة القنوات داخل GA4. أما إذا كانت 5% في الشهر الماضي، فقد تغيّر شيء ما، فابدأ بمراجعة تحديثات ذلك الأسبوع وتغييرات إعداداته.",
          },
        ],
        list: [
          {
            en: "Export last week's orders from Salla, Zid or your backend and compare the count and revenue with the GA4 purchase report for the same dates, in the same time zone (set the GA4 property to Riyadh time).",
            ar: "صدّر طلبات الأسبوع الماضي من سلة أو زد أو نظامك الخاص، وقارن عددها وإيراداتها بتقرير المشتريات في GA4 للتواريخ نفسها وبالمنطقة الزمنية نفسها (اضبط خاصية GA4 على توقيت الرياض).",
          },
          {
            en: "Compare by transaction ID. Orders in the store but missing from GA4 point to lost tags or payment redirects; IDs that appear twice point to duplicates.",
            ar: "قارن حسب رقم المعاملة. الطلبات الموجودة في المتجر والغائبة عن GA4 تدل على وسوم مفقودة أو تحويلات دفع، والأرقام التي تظهر مرتين تدل على تكرار.",
          },
          {
            en: "Split the gap by payment method and device. A gap concentrated in one method usually points to the cause.",
            ar: "قسّم الفجوة حسب طريقة الدفع ونوع الجهاز. فالفجوة المتركزة في طريقة واحدة تدل غالباً على السبب.",
          },
          {
            en: "Exclude test, cancelled and refunded orders the same way on both sides.",
            ar: "استبعد الطلبات التجريبية والملغاة والمستردة بالطريقة نفسها في الجانبين.",
          },
        ],
      },
    ],
    closing: {
      text: {
        en: "Clean purchase data is what lets Google, Meta, TikTok and Snapchat optimise for buyers instead of clicks. If you want this checklist applied to your store, from GTM and GA4 to server-side events and weekly order checks, our tracking team does exactly that.",
        ar: "بيانات الشراء النظيفة هي ما يسمح لقوقل وميتا وتيك توك وسناب شات بالتحسين من أجل المشترين بدلاً من النقرات. وإذا أردت تطبيق هذه القائمة على متجرك، من GTM وGA4 إلى أحداث الخادم والمقارنة الأسبوعية بالطلبات، فهذا بالضبط ما يقوم به فريق التتبع لدينا.",
      },
      anchor: {
        en: "Conversion tracking and analytics for online stores",
        ar: "خدمة تتبع التحويلات والتحليلات للمتاجر الإلكترونية",
      },
      service: "tracking-analytics",
    },
  },

  // 2. Landing page conversion fixes
  {
    slug: "landing-page-conversion-fixes",
    category: "conversion-rate",
    date: "2026-12-02",
    title: {
      en: "Why paid traffic leaves your landing page without converting, and how to fix it",
      ar: "لماذا يغادر زوار الإعلانات صفحة الهبوط دون أن يتحولوا إلى عملاء، وكيف تعالج ذلك",
    },
    metaTitle: {
      en: "Landing Page Fixes When Paid Traffic Won't Convert",
      ar: "إصلاحات صفحة الهبوط حين لا تتحول زيارات الإعلانات",
    },
    description: {
      en: "Why ad visitors leave a landing page without buying, and the fixes: message match, mobile speed, short forms, WhatsApp, trust, Arabic RTL and clear tests.",
      ar: "لماذا يغادر زوار الإعلانات صفحة الهبوط دون شراء، وكيف تعالج ذلك: تطابق الرسالة، والسرعة على الجوال، والنموذج القصير، وواتساب، والثقة، واتجاه العربية.",
    },
    lead: {
      en: "When an ad gets clicks but the page brings few orders or leads, the problem is often on the page, not in the campaign. Below are the causes we look for and what to change, roughly in the order we check them.",
      ar: "عندما يحصل الإعلان على نقرات بينما لا تأتي الصفحة إلا بقليل من الطلبات، فالمشكلة غالباً في الصفحة لا في الحملة. نعرض هنا الأسباب التي نبحث عنها وما يجب تغييره، بالترتيب التقريبي الذي نفحصها به.",
    },
    sections: [
      {
        h: { en: "Check the data before you change the page", ar: "افحص البيانات قبل أن تغيّر الصفحة" },
        p: [
          {
            en: "Before redesigning anything, confirm that the page is the problem. First, make sure the conversion is recorded: a form that works but does not fire its tag looks exactly like a page that does not convert. Second, check who the ad is sending. Search terms that do not match the offer, or placements inside games and apps, can fill a page with visitors who were never going to buy.",
            ar: "قبل إعادة تصميم أي شيء، تأكد أن الصفحة هي المشكلة فعلاً. أولاً، تحقق من أن التحويل يُسجَّل: النموذج الذي يعمل دون أن يُطلق وسمه يبدو تماماً كصفحة لا تحقق تحويلات. ثانياً، افحص نوع الزوار الذين يرسلهم الإعلان. فعبارات البحث التي لا تطابق العرض، أو أماكن الظهور داخل الألعاب والتطبيقات، قد تملأ الصفحة بزوار لم يكن لديهم نية الشراء أصلاً.",
          },
          {
            en: "Then look at where visitors leave. Session recordings and heatmaps (Microsoft Clarity is free and works on Arabic pages) show whether people leave in the first seconds, scroll past the offer, or start the form and abandon it. Each of these points to a different fix, and the sections below follow that order.",
            ar: "ثم انظر أين يغادر الزوار. تسجيلات الجلسات والخرائط الحرارية (أداة Microsoft Clarity مجانية وتعمل على الصفحات العربية) توضح ما إذا كان الزوار يغادرون في الثواني الأولى، أو يمررون الصفحة متجاوزين العرض، أو يبدؤون تعبئة النموذج ثم يتركونه. ولكل حالة علاج مختلف، والأقسام التالية تسير بهذا الترتيب.",
          },
        ],
        list: [
          {
            en: "Form starts compared with form submissions, tracked as two separate events.",
            ar: "عدد من بدؤوا تعبئة النموذج مقارنة بعدد من أرسلوه، مع تتبع كل منهما كحدث مستقل.",
          },
          {
            en: "Conversion rate split by device and by ad platform.",
            ar: "معدل التحويل مقسماً حسب نوع الجهاز وحسب المنصة الإعلانية.",
          },
          {
            en: "The search terms or placements report for the same period.",
            ar: "تقرير عبارات البحث أو أماكن الظهور للفترة نفسها.",
          },
        ],
      },
      {
        h: { en: "Message match: the page must continue the ad", ar: "تطابق الرسالة: يجب أن تكمل الصفحة ما بدأه الإعلان" },
        p: [
          {
            en: "A visitor clicks because of one promise in the ad. If the page opens with something else, they have to search for the offer, and many will not. Take a hypothetical ad for car tinting in Riyadh starting at 900 riyals that sends people to a general homepage with a slider about the company. The visitor came for a price and a booking button and finds neither.",
            ar: "ينقر الزائر بسبب وعد واحد في الإعلان. فإذا فتحت الصفحة على شيء آخر، عليه أن يبحث عن العرض، وكثيرون لن يفعلوا. لنفترض إعلاناً عن تظليل السيارات في الرياض يبدأ من 900 ريال، يرسل الزوار إلى صفحة رئيسية عامة فيها شرائح عرض عن الشركة. جاء الزائر من أجل سعر وزر حجز، فلم يجد أياً منهما.",
          },
          {
            en: "A dedicated page per offer fixes this. For Ghiras Al-Akhlaq, a private school, we built a dedicated enrollment landing page and tracked each lead from the ad through to enrollment; first-year revenue reached 5.2× the ad spend.",
            ar: "والحل صفحة مخصصة لكل عرض. لمدرسة غراس الأخلاق الأهلية بنينا صفحة هبوط مخصصة للتسجيل، وتتبعنا كل طلب من الإعلان حتى التسجيل الفعلي، فبلغت إيرادات السنة الأولى ×5.2 مقابل الإنفاق الإعلاني.",
          },
        ],
        list: [
          {
            en: "The headline repeats the offer from the ad, in the same words where possible.",
            ar: "العنوان الرئيسي يكرر عرض الإعلان، وبالكلمات نفسها قدر الإمكان.",
          },
          {
            en: "The product, price or discount shown in the ad is visible without scrolling.",
            ar: "المنتج أو السعر أو الخصم الظاهر في الإعلان يظهر دون الحاجة إلى التمرير.",
          },
          {
            en: "Arabic ads land on the Arabic page, English ads on the English page.",
            ar: "الإعلان العربي يوجّه إلى الصفحة العربية، والإنجليزي إلى الصفحة الإنجليزية.",
          },
          {
            en: "One main action per page: book, order or ask. Remove menus and links that lead away from it.",
            ar: "إجراء رئيسي واحد في الصفحة: احجز أو اطلب أو اسأل. واحذف القوائم والروابط التي تأخذ الزائر بعيداً عنه.",
          },
        ],
      },
      {
        h: { en: "Speed on mobile, inside the app browser", ar: "السرعة على الجوال وداخل متصفح التطبيق" },
        p: [
          {
            en: "Traffic from TikTok, Snapchat and Instagram comes from phones, and the page usually opens inside the app's own browser, often on mobile data. A page that feels fast on office Wi-Fi can show a blank screen for several seconds there. Google's Core Web Vitals give useful targets: Largest Contentful Paint within 2.5 seconds, Interaction to Next Paint under 200 milliseconds, and Cumulative Layout Shift under 0.1.",
            ar: "تأتي زيارات تيك توك وسناب شات وإنستقرام من الجوالات، وغالباً ما تُفتح الصفحة داخل المتصفح المدمج في التطبيق، وكثيراً على بيانات الجوال. والصفحة التي تبدو سريعة على شبكة المكتب قد تعرض شاشة بيضاء لعدة ثوانٍ هناك. ومؤشرات أداء الويب الأساسية من قوقل (Core Web Vitals) تعطي أهدافاً مفيدة: ظهور أكبر عنصر في الصفحة خلال 2.5 ثانية، وزمن استجابة للتفاعل أقل من 200 جزء من الثانية، وإزاحة تخطيط تراكمية أقل من 0.1.",
          },
          {
            en: "Test with PageSpeed Insights, then open the page from a real ad preview on a mid-range Android phone. That second test often shows problems a lab score misses.",
            ar: "اختبر الصفحة بأداة PageSpeed Insights، ثم افتحها من معاينة إعلان حقيقية على جوال أندرويد متوسط المواصفات. هذا الاختبار الثاني يكشف غالباً مشاكل لا تظهر في نتيجة الأداة.",
          },
        ],
        list: [
          {
            en: "Compress the main image and serve it as WebP or AVIF at the size the phone actually needs.",
            ar: "اضغط الصورة الرئيسية وقدّمها بصيغة WebP أو AVIF وبالمقاس الذي يحتاجه الجوال فعلاً.",
          },
          {
            en: "Replace an autoplay video at the top with an image and a play button.",
            ar: "استبدل الفيديو الذي يعمل تلقائياً في أعلى الصفحة بصورة وزر تشغيل.",
          },
          {
            en: "Cut third-party scripts: old pixels, unused chat widgets, extra analytics tools.",
            ar: "قلّص السكربتات الخارجية: البكسلات القديمة، وأدوات الدردشة غير المستخدمة، وأدوات التحليل الزائدة.",
          },
          {
            en: "Arabic web fonts are heavy. Load one or two weights, subset the file, and use font-display: swap.",
            ar: "الخطوط العربية ثقيلة الحجم. حمّل وزناً أو وزنين فقط، واقتطع من الملف ما لا تحتاجه، واستخدم font-display: swap.",
          },
        ],
      },
      {
        h: { en: "Form length and the WhatsApp option", ar: "طول النموذج وخيار واتساب" },
        p: [
          {
            en: "Every extra field is one more reason to stop. For a first contact, ask only what the sales team needs to call back: a name, a phone number and perhaps one qualifying question, such as the city or the service. Details like budget or the full address can wait for the call.",
            ar: "كل حقل إضافي سبب جديد للتوقف. في التواصل الأول، اطلب فقط ما يحتاجه فريق المبيعات لمعاودة الاتصال: الاسم ورقم الجوال، وربما سؤالاً واحداً لتحديد الطلب مثل المدينة أو الخدمة. أما تفاصيل مثل الميزانية أو العنوان الكامل فيمكن أن تنتظر المكالمة.",
          },
          {
            en: "The phone field causes more lost leads than it should. It should accept 05XXXXXXXX, +9665XXXXXXXX and Arabic-Indic digits typed from an Arabic keyboard, open the numeric keypad (inputmode=\"tel\"), and show errors in Arabic next to the field, not after the visitor presses send.",
            ar: "حقل رقم الجوال يضيّع طلبات أكثر مما ينبغي. يجب أن يقبل الصيغة 05XXXXXXXX والصيغة +9665XXXXXXXX والأرقام الهندية المكتوبة من لوحة المفاتيح العربية، وأن يفتح لوحة الأرقام (inputmode=\"tel\")، وأن يعرض الأخطاء بالعربية بجانب الحقل، لا بعد أن يضغط الزائر زر الإرسال.",
          },
          {
            en: "For many Saudi businesses, WhatsApp is where customers already expect to ask questions. Offer it next to the form, not instead of it, and use a link with a prefilled message that names the offer, so the sales team knows which campaign the chat came from. Track the click as its own event, and remember that a click is not a lead until someone replies and the conversation is logged.",
            ar: "في كثير من الأنشطة التجارية السعودية، واتساب هو المكان الذي يتوقع العملاء أن يسألوا فيه. اعرضه بجانب النموذج لا بديلاً عنه، واستخدم رابطاً برسالة جاهزة تذكر اسم العرض، حتى يعرف فريق المبيعات من أي حملة جاءت المحادثة. تتبّع النقرة كحدث مستقل، وتذكّر أن النقرة ليست طلباً حتى يرد أحد ويُسجَّل الحوار.",
          },
        ],
      },
      {
        h: { en: "Trust elements that answer real doubts", ar: "عناصر ثقة تجيب عن شكوك حقيقية" },
        p: [
          {
            en: "A visitor from an ad usually does not know your brand. Before leaving a phone number or paying, they want to know that the business is real, what it will cost, and what happens if something goes wrong. Put the answers close to the main button, not in the footer.",
            ar: "زائر الإعلان لا يعرف علامتك التجارية في الغالب. وقبل أن يترك رقم جواله أو يدفع، يريد أن يتأكد أن النشاط حقيقي، وكم سيكلفه، وماذا يحدث إذا حصلت مشكلة. ضع هذه الإجابات قريباً من الزر الرئيسي، لا في أسفل الصفحة.",
          },
          {
            en: "Avoid invented counters, stock photos of “customers” and testimonials you cannot back up. Visitors notice them, and one fake detail makes the real ones less believable.",
            ar: "تجنّب العدادات المختلقة، والصور الجاهزة لـ«عملاء»، والشهادات التي لا تستطيع إثباتها. فالزوار ينتبهون لها، وتفصيلة مزيفة واحدة تُضعف تصديق التفاصيل الحقيقية.",
          },
        ],
        list: [
          {
            en: "Real photos of your work, team or premises.",
            ar: "صور حقيقية لأعمالك أو فريقك أو مقرك.",
          },
          {
            en: "Commercial registration and VAT numbers, a physical address and a working phone number.",
            ar: "رقم السجل التجاري والرقم الضريبي، وعنوان فعلي، ورقم هاتف يعمل.",
          },
          {
            en: "Google reviews or named customer quotes you have permission to use.",
            ar: "مراجعات قوقل أو آراء عملاء بأسمائهم لديك إذن باستخدامها.",
          },
          {
            en: "A price or a starting price, delivery or appointment times, warranty and return terms.",
            ar: "السعر أو السعر الابتدائي، ومواعيد التوصيل أو الحجز، وشروط الضمان والاسترجاع.",
          },
          {
            en: "Familiar payment options: Mada, Apple Pay, Tabby or Tamara where you offer them.",
            ar: "وسائل دفع مألوفة: مدى وApple Pay وتابي أو تمارا إن كانت متاحة لديك.",
          },
        ],
      },
      {
        h: { en: "Arabic RTL issues that cost conversions", ar: "مشاكل الاتجاه من اليمين إلى اليسار التي تكلفك تحويلات" },
        p: [
          {
            en: "Many Arabic landing pages are an English template with the text replaced. They look acceptable at a glance and break in the details that matter at the moment of action. Review the Arabic version on an iPhone and an Android phone with the system language set to Arabic, and fill in the form yourself.",
            ar: "كثير من صفحات الهبوط العربية ليست إلا قالباً إنجليزياً استُبدلت نصوصه. تبدو مقبولة للوهلة الأولى، ثم تتعطل في التفاصيل المهمة لحظة اتخاذ القرار. راجع النسخة العربية على آيفون وعلى جوال أندرويد بعد ضبط لغة النظام على العربية، واملأ النموذج بنفسك.",
          },
        ],
        list: [
          {
            en: "The page sets dir=\"rtl\" and lang=\"ar\", so the layout, text alignment and form fields all run right to left.",
            ar: "الصفحة مضبوطة على dir=\"rtl\" وlang=\"ar\"، فيسير التخطيط ومحاذاة النص وحقول النموذج كلها من اليمين إلى اليسار.",
          },
          {
            en: "Phone numbers, prices and codes stay left to right inside Arabic text, so +966 does not turn into 966+.",
            ar: "أرقام الجوال والأسعار والرموز تبقى من اليسار إلى اليمين داخل النص العربي، حتى لا يتحول +966 إلى 966+.",
          },
          {
            en: "Arrows and step icons are mirrored, so “next” points left.",
            ar: "الأسهم وأيقونات الخطوات معكوسة، فيشير سهم «التالي» إلى اليسار.",
          },
          {
            en: "Placeholders, error messages, buttons and the thank-you page are in Arabic, including those from third-party form or booking tools.",
            ar: "النصوص الإرشادية في الحقول، ورسائل الخطأ، والأزرار، وصفحة الشكر كلها بالعربية، بما في ذلك ما يأتي من أدوات النماذج أو الحجز الخارجية.",
          },
          {
            en: "Copy is written in Arabic, not machine translated, and text inside images is translated too.",
            ar: "النص مكتوب بالعربية لا مترجم آلياً، والنصوص داخل الصور مترجمة أيضاً.",
          },
          {
            en: "Line height leaves room for Arabic letters, and the font has a proper fallback so letters never appear disconnected.",
            ar: "تباعد الأسطر يتسع للحروف العربية، وللخط بديل مناسب حتى لا تظهر الحروف منفصلة.",
          },
        ],
      },
      {
        h: { en: "Test one change at a time", ar: "اختبر تغييراً واحداً في كل مرة" },
        p: [
          {
            en: "If you change the headline, the form and the images in one go and leads go up, you will not know which change did it, or whether one of them made things worse. Change one thing, measure, then move to the next. Judge each test on the action that matters, a submitted form, a logged WhatsApp lead or a purchase, not on clicks or time on page.",
            ar: "إذا غيّرت العنوان والنموذج والصور دفعة واحدة وارتفعت الطلبات، فلن تعرف أي تغيير صنع الفرق، ولا إن كان أحدها قد أضرّ بالنتيجة. غيّر شيئاً واحداً، وقِس، ثم انتقل إلى التالي. واحكم على كل اختبار بالإجراء المهم: نموذج مُرسل، أو طلب واتساب مسجّل، أو عملية شراء، لا بالنقرات أو مدة البقاء في الصفحة.",
          },
          {
            en: "Run tests over full weeks so that weekdays and the Friday and Saturday weekend are both included, and do not change the ads or the budget during a page test. Low traffic needs a different approach. A hypothetical page that gets 30 leads a week would need many weeks to show a small difference in an A/B test. There, test bigger changes, such as a new offer or a much shorter form, compare equal periods before and after, and keep a dated log of every change.",
            ar: "شغّل الاختبارات لأسابيع كاملة حتى تشمل أيام العمل وعطلة الجمعة والسبت معاً، ولا تغيّر الإعلانات أو الميزانية أثناء اختبار الصفحة. والزيارات القليلة تحتاج إلى نهج مختلف. فصفحة افتراضية تأتي بثلاثين طلباً في الأسبوع تحتاج إلى أسابيع كثيرة لإظهار فرق صغير في اختبار A/B. في هذه الحالة اختبر تغييرات أكبر، مثل عرض جديد أو نموذج أقصر بكثير، وقارن فترات متساوية قبل التغيير وبعده، واحتفظ بسجل مؤرخ لكل تغيير.",
          },
        ],
      },
    ],
    closing: {
      text: {
        en: "Most of these fixes are small, but finding the right one first takes clean data and a test plan. We start with the funnel from ad click to lead or order, list the fixes by expected impact, and test them one at a time.",
        ar: "معظم هذه الإصلاحات صغيرة، لكن الوصول إلى الإصلاح الصحيح أولاً يحتاج إلى بيانات نظيفة وخطة اختبار. نبدأ بتحليل المسار من النقر على الإعلان حتى الطلب، ونرتب الإصلاحات حسب أثرها المتوقع، ونختبرها واحداً تلو الآخر.",
      },
      anchor: {
        en: "Conversion rate optimisation for landing pages and stores",
        ar: "خدمة تحسين معدل التحويل لصفحات الهبوط والمتاجر",
      },
      service: "cro",
    },
  },

  // 3. Arabic SEO in Saudi Arabia
  {
    slug: "arabic-seo-saudi-arabia",
    category: "seo",
    date: "2026-12-02",
    title: {
      en: "Arabic SEO in Saudi Arabia: how to rank on Google with Arabic and English pages",
      ar: "تحسين محركات البحث بالعربية في السعودية: كيف تتصدر نتائج قوقل بصفحات عربية وإنجليزية",
    },
    metaTitle: {
      en: "Arabic SEO in Saudi Arabia: Ranking on Google",
      ar: "تحسين محركات البحث بالعربية في السعودية",
    },
    description: {
      en: "How to rank on Google in Saudi Arabia: Arabic keyword research across dialect and MSA spellings, hreflang, technical basics, city pages and Search Console.",
      ar: "كيف تتصدر نتائج قوقل في السعودية: بحث الكلمات بالعربية بين اللهجة والفصحى والإملاء، وhreflang، والأساس التقني، وصفحات المدن، وأداة Search Console.",
    },
    lead: {
      en: "Customers in Saudi Arabia search Google in Arabic, in English and in a mix of both. A site that ranks here needs both languages built on purpose, not one language and a translation. This guide covers the research, structure and measurement that make that work.",
      ar: "يبحث العملاء في السعودية في قوقل بالعربية وبالإنجليزية وبمزيج منهما. والموقع الذي يتصدر هنا يحتاج إلى اللغتين مبنيتين عن قصد، لا إلى لغة واحدة وترجمة لها. يشرح هذا الدليل البحث والهيكلة والقياس التي تجعل ذلك ممكناً.",
    },
    sections: [
      {
        h: { en: "Two languages mean two sets of searches", ar: "لغتان تعنيان مجموعتين من عمليات البحث" },
        p: [
          {
            en: "Arabic and English searchers in Saudi Arabia often look for the same service with different words and different expectations. A Saudi homeowner may search in Arabic dialect for a quick price, while an expat facility manager may search in English for a supplier with a commercial registration and a company profile. If the English page is a word-for-word translation of the Arabic one, it targets neither search well.",
            ar: "كثيراً ما يبحث مستخدمو العربية والإنجليزية في السعودية عن الخدمة نفسها بكلمات مختلفة وتوقعات مختلفة. فقد يبحث صاحب منزل سعودي باللهجة المحلية عن سعر سريع، بينما يبحث مدير منشآت مقيم بالإنجليزية عن مورّد لديه سجل تجاري وملف تعريفي للشركة. وإذا كانت الصفحة الإنجليزية ترجمة حرفية للعربية، فلن تخدم أياً من البحثين جيداً.",
          },
          {
            en: "So treat each language as its own market: separate keyword research, page titles written for that language, and examples that fit the reader. The structure of the site can be shared; the words should not be copied.",
            ar: "لذلك تعامل مع كل لغة كسوق مستقلة: بحث كلمات منفصل، وعناوين صفحات مكتوبة لتلك اللغة، وأمثلة تناسب قارئها. يمكن أن تتشارك اللغتان هيكل الموقع، أما الكلمات فلا تُنسخ.",
          },
        ],
      },
      {
        h: { en: "Arabic keyword research: dialect, MSA and spelling", ar: "بحث الكلمات المفتاحية بالعربية: اللهجة والفصحى والإملاء" },
        p: [
          {
            en: "Arabic search terms come in more variants than English ones. People write the same word with different letters, use Saudi dialect where a page would use Modern Standard Arabic, and type English terms in Arabic script. Google handles some variants as the same query and treats others separately, and the only reliable way to know is to search each variant and compare the results.",
            ar: "تأتي كلمات البحث العربية بأشكال أكثر من الإنجليزية. فالناس يكتبون الكلمة نفسها بحروف مختلفة، ويستخدمون اللهجة السعودية حيث تستخدم الصفحة الفصحى، ويكتبون المصطلحات الإنجليزية بحروف عربية. يتعامل قوقل مع بعض هذه الأشكال كاستعلام واحد ويفصل بعضها الآخر، والطريقة الموثوقة الوحيدة لمعرفة ذلك أن تبحث بكل شكل وتقارن النتائج.",
          },
          {
            en: "For research, use Google Keyword Planner with the location set to Saudi Arabia and the language to Arabic, the Search Console queries report once the site has data, Google autocomplete and the related searches at the bottom of the results page. Your sales team and WhatsApp chats are a good source too: they show the exact words customers use. Choose one main spelling for the title and H1, and use the other variants naturally in the body.",
            ar: "للبحث، استخدم مخطط الكلمات الرئيسية في قوقل (Keyword Planner) مع ضبط الموقع على السعودية واللغة على العربية، وتقرير الاستعلامات في Search Console بعد أن تتجمع لدى الموقع بيانات، والإكمال التلقائي في قوقل، وعمليات البحث ذات الصلة في أسفل صفحة النتائج. وفريق المبيعات ومحادثات واتساب مصدر جيد أيضاً، فهي تكشف الكلمات التي يستخدمها العملاء بالضبط. اختر صيغة رئيسية واحدة للعنوان وعنوان H1، واستخدم الصيغ الأخرى بشكل طبيعي في متن الصفحة.",
          },
        ],
        list: [
          {
            en: "Spelling variants: قوقل and جوجل, ة and ه at the end of words, أ and ا, ى and ي.",
            ar: "اختلاف الإملاء: قوقل وجوجل، والتاء المربوطة والهاء في آخر الكلمة، والألف بهمزة ودونها، والألف المقصورة والياء.",
          },
          {
            en: "Dialect and MSA: questions such as “كم سعر” or “وش أفضل” next to formal phrasing like “تكلفة” or “أفضل خيار”.",
            ar: "اللهجة والفصحى: أسئلة مثل «كم سعر» و«وش أفضل» إلى جانب صيغ رسمية مثل «تكلفة» و«أفضل خيار».",
          },
          {
            en: "Different words for one service, for example تظليل سيارات and عازل حراري for window film.",
            ar: "كلمات مختلفة للخدمة نفسها، مثل «تظليل سيارات» و«عازل حراري».",
          },
          {
            en: "English terms in Arabic script, such as سيو or لاند بيج, and brand names written both ways.",
            ar: "مصطلحات إنجليزية مكتوبة بحروف عربية، مثل «سيو» أو «لاند بيج»، وأسماء العلامات التجارية مكتوبة بالطريقتين.",
          },
        ],
      },
      {
        h: { en: "Hreflang and a clean bilingual structure", ar: "وسوم hreflang وهيكل واضح للموقع ثنائي اللغة" },
        p: [
          {
            en: "Give each language its own URL, for example a /ar/ and an /en/ folder, rather than switching the language on the same address with a cookie or a script. Google needs a separate URL for each version to index both. Then tell Google which pages are translations of each other with hreflang tags.",
            ar: "خصص لكل لغة رابطاً مستقلاً، مثل مجلد /ar/ ومجلد /en/، بدلاً من تبديل اللغة على العنوان نفسه عبر ملف تعريف ارتباط أو سكربت. فقوقل يحتاج إلى رابط مستقل لكل نسخة حتى يفهرس النسختين. ثم أخبر قوقل أي الصفحات ترجمات لبعضها عبر وسوم hreflang.",
          },
          {
            en: "Avoid redirecting visitors automatically by IP address or browser language. Google's crawler mostly visits from the United States with English settings, and automatic redirects can stop it from ever seeing the Arabic pages. Offer a visible language switcher that links to the equivalent page, not to the other language's homepage.",
            ar: "تجنب تحويل الزوار تلقائياً حسب عنوان IP أو لغة المتصفح. فزاحف قوقل يزور المواقع غالباً من الولايات المتحدة بإعدادات إنجليزية، والتحويل التلقائي قد يمنعه من رؤية الصفحات العربية أصلاً. وفّر زراً واضحاً لتبديل اللغة يوصل إلى الصفحة المقابلة، لا إلى الصفحة الرئيسية للغة الأخرى.",
          },
        ],
        list: [
          {
            en: "Each page lists itself and its alternate, for example ar-SA and en-SA (or simply ar and en), plus an x-default.",
            ar: "كل صفحة تذكر نفسها ونسختها البديلة، مثل ar-SA وen-SA (أو ar وen ببساطة)، إضافة إلى x-default.",
          },
          {
            en: "The tags are reciprocal: if the Arabic page points to the English one, the English page points back.",
            ar: "الوسوم متبادلة: إذا أشارت الصفحة العربية إلى الإنجليزية، فيجب أن تشير الإنجليزية إليها بالمقابل.",
          },
          {
            en: "The canonical tag on each page points to the page itself, never to the other language.",
            ar: "وسم canonical في كل صفحة يشير إلى الصفحة نفسها، لا إلى نسخة اللغة الأخرى أبداً.",
          },
          {
            en: "Titles, meta descriptions and image alt text are written in the page's own language.",
            ar: "العناوين والأوصاف التعريفية والنصوص البديلة للصور مكتوبة بلغة الصفحة نفسها.",
          },
        ],
      },
      {
        h: { en: "Technical basics that still decide rankings", ar: "أساسيات تقنية لا تزال تحسم الترتيب" },
        p: [
          {
            en: "Good content does not rank if Google cannot crawl, render and index it. Most of the checks below take an afternoon with Search Console and a crawler, and they are worth repeating after every redesign or platform change.",
            ar: "المحتوى الجيد لا يتصدر إذا لم يستطع قوقل الزحف إليه وعرضه وفهرسته. ومعظم الفحوص التالية تحتاج إلى بضع ساعات مع Search Console وأداة زحف، ومن المفيد تكرارها بعد كل إعادة تصميم أو تغيير للمنصة.",
          },
          {
            en: "Arabic URLs work, but they are percent-encoded when copied, so a short Arabic slug becomes a long string of symbols in a WhatsApp message. Many bilingual sites use Latin slugs for both languages for that reason. Either choice is fine; pick one and keep it consistent.",
            ar: "الروابط العربية تعمل، لكنها تتحول إلى رموز مشفرة عند نسخها، فيصبح الرابط العربي القصير سلسلة طويلة من الرموز داخل رسالة واتساب. لذلك تستخدم مواقع كثيرة ثنائية اللغة روابط بحروف لاتينية للغتين. الخياران مقبولان، والمهم أن تختار واحداً وتلتزم به.",
          },
        ],
        list: [
          {
            en: "The page indexing report in Search Console shows no important pages excluded by mistake.",
            ar: "تقرير فهرسة الصفحات في Search Console لا يُظهر صفحات مهمة مستبعدة بالخطأ.",
          },
          {
            en: "An XML sitemap includes both language versions, and robots.txt does not block pages or resources you need.",
            ar: "خريطة موقع XML تضم نسختي اللغتين، وملف robots.txt لا يحجب صفحات أو ملفات تحتاجها.",
          },
          {
            en: "Main content is in the HTML the server sends, not loaded only by JavaScript after the page opens.",
            ar: "المحتوى الرئيسي موجود في كود HTML الذي يرسله الخادم، لا يُحمَّل عبر JavaScript فقط بعد فتح الصفحة.",
          },
          {
            en: "Pages load fast on mobile and pass Core Web Vitals in the field data.",
            ar: "الصفحات سريعة على الجوال وتجتاز مؤشرات Core Web Vitals في بيانات الاستخدام الفعلي.",
          },
          {
            en: "Structured data for your business (Organization or LocalBusiness) is present and valid.",
            ar: "البيانات المنظمة الخاصة بنشاطك (Organization أو LocalBusiness) موجودة وصحيحة.",
          },
          {
            en: "Internal links connect related service pages and articles, and there are no broken links or redirect chains.",
            ar: "الروابط الداخلية تربط صفحات الخدمات والمقالات ذات الصلة، ولا توجد روابط معطلة أو سلاسل تحويل.",
          },
        ],
      },
      {
        h: { en: "Service pages and city pages", ar: "صفحات الخدمات وصفحات المدن" },
        p: [
          {
            en: "Each service a customer searches for separately deserves its own page in each language. One page that lists ten services rarely ranks for any of them. A service page should say what is included, who it is for, how long it takes, how pricing works, and how to get in touch, in that language's search terms.",
            ar: "كل خدمة يبحث عنها العميل بشكل مستقل تستحق صفحة خاصة بها في كل لغة. فالصفحة الواحدة التي تسرد عشر خدمات نادراً ما تتصدر في أي منها. ويجب أن توضح صفحة الخدمة ما الذي تشمله، ولمن هي، وكم تستغرق، وكيف يُحسب سعرها، وكيف يتواصل العميل معك، بكلمات البحث الخاصة بتلك اللغة.",
          },
          {
            en: "City pages for Riyadh, Jeddah or the Eastern Province make sense only where you actually serve customers and have something specific to say: the address or the districts covered, local photos, delivery times, prices if they differ, and reviews from that city. Pages that copy the same text and swap the city name are doorway pages under Google's spam policies, and they can pull down the whole site. For each real branch, keep a complete Google Business Profile that matches the city page.",
            ar: "صفحات المدن للرياض أو جدة أو المنطقة الشرقية منطقية فقط حيث تخدم العملاء فعلاً ولديك ما تقوله تحديداً: العنوان أو الأحياء المشمولة، وصور محلية، ومواعيد التوصيل، والأسعار إن اختلفت، ومراجعات من تلك المدينة. أما الصفحات التي تكرر النص نفسه وتستبدل اسم المدينة فقط، فتعدّها سياسات قوقل لمكافحة الرسائل غير المرغوب فيها صفحات مداخل (doorway pages)، وقد تضر بالموقع كله. ولكل فرع حقيقي، احتفظ بملف تجاري مكتمل في قوقل يطابق صفحة المدينة.",
          },
        ],
      },
      {
        h: { en: "Content that answers buyer questions", ar: "محتوى يجيب عن أسئلة المشترين" },
        p: [
          {
            en: "The searches closest to a purchase are questions: how much it costs, how long it takes, what the warranty covers, which option suits a given case, whether delivery reaches a given city. Your sales team answers these every day. Collect them from calls and WhatsApp chats, then write one clear page or article per question, with the direct answer in the first paragraph and the detail after it.",
            ar: "أقرب عمليات البحث إلى الشراء هي الأسئلة: كم التكلفة، وكم تستغرق الخدمة، وماذا يشمل الضمان، وأي خيار يناسب حالة معينة، وهل يصل التوصيل إلى مدينة معينة. وفريق المبيعات لديك يجيب عن هذه الأسئلة كل يوم. اجمعها من المكالمات ومحادثات واتساب، ثم اكتب صفحة أو مقالاً واضحاً لكل سؤال، مع الإجابة المباشرة في الفقرة الأولى والتفاصيل بعدها.",
          },
          {
            en: "Take a hypothetical tinting workshop in Riyadh. An article answering what car tinting costs in Riyadh, with the price ranges it actually charges, what changes the price and the legal limits on tint shade, is more useful to a buyer than a general article about the benefits of tinting. It also gives Google, and the AI summaries that now appear above many results, a clear answer to quote.",
            ar: "لنأخذ ورشة تظليل افتراضية في الرياض. المقال الذي يجيب عن تكلفة تظليل السيارات في الرياض، بنطاقات الأسعار التي تطلبها الورشة فعلاً، وما الذي يغيّر السعر، والحدود النظامية لدرجة التظليل، أنفع للمشتري من مقال عام عن فوائد التظليل. كما يعطي قوقل، والملخصات المولدة بالذكاء الاصطناعي التي تظهر اليوم أعلى كثير من النتائج، إجابة واضحة يمكن الاقتباس منها.",
          },
          {
            en: "Write Arabic pages in Arabic from the start, for a Saudi reader. Machine-translated text reads as foreign to customers and adds little that Google cannot find elsewhere.",
            ar: "اكتب الصفحات العربية بالعربية من البداية، لقارئ سعودي. فالنص المترجم آلياً يبدو غريباً على العملاء، ولا يضيف إلا القليل مما لا يجده قوقل في مكان آخر.",
          },
        ],
      },
      {
        h: { en: "Measure progress in Search Console", ar: "قِس التقدم في Search Console" },
        p: [
          {
            en: "Verify the site as a domain property in Google Search Console and connect it to GA4. In the performance report, filter by country to Saudi Arabia and compare the Arabic and English folders separately, since they grow at different speeds. SEO takes months, and impressions usually rise before clicks do.",
            ar: "وثّق الموقع كخاصية نطاق (Domain property) في Google Search Console واربطه بـGA4. في تقرير الأداء، صفِّ النتائج حسب الدولة لتعرض السعودية فقط، وقارن المجلد العربي والإنجليزي كلاً على حدة، فنموهما لا يسير بالسرعة نفسها. تحسين محركات البحث يحتاج إلى أشهر، وعادة ترتفع مرات الظهور قبل النقرات.",
          },
        ],
        list: [
          {
            en: "Queries with many impressions and a low click-through rate: rewrite the title and description.",
            ar: "استعلامات لها مرات ظهور كثيرة ونسبة نقر منخفضة: أعد كتابة العنوان والوصف.",
          },
          {
            en: "Pages sitting in positions 8 to 20: strengthen the content and add internal links to them.",
            ar: "صفحات في المراكز من 8 إلى 20: قوِّ محتواها وأضف إليها روابط داخلية.",
          },
          {
            en: "New pages: request indexing with URL Inspection and check that the right canonical was chosen.",
            ar: "الصفحات الجديدة: اطلب فهرستها عبر أداة فحص الرابط (URL Inspection)، وتأكد من اختيار رابط canonical الصحيح.",
          },
          {
            en: "Leads and orders from organic search in GA4, so rankings are judged by business results, not position alone.",
            ar: "الطلبات والمبيعات القادمة من البحث المجاني في GA4، حتى يُحكم على الترتيب بنتائج العمل لا بالمركز وحده.",
          },
        ],
      },
    ],
    closing: {
      text: {
        en: "Ranking in Saudi Arabia comes down to doing both languages properly: research in the words customers really type, a clean bilingual structure, and pages that answer what buyers ask. If you want a team to audit your site and build this out in Arabic and English, we can help.",
        ar: "التصدر في السعودية يعود في النهاية إلى إتقان اللغتين: بحث بالكلمات التي يكتبها العملاء فعلاً، وهيكل واضح ثنائي اللغة، وصفحات تجيب عما يسأل عنه المشترون. وإذا أردت فريقاً يدقق موقعك ويبني ذلك بالعربية والإنجليزية، فنحن جاهزون للمساعدة.",
      },
      anchor: {
        en: "SEO and Google Maps optimisation in Saudi Arabia",
        ar: "خدمة تحسين محركات البحث وخرائط قوقل في السعودية",
      },
      service: "seo",
    },
  },
];
