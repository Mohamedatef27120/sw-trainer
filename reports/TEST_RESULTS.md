# نتايج الاختبارات (2026-12-26، تحديث v8.4.4)

- الاختبارات اتشغلت على نسخة نضيفة من الريبو (من غير أي بيانات شخصية) يوم 2026-12-26.
- الأرقام تحت حقيقية من التشغيل المحلي. ونفس الاختبارات بتشتغل على GitHub مع كل push، ونتيجتها في صفحة Actions.

## النتيجة

| Suite | Command | Local (v8.4.4) |
|---|---|---|
| Rebuild | `python3 -I tools/seed_bank.py && python3 -I tools/build_content.py ..` | No warnings. 708 questions (693 in the seed + 15 from the log), 32 lessons, 100 flashcards; two builds give the same `content.js` except `builtAt` |
| MCQ length check (in the rebuild) | `seed_bank.py` | Longest option right 24%, shortest 17% (chance 25%) |
| Unit (Node) | `node --test tests/*.test.js` | 164 tests: 163 pass, 1 skipped, 0 fail (v8.4.3: 3 new, for ShopLab in the browser) |
| Server + SQL + Java + C/C++ + problem solving + data structures | `python3 -W error::ResourceWarning -m unittest tests/test_server.py tests/test_sql_answers.py tests/test_java_answers.py tests/test_cpp_answers.py tests/test_ps_answers.py tests/test_dsa_answers.py` | 38/38 pass (v8.4.1: 7 new, for starting while an old copy or another program has the port; v8.4.2: 1 new, for a browser that knows the old copy's files) |
| End-to-end (Chrome) | `python3 tests/e2e_test.py --chrome /usr/bin/google-chrome` | 201/201 pass, no JS errors (v8.4.4: 2 new) |
| Privacy guard | tracked logs, backups, `.env`, keys, PDFs, extracted text | Clean |

فحوصات زيادة بـPlaywright (مش في الـCI):

| Check | Result |
|---|---|
| Two visitors on the same link, each opening the pages after the other had answered and saved | Nothing of one visitor appears for the other; no request to any other site; no request carries data |
| Every page of the published app, followed link by link (487 pages) | No dead link, no JavaScript error, no request to another site |
| Every page at 360 px in Arabic and English (962 pages each) | No sideways scroll |
| All 708 questions opened and answered at 360 px | No answer or explanation runs off the screen |
| Start card: 108 views (Arabic/English × light/dark/black × 360/390/1280 px × 3 states) | No overflow, contrast or label problem |
| 15 deliberate breaks in the new code (start question, restore, private sources, updates) | All 15 caught by the unit tests |
| v8.4.4: the old mistake put back (a tick on Today that nothing saves) | Both new checks catch it; on the 36 pages it was the only control without code behind it |
| v8.4.3: 1,560 requests sent to the browser ShopLab and to `lab/server.py` (in the unit tests, so on GitHub too) | Same status and same answer every time |
| v8.4 and again v8.4.2: 300 views of the plan screens (Arabic/English × light/dark/black × 320/360/390/768/1280 px × 10 states) | No sideways scroll, no cut text, every text has enough contrast |
| v8.4.2: every main page opened by somebody new, in Arabic and English (31 pages each) | All counts are zero; no date, round or name of another learner |
| v8.4.2: a computer on v8.4 whose own plan was put off to the next day | Keeps the plan and the answers, gets the new files on the next opening, and one tap starts the plan today; opens offline |
| v8.4.2: 15 deliberate breaks in the new code (the first day, tomorrow, the round, dates from a log, texts, version) | 14 caught at once; a test was added for the other one, and it is caught now |
| v8.4: a phone that already has v8.3.1, with a start day, a tick and an answer saved | Gets v8.4 on the next opening, keeps all three, and opens offline |
| v8.4: 24 deliberate breaks in the new code (hours of a day, days off, counted hours, exam weeks, which line is shown, missing texts and drawings) | 23 caught at once; a test was added for the other one, and it is caught now |

- الاختبار اللي اتعمله skip هو `real interview log … imports completely`، لأنه محتاج سجل شخصي، والسجل مش موجود هنا عن قصد.

## الحاجات الجديدة اللي اتغطت (v8.4.2)

- **النهارده ولا بكرة:** في الخطة الجاهزة وفي خطتك. اليوم اللي بتختاره هو يوم مذاكرة كامل حتى لو مش من أيامك الثابتة، وبعد أسبوع نفس اليوم بيرجع أجازة عادي.
- **«ابدأ من النهارده»:** بيظهر بس لو الخطة لسه مبدأتش. والرجوع للخطة الجاهزة بيسأل على أول يوم، والعلامات بتفضل.
- **جولة التدريب:** أي حد جديد في جولة 1. واللي عنده إجابات من قبل التحديث جولته زي ما هي، واللي بيستورد سجل فيه جولة أولى بيكمل في التانية.
- **مفيش كلام عن حد بعينه:** الاختبار بيقرا كل المستندات والكود، ويقع لو لقى جملة بتحكي حد طلب إيه أو بدأ إمتى.
- **الملفات الجديدة بتوصل على طول:** المتصفح اللي فاكر ملفات النسخة القديمة بياخد الجديدة، حتى لو تاريخ الملفات واحد أو أقدم.
- **الشعار:** نفس الدعسوقة في الأيقونة وفوق وفي صورة اللينك، والصور بتترسم من ملف واحد.

## الحاجات الجديدة اللي اتغطت (v8.4.1)

- **نسخة قديمة شغالة على نفس البورت:** النسخة الجديدة بتقول رقم القديمة ومبتشتغلش وراها في صمت. Enter بيقفل القديمة ويفتح الجديدة، وN بيسيبها.
- **برنامج تاني على البورت:** بيتقال عنه ومبيتقفلش.
- **رقم النسخة:** اللي ظاهر في القايمة هو نفسه رقم الملفات اللي شغالة فعلًا.
- الجزء الخاص بـWindows متجربش على جهاز Windows. المتجرب منه قراية نتيجة `netstat` بأكتر من لغة.

## الحاجات الجديدة اللي اتغطت (v8.4)

- **رتّب خطتك بنفسك:** أي عدد أيام من واحد لسبعة، وأي أجازة، وأي مواد، ومن نص ساعة لـ10 ساعات في اليوم. كل يوم مذاكرة مجموعه بيطلع نفس الساعات المختارة بالظبط، ومفيش مادة بتتكرر في نفس اليوم، وكل مادة بتاخد ساعاتها كلها قبل يوم نهايتها.
- **هتخلص إمتى:** بتتغير مع كل اختيار قبل الحفظ، وهي نفسها اللي بتظهر في «خطتي» بعد الحفظ. وزيادة الساعات أو الأيام عمرها ما بتطوّل الخطة.
- **الحاجات اللي بتترفض:** مادة من غير ساعات، وأسبوع من غير أيام مذاكرة، وسنة مكتوبة غلط. (أول يوم لو طلع أجازة: من v8.4.2 بيبقى يوم مذاكرة المرة دي.)
- **تغيير الخطة في النص:** الساعات اللي اتعلّم عليها بتفضل محسوبة، حتى لو كانت على الخطة الجاهزة. ولو مفيش يوم فات، يوم النهاية بيفضل زي ما هو.
- **الجمل:** جملة لكل حالة، بالعربي والإنجليزي، ومفيش جملة مكررة ولا جملة مبتظهرش. واختبار بيتأكد إن مفيش جملة بتقول «خلصت» والعلامات بتقول غير كده.
- **الرسومات:** موجودة جنب عنوان الـ18 صفحة، وألوانها من ألوان التطبيق، ومخفية عن قارئ الشاشة، وحركتها بتقف لو الجهاز طالب حركة أقل.
- **النسخة الاحتياطية:** خطتك اللي رتّبتها بتتنقل معاك لجهاز تاني.

## الحاجات الجديدة اللي اتغطت (v8.3)

- **«هتبدأ إمتى؟»:** حد بيفتح لأول مرة بعد شهرين بيتسأل ومش بيشوف مواعيد حد تاني. أي يوم يتفتح فيه بيعرض «النهارده» والسبت الجاي. سنة مكتوبة غلط بتترفض. الاختيار بالكيبورد بس شغال. والاختيار بيفضل بعد ما تقفل وتفتح.
- **اللي كان ماشي على الخطة قبل التحديث:** بيتسأل سطر واحد يأكّد البداية، وعلاماته زي ما هي. واللي عنده يوم محفوظ مش بيتسأل.
- **الاسترجاع على جهاز جديد:** خطة النسخة الاحتياطية بتغلب اليوم اللي اتداس عليه أول ما التطبيق اتفتح، إلا لو كان فيه حاجة اتعلّم عليها.
- **المصادر والخصوصية:** اختبار بيقرا كل الملفات المنشورة ويقع لو لقى لينك أو ملف من بوست، أو لينك كورس بره القايمة المعروفة، أو كلام عن متدرب بعينه، أو إيميل أو رقم موبايل، أو اتصال جديد بالنت. وفي المتصفح: أيام الخطة فيها الـ11 لينك العامة بس، وجدول «المصادر» مش موجود. واختبار تاني بيضيف ملف مصادر خاص ويتأكد إنه بيظهر على الجهاز ده بس، وإن لينك مش http بيترفض، وإن أي تصحيح جديد في سؤال بيغلب الكلام القديم، وإن الملف ده مبيمسحش حاجة حتى في زرار الاستبدال.
- **التحديثات:** الـservice worker بيسأل السيرفر على كل ملف، فالنسخة القديمة والجديدة مش بتتخلط.
- **الكلام المخلوط:** الجملة العربي اللي بتبدأ بكلمة إنجليزي بتظهر من اليمين، والكود الطويل في الاختيارات بيلف على الموبايل.

## الحاجات الجديدة اللي اتغطت (v8.2)

- **بداية الخطة في أي يوم:** بداية يوم تلات بتفضل تلات، وكل أسبوع خطة (7 أيام من البداية) فيه 5 أيام مذاكرة ويوم مراجعة ويوم أجازة و1560 دقيقة، وده اتجرب لكل أيام الأسبوع السبعة. والامتحان التجريبي بيبقى في أول يوم مذاكرة، حتى لو البداية خميس أو جمعة.
- **التنقل:** «رجوع» بيرجع للصفحات اللي اتفتحت قبل كده بالترتيب، و«تقدّم» بيرجع للي رجعت منها، وأي زرار مفيش مكان يروحه بيتقفل. ولو فتحت صفحة سؤال على طول، «رجوع» بيطلعك للبنك، وبعدين للنهارده، وبعدين بيتقفل. و«التالي» في صفحة سؤال بيفتح السؤال اللي بعده، وفي أول درس «السابق» مقفول. وعلى الموبايل فيه شريط تحت فيه 5 عناصر، والصفحة الحالية متعلّم عليها، و«المزيد» بيفتح القايمة. وعلى الشاشة العريضة الشريط ده مش ظاهر.
- **المايك:** تسجيل حقيقي من مايك Chrome الوهمي اتفك (webm/opus، حوالي 2.5 ثانية، فيه صوت). ولو خرجت من التمرين وهو بيسجّل، المايك بيقف والمقطع بيتحفظ (كان قبل كده بيفضل يسجّل). ولو الإذن اترفض، بتظهر رسالة والتمرين بيكمل من غير تسجيل.
- **العدّ التنازلي:** «فاضل كام يوم» على فترة امتحان CTFL وعلى ITI، في «خطتي» وفي «النهارده». بيتظبط مع إعدادات الخطة، ولما تسجّل ميعاد الامتحان الحقيقي بيتكتب بداله «امتحنت CTFL يوم …».
- **الفحص الشامل للصفحات:** لقى 3 مشاكل واتصلحوا: لون الكلام الرمادي في الثيم الفاتح كان أقل من حد القراءة (4.1 و4.3 بدل 4.5)، وصفحة المنهج كانت بتعمل scroll بالعرض على الموبايل بسبب قايمة المواد، وكلمات الـkey terms في الدروس كانت بتتقري كلمة واحدة لازقة في قارئ الشاشة.
- **المراجع:** ترقيم أسئلة CT-GenAI اتراجع على الـrelease notes الرسمية بتاعة v1.1، ومفيش LO اتغير رقمه أو اتضاف أو اتشال. وأرقام امتحان CTFL (40 سؤال، والنجاح من 26، و60 دقيقة أو 75، وتوزيع الفصول والـK-levels) اتراجعت على جداول ISTQB v1.21 بتاريخ 2026-11-09، وطلعت نفس أرقام v1.18.

## الحاجات الجديدة اللي اتغطت (v8)

- **صفحة «خطتي»:** أول يوم في الخطة 5 ساعات (CTFL وJava وإنجليزي) ومعاه الامتحان التجريبي، وعلامة «خلصت» بتتحفظ على الجهاز، والخميس ساعة مراجعة، والجمعة أجازة (لأن البداية يوم سبت)، ويوم حد في تحضير ITI فيه 5 بلوكات ومعاهم SQL. ولما الفصل 1 يخلص، اليوم اللي بعده بيبدأ الفصل 2، وزرار «اتمرن على الفصل 2» بيفتح البنك على الفصل ده بس. وزرار «طبّق مواعيد الخطة» بيخلي الهدف 300 دقيقة والجمعة أجازة.
- **شرط الحجز:** 29 من 40 مش بيتحسب، والتكرار مش بيتحسب، وset واحد مش كفاية، وA وC بـ34 و30 بيعدّوا الشرط. صفحة البوابات ولوحة المتابعة وصفحة «خطتي» بيقولوا نفس النتيجة.
- **الـaccessibility:** صفحة «خطتي» ويومين منها اتضافوا للفحص: 31 صفحة × عرضين (موبايل وديسكتوب)، كل خانة ليها label ومفيش scroll بالعرض.
- **الأكواد:** الـ12 مسألة بإجابات C وJava اتعملها compile (بـ`-Wall -Wextra -Werror` والـsanitizers في C) واتشغلت على 57 input، وكلها طبعت المتوقع بالظبط. والـtest بيتأكد إن الكود اللي بيظهر في التطبيق هو نفسه اللي اتجرب.
- **الـtraces والـIQ:** الـstack والـqueue والـbinary search والـbubble sort والـtree traversals و14 سؤال IQ اتحسبوا تاني في Python، وكل إجابة مطابقة للاختيار الصح.

## الحاجات الجديدة اللي اتغطت (v7)

- **ملفات المتدرب:**
  - السيرفر بيعرض الملفات اللي في `../sources` بس (الاسم والنوع والحجم)، وكل ملف بيتفتح بنفس حجمه.
  - النسخة العامة فيها `sources_text.js` فاضي و`sources: []`.
  - الـCI والـworkflow بتاع النشر بيرفضوا أي PDF أو نص مستخرج، واتجربوا ووقفوا فعلًا.
- **C وC++:**
  - الـ89 سؤال كود اتعملهم compile واتشغلوا بـgcc (C11) وg++ (C++17)، مع sanitizers للـundefined behavior والذاكرة. كل ناتج طابق الإجابة المعلّمة.
  - الـ8 أسئلة "Compilation error" اتأكد إن الـcompiler رفضها بالرسالة المتوقعة (read-only، وprivate، وprotected، وinaccessible، وabstract، وambiguous، وno matching function).
  - الـ13 مثال اللي في الدروس اتشغلوا، وكل واحد طبع اللي مكتوب في تعليقه.
  - اتأكدنا إن الـtest بيمسك الغلط: كود فيه overflow لـint، وكود بيقرا بره الـarray، الاتنين فشلوا زي ما المفروض.
  - في الـE2E: سؤال C/C++ بيعرض الكود كـcode block، والدرس فيه مثال وأسئلة، وصفحة بلوك يوم 42 بتشاور على درس الـpointers، ويوم 10 مفيهوش. وامتحان C/C++ بيتصحح لوحده من أسئلة المادة دي بس.
- **نشر الموبايل (من غير نشر):**
  - خطوات الـworkflow اتشغلت محليًا وطلّعت فولدر حجمه 2.6 MB.
  - الفولدر ده اتقدم من فولدر فرعي زي GitHub Pages بالظبط: التطبيق فتح، والـservice worker اشتغل، والمكتبة قالت إن الـPDFs مش موجودة، وسؤال C++ ظهر، والتطبيق فتح من غير نت، ومفيش أخطاء JavaScript.

## اللي فشل وقت التطوير واتصلح قبل الـpush

| Failure | Cause | Fix |
|---|---|---|
| The restore message disappeared at once (v8.3) | The page is redrawn right after a restore, and that wiped the message | The message is shown after the redraw |
| After an update some files were new and some old (v8.3) | GitHub Pages lets a browser reuse a file for 10 minutes | The service worker asks the server about every file |
| About 90 Arabic paragraphs ran left to right | `dir="auto"` looks at the first letter, and they begin with an English term | Each block's direction follows most of its letters |
| Long code in an answer pushed the phone page sideways | One unbreakable code word is wider than the screen | Long code words wrap |
| Snippet CP-3707 used `y += y -= 4` | Two unsequenced changes to the same variable: undefined behaviour in C (the sanitizers do not see this kind) — found by review | Replaced by a defined comma-operator example; its output re-checked |
| The code showed twice on a C/C++ question | The Arabic prompt repeated the code block, and every view shows both prompts | The Arabic prompt points to the code above |
| Unit test expected exactly 71 flashcards | v7 appends cards FC-072…100 | The test counts the older cards and checks the first v7 card id |
| Pages workflow refused to publish | Its privacy pattern also matched the synthetic `tests/fixtures/sample_interview_log.md` | The pattern now names the real private files, as in the CI guard |
| E2E exam check could pass by chance | It accepted any page text when the drawn question had no code | It checks code is shown exactly when the first drawn question has code |
| Translation test: missing key `questions` | The exam navigation label used a key that did not exist | New key `examQuestionsNav` |

## اللي متنفذش (من غير ادعاء إنه عدّى)

| Not executed | Why |
|---|---|
| C/C++ answers with Windows compilers (MSVC, MinGW) | Checked with gcc/g++ 13 on Linux only; the questions avoid compiler-specific behaviour (int size, padding, byte order) |
| Leak detection for the C/C++ snippets | LeakSanitizer did not report in this sandbox; every snippet that allocates also frees (checked by reading) |
| The official ISTQB sample exams themselves | They are taken on paper; the app only records the score |
| ITI's real admission exams (IQ, English, technical) | ITI does not publish them; the practice is general |
| Recording with a real microphone, install on a real phone | Chrome's fake microphone was used (the recorded clip decodes and has sound); the app is on https (GitHub Pages) but was not installed or tested on a real phone yet |
| Reading the CT-GenAI v1.1 syllabus PDF itself | It downloads as binary here; the check used the official v1.1 release notes (no LO renumbered, added or removed) |
| E2E with a real interview log (`--log`) | No personal log is in this environment |
| AI coach against the real API | No key, and none should be added |
| Firefox, Safari and Windows | Only Chrome on Linux, here and in CI |
| Full WCAG 2.2 audit and screen reader | Automated checks only |

## التشغيلات اللي قبله

- **v8.2 (2026-12-19):** Unit 103 (102 pass، 1 skipped)، وPython 30/30، وE2E 152/152 محلي وعلى GitHub. واتنشرت في نفس اليوم.
- **v8.1 (2026-12-18):** Unit 94 (93 pass، 1 skipped)، وServer 10/10، وE2E 142/142، وعدّت على GitHub.
- **v8 (2026-12-18):** Unit 94 (93 pass، 1 skipped)، وPython 30/30، وE2E 137/137 محلي و136/136 على GitHub.
- **v6 (2026-12-18):** Unit 80 (79 pass، 1 skipped)، وPython 18/18، وE2E 118/118 مرتين ومرة على GitHub.
- **v5 (2026-12-18):** Unit 58 (57 pass، 1 skipped)، وServer 8/8، وSQL 8/8، وJava 1/1، وE2E 97/97 مرتين.
