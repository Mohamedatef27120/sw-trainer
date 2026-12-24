# Assessment and promotion protocol

> **الخطة الحالية (من 2026-12-18):** خطة CTFL v4 وقبول ITI: 5 ساعات صافية في اليوم لمدة 5 أيام، وبعدهم ساعة مراجعة، وبعدها يوم أجازة، محسوبين من يوم البداية. تفاصيلها يوم بيوم في صفحة «خطتي» في SW Trainer. جدول الـ٣ ساعات ([STUDY_3H.md](STUDY_3H.md)) فاضل لمنهج Beyond ITI بعد ITI، والمواعيد القديمة أدناه تخص تقسيم المحتوى.

**Daily coaching vs. assessment:** Use feedback without mandatory scoring in daily written practice. Use the rubric below only during independent assessments or formal mocks. Log unscored attempts as coaching practice. No daily score blocks hands-on work.

Use `templates/rubric.md` for question, test case, bug report, API and SQL scores. All thresholds below are internal training goals, not official ITI admission or exam thresholds.

| Domain | Target | Evidence / gate |
|---|---:|---|
| CTFL | 75% | booking rule of the CTFL + ITI plan (2026-12-18): two different official ISTQB sample exams, first attempts, closed book and within the time limit, each at 30/40 or more; SW Trainer mocks are practice and do not count; reviewing every missed question stays advice, not a condition |
| Manual/design | 90% | unseen scenario, requirement coverage, meaningful negatives/boundaries, no critical explicit requirement omitted |
| Bug reports | 90% | reproducible evidence, actual vs expected, impact, environment and traceability; if no observed defect, use labelled synthetic observation |
| API | 85% | unseen flow including success, negative and business/state assertions, actual execution where possible |
| SQL | 85% | unseen query set, correct results, NULL/joins and safe environment; SQL Server hands-on separate from SQLite |
| Technical foundations | 85% | web/network/OS/Linux/Git troubleshooting and independent explanation |
| Programming/OOP | 85% | independent compiling/running exercises, test data, debugging and explanation |
| Automation | 85% | reproducible independent test suite, assertions, isolation and root-cause reasoning |
| GenAI | 85% | verified outputs, hallucination/ambiguity, privacy, nondeterminism and evaluation rubric |
| Capstone | 85% | traceability, evidence, risk, reproducibility, independent demo; no fabricated outcomes |
| Technical interview | 85% | new mixed questions and follow-ups, factual accuracy and application |

Additional scoring: programming /100 correctness 40, edge cases 20, code clarity 15, debugging 15, independent explanation 10. Automation /100 correctness and oracle 30, reproducibility and isolation 25, maintainability 20, evidence 15, explanation 10. GenAI /100 factual/contract accuracy 30, coverage 25, verification 25, privacy/safety 10, reproducibility/limitations 10. Technical foundations /100 concept accuracy 40, practical evidence 40, troubleshooting 20. Capstone /100 use SHOPLAB_WORKFLOW project rubric. English assessed separately (clarity, terminology, structure; no punishment for accent).

Record raw score/max, independent vs assisted, prompt IDs and date. Blocked = not scored on execution, not a pass or fail; don't treat an unexecuted task as proven. Do not average overlapping attempts as if new independent evidence. Day 5 of every week is review, demonstration and a gate appropriate to that week's objectives. Phase gates end weeks 4,7,11,15,18,20. Repeat weak topics in fresh variants; use next scheduled remediation block or extend the roadmap. A missed gate is feedback, not a reason to manufacture a score. Preserve previous records.

Spaced review: for each gap, schedule +1/+3/+7/+14 calendar days, moving to next study day when needed; review due items in existing block time. Close only with demonstrated recall/application. At weekly review report separate theory, practice, communication, coverage and outstanding blockers, not a single inflated mastery percentage.
