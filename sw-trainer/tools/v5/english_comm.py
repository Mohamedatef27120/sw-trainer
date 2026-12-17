"""English writing tasks and speaking drills for workplace and interview English. Data only.

WRITING: 8 written questions (subject "english"). They use the normal answer + chat-feedback flow,
so end-of-day grading includes them. `rubric_note` adds English-writing criteria to the grading prompt.
DRILLS: 10 timed speaking drills with a self-checklist (the app does not record or judge speech).
Model answers are examples written for SW Trainer, with made-up details; they are not real results.
"""


def kp(en, ar, *kw):
    return {"en": en, "ar": ar, "kw": list(kw)}


RUBRIC_NOTE = ("This is an English writing task. Besides the content, judge grammar and word choice, clarity and structure, "
               "tone (polite and professional) and length. Put up to 5 concrete language corrections, written as "
               "'original → corrected', in \"misconceptions\".")
SRC = "Authored for SW Trainer — workplace English practice; model answers use made-up details"


def W(id, day, topic, difficulty, en, ar, model_en, explain_ar, key, hint):
    return dict(id=id, day=day, topic=topic, difficulty=difficulty, en=en, ar=ar, model_en=model_en, explain_ar=explain_ar, key=key, hint=hint)


WRITING = [
    W("EL-1901", 19, "Explaining OOP terms in English", "Intermediate",
      "In 6–8 sentences, explain encapsulation, inheritance and polymorphism to an interviewer who is not a programmer. Give one testing-related example for each.",
      "في 6–8 جمل بالإنجليزي، اشرح الـencapsulation والـinheritance والـpolymorphism لحد بيعمل معاك interview ومش مبرمج، واديني مثال له علاقة بالاختبار لكل واحد.",
      "Encapsulation means an object keeps its data private and only allows changes through its own methods. For example, a CartItem only accepts a quantity from 1 to 5, so a tester checks that 0 and 6 are rejected. Inheritance means a new class reuses and extends an existing one. For example, EmailNotifier and SmsNotifier both extend Notifier, so I test the shared behaviour once and the differences separately. Polymorphism means the same call can behave differently depending on the real object. For example, calling send() on a Notifier variable sends an email or an SMS, so I test each implementation through the common interface.",
      "الإجابة الكويسة: جملة تعريف بسيطة لكل مصطلح، وبعدها مثال واحد مرتبط بالاختبار، وجمل قصيرة واضحة.\n"
      "أخطاء لغة شائعة: 'Encapsulation is mean...' والصح 'Encapsulation means...'، و'it make' والصح 'it makes'، و'more easy' والصح 'easier'.",
      [kp("Encapsulation defined with an example", "تعريف الـencapsulation بمثال", "encapsulation", "private"),
       kp("Inheritance defined with an example", "تعريف الـinheritance بمثال", "inheritance", "extend", "reuse"),
       kp("Polymorphism defined with an example", "تعريف الـpolymorphism بمثال", "polymorphism", "different", "same call", "same method"),
       kp("Testing-related examples", "أمثلة مرتبطة بالاختبار", "test", "check", "reject")],
      "ابدأ كل مصطلح بجملة: X means ...، وبعدين For example, ..."),
    W("EL-3401", 34, "Status update email", "Intermediate",
      "Write a short email (80–120 words) to your team lead: 3 of the 20 test cases planned for today are blocked because the test environment has been down since 9 a.m. You need a decision on whether to continue on the staging environment. Include a clear subject line.",
      "اكتب إيميل قصير (80–120 كلمة) للـteam lead: 3 من الـ20 test case المخططين النهارده blocked عشان بيئة الاختبار واقعة من الساعة 9 الصبح، ومحتاج قرار هل نكمل على بيئة الـstaging. اكتب subject واضح.",
      "Subject: Test status today: 3 cases blocked, decision needed on staging\n\nHi Mona,\n\nQuick update on today's testing: 17 of the 20 planned test cases are done (15 passed, 2 failed, reported as DEF-41 and DEF-42). The other 3 are blocked because the test environment has been down since 9 a.m.; the DevOps ticket is OPS-17.\n\nCould we run the 3 blocked cases on staging instead? If you agree, I can finish them by 3 p.m. today. If not, they will move to tomorrow, and the payment flow stays untested until then.\n\nThanks,\nAhmed",
      "الإيميل الكويس: subject بيقول الحالة والطلب، وأرقام واضحة، وسبب الـblocker ومن إمتى، وطلب واضح (قرار)، والأثر لو مخدناش القرار.\n"
      "أخطاء لغة شائعة: 'the environment is down from 9 a.m.' والأحسن 'has been down since 9 a.m.'، و'kindly do the needful' (قديمة وغامضة) والأحسن طلب مباشر 'Could we ...?'.",
      [kp("Clear subject line", "subject واضح", "subject"),
       kp("Numbers that add up", "أرقام متسقة", "17", "20", "3", "passed", "failed"),
       kp("Blocker with time and reason", "الـblocker بسببه ووقته", "blocked", "down", "since", "environment"),
       kp("A clear request for a decision", "طلب قرار واضح", "could we", "decision", "can we", "agree"),
       kp("Impact if nothing changes", "الأثر لو محصلش حاجة", "untested", "tomorrow", "risk", "impact")],
      "اكتب الطلب في جملة سؤال مباشرة: Could we ...?"),
    W("EL-9101", 91, "Introducing your project", "Intermediate",
      "Write the 60-second introduction (about 120 words) of your capstone project for an interview: the system, your role, what you tested, one honest result, and what you learned.",
      "اكتب تقديم الـcapstone بتاعك في 60 ثانية (حوالي 120 كلمة) لمقابلة شغل: السيستم، ودورك، واختبرت إيه، ونتيجة واحدة حقيقية، واتعلمت إيه.",
      "My capstone was a small inventory-transfer application in a practice lab. I worked alone as the tester. I analysed the requirements, wrote a test plan and a traceability matrix, and designed 48 test cases using boundary value analysis and decision tables. I executed the cases I could run on the lab, automated eight regression checks with Selenium and Java, and checked the database with SQL. One result: I reported a defect where a transfer of exactly the available quantity was rejected. Six cases stayed Not Run because one module was not implemented. I learned to ask about unclear requirements early and to report only what I actually ran.",
      "التقديم الكويس: السيستم في جملة، ودورك بفعل في الماضي (I designed, I executed)، والتقنيات اللي استخدمتها، ونتيجة واحدة صادقة، والحاجات اللي متعملتش (Not Run) من غير تجميل، وإيه اتعلمته.\n"
      "أخطاء لغة شائعة: خلط الماضي بالمضارع ('I design ... and executed')، و'I was responsible to' والصح 'responsible for'.",
      [kp("What the system is", "السيستم إيه", "application", "system", "project"),
       kp("Your role, in the past tense", "دورك بالماضي", "I designed", "I wrote", "I executed", "I tested", "my role"),
       kp("Techniques or tools used", "التقنيات أو الأدوات", "boundary", "decision table", "Selenium", "SQL", "plan"),
       kp("One honest result", "نتيجة صادقة", "defect", "result", "found", "Not Run"),
       kp("What you learned", "اتعلمت إيه", "learned", "learnt")],
      "اكتب كل حاجة عملتها بالماضي، وخلي الأرقام حقيقية من شغلك."),
    W("EL-9601", 96, "Self-introduction for the interview", "Intermediate",
      "Write a self-introduction (100–130 words) for the ITI technical interview: your background, why software testing, what you have practised, and what you want to learn next.",
      "اكتب تعريف بنفسك (100–130 كلمة) لمقابلة ITI التقنية: خلفيتك، وليه software testing، واتمرنت على إيه، وعايز تتعلم إيه بعد كده.",
      "Good morning. My name is Karim, and I graduated in commerce in 2023. I became interested in software testing when I noticed how small mistakes in apps affect real users. For the last few months I have followed a structured plan: I studied the ISTQB Foundation syllabus, designed and executed test cases on a practice shop, wrote defect reports, tested APIs with Postman, and practised SQL and Java. I have a GitHub repository with my test cases and a small Selenium project. I am not certified yet; I plan to take the CTFL exam next month. In the programme, I want to learn how professional teams test in real projects and improve my automation skills.",
      "التعريف الكويس: قصير ومرتب (الخلفية، وبعدين السبب، وبعدين اللي عملته، وبعدين الهدف)، وفيه أدلة حقيقية زي repository، ومن غير مبالغة (قول إنك لسه مش certified لو ده الحقيقي).\n"
      "أخطاء لغة شائعة: 'I graduated from commerce faculty' والأحسن 'I graduated in commerce'، و'I am interesting in testing' والصح 'I am interested in testing'، و'since 3 months' والصح 'for 3 months'.",
      [kp("Short background", "خلفية مختصرة", "graduated", "background", "studied"),
       kp("A real reason for testing", "سبب حقيقي للاختبار", "interested", "because", "noticed", "why"),
       kp("Concrete practice evidence", "دليل عملي", "test cases", "GitHub", "Postman", "SQL", "Selenium", "defect"),
       kp("Honest status (no exaggeration)", "حالة صادقة من غير مبالغة", "not certified", "plan", "yet"),
       kp("What you want to learn", "عايز تتعلم إيه", "want to learn", "improve", "goal")],
      "رتّبها: مين إنت، ليه testing، عملت إيه، وعايز إيه."),
    W("EL-9741", 97, "Reporting a defect by email", "Intermediate",
      "Write a short email to a developer reporting a defect (use a made-up example): a clear title, steps to reproduce, expected and actual results, the environment, and a polite request.",
      "اكتب إيميل قصير لمطور بتبلّغ فيه عن defect (استخدم مثال من خيالك): عنوان واضح، وخطوات تكرار المشكلة، والـexpected والـactual، والبيئة، وطلب مؤدب.",
      "Subject: DEF-58: Discount code accepted after its expiry date\n\nHi Youssef,\n\nI found an issue in the checkout on build 3.2.1 (Chrome 120, Windows 11, test environment).\n\nSteps:\n1. Log in as test user qa01.\n2. Add any product to the cart.\n3. Enter the code SUMMER10, which expired on 30 June.\n\nExpected: the code is rejected with an \"expired code\" message.\nActual: the 10% discount is applied.\n\nThe screenshot and the request log are attached to DEF-58. Could you take a look when you have time? I'm happy to reproduce it with you.\n\nThanks,\nNour",
      "الإيميل الكويس: عنوان فيه المشكلة نفسها، وخطوات مترقمة، والـexpected والـactual منفصلين، والـbuild والبيئة، وإشارة للدليل، وطلب مؤدب من غير لوم.\n"
      "أخطاء لغة شائعة: 'Please find the bug attached' (الـbug مش ملف) والأحسن 'The screenshot is attached'، و'You made a bug' (لوم) والأحسن 'I found an issue'.",
      [kp("Title that names the problem", "عنوان بيسمي المشكلة", "subject", "title"),
       kp("Numbered steps", "خطوات مترقمة", "1.", "step"),
       kp("Expected vs actual", "المتوقع والفعلي", "expected", "actual"),
       kp("Build and environment", "الـbuild والبيئة", "build", "environment", "Chrome", "version"),
       kp("Polite request, no blame", "طلب مؤدب من غير لوم", "could you", "please", "thanks", "happy to")],
      "تخيّل إن المطور هيقرا الإيميل من الموبايل: لازم يفهم المشكلة من العنوان."),
    W("EL-9742", 97, "Replying to 'it is not a bug'", "Intermediate",
      "A developer writes: \"This is not a bug, it's how the requirement says it should work.\" Write a polite reply (60–100 words) that moves the discussion forward.",
      "مطور كتب: \"This is not a bug, it's how the requirement says it should work.\" اكتب رد مؤدب (60–100 كلمة) يحرّك النقاش لقدام.",
      "Hi Omar,\n\nThanks for checking. You may be right. I read REQ-12 as saying that the code expires at the end of 30 June, but the current behaviour still accepts it on 1 July, and the acceptance criterion AC2 mentions \"no discount after the expiry date\". Could we ask Sara (PO) to confirm which reading is correct? If the requirement is right, I'll close DEF-58 and update my test case; if not, we can keep it open.\n\nThanks,\nNour",
      "الرد الكويس: بيشكر وبيعترف إن ممكن يكون معاه حق، وبيستند للـrequirement والـacceptance criteria والدليل، وبيقترح خطوة جاية (نسأل الـPO)، ومن غير عصبية.\n"
      "أخطاء لغة شائعة: 'You are wrong' (هجومية) والأحسن 'I read it differently'، و'I am agree' والصح 'I agree'، و'discuss about' والصح 'discuss'.",
      [kp("Polite acknowledgement", "اعتراف مؤدب", "thanks", "you may be right", "thank you"),
       kp("Evidence: requirement or acceptance criteria", "دليل من الـrequirement", "REQ", "requirement", "acceptance", "AC"),
       kp("A concrete next step (ask the PO)", "خطوة جاية واضحة", "PO", "product owner", "confirm", "ask"),
       kp("Outcome for both cases", "النتيجة في الحالتين", "close", "keep it open", "if")],
      "الهدف مش إنك تكسب؛ الهدف إن الطرفين يوصلوا لنفس الفهم."),
    W("EL-9743", 97, "Explaining a concept simply", "Beginner",
      "In 5–7 sentences, explain to a new team member the difference between severity and priority, with one example where they differ.",
      "في 5–7 جمل، اشرح لزميل جديد الفرق بين الـseverity والـpriority، واديني مثال واحد بيختلفوا فيه.",
      "Severity describes how much a defect hurts the system or the users. Priority describes how soon we should fix it. They are often related, but not always. For example, a spelling mistake in the company name on the home page has low severity, because nothing breaks, but high priority, because every visitor sees it. A crash in a rarely used admin report has high severity but may get a lower priority. Testers usually suggest the severity, and the product owner or manager decides the priority.",
      "الشرح الكويس: تعريف بسيط لكل واحد، ومثال بيختلفوا فيه، ومين بيحدد كل واحد.\n"
      "أخطاء لغة شائعة: 'Severity is mean' والصح 'Severity means' أو 'Severity describes'، و'more important from' والصح 'more important than'.",
      [kp("Severity = impact", "الـseverity = الأثر", "impact", "how much", "hurts", "severity"),
       kp("Priority = urgency / order of fixing", "الـpriority = أولوية الإصلاح", "how soon", "urgent", "order", "priority"),
       kp("An example where they differ", "مثال بيختلفوا فيه", "for example", "low severity", "high priority"),
       kp("Who sets each", "مين بيحدد كل واحد", "product owner", "manager", "tester")],
      "مثال التايبو في اسم الشركة كلاسيكي ومفهوم."),
    W("EL-9744", 97, "Answering a behavioural question", "Intermediate",
      "Write a short answer (80–120 words) to the interview question \"Tell me about a mistake you made and what you learned.\" Use the STAR structure (Situation, Task, Action, Result).",
      "اكتب إجابة قصيرة (80–120 كلمة) لسؤال المقابلة \"Tell me about a mistake you made and what you learned.\" باستخدام STAR (Situation وTask وAction وResult).",
      "In my practice project, I had to test a login page before a weekly demo (situation and task). I tested only the valid and invalid password cases and skipped the empty fields, because I assumed the browser would block them. During the demo, an empty email caused a server error (the mistake). I reported it, wrote the missing test cases using equivalence partitioning, and added a checklist item for empty and whitespace inputs (action). Since then I check the requirements for every input field before I say testing is done, and I haven't missed that type of case again (result and lesson).",
      "الإجابة الكويسة: غلطة حقيقية صغيرة، وإنت بتتحمل مسؤوليتها، وخطوات عملتها، ودرس واضح بتطبقه. والأفعال بالماضي.\n"
      "أخطاء لغة شائعة: 'I make a mistake yesterday' والصح 'I made a mistake'، و'I learned from it a lot' والأحسن 'I learned a lot from it'.",
      [kp("Situation and task", "الموقف والمهمة", "situation", "task", "had to", "project"),
       kp("Owning the mistake", "تحمّل الغلطة", "I skipped", "I assumed", "my mistake", "I missed"),
       kp("Actions taken", "الإجراءات", "reported", "wrote", "added", "action"),
       kp("Result and lesson", "النتيجة والدرس", "since then", "learned", "result", "now I")],
      "اختار غلطة حقيقية بس مش كارثة، وركّز على اللي اتعلمته."),
]

COMMON = [
    ("I answered the question in my first sentence.", "جاوبت على السؤال في أول جملة."),
    ("I gave at least one concrete example.", "اديت مثال واحد محدد على الأقل."),
    ("I finished within the time.", "خلصت في الوقت."),
    ("I did not read from notes.", "مقريتش من ورقة."),
    ("I used the past tense for things that already happened.", "استخدمت الماضي للحاجات اللي حصلت خلاص."),
    ("I spoke at a steady pace and paused between ideas.", "اتكلمت بسرعة ثابتة ووقفت شوية بين الأفكار."),
]


def D(id, day, title_en, title_ar, en, ar, prep, speak, extra):
    return {"id": id, "day": day, "titleEn": title_en, "titleAr": title_ar, "promptEn": en, "promptAr": ar,
            "prepSec": prep, "speakSec": speak,
            "checklist": [{"en": e, "ar": a} for e, a in COMMON + extra]}


DRILLS = [
    D("SP-01", 96, "Introduce yourself", "عرّف نفسك", "Introduce yourself for a software testing interview.",
      "عرّف نفسك في مقابلة software testing.", 30, 60,
      [("I said what I have practised, with one real example.", "قلت اتمرنت على إيه بمثال حقيقي.")]),
    D("SP-02", 96, "Why software testing?", "ليه software testing؟", "Why do you want to work in software testing?",
      "ليه عايز تشتغل في software testing؟", 30, 60,
      [("I gave a personal reason, not a general phrase.", "اديت سبب شخصي مش جملة عامة.")]),
    D("SP-03", 14, "Severity vs priority", "Severity مقابل priority", "Explain the difference between severity and priority, with an example.",
      "اشرح الفرق بين الـseverity والـpriority بمثال.", 30, 60,
      [("I gave an example where they differ.", "اديت مثال بيختلفوا فيه.")]),
    D("SP-04", 14, "Describe a bug you found", "احكي عن bug لقيته", "Describe a bug you found: what happened, how you reported it, and what happened next.",
      "احكي عن bug لقيته: حصل إيه، وبلّغت عنه إزاي، وحصل إيه بعدها.", 30, 90,
      [("I described the steps, expected and actual result.", "وصفت الخطوات والـexpected والـactual.")]),
    D("SP-05", 18, "How would you test a login page?", "هتختبر صفحة login إزاي؟", "How would you test a login page? Name your main test ideas and techniques.",
      "هتختبر صفحة login إزاي؟ قول أهم أفكار الاختبار والتقنيات.", 45, 90,
      [("I covered positive, negative and boundary cases.", "غطيت حالات positive وnegative وboundary."),
       ("I mentioned at least one non-functional check (security or usability).", "ذكرت فحص non-functional واحد على الأقل (أمان أو سهولة استخدام).")]),
    D("SP-06", 19, "Explain the OOP pillars", "اشرح أعمدة الـOOP", "Explain the four pillars of object-oriented programming with short examples.",
      "اشرح الأعمدة الأربعة للـobject-oriented programming بأمثلة قصيرة.", 45, 90,
      [("I named all four pillars correctly.", "ذكرت الأربعة صح.")]),
    D("SP-07", 91, "Present your project", "قدّم مشروعك", "Present your capstone project: the system, your role, what you tested, and one result.",
      "قدّم مشروع الـcapstone بتاعك: السيستم، ودورك، واختبرت إيه، ونتيجة واحدة.", 45, 90,
      [("I only claimed results I actually produced.", "مذكرتش غير نتايج عملتها فعلًا.")]),
    D("SP-08", 35, "It's not a bug", "«ده مش bug»", "A developer says your defect is not a bug. Respond politely and move the discussion forward.",
      "مطور بيقول إن الـdefect بتاعك مش bug. رد بأدب وحرّك النقاش لقدام.", 30, 60,
      [("I referred to the requirement or evidence.", "رجعت للـrequirement أو الدليل."),
       ("I proposed a next step.", "اقترحت خطوة جاية.")]),
    D("SP-09", 32, "Daily Scrum update", "تحديث الـDaily Scrum", "Give your Daily Scrum update: progress toward the Sprint Goal, your plan for today, and any impediment.",
      "قول تحديثك في الـDaily Scrum: التقدم ناحية الـSprint Goal، وخطتك النهارده، وأي عائق.", 20, 45,
      [("I mentioned an impediment or said there is none.", "ذكرت عائق أو قلت إن مفيش.")]),
    D("SP-10", 18, "Ask a clarifying question", "اسأل سؤال توضيحي", "The requirement says \"The user can cancel an order.\" Ask the product owner two clarifying questions.",
      "الـrequirement بيقول \"The user can cancel an order.\" اسأل الـproduct owner سؤالين توضيح.", 20, 45,
      [("My questions were specific (time limits, statuses, refunds).", "أسئلتي كانت محددة (مواعيد، حالات، استرداد فلوس).")]),
]
