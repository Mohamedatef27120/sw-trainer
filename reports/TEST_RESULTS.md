# نتايج الاختبارات (2026-12-18، تحديث v8)

- الاختبارات اتشغلت على نسختي من الريبو (من غير أي بيانات شخصية)، وبعدين على **GitHub Actions** على commit `0c6df2e` ([run 50322807992](https://github.com/Mohamedatef27120/sw-trainer/actions/runs/50322807992))، وكل الخطوات عدّت.
- الأرقام تحت حقيقية من التشغيلين دول.
- التطبيق منشور على GitHub Pages: <https://mohamedatef27120.github.io/sw-trainer/>. آخر نشر كان من commit `bd69688` ([run 50324042603](https://github.com/Mohamedatef27120/sw-trainer/actions/runs/50324042603))، وعدّى. النشر لسه يدوي: شغّل الـworkflow تاني بعد أي تعديل في التطبيق أو المحتوى.

## النتيجة

| Suite | Command | Local | GitHub Actions |
|---|---|---|---|
| Rebuild | `python3 -I tools/seed_bank.py && python3 -I tools/build_content.py ..` | No warnings. 708 questions (693 in the seed + 15 from the log), 32 lessons, 100 flashcards, 48 documents | Same, and `content.js` identical to a fresh build except `builtAt` |
| MCQ length check (in the rebuild) | `seed_bank.py` | All MCQs: longest option right 24%, shortest 17% (chance 25%) | Same numbers |
| Unit (Node) | `node --test tests/*.test.js` | 94 tests: 93 pass, 1 skipped, 0 fail (12 new for the plan) | 94: 93 pass, 1 skipped |
| Server + SQL + Java + C/C++ + problem solving + data structures | `python3 -W error::ResourceWarning -m unittest tests/test_server.py tests/test_sql_answers.py tests/test_java_answers.py tests/test_cpp_answers.py tests/test_ps_answers.py tests/test_dsa_answers.py` | 30/30 pass | 30/30 pass |
| End-to-end (Chrome) | `python3 tests/e2e_test.py --chrome /usr/bin/google-chrome` | 137/137 pass, no JS errors | 136/136 pass |
| Privacy guard | tracked logs, backups, `.env`, keys, PDFs, extracted PDF text | Clean | Clean |

- الاختبار اللي اتعمله skip هو `real interview log … imports completely`، لأنه محتاج سجلك الشخصي، والسجل مش موجود هنا عن قصد.
- الـE2E عندي 137 والـCI 136، لأن فيه check زيادة بيفتح PDF من فولدر `sources` اللي على جهازي بس.

## الحاجات الجديدة اللي اتغطت (v8)

- **صفحة «خطتي»:** يوم السبت 19 ديسمبر 5 ساعات (CTFL وJava وإنجليزي) ومعاه الامتحان التجريبي، وعلامة «خلصت» بتتحفظ على الجهاز، والخميس ساعة مراجعة، والجمعة أجازة، ويوم حد في تحضير ITI فيه 5 بلوكات ومعاهم SQL. ولما الفصل 1 يخلص، اليوم اللي بعده بيبدأ الفصل 2، وزرار «اتمرن على الفصل 2» بيفتح البنك على الفصل ده بس. وزرار «طبّق مواعيد الخطة» بيخلي الهدف 300 دقيقة والجمعة أجازة.
- **شرط الحجز:** 29 من 40 مش بيتحسب، والتكرار مش بيتحسب، وset واحد مش كفاية، وA وC بـ34 و30 بيعدّوا الشرط. صفحة البوابات ولوحة المتابعة وصفحة «خطتي» بيقولوا نفس النتيجة.
- **الـaccessibility:** صفحة «خطتي» ويومين منها اتضافوا للفحص: 31 صفحة × عرضين (موبايل وديسكتوب)، كل خانة ليها label ومفيش scroll بالعرض.
- **الأكواد:** الـ12 مسألة بإجابات C وJava اتعملها compile (بـ`-Wall -Wextra -Werror` والـsanitizers في C) واتشغلت على 57 input، وكلها طبعت المتوقع بالظبط. والـtest بيتأكد إن الكود اللي بيظهر في التطبيق هو نفسه اللي اتجرب.
- **الـtraces والـIQ:** الـstack والـqueue والـbinary search والـbubble sort والـtree traversals و14 سؤال IQ اتحسبوا تاني في Python، وكل إجابة مطابقة للاختيار الصح.

## الحاجات الجديدة اللي اتغطت (v7)

- **الـPDFs:**
  - السيرفر بيعرض الملفات اللي في `../sources` بس (الاسم والنوع والحجم)، وكل ملف بيتفتح بنفس حجمه.
  - النسخة العامة فيها `sources_text.js` فاضي و`sources: []`.
  - الـCI والـworkflow بتاع النشر بيرفضوا أي PDF أو نص مستخرج. ده اتجرب على الـcommit القديم اللي كان فيه الـPDFs، ووقف فعلًا.
- **C وC++:**
  - الـ89 سؤال كود اتعملهم compile واتشغلوا بـgcc (C11) وg++ (C++17)، مع sanitizers للـundefined behavior والذاكرة. كل ناتج طابق الإجابة المعلّمة.
  - الـ8 أسئلة "Compilation error" اتأكد إن الـcompiler رفضها بالرسالة المتوقعة (read-only، وprivate، وprotected، وinaccessible، وabstract، وambiguous، وno matching function).
  - الـ13 مثال اللي في الدروس اتشغلوا، وكل واحد طبع اللي مكتوب في تعليقه.
  - اتأكدنا إن الـtest بيمسك الغلط: كود فيه overflow لـint، وكود بيقرا بره الـarray، الاتنين فشلوا زي ما المفروض.
  - في الـE2E: سؤال C/C++ بيعرض الكود كـcode block، والدرس فيه مثال وأسئلة، وصفحة بلوك يوم 42 بتشاور على درس الـpointers، ويوم 10 مفيهوش. وامتحان C/C++ بيتصحح لوحده من أسئلة المادة دي بس.
- **نشر الموبايل (من غير نشر):**
  - خطوات الـworkflow اتشغلت محليًا وطلّعت فولدر حجمه 2.6 MB.
  - الفولدر ده اتقدم من فولدر فرعي زي GitHub Pages بالظبط: التطبيق فتح، والـservice worker اشتغل، والمكتبة قالت إن الـPDFs مش موجودة، وسؤال C++ ظهر، والتطبيق فتح من غير نت، ومفيش أخطاء JavaScript.

## تنضيف الـhistory (بعد موافقتك)

- قبل الـforce push اتأكدنا من الـhistory الجديد: 30 commit زي ما هما، ونفس الـsubject والتاريخ لكل commit، وآخر commit محتواه مطابق للنسخة المنشورة بالظبط.
- ومفيش أي ملف PDF في أي commit، وكل نسخ `sources_text.js` هي الملف الفاضي، وجملة إجابتك القديمة مش موجودة في أي commit.
- كل الـcommits باسمك (`Mohamedatef27120`)، ومفيش أي `Co-authored-by`. وصفحة الـcontributors على GitHub فيها اسمك بس.
- بعد الـforce push، GitHub كان لسه بيفتح الـcommits القديمة برقمها في الريبو القديم: ملف PDF قديم كان لسه موجود تحت رقم commit قديم.
- عشان كده الـhistory النضيف اترفع على ريبو جديد خالص. فيه نفس الـ32 commit، والـcontributors فيها اسمك بس، والـCI عدّى فيه.
- في الريبو الجديد، طلب أي commit قديم برقمه بيرجع "No commit found"، وملف الـPDF القديم مش موجود.
- بعد ما مسحت الريبو القديم وسمّيت الجديد `sw-trainer` وخليته Public، اتأكدنا تاني على نفس الاسم:
  - الريبو Public، وفيه `main` و`wip/questions-v2` على نفس الـcommit، والـcontributors فيها اسمك بس.
  - طلب الـcommits القديمة (`1d127a7` و`a59e0cc` و`2563ebc`) بيرجع "No commit found"، وملف الـPDF القديم بيرجع 404، وصفحة commit قديم على الموقع بتفتح 404.
  - تشغيلات Actions كلها من الريبو الجديد، وكلها عدّت.

## اللي فشل وقت التطوير واتصلح قبل الـpush

| Failure | Cause | Fix |
|---|---|---|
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
| The official ISTQB sample exams themselves | You take them on paper; the app only records your score |
| ITI's real admission exams (IQ, English, technical) | ITI does not publish them; the practice is general |
| Recording with a real microphone, install on a real phone | Chrome's fake microphone was used; the app is on https now (GitHub Pages), but it was not installed or tested on a real phone yet |
| CT-GenAI v1.1 numbering check | The mapping uses v1.0 numbers |
| E2E with your real log (`--log`) | The log is not in this environment |
| AI coach against the real API | No key, and none should be added |
| Firefox, Safari and Windows | Only Chrome on Linux, here and in CI |
| Full WCAG 2.2 audit and screen reader | Automated checks only |

## التشغيلات اللي قبله

- **v6 (2026-12-18، commit `6764274` قبل تنضيف الـPDFs):** Unit 80 (79 pass، 1 skipped)، وPython 18/18، وE2E 118/118 مرتين ومرة على GitHub.
- **v5 (2026-12-18، commit `d72272c`):** Unit 58 (57 pass، 1 skipped)، وServer 8/8، وSQL 8/8، وJava 1/1، وE2E 97/97 مرتين.
