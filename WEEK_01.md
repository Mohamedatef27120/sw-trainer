# Week 01 — 30 hours

> **تحديث التوقيت:** السقف اليومي ١٨٠ دقيقة؛ حافظ على نفس الماتريال وارجع إلى [جدول الثلاث ساعات](STUDY_3H.md). المواعيد القديمة أدناه تخص تقسيم المحتوى.

> **الجدول المختصر مرجع فقط.** استخدم `curriculum/WEEK_01.md` للتنفيذ الحالي، من Q001 ثم LAB-001.

Each day: CTFL 120m + Manual 60m + Test design/reporting 60m + API 60m + SQL 30m + Java OOP 30m. Breaks are extra. Includes interactive interview questions and revision within each block. Timing flexible; stop to resolve misunderstandings instead of chasing question counts.

| Day | CTFL | Manual | Test design | API | SQL | Java OOP |
|---|---|---|---|---|---|---|
| 1 | Ch1 baseline, objectives, testing/debugging, principles | analyze login requirements | login scenarios, cases | HTTP request/response and GET/POST | SELECT, WHERE | classes, objects |
| 2 | Ch1 process, roles, skills | execute login, evidence | bug reporting, confirmation | status codes, headers | ORDER BY, DISTINCT | fields, methods |
| 3 | Ch2 SDLC, levels, types | product/cart exploration | positive/negative, EP/BVA | auth, parameters, assertions | COUNT, GROUP BY | encapsulation |
| 4 | Ch2 maintenance + Ch3 static testing | review checkout contract | ambiguity, decision tables, defect review | POST/PATCH, state verification | basic JOIN | inheritance vs composition intro |
| 5 | mixed review, one full timed mock (official or separately supplied) | QA mini interview | traceability, execution summary | small collection run | mixed exercises | mini quiz |

## Day 1 — ready to begin
0–120 min: 10 min baseline, restart Q001, then Q002; immediately run LAB-001 in the operational week file; review CTFL Chapter 1 objectives and principles; interview and MCQ practice, log mistakes. Do not read answer keys first.
120–180 min: read lab/REQUIREMENTS.md only, focus REQ-A01 to A05. List unclear requirements, risks, and scenarios; ask questions as if I am the PO.
180–240 min: fill 8–12 login cases using templates/test_cases.csv. Cover positives, negatives, boundaries and session; send them before executing if possible. Do not guess requirements.
240–300 min: read lab/API.md, try GET /api/products and POST /api/login with authorized demo data using Postman. Record request and response evidence; compare to contract. If tool unavailable, design requests on paper and mark execution blocked.
300–330 min: SQL practice dataset: run SELECT all products; retrieve active items under 100; retrieve orders for customer 1. Write queries independently. SQLite is a starter tool, SQL Server follows.
330–360 min: Java OOP: explain class vs object, then propose Product class attributes and two methods. Optional code in Java if ready. End with short progress checkpoint.

## Weekly deliverables (targets, not quotas)
- CTFL chapters 1–3 reviewed, 60–100 questions including one 40-question mock; prioritize corrections.
- 20–25 well-designed cases, executed where environment works, traceability to requirements.
- Up to 5 actual reproducible bug reports if found; no invented defects. If fewer found, document actual results and use clearly labelled practice reports separately.
- 10–20 API requests including assertions; one small collection, saved evidence.
- 15–25 SQL exercises; basic OOP explanations; one mixed interview.
- Portfolio/LinkedIn: 15 minutes in the final review block on two days, reallocating within 30h. QA work you already have can be reviewed separately.

## Day-end handoff to chat
Date / net hours / completed blocks / evidence paths / scores / mistakes / blocked items / next action.
