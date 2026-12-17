# نتايج الاختبارات (2026-12-18، تحديث v5)

- الاختبارات اتشغلت على **نسخة معزولة**: `git clone` جديد من commit `c32f95d` في فولدر مؤقت، ومن غير أي بيانات شخصية.
- الأرقام تحت حقيقية من التشغيل ده.
- الـE2E اتشغل **مرتين ورا بعض** على نفس النسخة، وعدّى المرتين.

## النتيجة

| Suite | Command | Result |
|---|---|---|
| Rebuild | `python3 -I tools/seed_bank.py && python3 -I tools/build_content.py ..` | No warnings. 498 questions (483 in the seed + 15 from the log), 19 lessons, 71 flashcards, 10 speaking drills, 44 practice tasks, 47 documents, 36,000 planned minutes. `question_seed.json` identical to the committed file; `content.js` identical except `builtAt` |
| Unit (Node) | `node --test tests/*.test.js` | 58 tests: 57 pass, 1 skipped, 0 fail |
| Server | `python3 -W error::ResourceWarning -m unittest tests/test_server.py` | 8/8 pass, no ResourceWarning |
| SQL answers | `python3 -W error::ResourceWarning -m unittest tests/test_sql_answers.py` | 8/8 pass |
| Java answers (new) | `python3 -W error::ResourceWarning -m unittest tests/test_java_answers.py` | 1/1 pass: 4 snippets compiled with `javac` and run; each output matches the marked option |
| End-to-end (Chromium) | `python3 tests/e2e_test.py --chrome /usr/bin/google-chrome` | 97/97 pass, twice; no JS errors |
| Privacy scan | tracked and new files | No forbidden files, keys, tokens or learner text; `lab/` and `state/` unchanged |

الاختبار اللي اتعمله skip هو `real interview log … imports completely`، لأنه محتاج سجلك الشخصي، والسجل مش موجود هنا عن قصد.

## الحاجات الجديدة اللي اتغطت (v5)

- **CTFL:**
  - الـpool فيه 160 سؤال: 32/24/16/44/36/8 على الفصول، و64 learning objective، وكل حرف إجابة 40 مرة.
  - 4 mocks كاملين من غير ولا سؤال متكرر، وبعدهم التكرار بيتعلّم.
  - الـmock الكامل في المتصفح: 40 سؤال بالتوزيع 8/6/4/11/9/2 و60 دقيقة. النتيجة بتوري الفصول وبتقول ليه مش بتتحسب.
  - الـofficial sample: ‏B امبارح (37 من 40 في 70 دقيقة، non-native) بيتحسب. تكرار B مش بيتحسب. يوم واحد مش كفاية. C النهارده ≥ 90% بيعدّي الـgate. تاريخ في المستقبل بيترفض.
- **IQ والإنجليزي:** 40 سؤال لكل واحد في اليوم 97. الصفحة بتقول إنهم مش أسئلة ITI. مش بيدخلوا في أسئلة اليوم، ولا في الـmixed. امتحان الـIQ بيتصحح لوحده، ومش بيتحسب CTFL. ومش بيظهر في لوحة المتابعة كأداء مثبت ولا كجاهزية مقابلة.
- **فجوات المحتوى:** كل يوم في المنهج ليه سؤال، وكل أسبوع ليه درس، ولينكات المعامل في الدروس سليمة. أسئلة الـGenAI على الخمس فصول.
- **تصحيح آخر اليوم:** بيعرض إجابات النهارده اللي لسه متصححتش، وبيعمل prompt واحد ليهم كلهم. الرد بيتوزع على كل إجابة، والإجابات الأصلية مبتتغيرش، واللي اتصححت بتخرج من القايمة.
- **الـbackup:** التنبيه بيظهر لو فيه بيانات ومفيش backup. التحميل من التنبيه بيسجل التاريخ وبيخفيه. ولو آخر backup بقاله 9 أيام، التنبيه بيرجع، وبيظهر في شاشة "النهارده" كمان.
- **شاشة "النهارده":** أول شاشة بتفتح، وفيها الخطوة والمراجعات وتمرين واحد.
- **الكلام والكتابة:** 10 تدريبات. التايمر بيبدأ بالتحضير وبعدين الكلام. الـself-check بيتحفظ بالبنود اللي اتعلّم عليها. والإنجليزي في صفحة الجاهزية لسه "مش بيتقاس"، والعدد بيظهر كمعلومة بس.
- **الترجمة:** المفاتيح اللي بتتبني وقت التشغيل موجودة بالعربي والإنجليزي، والـplaceholder المتكرر بيتبدل كله.

## اللي فشل وقت التطوير واتصلح قبل الـpush

| Failure | Cause | Fix |
|---|---|---|
| E2E: CTFL form showed `{q}` instead of 40 in one place | Real bug: `i18n.t()` replaced only the first copy of a placeholder | `t()` replaces every copy; unit test added |
| E2E: IQ practice appeared as "interview readiness (target 85%)" on the dashboard | Real bug: the dashboard took the latest non-CTFL exam, and v5 added non-interview modes | Interview readiness uses interview modes only; admission practice is left out of demonstrated results; E2E check added |
| E2E: written-interview step timed out once in the isolated run | Test flake: a two-question Java draw can be all auto-scored (about 13% of runs before v5, 18% after), so there was nothing to grade | The step uses the Manual interview, whose pool has no auto-scored questions |
| E2E: backup reminder did not come back after a week | Test issue: it opened the same route again, so the screen did not re-render | The test opens Today, which also checks the reminder there |
| Unit: FC-014 text check failed | The seed was not rebuilt after the edit | Rebuilt; the check passes |
| `test_server.py` left sockets open (ResourceWarning) | The health check never closed its response, and the fake model server was never closed | Both closed; the suite now runs clean with `-W error::ResourceWarning` |

## اللي متنفذش (من غير ادعاء إنه عدّى)

| Not executed | Why |
|---|---|
| The official ISTQB sample exams themselves | You take them on paper; the app only records your score |
| End-of-day grading with a real Claude chat reply | Tested with a pasted reply in the documented format; a real chat reply was not available here |
| IQ and English items against ITI's real exam | ITI does not publish that exam's format |
| Speaking audio | The app does not record audio, by design |
| CT-GenAI v1.1 numbering check | The v1.1 syllabus text was not compared line by line; the mapping uses v1.0 numbers |
| E2E with your real log (`--log`) | The log is not in this environment |
| AI coach against the real API | No key, and none should be added; the proxy was tested against a fake model server |
| Firefox and Safari | Only Chromium is available here |
| Windows (`START_SW_TRAINER.bat`, Windows file semantics) | Linux environment |
| Full WCAG 2.2 audit and screen reader | Automated checks only |

## الـscreenshots

اتعملت ومتشافت، ومش متحفوظة في الريبو:

- **وقت التطوير:** شاشة "النهارده"، وتدريبات الكلام (القايمة وصفحة التدريب)، وتصحيح آخر اليوم، وصف الإنجليزي في صفحة الجاهزية.
- **من الـE2E في النسخة المعزولة:** صفحة الجاهزية بالعربي والإنجليزي، ولوحة المتابعة بالفاتح والغامق، والتدريب الخارجي، والإعدادات بالإنجليزي، والتدريب والقايمة على الموبايل.

## التشغيل اللي قبله (2026-12-17، commit `68796dd`)

Unit 40 (39 pass، 1 skipped)، وServer 8/8، وSQL 8/8، وE2E 71/71.
