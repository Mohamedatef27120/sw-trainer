# Week 05 — Database foundations and SQL Server

> **التوقيت الحالي:** الأسبوع هنا وحدة منهجية أصلية؛ الجلسات الفعلية ٣ ساعات. شوف [خريطة الـ٤٠ أسبوعًا](../STUDY_3H.md). [A ثم B لكل يوم].

30 net hours / 10 actual sessions, organized below as 5 original curriculum units. Use `AI_COACH.md` for session rules and `ASSESSMENT.md` for grading. Do not open solution or implementation before independent attempts.

**Weekly deliverables / exit checkpoint:** Executed T-SQL scripts and rollback evidence (or mark SQL Server blocked), schema diagram, web/network evidence; SQL >=85% on unseen practice.

## Daily assignments

### Day 021 (week 05, day 1)

- **الجلسة 041 (A) · ١٨٠ دقيقة:** `D021-B01` 120 د + `D021-B02` 60 د، دقائق البلوك 1–60.
- **الجلسة 042 (B) · ١٨٠ دقيقة:** `D021-B02` 60 د، دقائق البلوك 61–120 + `D021-B03` 120 د.

**بداية اليوم: إنترفيو تحريري ثم تطبيق.** جاوب سؤال أو سؤالين من موضوع أول بلوك (سؤال ثالث فقط لو لازم)، وبعدهم افتح أول جزء من مهمة **D021-B02**:

> افتح ShopLab محليًا، اختر طلبًا من Network عند تحميل الصفحة، وارسم مساره من المتصفح للخادم ثم دوّن حالة الرد.

**دليل التسليم:** احفظ الاستعلام أو ملاحظة DevTools والنتيجة الفعلية أو اذكر مانع التنفيذ. ارجع لباقي البلوكات بعد بداية التطبيق، مش بعد إتقان كل النظري. لو اليوم فيه mock أو gate، افصله عن تدريب البداية وحافظ على توقيته المستقل.

**D021-B01 — Database & T-SQL (120 min)**
Relational tables, PK/FK, constraints; design ShopLab relational diagram; install SQL Server Developer/Express + client or use existing instance; note fallback.
Submit: independent answer/code/cases/observations appropriate to this block, plus actual evidence if executed. Coach reviews against contract; record score, assistance and any blocker before advancing.

**D021-B02 — Technical foundations (120 min)**
Web architecture: browser/server, URL, DNS and HTTP flow; draw login request journey.
Submit: independent answer/code/cases/observations appropriate to this block, plus actual evidence if executed. Coach reviews against contract; record score, assistance and any blocker before advancing.

**D021-B03 — QA practice (120 min)**
Use lab data to explain uniqueness and orphan rows; write constraint test scenarios.
Submit: independent answer/code/cases/observations appropriate to this block, plus actual evidence if executed. Coach reviews against contract; record score, assistance and any blocker before advancing.

**End of day (within final block):** log actual net minutes, tasks completed/blocked, evidence, questions and scores; schedule missed concepts for +1/+3/+7/+14 days; write next exact block to `state/HANDOFF.md`. Do not mark planned or simulated execution as actual.

### Day 022 (week 05, day 2)

- **الجلسة 043 (A) · ١٨٠ دقيقة:** `D022-B01` 120 د + `D022-B02` 60 د، دقائق البلوك 1–60.
- **الجلسة 044 (B) · ١٨٠ دقيقة:** `D022-B02` 60 د، دقائق البلوك 61–120 + `D022-B03` 120 د.

**بداية اليوم: إنترفيو تحريري ثم تطبيق.** جاوب سؤال أو سؤالين من موضوع أول بلوك (سؤال ثالث فقط لو لازم)، وبعدهم افتح أول جزء من مهمة **D022-B02**:

> DevTools Network: inspect local login/products requests; distinguish request/response and cache.

**دليل التسليم:** احفظ الاستعلام أو ملاحظة DevTools والنتيجة الفعلية أو اذكر مانع التنفيذ. ارجع لباقي البلوكات بعد بداية التطبيق، مش بعد إتقان كل النظري. لو اليوم فيه mock أو gate، افصله عن تدريب البداية وحافظ على توقيته المستقل.

**D022-B01 — Database & T-SQL (120 min)**
Create disposable T-SQL database from provided script; SELECT, WHERE, TOP, ORDER BY; contrast SQLite LIMIT.
Submit: independent answer/code/cases/observations appropriate to this block, plus actual evidence if executed. Coach reviews against contract; record score, assistance and any blocker before advancing.

**D022-B02 — Technical foundations (120 min)**
DevTools Network: inspect local login/products requests; distinguish request/response and cache.
Submit: independent answer/code/cases/observations appropriate to this block, plus actual evidence if executed. Coach reviews against contract; record score, assistance and any blocker before advancing.

**D022-B03 — QA practice (120 min)**
Design database tests for duplicate email, missing required value and invalid FK; execute in training DB only.
Submit: independent answer/code/cases/observations appropriate to this block, plus actual evidence if executed. Coach reviews against contract; record score, assistance and any blocker before advancing.

**End of day (within final block):** log actual net minutes, tasks completed/blocked, evidence, questions and scores; schedule missed concepts for +1/+3/+7/+14 days; write next exact block to `state/HANDOFF.md`. Do not mark planned or simulated execution as actual.

### Day 023 (week 05, day 3)

- **الجلسة 045 (A) · ١٨٠ دقيقة:** `D023-B01` 120 د + `D023-B02` 60 د، دقائق البلوك 1–60.
- **الجلسة 046 (B) · ١٨٠ دقيقة:** `D023-B02` 60 د، دقائق البلوك 61–120 + `D023-B03` 120 د.

**بداية اليوم: إنترفيو تحريري ثم تطبيق.** جاوب سؤال أو سؤالين من موضوع أول بلوك (سؤال ثالث فقط لو لازم)، وبعدهم افتح أول جزء من مهمة **D023-B02**:

> HTTP headers, JSON, cookies and session; compare UI vs Postman observations.

**دليل التسليم:** احفظ الاستعلام أو ملاحظة DevTools والنتيجة الفعلية أو اذكر مانع التنفيذ. ارجع لباقي البلوكات بعد بداية التطبيق، مش بعد إتقان كل النظري. لو اليوم فيه mock أو gate، افصله عن تدريب البداية وحافظ على توقيته المستقل.

**D023-B01 — Database & T-SQL (120 min)**
INNER/LEFT JOIN, NULL, GROUP BY/HAVING; reconcile order totals using training schema.
Submit: independent answer/code/cases/observations appropriate to this block, plus actual evidence if executed. Coach reviews against contract; record score, assistance and any blocker before advancing.

**D023-B02 — Technical foundations (120 min)**
HTTP headers, JSON, cookies and session; compare UI vs Postman observations.
Submit: independent answer/code/cases/observations appropriate to this block, plus actual evidence if executed. Coach reviews against contract; record score, assistance and any blocker before advancing.

**D023-B03 — QA practice (120 min)**
Prepare three evidence-backed data validation cases and SQL query file.
Submit: independent answer/code/cases/observations appropriate to this block, plus actual evidence if executed. Coach reviews against contract; record score, assistance and any blocker before advancing.

**End of day (within final block):** log actual net minutes, tasks completed/blocked, evidence, questions and scores; schedule missed concepts for +1/+3/+7/+14 days; write next exact block to `state/HANDOFF.md`. Do not mark planned or simulated execution as actual.

### Day 024 (week 05, day 4)

- **الجلسة 047 (A) · ١٨٠ دقيقة:** `D024-B01` 120 د + `D024-B02` 60 د، دقائق البلوك 1–60.
- **الجلسة 048 (B) · ١٨٠ دقيقة:** `D024-B02` 60 د، دقائق البلوك 61–120 + `D024-B03` 120 د.

**بداية اليوم: إنترفيو تحريري ثم تطبيق.** جاوب سؤال أو سؤالين من موضوع أول بلوك (سؤال ثالث فقط لو لازم)، وبعدهم افتح أول جزء من مهمة **D024-B02**:

> Web forms, HTML/DOM, client vs server validation; inspect local elements without source code.

**دليل التسليم:** احفظ الاستعلام أو ملاحظة DevTools والنتيجة الفعلية أو اذكر مانع التنفيذ. ارجع لباقي البلوكات بعد بداية التطبيق، مش بعد إتقان كل النظري. لو اليوم فيه mock أو gate، افصله عن تدريب البداية وحافظ على توقيته المستقل.

**D024-B01 — Database & T-SQL (120 min)**
INSERT/UPDATE/DELETE inside transaction; ROLLBACK; explain ACID and isolation at intro level.
Submit: independent answer/code/cases/observations appropriate to this block, plus actual evidence if executed. Coach reviews against contract; record score, assistance and any blocker before advancing.

**D024-B02 — Technical foundations (120 min)**
Web forms, HTML/DOM, client vs server validation; inspect local elements without source code.
Submit: independent answer/code/cases/observations appropriate to this block, plus actual evidence if executed. Coach reviews against contract; record score, assistance and any blocker before advancing.

**D024-B03 — QA practice (120 min)**
Test rejected/accepted updates in disposable database; verify before/after and rollback.
Submit: independent answer/code/cases/observations appropriate to this block, plus actual evidence if executed. Coach reviews against contract; record score, assistance and any blocker before advancing.

**End of day (within final block):** log actual net minutes, tasks completed/blocked, evidence, questions and scores; schedule missed concepts for +1/+3/+7/+14 days; write next exact block to `state/HANDOFF.md`. Do not mark planned or simulated execution as actual.

### Day 025 (week 05, day 5)

- **الجلسة 049 (A) · ١٨٠ دقيقة:** `D025-B01` 120 د + `D025-B02` 60 د، دقائق البلوك 1–60.
- **الجلسة 050 (B) · ١٨٠ دقيقة:** `D025-B02` 60 د، دقائق البلوك 61–120 + `D025-B03` 120 د.

**بداية اليوم: إنترفيو تحريري ثم تطبيق.** جاوب سؤال أو سؤالين من موضوع أول بلوك (سؤال ثالث فقط لو لازم)، وبعدهم افتح أول جزء من مهمة **D025-B02**:

> افتح Network في ShopLab، سجّل رد الطلب العادي، ثم أوقف النسخة المحلية ولاحظ الفرق بين رد HTTP وفشل الاتصال. شغّلها تاني بعد التجربة.

**دليل التسليم:** احفظ الاستعلام أو ملاحظة DevTools والنتيجة الفعلية أو اذكر مانع التنفيذ. ارجع لباقي البلوكات بعد بداية التطبيق، مش بعد إتقان كل النظري. لو اليوم فيه mock أو gate، افصله عن تدريب البداية وحافظ على توقيته المستقل.

**D025-B01 — Database & T-SQL (120 min)**
Subqueries, EXISTS, basic index purpose; unseen SQL query set.
Submit: independent answer/code/cases/observations appropriate to this block, plus actual evidence if executed. Coach reviews against contract; record score, assistance and any blocker before advancing.

**D025-B02 — Technical foundations (120 min)**
Web troubleshooting: distinguish 4xx/5xx, DNS/network, CORS and app error using examples.
Submit: independent answer/code/cases/observations appropriate to this block, plus actual evidence if executed. Coach reviews against contract; record score, assistance and any blocker before advancing.

**D025-B03 — QA practice (120 min)**
SQL Server mini gate + web interview; document environment and portable script.
Submit: independent answer/code/cases/observations appropriate to this block, plus actual evidence if executed. Coach reviews against contract; record score, assistance and any blocker before advancing.

**End of day (within final block):** log actual net minutes, tasks completed/blocked, evidence, questions and scores; schedule missed concepts for +1/+3/+7/+14 days; write next exact block to `state/HANDOFF.md`. Do not mark planned or simulated execution as actual.
