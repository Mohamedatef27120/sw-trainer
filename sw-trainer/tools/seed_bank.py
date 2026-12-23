#!/usr/bin/env python3
"""Authored seed content for SW Trainer.

Generates sw-trainer/data/question_seed.json. Every item here was written for this app
(it is not copied from ISTQB or any other question set). CTFL items are aligned to the
CTFL v4.0 syllabus topics named in the curriculum; verify wording against the
official syllabus before relying on it for the exam. SQL expected results were
produced by executing the queries against lab/sql_practice.sql.
"""
import json
import re
from pathlib import Path

SRC = "Authored for SW Trainer (aligned to CTFL v4.0 topics — verify against the official syllabus)"
SRC_SQL = "Authored; expected result executed against lab/sql_practice.sql (SQLite)"
SRC_GEN = "Authored for SW Trainer"


def kp(en, ar, *kw):
    return {"en": en, "ar": ar, "kw": list(kw)}


def q(id, subject, topic, day, type, difficulty, en, ar, model_en, explain_ar, key=(), hint="", example="",
      options=None, correct=None, rationale="", source=SRC, chapter="", expected=None, solution=None):
    d = {"id": id, "subject": subject, "topic": topic, "contentDay": day, "type": type, "difficulty": difficulty,
         "promptEn": en.strip(), "promptAr": ar.strip(), "hint": hint, "keyPoints": list(key),
         "modelEn": model_en.strip(), "explainAr": explain_ar.strip(), "example": example.strip(),
         "options": options or [], "correct": correct, "rationale": rationale, "source": source,
         "version": "seed-1", "chapter": chapter}
    if expected is not None:
        d["expectedResult"] = expected
    if solution is not None:
        d["solution"] = solution
    return d


def opts(*texts):
    return [{"id": "ABCD"[i], "text": t} for i, t in enumerate(texts)]


QUESTIONS = [
    # ------------------------------------------------------------------ CTFL chapter 1 (day 2)
    q("CT-201", "ctfl", "Testware and traceability", 2, "written", "Beginner",
      "What is testware, and why is traceability between the test basis and testware useful? Give one ShopLab example.",
      "ما هو الـtestware، وليه الربط (traceability) بين أساس الاختبار والـtestware مفيد؟ اديني مثال من ShopLab.",
      "Testware is any work product created during the test process, such as test plans, test conditions, test cases, test data, scripts, logs and reports. Traceability links test basis items (for example requirements) to the testware derived from them. It supports coverage evaluation, impact analysis when a requirement changes, auditability and clear reporting of which requirements are tested and with what results. Example: REQ-A02 (both login fields required) traces to TC-002 (empty email) and to its execution result and any defect report.",
      "الـtestware هو أي مخرج بنعمله أثناء الاختبار: خطة، شروط اختبار، test cases، بيانات، سكريبتات، لوجز وتقارير.\n\nالـtraceability معناها إننا نربط كل متطلب بالحالات اللي اتعملت منه وبنتائج تنفيذها. فايدتها: نعرف التغطية، ونعرف إيه اللي هيتأثر لو المتطلب اتغير، ونقدر نقول بوضوح المتطلب ده اتختبر ولا لأ وإيه نتيجته.\n\nمثال: REQ-A02 مربوط بـTC-002 (إيميل فاضي)، والحالة مربوطة بنتيجة التنفيذ وأي bug report طلع منها.",
      key=[kp("Testware = work products of testing (cases, data, scripts, reports…)", "الـtestware هو مخرجات الاختبار", "testware", "work product", "مخرجات"),
           kp("Traceability links test basis to testware", "ربط المتطلبات بالحالات", "trace", "ربط", "requirement"),
           kp("Supports coverage evaluation", "قياس التغطية", "coverage", "تغطية"),
           kp("Supports impact analysis on change", "تحليل أثر التغيير", "impact", "change", "أثر", "تغيير"),
           kp("Concrete example with IDs", "مثال بأرقام المتطلبات", "REQ-", "TC-")],
      hint="فكّر: لو REQ-A02 اتغيّر بكرة، إزاي تعرف أنهي test cases محتاجة تتعدل؟", chapter="CTFL 1.4"),
    q("CT-202", "ctfl", "Whole-team approach", 2, "mcq", "Beginner",
      "Which statement best describes the whole-team approach?",
      "أنهي جملة بتوصف الـwhole-team approach بشكل أدق؟",
      "B is correct: in the whole-team approach any team member with the right knowledge and skills can perform any task, and everyone is responsible for quality. Testers still contribute specific testing expertise; quality is not delegated to one role.",
      "الإجابة B. الفكرة إن الجودة مسؤولية الفريق كله، وأي حد عنده المهارة يقدر يساهم في أي مهمة. ده مش معناه إن مفيش testers؛ الـtester بيضيف خبرة الاختبار جوه الفريق.",
      options=opts("Only testers are responsible for quality, but they sit with the developers to learn the code.",
                   "Everyone is responsible for quality, and any member with the right skills may do any task.",
                   "Testing is postponed until the whole team finishes development, so everyone can then test together.",
                   "Business representatives replace testers during acceptance testing, and testers focus on system testing."),
      correct="B", rationale="A keeps quality in one role; C contradicts early testing; D is not the definition.", chapter="CTFL 1.5"),
    # ------------------------------------------------------------------ CTFL chapter 2 (day 3-4)
    q("CT-301", "ctfl", "Test levels", 3, "mcq", "Beginner",
      "A team tests the interfaces and interactions between the Cart module and the Pricing module after both were unit-tested. Which test level is this?",
      "فريق بيختبر الـinterfaces والتفاعل بين موديول Cart وموديول Pricing بعد ما كل واحد اتعمله unit testing. ده أنهي test level؟",
      "C — component integration testing focuses on interactions and interfaces between components.",
      "الإجابة C. الـcomponent integration testing بيركز على التفاعل بين المكونات. الـsystem testing بيبص على النظام كله، والـsystem integration بين أنظمة مختلفة (زي بوابة دفع خارجية).",
      options=opts("Component testing (unit testing)", "System integration testing", "Component integration testing", "Acceptance testing"),
      correct="C", rationale="System integration would be ShopLab ↔ an external system; component testing is one module in isolation.", chapter="CTFL 2.2"),
    q("CT-302", "ctfl", "System vs integration testing", 3, "written", "Intermediate",
      "What is the difference between integration testing and system testing? Use ShopLab to give one example of each.",
      "إيه الفرق بين الـintegration testing والـsystem testing؟ استخدم ShopLab واديني مثال لكل واحد.",
      "Integration testing focuses on interactions and interfaces between components (component integration) or between systems (system integration). System testing evaluates the behaviour and capabilities of the whole system end to end, often including non-functional characteristics, against system requirements. Example: checking that the Cart component sends the right quantity to the Pricing component is component integration testing; checking login → add to cart → checkout → order history as one flow is system testing.",
      "الـintegration testing بيركّز على الـinterfaces والتفاعل: بين المكونات (component integration) أو بين الأنظمة (system integration).\n\nالـsystem testing بيختبر النظام كله كوحدة واحدة من أوله لآخره، وممكن يشمل non-functional زي الأداء.\n\nمثال: إن الـCart يبعت الكمية الصح لحساب الإجمالي ده integration. أما Login ← Cart ← Checkout ← Orders كرحلة كاملة فده system testing.",
      key=[kp("Integration = interfaces/interactions", "الـintegration بيختبر التفاعل والواجهات", "interface", "interaction", "تفاعل", "واجهة"),
           kp("Component vs system integration", "النوعين component وsystem", "component integration", "system integration"),
           kp("System testing = whole system end-to-end", "النظام كله من أوله لآخره", "whole", "end-to-end", "end to end", "كامل", "كله"),
           kp("May include non-functional", "ممكن يشمل non-functional", "non-functional", "performance", "أداء"),
           kp("ShopLab example for each", "مثال من ShopLab", "cart", "checkout", "login")],
      hint="الأول بيسأل: هل الأجزاء بتتكلم مع بعض صح؟ التاني بيسأل: هل المنتج كله بيعمل اللي المفروض يعمله؟", chapter="CTFL 2.2"),
    q("CT-303", "ctfl", "Shift-left", 3, "mcq", "Beginner",
      "Which activity is the BEST example of shift-left?",
      "أنهي نشاط يعتبر أحسن مثال على الـshift-left؟",
      "A — reviewing the checkout requirements for ambiguities before any code is written moves testing earlier in the lifecycle.",
      "الإجابة A. الـshift-left معناه إننا نبدأ الاختبار بدري: مراجعة المتطلبات قبل الكود، وكتابة الحالات قبل التنفيذ، والـstatic analysis. الاختيارات التانية كلها بعد ما المنتج اتعمل.",
      options=opts("Reviewing checkout requirements for ambiguities before coding starts",
                   "Running a full regression suite the day before release",
                   "Asking users to report problems after go-live through a feedback form",
                   "Running performance tests in production after the release is deployed"),
      correct="A", chapter="CTFL 2.1"),
    q("CT-304", "ctfl", "Functional vs non-functional", 3, "mcq", "Beginner",
      "Which of the following is a non-functional test for ShopLab?",
      "أنهي واحد من دول non-functional test لـShopLab؟",
      "D — measuring response time under load evaluates a quality characteristic (performance efficiency), not what the system does.",
      "الإجابة D. الـfunctional بيسأل النظام بيعمل إيه (الخصم صح؟ الدخول بينجح؟). الـnon-functional بيسأل بيعمله إزاي: أداء، أمان، usability، إتاحة.",
      options=opts("Verify SAVE10 gives 10% off the subtotal, rounded to two decimals", "Verify logout destroys the session and blocks the cart API", "Verify sort high-to-low orders the products by price, highest first",
                   "Measure product list response time under 50 concurrent users"),
      correct="D", chapter="CTFL 2.2"),
    q("CT-401", "ctfl", "Maintenance testing", 4, "mcq", "Intermediate",
      "Which set lists typical triggers for maintenance testing?",
      "أنهي مجموعة فيها الأسباب المعتادة اللي بتستدعي maintenance testing؟",
      "B — modifications (fixes, enhancements), migration to another environment or platform, and retirement (e.g., data archiving) all trigger maintenance testing.",
      "الإجابة B. الـmaintenance testing بيحصل على نظام شغال فعلًا لما يحصل: تعديل (إصلاح أو ميزة)، أو نقل لبيئة/منصة جديدة، أو إيقاف النظام وأرشفة بياناته.",
      options=opts("Writing the first requirements, hiring testers, choosing tools",
                   "Modification, migration, retirement",
                   "Unit tests, code reviews, pair programming",
                   "Marketing launch, price change, new logo"),
      correct="B", chapter="CTFL 2.3"),
    q("CT-402", "ctfl", "Static vs dynamic testing", 4, "written", "Beginner",
      "What is the difference between static testing and dynamic testing? Name two defects that static testing can find more cheaply.",
      "إيه الفرق بين الـstatic testing والـdynamic testing؟ اذكر نوعين عيوب الـstatic testing يلاقيهم بتكلفة أقل.",
      "Static testing evaluates work products (requirements, user stories, designs, code, test cases) without executing them, through reviews or static analysis. Dynamic testing executes the software and observes failures. Static testing can find defects directly and early, before they turn into failures — for example ambiguous or contradictory requirements, missing acceptance criteria, unreachable code or coding-standard violations — which are usually cheaper to fix at that point.",
      "الـstatic testing بيقيّم مخرجات العمل من غير ما يشغّلها: مراجعة متطلبات أو تصميم أو كود، أو static analysis بأداة.\n\nالـdynamic testing بيشغّل البرنامج ويشوف الـfailures.\n\nالـstatic بيلاقي العيب نفسه بدري، قبل ما يتحول لفشل وقت التشغيل: زي متطلب غامض أو متناقض، أو acceptance criteria ناقصة، أو كود مش بيتنفذ أبدًا. إصلاح ده بدري أرخص بكتير.",
      key=[kp("Static = without execution", "من غير تشغيل", "without execut", "not execut", "من غير تشغيل", "بدون تشغيل"),
           kp("Reviews and static analysis", "مراجعات وstatic analysis", "review", "static analysis", "مراجعة"),
           kp("Dynamic = executing software", "تشغيل البرنامج", "execut", "run", "تشغيل"),
           kp("Finds defects directly/early, cheaper", "يلاقي العيب بدري وبتكلفة أقل", "early", "cheap", "بدري", "تكلفة"),
           kp("Two concrete defect examples", "مثالين لعيوب", "ambigu", "غامض", "contradict", "متناقض", "unreachable", "missing")],
      chapter="CTFL 3.1"),
    q("CT-403", "ctfl", "Review types", 4, "mcq", "Intermediate",
      "Which review type is the most formal, follows a defined process with roles and metrics, and aims to find the maximum number of anomalies?",
      "أنهي نوع review هو الأكثر رسمية، وليه process وأدوار ومقاييس، وهدفه يلاقي أكبر عدد من المشاكل؟",
      "C — an inspection is the most formal review type, with defined roles, entry/exit criteria and collected metrics.",
      "الإجابة C. ترتيب الرسمية تقريبًا: informal review ثم walkthrough ثم technical review ثم inspection (الأكثر رسمية، وليه أدوار ومقاييس ومعايير دخول وخروج).",
      options=opts("Informal review", "Walkthrough", "Inspection", "Pair review"),
      correct="C", chapter="CTFL 3.2"),
    # ------------------------------------------------------------------ CTFL chapter 4 (days 6-10)
    q("CT-601", "ctfl", "2-value BVA", 6, "mcq", "Intermediate",
      "REQ-C01: cart quantity must be an integer from 1 to 5 inclusive. Using 2-value boundary value analysis, which values cover all boundaries?",
      "REQ-C01: الكمية لازم تكون رقم صحيح من 1 لـ5 شاملين. باستخدام 2-value BVA، أنهي قيم بتغطي كل الحدود؟",
      "B — 2-value BVA tests each boundary and its closest neighbour in the adjacent partition: 0, 1, 5, 6.",
      "الإجابة B. في الـ2-value BVA بناخد الحد نفسه وأقرب قيمة له من الناحية التانية: عند الحد الأدنى 0 و1، وعند الحد الأعلى 5 و6.\n\nالـ3-value بيضيف القيمة اللي جوه كمان: 0،1،2 و4،5،6.",
      options=opts("1, 3, 5", "0, 1, 5, 6", "0, 1, 2, 4, 5, 6", "-1, 0, 6, 7"),
      correct="B", rationale="C is the 3-value set; A misses invalid neighbours.", chapter="CTFL 4.2"),
    q("CT-602", "ctfl", "3-value BVA", 6, "mcq", "Intermediate",
      "Same requirement (quantity 1–5). How many distinct test values does 3-value BVA require?",
      "نفس المتطلب (الكمية من 1 لـ5). الـ3-value BVA محتاج كام قيمة مختلفة؟",
      "C — six values: 0, 1, 2 for the lower boundary and 4, 5, 6 for the upper boundary.",
      "الإجابة C: ست قيم. لكل حد بناخد القيمة اللي قبله والحد نفسه واللي بعده: (0،1،2) و(4،5،6).",
      options=opts("4", "5", "6", "8"), correct="C", chapter="CTFL 4.2"),
    q("CT-603", "ctfl", "Equivalence partitioning", 6, "scenario", "Intermediate",
      "For REQ-C01 (integer quantity 1–5, not above available stock), identify the equivalence partitions, both valid and invalid, and the minimum number of test values for 100% EP coverage when stock is 4.",
      "لـREQ-C01 (كمية رقم صحيح من 1 لـ5 ومتزدش عن المخزون)، حدد الـpartitions الصحيحة والغلط، وأقل عدد قيم يحقق 100% EP coverage لو المخزون 4.",
      "With stock = 4 the valid partition is integers 1–4 (the stock limit is stricter than 5). Invalid partitions: integers ≤ 0; integers above stock (5 and above, including above 5); non-integers (e.g., 2.5); non-numeric or empty values. 100% EP coverage needs one value from each partition: e.g., 2 (valid), 0, 5, 2.5 and \"abc\" — five values. Exact partitioning of type errors depends on how the UI/API accepts input, so note it as an assumption.",
      "لما المخزون 4، الـvalid partition بقت 1 لـ4، لأن حد المخزون أضيق من 5.\n\nالـinvalid partitions: أقل من أو يساوي 0، وأكبر من المخزون (5 وطالع)، ورقم مش صحيح زي 2.5، وقيمة مش رقم أو فاضية.\n\nالـEP coverage الكاملة محتاجة قيمة من كل partition، يعني 5 قيم مثلًا: 2، 0، 5، 2.5، \"abc\". سجّل تقسيم أنواع البيانات كافتراض لحد ما تتأكد من الـUI والـAPI.",
      key=[kp("Valid partition 1–4 because stock=4", "الصحيح 1–4 بسبب المخزون", "1-4", "1–4", "1 to 4", "stock", "مخزون"),
           kp("Invalid ≤0", "أقل من 1", "0", "negative", "سالب"),
           kp("Invalid above stock/5", "أكبر من المخزون", "5", "above", "أكبر"),
           kp("Invalid non-integer / non-numeric", "مش رقم صحيح أو مش رقم", "2.5", "decimal", "non-integer", "text", "عشري", "حروف"),
           kp("One value per partition → count", "قيمة من كل partition", "one value", "each partition", "قيمة من كل")],
      hint="فيه قيدين: النطاق 1–5 والمخزون. أنهي فيهم أضيق لما المخزون 4؟", chapter="CTFL 4.2"),
    q("CT-701", "ctfl", "Decision tables", 7, "mcq", "Intermediate",
      "Checkout (REQ-O01) depends on three conditions, each true/false: cart non-empty, name provided, address provided. How many rules does a full (non-collapsed) decision table have?",
      "الـcheckout (REQ-O01) معتمد على 3 شروط كل واحد true/false: السلة مش فاضية، الاسم موجود، العنوان موجود. الـdecision table الكامل (من غير اختصار) فيه كام rule؟",
      "C — 2³ = 8 rules. Collapsing (merging rules whose outcome does not depend on a condition) can reduce the number of test cases.",
      "الإجابة C: 2 أس 3 = 8 قواعد. ممكن نختصرها لما كذا قاعدة يكون ليهم نفس النتيجة مهما كانت قيمة شرط معيّن. في المثال ده، لو أي شرط False يبقى الـcheckout يفشل.",
      options=opts("3", "6", "8", "9"), correct="C", chapter="CTFL 4.2"),
    q("CT-801", "ctfl", "State transition", 8, "scenario", "Intermediate",
      "Model ShopLab session states: Logged out, Logged in. Events: login (valid), login (invalid), logout, open cart. Name one valid and one invalid transition and the expected result of the invalid one according to REQ-A04.",
      "اعمل موديل لحالات الجلسة في ShopLab: Logged out وLogged in. الأحداث: login صح، login غلط، logout، فتح السلة. اذكر transition صحيح وواحد غلط، والنتيجة المتوقعة للغلط حسب REQ-A04.",
      "Valid: Logged out --login(valid)--> Logged in. Invalid (not allowed): Logged out --open cart--> (no transition; access denied). Per REQ-A04 and the API contract, a logged-out user cannot use cart operations: the API returns 401 and the state stays Logged out. A state transition test suite should cover valid transitions and attempts at invalid ones.",
      "مثال صحيح: من Logged out بـlogin صح نروح Logged in.\n\nمثال غلط: من Logged out نحاول نفتح السلة. هنا مفيش انتقال للحالة، والمفروض الرفض. حسب REQ-A04 والـAPI، الطلب يرجع 401 والحالة تفضل Logged out.\n\nالـstate transition testing بيغطي الانتقالات المسموحة، وبيجرب كمان الانتقالات الممنوعة ويتأكد إنها مترفوضة.",
      key=[kp("Valid transition example", "مثال انتقال صحيح", "logged out", "login", "logged in"),
           kp("Invalid transition example", "مثال انتقال ممنوع", "invalid", "cart", "ممنوع", "غلط"),
           kp("Expected: rejected/401, state unchanged", "مرفوض و401 والحالة متتغيرش", "401", "denied", "رفض", "unchanged", "متتغيرش")],
      chapter="CTFL 4.2"),
    q("CT-901", "ctfl", "Statement vs branch coverage", 9, "code", "Intermediate",
      "Given:\n```java\nint finalTotal(int subtotal, boolean coupon) {\n    int total = subtotal;\n    if (coupon) {\n        total = total - subtotal / 10;\n    }\n    return total;\n}\n```\nOne test runs finalTotal(100, true). What statement and branch coverage does it achieve?",
      "عندك الكود ده. اختبار واحد بينفذ finalTotal(100, true). يحقق statement coverage كام وbranch coverage كام؟",
      "B — every statement executes (100% statement coverage), but only the true outcome of the if is exercised, so branch coverage is 1 of 2 = 50%. Adding finalTotal(100, false) gives 100% branch coverage.",
      "الإجابة B. كل سطر اتنفّذ، فالـstatement coverage 100%. لكن الـif اتجرب ناحية true بس، فالـbranch coverage 1 من 2 يعني 50%. لو ضفت اختبار coupon=false توصل 100% branch.\n\nالمعلومة المهمة: 100% branch coverage بتضمن 100% statement coverage، والعكس مش صحيح.",
      options=opts("50% statement, 50% branch", "100% statement, 50% branch", "100% statement, 100% branch", "50% statement, 100% branch"),
      correct="B", chapter="CTFL 4.3"),
    q("CT-902", "ctfl", "Experience-based techniques", 9, "mcq", "Beginner",
      "A tester uses knowledge of past defects (empty fields, leading spaces, double-click submit) to design login tests. Which technique is this?",
      "مختبر بيستخدم خبرته بعيوب قديمة (حقول فاضية، مسافات في الأول، الضغط مرتين على submit) عشان يصمم حالات للـlogin. دي أنهي تقنية؟",
      "A — error guessing anticipates errors, defects and failures based on the tester's knowledge and experience.",
      "الإجابة A: الـerror guessing. التقنية دي بتتوقع الأخطاء من الخبرة السابقة. الـexploratory testing بيصمم وينفذ ويتعلم في نفس الوقت، والـchecklist-based بيعتمد على قايمة جاهزة.",
      options=opts("Error guessing", "Equivalence partitioning", "Statement testing", "Decision table testing"),
      correct="A", chapter="CTFL 4.4"),
    q("CT-1001", "ctfl", "Acceptance criteria and ATDD", 10, "written", "Intermediate",
      "Write two acceptance criteria for the user story \"As a shopper I want to apply a coupon so that I pay less\" based on REQ-C04, and explain how ATDD uses them.",
      "اكتب acceptance criteria اتنين للـuser story دي: \"كمشتري عايز أطبّق كوبون عشان أدفع أقل\"، اعتمادًا على REQ-C04. وبعدين اشرح الـATDD بيستخدمهم إزاي.",
      "Example criteria (Given/When/Then): (1) Given a cart with subtotal 200 EGP, when I apply SAVE10, then the discount is 20.00 and the total is 180.00. (2) Given SAVE10 is applied, when I apply an invalid code, then an error is shown and SAVE10 stays applied. In ATDD the team (business, developers, testers) writes acceptance tests from these criteria before implementation; the tests express the shared understanding and later become (often automated) acceptance tests.",
      "مثال بصيغة Given/When/Then:\n(1) لو السلة إجماليها 200 جنيه وطبقت SAVE10، يبقى الخصم 20.00 والإجمالي 180.00.\n(2) لو SAVE10 متطبق وجربت كود غلط، تظهر رسالة خطأ ويفضل SAVE10 زي ما هو.\n\nفي الـATDD الفريق كله (البيزنس والمطورين والمختبرين) بيكتب الاختبارات من الـcriteria دي قبل التنفيذ. كده الفهم بيتوحد، والاختبارات بتتحول بعدين لـacceptance tests، وغالبًا automated.",
      key=[kp("Testable criterion with numbers", "معيار قابل للاختبار بأرقام", "180", "20", "10%", "given", "then"),
           kp("Invalid coupon keeps previous coupon", "الكود الغلط ميغيرش الكوبون السابق", "invalid", "previous", "غلط", "السابق"),
           kp("ATDD: tests written before implementation", "الاختبارات قبل التنفيذ", "before", "قبل"),
           kp("Collaboration of business, dev, test", "تعاون الفريق", "business", "developer", "team", "الفريق")],
      chapter="CTFL 4.5"),
    # ------------------------------------------------------------------ CTFL chapter 5-6
    q("CT-1101", "ctfl", "Entry and exit criteria", 11, "mcq", "Beginner",
      "Which is a typical EXIT criterion for system testing?",
      "أنهي واحد يعتبر exit criterion معتاد للـsystem testing؟",
      "D — an agreed level of coverage and no open critical defects is a typical exit criterion. A, B and C are entry conditions.",
      "الإجابة D. الـexit criteria بتحدد امتى نقول خلصنا: زي تغطية متفق عليها ومفيش critical defects مفتوحة. أما الاختيارات A وB وC فدي entry criteria، يعني شروط لازم تتحقق عشان نبدأ أصلًا.",
      options=opts("The test environment is available and configured for the system tests", "Test data for all planned system test cases has been prepared", "The build delivered to the test team has passed the smoke tests",
                   "Planned tests executed; no open critical defects"),
      correct="D", chapter="CTFL 5.1"),
    q("CT-1102", "ctfl", "Estimation techniques", 11, "mcq", "Intermediate",
      "Experts estimate independently, discuss the differences and re-estimate until they converge. Which technique is this?",
      "خبراء بيقدّروا كل واحد لوحده، وبعدين يناقشوا الاختلافات ويعيدوا التقدير لحد ما يقربوا من بعض. دي أنهي تقنية؟",
      "B — Wideband Delphi (planning poker is a variant). It is an expert-based technique.",
      "الإجابة B: الـWideband Delphi، وهي تقنية معتمدة على الخبراء، والـplanning poker نسخة منها. التقنيات المعتمدة على البيانات زي الـratios والـextrapolation بتستخدم أرقام مشاريع سابقة.",
      options=opts("Extrapolation", "Wideband Delphi", "Estimation based on ratios", "Three-point estimation"), correct="B", chapter="CTFL 5.1"),
    q("CT-1201", "ctfl", "Product vs project risk", 12, "mcq", "Intermediate",
      "Which is a PRODUCT risk?",
      "أنهي واحد يعتبر product risk؟",
      "C — a wrong discount calculation is a risk related to product quality. A, B and D are project risks (affecting management and control of the project).",
      "الإجابة C. الـproduct risk مرتبط بجودة المنتج نفسه، زي حساب خصم غلط أو بطء أو ثغرة أمنية. أما الـproject risk فمرتبط بإدارة المشروع: تأخير، نقص أفراد، أدوات مش جاهزة.",
      options=opts("The test environment is delivered two weeks late", "A key tester resigns mid-way through testing", "Discounts may be calculated incorrectly at checkout",
                   "The budget for test tools is cut by half this year"), correct="C", chapter="CTFL 5.2"),
    q("CT-1202", "ctfl", "Risk level and risk-based testing", 12, "written", "Intermediate",
      "How is risk level determined, and how should it influence test prioritisation for ShopLab checkout vs product sorting?",
      "مستوى الخطر بيتحدد إزاي؟ وإزاي يأثر على أولوية الاختبار بين الـcheckout وترتيب المنتجات في ShopLab؟",
      "Risk level is determined by the likelihood of the risk occurring and its impact if it does. Higher-risk areas get earlier, more thorough testing and more rigorous techniques. Checkout (money, stock and order integrity; failures are costly and REQ-O02/O03 are complex) has higher impact than product sort order, so checkout tests are prioritised and given deeper coverage (decision tables, state checks, DB verification), while sorting gets lighter coverage.",
      "مستوى الخطر بيتحدد من عاملين: احتمال إنه يحصل (likelihood) وأثره لو حصل (impact).\n\nكل ما الخطر يعلى، بنختبر المنطقة دي بدري وبعمق وبتقنيات أقوى.\n\nالـcheckout فيه فلوس ومخزون وطلبات، وأي فشل فيه مكلف، فأثره أعلى من ترتيب المنتجات. عشان كده بناخده الأول وبتغطية أعمق: decision tables، وفحص الحالة، والتأكد من الـDB. ترتيب المنتجات بياخد تغطية أخف.",
      key=[kp("Likelihood and impact", "الاحتمال والأثر", "likelihood", "probability", "impact", "احتمال", "أثر"),
           kp("Higher risk → earlier/more thorough testing", "الخطر الأعلى يتختبر بدري وبعمق", "prior", "earlier", "thorough", "أولوية", "بدري"),
           kp("Checkout is higher risk with reason", "الـcheckout خطره أعلى مع السبب", "checkout", "money", "stock", "فلوس", "مخزون")],
      chapter="CTFL 5.2"),
    q("CT-1301", "ctfl", "Test metrics and completion", 13, "mcq", "Intermediate",
      "\"We executed 120 test cases\" is weak as a progress metric. Which addition makes it MOST meaningful?",
      "جملة \"نفذنا 120 test case\" مقياس تقدم ضعيف. أنهي إضافة تخليه له معنى أكتر؟",
      "A — relating executed tests to planned tests, requirement/risk coverage and defect status shows real progress; a raw count does not.",
      "الإجابة A. العدد لوحده ملوش معنى. اللي له معنى إنك تقول: اتنفذ قد إيه من المخطط، وأنهي متطلبات ومخاطر اتغطت، وإيه حالة العيوب المفتوحة.",
      options=opts("Planned vs executed tests, risk coverage and open defects by severity", "The number of testers on the team and how many test cases each one wrote",
                   "The number of hours testers worked, broken down per day and per tester", "The total lines of test code and the number of test scripts in the repository"), correct="A", chapter="CTFL 5.3"),
    q("CT-1401", "ctfl", "Defect report contents", 14, "written", "Beginner",
      "List the essential parts of a good defect report and explain why reproducibility matters.",
      "اذكر الأجزاء الأساسية لـdefect report كويس، واشرح ليه الـreproducibility مهمة.",
      "A good defect report has a unique ID, a short descriptive title, the date and author, the environment/version, preconditions and test data, numbered steps to reproduce, expected and actual results, severity and priority, evidence (screenshots, logs, request/response), references to the requirement and test case, and status. Reproducibility matters because developers must reproduce the failure to diagnose and fix it, and testers must reproduce it again for confirmation testing.",
      "الـdefect report الكويس فيه: ID، عنوان قصير واضح، التاريخ واسم اللي كتبه، البيئة والإصدار، الشروط المسبقة والبيانات، خطوات مترقمة لإعادة الإنتاج، المتوقع والفعلي، الـseverity والـpriority، أدلة (screenshot أو logs أو request/response)، ربط بالمتطلب والـtest case، والحالة.\n\nالـreproducibility مهمة لأن المطور لازم يقدر يكرر الفشل عشان يشخّصه ويصلحه، والمختبر لازم يكرره تاني عشان يعمل confirmation testing.",
      key=[kp("Steps to reproduce", "خطوات إعادة الإنتاج", "steps", "خطوات"),
           kp("Expected vs actual", "المتوقع والفعلي", "expected", "actual", "المتوقع", "الفعلي"),
           kp("Environment/version", "البيئة والإصدار", "environment", "version", "build", "البيئة"),
           kp("Severity/priority", "الشدة والأولوية", "severity", "priority"),
           kp("Evidence", "الأدلة", "evidence", "screenshot", "log", "دليل"),
           kp("Traceability to requirement/test case", "ربط بالمتطلب والحالة", "REQ", "requirement", "test case", "متطلب")],
      chapter="CTFL 5.5"),
    q("CT-1601", "ctfl", "Risks of test automation", 16, "mcq", "Beginner",
      "Which is a RISK of test automation?",
      "أنهي واحد يعتبر risk من مخاطر الـtest automation؟",
      "B — unrealistic expectations about benefits (and underestimating maintenance effort) is a classic automation risk. A, C and D are benefits.",
      "الإجابة B. من المخاطر: توقعات مبالغ فيها، والاستهانة بمجهود الصيانة، والاعتماد الزيادة على الأداة. أما الاختيارات A وC وD فدي فوايد.",
      options=opts("Faster regression runs that can be repeated on every build", "Unrealistic expectations and underestimated maintenance",
                   "More consistent execution of the same steps and checks", "Objective measures, such as coverage, that are hard for humans to derive"), correct="B", chapter="CTFL 6.2"),
    q("CT-1602", "ctfl", "Test pyramid", 16, "written", "Intermediate",
      "Explain the test pyramid and what it implies for ShopLab automation.",
      "اشرح الـtest pyramid، ويعني إيه بالنسبة لأتمتة ShopLab.",
      "The test pyramid shows that lower layers (small, fast, isolated tests such as unit/component tests) should be more numerous than higher layers (slower, broader tests such as end-to-end UI tests). Lower-level tests give fast feedback and are cheaper to maintain. For ShopLab: many unit/component checks of pricing and validation logic, a solid layer of API tests (cart, coupon, checkout), and a small set of critical UI end-to-end journeys.",
      "الـtest pyramid بيقول إن الطبقات اللي تحت (اختبارات صغيرة وسريعة ومعزولة زي unit/component) لازم تبقى أكتر بكتير من اللي فوق (اختبارات أبطأ وأوسع زي UI end-to-end). الطبقات اللي تحت بتديك feedback أسرع وصيانتها أرخص.\n\nفي ShopLab: كتير unit checks للحسابات والـvalidation، وطبقة API قوية (cart وcoupon وcheckout)، وعدد قليل من رحلات الـUI الحرجة.",
      key=[kp("More low-level (unit) tests than high-level", "اختبارات تحت أكتر من فوق", "unit", "lower", "more", "أكتر"),
           kp("Lower = faster, cheaper", "أسرع وأرخص", "fast", "cheap", "أسرع", "أرخص"),
           kp("Few end-to-end UI tests", "قليل من UI end-to-end", "ui", "end-to-end", "e2e", "قليل"),
           kp("API layer in the middle", "طبقة API في النص", "api")],
      chapter="CTFL 5.1"),
    # ------------------------------------------------------------------ Manual / design
    q("MN-101", "manual", "Requirement ambiguities", 1, "practical", "Beginner",
      "Read REQ-A01–A03 in lab/REQUIREMENTS.md. Write three questions you would ask the Product Owner about unclear or missing login rules (do not assume answers).",
      "اقرأ REQ-A01 لـA03 في lab/REQUIREMENTS.md. اكتب 3 أسئلة تسألها للـProduct Owner عن قواعد login غامضة أو ناقصة (متفترضش الإجابة).",
      "Possible questions: (1) What exact error text should appear for empty fields vs malformed email vs invalid credentials? (2) Is there a lockout or rate limit after repeated failures? (3) What is the maximum length for email/password and which email formats count as malformed? (4) Should whitespace-only input count as empty after trimming? Each question names the requirement and why the answer affects expected results.",
      "أمثلة أسئلة:\n(1) إيه نص رسالة الخطأ بالظبط في كل حالة: حقل فاضي، إيميل شكله غلط، بيانات غلط؟\n(2) فيه قفل أو حد لعدد المحاولات الفاشلة؟\n(3) إيه أقصى طول للإيميل والباسورد؟ وإيه اللي يعتبر إيميل شكله غلط؟\n(4) لو الحقل فيه مسافات بس، بعد الـtrim يعتبر فاضي؟\n\nالمهم إن كل سؤال يذكر رقم المتطلب، ويوضح ليه إجابته بتأثر على الـexpected result.",
      key=[kp("Error message wording/behaviour", "نص رسالة الخطأ", "error", "message", "رسالة"),
           kp("Malformed email definition", "تعريف الإيميل الغلط", "malformed", "format", "شكل"),
           kp("Lockout / attempts", "قفل الحساب أو عدد المحاولات", "lockout", "attempt", "قفل", "محاولات"),
           kp("Whitespace / trimming edge cases", "المسافات والـtrim", "trim", "whitespace", "space", "مسافة"),
           kp("References REQ IDs", "يذكر رقم المتطلب", "REQ-A")],
      source=SRC_GEN, chapter="ShopLab"),
    q("MN-201", "manual", "Severity vs priority", 2, "written", "Beginner",
      "What is the difference between severity and priority? Give one ShopLab example of high severity / low priority and one of low severity / high priority.",
      "إيه الفرق بين الـseverity والـpriority؟ اديني مثال من ShopLab لـseverity عالية/priority واطية، ومثال لـseverity واطية/priority عالية.",
      "Severity is the degree of impact a defect has on the system (technical/business impact). Priority is how urgently it should be fixed, decided by business needs. High severity / low priority: checkout crashes only for a quantity combination that is impossible through the UI and rarely reachable via API. Low severity / high priority: the shop name is misspelled on the home page right before a demo. Priority is usually set by the PO/business; testers propose severity with reasons.",
      "الـseverity هي قد إيه العيب مأثر على النظام أو البيزنس. الـpriority هي قد إيه لازم يتصلح بسرعة، وده بيحدده البيزنس.\n\nمثال severity عالية وpriority واطية: الـcheckout بيقع في توليفة كميات مستحيل توصلها من الـUI ونادرة جدًا من الـAPI.\n\nمثال severity واطية وpriority عالية: اسم المتجر مكتوب غلط في الصفحة الرئيسية قبل demo مهم.\n\nعادة الـPO هو اللي بيحدد الـpriority، والـtester بيقترح الـseverity ومعاها السبب.",
      key=[kp("Severity = impact", "الشدة = الأثر", "impact", "أثر"),
           kp("Priority = urgency of fix", "الأولوية = الاستعجال", "urgen", "fix", "order", "استعجال", "بسرعة"),
           kp("High sev / low prio example", "مثال شدة عالية وأولوية واطية", "rare", "نادر", "crash"),
           kp("Low sev / high prio example", "مثال شدة واطية وأولوية عالية", "typo", "logo", "name", "spelling", "غلط إملائي", "اسم"),
           kp("Who decides (PO/business vs tester)", "مين بيحدد", "PO", "business", "product owner", "البيزنس")],
      source=SRC_GEN, chapter="Bug reporting"),
    q("MN-202", "manual", "Test scenario vs test case", 2, "written", "Beginner",
      "What is the difference between a test scenario and a test case? Write one scenario and one test case for ShopLab logout.",
      "إيه الفرق بين الـtest scenario والـtest case؟ اكتب scenario وtest case للـlogout في ShopLab.",
      "A test scenario is a high-level description of what to test (a user flow or condition), e.g., \"Verify logout ends the session\". A test case is a detailed, executable specification with ID, preconditions, data, steps and expected results, e.g., TC-010 (REQ-A04): Precondition logged in as the demo user with one item in the cart; Steps: click Logout, then call GET /api/cart; Expected: logout succeeds, cart request returns 401, GET /api/session shows authenticated=false.",
      "الـtest scenario وصف عالي المستوى لحاجة هنختبرها، زي: \"تأكد إن الـlogout بينهي الجلسة\".\n\nالـtest case تفصيلي وقابل للتنفيذ: ليه ID، وشروط مسبقة، وبيانات، وخطوات، ونتيجة متوقعة. مثال TC-010 على REQ-A04: الشرط إنك داخل بالحساب التجريبي وفي السلة منتج. الخطوات: تدوس Logout وبعدين تطلب GET /api/cart. المتوقع: الـlogout ينجح، وطلب السلة يرجع 401، والـsession تقول authenticated=false.",
      key=[kp("Scenario = high-level what", "الـscenario عام", "high-level", "what", "عام"),
           kp("Case = detailed with steps/expected", "الـcase تفصيلي", "step", "expected", "precondition", "خطوات"),
           kp("Logout expected: session invalid / 401", "المتوقع 401 بعد الخروج", "401", "session", "جلسة")],
      source=SRC_GEN, chapter="Test design"),
    q("MN-301", "manual", "Positive vs negative testing", 3, "written", "Beginner",
      "Explain positive and negative testing with two examples from REQ-C01.",
      "اشرح الـpositive والـnegative testing بمثالين من REQ-C01.",
      "Positive testing checks that the system behaves correctly with valid input and expected use (add quantity 2 of an active, in-stock product → line added). Negative testing checks graceful handling of invalid input or unexpected use (quantity 0, 6, 2.5 or above stock → error and cart unchanged, per REQ-C01 'invalid attempts do not change cart').",
      "الـpositive بيتأكد إن النظام شغال صح لما ندخّل بيانات صحيحة ونستخدمه الاستخدام المتوقع. مثال: نضيف كمية 2 من منتج active ومتوفر، فالسطر يتضاف للسلة.\n\nالـnegative بيتأكد إن النظام بيتعامل صح مع البيانات الغلط. مثال: نجرب كمية 0 أو 6 أو 2.5 أو أكتر من المخزون. المتوقع رسالة خطأ والسلة متتغيرش، زي ما REQ-C01 بيقول.",
      key=[kp("Positive = valid input works", "بيانات صحيحة", "valid", "صحيح"),
           kp("Negative = invalid input handled", "بيانات غلط", "invalid", "غلط"),
           kp("Cart unchanged on invalid", "السلة متتغيرش", "unchanged", "متتغيرش", "not change")],
      source=SRC_GEN, chapter="Test design"),
    q("MN-1601", "manual", "Smoke vs sanity vs regression", 16, "written", "Intermediate",
      "How do smoke, sanity and regression testing differ in industry usage? Note which terms are not defined the same way in CTFL.",
      "إيه الفرق بين الـsmoke والـsanity والـregression في الاستخدام العملي؟ ووضّح أنهي مصطلحات مش متعرّفة بنفس الطريقة في CTFL.",
      "Industry usage: smoke testing is a quick, broad check that a new build's critical functions work enough to continue testing (e.g., app starts, login, product list). Sanity testing is a narrow, focused check of a specific fix or area after a small change. Regression testing re-runs relevant tests to detect unintended side effects of changes. CTFL v4.0 defines regression and confirmation testing; 'sanity' is industry jargon used inconsistently between companies, so clarify the team's definition.",
      "في الشغل الفعلي:\n- الـsmoke: فحص سريع وواسع إن الـbuild الجديد شغال كفاية نكمل عليه: التطبيق بيفتح، الـlogin شغال، المنتجات بتظهر.\n- الـsanity: فحص ضيق ومركّز على إصلاح أو جزء معين بعد تغيير صغير.\n- الـregression: نعيد اختبارات مناسبة عشان نكتشف آثار جانبية للتغيير.\n\nالـCTFL بيعرّف الـregression والـconfirmation testing. أما \"sanity\" فمصطلح بتاع الشغل ومعناه بيختلف من شركة للتانية، فاسأل فريقك بيقصدوا بيه إيه.",
      key=[kp("Smoke = broad shallow build check", "smoke فحص واسع سريع", "build", "critical", "broad", "سريع"),
           kp("Sanity = narrow focused check", "sanity ضيق ومركّز", "narrow", "specific", "focused", "مركّز"),
           kp("Regression = side effects of change", "regression آثار التغيير", "side effect", "change", "آثار"),
           kp("Terminology caveat vs CTFL", "تنبيه على المصطلحات", "ctfl", "jargon", "inconsistent", "مصطلح")],
      source=SRC_GEN, chapter="Test management"),
    # ------------------------------------------------------------------ API
    q("API-101", "api", "HTTP methods", 1, "written", "Beginner",
      "What is the difference between GET and POST? Map GET /api/products and POST /api/login from the ShopLab contract to their purpose.",
      "إيه الفرق بين GET وPOST؟ اربط GET /api/products وPOST /api/login من عقد ShopLab بالغرض منهم.",
      "GET retrieves a representation of a resource and should not change server state (safe, idempotent); parameters usually go in the query string (q, sort). POST submits data in the request body to be processed and may change state; it is not idempotent in general. GET /api/products reads the product list (200 with products). POST /api/login sends {email,password} as JSON; on success it returns 200 and sets the sid session cookie; 400 for invalid fields and 401 for invalid credentials.",
      "الـGET بيجيب بيانات ومفروض ميغيرش حاجة على السيرفر (safe وidempotent)، والـparameters عادة بتبقى في الـquery string زي q وsort.\n\nالـPOST بيبعت بيانات في الـbody عشان تتعالج، وممكن يغير الحالة.\n\nفي ShopLab: GET /api/products بيقرا المنتجات ويرجع 200. أما POST /api/login فبيبعت email وpassword كـJSON؛ لو نجح يرجع 200 ويعمل cookie اسمها sid، ويرجع 400 لو الحقول غلط و401 لو البيانات غلط.",
      key=[kp("GET retrieves, no state change", "GET بيجيب من غير تغيير", "retriev", "read", "يجيب", "no change", "safe"),
           kp("POST sends body, may change state", "POST بيبعت body", "body", "submit", "create", "change"),
           kp("Idempotency/safety", "idempotent", "idempotent"),
           kp("Contract details: 200/400/401, sid cookie", "تفاصيل العقد", "200", "401", "cookie", "sid")],
      source=SRC_GEN, chapter="ShopLab API"),
    q("API-201", "api", "400 vs 401 vs 403", 2, "mcq", "Beginner",
      "A logged-out client calls GET /api/cart in ShopLab. According to the API contract, which status is expected?",
      "client مش عامل login بيطلب GET /api/cart في ShopLab. حسب عقد الـAPI، إيه الـstatus المتوقع؟",
      "B — 401. The contract says protected endpoints without a valid session return 401 (not authenticated). 403 means authenticated but not allowed; 400 is a malformed/invalid request.",
      "الإجابة B: 401. العقد بيقول إن أي endpoint محمي من غير session صالحة يرجع 401، ومعناها إنك مش متعرّف عليك أصلًا. الـ403 معناها إنك متعرّف عليك بس ممنوع، والـ400 معناها الطلب نفسه غلط.",
      options=opts("422 Unprocessable Content", "401 Unauthorized", "403 Forbidden", "404 Not Found"), correct="B", source=SRC_GEN, chapter="ShopLab API"),
    q("API-301", "api", "Assertions beyond status code", 3, "written", "Intermediate",
      "After POST /api/cart {id:1, quantity:2}, what would you assert besides the status code? List at least four checks.",
      "بعد POST /api/cart {id:1, quantity:2}، هتعمل assert على إيه غير الـstatus code؟ اذكر 4 حاجات على الأقل.",
      "Assert: status 200; Content-Type is JSON; the item with id 1 exists with quantity 2 (or previous quantity + 2, per REQ-C02); line_total = price × quantity (REQ-C03); subtotal equals the sum of line totals; discount/total consistent with any coupon; and a follow-up GET /api/cart returns the same state. For negative inputs also assert that the cart is unchanged.",
      "اعمل assert على:\n- الـstatus 200.\n- الـContent-Type JSON.\n- المنتج رقم 1 موجود بكمية 2، أو الكمية القديمة + 2 حسب REQ-C02.\n- الـline_total = السعر × الكمية (REQ-C03).\n- الـsubtotal = مجموع السطور.\n- الخصم والإجمالي متسقين مع الكوبون.\n- لو عملت GET /api/cart تاني يرجع نفس الحالة.\n\nفي الـnegative: اتأكد كمان إن السلة متغيرتش.",
      key=[kp("Body values (quantity/item)", "القيم في الـbody", "quantity", "item", "الكمية"),
           kp("line_total = price × quantity", "حساب السطر", "line_total", "price", "×", "x quantity"),
           kp("Subtotal/total consistency", "اتساق الإجمالي", "subtotal", "total", "الإجمالي"),
           kp("State verified with follow-up GET", "التأكد من الحالة بـGET", "get /api/cart", "follow", "state", "الحالة"),
           kp("Headers/content type", "الـheaders", "content-type", "header", "json")],
      source=SRC_GEN, chapter="ShopLab API"),
    q("API-401", "api", "PUT vs PATCH and idempotency", 4, "written", "Intermediate",
      "What is the difference between PUT and PATCH, and what does idempotent mean? Is POST /api/checkout idempotent?",
      "إيه الفرق بين PUT وPATCH؟ ومعنى idempotent إيه؟ وهل POST /api/checkout يعتبر idempotent؟",
      "PUT creates or replaces the target resource with the representation sent; PATCH applies a partial modification. An operation is idempotent if repeating the same request has the same effect on server state as making it once: RFC 9110 defines PUT, DELETE and the safe methods (GET, HEAD, OPTIONS, TRACE) as idempotent. PATCH is not idempotent by definition (RFC 5789), although a particular PATCH request can be designed to be. POST /api/checkout is not idempotent: a successful checkout creates an order and empties the cart; per REQ-O03 an immediate second checkout must fail and must not create another order.",
      "الـPUT بيستبدل الـresource كله باللي بعته. الـPATCH بيعدّل جزء منه بس.\n\nالـidempotent معناها إنك لو كررت نفس الطلب أكتر من مرة، أثره على السيرفر يبقى زي ما عملته مرة واحدة. حسب RFC 9110، الـPUT والـDELETE والـsafe methods (GET وHEAD وOPTIONS وTRACE) idempotent.\n\nالـPATCH مش idempotent بالتعريف (RFC 5789)، بس ممكن تصمم طلب PATCH معين يبقى idempotent.\n\nالـPOST /api/checkout مش idempotent: أول مرة بيعمل order ويفضّي السلة. وحسب REQ-O03، لو عملت checkout تاني على طول لازم يفشل وميعملش order جديد.",
      key=[kp("PUT replaces whole resource", "PUT يستبدل الكل", "replace", "whole", "يستبدل"),
           kp("PATCH partial update", "PATCH تعديل جزئي", "partial", "جزئي"),
           kp("Idempotent definition", "تعريف idempotent", "same effect", "repeat", "نفس الأثر", "تكرار"),
           kp("Checkout not idempotent; REQ-O03", "الـcheckout مش idempotent", "not idempotent", "O03", "second", "مش idempotent")],
      source=SRC_GEN, chapter="ShopLab API"),
    q("API-901", "api", "Malformed JSON", 9, "scenario", "Intermediate",
      "You send POST /api/login with the body {\"email\": \"tester@example.test\", (missing closing brace). What should the response be according to the contract, and what else would you verify?",
      "بعت POST /api/login بـbody فيه JSON ناقص قوس النهاية. حسب العقد الرد المفروض يبقى إيه؟ وهتتأكد من إيه كمان؟",
      "The contract states malformed JSON → 400 with an error string in the JSON body. Also verify that no session cookie (sid) is set, GET /api/session still returns authenticated=false, the server keeps working for the next valid request, and the error message does not leak internals (stack traces).",
      "العقد بيقول إن الـJSON المكسور يرجع 400، ومعاه error string في الـbody.\n\nكمان اتأكد من:\n- مفيش sid cookie اتعملت.\n- GET /api/session لسه بيقول authenticated=false.\n- السيرفر شغال عادي مع الطلب الصح اللي بعده.\n- رسالة الخطأ مش بتكشف تفاصيل داخلية زي الـstack trace.",
      key=[kp("400 with error body", "400 ومعاها error", "400", "error"),
           kp("No session created", "مفيش session", "cookie", "session", "sid", "جلسة"),
           kp("Server still works", "السيرفر شغال", "next request", "still", "شغال"),
           kp("No internal details leaked", "مفيش تفاصيل داخلية", "stack", "leak", "internal", "تفاصيل")],
      source=SRC_GEN, chapter="ShopLab API"),
    # ------------------------------------------------------------------ SQL
    q("SQL-101", "sql", "SELECT with WHERE", 1, "sql", "Beginner",
      "Using the practice dataset (lab/sql_practice.sql), list id, name and price of active products priced under 100, ordered by id.",
      "باستخدام قاعدة التدريب (lab/sql_practice.sql)، اعرض id وname وprice للمنتجات الـactive اللي سعرها أقل من 100، مرتبين بالـid.",
      "SELECT id, name, price FROM products WHERE active = 1 AND price < 100 ORDER BY id;\nResult: (1, Notebook, 45), (3, Pen, 15), (4, Cable, 90). Note Cable is active with stock 0 — 'active' and 'in stock' are different conditions.",
      "الشرطين لازم يتحققوا مع بعض، عشان كده AND. خد بالك إن الـCable متاح active بس المخزون بتاعه 0، يعني active غير in stock.",
      expected=[["id", "name", "price"], [1, "Notebook", 45], [3, "Pen", 15], [4, "Cable", 90]],
      solution="SELECT id, name, price FROM products WHERE active = 1 AND price < 100 ORDER BY id;",
      source=SRC_SQL, chapter="SQL basics"),
    q("SQL-102", "sql", "Filter by foreign key", 1, "sql", "Beginner",
      "List the id and status of all orders for customer 1, ordered by id.",
      "اعرض id وstatus لكل طلبات العميل رقم 1، مرتبين بالـid.",
      "SELECT id, status FROM orders WHERE customer_id = 1 ORDER BY id;\nResult: (101, Paid), (103, Pending).",
      "الفلترة هنا على الـcustomer_id، وده foreign key بيشاور على جدول customers.",
      expected=[["id", "status"], [101, "Paid"], [103, "Pending"]],
      solution="SELECT id, status FROM orders WHERE customer_id = 1 ORDER BY id;", source=SRC_SQL, chapter="SQL basics"),
    q("SQL-201", "sql", "DISTINCT", 2, "sql", "Beginner",
      "List each distinct order status once, alphabetically.",
      "اعرض كل حالة طلب مرة واحدة بس، مرتبة أبجديًا.",
      "SELECT DISTINCT status FROM orders ORDER BY status;\nResult: Cancelled, Paid, Pending.",
      "الـDISTINCT بيشيل التكرار من النتيجة.",
      expected=[["status"], ["Cancelled"], ["Paid"], ["Pending"]],
      solution="SELECT DISTINCT status FROM orders ORDER BY status;", source=SRC_SQL, chapter="SQL basics"),
    q("SQL-301", "sql", "COUNT(*) vs COUNT(column), WHERE vs HAVING", 3, "written", "Intermediate",
      "Explain the difference between COUNT(*) and COUNT(column), and between WHERE and HAVING.",
      "اشرح الفرق بين COUNT(*) وCOUNT(column)، والفرق بين WHERE وHAVING.",
      "COUNT(*) counts rows; COUNT(column) counts rows where that column is NOT NULL. WHERE filters individual rows before grouping and cannot use aggregate functions; HAVING filters groups after GROUP BY and can use aggregates (e.g., HAVING COUNT(*) > 1).",
      "الـCOUNT(*) بيعد كل الصفوف. أما الـCOUNT(column) فبيعد الصفوف اللي العمود فيها مش NULL بس.\n\nالـWHERE بيفلتر الصفوف قبل الـgrouping، ومينفعش تستخدم فيه aggregate. الـHAVING بيفلتر المجموعات بعد الـGROUP BY، وينفع تستخدم فيه aggregate زي COUNT(*) > 1.",
      key=[kp("COUNT(*) counts all rows", "COUNT(*) كل الصفوف", "all rows", "كل الصفوف", "rows"),
           kp("COUNT(col) ignores NULL", "COUNT(col) بيتجاهل NULL", "null"),
           kp("WHERE before grouping, rows", "WHERE قبل التجميع", "before", "قبل", "row"),
           kp("HAVING after GROUP BY, aggregates", "HAVING بعد التجميع", "after", "group by", "aggregate", "بعد")],
      source=SRC_GEN, chapter="SQL aggregation"),
    q("SQL-701", "sql", "SUM with GROUP BY", 7, "sql", "Intermediate",
      "Calculate the total value of each order (sum of quantity × unit_price) from order_items, ordered by order_id.",
      "احسب إجمالي قيمة كل طلب (مجموع quantity × unit_price) من order_items، مرتب بالـorder_id.",
      "SELECT order_id, SUM(quantity * unit_price) AS total FROM order_items GROUP BY order_id ORDER BY order_id;\nResult: (101, 105), (102, 250), (103, 45).",
      "الـGROUP BY بيجمع السطور على مستوى كل طلب، والـSUM بيجمع quantity × unit_price جوه كل طلب.",
      expected=[["order_id", "total"], [101, 105], [102, 250], [103, 45]],
      solution="SELECT order_id, SUM(quantity * unit_price) AS total FROM order_items GROUP BY order_id ORDER BY order_id;",
      source=SRC_SQL, chapter="SQL aggregation"),
    q("SQL-801", "sql", "LEFT JOIN to find missing rows", 8, "sql", "Intermediate",
      "Find the names of customers who have no orders.",
      "هات أسماء العملاء اللي ملهمش أي طلبات.",
      "SELECT c.name FROM customers c LEFT JOIN orders o ON o.customer_id = c.id WHERE o.id IS NULL;\nResult: Mona.",
      "الـLEFT JOIN بيحتفظ بكل العملاء حتى لو ملهمش طلبات. في الحالة دي أعمدة الـorders بتطلع NULL، وإحنا بنفلتر عليها بـIS NULL.",
      expected=[["name"], ["Mona"]],
      solution="SELECT c.name FROM customers c LEFT JOIN orders o ON o.customer_id = c.id WHERE o.id IS NULL;", source=SRC_SQL, chapter="SQL joins"),
    q("SQL-802", "sql", "INNER vs LEFT JOIN", 8, "written", "Beginner",
      "Explain INNER JOIN vs LEFT JOIN using customers and orders. How many rows does each return when counting orders per customer in the practice dataset?",
      "اشرح INNER JOIN وLEFT JOIN بجدولي customers وorders. كل واحد بيرجع كام صف لو بنعد طلبات كل عميل في قاعدة التدريب؟",
      "INNER JOIN returns only matching pairs (customers that have orders). LEFT JOIN returns all rows from the left table plus matches, with NULLs where there is no match. Counting orders per customer: INNER JOIN with GROUP BY gives 2 rows (Nour 2, Ali 1); LEFT JOIN with COUNT(o.id) gives 3 rows (Nour 2, Ali 1, Mona 0).",
      "الـINNER JOIN بيرجع الصفوف اللي ليها تطابق بس، يعني العملاء اللي عندهم طلبات.\n\nالـLEFT JOIN بيرجع كل صفوف الجدول الشمال حتى لو ملهاش تطابق، ويحط NULL مكان البيانات الناقصة.\n\nفي عد الطلبات: الـINNER بيرجع صفين (نور 2، علي 1). الـLEFT مع COUNT(o.id) بيرجع 3 صفوف (نور 2، علي 1، منى 0).",
      key=[kp("INNER = only matches", "INNER المتطابق بس", "only match", "matching", "متطابق"),
           kp("LEFT = all left rows + NULLs", "LEFT كل الشمال وNULL", "all", "null", "كل"),
           kp("Counts: 2 vs 3 rows, Mona 0", "2 مقابل 3 ومنى 0", "mona", "منى", "3", "0")],
      source=SRC_SQL, chapter="SQL joins"),
    q("SQL-901", "sql", "HAVING", 9, "sql", "Intermediate",
      "List customer_id and number of orders for customers with more than one order.",
      "اعرض customer_id وعدد الطلبات للعملاء اللي عندهم أكتر من طلب.",
      "SELECT customer_id, COUNT(*) AS orders FROM orders GROUP BY customer_id HAVING COUNT(*) > 1;\nResult: (1, 2).",
      "الفلتر هنا على نتيجة aggregate، عشان كده HAVING مش WHERE.",
      expected=[["customer_id", "orders"], [1, 2]],
      solution="SELECT customer_id, COUNT(*) AS orders FROM orders GROUP BY customer_id HAVING COUNT(*) > 1;", source=SRC_SQL, chapter="SQL aggregation"),
    q("SQL-1401", "sql", "NULL comparison", 14, "mcq", "Intermediate",
      "Which condition correctly finds customers whose email is missing?",
      "أنهي شرط صح عشان تلاقي العملاء اللي الإيميل بتاعهم مش موجود؟",
      "C — NULL is not equal to anything (not even NULL), so `= NULL` is never true; use IS NULL.",
      "الإجابة C. الـNULL مش بيساوي أي حاجة، ولا حتى NULL نفسها. عشان كده `= NULL` عمرها ما هتطلع true، والصح نستخدم IS NULL.",
      options=opts("WHERE email = NULL", "WHERE email = ''", "WHERE email IS NULL", "WHERE email == NULL"), correct="C", source=SRC_GEN, chapter="SQL NULL"),
    q("SQL-2101", "sql", "Primary key vs foreign key", 21, "written", "Beginner",
      "What is the difference between a primary key and a foreign key? Use orders and order_items from the practice dataset.",
      "إيه الفرق بين الـprimary key والـforeign key؟ استخدم orders وorder_items من قاعدة التدريب.",
      "A primary key uniquely identifies each row and cannot be NULL (orders.id; order_items uses the composite key order_id + product_id). A foreign key references a key in another table to enforce referential integrity (order_items.order_id → orders.id, order_items.product_id → products.id). Testing idea: inserting an order item for a non-existent order should be rejected when foreign keys are enforced.",
      "الـprimary key بيميّز كل صف ومينفعش يبقى NULL. مثال: orders.id. وorder_items بتستخدم مفتاح مركّب من order_id وproduct_id.\n\nالـforeign key بيشاور على مفتاح في جدول تاني، عشان يضمن الـreferential integrity. مثال: order_items.order_id بيشاور على orders.id.\n\nفكرة اختبار: لو ضفت order item لطلب مش موجود، المفروض يترفض طول ما الـforeign keys مفعّلة.",
      key=[kp("PK unique, not null", "PK فريد ومش NULL", "unique", "فريد", "not null"),
           kp("FK references another table", "FK يشاور على جدول تاني", "reference", "يشاور", "another table"),
           kp("Referential integrity", "سلامة العلاقات", "integrity"),
           kp("Composite key example", "مفتاح مركّب", "composite", "order_id", "مركب")],
      source=SRC_GEN, chapter="Database design"),
    q("SQL-2102", "sql", "DELETE vs TRUNCATE vs DROP", 22, "written", "Intermediate",
      "Explain DELETE, TRUNCATE and DROP in SQL Server, and why a tester should only run them in a disposable database.",
      "اشرح DELETE وTRUNCATE وDROP في SQL Server، وليه المختبر ميشغّلهمش غير على قاعدة بيانات تجريبية ينفع تتمسح.",
      "DELETE removes rows (optionally filtered with WHERE), is fully logged and fires triggers. TRUNCATE removes all rows quickly with minimal logging, resets identity values and cannot have a WHERE clause. DROP removes the table (structure and data) entirely. All are destructive; in testing use a disposable database, a transaction with ROLLBACK, or backups, never shared or production data.",
      "الـDELETE بيمسح صفوف، وينفع تفلترها بـWHERE، وكل حاجة بتتسجل في الـlog.\n\nالـTRUNCATE بيمسح كل الصفوف بسرعة، والتسجيل فيه أقل، وبيرجّع الـidentity للبداية، ومينفعش معاه WHERE.\n\nالـDROP بيشيل الجدول كله: الشكل والبيانات.\n\nالتلاتة بيمسحوا بيانات. في الاختبار شغّلهم على قاعدة تجريبية، أو جوه transaction ومعاها ROLLBACK، ومتلمسش بيانات مشتركة أو production أبدًا.",
      key=[kp("DELETE rows with optional WHERE", "DELETE صفوف مع WHERE", "where", "rows"),
           kp("TRUNCATE all rows, resets identity", "TRUNCATE الكل وبيرجّع الـidentity", "all rows", "identity", "الكل"),
           kp("DROP removes table", "DROP بيشيل الجدول", "structure", "table", "الجدول"),
           kp("Safety: disposable DB / rollback", "الأمان: قاعدة تجريبية أو rollback", "rollback", "disposable", "transaction", "تجريبية")],
      source=SRC_GEN, chapter="SQL Server"),
    # ------------------------------------------------------------------ Java & OOP
    q("JV-101", "java", "Class vs object", 1, "written", "Beginner",
      "What is the difference between a class and an object in Java? Model a ShopLab Product with two fields and two methods.",
      "إيه الفرق بين الـclass والـobject في Java؟ اعمل موديل لـProduct في ShopLab فيه field اتنين وmethod اتنين.",
      "A class is a blueprint that defines state (fields) and behaviour (methods). An object is a specific instance created from the class at runtime with its own field values.\n```java\nclass Product {\n    String name;\n    double price;\n    boolean isAffordable(double budget) { return price <= budget; }\n    String label() { return name + \" - \" + price + \" EGP\"; }\n}\nProduct pen = new Product(); // object\n```",
      "الـclass هو التصميم أو القالب: بيحدد الحالة (fields) والسلوك (methods). الـobject نسخة فعلية اتعملت من الـclass وقت التشغيل، وليها قيمها الخاصة.\n\nمثال: Product هو الـclass، وpen وnotebook objects، كل واحد ليه اسم وسعر مختلف.",
      key=[kp("Class = blueprint", "الـclass قالب", "blueprint", "template", "قالب", "تصميم"),
           kp("Object = instance", "الـobject نسخة", "instance", "نسخة"),
           kp("Fields = state, methods = behaviour", "fields وmethods", "field", "method"),
           kp("Uses new to create object", "استخدام new", "new ")],
      source=SRC_GEN, chapter="Java OOP"),
    q("JV-201", "java", "Constructors and instance state", 2, "written", "Beginner",
      "What does a constructor do? Add a constructor to Product that requires name and price, and explain what 'instance state' means.",
      "الـconstructor بيعمل إيه؟ ضيف constructor لـProduct بيطلب name وprice، واشرح يعني إيه instance state.",
      "A constructor initialises a new object; it has the class name and no return type. Requiring parameters guarantees every Product starts in a valid state.\n```java\nclass Product {\n    private final String name;\n    private double price;\n    Product(String name, double price) {\n        this.name = name;\n        this.price = price;\n    }\n}\n```\nInstance state is the set of field values held by one particular object; two Product objects have independent state.",
      "الـconstructor بيجهّز الـobject الجديد. اسمه نفس اسم الـclass، وملوش return type. لما يطلب parameters، بنضمن إن أي Product يبدأ بحالة صحيحة.\n\nالـinstance state هي قيم الـfields الخاصة بـobject معيّن. كل object ليه حالته المستقلة عن التاني.",
      key=[kp("Initialises object", "بيجهّز الـobject", "initiali", "يجهز", "create"),
           kp("Same name as class, no return type", "نفس اسم الـclass", "same name", "return type", "نفس الاسم"),
           kp("Uses this.field = param", "استخدام this", "this."),
           kp("Instance state = object's own field values", "حالة كل object", "own", "each object", "خاصة", "مستقل")],
      source=SRC_GEN, chapter="Java OOP"),
    q("JV-301", "java", "Encapsulation", 3, "code", "Beginner",
      "Write a CartItem class that prevents invalid quantities (REQ-C01: integer 1–5). Explain how encapsulation helps testing.",
      "اكتب class اسمه CartItem يمنع الكميات الغلط (REQ-C01: رقم صحيح من 1 لـ5). واشرح الـencapsulation بتساعد في الاختبار إزاي.",
      "```java\nclass CartItem {\n    private final int productId;\n    private int quantity;\n    CartItem(int productId, int quantity) {\n        this.productId = productId;\n        setQuantity(quantity);\n    }\n    void setQuantity(int quantity) {\n        if (quantity < 1 || quantity > 5) {\n            throw new IllegalArgumentException(\"Quantity must be 1-5\");\n        }\n        this.quantity = quantity;\n    }\n    int getQuantity() { return quantity; }\n}\n```\nEncapsulation hides fields (private) and exposes controlled methods, so validation lives in one place. Tests can target that single method with boundary values 0, 1, 5, 6 and trust that no other code can set an invalid quantity.",
      "الـencapsulation معناها إننا نخلي الـfields private، ومنسمحش بتعديلها غير من خلال methods بتتحكم فيها. كده الـvalidation بيبقى في مكان واحد.\n\nفي الاختبار: بتختبر setQuantity بقيم الحدود 0 و1 و5 و6، وبتبقى مطمّن إن مفيش أي كود تاني يقدر يحط كمية غلط.",
      key=[kp("private fields", "fields private", "private"),
           kp("Validation 1–5 in setter/constructor", "تحقق 1–5", "< 1", "> 5", "1", "5"),
           kp("Throws/rejects invalid", "رفض القيمة الغلط", "throw", "exception", "reject", "يرفض"),
           kp("Testing benefit: single place, boundaries", "فايدة للاختبار", "boundary", "one place", "مكان واحد", "حدود")],
      source=SRC_GEN, chapter="Java OOP"),
    q("JV-401", "java", "Inheritance vs composition", 4, "written", "Intermediate",
      "Compare inheritance and composition using Cart and CartItem. Which fits better and why?",
      "قارن بين الـinheritance والـcomposition باستخدام Cart وCartItem. أنهي واحد أنسب وليه؟",
      "Inheritance models an 'is-a' relationship (a subclass extends a superclass and inherits its members). Composition models a 'has-a' relationship (an object contains other objects). A Cart has CartItems; it is not a kind of CartItem, so composition fits: class Cart { private final List<CartItem> items = new ArrayList<>(); }. Composition keeps classes loosely coupled and easier to test and change; inheritance is appropriate for genuine specialisations (e.g., DigitalProduct extends Product).",
      "الـinheritance بيعبّر عن علاقة \"is-a\": الـsubclass نوع من الـsuperclass.\n\nالـcomposition بيعبّر عن علاقة \"has-a\": object جواه objects تانية.\n\nالـCart عنده CartItems، لكنه مش نوع من CartItem، فالـcomposition هو الأنسب: Cart فيه List<CartItem>. الـcomposition بيقلل الترابط بين الـclasses، وبيسهّل الاختبار والتعديل.\n\nالـinheritance ينفع لما يكون فيه تخصيص حقيقي، زي DigitalProduct extends Product.",
      key=[kp("Inheritance = is-a", "الوراثة is-a", "is-a", "is a", "extends"),
           kp("Composition = has-a", "التكوين has-a", "has-a", "has a", "contains"),
           kp("Cart has CartItems → composition", "Cart فيه CartItems", "list", "composition"),
           kp("Coupling/testability reason", "سبب: الترابط والاختبار", "coupl", "test", "flexib", "ترابط")],
      source=SRC_GEN, chapter="Java OOP"),
    q("JV-501", "java", "References and aliasing", 5, "code", "Intermediate",
      "What does this print, and why?\n```java\nclass Counter {\n    private int count;\n    void inc() { count++; }\n    int get() { return count; }\n}\nCounter a = new Counter();\nCounter b = a;\na.inc();\nb.inc();\nSystem.out.println(a.get());\n```",
      "الكود ده بيطبع إيه، وليه؟",
      "It prints 2. `b = a` copies the reference, not the object, so a and b point to the same Counter. Both inc() calls change the same instance. In tests this matters: sharing one object between tests leaks state; create fresh objects per test.",
      "بيطبع 2. السطر b = a بينسخ الـreference مش الـobject، فالاتنين بيشاوروا على نفس الـCounter، وكل inc() بتزوّد نفس العداد.\n\nفي الاختبار ده مهم: لو كذا test استخدموا نفس الـobject، الحالة بتنتقل بينهم. اعمل objects جديدة لكل test.",
      options=opts("0", "1", "2", "Compilation error"), correct="C", source=SRC_GEN, chapter="Java basics"),
    q("JV-601", "java", "Debugging an off-by-one error", 6, "debug", "Beginner",
      "This code should total the prices but crashes. Find the defect, the failure and the fix.\n```java\nint[] prices = {45, 250, 15};\nint total = 0;\nfor (int i = 0; i <= prices.length; i++) {\n    total += prices[i];\n}\n```",
      "الكود ده المفروض يجمع الأسعار لكنه بيقع. حدد العيب والفشل والإصلاح.",
      "Defect: the loop condition `i <= prices.length` runs one index too far. Failure: ArrayIndexOutOfBoundsException at i = 3. Fix: use `i < prices.length` (or an enhanced for loop `for (int p : prices) total += p;`). Expected total after the fix: 310. A boundary test with an empty array should return 0.",
      "العيب في الشرط i <= prices.length، لأنه بيلف لفة زيادة. الفشل إن البرنامج بيرمي ArrayIndexOutOfBoundsException عند i = 3. الإصلاح: i < prices.length، أو استخدم for-each.\n\nالنتيجة الصح بعد الإصلاح 310. واختبار حدود بـarray فاضية المفروض يرجع 0.",
      key=[kp("Condition <= is wrong (off-by-one)", "الشرط <= غلط", "<=", "off-by-one", "off by one"),
           kp("ArrayIndexOutOfBoundsException", "الاستثناء", "arrayindexoutofbounds", "out of bounds", "exception"),
           kp("Fix with < or for-each", "الإصلاح", "< prices.length", "for (int", "for-each", "enhanced"),
           kp("Expected total 310", "الإجمالي 310", "310")],
      source=SRC_GEN, chapter="Java debugging"),
    q("JV-801", "java", "Enums for state", 8, "written", "Intermediate",
      "Why use an enum for order status (PENDING, PAID, CANCELLED) instead of free text? How would you restrict transitions?",
      "ليه نستخدم enum لحالة الطلب (PENDING وPAID وCANCELLED) بدل نص حر؟ وإزاي نقيّد الانتقالات؟",
      "An enum restricts values to a fixed, type-checked set, so typos like \"Payed\" cannot compile, and switch statements can cover all cases. Transitions can be restricted with a method, e.g., boolean canMoveTo(Status next) inside the enum, allowing PENDING→PAID and PENDING→CANCELLED but rejecting PAID→PENDING. Tests then cover each valid transition and attempt invalid ones (state transition testing).",
      "الـenum بيحصر القيم في مجموعة ثابتة، والـcompiler بيتأكد منها. فغلطة زي \"Payed\" مش هتعدي من الـcompile، والـswitch يقدر يغطي كل الحالات.\n\nالانتقالات نقيّدها بـmethod زي canMoveTo جوه الـenum: نسمح بـPENDING→PAID وPENDING→CANCELLED، ونرفض PAID→PENDING.\n\nبعد كده نختبر كل انتقال مسموح، ونجرب الممنوع كمان. ده هو الـstate transition testing.",
      key=[kp("Fixed type-safe set", "مجموعة ثابتة type-safe", "fixed", "type", "compile", "ثابتة"),
           kp("Prevents invalid text/typos", "يمنع القيم الغلط", "typo", "invalid", "غلط"),
           kp("Transition method / rules", "method للانتقالات", "canmoveto", "transition", "انتقال"),
           kp("Link to state transition tests", "ربط بالـstate transition testing", "state transition", "test")],
      source=SRC_GEN, chapter="Java OOP"),
    q("JV-1401", "java", "Interface vs abstract class", 14, "written", "Intermediate",
      "What is the difference between an interface and an abstract class in Java? Give a QA example of using an interface (e.g., a PaymentGateway stub).",
      "إيه الفرق بين الـinterface والـabstract class في Java؟ اديني مثال QA لاستخدام interface، زي PaymentGateway stub.",
      "An interface defines a contract of methods a class must implement; a class can implement many interfaces; fields are constants (since Java 8 interfaces may have default/static methods). An abstract class can hold state (fields), constructors and partial implementation; a class can extend only one. QA example: interface PaymentGateway { boolean charge(double amount); } — production uses a real implementation, tests use a FakePaymentGateway that returns controlled results, so checkout logic is tested without real payments.",
      "الـinterface عقد بيحدد methods لازم الـclass ينفذها. الـclass ممكن ينفذ أكتر من interface، والـfields فيه constants بس. ومن Java 8 ممكن يكون فيه default أو static methods.\n\nالـabstract class ممكن يبقى فيه fields وconstructors وتنفيذ جزئي، لكن الـclass يورث من abstract class واحد بس.\n\nمثال QA: interface اسمه PaymentGateway. في الـproduction بنستخدم التنفيذ الحقيقي، وفي الاختبار بنستخدم FakePaymentGateway بيرجع نتايج إحنا متحكمين فيها. كده نختبر الـcheckout من غير دفع حقيقي.",
      key=[kp("Interface = contract", "الـinterface عقد", "contract", "عقد"),
           kp("Multiple interfaces vs single inheritance", "أكتر من interface مقابل وراثة واحدة", "multiple", "only one", "single", "أكتر من", "واحد بس"),
           kp("Abstract class can hold state/constructor", "الـabstract فيه state", "state", "field", "constructor"),
           kp("Stub/fake for testing", "stub للاختبار", "stub", "fake", "mock")],
      source=SRC_GEN, chapter="Java OOP"),
    q("JV-3601", "java", "== vs equals()", 36, "mcq", "Beginner",
      "String a = new String(\"SAVE10\"); String b = \"SAVE10\"; Which expression is guaranteed to be true?",
      "String a = new String(\"SAVE10\"); String b = \"SAVE10\"; أنهي expression مضمون يطلع true؟",
      "B — equals() compares content; == compares references. new String creates a distinct object, so a == b is false.",
      "الإجابة B. الـequals() بتقارن المحتوى، والـ== بتقارن الـreference. الـnew String بيعمل object جديد، فـa == b هتطلع false. في الـassertions قارن النصوص بـequals.",
      options=opts("a == b", "a.equals(b)", "a.equals(null)", "a == \"SAVE10\""), correct="B", source=SRC_GEN, chapter="Java basics"),
    q("JV-4101", "java", "Overloading vs overriding", 41, "written", "Intermediate",
      "Explain method overloading vs overriding, and which one is runtime polymorphism.",
      "اشرح الفرق بين الـmethod overloading والـoverriding، وأنهي واحد فيهم runtime polymorphism.",
      "Overloading: same method name in the same class with different parameter lists, resolved at compile time (e.g., addItem(int id) and addItem(int id, int qty)). Overriding: a subclass provides its own implementation of an inherited method with the same signature, resolved at runtime based on the actual object type (runtime polymorphism), e.g., DigitalProduct overrides shippingCost() to return 0. Use @Override to let the compiler check it.",
      "الـoverloading: نفس اسم الـmethod في نفس الـclass بـparameters مختلفة، والاختيار بينهم بيتحدد وقت الـcompile. مثال: addItem(int id) وaddItem(int id, int qty).\n\nالـoverriding: الـsubclass بيكتب تنفيذ خاص بيه لـmethod ورثها بنفس الـsignature، والاختيار بيتحدد وقت التشغيل حسب نوع الـobject الفعلي. ده هو الـruntime polymorphism. استخدم @Override عشان الـcompiler يتأكد.",
      key=[kp("Overloading = same name, different params", "نفس الاسم وparameters مختلفة", "different param", "parameter", "مختلفة"),
           kp("Compile time vs runtime", "compile time مقابل runtime", "compile", "runtime"),
           kp("Overriding = subclass, same signature", "subclass ونفس الـsignature", "subclass", "signature", "inherit"),
           kp("@Override", "@Override", "@override")],
      source=SRC_GEN, chapter="Java OOP"),
    q("JV-4601", "java", "Checked vs unchecked exceptions", 46, "written", "Intermediate",
      "What is the difference between checked and unchecked exceptions? Give one example of each relevant to test automation.",
      "إيه الفرق بين الـchecked والـunchecked exceptions؟ اديني مثال لكل واحد ليه علاقة بالـtest automation.",
      "Checked exceptions (subclasses of Exception but not RuntimeException) must be caught or declared with throws, e.g., IOException when reading a test-data file. Unchecked exceptions (RuntimeException and subclasses) need not be declared and usually indicate programming errors or invalid state, e.g., NullPointerException, IllegalArgumentException, or Selenium's NoSuchElementException.",
      "الـchecked exception لازم تعمله catch أو تعلن عنه بـthrows. مثال: IOException وإنت بتقرا ملف test data.\n\nالـunchecked (يعني RuntimeException وأولادها) مش لازم تعلن عنه، وغالبًا بيدل على غلطة برمجة أو حالة غلط. أمثلة: NullPointerException وIllegalArgumentException، وفي Selenium: NoSuchElementException.",
      key=[kp("Checked must be caught or declared", "checked لازم catch أو throws", "catch", "throws", "declare"),
           kp("Unchecked = RuntimeException", "unchecked = RuntimeException", "runtimeexception", "runtime"),
           kp("Checked example (IOException)", "مثال checked", "ioexception", "filenotfound"),
           kp("Unchecked example (NPE/NoSuchElement)", "مثال unchecked", "nullpointer", "nosuchelement", "illegalargument")],
      source=SRC_GEN, chapter="Java exceptions"),
    # ------------------------------------------------------------------ foundations / engineering / automation / genai / career
    q("FD-2101", "foundations", "Browser to server request journey", 21, "written", "Intermediate",
      "Describe what happens from typing http://127.0.0.1:8765 in the browser to seeing the ShopLab product list.",
      "اوصف اللي بيحصل من ساعة ما تكتب http://127.0.0.1:8765 في المتصفح لحد ما تشوف قايمة منتجات ShopLab.",
      "The browser parses the URL (scheme http, host 127.0.0.1, port 8765, path /). No DNS lookup is needed because the host is an IP literal (a hostname like localhost would be resolved first). The browser opens a TCP connection to the local server, sends an HTTP GET request with headers, the server responds with status 200 and HTML; the browser parses it, requests further resources, runs JavaScript that calls GET /api/products, receives JSON and renders the list. DevTools Network shows each request, status, headers and timing.",
      "المتصفح بيفك الـURL: البروتوكول http، والـhost هو 127.0.0.1، والـport 8765، والـpath هو /. مفيش DNS لأن الـhost رقم IP، لكن لو كان اسم زي localhost كان هيتحول لـIP الأول.\n\nبعد كده المتصفح بيفتح اتصال TCP بالسيرفر، ويبعت GET ومعاه headers. السيرفر يرد بـ200 وHTML. المتصفح يقرأ الصفحة ويطلب الملفات التانية، ويشغّل JavaScript تطلب GET /api/products، تيجي الـJSON وتتعرض القايمة.\n\nتقدر تشوف كل ده في تاب Network في DevTools.",
      key=[kp("URL parts: scheme/host/port/path", "أجزاء الـURL", "port", "host", "path"),
           kp("DNS (not needed for IP literal)", "الـDNS", "dns"),
           kp("TCP connection + HTTP request/response", "اتصال TCP وطلب HTTP", "tcp", "request", "response", "get"),
           kp("API call returns JSON rendered", "الـAPI بيرجع JSON", "json", "/api/products"),
           kp("DevTools Network evidence", "DevTools", "devtools", "network")],
      source=SRC_GEN, chapter="Web"),
    q("FD-2601", "foundations", "Cookies and sessions", 26, "written", "Intermediate",
      "How do cookies and server-side sessions work together in ShopLab login? What security checks would you do on the sid cookie?",
      "الـcookies والـsessions على السيرفر بيشتغلوا مع بعض إزاي في login بتاع ShopLab؟ وهتعمل فحوصات أمان إيه على cookie اسمها sid؟",
      "After a successful POST /api/login the server creates a session record and sends Set-Cookie: sid=<random id>. The browser returns the cookie on later requests, and the server looks up the session to authenticate them. On logout the session must be destroyed and the cookie cleared (REQ-A04). Checks: the sid is unpredictable and changes on each login, HttpOnly is set (no JavaScript access), SameSite is set, Secure on HTTPS, the old sid is rejected after logout, and no password appears in cookies.",
      "بعد login ناجح، السيرفر بيعمل session وبيبعت Set-Cookie: sid=<رقم عشوائي>. المتصفح بيرجّع الـcookie مع كل طلب بعد كده، والسيرفر بيدوّر على الـsession عشان يعرف إنت مين. في الـlogout لازم الـsession تتمسح والـcookie تتشال (REQ-A04).\n\nفحوصات الأمان:\n- الـsid صعب تخمينه وبيتغير مع كل login.\n- فيه HttpOnly وSameSite، وSecure لو على HTTPS.\n- الـsid القديم يترفض بعد الـlogout.\n- مفيش password في الـcookies.",
      key=[kp("Server stores session; cookie holds id", "السيرفر عنده الـsession والـcookie فيها الـid", "session", "id"),
           kp("Set-Cookie on login, sent back each request", "Set-Cookie وبيرجع مع الطلبات", "set-cookie", "each request"),
           kp("Logout invalidates session (old sid rejected)", "الـlogout يلغي الـsession", "logout", "invalid", "old"),
           kp("HttpOnly/SameSite/Secure", "خصائص الأمان", "httponly", "samesite", "secure"),
           kp("Unpredictable / rotates", "عشوائي ومتغير", "random", "unpredictable", "عشوائي")],
      source=SRC_GEN, chapter="Web & security"),
    q("EN-3101", "engineering", "Scrum roles and events", 31, "written", "Beginner",
      "Name the Scrum accountabilities (roles) and events, and describe where a tester contributes in each event.",
      "اذكر أدوار Scrum والـevents بتاعته، وقول الـtester بيساهم فين في كل event.",
      "Accountabilities: Product Owner, Scrum Master, Developers (testers are part of the Developers). Events: the Sprint, Sprint Planning (help refine acceptance criteria, estimate testing effort), Daily Scrum (share progress and blockers), Sprint Review (demonstrate tested increments, gather feedback) and Sprint Retrospective (improve the process, e.g., testability). Backlog refinement is an ongoing activity where testers raise ambiguities early.",
      "الأدوار: Product Owner وScrum Master وDevelopers، والـtesters جزء من الـDevelopers.\n\nالـevents ودور الـtester في كل واحد:\n- الـSprint نفسه.\n- Sprint Planning: يوضّح الـacceptance criteria ويقدّر مجهود الاختبار.\n- Daily Scrum: يشارك التقدم والعوائق.\n- Sprint Review: يعرض الشغل اللي اتختبر وياخد feedback.\n- Retrospective: يحسّن الطريقة، زي سهولة الاختبار.\n\nوالـbacklog refinement نشاط مستمر، والـtester فيه بيطلّع الغموض بدري.",
      key=[kp("PO, Scrum Master, Developers", "الأدوار التلاتة", "product owner", "scrum master", "developer"),
           kp("Sprint Planning", "Sprint Planning", "planning"),
           kp("Daily Scrum", "Daily Scrum", "daily"),
           kp("Review and Retrospective", "Review وRetro", "review", "retro"),
           kp("Tester contribution per event", "دور المختبر", "acceptance", "tester", "مختبر")],
      source=SRC_GEN, chapter="Agile"),
    q("EN-3201", "engineering", "Git basics", 32, "written", "Beginner",
      "Explain git add, commit, push and pull, and why testers should commit test code on a branch rather than directly on main.",
      "اشرح git add وcommit وpush وpull، وليه المختبر يعمل commit لكود الاختبار على branch مش على main على طول.",
      "git add stages changes; git commit records a snapshot in the local repository with a message; git push uploads local commits to the remote; git pull fetches remote changes and merges (or rebases) them into the current branch. Working on a branch isolates changes, enables review through pull requests and CI checks before merging, and keeps main stable.",
      "الـgit add بيجهّز التعديلات (staging). الـgit commit بيسجل نسخة في الـrepo المحلي ومعاها رسالة. الـgit push بيرفع الـcommits للـremote. الـgit pull بيجيب التعديلات من الـremote ويدمجها في الـbranch الحالي.\n\nالشغل على branch بيعزل التعديلات، ويسمح بمراجعة عن طريق pull request وتشغيل CI قبل الدمج، وكده main يفضل مستقر.",
      key=[kp("add = stage", "add للـstaging", "stage", "staging"),
           kp("commit = local snapshot", "commit نسخة محلية", "snapshot", "local", "محلي"),
           kp("push/pull = remote sync", "push وpull مع الـremote", "remote"),
           kp("Branch + PR review/CI", "branch وPR", "branch", "pull request", "review", "ci")],
      source=SRC_GEN, chapter="Git"),
    q("AU-5601", "automation", "Selenium waits", 56, "written", "Intermediate",
      "What is the difference between implicit and explicit waits in Selenium 4, and why is Thread.sleep a poor choice?",
      "إيه الفرق بين الـimplicit والـexplicit waits في Selenium 4؟ وليه Thread.sleep اختيار وحش؟",
      "An implicit wait sets a global polling timeout for finding elements. An explicit wait (WebDriverWait with ExpectedConditions, e.g., visibilityOfElementLocated or elementToBeClickable) waits for a specific condition on a specific element up to a timeout. Mixing both can cause unpredictable wait times, so prefer explicit waits. Thread.sleep always waits the full time — slow when the page is ready early, flaky when it is slower than expected.",
      "الـimplicit wait بيحط مهلة عامة لكل عمليات البحث عن العناصر.\n\nالـexplicit wait (WebDriverWait مع ExpectedConditions) بيستنى شرط معيّن على عنصر معيّن لحد مهلة محددة.\n\nخلط الاتنين بيخلي وقت الانتظار مش متوقع، فالأفضل explicit. أما Thread.sleep فبيستنى المدة كلها دايمًا: بطيء لو الصفحة جاهزة بدري، وبيفشل لو الصفحة أبطأ من المتوقع.",
      key=[kp("Implicit = global element timeout", "implicit مهلة عامة", "global", "implicit"),
           kp("Explicit = specific condition (WebDriverWait)", "explicit شرط معيّن", "webdriverwait", "expectedcondition", "condition"),
           kp("Avoid mixing", "متخلطش الاتنين", "mix", "خلط"),
           kp("sleep is slow or flaky", "sleep بطيء أو غير مستقر", "flaky", "slow", "fixed", "بطيء")],
      source=SRC_GEN, chapter="Selenium"),
    q("AU-6601", "automation", "Page Object Model", 66, "written", "Intermediate",
      "What is the Page Object Model and what problems does it solve? Sketch a LoginPage class for ShopLab.",
      "إيه الـPage Object Model وبيحل مشاكل إيه؟ ارسم شكل مبدئي لـclass اسمه LoginPage لـShopLab.",
      "POM represents each page (or component) as a class that encapsulates locators and user actions; tests call intention-revealing methods instead of raw locators. It reduces duplication, isolates UI changes to one place and improves readability.\n```java\npublic class LoginPage {\n    private final WebDriver driver;\n    private final By email = By.id(\"email\");\n    private final By password = By.id(\"password\");\n    private final By submit = By.cssSelector(\"button[type=submit]\");\n    public LoginPage(WebDriver driver) { this.driver = driver; }\n    public void login(String user, String pass) {\n        driver.findElement(email).sendKeys(user);\n        driver.findElement(password).sendKeys(pass);\n        driver.findElement(submit).click();\n    }\n}\n```\n(Locators are illustrative; use the real ones you find in ShopLab.) Assertions stay in the test classes, not in page objects.",
      "الـPOM بيعمل لكل صفحة class فيه الـlocators والأفعال. الاختبار بينادي methods واضحة زي login بدل ما يتعامل مع الـlocators مباشرة.\n\nفوايده: تكرار أقل، وأي تغيير في الـUI بيتعدل في مكان واحد، والاختبارات بتبقى أسهل في القراية.\n\nالـlocators في المثال توضيحية بس؛ استخدم اللي هتلاقيه فعلًا في ShopLab. والـassertions تفضل في كلاسات الاختبار، مش في الـpage objects.",
      key=[kp("Page = class with locators + actions", "الصفحة class فيه locators وأفعال", "locator", "class", "action"),
           kp("Reduces duplication / one place to change", "تكرار أقل وتعديل في مكان واحد", "duplicat", "maintain", "one place", "مكان واحد"),
           kp("Readable intention methods", "methods واضحة", "readab", "login(", "method"),
           kp("Assertions in tests, not page objects", "الـassertions في الاختبار", "assert")],
      source=SRC_GEN, chapter="Automation framework"),
    q("GA-7601", "genai", "Hallucinations in AI-assisted testing", 76, "written", "Intermediate",
      "You ask an AI assistant to generate test cases from REQ-C04. Name three risks and how you would verify the output.",
      "طلبت من مساعد AI يطلّع test cases من REQ-C04. اذكر 3 مخاطر وإزاي هتتأكد من الناتج.",
      "Risks: hallucinated rules not in the requirement (e.g., 'coupon cannot combine with sale items'); wrong expected values (rounding errors on 10%); missing negatives (lowercase save10, empty coupon removing discount, invalid coupon keeping the previous one); non-determinism (different output each run); privacy (pasting confidential data). Verify each case against the contract (the oracle), recompute expected totals yourself, mark assumptions as questions for the PO, review coverage against REQ-C04 clauses, and never paste secrets or real data.",
      "المخاطر:\n- قواعد مخترعة مش موجودة في المتطلب (hallucination).\n- قيم متوقعة غلط، زي تقريب الـ10%.\n- حالات negative ناقصة: save10 بحروف صغيرة، وكوبون فاضي بيشيل الخصم، وكوبون غلط ميغيرش السابق.\n- الناتج بيتغير من مرة للتانية (non-determinism).\n- الخصوصية، لو لصقت بيانات سرية.\n\nالتحقق: قارن كل حالة بالعقد لأنه الـoracle، واحسب الإجمالي بنفسك، وسجّل أي افتراض كسؤال للـPO، وراجع التغطية مقابل كل بند في REQ-C04، ومتلصقش أسرار أو بيانات حقيقية.",
      key=[kp("Hallucinated rules", "قواعد مخترعة", "hallucinat", "invent", "مخترع"),
           kp("Wrong expected values", "قيم متوقعة غلط", "expected", "rounding", "تقريب"),
           kp("Missing negatives", "حالات negative ناقصة", "negative", "missing", "ناقص"),
           kp("Verify against contract/oracle", "التحقق بالعقد", "oracle", "contract", "requirement", "العقد"),
           kp("Privacy / non-determinism", "الخصوصية والتغير", "privacy", "non-determin", "خصوصية")],
      source=SRC_GEN, chapter="CT-GenAI"),
    q("HR-9601", "capstone", "Tell me about yourself", 96, "written", "Real Interview Level",
      "Answer in English in 60–90 seconds: \"Tell me about yourself\" for an entry-level QA role. Use only experience you actually have.",
      "جاوب بالإنجليزي في 60–90 ثانية: \"Tell me about yourself\" لوظيفة QA مبتدئ. استخدم الخبرة اللي عندك فعلًا بس.",
      "Structure (present → past → future): current focus (preparing as a QA engineer: CTFL study, hands-on ShopLab project with test design, API testing in Postman, SQL checks), relevant background (your degree or an earlier job, and what it gives a tester: attention to detail, working with data and processes), concrete evidence (e.g., designed and executed login/cart test cases with traceability and evidence), and why this role. Keep it truthful: do not claim certifications or job experience you do not have.",
      "رتّب إجابتك: الحاضر ← الماضي ← المستقبل.\n- الحاضر: بتتجهز كـQA؛ بتذاكر CTFL، وعندك مشروع عملي على ShopLab فيه تصميم حالات واختبار API بـPostman وSQL.\n- الماضي: دراستك أو شغلك قبل كده، واللي يفيدك منه كـtester، زي الدقة والاهتمام بالتفاصيل والتعامل مع بيانات وإجراءات.\n- دليل ملموس: حالات login وcart صممتها ونفذتها بأدلة وربط بالمتطلبات.\n- المستقبل: ليه الوظيفة دي بالذات.\n\nالأهم إنك تكون صادق: متدّعيش شهادة أو خبرة شغل مش عندك.",
      key=[kp("Present focus on QA preparation", "التركيز الحالي على QA", "currently", "preparing", "qa"),
           kp("Relevant background linked to QA", "خلفية مرتبطة بالـQA", "background", "degree", "studied", "detail"),
           kp("Concrete evidence/project", "دليل ملموس أو مشروع", "project", "shoplab", "test case"),
           kp("Why this role / future", "ليه الوظيفة دي", "role", "looking", "goal"),
           kp("Truthful claims", "الصدق", "honest", "truth")],
      source=SRC_GEN, chapter="Interviews"),
]

LOG_ADDITIONS = {
    "Q001": {"keyPoints": [
        kp("Find defects / reveal failures", "اكتشاف العيوب", "defect", "عيوب", "failure"),
        kp("Evaluate quality of software and work products", "تقييم الجودة ومخرجات العمل", "quality", "work product", "جودة", "مخرجات"),
        kp("Verify requirements & validate stakeholder needs", "التحقق من المتطلبات والاحتياجات", "requirement", "need", "متطلبات", "احتياج"),
        kp("Reduce risk", "تقليل المخاطر", "risk", "مخاطر"),
        kp("Build confidence", "زيادة الثقة", "confidence", "ثقة"),
        kp("Provide information for decisions", "معلومات لاتخاذ القرار", "decision", "information", "قرار", "معلومات"),
        kp("Coverage / compliance", "التغطية والالتزام", "coverage", "compliance", "تغطية", "التزام")],
        "hint": "الاختبار بيفيد حتى لو ملقيناش ولا عيب. فكّر في المخاطر والثقة وإن أصحاب القرار محتاجين معلومة."},
    "Q002": {"keyPoints": [
        kp("Testing reveals failures / finds defects, evaluates quality", "الاختبار يكشف الفشل ويقيّم الجودة", "failure", "defect", "quality", "فشل", "عيوب"),
        kp("Debugging: reproduce, diagnose, fix", "الـdebugging: تكرار وتشخيص وإصلاح", "reproduc", "diagnos", "fix", "تشخيص", "إصلاح"),
        kp("Typical roles, not exclusive", "الأدوار مش حصرية", "developer", "tester", "مطور", "مختبر"),
        kp("Confirmation/regression after fix", "confirmation وregression بعد الإصلاح", "confirmation", "regression"),
        kp("Practical example", "مثال عملي", "example", "مثال")],
        "hint": "رتّب الخطوات: إيه اللي بيحصل من ساعة ما الفشل يبان لحد ما الإصلاح يتأكد منه؟"},
    "Q003": {"keyPoints": [kp("Confirmation verifies the fix", "الـconfirmation بيتأكد من الإصلاح", "fix", "original", "إصلاح"),
                           kp("Regression checks adverse effects of any change", "الـregression بيدوّر على آثار أي تغيير", "adverse", "side", "change", "آثار"),
                           kp("Example", "مثال", "example", "مثال")]},
    "Q004": {"keyPoints": [kp("Error = human mistake", "الخطأ البشري", "human", "mistake", "بشري"),
                           kp("Defect in any work product", "العيب في أي مخرج", "work product", "requirement", "مخرج"),
                           kp("Failure = observed deviation at execution", "الفشل وقت التشغيل", "execution", "observ", "تشغيل"),
                           kp("Not every defect causes failure", "مش كل عيب بيعمل فشل", "not every", "مش كل")]},
    "Q005": {"keyPoints": [kp("Root cause = fundamental reason", "السبب الجذري", "fundamental", "underlying", "أساسي"),
                           kp("RCA = process of identifying it", "تحليل السبب عملية", "process", "analysis", "عملية"),
                           kp("Prevents recurrence / improves process", "يمنع التكرار", "prevent", "recur", "يمنع", "تكرار")]},
    "Q006": {"keyPoints": [kp(p, p, *k) for p, k in [
        ("Presence, not absence of defects", ("presence", "absence", "وجود")), ("Exhaustive testing is impossible", ("exhaustive", "مستحيل")),
        ("Early testing saves time and money", ("early", "بدري", "مبكر")), ("Defects cluster together", ("cluster", "تتركز")),
        ("Tests wear out", ("wear", "pesticide")), ("Testing is context dependent", ("context", "سياق")),
        ("Absence-of-defects fallacy (user needs)", ("fallacy", "needs", "احتياج"))]]},
    "Q009": {"keyPoints": [kp("Verification: specified requirements", "المطابقة للمتطلبات المحددة", "specified", "requirement", "مطابقة"),
                           kp("Validation: stakeholder needs / intended use", "الملاءمة للاحتياجات", "need", "intended", "ملاءمة", "احتياج"),
                           kp("Example showing pass/fail difference", "مثال بالفرق", "example", "مثال")]},
    "Q012": {"keyPoints": [kp("Testing: product-oriented, QC", "الاختبار: المنتج وQC", "product", "control", "منتج"),
                           kp("QA: process-oriented, preventive", "الـQA: العمليات والوقاية", "process", "prevent", "عمليات", "وقائي"),
                           kp("Example", "مثال", "example", "مثال")]},
    "Q015": {
        "modelEn": "Test implementation prepares everything execution needs (CTFL v4.0.1, 1.4.1):\n"
                   "- Creating the test accounts and preparing the test data: creating or acquiring testware such as test data.\n"
                   "- Configuring the environment: building the test environment and checking that it is set up correctly.\n"
                   "- Arranging the test cases into a test suite: organising test cases into test procedures and suites, and placing them in the test execution schedule.\n\n"
                   "Test execution runs the tests and deals with the outcome:\n"
                   "- Running the tests (test runs, manual or automated) according to the schedule.\n"
                   "- Comparing actual results with expected results.\n"
                   "- Logging the results.\n"
                   "- Analysing anomalies for their likely causes and reporting defects based on the failures observed (5.5).\n\n"
                   "Why: implementation produces the testware and the environment; execution uses them and produces results and defect reports. "
                   "In iterative projects the activities can repeat or overlap, but each task in this scenario belongs to one of them.",
        "explainAr": "الـtest implementation معناه إنك تجهز كل اللي التنفيذ محتاجه:\n"
                     "- تعمل حسابات الاختبار وتجهز الـtest data.\n"
                     "- تجهز البيئة وتتأكد إنها متظبطة صح.\n"
                     "- ترتب الحالات في test suite وفي جدول التنفيذ.\n\n"
                     "الـtest execution معناه إنك تشغّل الاختبارات وتتعامل مع النتيجة:\n"
                     "- تشغّل الحالات حسب الجدول، يدوي أو أوتوماتيك.\n"
                     "- تقارن الـactual بالـexpected.\n"
                     "- تسجل النتايج.\n"
                     "- تحلل أي anomaly، وتكتب defect report للـfailure اللي ظهر.\n\n"
                     "السبب: الـimplementation بيطلّع الـtestware والبيئة، والـexecution بيستخدمهم ويطلّع نتايج وتقارير عيوب. "
                     "في الشغل الـiterative النشاطين ممكن يتكرروا ويتداخلوا، بس كل مهمة في السؤال ده تبع نشاط واحد بس.",
        "keyPoints": [kp("Accounts and test data = implementation", "الحسابات والـtest data = implementation", "data", "account", "testware", "بيانات", "حساب"),
                      kp("Environment set-up = implementation", "تجهيز البيئة = implementation", "environment", "configur", "بيئة"),
                      kp("Suite and execution schedule = implementation", "الـsuite وجدول التنفيذ = implementation", "suite", "schedule", "procedure", "جدول"),
                      kp("Run, compare, log = execution", "التشغيل والمقارنة والتسجيل = execution", "run", "compare", "log", "record", "مقارنة", "تسجيل", "تشغيل"),
                      kp("Analyse anomalies and report defects = execution", "تحليل الـanomalies والإبلاغ = execution", "anomal", "defect", "report", "عيب")],
        "hint": "اسأل نفسك: الحاجة دي بتتعمل قبل أول test run عشان التشغيل يبقى ممكن، ولا بتحصل وقت التشغيل أو بسببه؟"},
    "Q013": {"keyPoints": [kp(a, a, *k) for a, k in [("Planning", ("planning", "تخطيط")), ("Monitoring & control", ("monitor", "control", "مراقبة")),
                                                       ("Analysis (what)", ("analysis", "what", "تحليل")), ("Design (how)", ("design", "how", "تصميم")),
                                                       ("Implementation", ("implement", "تجهيز")), ("Execution", ("execut", "تنفيذ")),
                                                       ("Completion", ("completion", "إتمام"))]]},
}

LESSONS = [
    {"id": "L-CT1-OBJ", "subject": "ctfl", "module": "Week 01 — CTFL Chapter 1", "title": "Testing objectives, principles, testing vs debugging",
     "contentDays": [1, 2], "objectives": ["Explain typical test objectives (CTFL 1.1)", "Distinguish testing from debugging", "Apply the seven principles to scenarios"],
     "conceptEn": "Testing is a set of activities to discover defects and evaluate the quality of software and related work products. It can be static (no execution) or dynamic. Objectives include evaluating work products, triggering failures and finding defects, ensuring coverage, reducing risk, verifying requirements, validating stakeholder needs, building confidence, providing information for decisions and checking compliance. Debugging is a separate activity: reproduce a failure, diagnose the root cause and fix the defect. After a fix, confirmation testing checks the fix and regression testing checks for side effects.",
     "conceptAr": "الاختبار مش بس إنك تدوّر على bugs. هو تقييم للجودة وتقليل للمخاطر وتوفير معلومة لصاحب القرار، وممكن يحصل من غير ما نشغّل البرنامج أصلًا (static).\n\nالـdebugging حاجة تانية: تكرار الفشل، وتشخيص السبب، وإصلاحه. وبعد الإصلاح: confirmation على الإصلاح نفسه، وregression على اللي حواليه.",
     "terms": ["Test objective", "Static testing", "Dynamic testing", "Debugging", "Confirmation testing", "Regression testing", "Verification", "Validation"],
     "example": "ShopLab: the coupon total shows 200 instead of 180. Testing reveals the failure and records it (with REQ-C04). The developer reproduces, finds the rounding bug and fixes it. The tester re-runs the original case (confirmation) and the cart/checkout totals (regression).",
     "mistakes": ["Saying testing proves there are no defects (principle 1)", "Treating testing and debugging as the same thing", "Mixing up principle 1 with the absence-of-defects fallacy", "Listing only 'find bugs' as the objective"],
     "interview": "Very common opening questions; interviewers expect objectives beyond defect finding and a concrete example.",
     "relatedQuestions": ["Q001", "Q002", "Q003", "Q006", "Q009", "Q010", "Q011", "Q012", "CT-201", "CT-202"],
     "relatedExercises": ["LAB-001", "LAB-002"], "references": ["ISTQB CTFL v4.0 syllabus, chapter 1"]},
    {"id": "L-CT4-BVA", "subject": "design", "module": "Week 02 — Black-box techniques", "title": "Equivalence partitioning and boundary value analysis",
     "contentDays": [3, 6], "objectives": ["Derive valid and invalid partitions", "Apply 2-value and 3-value BVA", "Compute EP/BVA coverage"],
     "conceptEn": "Equivalence partitioning divides data into partitions expected to be processed the same way; one value per partition achieves 100% EP coverage. Boundary value analysis tests the edges of ordered partitions. In 2-value BVA each boundary and its closest neighbour in the adjacent partition are tested; 3-value BVA adds the neighbour on the other side.",
     "conceptAr": "الـEP: نقسم البيانات لمجموعات النظام بيتعامل معاها بنفس الطريقة، وقيمة واحدة من كل مجموعة تكفي.\n\nالـBVA: العيوب بتحب الحدود. مثال: لو الكمية من 1 لـ5، الـ2-value هي 0،1،5،6، والـ3-value هي 0،1،2،4،5،6.",
     "terms": ["Equivalence partition", "Boundary value", "2-value BVA", "3-value BVA", "Coverage item"],
     "example": "REQ-C01 quantity 1–5, stock limit applies: valid 1..min(5, stock); invalid ≤0, >limit, non-integer.",
     "mistakes": ["Forgetting the invalid partitions", "Ignoring a second constraint (stock)", "Testing many values in the same partition"],
     "interview": "Expect a range question: 'Give BVA values for age 18–60'.",
     "relatedQuestions": ["CT-601", "CT-602", "CT-603", "MN-301"], "relatedExercises": ["LAB-003", "LAB-006"],
     "references": ["ISTQB CTFL v4.0 syllabus, 4.2", "lab/REQUIREMENTS.md REQ-C01"]},
    {"id": "L-CT4-DT", "subject": "design", "module": "Week 02 — Black-box techniques", "title": "Decision tables and state transition testing",
     "contentDays": [4, 7, 8], "objectives": ["Build a decision table and collapse rules", "Model states, events and transitions", "Test valid and invalid transitions"],
     "conceptEn": "Decision tables capture combinations of conditions and resulting actions; each column is a rule. With n binary conditions there are 2^n rules before collapsing. State transition testing models states, events and transitions; coverage criteria include all states, all valid transitions and attempted invalid transitions.",
     "conceptAr": "الـdecision table بيرتب كل توليفات الشروط والنتيجة بتاعة كل توليفة. 3 شروط نعم/لا يعني 8 قواعد.\n\nالـstate transition بيرسم الحالات والأحداث، وبيختبر الانتقال الصح وكمان المحاولة الممنوعة.",
     "terms": ["Decision table", "Rule", "Collapsed table", "State", "Event", "Transition", "Invalid transition"],
     "example": "REQ-O01 checkout: cart non-empty × name × address. Session: Logged out → login → Logged in → logout → Logged out; cart while logged out = 401.",
     "mistakes": ["Missing rules (not 2^n)", "Testing only valid transitions"], "interview": "Common practical exercise in technical interviews.",
     "relatedQuestions": ["CT-701", "CT-801", "JV-801"], "relatedExercises": ["LAB-004", "LAB-007", "LAB-008"],
     "references": ["ISTQB CTFL v4.0 syllabus, 4.2", "lab/REQUIREMENTS.md"]},
    {"id": "L-BUG", "subject": "manual", "module": "Week 01–03 — Reporting", "title": "Writing reproducible defect reports",
     "contentDays": [2, 14], "objectives": ["Write a reproducible report", "Separate expected and actual", "Justify severity and priority"],
     "conceptEn": "A defect report communicates a failure so that it can be reproduced, analysed and fixed. Include ID, title, environment, preconditions and data, numbered steps, expected vs actual (exact text), severity and priority with reasons, evidence and traceability. Report one independent defect per report and label hypothetical training scenarios clearly.",
     "conceptAr": "التقرير الكويس هو اللي أي حد يقدر يكرر بيه المشكلة من غير ما يسألك. اكتب المتوقع من العقد، والفعلي زي ما ظهر بالنص. وكل bug في تقرير لوحده.",
     "terms": ["Severity", "Priority", "Reproducibility", "Evidence", "Traceability"], "example": "See templates/bug_report.md.",
     "mistakes": ["Vague titles ('login not working')", "Missing test data/environment", "Expected result guessed rather than taken from the contract"],
     "interview": "Interviewers often ask you to write a bug report on the spot.", "relatedQuestions": ["CT-1401", "MN-201"],
     "relatedExercises": ["LAB-002", "LAB-014"], "references": ["templates/bug_report.md", "ISTQB CTFL v4.0 syllabus, 5.5"]},
    {"id": "L-API", "subject": "api", "module": "Week 01–03 — API testing", "title": "HTTP, status codes and meaningful API assertions",
     "contentDays": [1, 2, 3], "objectives": ["Use methods and status codes correctly", "Assert body, headers and state", "Handle cookies/sessions in Postman"],
     "conceptEn": "An HTTP request has a method, URL, headers and optional body; the response has a status code, headers and body. Good API tests assert status and also body values, business rules and resulting state (follow-up GET). ShopLab uses a sid cookie after POST /api/login; protected endpoints return 401 without a valid session.",
     "conceptAr": "متكتفيش بإن الـstatus بيرجع 200. اتأكد من القيم اللي في الـbody، والحسابات، والحالة بعد الطلب (اعمل GET تاني). وفي ShopLab، الـcookie اسمها sid.",
     "terms": ["Method", "Status code", "Header", "Body", "Cookie", "Idempotent", "Assertion"],
     "example": "POST /api/cart {id:1,quantity:2} → 200; line_total 90; GET /api/cart returns the same line.",
     "mistakes": ["Only checking status code", "Changing expected results to make a test pass", "Ignoring state after a failed request"],
     "interview": "Expect '401 vs 403', 'PUT vs PATCH', 'what do you validate in an API response'.",
     "relatedQuestions": ["API-101", "API-201", "API-301", "API-401", "API-901"], "relatedExercises": ["LAB-001", "LAB-004", "LAB-010"],
     "references": ["lab/API.md", "RFC 9110 (HTTP semantics)"]},
    {"id": "L-SQL", "subject": "sql", "module": "Week 01–05 — SQL", "title": "SELECT, WHERE, GROUP BY, JOIN and NULL",
     "contentDays": [1, 2, 3, 7, 8, 9, 14], "objectives": ["Filter and sort rows", "Aggregate with GROUP BY/HAVING", "Use INNER/LEFT JOIN", "Handle NULL correctly"],
     "conceptEn": "SELECT chooses columns, WHERE filters rows, GROUP BY groups rows for aggregates (COUNT, SUM), HAVING filters groups, ORDER BY sorts. INNER JOIN keeps matching rows; LEFT JOIN keeps all left rows with NULLs for missing matches. NULL means unknown: use IS NULL / IS NOT NULL.",
     "conceptAr": "رتّب تفكيرك: من أنهي جدول (FROM) ← أنهي صفوف (WHERE) ← تجمّع إزاي (GROUP BY) ← تفلتر المجموعات (HAVING) ← ترتّب (ORDER BY).\n\nوالـNULL متقارنهاش بـ=، استخدم IS NULL.",
     "terms": ["SELECT", "WHERE", "GROUP BY", "HAVING", "INNER JOIN", "LEFT JOIN", "NULL", "Primary key", "Foreign key"],
     "example": "Customers without orders: LEFT JOIN orders … WHERE o.id IS NULL → Mona.",
     "mistakes": ["= NULL instead of IS NULL", "Using WHERE with aggregates", "INNER JOIN when you need customers with zero orders"],
     "interview": "Joins, NULL and GROUP BY/HAVING are the most common SQL interview topics for testers.",
     "relatedQuestions": ["SQL-101", "SQL-102", "SQL-201", "SQL-301", "SQL-701", "SQL-801", "SQL-802", "SQL-901", "SQL-1401"],
     "relatedExercises": ["LAB-001"], "references": ["lab/sql_practice.sql", "assignments/sql_server_training.sql"]},
    {"id": "L-JAVA-OOP", "subject": "java", "module": "Weeks 01–04 & 09 — Java OOP", "title": "Classes, objects, encapsulation, inheritance and composition",
     "contentDays": [1, 2, 3, 4, 5], "objectives": ["Model domain objects as classes", "Protect invariants with encapsulation", "Choose composition vs inheritance"],
     "conceptEn": "A class defines fields and methods; objects are instances. Encapsulation hides state behind methods that keep it valid. Inheritance expresses is-a relationships; composition expresses has-a and is usually preferred for flexibility and testability. Polymorphism lets code use a supertype while the runtime object decides the behaviour.",
     "conceptAr": "فكّر في الـclass على إنه نموذج لحاجة حقيقية: Product وCart وOrder. خلي الـfields private، وخلي الـvalidation جوه الـmethods. الـCart \"عنده\" items، فده composition، لكنه مش \"نوع من\" item.",
     "terms": ["Class", "Object", "Constructor", "Encapsulation", "Inheritance", "Composition", "Polymorphism", "Interface"],
     "example": "CartItem.setQuantity rejects values outside 1–5 (REQ-C01).", "mistakes": ["Public fields", "Using inheritance for has-a relationships", "== to compare strings"],
     "interview": "OOP pillars with a real example are asked in almost every junior automation interview.",
     "relatedQuestions": ["JV-101", "JV-201", "JV-301", "JV-401", "JV-501", "JV-1401", "JV-4101"], "relatedExercises": ["LAB-001"],
     "references": ["Oracle Java Tutorials — Classes and Objects", "Effective Java (composition over inheritance)"]},
]

FLASHCARDS = [
    ("Error vs defect vs failure", "Error = human mistake → defect = flaw in a work product → failure = observed deviation when executed. Not every defect causes a failure.", "الخطأ البشري ← العيب ← الفشل.", "ctfl"),
    ("Seven testing principles", "Presence not absence; exhaustive impossible; early testing; defects cluster; tests wear out; context dependent; absence-of-defects fallacy.", "المبادئ السبعة.", "ctfl"),
    ("Principle 1 vs principle 7", "P1: passing tests cannot prove no defects remain. P7: even defect-free software can fail if it does not meet user needs/business goals.", "المبدأ الأول عن العيوب غير المكتشفة؛ السابع عن احتياج المستخدم.", "ctfl"),
    ("Verification vs validation", "Verification: meets specified requirements (built right). Validation: meets stakeholder needs/intended use (right product).", "المطابقة مقابل الملاءمة.", "ctfl"),
    ("QA vs testing (QC)", "QA = process-oriented, preventive. Testing = product-oriented, a major form of quality control.", "QA للعمليات، الاختبار للمنتج.", "ctfl"),
    ("Test activities", "Planning, monitoring & control, analysis (what), design (how), implementation, execution, completion.", "أنشطة الاختبار السبعة.", "ctfl"),
    ("Confirmation vs regression", "Confirmation: re-test the fixed defect. Regression: check that changes caused no adverse effects elsewhere.", "التأكيد مقابل الانحدار.", "ctfl"),
    ("Test levels", "Component, component integration, system, system integration, acceptance.", "مستويات الاختبار.", "ctfl"),
    ("Review types (least → most formal)", "Informal review, walkthrough, technical review, inspection.", "أنواع المراجعة.", "ctfl"),
    ("2-value BVA for 1–5", "0, 1, 5, 6", "قيم الحدود.", "design"),
    ("3-value BVA for 1–5", "0, 1, 2, 4, 5, 6", "قيم الحدود الثلاثية.", "design"),
    ("Decision table rule count", "n binary conditions → 2^n rules before collapsing.", "عدد القواعد.", "design"),
    ("100% branch ⇒ ?", "100% branch coverage guarantees 100% statement coverage (not vice versa).", "الفروع تضمن الأسطر.", "ctfl"),
    ("Risk level", "A measure of risk expressed by two factors: risk likelihood and risk impact (CTFL v4.0.1 5.2.1). In the quantitative approach the risk level is likelihood × impact; in the qualitative approach it is read from a risk matrix (5.2.3).", "بيتحدد من عاملين: الاحتمال (likelihood) والأثر (impact) (5.2.1). في الطريقة الكمية الـrisk level = likelihood × impact، وفي الطريقة النوعية بيتحدد من risk matrix (5.2.3).", "ctfl"),
    ("Product vs project risk", "Product: quality of the software (wrong totals). Project: management/control (late environment).", "خطر المنتج مقابل المشروع.", "ctfl"),
    ("Severity vs priority", "Severity = impact. Priority = urgency of fixing (business decision).", "الشدة مقابل الأولوية.", "manual"),
    ("401 vs 403", "401: not authenticated (no/invalid session). 403: authenticated but not allowed.", "مش متعرف عليك مقابل ممنوع.", "api"),
    ("Idempotent", "Repeating the same request has the same effect on server state as doing it once. RFC 9110: PUT, DELETE and the safe methods (GET, HEAD, OPTIONS, TRACE). PATCH and POST are not idempotent by definition.", "تكرار الطلب نفس الأثر.", "api"),
    ("WHERE vs HAVING", "WHERE filters rows before grouping; HAVING filters groups after GROUP BY.", "قبل التجميع مقابل بعده.", "sql"),
    ("NULL comparison", "Use IS NULL / IS NOT NULL; = NULL is never true.", "استخدم IS NULL.", "sql"),
    ("LEFT JOIN", "All rows from the left table + matches; NULLs where no match.", "كل صفوف الشمال.", "sql"),
    ("Class vs object", "Class = blueprint; object = instance with its own state.", "قالب مقابل نسخة.", "java"),
    ("Encapsulation", "Private fields + controlled methods that keep the object valid.", "إخفاء الحالة.", "java"),
    ("== vs equals()", "== compares references; equals() compares content (for String).", "المرجع مقابل المحتوى.", "java"),
    ("Overloading vs overriding", "Overloading: same name, different params (compile time). Overriding: subclass, same signature (runtime).", "التحميل الزائد مقابل إعادة التعريف.", "java"),
]


# Item-writing guard (v6): the correct option must not stand out by length or by the absence of absolute words.
# Measured as the score of a learner who guesses without reading the question. Aptitude items are numeric and exempt.
ABSOLUTE = re.compile(r"\b(always|never|only|all|every|guarantee[sd]?|completely|entirely|impossible|100%|exhaustive(ly)?|must)\b", re.I)


def guess_rates(pool):
    longest = shortest = no_absolute = ratio = 0.0
    for x in pool:
        lens = [len(o["text"]) for o in x["options"]]
        corr = next(o for o in x["options"] if o["id"] == x["correct"])
        top = [o for o, n in zip(x["options"], lens) if n == max(lens)]
        low = [o for o, n in zip(x["options"], lens) if n == min(lens)]
        longest += (corr in top) / len(top)
        shortest += (corr in low) / len(low)
        keep = [o for o in x["options"] if not ABSOLUTE.search(o["text"])] or x["options"]
        no_absolute += (corr in keep) / len(keep)
        others = [n for o, n in zip(x["options"], lens) if o is not corr]
        ratio += len(corr["text"]) / (sum(others) / len(others))
    n = len(pool)
    return {"n": n, "longest": longest / n, "shortest": shortest / n, "noAbsolute": no_absolute / n, "ratio": ratio / n}


def check_mcq_cues(questions):
    mcq = [x for x in questions if x["options"] and x["subject"] != "aptitude"]
    problems = []
    overall = guess_rates(mcq)
    if not 0.15 <= overall["longest"] <= 0.33 or overall["shortest"] > 0.33 or overall["noAbsolute"] > 0.32:
        problems.append(f"all MCQs: {overall}")
    by = {}
    for x in mcq:
        by.setdefault(x["subject"], []).append(x)
    for subj, pool in by.items():
        r = guess_rates(pool)
        big = len(pool) >= 25
        if r["longest"] > (0.35 if big else 0.5) or r["shortest"] > (0.35 if big else 0.5) or not (0.85 if big else 0.8) <= r["ratio"] <= (1.15 if big else 1.2):
            problems.append(f"{subj}: {r}")
    assert not problems, "MCQ answer cues (guessable without reading):\n  " + "\n  ".join(problems)
    return overall


def main():
    import importlib.util
    here = Path(__file__).resolve().parent
    spec = importlib.util.spec_from_file_location("seed_extra", here / "seed_extra.py")
    extra = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(extra)
    extra_questions = extra.build(q, kp, opts)
    for x in extra_questions:
        x["version"] = "seed-2"
    spec3 = importlib.util.spec_from_file_location("seed_v3", here / "seed_v3.py")
    v3 = importlib.util.module_from_spec(spec3)
    spec3.loader.exec_module(v3)
    v3_questions = v3.build(q, kp, opts)
    for x in v3_questions:
        x["version"] = "seed-3"
    spec4 = importlib.util.spec_from_file_location("seed_v4", here / "seed_v4.py")
    v4 = importlib.util.module_from_spec(spec4)
    spec4.loader.exec_module(v4)
    v4_questions = v4.build(q, kp, opts)
    for x in v4_questions:
        x["version"] = "seed-4"
    spec5 = importlib.util.spec_from_file_location("seed_v5", here / "seed_v5.py")
    v5 = importlib.util.module_from_spec(spec5)
    spec5.loader.exec_module(v5)
    v5_questions = v5.build(q, kp, opts)
    for x in v5_questions:
        x["version"] = "seed-5"
    spec6 = importlib.util.spec_from_file_location("seed_v6", here / "seed_v6.py")
    v6 = importlib.util.module_from_spec(spec6)
    spec6.loader.exec_module(v6)
    v6_questions = v6.build(q, kp, opts)
    for x in v6_questions:
        x["version"] = "seed-6"
    spec7 = importlib.util.spec_from_file_location("seed_v7", here / "seed_v7.py")
    v7 = importlib.util.module_from_spec(spec7)
    spec7.loader.exec_module(v7)
    v7_questions = v7.build(q, kp, opts)     # v7: C and C++ for the ITI admission exam and interview
    for x in v7_questions:
        x["version"] = "seed-7"
    spec8 = importlib.util.spec_from_file_location("seed_v8", here / "seed_v8.py")
    v8 = importlib.util.module_from_spec(spec8)
    spec8.loader.exec_module(v8)
    v8_questions = v8.build(q, kp, opts)     # v8: the CTFL + ITI plan — DS&A, problem solving, SQL, ITI interview, IQ, English
    for x in v8_questions:
        x["version"] = "seed-8"
    questions = QUESTIONS + extra_questions + v3_questions + v4_questions + v5_questions + v6_questions + v7_questions + v8_questions
    v6_tags = v6.tags()
    for x in questions:                      # v6: learning objective + K-level for the CTFL items written before v5
        if x["id"] in v6_tags:
            assert x["subject"] == "ctfl" and not x.get("kLevel"), x["id"]
            x["lo"], x["kLevel"] = v6_tags[x["id"]]
    log_additions = {k: dict(v) for k, v in LOG_ADDITIONS.items()}
    for qid in ("Q007", "Q008"):              # log CTFL items: tags are applied by build_content.py
        log_additions.setdefault(qid, {}).update({"lo": v6_tags[qid][0], "kLevel": v6_tags[qid][1]})
    for x in questions:                      # v5: learning objectives for the four older GenAI questions
        if x["id"] in v5.lo_map():
            x["lo"] = v5.lo_map()[x["id"]]
    v5_lessons, day_additions = v5.lessons()
    lessons = [dict(les) for les in LESSONS + extra.LESSONS_V2] + v5_lessons + v7.lessons()
    for les in lessons:
        if les["id"] in day_additions:
            les["contentDays"] = sorted(set(les["contentDays"]) | set(day_additions[les["id"]]))
    lesson_ids = [les["id"] for les in lessons]
    assert len(lesson_ids) == len(set(lesson_ids)), "duplicate lesson ids"
    # Flashcard ids are positional (FC-001…): only ever append new lists at the end.
    v7_cards, v7_days = v7.flashcards()
    cards = FLASHCARDS + extra.FLASHCARDS_V2 + v3.FLASHCARDS_V3 + v4.FLASHCARDS_V4 + v7_cards
    # External practice: v2 sites/tasks/rules plus the v4 supplementary set (copied, so seed_extra stays unchanged).
    practice = dict(extra.PRACTICE)
    practice["version"] = "practice-2026-12-17"
    practice["verified"] = "2026-12-17"
    practice["sites"] = list(extra.PRACTICE["sites"]) + v4.SITES_V4
    practice["rules"] = list(extra.PRACTICE["rules"]) + [{"en": e, "ar": a} for e, a in v4.RULES_V4]
    practice["tasks"] = list(extra.PRACTICE["tasks"]) + v4.tasks(extra._t)
    flash = [{"id": f"FC-{i + 1:03d}", "front": f, "back": b, "explainAr": a, "example": "", "topic": t, "source": "seed"}
             for i, (f, b, a, t) in enumerate(cards)]
    fc_days = v6.flashcard_days()                 # v6: cards unlock on the day their topic is taught
    first_v7 = len(cards) - len(v7_cards)          # v7 cards come last and bring their own days
    fc_days.update({f"FC-{first_v7 + i + 1:03d}": d for i, d in enumerate(v7_days)})
    assert set(fc_days) == {f["id"] for f in flash}, "every content flashcard needs a curriculum day"
    for f in flash:
        assert 1 <= fc_days[f["id"]] <= 100, f["id"]
        f["day"] = fc_days[f["id"]]
    ids = [x["id"] for x in questions]
    assert len(ids) == len(set(ids)), "duplicate question ids"
    for x in questions:
        if x["options"]:
            assert x["correct"] in [o["id"] for o in x["options"]], x["id"]
        else:
            assert x["correct"] is None, x["id"]
        assert x["promptEn"] and x["promptAr"] and x["modelEn"] and x["explainAr"], x["id"]
        if not x["options"] and x["type"] != "sql":
            assert x["keyPoints"], "written question without key points: " + x["id"]
    known = set(ids) | set(LOG_ADDITIONS) | {f"Q{i:03d}" for i in range(1, 16)}
    for les in lessons:
        for rq in les.get("relatedQuestions", []):
            assert rq in known, f"lesson {les['id']} references unknown question {rq}"
    pr = practice
    site_ids = {x["id"] for x in pr["sites"]}
    task_ids = [t["id"] for t in pr["tasks"]]
    assert len(task_ids) == len(set(task_ids)), "duplicate practice task ids"
    for t in pr["tasks"]:
        assert t["site"] in site_ids, t["id"]
        assert 1 <= t["day"] <= 100 and t["path"].startswith("/"), t["id"]
        assert t["titleEn"] and t["titleAr"] and t["taskEn"] and t["taskAr"], t["id"]
        for rq in t["relatedQuestions"]:
            assert rq in known, f"practice {t['id']} references unknown question {rq}"
    for s_ in pr["sites"]:
        assert s_["url"].startswith(("https://", "http://")), s_["id"]
    cues = check_mcq_cues(questions)
    data = {"generator": "tools/seed_bank.py + tools/seed_extra.py + tools/seed_v3.py + tools/seed_v4.py + tools/seed_v5.py + tools/seed_v6.py + tools/seed_v7.py + tools/seed_v8.py", "questions": questions,
            "logQuestionAdditions": log_additions, "lessons": lessons, "flashcards": flash, "practice": practice,
            "speaking": v5.speaking_drills()}
    out = here.parent / "data/question_seed.json"
    out.write_text(json.dumps(data, ensure_ascii=False, indent=1), encoding="utf-8")
    print(f"{len(questions)} questions ({len(extra_questions)} reviewed v2, {len(v3_questions)} v3, {len(v4_questions)} v4, {len(v5_questions)} v5, {len(v6_questions)} v6, {len(v7_questions)} v7, {len(v8_questions)} v8), {len(lessons)} lessons, "
          f"{len(flash)} flashcards, {len(practice['tasks'])} external practice tasks -> {out}")
    print(f"MCQ guess check: longest {cues['longest']:.0%}, shortest {cues['shortest']:.0%}, no-absolute-words {cues['noAbsolute']:.0%} (chance 25%)")


if __name__ == "__main__":
    main()
