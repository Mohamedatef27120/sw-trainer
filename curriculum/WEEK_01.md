# Week 01 — QA Fundamentals / ShopLab login

> **التوقيت الحالي:** الأسبوع هنا وحدة منهجية أصلية؛ الجلسات الفعلية ٣ ساعات. شوف [خريطة الـ٤٠ أسبوعًا](../STUDY_3H.md). [A ثم B لكل يوم].

30 net hours / 10 actual sessions, organized below as 5 original curriculum units. Use `AI_COACH.md` for session rules and `ASSESSMENT.md` for grading. Do not open solution or implementation before independent attempts.

**Weekly deliverables / exit checkpoint:** 20–25 reviewed cases where feasible, real executions, one API collection, SQL query file, CTFL baseline and mistake log. No quota of bugs.

**Programming language:** Java only for all examples, coding tasks and OOP exercises; conceptual exercises may be pseudocode before setup.

## Daily assignments

### Day 001 (week 01, day 1)

- **الجلسة 001 (A) · ١٨٠ دقيقة:** `D001-B01` 120 د + `D001-B02` 60 د.
- **الجلسة 002 (B) · ١٨٠ دقيقة:** `D001-B03` 60 د + `D001-B04` 60 د + `D001-B05` 30 د + `D001-B06` 30 د.

### أول تطبيق: LAB-001 — تسجيل الدخول
1. جاوب **Q001 — Software Testing & Objectives** ثم **Q002 — Testing vs Debugging** تحريريًا، سؤال واحد كل مرة. سجّل دي محاولة جديدة؛ ما تمسحش القديمة.
2. بعدها شغّل ShopLab محليًا من `lab/START_LAB.bat` على Windows، أو من مجلد `lab` شغّل `python3 server.py` ثم افتح `http://127.0.0.1:8765`. لو الجهاز لا يشغله، صمّم الحالات الآن وعلّم التنفيذ Blocked لحد ما تفتحه على كمبيوتر.
3. افتح `lab/REQUIREMENTS.md` واقرأ REQ-A01 وREQ-A02. في نسخة من `templates/test_cases.csv` اكتب حالتين: دخول بالبيانات التجريبية الصحيحة، ومحاولة بحقل مطلوب فارغ. اكتب Expected Result من العقد **قبل** التنفيذ؛ جرّب كل حالة في جلسة غير مسجّلة، من غير فتح كود المعمل.
4. نفّذ الحالتين بنفسك. سجّل الـActual بالنص اللي ظهر، Pass/Fail بناء على المقارنة، ولقطة أو ملاحظة لكل حالة. لو فيه اختلاف، تأكد من الإعدادات وحاول إعادة إنتاجه مرة ثم اكتب تقريرًا باستخدام `templates/bug_report.md`. عدم وجود عيب نتيجة سليمة.
5. سلّم النتيجتين وسؤالًا قصيرًا: إيه الفرق بين إنك تلاحظ فشل الحالة وإنك تحدد سبب الفشل في الكود؟ بعدها كمّل البلوكات الأصلية من غير إعادة احتساب وقت التطبيق.

**D001-B01 — CTFL (120 min)**
Ch1: restart Q001 (objectives), then Q002 (testing vs debugging); take LAB-001 before any further drilling. Return to the seven principles and fresh practice later in this block as time allows.
Submit: independent answer/code/cases/observations appropriate to this block, plus actual evidence if executed. Coach reviews against contract; record score, assistance and any blocker before advancing.

**D001-B02 — Manual (60 min)**
Read REQ-A01–A05; list ambiguities and login risks; ask PO.
Submit: independent answer/code/cases/observations appropriate to this block, plus actual evidence if executed. Coach reviews against contract; record score, assistance and any blocker before advancing.

**D001-B03 — Test design (60 min)**
Design 8–12 login cases: positive, invalid, empty, malformed, email case/whitespace, password case, session; review before running.
Submit: independent answer/code/cases/observations appropriate to this block, plus actual evidence if executed. Coach reviews against contract; record score, assistance and any blocker before advancing.

**D001-B04 — API (60 min)**
GET /api/products and POST /api/login; record request, response, cookie and status; distinguish HTTP method and operation.
Submit: independent answer/code/cases/observations appropriate to this block, plus actual evidence if executed. Coach reviews against contract; record score, assistance and any blocker before advancing.

**D001-B05 — SQL (30 min)**
SQLite practice: SELECT products; active under 100; orders for customer 1.
Submit: independent answer/code/cases/observations appropriate to this block, plus actual evidence if executed. Coach reviews against contract; record score, assistance and any blocker before advancing.

**D001-B06 — Java OOP (30 min)**
Explain class vs object; model Product with fields and two methods.
Submit: independent answer/code/cases/observations appropriate to this block, plus actual evidence if executed. Coach reviews against contract; record score, assistance and any blocker before advancing.

**End of day (within final block):** log actual net minutes, tasks completed/blocked, evidence, questions and scores; schedule missed concepts for +1/+3/+7/+14 days; write next exact block to `state/HANDOFF.md`. Do not mark planned or simulated execution as actual.

### Day 002 (week 01, day 2)

- **الجلسة 003 (A) · ١٨٠ دقيقة:** `D002-B01` 120 د + `D002-B02` 60 د.
- **الجلسة 004 (B) · ١٨٠ دقيقة:** `D002-B03` 60 د + `D002-B04` 60 د + `D002-B05` 30 د + `D002-B06` 30 د.

**بداية اليوم: إنترفيو تحريري ثم تطبيق.** جاوب سؤال أو سؤالين من موضوع أول بلوك (سؤال ثالث فقط لو لازم)، وبعدهم افتح أول جزء من مهمة **D002-B02**:

> Execute login/logout/refresh cases; preserve evidence and classify blocked tests.

**دليل التسليم:** صف أو أكثر من سجل التنفيذ: المتطلب، المتوقع، الفعلي، الحالة والدليل. ارجع لباقي البلوكات بعد بداية التطبيق، مش بعد إتقان كل النظري. لو اليوم فيه mock أو gate، افصله عن تدريب البداية وحافظ على توقيته المستقل.

**D002-B01 — CTFL (120 min)**
Ch1: test activities, testware, traceability, roles and whole-team approach; explain confirmation vs debugging.
Submit: independent answer/code/cases/observations appropriate to this block, plus actual evidence if executed. Coach reviews against contract; record score, assistance and any blocker before advancing.

**D002-B02 — Manual (60 min)**
Execute login/logout/refresh cases; preserve evidence and classify blocked tests.
Submit: independent answer/code/cases/observations appropriate to this block, plus actual evidence if executed. Coach reviews against contract; record score, assistance and any blocker before advancing.

**D002-B03 — Test design (60 min)**
Write reproducible reports for actual defects; distinguish severity vs priority; map IDs to requirements.
Submit: independent answer/code/cases/observations appropriate to this block, plus actual evidence if executed. Coach reviews against contract; record score, assistance and any blocker before advancing.

**D002-B04 — API (60 min)**
Check 200/400/401 responses, headers and cookie; test unauthenticated cart.
Submit: independent answer/code/cases/observations appropriate to this block, plus actual evidence if executed. Coach reviews against contract; record score, assistance and any blocker before advancing.

**D002-B05 — SQL (30 min)**
ORDER BY price asc/desc; DISTINCT order status; compare result sets.
Submit: independent answer/code/cases/observations appropriate to this block, plus actual evidence if executed. Coach reviews against contract; record score, assistance and any blocker before advancing.

**D002-B06 — Java OOP (30 min)**
Add fields, methods and constructor to Product pseudocode; explain instance state.
Submit: independent answer/code/cases/observations appropriate to this block, plus actual evidence if executed. Coach reviews against contract; record score, assistance and any blocker before advancing.

**End of day (within final block):** log actual net minutes, tasks completed/blocked, evidence, questions and scores; schedule missed concepts for +1/+3/+7/+14 days; write next exact block to `state/HANDOFF.md`. Do not mark planned or simulated execution as actual.

### Day 003 (week 01, day 3)

- **الجلسة 005 (A) · ١٨٠ دقيقة:** `D003-B01` 120 د + `D003-B02` 60 د.
- **الجلسة 006 (B) · ١٨٠ دقيقة:** `D003-B03` 60 د + `D003-B04` 60 د + `D003-B05` 30 د + `D003-B06` 30 د.

**بداية اليوم: إنترفيو تحريري ثم تطبيق.** جاوب سؤال أو سؤالين من موضوع أول بلوك (سؤال ثالث فقط لو لازم)، وبعدهم افتح أول جزء من مهمة **D003-B02**:

> Explore REQ-P01/P02 and C01/C02; search, sort and cart state.

**دليل التسليم:** صف أو أكثر من سجل التنفيذ: المتطلب، المتوقع، الفعلي، الحالة والدليل. ارجع لباقي البلوكات بعد بداية التطبيق، مش بعد إتقان كل النظري. لو اليوم فيه mock أو gate، افصله عن تدريب البداية وحافظ على توقيته المستقل.

**D003-B01 — CTFL (120 min)**
Ch2: lifecycle models, test levels, types, shift-left and DevOps; interview: system vs integration testing.
Submit: independent answer/code/cases/observations appropriate to this block, plus actual evidence if executed. Coach reviews against contract; record score, assistance and any blocker before advancing.

**D003-B02 — Manual (60 min)**
Explore REQ-P01/P02 and C01/C02; search, sort and cart state.
Submit: independent answer/code/cases/observations appropriate to this block, plus actual evidence if executed. Coach reviews against contract; record score, assistance and any blocker before advancing.

**D003-B03 — Test design (60 min)**
Use EP/BVA for quantity 1–5 and stock; design valid/invalid partitions and cumulative cart tests.
Submit: independent answer/code/cases/observations appropriate to this block, plus actual evidence if executed. Coach reviews against contract; record score, assistance and any blocker before advancing.

**D003-B04 — API (60 min)**
Query q/sort; login and cart request; verify body values not just status.
Submit: independent answer/code/cases/observations appropriate to this block, plus actual evidence if executed. Coach reviews against contract; record score, assistance and any blocker before advancing.

**D003-B05 — SQL (30 min)**
COUNT active products; GROUP BY order status; explain COUNT(*).
Submit: independent answer/code/cases/observations appropriate to this block, plus actual evidence if executed. Coach reviews against contract; record score, assistance and any blocker before advancing.

**D003-B06 — Java OOP (30 min)**
Explain encapsulation; prevent invalid quantities in a CartItem model.
Submit: independent answer/code/cases/observations appropriate to this block, plus actual evidence if executed. Coach reviews against contract; record score, assistance and any blocker before advancing.

**End of day (within final block):** log actual net minutes, tasks completed/blocked, evidence, questions and scores; schedule missed concepts for +1/+3/+7/+14 days; write next exact block to `state/HANDOFF.md`. Do not mark planned or simulated execution as actual.

### Day 004 (week 01, day 4)

- **الجلسة 007 (A) · ١٨٠ دقيقة:** `D004-B01` 120 د + `D004-B02` 60 د.
- **الجلسة 008 (B) · ١٨٠ دقيقة:** `D004-B03` 60 د + `D004-B04` 60 د + `D004-B05` 30 د + `D004-B06` 30 د.

**بداية اليوم: إنترفيو تحريري ثم تطبيق.** جاوب سؤال أو سؤالين من موضوع أول بلوك (سؤال ثالث فقط لو لازم)، وبعدهم افتح أول جزء من مهمة **D004-B02**:

> Review REQ-O01–O03; distinguish ambiguity, defect and scope exclusion.

**دليل التسليم:** سلّم ملف تصميم/قرار أو مراجعة بالأدلة المتاحة. لو السيناريو ورقي فقط، اكتب Not Run للتنفيذ؛ ما تخترعش نتائج. ارجع لباقي البلوكات بعد بداية التطبيق، مش بعد إتقان كل النظري. لو اليوم فيه mock أو gate، افصله عن تدريب البداية وحافظ على توقيته المستقل.

**D004-B01 — CTFL (120 min)**
Ch2: maintenance testing; Ch3: static testing benefits, review types and roles; review checkout contract.
Submit: independent answer/code/cases/observations appropriate to this block, plus actual evidence if executed. Coach reviews against contract; record score, assistance and any blocker before advancing.

**D004-B02 — Manual (60 min)**
Review REQ-O01–O03; distinguish ambiguity, defect and scope exclusion.
Submit: independent answer/code/cases/observations appropriate to this block, plus actual evidence if executed. Coach reviews against contract; record score, assistance and any blocker before advancing.

**D004-B03 — Test design (60 min)**
Decision table for cart nonempty/name/address/stock; derive cases; review report quality.
Submit: independent answer/code/cases/observations appropriate to this block, plus actual evidence if executed. Coach reviews against contract; record score, assistance and any blocker before advancing.

**D004-B04 — API (60 min)**
POST/PATCH cart and checkout design; compare state before/after, use disposable data.
Submit: independent answer/code/cases/observations appropriate to this block, plus actual evidence if executed. Coach reviews against contract; record score, assistance and any blocker before advancing.

**D004-B05 — SQL (30 min)**
JOIN orders to customers; list order IDs with customer names.
Submit: independent answer/code/cases/observations appropriate to this block, plus actual evidence if executed. Coach reviews against contract; record score, assistance and any blocker before advancing.

**D004-B06 — Java OOP (30 min)**
Compare inheritance vs composition using Cart and CartItem.
Submit: independent answer/code/cases/observations appropriate to this block, plus actual evidence if executed. Coach reviews against contract; record score, assistance and any blocker before advancing.

**End of day (within final block):** log actual net minutes, tasks completed/blocked, evidence, questions and scores; schedule missed concepts for +1/+3/+7/+14 days; write next exact block to `state/HANDOFF.md`. Do not mark planned or simulated execution as actual.

### Day 005 (week 01, day 5)

- **الجلسة 009 (A) · ١٨٠ دقيقة:** `D005-B01` 120 د + `D005-B02` 60 د.
- **الجلسة 010 (B) · ١٨٠ دقيقة:** `D005-B03` 60 د + `D005-B04` 60 د + `D005-B05` 30 د + `D005-B06` 30 د.

**بداية اليوم: إنترفيو تحريري ثم تطبيق.** جاوب سؤال أو سؤالين من موضوع أول بلوك (سؤال ثالث فقط لو لازم)، وبعدهم افتح أول جزء من مهمة **D005-B02**:

> Mini interview and execute selected highest-risk cases.

**دليل التسليم:** صف أو أكثر من سجل التنفيذ: المتطلب، المتوقع، الفعلي، الحالة والدليل. ارجع لباقي البلوكات بعد بداية التطبيق، مش بعد إتقان كل النظري. لو اليوم فيه mock أو gate، افصله عن تدريب البداية وحافظ على توقيته المستقل.

**D005-B01 — CTFL (120 min)**
Ch1–3 review; one timed unseen 40-question mock (official if accessible; otherwise label practice); correct misses.
Submit: independent answer/code/cases/observations appropriate to this block, plus actual evidence if executed. Coach reviews against contract; record score, assistance and any blocker before advancing.

**D005-B02 — Manual (60 min)**
Mini interview and execute selected highest-risk cases.
Submit: independent answer/code/cases/observations appropriate to this block, plus actual evidence if executed. Coach reviews against contract; record score, assistance and any blocker before advancing.

**D005-B03 — Test design (60 min)**
Complete RTM and test summary, including not run/blocked and evidence.
Submit: independent answer/code/cases/observations appropriate to this block, plus actual evidence if executed. Coach reviews against contract; record score, assistance and any blocker before advancing.

**D005-B04 — API (60 min)**
Run small collection; capture assertions and failures; do not change expected to force pass.
Submit: independent answer/code/cases/observations appropriate to this block, plus actual evidence if executed. Coach reviews against contract; record score, assistance and any blocker before advancing.

**D005-B05 — SQL (30 min)**
Mixed SELECT/WHERE/JOIN exercise; identify one weak topic.
Submit: independent answer/code/cases/observations appropriate to this block, plus actual evidence if executed. Coach reviews against contract; record score, assistance and any blocker before advancing.

**D005-B06 — Java OOP (30 min)**
Mini oral quiz on classes, methods, encapsulation; checkpoint.
Submit: independent answer/code/cases/observations appropriate to this block, plus actual evidence if executed. Coach reviews against contract; record score, assistance and any blocker before advancing.

**End of day (within final block):** log actual net minutes, tasks completed/blocked, evidence, questions and scores; schedule missed concepts for +1/+3/+7/+14 days; write next exact block to `state/HANDOFF.md`. Do not mark planned or simulated execution as actual.
