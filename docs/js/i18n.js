/**
 * Arabic interface. English is the source: it lives in index.html and in the
 * scripts. Arabic is applied on top and can be taken off again.
 *
 *  - AR_DOM: fixed page text, by CSS selector, so index.html needs no markup.
 *      [selector, text]            innerHTML of every match
 *      [selector, [a, b, …]]       innerHTML of match 0, 1, …
 *      [selector, text | [..], 'T'] only the text nodes, in order (keeps the
 *                                   inputs inside a label alive)
 *      [selector, text, 'A:attr']  an attribute
 *  - AR_STR: text built in scripts, keyed by the English, used through tr().
 *
 * Not translated: the Activity log (it is what a problem report carries), the
 * Sky tab's own controls and the phase name (both drawn by sky.js), and the
 * names of the calculation authorities.
 */
const AR_DOM = [
  ['.site-sub', 'مواقيت الصلاة من سمائك'],
  ['.site-promise', 'الأذان في وقته أينما كنت. مجانًا، بلا حساب وبلا إعلانات.'],
  ['#tabs button', ['الأذان', 'السماء', 'القرآن', 'الجدول', 'المزيد']],
  ['nav.subtabs[data-group="quran"] button[data-sub="quran"]', 'القرّاء'],
  ['nav.subtabs[data-group="more"] button', ['الإعدادات', 'المساعدة', 'السجل', 'تثبيت التطبيق']],
  ['#helpBtn', 'المساعدة والإبلاغ عن مشكلة', 'A:title'],
  ['#locateBtn', 'استخدم موقعي', 'A:title'],

  // Athan
  ['#panel-athan .next-label', 'الصلاة القادمة'],
  ['#panel-athan .card:not(.hero):not(.install-nudge) h3', 'صلوات اليوم'],
  ['#enableSoundBtn', '🔊 تفعيل صوت الأذان'],
  ['#soundHint', 'المتصفحات تُبقي كل صفحة صامتة حتى تضغط مرة واحدة. بعدها اترك هذه الصفحة مفتوحة وسيُرفع الأذان في وقته.'],
  ['#stopBtn', '■ إيقاف الصوت'],
  ['#locApprox', 'تقريبي · استخدم موقعي الدقيق'],
  ['#installNow', 'تثبيت'],
  ['#installLater', 'ليس الآن'],

  // Schedule
  ['#panel-schedule h3', 'الأصوات المجدولة'],
  ['#panel-schedule .card > p.hint', 'تذكير الوضوء قبل كل صلاة، والدعاء بعد كل أذان. اترك هذه الصفحة مفتوحة ليعمل الصوت في وقته.'],
  ['#panel-schedule summary', '🔋 الأذان لا يعمل والصفحة في الخلفية؟ نصائح للاعتمادية'],
  ['#panel-schedule details li', [
    '<strong>أبقِ النافذة ظاهرة</strong> (ولو صغيرة على الجانب) بدل تصغيرها؛ المتصفحات توقف النوافذ المصغّرة أكثر من غيرها.',
    '<strong>Chrome و Edge:</strong> افتح <em>الإعدادات ← الأداء</em> وأضف هذا الموقع إلى «إبقاء هذه المواقع نشطة دائمًا» حتى لا يُنوَّم.',
    '<strong>شغّل القرآن</strong> (تبويب القرآن)؛ الصفحة التي تشغّل صوتًا يُبقيها المتصفح مستيقظة، فيبقى جدول الأذان يعمل.',
    '<strong>ثبّته كتطبيق</strong> (قائمة المتصفح ← «تثبيت» أو «إضافة إلى الشاشة الرئيسية»)؛ نافذة التطبيق تُعامَل أفضل من تبويب في الخلفية.',
    '<strong>أبقِ الجهاز مستيقظًا:</strong> الجهاز النائم يوقف كل شيء. على Mac: إعدادات النظام ← شاشة القفل؛ على Windows: إعدادات الطاقة.',
    'إذا نُوِّمت الصفحة رغم ذلك فإنها تستدرك عند استيقاظها: الأذان الفائت منذ أقل من 10 دقائق يُرفع، والأقدم يُذكر في السجل.'
  ]],

  // Quran group
  ['#panel-quran h3', 'القرآن —', 'T'],   // text node only: reciters.js fills the span beside it
  ['#panel-quran p.hint', 'مصاحف كاملة بترتيب المصحف، تُبَث من <a href="https://mp3quran.net/" target="_blank" rel="noopener">mp3quran.net</a>. تنتقل السورة إلى التي تليها، وإذا انتهى مصحف قارئ بدأ القارئ التالي من سورة الفاتحة، فيستمر بلا توقف. اختيارك للقارئ محفوظ على هذا الجهاز. الأذان له الأولوية دائمًا: تتوقف التلاوة عند الأذان وتعود بعده، وتشغيل مشغّل هنا يوقف مشغّلات القرآن الأخرى.'],
  ['#panel-moalem p.hint', 'السور الـ114 بترتيب المصحف، تُشغَّل مباشرة من <a href="https://el-hosary.com/el-moalem/" target="_blank" rel="noopener">el-hosary.com</a>. الأذان له الأولوية دائمًا: تتوقف التلاوة تلقائيًا عند الأذان، وتشغيل مشغّل هنا يوقف مشغّلات القرآن الأخرى.'],
  ['#panel-radio p.hint', 'بث مباشر لإذاعة القرآن الكريم من القاهرة كما في <a href="https://radio.garden/listen/quran-fm-98-2-idhaet-alqran-alkrym/GQxvGBNK" target="_blank" rel="noopener">Radio Garden</a>. البث مباشر فلا تقديم ولا ترجيع: يوقفه الأذان ثم يعود إلى البث الحي. إذا تعذّر الوصول إلى المحطة جرّب المشغّل عناوين بث أخرى تلقائيًا.'],

  // Install
  ['#panel-install h3', 'تثبيت تطبيق سطح المكتب'],
  ['#panel-install .card > p.hint', [
    'هذا الموقع يعمل في كل مكان دون تثبيت شيء. ولأذان دائم (أيقونة في شريط القوائم وتشغيل تلقائي مع الجهاز) يوجد تطبيق لسطح المكتب. أمر واحد يثبّته ويحدّثه ويصلحه.',
    'لنظامي macOS و Linux. يثبّت ما ينقص (Homebrew و Python و Tkinter و VLC) ويحدّث القديم ويشغّل الاختبارات ويبني التطبيق. وعلى Windows: <code>powershell -ExecutionPolicy Bypass -File .\\setup.ps1</code>.',
    '📱 على الهاتف لا شيء يُثبَّت: افتح الموقع واختر من المتصفح <strong>«إضافة إلى الشاشة الرئيسية»</strong> أو <strong>«تثبيت»</strong> فيصير تطبيقًا له أيقونته.'
  ]],
  ['#panel-install .inst-text', [
    '<strong>التعليمات الكاملة</strong><span>الأمر وخياراته الأربعة، وما الذي يستبدله وما الذي يتركه.</span>',
    '<strong>التشغيل عند تسجيل الدخول (macOS)</strong><span><code>./setup.sh --autostart</code> — الهلال في شريط القوائم عند كل دخول، مع إبقاء الجهاز مستيقظًا.</span>',
    '<strong>Windows 10 و 11</strong><span>المقابل في PowerShell عبر winget.</span>',
    '<strong>iPhone و iPad و Android</strong><span>لا شيء يُثبَّت؛ هذه الصفحة هي التطبيق كاملًا. أضفها إلى الشاشة الرئيسية.</span>',
    '<strong>إذا حدث خطأ</strong><span>ما الذي يفحصه الإعداد، والأمر الذي يصلح تثبيتًا معطوبًا.</span>'
  ]],
  ['#copyInstall', 'نسخ'],

  // Activity
  ['#panel-activity h3', 'السجل'],

  // Settings
  ['#panel-settings h3', 'الإعدادات'],
  ['#panel-settings h4', ['الصلوات', 'طريقة الحساب', 'وقت العصر', 'صوت الأذان', 'أصوات خاصة', 'قرآن الصباح', 'الموقع', 'الإشعارات']],
  ['label:has(> #en_fajr)', 'الفجر', 'T'],
  ['label:has(> #en_dhuhr)', 'الظهر', 'T'],
  ['label:has(> #en_asr)', 'العصر', 'T'],
  ['label:has(> #en_maghrib)', 'المغرب', 'T'],
  ['label:has(> #en_isha)', 'العشاء', 'T'],
  ['#asrSchool option', ['الجمهور — الشافعي والمالكي والحنبلي', 'الحنفي (عصر متأخر)']],
  ['label:has(> #sp_pre_prayer_woduaa)', 'تذكير الوضوء قبل كل صلاة', 'T'],
  ['.inline:has(> #woduaaLead)', ['قبلها بـ', 'دقيقة · الصوت'], 'T'],
  ['label:has(> #sp_after_prayer_duaa)', 'الدعاء بعد كل أذان', 'T'],
  ['.inline:has(> #vol_after_prayer_duaa)', 'الصوت', 'T'],
  ['label:has(> #sp_friday_before_dhuhr)', 'سورة الكهف يوم الجمعة', 'T'],
  ['.inline:has(> #vol_friday_before_dhuhr)', 'الصوت', 'T'],
  ['label:has(> #sp_morning_audio)', 'أذكار الصباح', 'T'],
  ['.inline:has(> #vol_morning_audio)', 'الصوت', 'T'],
  ['label:has(> #sp_night_audio)', 'أذكار المساء', 'T'],
  ['.inline:has(> #vol_night_audio)', 'الصوت', 'T'],
  ['label:has(> #sp_morning_quran)', 'تشغيل القرآن في الصباح', 'T'],
  ['label[for="mq_reciter"]', 'القارئ'],
  ['label[for="kahf_reciter"]', 'القارئ'],
  ['.inline:has(> #mq_end)', ['يتوقف بعد', 'دقيقة من أذكار الصباح'], 'T'],
  ['#panel-settings .settings-body > p.hint:not(#calcMethodNote)', [
    'يبدأ بعد انتهاء أذان الفجر ودعائه، ويستمر حتى الوقت المحدد أعلاه. أذكار الصباح تقع داخل هذه المدة ولها الأولوية: يتوقف القرآن لها ثم يعود. فتح الصفحة أثناء المدة يكمل من حيث توقف على هذا الجهاز. ومثل الأذان والأذكار يأخذ دوره في وقته ثم يعيد ما كان يعمل قبله عند انتهاء المدة، ما لم تختر شيئًا آخر أثناءها.',
    '🔒 إحداثياتك (وعنوان الإنترنت عند الكشف التلقائي) تُرسل فقط إلى خدمات المواقيت وتحديد المكان التي تحتاجها — Aladhan و BigDataCloud و ipapi و ipwho — لحساب مواقيتك. لا شيء يُخزَّن على أي خادم، ولا تتبّع ولا إحصاءات. كل إعداداتك تبقى في هذا المتصفح فقط. صوت الأذان والدعاء والأذكار يأتي من هذا الموقع، أما تبويبات القرآن فتُبَث من mp3quran.net و el-hosary.com وخوادم الإذاعة، فترى تلك الجهات عنوان الإنترنت أثناء الاستماع. فتح التبويبات دون ضغط زر التشغيل لا يرسل لها شيئًا.'
  ]],
  ['label:has(> #autoDetect)', 'اكتشف موقعي تلقائيًا', 'T'],
  ['.inline:has(> #manualLat)', ['خط العرض', 'خط الطول'], 'T'],
  ['label:has(> #showNotifs)', 'إظهار إشعارات المتصفح', 'T'],
  ['#saveSettings', 'حفظ'],
  ['#resetSettings', 'استعادة الافتراضي'],

  // Help
  ['#panel-help .card:first-child h3', 'المساعدة'],
  ['#panel-help .card:first-child > p.hint', 'اختر ما حدث. تفحص الصفحة نفسها على هذا الجهاز وتخبرك هل تستطيع إصلاحه هنا، أم هي مشكلة حقيقية تستحق البلاغ.'],
  ['#panel-help .card:last-child h3', 'الإبلاغ عن مشكلة'],
  ['#reportText', 'ماذا حدث؟ ومتى؟', 'A:placeholder'],
  ['#panel-help .card:last-child > p.hint', [
    'تضيف الصفحة ما يلزم لمعرفة السبب: متصفحك، إعداداتك، مواقيت اليوم، موقعك مقرَّبًا إلى نحو 10 كم، وآخر سطور السجل. لا يُرسل شيء حتى تضغط زرًّا، ولا يوجد خادم خلف هذا الموقع.',
    'يحتاج GitHub إلى حساب مجاني. دون حساب، انسخ البلاغ وأرسله إلى من أعطاك هذا الرابط.'
  ]],
  ['#reportDetails summary', 'اعرض محتوى البلاغ بالضبط'],
  ['#reportIssue', 'افتح البلاغ على GitHub'],
  ['#reportCopy', 'نسخ البلاغ'],

  ['footer', 'المواقيت من <a href="https://aladhan.com/prayer-times-api" target="_blank" rel="noopener">Aladhan API</a> · تقبّل الله صلاتكم 🤲']
];

const AR_STR = {
  // Athan
  'Detecting location…': 'جارٍ تحديد الموقع…',
  'tomorrow': 'غدًا',
  'tomorrow, إن شاء الله': 'غدًا إن شاء الله',
  '▶ Test Athan ({p})': '▶ تجربة الأذان ({p})',
  '↗ Share': '↗ مشاركة',
  'Link copied': 'تم نسخ الرابط',
  'Could not copy': 'تعذّر النسخ',
  'Copied': 'تم النسخ',
  'Copy the report': 'نسخ البلاغ',
  'Now playing: {l}': 'يعمل الآن: {l}',
  'Athan Web: prayer times for your own location, with the athan played automatically. Free, no account, no ads.':
    'Athan Web: مواقيت الصلاة لموقعك مع رفع الأذان تلقائيًا. مجانًا، بلا حساب وبلا إعلانات.',
  'Today in {c}: ': 'اليوم في {c}: ',
  'Today: ': 'اليوم: ',
  // Schedule list
  'Woduaa reminder ({n} min before {p})': 'تذكير الوضوء (قبل {p} بـ{n} دقيقة)',
  'Surat Al-Kahf (Friday)': 'سورة الكهف (الجمعة)',
  'Morning Azkar': 'أذكار الصباح',
  'Night Azkar': 'أذكار المساء',
  'Morning Quran ends': 'نهاية قرآن الصباح',
  // Settings
  'Automatic — the authority for your location': 'تلقائي — الجهة المعتمدة في موقعك',
  'Automatic is currently using: {n}.': 'التلقائي يستخدم الآن: {n}.',
  'Built-in recording (works offline)': 'التسجيل المرفق (يعمل دون اتصال)',
  // Install nudge
  'Keep Athan Web one tap away': 'اجعل Athan Web على بُعد ضغطة',
  'Add it to your home screen. It opens like an app, with its own icon.': 'أضفه إلى الشاشة الرئيسية. يفتح كتطبيق له أيقونته.',
  'Tap the Share button in Safari, then “Add to Home Screen”.': 'اضغط زر المشاركة في Safari ثم «إضافة إلى الشاشة الرئيسية».',
  'In Safari, choose File › Add to Dock. It opens like an app, with its own icon.': 'في Safari اختر ملف › إضافة إلى Dock. يفتح كتطبيق له أيقونته.',
  'Open the browser menu and choose “Install” or “Add to Home screen”.': 'افتح قائمة المتصفح واختر «تثبيت» أو «إضافة إلى الشاشة الرئيسية».',
  // Help topics
  'The athan did not play': 'لم يُرفع الأذان',
  'The times look wrong': 'المواقيت تبدو خاطئة',
  'The wrong city is shown': 'المدينة المعروضة خاطئة',
  'Quran or radio will not play': 'القرآن أو الإذاعة لا يعملان',
  'Something else': 'شيء آخر',
  // Help verdicts
  'Please describe it in the report below.': 'صِف المشكلة في البلاغ أدناه.',
  'You can fix this on your side:': 'تستطيع إصلاح هذا من عندك:',
  'This looks like a real problem. Please send a report below.': 'يبدو أنها مشكلة حقيقية. أرسل بلاغًا من الأسفل.',
  'Nothing wrong was found on this device. If it still happens, please send a report below.': 'لم يُعثر على خلل في هذا الجهاز. إن تكرر الأمر فأرسل بلاغًا من الأسفل.',
  // Help findings
  'Sound is not enabled on this visit. Browsers allow no sound until you tap once, every time the page is opened.': 'الصوت غير مفعّل في هذه الزيارة. المتصفحات لا تسمح بالصوت حتى تضغط مرة واحدة في كل مرة تُفتح فيها الصفحة.',
  'Enable sound now': 'فعّل الصوت الآن',
  'This device is offline and today\'s prayer times have not loaded, so no athan could be scheduled.': 'الجهاز غير متصل ومواقيت اليوم لم تُحمَّل، فلم يُجدوَل أي أذان.',
  'Today\'s prayer times have not loaded although the device is online. The time service may be down.': 'مواقيت اليوم لم تُحمَّل مع أن الجهاز متصل. قد تكون خدمة المواقيت متوقفة.',
  'Try again': 'حاول مجددًا',
  'The athan is switched off for: {x}.': 'الأذان موقوف لـ: {x}.',
  'Open Settings': 'افتح الإعدادات',
  'The athan volume is set to almost zero.': 'صوت الأذان مضبوط قرب الصفر.',
  'The browser put this page to sleep, so {l} at {t} was missed. Keep the window visible rather than minimized, or install the page as an app.': 'نوَّم المتصفح هذه الصفحة ففات {l} في {t}. أبقِ النافذة ظاهرة بدل تصغيرها، أو ثبّت الصفحة كتطبيق.',
  'Reliability tips': 'نصائح الاعتمادية',
  'Sound is enabled, today\'s times are loaded and every prayer is switched on. Press the test button to confirm you can hear it.': 'الصوت مفعّل ومواقيت اليوم محمَّلة وكل الصلوات مفعّلة. اضغط زر التجربة لتتأكد أنك تسمعه.',
  'Test the athan': 'جرّب الأذان',
  'On a phone, the athan plays only while this page is open on the screen. iPhone and Android stop web pages when the screen locks. For an athan that is always on, use the desktop app (More, then Install app).': 'على الهاتف يُرفع الأذان فقط والصفحة مفتوحة على الشاشة. iPhone و Android يوقفان صفحات الويب عند قفل الشاشة. لأذان دائم استخدم تطبيق سطح المكتب (المزيد ثم تثبيت التطبيق).',
  'Your location has not been detected yet, so the page is using its built-in default place.': 'لم يُحدَّد موقعك بعد، فالصفحة تستخدم مكانها الافتراضي.',
  'Your location is approximate. It was guessed from your internet address, which can be a different city (always so with a VPN).': 'موقعك تقريبي. خُمِّن من عنوان الإنترنت وقد يكون مدينة أخرى (ودائمًا مع VPN).',
  'Use my precise location': 'استخدم موقعي الدقيق',
  'Your internet address is in the {a} time zone but this device is set to {b}. The guessed place is probably not where you are.': 'عنوان الإنترنت في المنطقة الزمنية {a} لكن الجهاز مضبوط على {b}. المكان المخمَّن على الأرجح ليس مكانك.',
  'You entered the location by hand: {lat}, {lon}. Check those numbers, or switch automatic detection back on.': 'أدخلت الموقع يدويًّا: {lat}، {lon}. راجع الرقمين أو أعد تشغيل الكشف التلقائي.',
  'Your position was measured by this device: {lat}, {lon}. The city name is only a label; the times are calculated from those numbers, so they are right even if the label is off.': 'قاس هذا الجهاز موقعك: {lat}، {lon}. اسم المدينة مجرد تسمية؛ المواقيت تُحسب من هذين الرقمين فهي صحيحة ولو أخطأت التسمية.',
  'Calculation method: {m}. If your mosque follows another authority, choose it in Settings. This is the usual cause of a Fajr or Isha difference.': 'طريقة الحساب: {m}. إن كان مسجدك يتبع جهة أخرى فاخترها من الإعدادات. هذا هو السبب المعتاد لاختلاف الفجر أو العشاء.',
  '{m} (chosen automatically for your location)': '{m} (اختيرت تلقائيًا لموقعك)',
  'the authority for your location': 'الجهة المعتمدة في موقعك',
  'Asr is calculated the standard (Shafi\'i, Maliki, Hanbali) way. The other choice moves Asr by 30 to 60 minutes.': 'العصر محسوب على قول الجمهور (الشافعي والمالكي والحنبلي). الاختيار الآخر يحرّك العصر 30 إلى 60 دقيقة.',
  'Asr is calculated the Hanafi way. The other choice moves Asr by 30 to 60 minutes.': 'العصر محسوب على المذهب الحنفي. الاختيار الآخر يحرّك العصر 30 إلى 60 دقيقة.',
  'A difference of one to three minutes from a printed timetable is normal: timetables round and add safety margins.': 'فرق دقيقة إلى ثلاث عن الإمساكية المطبوعة طبيعي: الإمساكيات تقرّب وتضيف هامش احتياط.',
  'This device is offline. The Quran tabs and the radio are streamed, so they need a connection.': 'الجهاز غير متصل. القرآن والإذاعة يُبثّان عبر الإنترنت فيحتاجان إلى اتصال.',
  'The recitations are streamed from mp3quran.net and el-hosary.com, and the radio from the Cairo station. When one of them is down, another reciter or tab usually still plays. If nothing plays at all, please send a report below.': 'التلاوات تُبَث من mp3quran.net و el-hosary.com، والإذاعة من محطة القاهرة. إذا تعطّل أحدها فغالبًا يعمل قارئ أو تبويب آخر. وإن لم يعمل شيء فأرسل بلاغًا من الأسفل.'
};

/** Text built in scripts. Falls back to the English it was given. */
function tr(en, vars) {
  let s = (I18n.lang === 'ar' && AR_STR[en]) || en;
  if (vars) for (const [k, v] of Object.entries(vars)) s = s.split(`{${k}}`).join(v);
  return s;
}

const I18n = {
  lang: 'en',
  _orig: new Map(),   // "selector#index" -> the English that was there
  onChange: null,

  init() {
    const saved = Config.get('ui_settings.language', 'auto');
    this.lang = saved === 'ar' || saved === 'en' ? saved
      : ((navigator.language || '').toLowerCase().startsWith('ar') ? 'ar' : 'en');
    this.apply();
  },

  set(lang) {
    this.lang = lang === 'ar' ? 'ar' : 'en';
    Config.set('ui_settings.language', this.lang);
    this.apply();
    this.onChange?.();
  },

  /** Arabic wording with Western digits, so times match the countdown. */
  locale() { return this.lang === 'ar' ? 'ar-EG-u-nu-latn' : undefined; },

  prayer(name) { return PRAYER_LABELS[name][this.lang === 'ar' ? 'ar' : 'en']; },

  apply() {
    const ar = this.lang === 'ar';
    document.documentElement.lang = ar ? 'ar' : 'en';
    document.documentElement.dir = ar ? 'rtl' : 'ltr';
    for (const [selector, value, mode] of AR_DOM) {
      let nodes;
      try { nodes = document.querySelectorAll(selector); } catch { continue; }   // :has() unsupported
      nodes.forEach((el, i) => {
        const key = `${selector}#${i}`;
        const want = Array.isArray(value) && mode !== 'T' ? value[i] : value;
        if (want == null) return;
        if (mode === 'T') {
          const texts = [...el.childNodes].filter((n) => n.nodeType === 3 && n.nodeValue.trim());
          if (!this._orig.has(key)) this._orig.set(key, texts.map((n) => n.nodeValue));
          const orig = this._orig.get(key);
          const list = Array.isArray(want) ? want : null;
          texts.forEach((n, j) => {
            // a single string goes to the LAST text node (the one after the input)
            const arText = list ? list[j] : (j === texts.length - 1 ? want : null);
            n.nodeValue = ar && arText != null ? ` ${arText} ` : orig[j];
          });
        } else if (mode && mode.startsWith('A:')) {
          const attr = mode.slice(2);
          if (!this._orig.has(key)) this._orig.set(key, el.getAttribute(attr));
          el.setAttribute(attr, ar ? want : this._orig.get(key));
        } else {
          if (!this._orig.has(key)) this._orig.set(key, el.innerHTML);
          el.innerHTML = ar ? want : this._orig.get(key);
        }
      });
    }
  }
};
