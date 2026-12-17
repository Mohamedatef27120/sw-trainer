# نتايج الاختبارات (2026-12-17)

- الاختبارات اتشغلت على **نسخة معزولة**: `git clone` جديد من commit `68796dd` في فولدر مؤقت، ومن غير أي بيانات شخصية.
- الأرقام تحت حقيقية من التشغيل ده.

## النتيجة

| Suite | Command | Result |
|---|---|---|
| Rebuild | `python3 -I tools/seed_bank.py && python3 -I tools/build_content.py ..` | No warnings. 215 questions, 71 flashcards, 44 practice tasks, 47 documents, 36,000 planned minutes. `content.js` identical to the committed file except `builtAt` |
| Unit (Node) | `node --test tests/*.test.js` | 40 tests: 39 pass, 1 skipped, 0 fail |
| Server | `python3 -m unittest tests/test_server.py` | 8/8 pass |
| SQL answers | `python3 -W error::ResourceWarning -m unittest tests/test_sql_answers.py` | 8/8 pass |
| End-to-end (Chromium) | `python3 tests/e2e_test.py --chrome /usr/bin/google-chrome` | 71/71 pass, no JS errors |
| Privacy scan | tracked and new files | No forbidden files, keys, tokens or learner text |

الاختبار اللي اتعمله skip هو `real interview log … imports completely`، لأنه محتاج سجلك الشخصي، والسجل مش موجود هنا عن قصد.

## الحاجات الجديدة اللي اتغطت

- **صفحة الجاهزية:**
  - بتحسب الإجابة المستقلة الناجحة بس، ومرة واحدة لكل سؤال.
  - مش بتحسب المحاولات القديمة، ولا اللي فيها hint، ولا اللي بعد التصحيح.
  - الـtest case لازم يبقى ليه دليل.
  - الـbug الافتراضي أو الناقص مش بيتحسب.
  - فتح الصفحة مش بيغير أي سجل.
  - أرقام السوق مطابقة للـCSV.
- **المراجعات:** أربع مراجعات في أيام مختلفة ومترتبة. اتجرب كل يوم في الأسبوع مع 5 إعدادات راحة.
- **البطاقات:** النص المتصحح بيوصل للبطاقة القديمة، والـreps والـdue والسجل بيفضلوا زي ما هم.
- **الترقية:** كل سجلات المتدرب بتفضل زي ما هي بعد تحديث المحتوى.
- **السيرفر:**
  - الـDNS rebinding بيترفض في GET وPOST.
  - المسارات الشبه Windows بترجع 404.
  - الـHEAD من غير body.
- **الترجمة:** كل مفتاح في الواجهة ليه عربي وإنجليزي، ومفيش مفتاح ناقص.
- **المحتوى:** مجموعة v4، وتصحيحات المراجعة، وQ015، والمهام التكميلية جوه بلوكات من غير ساعات زيادة.

## اللي فشل وقت التطوير واتصلح قبل الـcommit

| Failure | Cause | Fix |
|---|---|---|
| E2E: weakness had 3 reviews instead of 4 | Real bug: from a Thursday with Fri/Sat off, +1 and +3 both became Sunday and one review overwrote the other | `rules.reviewDates` |
| E2E: corrected FC-014 did not reach a studied card | `put()` removes the `seeded` flag, so the first version of the refresh skipped studied cards | The refresh now identifies content cards by id |
| E2E: readiness page opened the dashboard | Route not registered | `ROUTES` in `app.js` |

## اللي متنفذش (من غير ادعاء إنه عدّى)

| Not executed | Why |
|---|---|
| E2E with your real log (`--log`) | The log is not in this environment |
| AI coach against the real API | No key, and none should be added; the proxy was tested against a fake model server |
| Firefox and Safari | Only Chromium is available here |
| Windows filesystem behaviour (case-insensitive names, `::$DATA`) | Ran on Linux; the requests return 404, but Windows semantics were not exercised |
| `START_SW_TRAINER.bat` | Windows script; Linux environment |
| Real-phone check (EXT-41) and Jira/GitHub tasks | Learner tasks, not automated tests |
| Full WCAG 2.2 audit and screen reader | Automated checks only |

## الـscreenshots

اتعملت في التشغيل ده، ومش متحفوظة في الريبو:

- صفحة الجاهزية بالعربي والإنجليزي.
- التدريب الخارجي.
- الـdashboard بالفاتح والغامق.
- التدريب والقايمة على الموبايل.
