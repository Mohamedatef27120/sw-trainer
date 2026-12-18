# نتايج الاختبارات (2026-12-18، تحديث v6)

- الاختبارات اتشغلت على **نسخة معزولة**: `git clone` جديد من commit `a48013e` (آخر commit فيه كود) في فولدر مؤقت، ومن غير أي بيانات شخصية. الـcommit اللي بعده فيه تقارير بس.
- الـE2E اتشغل **مرتين ورا بعض** على نفس النسخة، وعدّى المرتين.
- نفس الـcommit اتشغل كمان على **GitHub Actions** (Ubuntu وChrome)، وكل الخطوات عدّت: <https://github.com/Mohamedatef27120/sw-trainer/actions/runs/50217456440>. وقبله `05b06a4` عدّى كمان.
- الأرقام تحت حقيقية من التشغيلين دول.

## النتيجة

| Suite | Command | Isolated clone | GitHub Actions |
|---|---|---|---|
| Rebuild | `python3 -I tools/seed_bank.py && python3 -I tools/build_content.py ..` | No warnings. 514 questions (499 in the seed + 15 from the log), 19 lessons, 71 flashcards, 10 speaking drills, 44 practice tasks, 48 documents (the hosting guide is new in the library), 36,000 planned minutes. `question_seed.json` identical to the committed file; `content.js` identical except `builtAt` | Same comparison, passed |
| MCQ length check (in the rebuild) | `seed_bank.py` | Longest option right 25%, shortest 17%, "drop absolute words" 29% (chance 25%) | Same numbers |
| Unit (Node) | `node --test tests/*.test.js` | 80 tests: 79 pass, 1 skipped, 0 fail | 80: 79 pass, 1 skipped |
| Server + SQL + Java | `python3 -W error::ResourceWarning -m unittest tests/test_server.py tests/test_sql_answers.py tests/test_java_answers.py` | 18/18 pass (server 9, SQL 8, Java 1), no ResourceWarning | 18/18 pass |
| End-to-end (Chrome) | `python3 tests/e2e_test.py --chrome /usr/bin/google-chrome` | 118/118 pass, twice; no JS errors | 118/118 pass |
| Privacy guard | tracked files: logs, backups, `.env`, keys, chat exports | Clean | Clean |

الاختبار اللي اتعمله skip هو `real interview log … imports completely`، لأنه محتاج سجلك الشخصي، والسجل مش موجود هنا عن قصد.

## الحاجات الجديدة اللي اتغطت (v6)

- **طول الاختيارات:** الـbuild بيحسب نسبة صح "أطول اختيار" و"أقصر اختيار" و"شيل الكلمات المطلقة وخمّن"، وبيوقف لو عدّت الحدود. الـtest اتجرب على البنك القديم ووقف فعلًا.
- **CTFL K-levels:** كل mock كامل فيه K1 ‏8، وK2 ‏24، وK3 ‏8، وكل فصل بتوزيعه. الـmock اللي توزيعه غلط مبيتحسبش. صفحة النتيجة فيها جدول الـK-levels.
- **البلاغات:** بلاغ اتسجل، وظهر في `#/issues`، واتقفل، واتنزل Markdown من غير إجابات.
- **البوابات:** 8 كروت. بوابة CTFL مبتعدّيش غير لما غلطات الـofficial set اتعلّم إنها اتراجعت. بوابة البرمجة بتقول إن ناقصها حاجتين. لوحة المتابعة بتوري نفس الحالة.
- **الـflashcards:** في أول يوم: 0 مستحقة، و10 جديدة بالكتير، والباقي (60 أو أكتر) مقفول لحد يومه.
- **المراجعة الأسبوعية:** الستة أجزاء، والفترة بتتغير، والتصدير من غير إجابات.
- **التسجيل:** بمايك وهمي من Chrome: التسجيل بيبدأ مع وقت الكلام، وبيتحفظ، وبيتسمع، وبيتمسح، والـreset بيلغيه. الـCSP بيسمح بالصوت من `blob:` بس.
- **الترجمة:** كل `T(key)` في الكود ليه ترجمة، ومفيش مفتاح متكرر. صفحة الإعدادات بالعربي بتعرض "600 ساعة · 200 جلسة × 180 دقيقة".
- **إمكانية الوصول:** 28 صفحة × عرضين + 3 نوافذ: 0 خانة من غير label، و0 زرار من غير اسم، و0 scroll للجنب. اتأكدنا إن الـcheck بيمسك الغلط: لما شيلنا الـlabels من صفحة الإعدادات طلّع 5.
- **الـoffline:** الـservice worker شغال ومتحكم في الصفحة. من غير نت، التطبيق بيفتح وبيعرض بنك الأسئلة، والكوتش مبيرجعش من الـcache. Chrome شايف الـmanifest من غير أخطاء.
- **الـCI:** الـprivacy guard اتجرب بـ`state/HANDOFF.md` وملف backup وkey مزروعين، ووقف عليهم التلاتة.

## اللي فشل وقت التطوير واتصلح قبل الـpush

| Failure | Cause | Fix |
|---|---|---|
| Coach hint named `START_ACADEMY.bat` | Real bug: that file does not exist; the launcher is `START_SW_TRAINER.bat` | Fixed in the hint and in the coach message |
| E2E: "mobile overflow on issues" | Real layout bug: an off-screen copy box pushed the RTL page sideways | The Markdown preview is a collapsible block |
| Explanations of EL-9723 and JV-5201 no longer matched their options | Option text was rewritten for item 1 | Explanations updated (English and Arabic) |
| Arabic "≥" shown mirrored in RTL | Bidi mirroring of the symbol | Written as words ("أو أكتر") |
| New duplicate-key test failed twice | Two keys added in this update reused existing names (`labsSub`, `netMinutes`), so one text would have replaced the other | Renamed before commit |
| E2E: Settings checks looked for "600 h" | Test expected the old English text, which is now translated | Test checks the Arabic text |
| E2E offline step: two console errors | While offline the browser logs the refused coach health check (`ERR_INTERNET_DISCONNECTED`) | Expected; only that message is ignored, and only during the offline step |
| Readiness unit test after the gate change | `ctflGatePassed` started taking all data instead of a list of exams | It accepts both |

## اللي متنفذش (من غير ادعاء إنه عدّى)

| Not executed | Why |
|---|---|
| The official ISTQB sample exams themselves | You take them on paper; the app only records your score |
| End-of-day grading with a real Claude chat reply | Tested with a pasted reply in the documented format |
| IQ and English items against ITI's real exam | ITI does not publish that exam's format |
| Recording with a real microphone | Chrome's fake microphone was used; nobody listened to a real recording |
| Install on a phone | Needs an https host, which is your decision; install and offline were checked on desktop Chrome only |
| CT-GenAI v1.1 numbering check | The v1.1 syllabus was not compared line by line; the mapping uses v1.0 numbers |
| E2E with your real log (`--log`) | The log is not in this environment |
| AI coach against the real API | No key, and none should be added; the proxy was tested against a fake model server |
| Firefox and Safari | Only Chrome/Chromium, here and in CI |
| Windows (`START_SW_TRAINER.bat`, Windows file semantics) | Linux here, Ubuntu in CI |
| Full WCAG 2.2 audit and screen reader | Automated checks only (stricter now, still automated) |

## الـscreenshots

اتعملت ومتشافت، ومش محفوظة في الريبو: البوابات، والمراجعة الأسبوعية، والإعدادات بالعربي، والمكتبة على الموبايل، والأيقونات، وscreenshots الـE2E في النسخة المعزولة.

## التشغيلات اللي قبله

- **v5 (2026-12-18، commit `c32f95d`):** Unit 58 (57 pass، 1 skipped)، وServer 8/8، وSQL 8/8، وJava 1/1، وE2E 97/97 مرتين.
- **v4 (2026-12-17، commit `68796dd`):** Unit 40 (39 pass، 1 skipped)، وServer 8/8، وSQL 8/8، وE2E 71/71.
