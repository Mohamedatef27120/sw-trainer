"""Question set v4 for SW Trainer: gaps found in the Egypt job-market review (2026-12-17).

reports/JOB_MARKET_EGYPT.md counted which skills 25 recent Egyptian testing listings name.
The curriculum already covers most of them; the question bank and the practice tasks had no
material on defect trackers (Jira), mobile web testing, cross-browser checks, the 2020 Daily
Scrum, or honest CV and portfolio work. This file adds that material.

Rules kept here:
- Facts come from primary sources, checked on 2026-12-17: CTFL v4.0.1 (sections 1.4.1, 4.5, 5.5),
  the ISTQB Mobile Application Testing syllabus v1.0 (2019), the 2020 Scrum Guide, Chrome
  DevTools documentation, RFC 5789 / RFC 9110 and Atlassian's own issue tracker.
- Career answers are coaching guidance written for SW Trainer, labelled as such.
- Nothing here describes ShopLab's seeded defects or claims an execution result.
- The practice tasks are supplementary: they sit inside existing blocks and add no hours.

Imported by seed_bank.py; question version "seed-4"; ids encode the curriculum day.
"""

SRC_CTFL = "Authored for SW Trainer — CTFL v4.0.1 (2024-09-15), sections 4.5 and 5.5"
SRC_JIRA = ("Authored for SW Trainer — CTFL v4.0.1 section 5.5; Jira facts from Atlassian's issue tracker "
            "(JRASERVER-5500 'Severity field is not a default field') and Atlassian Community answers, checked 2026-12-17")
SRC_MOBILE = ("Authored for SW Trainer — ISTQB Mobile Application Testing syllabus v1.0 (2019), sections 2.1, 2.2, 2.3 and 4.3.1; "
              "Chrome DevTools documentation 'Simulate mobile devices with device mode' (checked 2026-12-17)")
SRC_COMPAT = "Authored for SW Trainer — reasoning about oracles from CTFL v4.0.1; practice-site rules in docs/PRACTICE_SITES.md"
SRC_SCRUM = "Authored for SW Trainer — The 2020 Scrum Guide (Schwaber & Sutherland), section 'Daily Scrum'"
SRC_CAREER = ("Authored coaching guidance for SW Trainer, based on reports/JOB_MARKET_EGYPT.md (degree and 'equivalent experience' "
              "wording in listings). Not an external standard.")
SRC_PORTFOLIO = ("Authored coaching guidance for SW Trainer. GitHub facts from GitHub Docs: 'Removing sensitive data from a repository' "
                 "(revoke or rotate a pushed secret first) and 'Setting your commit email address' (noreply address), checked 2026-12-17.")


def build(q, kp, opts):
    Q = []
    add = Q.append

    # ================================================================ defect trackers (day 14: CTFL ch.5, defect reports)
    add(q("MN-1402", "manual", "A defect report in a tracker (Jira)", 14, "scenario", "Intermediate",
          "Your team tracks defects in Jira. You observed a failure while running a test case on a practice site. "
          "Which items should the ticket contain according to CTFL v4.0.1 (5.5), and which parts depend on how your team configured Jira?",
          "فريقك بيتابع العيوب على Jira، وإنت لقيت failure وإنت بتنفذ test case على موقع تدريب. "
          "التيكت لازم يبقى فيه إيه حسب CTFL v4.0.1 (5.5)؟ وإيه الأجزاء اللي بتعتمد على طريقة إعداد فريقك لـJira؟",
          "Use the items CTFL v4.0.1 (5.5) lists for a defect report:\n"
          "- a unique identifier (the tracker assigns it) and a title that summarises the anomaly;\n"
          "- the date, the author and their role;\n"
          "- the test object and the test environment (build or version, browser, OS, URL);\n"
          "- the context: the test case being run, the test data, the technique;\n"
          "- a description that lets someone reproduce it: preconditions, numbered steps, logs, screenshots or a recording;\n"
          "- expected and actual results;\n"
          "- severity (impact), priority to fix, status;\n"
          "- references, such as the test case ID.\n\n"
          "Team-specific: the workflow (statuses and transitions), which fields are mandatory, the severity and priority scales, "
          "components and labels. Jira has a built-in Priority field but no built-in Severity field; teams that need severity add it as a custom field. "
          "So ask how your team records impact versus urgency instead of assuming.\n\n"
          "Good habits: search for duplicates first, one failure per ticket, attach the evidence, and keep personal data out of screenshots.",
          "استخدم عناصر الـdefect report اللي في CTFL v4.0.1 (5.5):\n"
          "- رقم مميز (الأداة بتديهوله) وعنوان بيلخص المشكلة.\n"
          "- التاريخ، ومين كتبه ودوره.\n"
          "- الـtest object والبيئة: الـbuild أو الإصدار، والمتصفح، ونظام التشغيل، والـURL.\n"
          "- السياق: الـtest case اللي كنت بتنفذها، والـtest data، والتكنيك.\n"
          "- وصف يخلي أي حد يكرر المشكلة: الشروط المسبقة، وخطوات مترقمة، وlogs أو screenshots أو تسجيل.\n"
          "- الـexpected والـactual.\n"
          "- الـseverity (الأثر)، والـpriority (أولوية الإصلاح)، والـstatus.\n"
          "- مراجع، زي رقم الـtest case.\n\n"
          "الحاجات اللي بتختلف من فريق للتاني: الـworkflow (الحالات والانتقالات)، والحقول الإجبارية، ومقياس الـseverity والـpriority، والـcomponents والـlabels.\n\n"
          "Jira فيه حقل Priority جاهز، لكن مفيهوش حقل Severity جاهز. الفرق اللي محتاجاه بتضيفه كـcustom field. "
          "عشان كده اسأل فريقك بيسجلوا الأثر والاستعجال إزاي، متفترضش.\n\n"
          "عادات كويسة: دوّر على تيكت مكرر الأول، وكل failure في تيكت لوحده، وارفق الدليل، وشيل أي بيانات شخصية من الـscreenshots.",
          key=[kp("Reproducible description: steps, data, environment", "وصف يتكرر: خطوات وبيانات وبيئة", "steps", "reproduc", "environment", "خطوات", "بيئة"),
               kp("Expected vs actual results", "المتوقع والفعلي", "expected", "actual", "متوقع", "فعلي"),
               kp("Severity and priority are separate", "الـseverity غير الـpriority", "severity", "priority"),
               kp("References / traceability to the test case", "ربط بالـtest case", "reference", "test case", "trace", "ربط"),
               kp("Workflow and fields are team-configured (Severity is a custom field in Jira)", "الـworkflow والحقول بيحددها الفريق", "workflow", "custom", "configur", "team", "فريق")],
          hint="ابدأ بقايمة CTFL 5.5، وبعدين فكّر: إيه اللي Jira بيفرضه، وإيه اللي فريقك اختاره؟",
          source=SRC_JIRA, chapter="CTFL 5.5 · Defect tracking"))

    add(q("MN-1403", "manual", "Bug titles a developer understands", 14, "written", "Beginner",
          "Rewrite these vague bug titles for a fictional online shop so a developer understands the problem from the title alone: "
          "(1) 'Login not working' (2) 'Cart bug' (3) 'Error on checkout'.",
          "عندك 3 عناوين bugs مش واضحة لمتجر أونلاين وهمي. اكتبها من تاني بحيث المطور يفهم المشكلة من العنوان لوحده: "
          "(1) 'Login not working' (2) 'Cart bug' (3) 'Error on checkout'.",
          "A good title names where it happens, what happens and under which condition, without vague words ('not working', 'bug', 'issue') or blame. "
          "Examples for a fictional shop:\n"
          "1. 'Login: valid email and password show \"Account locked\" for a newly registered account'\n"
          "2. 'Cart: quantity resets to 1 after page refresh'\n"
          "3. 'Checkout: \"Pay\" button stays disabled after a valid card is entered (Firefox only)'\n\n"
          "Keep it short (the description holds the steps, data and environment) and put one problem in each ticket. "
          "CTFL v4.0.1 (5.5) asks for a title with a short summary of the anomaly; the wording pattern here is common practice, not a standard.",
          "العنوان الكويس بيقول المشكلة فين، وإيه اللي بيحصل، وتحت أنهي شرط، من غير كلام عام زي 'not working' أو 'bug' ومن غير لوم.\n\n"
          "أمثلة لمتجر وهمي:\n"
          "1. 'Login: valid email and password show \"Account locked\" for a newly registered account'\n"
          "2. 'Cart: quantity resets to 1 after page refresh'\n"
          "3. 'Checkout: \"Pay\" button stays disabled after a valid card is entered (Firefox only)'\n\n"
          "خليه قصير، لأن الخطوات والبيانات والبيئة مكانهم الوصف، وكل مشكلة في تيكت لوحدها. "
          "CTFL v4.0.1 (5.5) بيطلب عنوان فيه ملخص قصير للمشكلة، أما الصيغة دي فعُرف شائع مش standard.",
          key=[kp("Where: feature or page", "فين: الميزة أو الصفحة", "login:", "cart:", "checkout:", "page", "feature"),
               kp("What happens (observed behaviour)", "إيه اللي بيحصل", "shows", "resets", "stays", "displays", "returns", "بيظهر"),
               kp("Condition / trigger", "الشرط أو المسبب", "after", "when", "with", "only", "بعد", "لما"),
               kp("Specific, no vague words", "محدد ومن غير كلام عام", "specific", "vague", "short", "محدد")],
          hint="اسأل 3 أسئلة: فين؟ حصل إيه بالظبط؟ وامتى بيحصل؟",
          source=SRC_CTFL, chapter="CTFL 5.5 · Bug reporting in English"))

    # ================================================================ mobile and compatibility (day 84: week 17)
    add(q("NF-8402", "nonfunctional", "What device mode cannot tell you", 84, "mcq", "Beginner",
          "You tested ShopLab's cart in Chrome DevTools device mode with a phone preset. Which conclusion is NOT supported by that evidence alone?",
          "اختبرت سلة ShopLab في device mode بتاع Chrome DevTools بإعداد موبايل. أنهي استنتاج الدليل ده لوحده ميدعموش؟",
          "C — device mode is a first-order approximation. Chrome's documentation says it simulates the mobile experience from your desktop and does not run your code "
          "on a mobile device, and some aspects, such as the mobile CPU architecture, can never be simulated. The ISTQB Mobile Application Testing syllabus (4.3.1) "
          "makes the same point: an emulator cannot fully replace a device. Report device-mode results as 'emulated (Chrome DevTools, <preset>)' and confirm "
          "important behaviour on a real device. A, B and D are things device mode does show: the layout at that viewport, the emulated orientation and touch, "
          "and the media-query breakpoints.",
          "الإجابة C. الـdevice mode تقريب أولي: توثيق Chrome بيقول إنه بيحاكي تجربة الموبايل من الكمبيوتر بتاعك ومش بيشغّل الكود على موبايل فعلًا، "
          "وفيه حاجات عمرها ما هتتحاكى، زي معمارية الـCPU بتاع الموبايل.\n\n"
          "منهج ISTQB Mobile Application Testing (4.3.1) بيقول نفس الكلام: الـemulator مش بديل كامل للجهاز.\n\n"
          "اكتب نتايج الـdevice mode على إنها 'emulated' مع اسم الإعداد، واتأكد من السلوك المهم على جهاز حقيقي. "
          "A وB وD حاجات الـdevice mode بيوريها فعلًا: شكل الصفحة على المقاس ده، والاتجاه واللمس المتحاكيين، والـbreakpoints.",
          options=opts("How the cart is laid out at that viewport width and pixel ratio",
                       "How the page reacts to the orientation and touch settings you emulated",
                       "That the cart performs and behaves the same on a real phone",
                       "Which media-query breakpoints apply to the cart page"),
          correct="C", source=SRC_MOBILE, chapter="Mobile testing"))

    add(q("NF-8403", "nonfunctional", "Mobile-specific test conditions", 84, "scenario", "Intermediate",
          "ShopLab's requirements describe desktop behaviour only. List test conditions you would add for using the cart on a phone browser, "
          "and say how you would write their expected results.",
          "متطلبات ShopLab بتوصف سلوك الديسكتوب بس. اكتب test conditions هتضيفها لاستخدام السلة من متصفح موبايل، "
          "وقول هتكتب الـexpected results بتاعتها إزاي.",
          "Add conditions that desktop testing does not exercise. The ISTQB Mobile Application Testing syllabus v1.0 names them:\n"
          "1. Displays: the cart scales to different screen sizes and densities (2.1.2).\n"
          "2. Orientation: several portrait/landscape switches keep the cart's state (2.1.6).\n"
          "3. Interrupts: a call, a notification or switching apps does not lose the cart, its data or the session (2.1.7, 2.2.1).\n"
          "4. Connectivity: losing or switching the network causes no unexpected behaviour or data loss, and the user is told clearly "
          "when something is restricted (2.3).\n"
          "5. Permissions: the page asks only for permissions it needs (2.1.8).\n\n"
          "ShopLab's contract does not define any of this, so each expected result is an assumption or a question for the PO "
          "(for example: 'Assumption: the cart survives a network drop — PO to confirm'), not a pass/fail oracle.\n\n"
          "Device mode can emulate size, orientation, touch and a slower network. Interrupts and real network changes need a real device; "
          "ShopLab runs only on your computer, so use a public practice site for real-device checks. Label every result 'emulated' or "
          "'real device: model, OS, browser'.",
          "ضيف conditions الديسكتوب مش بيختبرها. منهج ISTQB Mobile Application Testing v1.0 بيذكرها:\n"
          "1. الشاشات: السلة بتتظبط على مقاسات وكثافات شاشات مختلفة (2.1.2).\n"
          "2. الاتجاه: كذا تحويل بين portrait وlandscape والسلة محافظة على حالتها (2.1.6).\n"
          "3. المقاطعات: مكالمة أو إشعار أو تبديل تطبيق ميضيعش السلة ولا البيانات ولا الـsession (2.1.7 و2.2.1).\n"
          "4. الشبكة: لو النت قطع أو اتغير، مفيش سلوك غريب ولا بيانات تضيع، والمستخدم يتقاله بوضوح لو فيه حاجة مش متاحة (2.3).\n"
          "5. الصلاحيات: الصفحة متطلبش غير الصلاحيات اللي محتاجاها (2.1.8).\n\n"
          "عقد ShopLab مش بيحدد أي حاجة من دول، فكل expected result يتكتب كافتراض أو سؤال للـPO، "
          "مثلًا: 'افتراض: السلة بتفضل بعد ما النت يقطع، محتاج تأكيد من الـPO'. ومينفعش يبقى oracle للـpass/fail.\n\n"
          "الـdevice mode بيحاكي المقاس والاتجاه واللمس والشبكة البطيئة. أما المقاطعات وتغيير الشبكة الحقيقي فمحتاجين جهاز حقيقي. "
          "وShopLab شغال على جهازك بس، فاستخدم موقع تدريب عام للفحص على موبايل حقيقي. واكتب على كل نتيجة 'emulated' أو 'real device' مع الموديل ونظام التشغيل والمتصفح.",
          key=[kp("Orientation changes keep state", "تغيير الاتجاه مع الحفاظ على الحالة", "orientation", "landscape", "portrait", "اتجاه"),
               kp("Interrupts (call, notification, app switch)", "المقاطعات: مكالمة وإشعار", "interrupt", "call", "notification", "مقاطع", "مكالمة", "إشعار"),
               kp("Network loss or switch, no data loss", "قطع أو تغيير الشبكة", "network", "offline", "connectivity", "شبكة", "النت"),
               kp("Screen sizes and densities", "مقاسات وكثافات الشاشة", "screen", "size", "density", "viewport", "شاشة", "مقاس"),
               kp("Expected results are assumptions / PO questions", "الـexpected افتراض أو سؤال للـPO", "assumption", "po", "افتراض"),
               kp("Label emulated vs real device", "emulated ولا جهاز حقيقي", "emulat", "real device", "حقيقي")],
          hint="فكّر في الحاجات اللي بتحصل للموبايل ومبتحصلش للابتوب على مكتب: إيه اللي بيقاطعك؟ وإيه اللي بيتغير وإنت ماشي؟",
          source=SRC_MOBILE, chapter="Mobile testing"))

    add(q("NF-8404", "nonfunctional", "A difference between browsers: defect or observation?", 84, "scenario", "Intermediate",
          "You ran the same five functional cases on Sauce Demo in Chrome and in Firefox. Suppose that in Firefox the product names wrap onto two lines "
          "while everything still works. Is it a defect? What do you record?",
          "شغّلت نفس الـ5 test cases على Sauce Demo في Chrome وFirefox. افترض إن أسماء المنتجات في Firefox نزلت على سطرين، وكل حاجة لسه شغالة. "
          "ده defect؟ وهتسجل إيه؟",
          "Not automatically. A defect needs an oracle that the behaviour violates, and Sauce Demo publishes no requirements contract, so this is an observation.\n\n"
          "Record: both browser names and versions, the OS, window size and zoom, the URL and the date, and a screenshot from each browser. "
          "Check whether anything functional is affected: truncated text, overlapping or unclickable controls, hidden prices. "
          "Write the expected result as an assumption or a question ('Should long names wrap or truncate? Which browsers are supported?').\n\n"
          "In a real project the supported-browser list and the design are the oracle. If the difference breaks a stated layout rule or hides information "
          "from the user, report it with a severity that reflects the user impact.",
          "مش بالضرورة. الـdefect محتاج oracle السلوك ده بيخالفه، وSauce Demo ملوش عقد متطلبات منشور، فده observation.\n\n"
          "سجّل: اسم وإصدار المتصفحين، ونظام التشغيل، ومقاس الشباك والـzoom، والـURL والتاريخ، وscreenshot من كل متصفح. "
          "واتأكد هل فيه حاجة وظيفية اتأثرت: نص مقطوع، أو أزرار فوق بعض أو مش بتتداس، أو سعر مستخبي. "
          "واكتب الـexpected كافتراض أو سؤال: 'الأسماء الطويلة تنزل سطر ولا تتقطع؟ وإيه المتصفحات المدعومة؟'.\n\n"
          "في مشروع حقيقي، قايمة المتصفحات المدعومة والتصميم هما الـoracle. ولو الفرق كسر قاعدة مكتوبة أو خبّى معلومة عن المستخدم، "
          "سجّله بـseverity على قد أثره على المستخدم.",
          key=[kp("No contract, so it is an observation", "مفيش عقد، فده observation", "observation", "oracle", "contract", "no requirement", "عقد"),
               kp("Record browser versions, OS, window size, date", "سجّل الإصدارات والبيئة", "version", "os", "window", "zoom", "إصدار"),
               kp("Check functional impact", "شوف الأثر الوظيفي", "functional", "impact", "clickable", "overlap", "أثر"),
               kp("Expected result as assumption / PO question", "الـexpected افتراض أو سؤال", "assumption", "question", "po", "افتراض", "سؤال"),
               kp("Supported-browser list is the oracle in real projects", "قايمة المتصفحات المدعومة", "supported", "browser list", "مدعوم")],
          hint="قبل ما تقول defect: إيه الـoracle اللي بيقول إن ده غلط؟",
          source=SRC_COMPAT, chapter="Compatibility testing"))

    # ================================================================ Agile (day 32: Scrum events)
    add(q("EN-3203", "engineering", "The Daily Scrum in the 2020 Scrum Guide", 32, "mcq", "Beginner",
          "Which statement matches the 2020 Scrum Guide?",
          "أنهي جملة متوافقة مع Scrum Guide 2020؟",
          "B — the 2020 Scrum Guide describes the Daily Scrum as a 15-minute event for the Developers of the Scrum Team. Its purpose is to inspect progress "
          "toward the Sprint Goal and adapt the Sprint Backlog as necessary. The Developers choose the structure and techniques, as long as the event focuses "
          "on the Sprint Goal and produces an actionable plan for the next day; the three questions are a common technique, not a rule of the 2020 Guide. "
          "A tester who works on Sprint Backlog items is one of the Developers and takes part.\n\n"
          "A useful tester update says what moved toward the Sprint Goal (for example, 'checkout tests: 12 of 15 run, two defects logged'), "
          "what is next, and what is blocked.",
          "الإجابة B. Scrum Guide 2020 بيوصف الـDaily Scrum على إنه event مدته 15 دقيقة للـDevelopers في الـScrum Team. "
          "هدفه إنهم يراجعوا التقدم ناحية الـSprint Goal ويعدلوا الـSprint Backlog لو محتاج.\n\n"
          "الـDevelopers بيختاروا الطريقة، بشرط التركيز على الـSprint Goal والخروج بخطة لليوم اللي بعده. "
          "الـ3 أسئلة المشهورة طريقة شائعة، مش قاعدة في نسخة 2020.\n\n"
          "التستر اللي شغال على items في الـSprint Backlog هو واحد من الـDevelopers وبيحضر.\n\n"
          "تحديث التستر المفيد بيقول إيه اللي اتقدم ناحية الـSprint Goal، زي 'checkout tests: 12 of 15 run, two defects logged'، "
          "وإيه اللي جاي، وإيه اللي واقف.",
          options=opts("It is a status meeting run by the Scrum Master in which every person must answer the same three questions.",
                       "It is a 15-minute event where the Developers inspect progress toward the Sprint Goal and adapt their plan.",
                       "It is a 30-minute event that the Product Owner must lead and use to assign the day's tasks.",
                       "Testers report only at the Sprint Review, so they skip the Daily Scrum and update the board instead."),
          correct="B", source=SRC_SCRUM, chapter="Scrum events"))

    # ================================================================ career (day 98: CV / GitHub / LinkedIn review)
    add(q("HR-9802", "capstone", "A career change on your CV — without overstating", 98, "written", "Intermediate",
          "You studied or worked in another field (accounting, teaching, engineering…) and are moving into software testing. How do you present this on your CV and LinkedIn "
          "so that every line survives an interviewer's follow-up questions?",
          "دراستك أو شغلك في مجال تاني (محاسبة، أو تدريس، أو هندسة…) وداخل مجال الـsoftware testing. هتعرض ده في الـCV وLinkedIn إزاي، "
          "بحيث كل سطر يقدر يصمد قدام أسئلة الإنترفيور؟",
          "Lead with the target role and what you can actually do, for example: 'Junior software tester — manual testing, API testing with Postman, SQL, "
          "Java + Selenium (training projects)'.\n\n"
          "Put a Projects section high up, with links to evidence you can show: test cases, bug reports, SQL queries with real outputs, automation code that runs.\n\n"
          "Describe training as training ('ShopLab practice project', 'ITI programme — in progress'), never as job experience. "
          "List certificates only after you pass them; a booked exam can appear as 'ISTQB CTFL — exam planned, <month>'.\n\n"
          "Turn your earlier field into evidence of relevant habits, with an example each. From accounting: reconciling and tracing figures (comparing expected with actual). "
          "From teaching: explaining a problem clearly. From support or sales: knowing what real users complain about.\n\n"
          "Many listings ask for a CS or engineering degree. State your degree plainly and let the portfolio and the ITI training carry the technical claim; "
          "some employers accept equivalent practical experience. Rehearse every line: if you cannot explain or demonstrate it, remove it.",
          "ابدأ بالوظيفة اللي عايزها واللي تقدر تعمله فعلًا، زي: 'Junior software tester — manual testing, API testing with Postman, SQL, Java + Selenium (training projects)'.\n\n"
          "حط قسم Projects فوق، وفيه لينكات لأدلة تقدر توريها: test cases، وbug reports، وqueries بنتايجها الحقيقية، وكود automation بيشتغل.\n\n"
          "التدريب يتكتب تدريب: 'ShopLab practice project'، و'ITI programme — in progress'، وعمره ما يتكتب خبرة شغل. "
          "والشهادة متتكتبش غير بعد ما تنجح فيها، والامتحان المحجوز ممكن يتكتب 'ISTQB CTFL — exam planned' مع الشهر.\n\n"
          "حوّل مجالك القديم لدليل على عادات مفيدة، وكل واحدة بمثال. من المحاسبة: مطابقة الأرقام وتتبعها (زي مقارنة الـexpected بالـactual). ومن التدريس: إنك تشرح المشكلة بوضوح. ومن خدمة العملاء أو المبيعات: إنك عارف المستخدمين بيشتكوا من إيه.\n\n"
          "إعلانات كتير بتطلب شهادة حاسبات أو هندسة. اكتب مؤهلك زي ما هو، وخلي الـportfolio وتدريب ITI هما اللي يثبتوا الجانب التقني، "
          "وفيه شركات بتقبل خبرة عملية مكافئة. واتمرن على كل سطر: لو مش هتقدر تشرحه أو توريه، شيله.",
          key=[kp("Target role and real skills first", "الوظيفة والمهارات الحقيقية الأول", "target", "role", "junior", "وظيفة"),
               kp("Projects with evidence links", "مشاريع بلينكات أدلة", "project", "evidence", "link", "portfolio", "دليل", "مشروع"),
               kp("Training is not job experience; certificates only when earned", "التدريب مش خبرة، والشهادة بعد النجاح", "training", "certif", "planned", "تدريب", "شهادة"),
               kp("Transferable skills from your earlier field, with examples", "مهارات من مجالك القديم بأمثلة", "transfer", "accounting", "teaching", "support", "reconcil", "detail", "excel", "محاسبة", "تدريس"),
               kp("Every line can be explained or shown", "كل سطر تقدر تشرحه", "explain", "demonstrat", "honest", "remove", "تشرح", "صدق")],
          hint="لكل سطر في الـCV: لو الإنترفيور قال 'وريني'، هتوريه إيه؟",
          source=SRC_CAREER, chapter="Career readiness"))

    add(q("HR-9803", "capstone", "A public QA portfolio on GitHub: what goes in, what stays out", 98, "written", "Intermediate",
          "You are preparing a public GitHub profile for QA applications. What should be in it, and what must never be in it?",
          "بتجهز بروفايل GitHub عام عشان تقدم على وظايف QA. إيه اللي لازم يبقى فيه؟ وإيه اللي عمره ما يتحط فيه؟",
          "In:\n"
          "- a pinned repository per project with a README: what was tested, how to run it (tools, versions, commands), what you found, with dates;\n"
          "- test cases and bug reports written for public practice sites;\n"
          "- automation code that runs from a clean clone, with a short test report;\n"
          "- a CI badge only if the pipeline really runs.\n\n"
          "Out:\n"
          "- anything personal or private: interview logs, progress records, backups (the same rule this repository follows);\n"
          "- secrets: .env files, API keys, tokens. If one was ever pushed, revoke it; deleting the file does not remove it from history;\n"
          "- employer or client data, and course material you have no right to share.\n\n"
          "Commit with your own name and an email you are happy to publish; GitHub's noreply address keeps your personal email private.",
          "اللي يتحط:\n"
          "- repository مثبّت لكل مشروع فيه README: اختبرت إيه، وإزاي يتشغل (الأدوات والإصدارات والأوامر)، ولقيت إيه، بالتواريخ.\n"
          "- test cases وbug reports مكتوبين على مواقع التدريب العامة.\n"
          "- كود automation بيشتغل من clone نضيف، ومعاه تقرير قصير.\n"
          "- CI badge بس لو الـpipeline شغال فعلًا.\n\n"
          "اللي ميتحطش:\n"
          "- أي حاجة شخصية أو خاصة: سجل الإنترفيو، وسجلات التقدم، والـbackups. ودي نفس قاعدة الريبو ده.\n"
          "- الأسرار: ملفات .env والـAPI keys والـtokens. ولو واحد منهم اترفع قبل كده، الغيه، لأن مسح الملف مش بيشيله من الـhistory.\n"
          "- بيانات شركة أو عميل، أو مواد كورسات ملكش حق تنشرها.\n\n"
          "اعمل الـcommits باسمك وبإيميل مش مشكلة يبقى عام، وإيميل GitHub الـnoreply بيخبي إيميلك الشخصي.",
          key=[kp("README: what, how to run, results with dates", "README فيه إزاي يتشغل والنتايج", "readme", "run", "result", "تشغيل"),
               kp("Only work that runs / can be shown", "شغل بيشتغل وينفع يتعرض", "clean clone", "runs", "ci", "evidence", "بيشتغل"),
               kp("No personal logs or progress records", "مفيش سجلات شخصية", "personal", "log", "progress", "private", "شخصي"),
               kp("No secrets; revoke leaked keys", "مفيش أسرار، والمفتاح المتسرب يتلغي", "secret", "key", "token", ".env", "revoke", "مفتاح"),
               kp("No employer data or unlicensed material", "مفيش بيانات شركات أو مواد محمية", "employer", "client", "copyright", "confidential", "شركة")],
          hint="قسّمها لعمودين: يثبت مهارتك ومسموح بنشره، ولا لأ.",
          source=SRC_PORTFOLIO, chapter="Career readiness"))
    return Q


# Appended after FLASHCARDS_V3, so ids continue at FC-066. Append-only: never reorder.
FLASHCARDS_V4 = [
    ("Device mode = real device?", "No. Chrome DevTools device mode is a first-order approximation run on your desktop (mobile CPU architecture, for example, cannot be simulated). Label results 'emulated' and confirm key behaviour on a real device.",
     "المحاكاة مش جهاز حقيقي، واكتب إنها emulated.", "nonfunctional"),
    ("Is PATCH idempotent?", "Not by definition: RFC 5789 says PATCH is neither safe nor idempotent, although a particular PATCH can be designed to be. PUT and DELETE are idempotent by definition (RFC 9110).",
     "الـPATCH مش idempotent بالتعريف.", "api"),
    ("Daily Scrum (2020 Scrum Guide)", "15 minutes, for the Developers: inspect progress toward the Sprint Goal and adapt the Sprint Backlog. The Developers choose the structure; the three questions are optional.",
     "15 دقيقة للـDevelopers، والشكل هم اللي بيختاروه.", "engineering"),
    ("Severity in Jira", "Jira has a built-in Priority field but no built-in Severity field; teams that need it add a custom field. Ask how your team records impact versus urgency.",
     "Jira فيه Priority جاهز، والـSeverity بيتضاف كـcustom field.", "manual"),
    ("Acceptance criteria formats (CTFL 4.5.2)", "Scenario-oriented (Given/When/Then, as used in BDD) or rule-oriented (a bullet-point verification list, or a table mapping inputs to outputs).",
     "شكلين: سيناريو أو قواعد.", "ctfl"),
    ("User story: the 3 C's (CTFL 4.5.1)", "Card (where the story is written), Conversation (how the software will be used), Confirmation (the acceptance criteria). Good stories follow INVEST.",
     "Card وConversation وConfirmation.", "ctfl"),
]


# Supplementary practice. Sites are added to the external-practice list; "shoplab" follows the ShopLab URL in Settings.
SITES_V4 = [
    {"id": "shoplab", "name": "ShopLab (your computer)", "url": "http://127.0.0.1:8765/", "focus": "Local lab · emulation and throttling",
     "noteEn": "The training shop in lab/. It runs only on your computer, so it is the safe place for device-mode, throttling and performance practice. "
               "The link follows the ShopLab URL in Settings.",
     "noteAr": "متجر التدريب اللي في فولدر lab/. شغال على جهازك بس، فهو المكان الآمن لتجارب الـdevice mode والـthrottling والأداء. واللينك بيتبع رابط ShopLab اللي في الإعدادات."},
    {"id": "jira", "name": "Jira (Free plan)", "url": "https://www.atlassian.com/software/jira/pricing", "focus": "Defect tracking · Scrum boards",
     "noteEn": "Named in several Egyptian testing listings. Atlassian's Free plan allows up to 10 users and 2 GB of storage (checked 2026-12-17; plans change). "
               "Optional: it needs an account. Without one, use GitHub Issues and Projects in a private repository, or the Bugs page in this app.",
     "noteAr": "اسمه موجود في كذا إعلان شغل في مصر. خطة Atlassian المجانية لحد 10 مستخدمين و2 GB تخزين (اتراجعت 2026-12-17، والخطط بتتغير). "
               "اختياري لأنه محتاج حساب. لو مش عايز، استخدم GitHub Issues وProjects في repository خاص، أو صفحة الـBugs في التطبيق."},
    {"id": "github", "name": "GitHub (docs)", "url": "https://docs.github.com/en", "focus": "Issues · Projects · portfolio",
     "noteEn": "Free with your GitHub account. Keep practice tickets in a private repository so your training notes stay private.",
     "noteAr": "مجاني بحساب GitHub بتاعك. خلي تيكتات التدريب في repository خاص عشان ملاحظاتك تفضل خاصة."},
]

RULES_V4 = [
    ("Tool accounts (Jira, GitHub) are your own: keep practice projects private and keep personal data out of tickets and screenshots. "
     "If a step needs a real fix, a real device or a real teammate you do not have, mark it Blocked or label it 'simulated' — never as passed.",
     "حسابات الأدوات زي Jira وGitHub حساباتك إنت: خلي مشاريع التدريب خاصة، وشيل أي بيانات شخصية من التيكتات والـscreenshots. "
     "ولو خطوة محتاجة إصلاح حقيقي أو جهاز حقيقي أو زميل مش موجود، علّمها Blocked أو اكتب إنها 'simulated'، وعمرها ما تتعلّم passed."),
]


def tasks(_t):
    """Supplementary tasks. They sit inside existing blocks (named in each task) and add no hours to the 600-hour plan."""
    T = [
        _t("EXT-39", "jira", "/", 14, "manual", "Workflow", 45,
           "Move one defect report through a tracker", "مشّي defect report واحد في أداة تتبع",
           "Inside block D014-B03 (no extra hours): take the defect report you wrote today and enter it in a tracker — a Jira Free project, or GitHub Issues in a "
           "private repository. Map every CTFL v4.0.1 (5.5) item to a field and note which fields the tool does not have (in Jira, Severity needs a custom field). "
           "Then walk the ticket through a workflow: Open → In Progress → Resolved → retest → Closed or Reopened, writing the reason for each transition. "
           "You are playing the developer's side too, so label those steps 'simulated'. There is no fixed build, so the retest stays Blocked: never mark it passed.",
           "جوه بلوك D014-B03 (من غير ساعات زيادة): خد الـdefect report اللي كتبته النهارده ودخّله في أداة تتبع، مشروع Jira Free أو GitHub Issues في repository خاص. "
           "اربط كل عنصر من CTFL v4.0.1 (5.5) بحقل، واكتب الحقول اللي الأداة معندهاش (في Jira الـSeverity محتاجة custom field). "
           "وبعدين مشّي التيكت في workflow: Open ثم In Progress ثم Resolved ثم retest ثم Closed أو Reopened، واكتب سبب كل انتقال. "
           "إنت بتلعب دور المطور كمان، فاكتب على الخطوات دي 'simulated'. ومفيش build فيه إصلاح، فالـretest يفضل Blocked ومينفعش يتعلّم passed.",
           "Ticket screenshot or link, the field mapping, and the transition log with reasons (simulated steps labelled).",
           "screenshot أو لينك التيكت، وربط الحقول، وسجل الانتقالات بأسبابها، والخطوات الـsimulated متعلّمة.",
           ["MN-1402", "MN-1403", "CT-1401", "CT-1402"]),
        _t("EXT-40", "shoplab", "/", 84, "nonfunctional", "Mobile", 45,
           "Mobile checks on ShopLab in device mode", "فحص موبايل على ShopLab بالـdevice mode",
           "Inside block D084-B02 (no extra hours): open ShopLab in Chrome, turn on DevTools device mode (developer.chrome.com/docs/devtools/device-mode) and test login and the cart "
           "with two presets, one phone and one tablet. For each preset check the layout in portrait and landscape (switch several times: does the cart keep its state?), "
           "touch input, and adding to the cart on a slower network preset. ShopLab's contract does not define mobile behaviour, so write each expected result as an "
           "assumption or a PO question before you run. Label every result 'emulated: Chrome <version>, <preset>'.",
           "جوه بلوك D084-B02 (من غير ساعات زيادة): افتح ShopLab في Chrome، وشغّل الـdevice mode من DevTools (developer.chrome.com/docs/devtools/device-mode)، واختبر الـlogin والسلة بإعدادين: موبايل وتابلت. "
           "لكل إعداد افحص الشكل في portrait وlandscape (حوّل كذا مرة: السلة محافظة على حالتها؟)، واللمس، وإضافة منتج للسلة على شبكة أبطأ. "
           "عقد ShopLab مش بيحدد سلوك الموبايل، فاكتب كل expected كافتراض أو سؤال للـPO قبل ما تشغّل. واكتب على كل نتيجة 'emulated' مع إصدار Chrome واسم الإعداد.",
           "Table: condition, assumption or expected result, actual result, emulation settings; plus your PO questions.",
           "جدول: الـcondition، والافتراض أو الـexpected، والـactual، وإعدادات المحاكاة، ومعاه أسئلتك للـPO.",
           ["NF-8402", "NF-8403"]),
        _t("EXT-41", "saucedemo", "/", 84, "nonfunctional", "Mobile", 30,
           "The same flow on a real phone", "نفس الخطوات على موبايل حقيقي",
           "Inside block D084-B02 (no extra hours). ShopLab runs only on your computer, so use Sauce Demo for a real-device check. In your phone's browser, log in with a user shown on the login page, add one "
           "product and complete checkout with made-up data. Repeat the same steps in device mode on your computer. Compare: what differed, and which differences "
           "matter to a user? Functional checks only — no load or security testing. Label results 'real device: model, OS, browser and version'. No phone available? Mark the task Blocked.",
           "جوه بلوك D084-B02 (من غير ساعات زيادة). ShopLab شغال على جهازك بس، فاستخدم Sauce Demo للفحص على جهاز حقيقي. من متصفح الموبايل، ادخل بيوزر من اللي ظاهرين في صفحة الـlogin، وضيف منتج، "
           "وكمّل الـcheckout ببيانات وهمية. وبعدين كرر نفس الخطوات بالـdevice mode على الكمبيوتر. قارن: إيه اللي اختلف؟ وأنهي فرق يفرق مع المستخدم؟ "
           "فحص وظيفي بس، من غير load أو security testing. واكتب على النتايج 'real device' مع الموديل ونظام التشغيل والمتصفح وإصداره. مفيش موبايل؟ علّم المهمة Blocked.",
           "Two-column comparison (real device vs emulated) with screenshots and device details.",
           "مقارنة في عمودين (جهاز حقيقي مقابل emulated) بالـscreenshots وتفاصيل الجهاز.",
           ["NF-8402", "NF-8403"]),
        _t("EXT-42", "saucedemo", "/", 84, "nonfunctional", "Compatibility", 45,
           "Cross-browser run of five cases", "تشغيل 5 حالات على متصفحين",
           "Inside block D084-B03 (no extra hours), as part of the observations write-up: write five functional test cases for login, sorting, the cart and checkout first. Run them in two browsers you have (for example Chrome and Firefox, or Edge) "
           "at the same window size and zoom. Record browser and OS versions. Classify every difference as a functional failure, a layout observation or no difference. "
           "Sauce Demo has no requirements contract: differences are observations or PO questions unless something the page itself states breaks.",
           "جوه بلوك D084-B03 (من غير ساعات زيادة) كجزء من كتابة الملاحظات: اكتب الأول 5 test cases وظيفية للـlogin والترتيب والسلة والـcheckout. وشغّلهم على متصفحين عندك، زي Chrome وFirefox أو Edge، بنفس مقاس الشباك والـzoom. "
           "سجّل إصدارات المتصفحات ونظام التشغيل. وصنّف كل فرق: failure وظيفي، ولا ملاحظة في الشكل، ولا مفيش فرق. "
           "Sauce Demo ملوش عقد متطلبات، فالفروق observations أو أسئلة للـPO، إلا لو حاجة الصفحة نفسها بتقولها اتكسرت.",
           "Results table per browser with versions, screenshots of differences, and your classification.",
           "جدول نتايج لكل متصفح بالإصدارات، وscreenshots للفروق، وتصنيفك.",
           ["NF-8401", "NF-8404"]),
        _t("EXT-43", "jira", "/", 32, "engineering", "Agile", 45,
           "Plan the sprint on a board", "خطط الـsprint على board",
           "Inside block D032-B03 (no extra hours): put today's sprint plan on a board — a Jira Free Scrum board, GitHub Projects, or paper. One card per user story with its acceptance "
           "criteria (scenario- or rule-oriented), test tasks under each story, and items for regression and defect retests. Write the Sprint Goal and the Definition of Done "
           "you used. Keep the board honest: nothing moves to Done without a real result.",
           "جوه بلوك D032-B03 (من غير ساعات زيادة): حط خطة الـsprint بتاعة النهارده على board، سواء Jira Free Scrum board أو GitHub Projects أو ورقة. "
           "كارت لكل user story ومعاه الـacceptance criteria (سيناريو أو قواعد)، وتحت كل story مهام الاختبار، ومهام للـregression وإعادة اختبار العيوب. "
           "واكتب الـSprint Goal والـDefinition of Done اللي استخدمتهم. وخلي الـboard صادق: مفيش كارت يروح Done من غير نتيجة حقيقية.",
           "Board screenshot, Sprint Goal and Definition of Done.",
           "screenshot للـboard، والـSprint Goal، والـDefinition of Done.",
           ["EN-3101", "EN-3202", "EN-3203", "CT-1001"]),
        _t("EXT-44", "github", "/authentication/keeping-your-account-and-data-secure/removing-sensitive-data-from-a-repository", 98, "capstone", "Career", 60,
           "Portfolio and CV claim audit", "مراجعة ادعاءات الـCV والـportfolio",
           "Inside the day-98 CV/GitHub/LinkedIn review (no extra hours): for every line on your CV and LinkedIn, link the evidence (repository, report, certificate) or delete the line. "
           "Check each public repository: a README with how to run and dated results; no personal log, progress or backups; no .env or keys (check the history too); "
           "no employer data or course PDFs you may not share. Use HR-9802 and HR-9803 as the checklist.",
           "جوه مراجعة يوم 98 للـCV وGitHub وLinkedIn (من غير ساعات زيادة): لكل سطر في الـCV وLinkedIn، حط لينك الدليل (repository أو تقرير أو شهادة) أو امسح السطر. "
           "وراجع كل repository عام: فيه README بطريقة التشغيل والنتايج بالتواريخ، ومفيهوش سجل شخصي أو تقدم أو backups، ولا .env أو مفاتيح (وراجع الـhistory كمان)، "
           "ولا بيانات شركات أو PDFs كورسات ملكش حق تنشرها. استخدم HR-9802 وHR-9803 كقايمة مراجعة.",
           "Claim → evidence table, and the list of what you removed.",
           "جدول الادعاء ودليله، وقايمة باللي شلته.",
           ["HR-9802", "HR-9803", "HR-9601"]),
    ]
    for t in T:
        t["supplementary"] = True
    return T
