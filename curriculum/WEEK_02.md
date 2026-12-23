# Week 02 — Test design depth / cart and checkout

> **التوقيت الحالي:** الأسبوع هنا وحدة منهجية أصلية؛ الجلسات الفعلية ٣ ساعات. شوف [خريطة الـ٤٠ أسبوعًا](../STUDY_3H.md). [A ثم B لكل يوم].

30 net hours / 10 actual sessions, organized below as 5 original curriculum units. Use `AI_COACH.md` for session rules and `ASSESSMENT.md` for grading. Do not open solution or implementation before independent attempts.

**Weekly deliverables / exit checkpoint:** Design techniques assessment, cart/coupon/checkout case suite and evidence, collection with meaningful state assertions, SQL exercises.

**Programming language:** Java only for all examples, coding tasks and OOP exercises; conceptual exercises may be pseudocode before setup.

## Daily assignments

### Day 006 (week 02, day 1)

- **الجلسة 011 (A) · ١٨٠ دقيقة:** `D006-B01` 120 د + `D006-B02` 60 د.
- **الجلسة 012 (B) · ١٨٠ دقيقة:** `D006-B03` 60 د + `D006-B04` 60 د + `D006-B05` 30 د + `D006-B06` 30 د.

**بداية اليوم: إنترفيو تحريري ثم تطبيق.** جاوب سؤال أو سؤالين من موضوع أول بلوك (سؤال ثالث فقط لو لازم)، وبعدهم افتح أول جزء من مهمة **D006-B02**:

> من جلسة ShopLab جديدة، سجّل حالة السلة. نفّذ حالة إضافة منتج محددة مسبقًا، وكرّرها على نفس السلة. قارن الزيادة الفعلية بالحدود في REQ-C01/C02 وسجّل الدليل.

**دليل التسليم:** حالة أو سجل تنفيذ مرتبط بمتطلب؛ افصل الافتراض عن اللي شفته. ارجع لباقي البلوكات بعد بداية التطبيق، مش بعد إتقان كل النظري. لو اليوم فيه mock أو gate، افصله عن تدريب البداية وحافظ على توقيته المستقل.

**D006-B01 — CTFL (120 min)**
Ch4: black-box EP and 2/3-value BVA; solve unseen range questions.
Submit: independent answer/code/cases/observations appropriate to this block, plus actual evidence if executed. Coach reviews against contract; record score, assistance and any blocker before advancing.

**D006-B02 — Manual (60 min)**
Assess REQ-C01/C02 risks, compare fresh vs cumulative cart.
Submit: independent answer/code/cases/observations appropriate to this block, plus actual evidence if executed. Coach reviews against contract; record score, assistance and any blocker before advancing.

**D006-B03 — Test design (60 min)**
Create quantity partitions (invalid type, 0,1,2,4,5,6, stock); include setup and expected state.
Submit: independent answer/code/cases/observations appropriate to this block, plus actual evidence if executed. Coach reviews against contract; record score, assistance and any blocker before advancing.

**D006-B04 — API (60 min)**
POST/PATCH cart; verify invalid request leaves state unchanged.
Submit: independent answer/code/cases/observations appropriate to this block, plus actual evidence if executed. Coach reviews against contract; record score, assistance and any blocker before advancing.

**D006-B05 — SQL (30 min)**
Select stock below 5; sort by price; use AND/OR.
Submit: independent answer/code/cases/observations appropriate to this block, plus actual evidence if executed. Coach reviews against contract; record score, assistance and any blocker before advancing.

**D006-B06 — Java OOP (30 min)**
Model quantity validation with a method and conditions.
Submit: independent answer/code/cases/observations appropriate to this block, plus actual evidence if executed. Coach reviews against contract; record score, assistance and any blocker before advancing.

**End of day (within final block):** log actual net minutes, tasks completed/blocked, evidence, questions and scores; schedule missed concepts for +1/+3/+7/+14 days; write next exact block to `state/HANDOFF.md`. Do not mark planned or simulated execution as actual.

### Day 007 (week 02, day 2)

- **الجلسة 013 (A) · ١٨٠ دقيقة:** `D007-B01` 120 د + `D007-B02` 60 د.
- **الجلسة 014 (B) · ١٨٠ دقيقة:** `D007-B03` 60 د + `D007-B04` 60 د + `D007-B05` 30 د + `D007-B06` 30 د.

**بداية اليوم: إنترفيو تحريري ثم تطبيق.** جاوب سؤال أو سؤالين من موضوع أول بلوك (سؤال ثالث فقط لو لازم)، وبعدهم افتح أول جزء من مهمة **D007-B02**:

> من ShopLab، خُد سلة معلومة القيمة، طبّق الكوبون التجريبي المذكور في العقد ثم احفظ حسابك قبل التنفيذ والخصم الفعلي بعده. راجع REQ-C03/C04.

**دليل التسليم:** حالة أو سجل تنفيذ مرتبط بمتطلب؛ افصل الافتراض عن اللي شفته. ارجع لباقي البلوكات بعد بداية التطبيق، مش بعد إتقان كل النظري. لو اليوم فيه mock أو gate، افصله عن تدريب البداية وحافظ على توقيته المستقل.

**D007-B01 — CTFL (120 min)**
Ch4: decision tables; feasible vs infeasible rules; coverage calculation.
Submit: independent answer/code/cases/observations appropriate to this block, plus actual evidence if executed. Coach reviews against contract; record score, assistance and any blocker before advancing.

**D007-B02 — Manual (60 min)**
Review coupon and total REQ-C03/C04.
Submit: independent answer/code/cases/observations appropriate to this block, plus actual evidence if executed. Coach reviews against contract; record score, assistance and any blocker before advancing.

**D007-B03 — Test design (60 min)**
Create coupon rules including existing coupon, invalid, empty and SAVE10; calculate expected totals manually.
Submit: independent answer/code/cases/observations appropriate to this block, plus actual evidence if executed. Coach reviews against contract; record score, assistance and any blocker before advancing.

**D007-B04 — API (60 min)**
POST /api/coupon; assert discount, subtotal and prior state on error.
Submit: independent answer/code/cases/observations appropriate to this block, plus actual evidence if executed. Coach reviews against contract; record score, assistance and any blocker before advancing.

**D007-B05 — SQL (30 min)**
SUM quantity*unit_price grouped by order.
Submit: independent answer/code/cases/observations appropriate to this block, plus actual evidence if executed. Coach reviews against contract; record score, assistance and any blocker before advancing.

**D007-B06 — Java OOP (30 min)**
Write pseudocode for discount function; discuss single responsibility.
Submit: independent answer/code/cases/observations appropriate to this block, plus actual evidence if executed. Coach reviews against contract; record score, assistance and any blocker before advancing.

**End of day (within final block):** log actual net minutes, tasks completed/blocked, evidence, questions and scores; schedule missed concepts for +1/+3/+7/+14 days; write next exact block to `state/HANDOFF.md`. Do not mark planned or simulated execution as actual.

### Day 008 (week 02, day 3)

- **الجلسة 015 (A) · ١٨٠ دقيقة:** `D008-B01` 120 د + `D008-B02` 60 د.
- **الجلسة 016 (B) · ١٨٠ دقيقة:** `D008-B03` 60 د + `D008-B04` 60 د + `D008-B05` 30 د + `D008-B06` 30 د.

**بداية اليوم: إنترفيو تحريري ثم تطبيق.** جاوب سؤال أو سؤالين من موضوع أول بلوك (سؤال ثالث فقط لو لازم)، وبعدهم افتح أول جزء من مهمة **D008-B02**:

> Model logged-out, authenticated, cart, checkout states.

**دليل التسليم:** حالة أو سجل تنفيذ مرتبط بمتطلب؛ افصل الافتراض عن اللي شفته. ارجع لباقي البلوكات بعد بداية التطبيق، مش بعد إتقان كل النظري. لو اليوم فيه mock أو gate، افصله عن تدريب البداية وحافظ على توقيته المستقل.

**D008-B01 — CTFL (120 min)**
Ch4: state transition diagrams/tables; valid and invalid transitions.
Submit: independent answer/code/cases/observations appropriate to this block, plus actual evidence if executed. Coach reviews against contract; record score, assistance and any blocker before advancing.

**D008-B02 — Manual (60 min)**
Model logged-out, authenticated, cart, checkout states.
Submit: independent answer/code/cases/observations appropriate to this block, plus actual evidence if executed. Coach reviews against contract; record score, assistance and any blocker before advancing.

**D008-B03 — Test design (60 min)**
Create state transition suite with logout, refresh, failed checkout and repeat checkout.
Submit: independent answer/code/cases/observations appropriate to this block, plus actual evidence if executed. Coach reviews against contract; record score, assistance and any blocker before advancing.

**D008-B04 — API (60 min)**
GET session, cart, logout then protected access; inspect cookies.
Submit: independent answer/code/cases/observations appropriate to this block, plus actual evidence if executed. Coach reviews against contract; record score, assistance and any blocker before advancing.

**D008-B05 — SQL (30 min)**
LEFT JOIN customers/orders incl no order; compare inner join.
Submit: independent answer/code/cases/observations appropriate to this block, plus actual evidence if executed. Coach reviews against contract; record score, assistance and any blocker before advancing.

**D008-B06 — Java OOP (30 min)**
Model Order status and permitted transitions; explain enum idea.
Submit: independent answer/code/cases/observations appropriate to this block, plus actual evidence if executed. Coach reviews against contract; record score, assistance and any blocker before advancing.

**End of day (within final block):** log actual net minutes, tasks completed/blocked, evidence, questions and scores; schedule missed concepts for +1/+3/+7/+14 days; write next exact block to `state/HANDOFF.md`. Do not mark planned or simulated execution as actual.

### Day 009 (week 02, day 4)

- **الجلسة 017 (A) · ١٨٠ دقيقة:** `D009-B01` 120 د + `D009-B02` 60 د.
- **الجلسة 018 (B) · ١٨٠ دقيقة:** `D009-B03` 60 د + `D009-B04` 60 د + `D009-B05` 30 د + `D009-B06` 30 د.

**بداية اليوم: إنترفيو تحريري ثم تطبيق.** جاوب سؤال أو سؤالين من موضوع أول بلوك (سؤال ثالث فقط لو لازم)، وبعدهم افتح أول جزء من مهمة **D009-B02**:

> Exploratory charter for products and search; time-box and note observations.

**دليل التسليم:** حالة أو سجل تنفيذ مرتبط بمتطلب؛ افصل الافتراض عن اللي شفته. ارجع لباقي البلوكات بعد بداية التطبيق، مش بعد إتقان كل النظري. لو اليوم فيه mock أو gate، افصله عن تدريب البداية وحافظ على توقيته المستقل.

**D009-B01 — CTFL (120 min)**
Ch4: statement and branch coverage; experience-based techniques; distinguish coverage claims.
Submit: independent answer/code/cases/observations appropriate to this block, plus actual evidence if executed. Coach reviews against contract; record score, assistance and any blocker before advancing.

**D009-B02 — Manual (60 min)**
Exploratory charter for products and search; time-box and note observations.
Submit: independent answer/code/cases/observations appropriate to this block, plus actual evidence if executed. Coach reviews against contract; record score, assistance and any blocker before advancing.

**D009-B03 — Test design (60 min)**
Review cases for missing negative and boundary paths; add checklist tests.
Submit: independent answer/code/cases/observations appropriate to this block, plus actual evidence if executed. Coach reviews against contract; record score, assistance and any blocker before advancing.

**D009-B04 — API (60 min)**
Test missing/wrong JSON fields, malformed JSON, unknown path; compare API contract.
Submit: independent answer/code/cases/observations appropriate to this block, plus actual evidence if executed. Coach reviews against contract; record score, assistance and any blocker before advancing.

**D009-B05 — SQL (30 min)**
HAVING count > 1; detect customers with multiple orders.
Submit: independent answer/code/cases/observations appropriate to this block, plus actual evidence if executed. Coach reviews against contract; record score, assistance and any blocker before advancing.

**D009-B06 — Java OOP (30 min)**
Read short if/else pseudocode and predict branches.
Submit: independent answer/code/cases/observations appropriate to this block, plus actual evidence if executed. Coach reviews against contract; record score, assistance and any blocker before advancing.

**End of day (within final block):** log actual net minutes, tasks completed/blocked, evidence, questions and scores; schedule missed concepts for +1/+3/+7/+14 days; write next exact block to `state/HANDOFF.md`. Do not mark planned or simulated execution as actual.

### Day 010 (week 02, day 5)

- **الجلسة 019 (A) · ١٨٠ دقيقة:** `D010-B01` 120 د + `D010-B02` 60 د.
- **الجلسة 020 (B) · ١٨٠ دقيقة:** `D010-B03` 60 د + `D010-B04` 60 د + `D010-B05` 30 د + `D010-B06` 30 د.

**بداية اليوم: إنترفيو تحريري ثم تطبيق.** جاوب سؤال أو سؤالين من موضوع أول بلوك (سؤال ثالث فقط لو لازم)، وبعدهم افتح أول جزء من مهمة **D010-B02**:

> Execute checkout success/failure/empty second attempt from documented setup.

**دليل التسليم:** حالة أو سجل تنفيذ مرتبط بمتطلب؛ افصل الافتراض عن اللي شفته. ارجع لباقي البلوكات بعد بداية التطبيق، مش بعد إتقان كل النظري. لو اليوم فيه mock أو gate، افصله عن تدريب البداية وحافظ على توقيته المستقل.

**D010-B01 — CTFL (120 min)**
Ch4: collaboration-based techniques, user stories, acceptance criteria and ATDD; unseen mixed design quiz.
Submit: independent answer/code/cases/observations appropriate to this block, plus actual evidence if executed. Coach reviews against contract; record score, assistance and any blocker before advancing.

**D010-B02 — Manual (60 min)**
Execute checkout success/failure/empty second attempt from documented setup.
Submit: independent answer/code/cases/observations appropriate to this block, plus actual evidence if executed. Coach reviews against contract; record score, assistance and any blocker before advancing.

**D010-B03 — Test design (60 min)**
Update RTM and prepare test summary; prioritize open defects.
Submit: independent answer/code/cases/observations appropriate to this block, plus actual evidence if executed. Coach reviews against contract; record score, assistance and any blocker before advancing.

**D010-B04 — API (60 min)**
Chain login→cart→checkout→orders; assert IDs and totals.
Submit: independent answer/code/cases/observations appropriate to this block, plus actual evidence if executed. Coach reviews against contract; record score, assistance and any blocker before advancing.

**D010-B05 — SQL (30 min)**
Subquery: products above average price; validate results.
Submit: independent answer/code/cases/observations appropriate to this block, plus actual evidence if executed. Coach reviews against contract; record score, assistance and any blocker before advancing.

**D010-B06 — Java OOP (30 min)**
Compare two validation designs; explain tradeoffs.
Submit: independent answer/code/cases/observations appropriate to this block, plus actual evidence if executed. Coach reviews against contract; record score, assistance and any blocker before advancing.

**End of day (within final block):** log actual net minutes, tasks completed/blocked, evidence, questions and scores; schedule missed concepts for +1/+3/+7/+14 days; write next exact block to `state/HANDOFF.md`. Do not mark planned or simulated execution as actual.
