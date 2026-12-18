"""Question set v3 for SW Trainer: corrections from two LinkedIn posts the learner shared.

Post 1: "Manual Testing Notes" (part 1, pages 1-15: testing basics, SDLC/STLC, levels, types,
techniques, smoke/sanity/regression). Post 2: a "100 SQL interview questions" PDF
(beginner -> advanced, real-time scenarios, optimization), written mostly for MySQL.

Nothing is copied from either source: they were used as a list of topics and as a list of
claims to check. Every question below is written for SW Trainer and teaches the corrected
answer (see docs/SOURCE_REVIEW.md, sections 6 and 7). SQL results marked "executed" were run in
SQLite against lab/sql_practice.sql or the small setup shown in the question; the unit test
tests/test_sql_answers.py re-runs them. SQL Server behaviour that cannot run here (TRUNCATE,
UNIQUE + NULL, NOLOCK) is taken from Microsoft Learn and labelled as documented, not executed.
Imported by seed_bank.py; question version "seed-3"; ids encode the curriculum day.
"""

SRC_LI1 = "Authored for SW Trainer — topic from LinkedIn post 1 (Manual Testing Notes, part 1); answer aligned to CTFL v4.0"
SRC_LI2 = "Authored for SW Trainer — topic from LinkedIn post 2 (100 SQL interview questions PDF); answer corrected for SQL Server"
SRC_LI2_SQL = "Authored for SW Trainer — topic from LinkedIn post 2 (SQL PDF); expected result executed against lab/sql_practice.sql (SQLite)"
SRC_LI2_RUN = "Authored for SW Trainer — topic from LinkedIn post 2 (SQL PDF); result executed in SQLite with the setup shown in the example"
SRC_LI2_DOC = ("Authored for SW Trainer — topic from LinkedIn post 2 (SQL PDF); SQL Server behaviour from Microsoft Learn "
               "(documented, not executed here — confirm it in your disposable database)")


def build(q, kp, opts):
    Q = []
    add = Q.append

    # ================================================================ Post 1 — manual testing notes (CTFL)
    add(q("CT-203", "ctfl", "'STLC' vs the CTFL v4.0 test process", 2, "written", "Intermediate",
          "Many course notes teach an 'STLC' with six sequential phases: requirement analysis, test planning, test case design, environment setup, test execution and test closure. Map them to the CTFL v4.0 test activities and name two things the six-phase picture misses.",
          "نوتس كتير بتشرح 'STLC' من 6 مراحل ورا بعض: requirement analysis، وtest planning، وtest case design، وenvironment setup، وtest execution، وtest closure. اربطهم بأنشطة الاختبار في CTFL v4.0، واذكر حاجتين الصورة دي ناقصاهم.",
          "CTFL v4.0 describes seven groups of test activities: test planning, test monitoring and control, test analysis (what to test: test conditions), test design (how to test: test cases, coverage items, test data requirements), test implementation (testware ready to run: procedures, suites, data, environment), test execution and test completion. Mapping: requirement analysis ≈ test analysis; test case design = test design; environment setup is part of test implementation; closure = test completion (the v4.0 term). What the six-phase picture misses: (1) test monitoring and control runs throughout, comparing progress with the plan and taking corrective action; (2) the activities overlap and repeat (especially in Agile) instead of running strictly one after another; (3) analysis (what) and design (how) are separate, and implementation is more than setting up an environment. 'STLC' is a common industry label, not an ISTQB term: use the ISTQB names in the exam.",
          "في CTFL v4.0 عملية الاختبار 7 مجموعات أنشطة: test planning، وtest monitoring and control، وtest analysis (نختبر إيه)، وtest design (هنختبر إزاي)، وtest implementation (نجهّز الـtestware والبيانات والبيئة)، وtest execution، وtest completion.\n\nالربط:\n- requirement analysis ≈ test analysis.\n- test case design = test design.\n- environment setup جزء من test implementation.\n- closure اسمها في v4.0 ‏test completion.\n\nالناقص في صورة الـ6 مراحل:\n1. الـmonitoring and control شغال طول الوقت، مش مرحلة لوحدها.\n2. الأنشطة بتتداخل وبتتكرر، خصوصًا في Agile، مش ورا بعض بالظبط.\n\nكلمة STLC منتشرة في الشغل والإنترفيوهات، بس مش مصطلح ISTQB. في الامتحان استخدم أسماء ISTQB.",
          key=[kp("Seven activity groups including monitoring & control", "سبع مجموعات أنشطة ومنها monitoring & control", "monitoring", "control", "seven", "7", "سبع"),
               kp("Analysis = what, design = how", "الـanalysis = إيه، والـdesign = إزاي", "what", "how", "analysis", "design"),
               kp("Environment setup belongs to test implementation", "الـenvironment جزء من الـimplementation", "implementation", "environment"),
               kp("Closure is called test completion", "الـclosure اسمها test completion", "completion"),
               kp("Activities overlap and iterate", "الأنشطة بتتداخل ومش ورا بعض", "iterat", "overlap", "parallel", "agile", "تتداخل", "بالتوازي")],
          hint="افتكر فلاش كارد 'Test activities': كام نشاط؟ وأنهي واحد شغال طول الوقت؟", source=SRC_LI1, chapter="CTFL 1.4"))
    add(q("CT-308", "ctfl", "Black-box and white-box at every test level", 3, "mcq", "Beginner",
          "Which statement about black-box and white-box testing is correct according to CTFL v4.0?",
          "أنهي جملة صح عن الـblack-box والـwhite-box حسب CTFL v4.0؟",
          "B — CTFL v4.0 names four test types: functional, non-functional, black-box (specification-based) and white-box (structure-based), and test types can generally be applied at every test level. White-box testing at system level can mean covering API endpoints, menu structure or business-process paths; developers often do it at component level, but it is not limited to them. 'Grey box' is a common industry label, not a CTFL test type. Black-box testing is based on the specification, not on knowing nothing: the tester knows the requirements and behaviour, just not the internal structure.",
          "الإجابة B. CTFL v4.0 فيه 4 test types: functional، وnon-functional، وblack-box، وwhite-box، وبتتعمل في كل المستويات تقريبًا.\n\nالـwhite-box مش للمطورين بس: على مستوى الـsystem ممكن تقيس تغطية الـAPI endpoints أو مسارات البيزنس. والـgrey box اسم منتشر، بس مش test type في الـsyllabus.\n\nوالـblack-box مش معناه إنك مش عارف حاجة: إنت عارف المواصفات والسلوك، بس مش شايف الكود.",
          options=opts("White-box testing is done only by developers, and only at component level.",
                       "Black-box and white-box testing can both be applied at any test level.",
                       "Grey-box testing is one of the four test types defined in CTFL v4.0.",
                       "Black-box testing means the tester knows nothing about the system at all."),
          correct="B", source=SRC_LI1, chapter="CTFL 2.2"))
    add(q("CT-309", "ctfl", "Test types vs test levels vs test techniques", 3, "written", "Intermediate",
          "A 'types of testing' cheat sheet lists: Regression, Exploratory, Usability, System, Smoke. Classify each one in CTFL v4.0 terms (test type, test level or test technique) and explain why mixing them causes confusion in interviews.",
          "ورقة 'أنواع الاختبار' فيها: Regression، وExploratory، وUsability، وSystem، وSmoke. صنّف كل واحد بمصطلحات CTFL v4.0 (test type ولا test level ولا test technique)، وقول ليه الخلط بينهم بيعمل لخبطة في الإنترفيو.",
          "Regression testing is change-related testing (together with confirmation testing): it checks that a change did not break unchanged areas, and it can be done at any level. Exploratory testing is an experience-based test technique (learning, test design and execution at the same time). Usability is a non-functional quality characteristic, so usability testing is non-functional testing, a test type. System testing is a test level (the whole system, end to end). Smoke testing is a small suite on the main functions that decides whether a build is stable enough for deeper testing; it is neither a level nor a technique. Mixing them weakens answers to 'what testing did you do?': a clear answer names the level (system), the type (functional, non-functional, regression) and the techniques (EP/BVA, exploratory) separately.",
          "- Regression: اختبار مرتبط بالتغيير (change-related) زي الـconfirmation testing، وبيتعمل في أي مستوى.\n- Exploratory: تكنيك قائم على الخبرة (experience-based technique).\n- Usability: خاصية جودة non-functional، يعني test type.\n- System: مستوى اختبار (test level).\n- Smoke: مجموعة اختبارات سريعة على الوظائف الأساسية، بنقرر بيها هل الـbuild يستاهل نكمّل اختباره. مش مستوى ومش تكنيك.\n\nفي الإنترفيو، لما يسألوك 'عملت testing إيه؟' قول المستوى والنوع والتكنيك كل واحد لوحده، مثلًا: 'system testing، functional وregression، بـEP وBVA وexploratory sessions'.",
          key=[kp("Regression: change-related test type, any level", "الـregression نوع مرتبط بالتغيير", "change", "regression", "تغيير"),
               kp("Exploratory: experience-based technique", "الـexploratory تكنيك قائم على الخبرة", "technique", "experience", "تكنيك", "خبرة"),
               kp("Usability: non-functional test type", "الـusability نوع non-functional", "non-functional", "nonfunctional", "quality characteristic"),
               kp("System: test level", "الـsystem مستوى", "level", "مستوى"),
               kp("Smoke: quick check that the build is testable", "الـsmoke فحص سريع إن الـbuild ينفع يتختبر", "build", "stable", "main function", "smoke")],
          hint="اسأل نفسك لكل كلمة: ده بيقول فين بنختبر، ولا إيه اللي بنتأكد منه، ولا إزاي بنصمم الحالات؟", source=SRC_LI1, chapter="CTFL 2.2"))
    add(q("CT-404", "ctfl", "Verification and validation are not 'static vs dynamic'", 4, "mcq", "Intermediate",
          "Which statement about verification and validation is correct?",
          "أنهي جملة صح عن الـverification والـvalidation؟",
          "B — Verification checks a work product against specified requirements ('built right'); validation checks it against stakeholders' needs and intended use ('right product'). The difference is the reference you compare against, not whether code runs. A requirements review with users is validation without running code, and a system test against the specification is verification done dynamically. The CTFL v4.0 syllabus notes that static testing can be applied for both verification and validation.",
          "الإجابة B. الفرق بين الـverification والـvalidation في المرجع اللي بتقارن بيه، مش في إن الكود شغال ولا لأ:\n- verification: هل الحاجة مطابقة للمواصفات المكتوبة؟\n- validation: هل بتلبّي احتياج المستخدم فعلًا؟\n\nمراجعة user stories مع المستخدمين validation من غير ما كود يشتغل. والـsystem test ضد المواصفات verification وهو dynamic. والـsyllabus بيقول إن الـstatic testing ينفع للاتنين.",
          options=opts("Verification is always static and validation is always dynamic.",
                       "Reviewing user stories with users to check they meet the users' needs is validation.",
                       "Validation can only start after coding is finished and a build exists.",
                       "Verification is done only by QA, and validation is done only by end users."),
          correct="B", source=SRC_LI1, chapter="CTFL 1.1 / 3.1"))

    # ================================================================ Post 2 — SQL PDF (SQL Server focus)
    add(q("SQL-2105", "sql", "UNIQUE and NULL (SQL Server vs other engines)", 21, "mcq", "Intermediate",
          "In SQL Server, customers.email has a UNIQUE constraint and allows NULL. Two customers sign up without an email (NULL). What happens on the second insert?",
          "في SQL Server، العمود customers.email عليه UNIQUE constraint وبيقبل NULL. اتنين عملاء سجّلوا من غير إيميل (NULL). إيه اللي هيحصل في تاني insert؟",
          "B — Microsoft's documentation states that a UNIQUE constraint allows NULL, but only one NULL per column, because SQL Server treats NULLs as duplicates for uniqueness. Other engines differ: MySQL, PostgreSQL and SQLite accept many NULLs in a UNIQUE column (executed here in SQLite: two NULL emails are accepted, a duplicate real email is rejected). In SQL Server, a filtered unique index (… WHERE email IS NOT NULL) enforces uniqueness only for real values. Test idea for an optional-but-unique field: two sign-ups without the value and two with the same value, with the expected result taken from the requirement, not from the DBMS default.",
          "الإجابة B. في SQL Server، الـUNIQUE constraint بيقبل NULL مرة واحدة بس في العمود، لأنه بيعتبر الـNULLs مكررة. ده مكتوب في docs مايكروسوفت.\n\nفي MySQL وPostgreSQL وSQLite الوضع مختلف: ينفع أكتر من NULL. جربناها على SQLite: اتنين NULL اتقبلوا، والإيميل الحقيقي المكرر اترفض.\n\nلو عايز في SQL Server تسمح بأكتر من NULL وتمنع تكرار القيم الحقيقية، استخدم filtered unique index بشرط WHERE email IS NOT NULL.\n\nملف الـSQL في البوست التاني بيقول 'NULL واحدة في أغلب قواعد البيانات'، وده صح لـSQL Server بس.\n\nفكرة اختبار: سجّل اتنين من غير إيميل، واتنين بنفس الإيميل، وخد النتيجة المتوقعة من المتطلب مش من سلوك الـDBMS.",
          options=opts("Both rows are accepted because NULL never equals NULL in SQL Server.",
                       "The second insert fails: a single-column UNIQUE constraint allows one NULL.",
                       "SQL Server silently converts the second NULL to an empty string.",
                       "Every DBMS ignores UNIQUE for NULL values, so any number of NULLs is always allowed."),
          correct="B", source=SRC_LI2_DOC, chapter="SQL Server constraints"))
    add(q("SQL-2201", "sql", "UNION vs UNION ALL (and ordering)", 22, "sql", "Beginner",
          "List the distinct product ids bought in order 101 or order 103 using UNION, sorted ascending. Then say what UNION ALL would return and why you still need ORDER BY.",
          "هات الـproduct ids المختلفة اللي اتشترت في الأوردر 101 أو 103 باستخدام UNION، ومترتبة تصاعدي. وبعدين قول UNION ALL هيرجّع إيه، وليه لسه محتاج ORDER BY.",
          "SELECT product_id FROM order_items WHERE order_id = 101 UNION SELECT product_id FROM order_items WHERE order_id = 103 ORDER BY product_id;\nResult: 1, 3. UNION removes duplicate rows; UNION ALL keeps them and returns 1, 3, 3 (product 3 is in both orders). Neither guarantees an order: duplicates may be removed by sorting or by hashing, so only an ORDER BY on the final result guarantees the order. UNION ALL is cheaper when duplicates are impossible or wanted. Both inputs need the same number of columns with compatible types.",
          "النتيجة 1 و3. الـUNION بيشيل الصفوف المكررة، والـUNION ALL بيسيبها، فهيرجّع 1 و3 و3 لأن المنتج 3 موجود في الأوردرين.\n\nالاتنين مش بيضمنوا ترتيب. ملف الـSQL في البوست التاني بيقول إن UNION 'بيرتب النتيجة أوتوماتيك'، وده غلط: الـORDER BY في الآخر بس هو اللي بيضمن الترتيب.\n\nاستخدم UNION ALL لما التكرار مستحيل أو مطلوب، لأنه أرخص. وفي الحالتين لازم عدد الأعمدة يبقى واحد وأنواعها متوافقة.",
          expected=[["product_id"], [1], [3]],
          solution="SELECT product_id FROM order_items WHERE order_id = 101 UNION SELECT product_id FROM order_items WHERE order_id = 103 ORDER BY product_id;",
          source=SRC_LI2_SQL, chapter="SQL set operators"))
    add(q("SQL-2202", "sql", "TOP or LIMIT without ORDER BY", 22, "mcq", "Beginner",
          "A test script checks the 'latest 3 products' with SELECT TOP 3 * FROM products; (SQL Server) and compares the rows with a saved file. It passes for weeks, then fails after a server restart with the same data. What is the most likely cause?",
          "سكريبت اختبار بيجيب 'آخر 3 منتجات' بـSELECT TOP 3 * FROM products; في SQL Server، وبيقارن الصفوف بملف متخزن. فضل ينجح أسابيع، وبعد restart للسيرفر فشل مع إن البيانات زي ما هي. إيه السبب الأرجح؟",
          "B — SQL Server guarantees the order of a result only when the query has ORDER BY, and Microsoft's documentation recommends always using ORDER BY with TOP. A table has no 'first' or 'last' rows by itself, so 'latest 3' needs a column that defines latest, for example ORDER BY created_at DESC, id DESC (the id breaks ties). Equivalents: LIMIT 3 in SQLite, MySQL and PostgreSQL; OFFSET 0 ROWS FETCH NEXT 3 ROWS ONLY in SQL Server 2012+. As a tester, treat a query without ORDER BY as an unstable oracle that makes tests flaky.",
          "الإجابة B. من غير ORDER BY مفيش ترتيب مضمون، ومايكروسوفت بتنصح تستخدم ORDER BY دايمًا مع TOP. الجدول ملوش 'أول' و'آخر' لوحده.\n\nعشان كده 'آخر 3 منتجات' لازم يتعرّف بعمود، مثلًا ORDER BY created_at DESC, id DESC، والـid هنا عشان يفصل لو فيه نفس الوقت.\n\nالبدائل: LIMIT 3 في SQLite وMySQL، وOFFSET 0 ROWS FETCH NEXT 3 ROWS ONLY في SQL Server.\n\nكـtester: أي query من غير ORDER BY تعتبر oracle مش ثابت، وممكن تعمل flaky test.",
          options=opts("TOP returns random rows on purpose, to spread the read load across data pages.",
                       "Without ORDER BY the row order is not guaranteed, so TOP 3 may change.",
                       "The restart corrupted the table, so some of the newest rows were silently lost.",
                       "TOP only works together with GROUP BY, so without it the result is undefined."),
          correct="B", source=SRC_LI2_DOC, chapter="SQL basics"))
    add(q("SQL-2302", "sql", "NOT IN and NULL", 23, "mcq", "Intermediate",
          "In the training database, SELECT name FROM customers WHERE id NOT IN (SELECT customer_id FROM orders); returns Mona. Guest checkout is added, so some orders get customer_id = NULL. What does the same query return then, and what should you use instead?",
          "في قاعدة التدريب، الاستعلام ده بيرجّع Mona: SELECT name FROM customers WHERE id NOT IN (SELECT customer_id FROM orders); اتضاف guest checkout، فبقى فيه أوردرات customer_id بتاعها NULL. ساعتها نفس الاستعلام هيرجّع إيه؟ ونستخدم إيه بداله؟",
          "B — id NOT IN (1, 2, NULL) means id <> 1 AND id <> 2 AND id <> NULL. The last comparison is UNKNOWN, so the whole condition is never TRUE and no rows come back. Executed in SQLite on the training data: adding a NULL to the subquery (… UNION ALL SELECT NULL) makes NOT IN return 0 rows, while NOT EXISTS (SELECT 1 FROM orders o WHERE o.customer_id = c.id) still returns Mona. A positive IN is not affected the same way (it still returns Nour and Ali). This, not speed, is the IN/EXISTS difference worth mentioning in interviews.",
          "الإجابة B. id NOT IN (1, 2, NULL) معناها id <> 1 AND id <> 2 AND id <> NULL. آخر مقارنة نتيجتها UNKNOWN، فالشرط كله عمره ما هيبقى TRUE، ومش هيرجع ولا صف.\n\nجربناها على SQLite: لما ضفنا NULL للـsubquery، الـNOT IN رجّع 0 صفوف، والـNOT EXISTS لسه بيرجّع Mona. والـIN العادي مش بيتأثر بنفس الشكل، ولسه بيرجّع Nour وAli.\n\nده الفرق المهم بين IN وEXISTS اللي تقوله في الإنترفيو، مش موضوع السرعة.",
          example="-- Run one line at a time in lab/sql_console.py\nSELECT name FROM customers WHERE id NOT IN (SELECT customer_id FROM orders);\nSELECT name FROM customers WHERE id NOT IN (SELECT customer_id FROM orders UNION ALL SELECT NULL);\nSELECT c.name FROM customers c WHERE NOT EXISTS (SELECT 1 FROM orders o WHERE o.customer_id = c.id);",
          options=opts("Still Mona: NOT IN ignores NULLs in the subquery, so nothing changes.",
                       "No rows; NOT EXISTS (or LEFT JOIN … IS NULL) still returns Mona.",
                       "All three customers, because NULL matches no customer id at all.",
                       "An error, because NOT IN cannot compare a customer id with NULL values."),
          correct="B", source=SRC_LI2_SQL, chapter="SQL NULL"))
    add(q("SQL-2303", "sql", "Self join: employees earning more than their manager", 23, "mcq", "Intermediate",
          "Table emp(id, name, salary, manager_id) contains (1, Hana, 50000, NULL), (2, Omar, 40000, 1), (3, Salma, 60000, 1) and (4, Youssef, 45000, 2). How many rows does this self join return?\nSELECT e.name, m.name AS manager FROM emp e JOIN emp m ON m.id = e.manager_id WHERE e.salary > m.salary;",
          "الجدول emp(id, name, salary, manager_id) فيه: (1, Hana, 50000, NULL)، و(2, Omar, 40000, 1)، و(3, Salma, 60000, 1)، و(4, Youssef, 45000, 2). الـself join ده هيرجّع كام صف؟\nSELECT e.name, m.name AS manager FROM emp e JOIN emp m ON m.id = e.manager_id WHERE e.salary > m.salary;",
          "B — 2 rows. Compare every employee with their own manager: Omar 40000 < Hana 50000 (no); Salma 60000 > Hana 50000 (yes); Youssef 45000 > Omar 40000 (yes). Hana has no manager, so the inner join drops her. Executed in SQLite with the setup in the example. Tester habit: work out the expected result row by row before trusting a sample output — the SQL PDF in the second LinkedIn post shows one row for the same pattern, although its own sample data produces two.",
          "الإجابة B: صفين. قارن كل موظف بمديره هو:\n- Omar ‏40000 أقل من Hana ‏50000، فمش هيظهر.\n- Salma ‏60000 أكبر من Hana ‏50000، فهتظهر.\n- Youssef ‏45000 أكبر من Omar ‏40000، فهيظهر.\n- Hana ملهاش مدير، والـINNER JOIN بيشيلها.\n\nجربناها على SQLite بالـsetup اللي في المثال.\n\nعادة مهمة للـtester: احسب النتيجة المتوقعة صف صف بنفسك قبل ما تصدق أي output جاهز. ملف الـSQL في البوست التاني عارض صف واحد بس لنفس السؤال، مع إن البيانات بتاعته نفسها بتطلّع صفين.",
          example="CREATE TABLE emp(id INT PRIMARY KEY, name VARCHAR(30), salary INT, manager_id INT);\nINSERT INTO emp VALUES (1,'Hana',50000,NULL),(2,'Omar',40000,1),(3,'Salma',60000,1),(4,'Youssef',45000,2);\nSELECT e.name, m.name AS manager FROM emp e JOIN emp m ON m.id = e.manager_id WHERE e.salary > m.salary;",
          options=opts("1 row (Salma)", "2 rows (Salma and Youssef)", "3 rows (Omar, Salma and Youssef)", "0 rows: a table cannot be joined to itself"),
          correct="B", source=SRC_LI2_RUN, chapter="SQL joins"))
    add(q("SQL-2402", "sql", "Can TRUNCATE be rolled back?", 24, "mcq", "Intermediate",
          "In SQL Server you run BEGIN TRAN; TRUNCATE TABLE cart_items; ROLLBACK; and then SELECT COUNT(*) FROM cart_items;. What do you see?",
          "في SQL Server شغّلت BEGIN TRAN; TRUNCATE TABLE cart_items; ROLLBACK; وبعدين SELECT COUNT(*) FROM cart_items;. هتشوف إيه؟",
          "B — Microsoft's TRUNCATE TABLE documentation states that a truncate can be rolled back within a transaction and shows an example. TRUNCATE logs page deallocations instead of individual rows, which is why it is fast, but it is still transactional in SQL Server (and PostgreSQL). MySQL differs: TRUNCATE causes an implicit commit, so it cannot be rolled back there, and Oracle behaves the same way. So 'TRUNCATE cannot be rolled back' is a MySQL/Oracle fact, not a universal one. Not executed in this environment (SQLite has no TRUNCATE): confirm it on your disposable SQL Server database during D024-B03 and record the actual result.",
          "الإجابة B. في SQL Server، الـTRUNCATE جوه transaction بيترجع مع الـROLLBACK، ودي مكتوبة في docs مايكروسوفت ومعاها مثال.\n\nالـTRUNCATE سريع لأنه بيسجّل الصفحات اللي اتشالت مش كل صف لوحده، بس برضه transactional في SQL Server وPostgreSQL.\n\nفي MySQL الوضع مختلف: الـTRUNCATE بيعمل implicit commit، فمينفعش يترجع، وOracle نفس الحكاية. يعني جملة 'TRUNCATE مبيترجعش' اللي في ملف البوست التاني صح لـMySQL بس، مش قاعدة عامة.\n\nمجربناهاش هنا لأن SQLite مفيهوش TRUNCATE. جربها بنفسك على قاعدة SQL Server تجريبية في D024-B03، واكتب النتيجة الفعلية.",
          options=opts("0 rows: TRUNCATE can never be rolled back, even inside a transaction.",
                       "The original rows: a TRUNCATE inside a transaction is rolled back.",
                       "An error: TRUNCATE is not allowed inside SQL Server transactions.",
                       "Half of the rows, because TRUNCATE is minimally logged and only partly undone."),
          correct="B", source=SRC_LI2_DOC, chapter="SQL Server transactions"))
    add(q("SQL-2403", "sql", "NOLOCK, dirty reads and deadlocks", 24, "written", "Advanced",
          "A developer suggests adding WITH (NOLOCK) to the queries your test suite uses to verify order totals, 'so they never block'. What can go wrong, and what would you suggest instead?",
          "مطوّر بيقترح نضيف WITH (NOLOCK) على الاستعلامات اللي الـtest suite بتتأكد بيها من إجمالي الأوردرات، 'عشان متتقفلش أبدًا'. إيه اللي ممكن يبوظ؟ وتقترح إيه بداله؟",
          "NOLOCK is the same as READ UNCOMMITTED for that table: the query can read changes that are not committed yet and may be rolled back (dirty reads), and while data moves during a scan it can miss rows or read the same row twice. A verification query that uses it can pass or fail for reasons unrelated to the product, which makes it a flaky oracle. Prefer the default READ COMMITTED; if readers must not block writers, ask about READ COMMITTED SNAPSHOT or SNAPSHOT isolation (row versioning), which return consistent committed data. Against deadlocks: keep transactions short, access tables in the same order, index the filter columns, and let the client retry when SQL Server chooses it as the deadlock victim (error 1205).",
          "الـNOLOCK هو نفسه READ UNCOMMITTED على الجدول ده:\n- ممكن تقرا بيانات لسه متعملهاش commit وممكن تترجع (dirty read).\n- ولو البيانات بتتحرك وقت الـscan، ممكن صفوف تضيع أو تتقري مرتين.\n\nيعني query التحقق ممكن تنجح أو تفشل لأسباب ملهاش علاقة بالمنتج، وده flaky oracle.\n\nالبديل: خليك على READ COMMITTED الافتراضي. ولو محتاج القراءة متتقفلش بسبب الكتابة، اسأل عن READ COMMITTED SNAPSHOT أو SNAPSHOT isolation، ودول بيدّوك بيانات متعملها commit ومتسقة.\n\nوللـdeadlocks: خلي الـtransactions قصيرة، وادخل على الجداول بنفس الترتيب، واعمل index على أعمدة البحث، وخلي الـclient يعيد المحاولة لما SQL Server يختاره deadlock victim (error 1205).\n\nملف البوست التاني بيقترح NOLOCK كحل للـdeadlocks من غير ما يحذر من المخاطر دي.",
          key=[kp("NOLOCK = READ UNCOMMITTED", "NOLOCK زي READ UNCOMMITTED", "read uncommitted", "readuncommitted", "uncommitted"),
               kp("Dirty reads of data that may be rolled back", "dirty read لبيانات ممكن تترجع", "dirty", "rolled back", "rollback"),
               kp("Missing or double-read rows", "صفوف تضيع أو تتقري مرتين", "missing", "twice", "double", "skip", "مرتين"),
               kp("Flaky verification / wrong oracle", "نتيجة اختبار مش ثابتة", "flaky", "wrong", "inconsistent", "مش ثابتة"),
               kp("Alternative: READ COMMITTED or snapshot isolation", "البديل READ COMMITTED أو snapshot", "snapshot", "read committed", "rcsi", "versioning")],
          hint="فكّر: لو قريت أوردر لسه متعملهوش commit، وبعدين اترجع، الـtest بتاعك قارن بإيه؟", source=SRC_LI2_DOC, chapter="SQL Server transactions"))
    add(q("SQL-2502", "sql", "IN vs EXISTS", 25, "mcq", "Intermediate",
          "Which statement about IN and EXISTS is accurate?",
          "أنهي جملة دقيقة عن IN وEXISTS؟",
          "B — IN with a subquery and EXISTS are both semi-joins, and optimizers such as SQL Server's often produce the same plan for them, so 'EXISTS is always faster' is not a rule: check the execution plan instead of memorising it. EXISTS only answers true or false (it returns no values), and IN also accepts a literal list. The difference that changes results is NOT IN with a NULL in the subquery, which returns no rows, while NOT EXISTS behaves as expected (see SQL-2302).",
          "الإجابة B. الـIN مع subquery والـEXISTS الاتنين semi-join، وكتير الـoptimizer بيعملهم نفس الـplan، فجملة 'EXISTS أسرع دايمًا' مش قاعدة. شوف الـexecution plan بدل ما تحفظها.\n\nالـEXISTS بيرد بـtrue أو false بس ومش بيرجّع قيم، والـIN بيقبل كمان list ثابتة.\n\nالفرق اللي بيغيّر النتيجة فعلًا هو NOT IN لما الـsubquery فيها NULL: مش بيرجع ولا صف، والـNOT EXISTS بيشتغل صح. راجع SQL-2302.",
          options=opts("EXISTS is always faster than IN, so every IN should be rewritten as EXISTS in reviews.",
                       "Plans for IN and EXISTS are often the same; NOT IN vs NOT EXISTS differs with NULLs.",
                       "IN cannot be used with a subquery; it accepts only a fixed list of literal values.",
                       "EXISTS returns the values found by the subquery, so it can be used in the SELECT list."),
          correct="B", source=SRC_LI2, chapter="SQL subqueries"))
    add(q("SQL-2503", "sql", "ROW_NUMBER vs RANK vs DENSE_RANK", 25, "sql", "Intermediate",
          "For every row in order_items show order_id, product_id, unit_price and three numbers ordered by unit_price ascending: ROW_NUMBER (break ties by order_id, then product_id), RANK and DENSE_RANK. Sort the output the same way.",
          "لكل صف في order_items اعرض order_id وproduct_id وunit_price، وتلات أرقام مترتبين بـunit_price تصاعدي: ROW_NUMBER (لو فيه تساوي رتّب بـorder_id وبعدين product_id)، وRANK، وDENSE_RANK. ورتّب الناتج بنفس الطريقة.",
          "SELECT order_id, product_id, unit_price, ROW_NUMBER() OVER (ORDER BY unit_price, order_id, product_id) AS row_num, RANK() OVER (ORDER BY unit_price) AS rnk, DENSE_RANK() OVER (ORDER BY unit_price) AS dense_rnk FROM order_items ORDER BY unit_price, order_id, product_id;\nResult (executed): (101, 3, 15 → 1, 1, 1), (103, 3, 15 → 2, 1, 1), (101, 1, 45 → 3, 3, 2), (102, 2, 250 → 4, 4, 3). ROW_NUMBER numbers every row uniquely, so ties need a unique tie-breaker or the numbering can change between runs. RANK gives ties the same rank and then skips (1, 1, 3, 4). DENSE_RANK gives ties the same rank without gaps (1, 1, 2, 3); use it for 'Nth highest distinct value'. There is no general speed difference between RANK and DENSE_RANK: choose by meaning. These window functions work in SQL Server and in SQLite 3.25+.",
          "النتيجة (اتنفذت على SQLite):\n- 101/3 بسعر 15: ‏1، 1، 1\n- 103/3 بسعر 15: ‏2، 1، 1\n- 101/1 بسعر 45: ‏3، 3، 2\n- 102/2 بسعر 250: ‏4، 4، 3\n\nالـROW_NUMBER بيدي رقم مختلف لكل صف حتى لو القيم متساوية، فلازم تحط tie-breaker فريد، وإلا الترقيم ممكن يتغير من تشغيل للتاني.\n\nالـRANK بيدي المتساويين نفس الرقم وبعدين يقفز (1، 1، 3، 4). والـDENSE_RANK بيديهم نفس الرقم من غير قفزة (1، 1، 2، 3)، وده اللي تستخدمه في 'تاني أعلى قيمة مختلفة'.\n\nملف البوست التاني بيقول إن DENSE_RANK أسرع من RANK، وده ملوش أساس. اختار حسب المعنى اللي محتاجه.",
          expected=[["order_id", "product_id", "unit_price", "row_num", "rnk", "dense_rnk"],
                    [101, 3, 15, 1, 1, 1], [103, 3, 15, 2, 1, 1], [101, 1, 45, 3, 3, 2], [102, 2, 250, 4, 4, 3]],
          solution="SELECT order_id, product_id, unit_price, ROW_NUMBER() OVER (ORDER BY unit_price, order_id, product_id) AS row_num, RANK() OVER (ORDER BY unit_price) AS rnk, DENSE_RANK() OVER (ORDER BY unit_price) AS dense_rnk FROM order_items ORDER BY unit_price, order_id, product_id;",
          source=SRC_LI2_SQL, chapter="SQL window functions"))
    add(q("SQL-2504", "sql", "Age from date of birth: a boundary bug", 25, "mcq", "Advanced",
          "Sign-up requires age 18 or more. The backend computes age as DATEDIFF(DAY, dob, today) / 365 (integer division). Today is 2026-12-16 and a user born on 2008-12-20 signs up. What happens?",
          "التسجيل محتاج السن يكون 18 أو أكتر. الـbackend بيحسب السن كده: DATEDIFF(DAY, dob, today) / 365 (قسمة صحيحة). النهارده 2026-12-16، ومستخدم مولود 2008-12-20 بيسجّل. إيه اللي هيحصل؟",
          "B — From 2008-12-20 to 2026-12-16 there are 6570 days (computed in Python and SQLite), and 6570 / 365 = 18 exactly, because the four leap days (2012, 2016, 2020, 2024) push the count up. The user turns 18 only on 2026-12-20, so everyone born from 2008-12-17 to 2008-12-20 is accepted early. DATEDIFF(YEAR, dob, today) is also wrong on its own: it counts year boundaries crossed (2026 − 2008 = 18) whatever the month and day. Correct logic: take the year difference and subtract 1 if this year's birthday has not happened yet (in SQL Server: DATEADD(YEAR, years, dob) > today); in MySQL, TIMESTAMPDIFF(YEAR, dob, CURDATE()). Test with boundary values around the 18th birthday (the day before, the day itself, the day after) and a 29 February birthday.",
          "الإجابة B. من 2008-12-20 لـ2026-12-16 فيه 6570 يوم (حسبناها بـPython وSQLite)، و6570 على 365 = 18 بالظبط، لأن 4 أيام كبيسة (2012 و2016 و2020 و2024) زودت العدد. المستخدم هيكمّل 18 سنة يوم 2026-12-20 بس، يعني أي حد مولود من 2008-12-17 لـ2008-12-20 هيتقبل قبل معاده.\n\nوDATEDIFF(YEAR, dob, today) لوحده غلط برضه، لأنه بيعد حدود السنين (2026 − 2008 = 18) من غير ما يبص على الشهر واليوم.\n\nالصح: احسب فرق السنين، واطرح 1 لو عيد الميلاد لسه مجاش السنة دي. وفي MySQL استخدم TIMESTAMPDIFF(YEAR, dob, CURDATE()).\n\nملف البوست التاني بيقول إن DATEDIFF على 365 'دقيق'، وده غلط.\n\nحالات الاختبار: BVA حوالين عيد الميلاد الـ18 (اليوم اللي قبله، ونفس اليوم، واللي بعده)، وحد مولود يوم 29 فبراير.",
          options=opts("Rejected correctly: the formula gives 17, the user's real age.",
                       "Accepted: 6570 days / 365 = 18, though the user turns 18 only on 2026-12-20.",
                       "Accepted only because 2026 is a leap year with 366 days in it.",
                       "The formula is exact, so only the time zone affects the result."),
          correct="B", source=SRC_LI2 + "; day counts computed in Python and SQLite; DATEDIFF semantics from Microsoft Learn", chapter="SQL dates"))
    add(q("SQL-2505", "sql", "Clustered vs non-clustered index (SQL Server)", 25, "written", "Intermediate",
          "Explain clustered and non-clustered indexes in SQL Server, and give two ways indexes matter to a tester.",
          "اشرح الـclustered والـnon-clustered index في SQL Server، واذكر طريقتين الـindexes بتفرق فيهم مع الـtester.",
          "A clustered index stores the table's rows in the leaf level of the index, ordered by the index key, so a table can have only one; a PRIMARY KEY creates a clustered index by default when the table has none. A non-clustered index is a separate structure that holds the key plus a row locator; a table can have many, and a UNIQUE constraint creates one by default. Neither is 'always faster': a non-clustered index that covers the query can beat a clustered scan, and every index adds work to INSERT, UPDATE and DELETE. For testers: (1) index order never guarantees result order, only ORDER BY does; (2) performance tests need realistic data volumes and should compare execution plans (seek vs scan) before and after a change; (3) a unique index is a data-integrity rule you can test (a duplicate insert must fail).",
          "- الـclustered index: صفوف الجدول نفسها متخزنة في آخر مستوى من الـindex ومترتبة بالمفتاح، فمينفعش غير واحد في الجدول. والـPRIMARY KEY بيعمل clustered index افتراضيًا لو مفيش واحد.\n- الـnon-clustered index: هيكل منفصل فيه المفتاح ومؤشر للصف (row locator)، وينفع كذا واحد. والـUNIQUE constraint بيعمل واحد منهم افتراضيًا.\n\nمفيش واحد 'أسرع دايمًا': non-clustered index بيغطي الـquery ممكن يكون أسرع من scan على الـclustered. وكل index بيزود شغل على INSERT وUPDATE وDELETE.\n\nللـtester:\n1. ترتيب الـindex مش بيضمن ترتيب النتيجة، الـORDER BY بس هو اللي بيضمنه.\n2. اختبار الأداء محتاج حجم بيانات واقعي، وقارن الـexecution plan (seek ولا scan) قبل التغيير وبعده.\n3. الـunique index قاعدة لسلامة البيانات وتقدر تختبرها: الـinsert المكرر لازم يفشل.",
          key=[kp("Clustered: rows stored in key order, one per table", "الـclustered: الصفوف نفسها بترتيب المفتاح، وواحد بس", "one per table", "only one", "rows", "leaf", "واحد"),
               kp("Non-clustered: separate structure with row locator, many allowed", "الـnon-clustered هيكل منفصل وفيه مؤشر، وينفع كذا واحد", "pointer", "locator", "separate", "many", "منفصل"),
               kp("PK → clustered by default; UNIQUE → non-clustered", "الـPK افتراضيًا clustered والـUNIQUE non-clustered", "primary key", "default", "unique", "افتراضي"),
               kp("Faster reads, slower writes", "بتسرّع القراءة وتبطّأ الكتابة", "insert", "update", "write", "slow", "الكتابة"),
               kp("Tester angle: ORDER BY, execution plan, realistic volume", "زاوية الـtester", "order by", "plan", "volume", "seek", "scan")],
          source=SRC_LI2, chapter="SQL Server indexes"))
    return Q


# Appended after FLASHCARDS_V2, so ids continue at FC-052. Append-only: never reorder.
FLASHCARDS_V3 = [
    ("'STLC' vs the CTFL test process", "'STLC' is an industry label. CTFL v4.0: planning, monitoring & control (throughout), analysis (what), design (how), implementation (incl. environment), execution, completion (not 'closure').", "الـSTLC اسم شائع، والـISTQB ليه 7 أنشطة.", "ctfl"),
    ("Types vs levels vs techniques", "Level = where (component … acceptance). Type = what you check (functional, non-functional, black-box, white-box; plus confirmation and regression). Technique = how you design tests (EP, BVA, exploratory…).", "فين، وإيه، وإزاي.", "ctfl"),
    ("Is white-box testing only for developers?", "No. Black-box and white-box testing can be applied at any test level (e.g., API-endpoint or menu coverage at system level).", "الـwhite-box في كل المستويات.", "ctfl"),
    ("Verification/validation = static/dynamic?", "No. The difference is the reference: the specification (verification) vs users' needs (validation). Reviews and test runs can serve either.", "الفرق في المرجع، مش في تشغيل الكود.", "ctfl"),
    ("CTFL v4.0 black-box techniques", "EP, BVA, decision table testing and state transition testing. Use case testing was dropped in v4.0; pairwise is not part of Foundation Level.", "4 تكنيكات بس في v4.0.", "ctfl"),
    ("UNIQUE + NULL", "SQL Server: only one NULL per UNIQUE column (use a filtered unique index for many). MySQL, PostgreSQL, SQLite: many NULLs allowed.", "SQL Server بيقبل NULL واحدة بس.", "sql"),
    ("Can TRUNCATE be rolled back?", "SQL Server and PostgreSQL: yes, inside a transaction. MySQL and Oracle: no, it commits implicitly.", "بيختلف حسب الـDBMS.", "sql"),
    ("Row order without ORDER BY?", "Never guaranteed: not for UNION, TOP, LIMIT or a 'last 3 rows' query. Add ORDER BY with a unique tie-breaker.", "مفيش ترتيب من غير ORDER BY.", "sql"),
    ("NOT IN + NULL", "x NOT IN (1, 2, NULL) is never TRUE, so no rows. Use NOT EXISTS or LEFT JOIN … IS NULL.", "NULL واحدة بتخلي NOT IN ميرجّعش ولا صف.", "sql"),
    ("ROW_NUMBER vs RANK vs DENSE_RANK on ties", "Values 15, 15, 45, 250 → ROW_NUMBER 1, 2, 3, 4 · RANK 1, 1, 3, 4 · DENSE_RANK 1, 1, 2, 3.", "التساوي هو اللي بيفرق بينهم.", "sql"),
    ("Age from date of birth", "Not days / 365, and not DATEDIFF(YEAR, …) alone: subtract 1 if this year's birthday hasn't come yet. Test around the birthday and 29 February.", "اطرح سنة لو عيد الميلاد لسه مجاش.", "sql"),
    ("WITH (NOLOCK)", "Same as READ UNCOMMITTED: dirty reads, missed or double-read rows. Keep it out of test oracles; prefer READ COMMITTED or snapshot isolation.", "بتقرا بيانات ممكن تترجع.", "sql"),
    ("MySQL → SQL Server", "LIMIT → TOP / OFFSET … FETCH · IFNULL → ISNULL or COALESCE · AUTO_INCREMENT → IDENTITY · BINARY → COLLATE …_CS_AS · OPTIMIZE TABLE → ALTER INDEX REBUILD/REORGANIZE.", "ترجمة الـsyntax لـSQL Server.", "sql"),
    ("Running total", "SUM(x) OVER (ORDER BY …) gives a running total; SUM(x) OVER () repeats the grand total on every row.", "الـORDER BY جوه OVER هو اللي بيعمل running total.", "sql"),
]
