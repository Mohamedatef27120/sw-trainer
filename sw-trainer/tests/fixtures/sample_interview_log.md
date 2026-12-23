# Sample — Interview & Question Log (synthetic test fixture)

سجل تجريبي مصطنع للاختبارات فقط. كل الإجابات هنا مكتوبة كأمثلة وليست إجابات متدرب حقيقي.

## Q001 — Software Testing & Objectives
**Week 01 | Day 001 | D001-B01 | ISTQB Chapter 1**

### السؤال
What is Software Testing, and what are its main objectives?

ما هو اختبار البرمجيات، وما هي أهدافه الأساسية؟

### إجابتك الأصلية (دون تعديل)
SAMPLE ANSWER ONE: testing finds bugs and checks requirements.

### التقييم: 7/10
| المعيار | الدرجة |
|---|---:|
| Technical Accuracy | 7/10 |

### نقاط القوة
- Finding defects.

### نقاط التحسين
- Risk reduction and confidence missing.

### الإجابة النموذجية — English
Testing evaluates quality, finds defects, reduces risk and builds confidence.

### الإجابة النموذجية — العربية
الاختبار بيقيّم الجودة ويكتشف العيوب ويقلل المخاطر.

### Review Note — RN-001
مراجعة الأهداف بعد يوم و3 و7 و14 يومًا (29 نوفمبر، 1 و5 و12 ديسمبر 2026).

---
## Q002 — Testing vs Debugging
**Week 01 | Day 001 | D001-B01**

### English Question
What is the difference between Testing and Debugging?

### السؤال بالعربي
ما الفرق بين الاختبار وتصحيح العيوب؟

### الإجابة الأصلية (حرفيًا)
SAMPLE ANSWER TWO: tester tests, developer debugs.

### التقييم
6.5/10 — تم استخدام تلميح.

### نقاط التحسين والشرح
Debugging includes reproducing and diagnosing.

### English Model Answer
Testing reveals failures; debugging reproduces, diagnoses and fixes defects.

### الإجابة النموذجية بالعربي
الاختبار يكشف الفشل، والـdebugging يشخص ويصلح.

### RN-002 — ملاحظة المراجعة
المراجعات المستهدفة: 4 و6 و10 و17 ديسمبر 2026.

---
## Q003 — Tests Wear Out

Week 01 — Day 001 — D001-B01 | 3 December 2026

### English Question
The same tests stopped finding new defects. Which principle applies?

A. Defects cluster together
B. Exhaustive testing is impossible
C. Tests wear out
D. Absence-of-defects fallacy

### السؤال بالعربي
نفس الاختبارات بطلت تلاقي عيوب جديدة. أنهي مبدأ؟

### الإجابة الأصلية (حرفيًا)
C — SAMPLE ANSWER THREE

### التقييم
9/10 — إجابة مستقلة بدون تلميح.

### English Model Answer
The correct answer is Tests wear out.

### الإجابة النموذجية بالعربي
الإجابة الصحيحة هي مبدأ فقدان الاختبارات فعاليتها.

### RN-003 — ملاحظة المراجعة
مرتبط بـ W-002. المراجعات المستهدفة: 4 و6 و10 و17 ديسمبر 2026.

---
## سجل نقاط الضعف والمراجعة التراكمي

### W-001 — Testing Objectives

**المصدر:** Q001 — RN-001. الدرجة: 7/10.

**الأولوية:** مرتفعة.

**نقاط التحسين:** تقليل المخاطر وبناء الثقة.

**إعادة التقييم:** سؤال جديد عن قيمة الاختبار.

**الحالة:** مفتوحة.

### W-002 — Testing Principles

**المصدر:** Q002، Q003 — RN-002، RN-003. دليل تحسن مرتبط: Q001 — RN-001.

**الأولوية:** مرتفعة جدًا.

**نقطة الضعف:** خلط بين المبادئ.

**التصحيح:** المبدأ الأول عن العيوب غير المكتشفة.

**محاولة إعادة التقييم:** 3 ديسمبر 2026 — Q003 — 9/10، دون تلميح.

**الحالة:** قيد التحسن.

---
## حالة التقدم
- الأسئلة الرسمية المجاب عنها: 3.
- السؤال التالي: Q004 — Test Activities.
- Q004: Name the main test activities and their purpose.

  اذكر أنشطة الاختبار الرئيسية والهدف من كل نشاط.

---
## الجولة الثانية — الخطة Java 3h
### Q001 — Attempt 02 — 9 ديسمبر 2026
**السؤال:** What is Software Testing, and what are its main objectives?

**الإجابة الأصلية:**

SAMPLE ROUND TWO ANSWER

**التقييم:** صحيحة جزئيًا، دون تلميح، دون درجة رقمية.

**English model answer:** Testing evaluates quality and reduces risk.

**المراجعة W-001:** ما زال مفتوحًا. مراجعات مستهدفة 10 و12 و16 و23 ديسمبر 2026.

## أحدث نقطة استكمال — 9 ديسمبر 2026
- الأسبوع الفعلي 01، الجلسة 001 A، D001-B01.

---
### LAB-001 — TC-001 — Attempt 01 — 10 ديسمبر 2026
**Week 01 | Session 001 A | D001-B01 | REQ-A01**

**المهمة:** تصميم حالة دخول صحيح.

**إجابة المتدرب الأصلية دون تعديل:**

Title: SAMPLE DRAFT LOGIN

**التقييم النوعي:** تصميم أولي صحيح جزئيًا.

**English — Coach-reviewed test case:**
- Test Case ID: TC-001; Requirement ID: REQ-A01.
- Title: Verify successful login with valid credentials.
- Preconditions: Server running; user logged out.
- Steps: Open the login page; enter credentials; click Login.
- Expected Result: Products page is displayed and a session is created.
- Priority: High (coach suggestion). Actual Result: not recorded. Status: Not Run.

**العربية — التصحيح:** عنوان محدد ونتيجة متوقعة واضحة.

**W-001 — تحديث تراكمي:** مراجعات مؤجلة مقترحة 11 و13 و17 و24 ديسمبر 2026.

## أحدث نقطة استكمال — 10 ديسمبر 2026 — بعد مراجعة TC-001
- LAB-001: In Progress (design). TC-001 Not Run.
- التالي فقط: يصمم المتدرب TC-002 لحقل البريد الفارغ.
- الأسبوع الفعلي 01، الجلسة 001 A، D001-B01.
