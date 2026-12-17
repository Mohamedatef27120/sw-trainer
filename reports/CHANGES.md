# ملخص التصحيحات والإضافات (2026-12-17)

كل التعديلات على فرع `wip/questions-v2`، ومتعملة باسمك كصاحب الريبو.

## تصحيحات في المحتوى

| Item | Before | After | Source |
|---|---|---|---|
| API-401 | "GET, PUT, DELETE are defined as idempotent" | PUT, DELETE and the safe methods are idempotent; PATCH is not by definition but can be designed to be | RFC 9110; RFC 5789 |
| FC-018 | (GET, PUT, DELETE) | Full RFC 9110 list; PATCH and POST not idempotent by definition | RFC 9110 |
| AU-5901 | "Thread.sleep is never the right choice" | Explains why a fixed sleep is slow or flaky for synchronisation | Selenium waits guidance |
| FC-014 | "Likelihood × impact." | Risk level is expressed by likelihood and impact; × is a common scoring convention | CTFL v4.0.1 §5.2.1 |
| CT-1202 key point | "Likelihood × impact" | "Likelihood and impact" | CTFL v4.0.1 §5.2.1 |
| FC-040 | "ISTQB glossary: synonym of smoke test" | Says where the claim comes from and asks to check the current glossary | Board reproductions of the glossary |
| Q015 | No model answer; topic "Test Implementation vs" | Model answer, 5 key points, Arabic explanation, hint; topic completed; source says the answer was written for SW Trainer | CTFL v4.0.1 §1.4.1 |

## محتوى جديد (v4، `tools/seed_v4.py`)

**8 أسئلة:**

| ID | Topic | Day |
|---|---|---|
| MN-1402 | A defect report in a tracker (Jira) | 14 |
| MN-1403 | Bug titles a developer understands | 14 |
| EN-3203 | Daily Scrum in the 2020 Scrum Guide | 32 |
| NF-8402 | What device mode cannot tell you | 84 |
| NF-8403 | Mobile-specific test conditions | 84 |
| NF-8404 | Cross-browser difference: defect or observation? | 84 |
| HR-9802 | A career change on your CV, without overstating | 98 |
| HR-9803 | A public QA portfolio: what goes in, what stays out | 98 |

**6 بطاقات (FC-066 لـFC-071):**

- device mode.
- الـPATCH والـidempotency.
- الـDaily Scrum.
- الـSeverity في Jira.
- أشكال الـacceptance criteria.
- الـ3 C's بتاعة الـuser story.

**3 مواقع في التدريب الخارجي:**

- ShopLab على جهازك، واللينك بيتبع الإعدادات.
- Jira Free.
- GitHub docs.

**6 مهام تكميلية (EXT-39 لـEXT-44):** كل واحدة جوه بلوك موجود، فمفيش ساعات زيادة.

| Task | Block | What it practises |
|---|---|---|
| EXT-39 | D014-B03 | A defect report and its workflow in a tracker |
| EXT-43 | D032-B03 | Sprint board |
| EXT-40 | D084-B02 | Mobile with device mode on ShopLab |
| EXT-41 | D084-B02 | Real phone on Sauce Demo |
| EXT-42 | D084-B03 | Cross-browser |
| EXT-44 | Day 98 | CV and portfolio review |

**قاعدة تدريب جديدة:** أي خطوة محتاجة إصلاح أو جهاز أو زميل مش موجود تتعلّم Blocked أو simulated، وعمرها ما تتعلّم passed.

## تعديلات في التطبيق

- **صفحة "الجاهزية للشغل"** في قايمة التقييم (`js/core/readiness.js` و`views.readiness`):
  - لكل مهارة من مهارات السوق، الصفحة بتعد الإجابات المستقلة الناجحة والأدلة العملية الحقيقية بس.
  - مفيش نسبة جاهزية.
  - مش بتعدل أي سجل.
  - بتوري المحاولات القديمة المتستوردة والمحاولات بمساعدة لوحدهم، ومش بتحسبهم.
- **إصلاح المراجعات المتباعدة** (`rules.reviewDates`): مفيش مراجعتين بيقعوا في نفس اليوم ويضيعوا بعض.
- **تحديث نص البطاقات المتصححة** عند المتدرب الحالي، والجدولة والسجل بيفضلوا زي ما هم (`store.seed`).
- **إصدار المحتوى:** `seed-2026-12-17-v4`، وده بيسجل "Content updated" في الـactivity log.
- **التدريب الخارجي:**
  - علامة "تكميلي · من غير ساعات زيادة" على المهام الجديدة.
  - لينك ShopLab بيتبع رابط الإعدادات.
- **المكتبة:** فيها دلوقتي تقرير السوق، وتحليل الفجوات، وسجل المصادر.
- **الترجمة:** 47 مفتاح جديد بالعربي والإنجليزي. الأرقام بتظهر "9 من 25" بدل "9 / 25" عشان متتقلبش في الـRTL.

## تعديلات في السيرفر

- **Host allowlist** ضد الـDNS rebinding: 127.0.0.1 وlocalhost و::1 بس.
- **مسارات Windows:** الأسماء بحروف كبيرة، والـ`::$DATA`، والـbackslash، كلهم بيترفضوا.
- **HEAD:** على `/api/` و`/sources/` بيرجع 405 من غير body.

## الاختبارات

| File | What it covers |
|---|---|
| `tests/readiness.test.js` (new) | Only independent answers and real evidence count; the page never changes its input; listing counts match the CSV |
| `tests/i18n.test.js` (new) | Every UI key has Arabic and English text |
| `tests/core.test.js` | v4 set, content fixes, Q015, supplementary tasks, review dates from every weekday |
| `tests/test_server.py` | DNS rebinding, Windows paths, HEAD |
| `tests/e2e_test.py` | Flashcard text update keeps history, content upgrade keeps every record, readiness page, supplementary tasks, ShopLab link; the learner text fragment was removed |

## المستندات

- `reports/`: العشر مستندات المطلوبين. الفهرس في `reports/README.md`.
- `sw-trainer/README.md` و`HANDOFF_DEV.md`: اتحدثوا.
