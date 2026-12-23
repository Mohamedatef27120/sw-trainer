# Week 03 — Integrated UI/API/DB + managing testing

> **التوقيت الحالي:** الأسبوع هنا وحدة منهجية أصلية؛ الجلسات الفعلية ٣ ساعات. شوف [خريطة الـ٤٠ أسبوعًا](../STUDY_3H.md). [A ثم B لكل يوم].

30 net hours / 10 actual sessions, organized below as 5 original curriculum units. Use `AI_COACH.md` for session rules and `ASSESSMENT.md` for grading. Do not open solution or implementation before independent attempts.

**Weekly deliverables / exit checkpoint:** Integrated evidence for at least one success and one rejected operation, risk-based test plan, RTM, defect triage, read-only DB evidence.

**Programming language:** Java only for all examples, coding tasks and OOP exercises; conceptual exercises may be pseudocode before setup.

## Daily assignments

### Day 011 (week 03, day 1)

- **الجلسة 021 (A) · ١٨٠ دقيقة:** `D011-B01` 120 د + `D011-B02` 60 د.
- **الجلسة 022 (B) · ١٨٠ دقيقة:** `D011-B03` 60 د + `D011-B04` 60 د + `D011-B05` 30 د + `D011-B06` 30 د.

**بداية اليوم: إنترفيو تحريري ثم تطبيق.** جاوب سؤال أو سؤالين من موضوع أول بلوك (سؤال ثالث فقط لو لازم)، وبعدهم افتح أول جزء من مهمة **D011-B02**:

> Prepare a checkout cross-layer test with initial stock and cart baseline.

**دليل التسليم:** ملاحظة قبل/بعد أو ملف استعلام/طلب ونتيجته، مع فصل أي خطوة لم تُنفذ. ارجع لباقي البلوكات بعد بداية التطبيق، مش بعد إتقان كل النظري. لو اليوم فيه mock أو gate، افصله عن تدريب البداية وحافظ على توقيته المستقل.

**D011-B01 — CTFL (120 min)**
Ch5: test planning, entry/exit criteria, estimation; build example for ShopLab.
Submit: independent answer/code/cases/observations appropriate to this block, plus actual evidence if executed. Coach reviews against contract; record score, assistance and any blocker before advancing.

**D011-B02 — Manual (60 min)**
Prepare a checkout cross-layer test with initial stock and cart baseline.
Submit: independent answer/code/cases/observations appropriate to this block, plus actual evidence if executed. Coach reviews against contract; record score, assistance and any blocker before advancing.

**D011-B03 — Test design (60 min)**
Write test plan scope, exclusions, environment, risks and entry/exit criteria.
Submit: independent answer/code/cases/observations appropriate to this block, plus actual evidence if executed. Coach reviews against contract; record score, assistance and any blocker before advancing.

**D011-B04 — API (60 min)**
Login and capture cart and products before checkout.
Submit: independent answer/code/cases/observations appropriate to this block, plus actual evidence if executed. Coach reviews against contract; record score, assistance and any blocker before advancing.

**D011-B05 — SQL (30 min)**
Inspect live schema read-only; distinguish independent SQL dataset from live database.
Submit: independent answer/code/cases/observations appropriate to this block, plus actual evidence if executed. Coach reviews against contract; record score, assistance and any blocker before advancing.

**D011-B06 — Java OOP (30 min)**
Explain composition across Product, Order, OrderItem.
Submit: independent answer/code/cases/observations appropriate to this block, plus actual evidence if executed. Coach reviews against contract; record score, assistance and any blocker before advancing.

**End of day (within final block):** log actual net minutes, tasks completed/blocked, evidence, questions and scores; schedule missed concepts for +1/+3/+7/+14 days; write next exact block to `state/HANDOFF.md`. Do not mark planned or simulated execution as actual.

### Day 012 (week 03, day 2)

- **الجلسة 023 (A) · ١٨٠ دقيقة:** `D012-B01` 120 د + `D012-B02` 60 د.
- **الجلسة 024 (B) · ١٨٠ دقيقة:** `D012-B03` 60 د + `D012-B04` 60 د + `D012-B05` 30 د + `D012-B06` 30 د.

**بداية اليوم: إنترفيو تحريري ثم تطبيق.** جاوب سؤال أو سؤالين من موضوع أول بلوك (سؤال ثالث فقط لو لازم)، وبعدهم افتح أول جزء من مهمة **D012-B02**:

> Execute cross-layer successful order; compare stock, totals, history.

**دليل التسليم:** ملاحظة قبل/بعد أو ملف استعلام/طلب ونتيجته، مع فصل أي خطوة لم تُنفذ. ارجع لباقي البلوكات بعد بداية التطبيق، مش بعد إتقان كل النظري. لو اليوم فيه mock أو gate، افصله عن تدريب البداية وحافظ على توقيته المستقل.

**D012-B01 — CTFL (120 min)**
Ch5: risk identification, assessment, mitigation and risk-based priorities.
Submit: independent answer/code/cases/observations appropriate to this block, plus actual evidence if executed. Coach reviews against contract; record score, assistance and any blocker before advancing.

**D012-B02 — Manual (60 min)**
Execute cross-layer successful order; compare stock, totals, history.
Submit: independent answer/code/cases/observations appropriate to this block, plus actual evidence if executed. Coach reviews against contract; record score, assistance and any blocker before advancing.

**D012-B03 — Test design (60 min)**
Link UI and API evidence to REQ-O02 and write traceable cases.
Submit: independent answer/code/cases/observations appropriate to this block, plus actual evidence if executed. Coach reviews against contract; record score, assistance and any blocker before advancing.

**D012-B04 — API (60 min)**
Assert checkout 201, unique ID, total; GET orders/products.
Submit: independent answer/code/cases/observations appropriate to this block, plus actual evidence if executed. Coach reviews against contract; record score, assistance and any blocker before advancing.

**D012-B05 — SQL (30 min)**
Read live stock/order rows before/after using a viewer or read-only query.
Submit: independent answer/code/cases/observations appropriate to this block, plus actual evidence if executed. Coach reviews against contract; record score, assistance and any blocker before advancing.

**D012-B06 — Java OOP (30 min)**
Explain method inputs/outputs and validation.
Submit: independent answer/code/cases/observations appropriate to this block, plus actual evidence if executed. Coach reviews against contract; record score, assistance and any blocker before advancing.

**End of day (within final block):** log actual net minutes, tasks completed/blocked, evidence, questions and scores; schedule missed concepts for +1/+3/+7/+14 days; write next exact block to `state/HANDOFF.md`. Do not mark planned or simulated execution as actual.

### Day 013 (week 03, day 3)

- **الجلسة 025 (A) · ١٨٠ دقيقة:** `D013-B01` 120 د + `D013-B02` 60 د.
- **الجلسة 026 (B) · ١٨٠ دقيقة:** `D013-B03` 60 د + `D013-B04` 60 د + `D013-B05` 30 د + `D013-B06` 30 د.

**بداية اليوم: إنترفيو تحريري ثم تطبيق.** جاوب سؤال أو سؤالين من موضوع أول بلوك (سؤال ثالث فقط لو لازم)، وبعدهم افتح أول جزء من مهمة **D013-B02**:

> Exercise failed checkout without valid required fields; record before/after.

**دليل التسليم:** ملاحظة قبل/بعد أو ملف استعلام/طلب ونتيجته، مع فصل أي خطوة لم تُنفذ. ارجع لباقي البلوكات بعد بداية التطبيق، مش بعد إتقان كل النظري. لو اليوم فيه mock أو gate، افصله عن تدريب البداية وحافظ على توقيته المستقل.

**D013-B01 — CTFL (120 min)**
Ch5: test monitoring, control, completion and metrics; distinguish counts vs coverage.
Submit: independent answer/code/cases/observations appropriate to this block, plus actual evidence if executed. Coach reviews against contract; record score, assistance and any blocker before advancing.

**D013-B02 — Manual (60 min)**
Exercise failed checkout without valid required fields; record before/after.
Submit: independent answer/code/cases/observations appropriate to this block, plus actual evidence if executed. Coach reviews against contract; record score, assistance and any blocker before advancing.

**D013-B03 — Test design (60 min)**
Design failure atomicity tests; classify risks if stock inconsistency observed.
Submit: independent answer/code/cases/observations appropriate to this block, plus actual evidence if executed. Coach reviews against contract; record score, assistance and any blocker before advancing.

**D013-B04 — API (60 min)**
Assert 400 and unchanged cart, stock, orders.
Submit: independent answer/code/cases/observations appropriate to this block, plus actual evidence if executed. Coach reviews against contract; record score, assistance and any blocker before advancing.

**D013-B05 — SQL (30 min)**
Use joins in practice dataset to reconcile order totals.
Submit: independent answer/code/cases/observations appropriate to this block, plus actual evidence if executed. Coach reviews against contract; record score, assistance and any blocker before advancing.

**D013-B06 — Java OOP (30 min)**
Predict outcome of exception/error in pseudo checkout flow.
Submit: independent answer/code/cases/observations appropriate to this block, plus actual evidence if executed. Coach reviews against contract; record score, assistance and any blocker before advancing.

**End of day (within final block):** log actual net minutes, tasks completed/blocked, evidence, questions and scores; schedule missed concepts for +1/+3/+7/+14 days; write next exact block to `state/HANDOFF.md`. Do not mark planned or simulated execution as actual.

### Day 014 (week 03, day 4)

- **الجلسة 027 (A) · ١٨٠ دقيقة:** `D014-B01` 120 د + `D014-B02` 60 د.
- **الجلسة 028 (B) · ١٨٠ دقيقة:** `D014-B03` 60 د + `D014-B04` 60 د + `D014-B05` 30 د + `D014-B06` 30 د.

**بداية اليوم: إنترفيو تحريري ثم تطبيق.** جاوب سؤال أو سؤالين من موضوع أول بلوك (سؤال ثالث فقط لو لازم)، وبعدهم افتح أول جزء من مهمة **D014-B02**:

> Check refresh/session/cart persistence and logout; triage observations.

**دليل التسليم:** ملاحظة قبل/بعد أو ملف استعلام/طلب ونتيجته، مع فصل أي خطوة لم تُنفذ. ارجع لباقي البلوكات بعد بداية التطبيق، مش بعد إتقان كل النظري. لو اليوم فيه mock أو gate، افصله عن تدريب البداية وحافظ على توقيته المستقل.

**D014-B01 — CTFL (120 min)**
Ch5: configuration management, defect management and reporting.
Submit: independent answer/code/cases/observations appropriate to this block, plus actual evidence if executed. Coach reviews against contract; record score, assistance and any blocker before advancing.

**D014-B02 — Manual (60 min)**
Check refresh/session/cart persistence and logout; triage observations.
Submit: independent answer/code/cases/observations appropriate to this block, plus actual evidence if executed. Coach reviews against contract; record score, assistance and any blocker before advancing.

**D014-B03 — Test design (60 min)**
Write a defect report with exact data/build/evidence; review severity/priority matrix.
Submit: independent answer/code/cases/observations appropriate to this block, plus actual evidence if executed. Coach reviews against contract; record score, assistance and any blocker before advancing.

**D014-B04 — API (60 min)**
Check anonymous access and cookie invalidation; avoid external services.
Submit: independent answer/code/cases/observations appropriate to this block, plus actual evidence if executed. Coach reviews against contract; record score, assistance and any blocker before advancing.

**D014-B05 — SQL (30 min)**
Practice NULL and LEFT JOIN; identify orphan-like missing matches.
Submit: independent answer/code/cases/observations appropriate to this block, plus actual evidence if executed. Coach reviews against contract; record score, assistance and any blocker before advancing.

**D014-B06 — Java OOP (30 min)**
Explain interface/contract using a payment stub (not in actual lab).
Submit: independent answer/code/cases/observations appropriate to this block, plus actual evidence if executed. Coach reviews against contract; record score, assistance and any blocker before advancing.

**End of day (within final block):** log actual net minutes, tasks completed/blocked, evidence, questions and scores; schedule missed concepts for +1/+3/+7/+14 days; write next exact block to `state/HANDOFF.md`. Do not mark planned or simulated execution as actual.

### Day 015 (week 03, day 5)

- **الجلسة 029 (A) · ١٨٠ دقيقة:** `D015-B01` 120 د + `D015-B02` 60 د.
- **الجلسة 030 (B) · ١٨٠ دقيقة:** `D015-B03` 60 د + `D015-B04` 60 د + `D015-B05` 30 د + `D015-B06` 30 د.

**بداية اليوم: إنترفيو تحريري ثم تطبيق.** جاوب سؤال أو سؤالين من موضوع أول بلوك (سؤال ثالث فقط لو لازم)، وبعدهم افتح أول جزء من مهمة **D015-B02**:

> Independent integrated scenario: coupon plus two items then checkout.

**دليل التسليم:** ملاحظة قبل/بعد أو ملف استعلام/طلب ونتيجته، مع فصل أي خطوة لم تُنفذ. ارجع لباقي البلوكات بعد بداية التطبيق، مش بعد إتقان كل النظري. لو اليوم فيه mock أو gate، افصله عن تدريب البداية وحافظ على توقيته المستقل.

**D015-B01 — CTFL (120 min)**
Ch5: unseen risk/metrics/defect questions and interview.
Submit: independent answer/code/cases/observations appropriate to this block, plus actual evidence if executed. Coach reviews against contract; record score, assistance and any blocker before advancing.

**D015-B02 — Manual (60 min)**
Independent integrated scenario: coupon plus two items then checkout.
Submit: independent answer/code/cases/observations appropriate to this block, plus actual evidence if executed. Coach reviews against contract; record score, assistance and any blocker before advancing.

**D015-B03 — Test design (60 min)**
Summarize requirement coverage and remaining risk; do not claim repairs.
Submit: independent answer/code/cases/observations appropriate to this block, plus actual evidence if executed. Coach reviews against contract; record score, assistance and any blocker before advancing.

**D015-B04 — API (60 min)**
Run collection with documented reset and verify repeated run baseline.
Submit: independent answer/code/cases/observations appropriate to this block, plus actual evidence if executed. Coach reviews against contract; record score, assistance and any blocker before advancing.

**D015-B05 — SQL (30 min)**
SQL quiz with fresh data values; explain query result.
Submit: independent answer/code/cases/observations appropriate to this block, plus actual evidence if executed. Coach reviews against contract; record score, assistance and any blocker before advancing.

**D015-B06 — Java OOP (30 min)**
Short OOP quiz; design an alternate testable model.
Submit: independent answer/code/cases/observations appropriate to this block, plus actual evidence if executed. Coach reviews against contract; record score, assistance and any blocker before advancing.

**End of day (within final block):** log actual net minutes, tasks completed/blocked, evidence, questions and scores; schedule missed concepts for +1/+3/+7/+14 days; write next exact block to `state/HANDOFF.md`. Do not mark planned or simulated execution as actual.
