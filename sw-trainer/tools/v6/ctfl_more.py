"""CTFL v4.0.1 exam-style MCQs added in v6 (16 items). Data only; seed_v6.py turns them into questions.

Same format as tools/v5/ctfl_ch1_3.py: M(id, day, lo, k, topic, en, ar, options, position, why EN, why AR);
position "B" moves the first option (the correct one) to B.
Why these 16: with them the pool can fill four unseen full mocks in the official mix per chapter AND per
K-level (ISTQB Exam Structure and Rules Tables v1.18, CTFL v4.0, checked 2026-12-18; unchanged in v1.21, checked 2026-12-19):
ch1 K1 2 / K2 6, ch2 K1 2 / K2 4, ch3 K1 2 / K2 2, ch4 K2 6 / K3 5, ch5 K1 1 / K2 5 / K3 3, ch6 K1 1 / K2 1.
The items are written for SW Trainer; they are not ISTQB questions. K3 answers are re-computed in seed_v6.py.
"""


def M(id, day, lo, k, topic, en, ar, options, pos, why_en, why_ar):
    return dict(id=id, day=day, lo=lo, k=k, topic=topic, en=en, ar=ar, options=options, pos=pos, why_en=why_en, why_ar=why_ar)


ITEMS = [
    # ------------------------------------------------------------------ chapter 1 (K1)
    M("CT-113", 1, "FL-1.2.2", 1, "Testing and quality control",
      "According to the syllabus, which of these is a form of quality control (QC) besides testing?",
      "حسب المنهج، أنهي واحد من دول شكل من أشكال الـquality control (QC) غير الـtesting؟",
      ["Formal methods, such as model checking and proof of correctness",
       "Process audits that check whether the team follows its procedures",
       "Training the team so that the development process improves over time",
       "Defining coding standards and templates before development starts"], "A",
      "1.2.2: QC is product-oriented and corrective. Testing is a major form of QC; others include formal methods "
      "(model checking and proof of correctness), simulation and prototyping. Audits, training and standards improve "
      "the process, so they are process-oriented, preventive QA activities.",
      "حسب 1.2.2: الـQC بيركز على المنتج وبيصحح. الـtesting أهم شكل ليه، وفيه أشكال تانية زي الـformal methods "
      "(model checking وproof of correctness) والـsimulation والـprototyping. أما الـaudits والتدريب والـstandards "
      "فبيحسّنوا طريقة الشغل، يعني أنشطة QA بتركز على العملية وبتمنع المشاكل."),

    # ------------------------------------------------------------------ chapter 2 (K1)
    M("CT-326", 3, "FL-2.1.2", 1, "Good testing practices for any SDLC",
      "Which is a good testing practice that applies to any software development lifecycle?",
      "أنهي واحدة من دول good testing practice بتنفع مع أي software development lifecycle؟",
      ["For every development activity there is a corresponding test activity",
       "Every test level has the same objectives, so nothing is missed",
       "Dynamic testing starts only after all development activities are complete",
       "Testers join reviews only after the documents are final and approved"], "B",
      "2.1.2: for every development activity there is a corresponding test activity, so all development activities "
      "are subject to quality control. Each test level has its own specific objectives, and testers review drafts as "
      "soon as they are available.",
      "حسب 2.1.2: كل نشاط تطوير ليه نشاط testing مقابله، فكل حاجة بتتعمل بيبقى عليها quality control. وكل test level "
      "ليه أهدافه الخاصة، والـtesters بيراجعوا المسودات أول ما تبقى جاهزة."),
    M("CT-327", 3, "FL-2.1.2", 1, "Early review of drafts",
      "Why should testers review work products as soon as drafts are available?",
      "ليه الـtesters المفروض يراجعوا الـwork products أول ما المسودات تبقى جاهزة؟",
      ["So that early testing and defect detection support the shift-left strategy",
       "So that the drafts are approved faster and development can start sooner",
       "So that testers can rewrite the requirements before developers see them",
       "So that later test levels and dynamic testing can be reduced or skipped"], "C",
      "2.1.2: testers are involved in reviewing work products as soon as drafts are available, so that this earlier "
      "testing and defect detection can support the shift-left strategy. Reviews do not replace later testing, and "
      "testers do not take over writing the requirements.",
      "حسب 2.1.2: الـtesters بيشاركوا في مراجعة الـwork products أول ما المسودات تبقى جاهزة، عشان الـtesting بدري واكتشاف "
      "العيوب بدري يدعموا الـshift-left. المراجعة مش بتلغي الـtesting بعد كده، والـtesters مش هم اللي بيكتبوا المتطلبات."),
    M("CT-328", 3, "FL-2.1.3", 1, "Acceptance test-driven development",
      "Which statement about acceptance test-driven development (ATDD) is correct?",
      "أنهي جملة صح عن الـacceptance test-driven development (ATDD)؟",
      ["Tests are derived from acceptance criteria as part of the system design process",
       "Tests are written by developers only, after each component is coded",
       "Tests are generated from the code structure to reach full branch coverage",
       "Tests are written in Given/When/Then style only after the story is released"], "D",
      "2.1.3: ATDD derives tests from acceptance criteria as part of the system design process, and the tests are "
      "written before the part of the application that must satisfy them is developed.",
      "حسب 2.1.3: الـATDD بيطلّع الـtests من الـacceptance criteria كجزء من تصميم النظام، والـtests بتتكتب قبل ما الجزء "
      "اللي هيعدّيها يتعمل."),
    M("CT-329", 3, "FL-2.1.3", 1, "What TDD, ATDD and BDD share",
      "Which statement is true for all three test-first approaches: TDD, ATDD and BDD?",
      "أنهي جملة صح على الـtest-first approaches التلاتة: TDD وATDD وBDD؟",
      ["They apply early testing, and their tests may persist as automated tests",
       "They all need a separate test team that writes the tests after coding",
       "They all write their tests in Given/When/Then format for business people",
       "They all replace system testing, so it can be skipped before a release"], "A",
      "2.1.3: the three approaches implement the principle of early testing and follow a shift-left approach, because "
      "the tests are defined before the code is written. Their tests may persist as automated tests that protect the "
      "code in future changes. Only BDD typically uses Given/When/Then.",
      "حسب 2.1.3: التلاتة بيطبقوا مبدأ الـearly testing وماشيين بالـshift-left، لأن الـtests بتتحدد قبل الكود. والـtests "
      "دي ممكن تفضل automated tests تحمي الكود في التعديلات الجاية. والـGiven/When/Then غالبًا في الـBDD بس."),
    M("CT-330", 3, "FL-2.1.2", 1, "Objectives of test levels",
      "Why do the test levels have specific and different test objectives?",
      "ليه كل test level ليه test objectives خاصة بيه ومختلفة عن التانيين؟",
      ["So testing is comprehensive enough while avoiding redundancy",
       "So that each level can be skipped if the one before it passes",
       "So that every level is run by a different, independent team",
       "So that the same tests can be reused unchanged at every level"], "B",
      "2.1.2: different test levels have specific and different test objectives, which allows testing to be "
      "appropriately comprehensive while avoiding redundancy.",
      "حسب 2.1.2: إن كل test level ليه أهداف خاصة ومختلفة بيخلي الـtesting شامل بالقدر المناسب من غير تكرار."),

    # ------------------------------------------------------------------ chapter 3 (K1)
    M("CT-422", 4, "FL-3.2.3", 1, "Review roles",
      "Which review role decides what is to be reviewed and provides resources, such as staff and time?",
      "أنهي role في الـreview بيقرر إيه اللي هيتراجع وبيوفر الموارد زي الناس والوقت؟",
      ["Manager", "Review leader", "Moderator (facilitator)", "Author"], "C",
      "3.2.3: the manager decides what is to be reviewed and provides resources. The review leader takes overall "
      "responsibility for the review (who takes part, when and where); the moderator runs the meetings; the author "
      "creates and fixes the work product.",
      "حسب 3.2.3: الـmanager بيقرر إيه اللي هيتراجع وبيوفر الموارد. الـreview leader مسؤول عن الـreview كله (مين "
      "هيشارك وإمتى وفين)، والـmoderator بيدير الاجتماعات، والـauthor بيعمل الـwork product وبيصلّحه."),

    # ------------------------------------------------------------------ chapter 4 (K2)
    M("CT-615", 6, "FL-4.1.1", 2, "Categories of test techniques",
      "Which statement correctly describes white-box test techniques?",
      "أنهي جملة بتوصف الـwhite-box test techniques صح؟",
      ["They base tests on the test object's internal structure and processing",
       "They base tests on the tester's knowledge of past defects and failures",
       "They base tests on specified behaviour without looking at the code",
       "They base tests only on the user interface and its visible elements"], "D",
      "4.1.1: white-box techniques are based on an analysis of the test object's internal structure and processing. "
      "Black-box techniques use the specified behaviour without reference to the internal structure, and "
      "experience-based techniques use the tester's knowledge and experience.",
      "حسب 4.1.1: الـwhite-box techniques بتعتمد على تحليل البنية الداخلية للـtest object وطريقة معالجته. الـblack-box "
      "بتعتمد على السلوك المطلوب من غير ما تبص جوه، والـexperience-based بتعتمد على معرفة الـtester وخبرته."),
    M("CT-916", 9, "FL-4.3.3", 2, "Weakness of white-box testing",
      "According to the syllabus, which is a weakness of white-box testing?",
      "حسب المنهج، أنهي واحدة من دول نقطة ضعف في الـwhite-box testing؟",
      ["It may not detect defects of omission, where a requirement was never implemented",
       "It cannot be used at the component level, only at the system test level",
       "It needs a complete and up-to-date specification to derive any tests",
       "It gives no objective measure of coverage, unlike black-box testing"], "A",
      "4.3.3: because white-box testing looks at the implementation, it may not detect defects of omission: if a "
      "requirement was never implemented, there is no code to cover. Its strengths include working even when the "
      "specification is vague and giving objective coverage measures.",
      "حسب 4.3.3: الـwhite-box بيبص على الكود اللي اتكتب، فممكن ميكتشفش العيوب اللي سببها حاجة ناقصة: لو متطلب "
      "متعملش خالص، مفيش كود يتغطى. ومن نقاط قوته إنه بيشتغل حتى لو الـspecification مش واضحة، وبيدي قياس موضوعي للـcoverage."),
    M("CT-917", 9, "FL-4.4.2", 2, "Session-based exploratory testing",
      "Which statement about session-based exploratory testing is correct?",
      "أنهي جملة صح عن الـsession-based exploratory testing؟",
      ["It runs in a time-box, guided by a test charter, often followed by a debriefing",
       "It needs detailed test scripts written in advance for every session",
       "It has no objectives, so its results cannot be discussed afterwards",
       "It is only allowed when no specification of the test object exists"], "B",
      "4.4.2: in session-based testing, exploratory testing runs within a defined time-box; a test charter with test "
      "objectives guides the tester, and a debriefing with interested stakeholders usually follows.",
      "حسب 4.4.2: في الـsession-based testing الـexploratory بيتعمل في وقت محدد (time-box)، والـtester ماشي بـtest charter "
      "فيه الأهداف، وغالبًا بعدها فيه debriefing مع المهتمين بالنتيجة."),

    M("CT-1009", 10, "FL-4.5.2", 2, "Formats of acceptance criteria",
      "Acceptance criteria are written as a bullet-point verification list. Which format is this?",
      "الـacceptance criteria مكتوبة كقايمة نقاط للتحقق. ده أنهي format؟",
      ["Rule-oriented acceptance criteria", "Scenario-oriented acceptance criteria",
       "Use-case-oriented acceptance criteria", "Test-script-oriented acceptance criteria"], "C",
      "4.5.2: the most common formats are scenario-oriented (for example Given/When/Then in BDD) and rule-oriented "
      "(for example a bullet-point verification list, or a table mapping inputs to outputs).",
      "حسب 4.5.2: أشهر شكلين: scenario-oriented (زي Given/When/Then في الـBDD)، وrule-oriented (زي قايمة نقاط للتحقق، "
      "أو جدول بيربط المدخلات بالمخرجات)."),

    # ------------------------------------------------------------------ chapter 5 (K3)
    M("CT-1119", 11, "FL-5.1.4", 3, "Three-point estimation",
      "For a test task the estimates are: optimistic a = 6, most likely m = 9 and pessimistic b = 18 person-days. "
      "Using three-point estimation, what are the estimate E and the standard deviation SD?",
      "لمهمة testing التقديرات كالتالي: optimistic a = 6، وmost likely m = 9، وpessimistic b = 18 person-days. "
      "بالـthree-point estimation، قيمة التقدير E والـstandard deviation SD كام؟",
      ["E = 10, SD = 2", "E = 11, SD = 2", "E = 9, SD = 4", "E = 10, SD = 12"], "D",
      "5.1.4: E = (a + 4m + b) / 6 = (6 + 36 + 18) / 6 = 10 and SD = (b - a) / 6 = 12 / 6 = 2. 11 is the plain average "
      "of the three values, and 12 is the range b - a.",
      "حسب 5.1.4: E = (a + 4m + b) / 6 = (6 + 36 + 18) / 6 = 10، وSD = (b - a) / 6 = 12 / 6 = 2. الـ11 هي متوسط "
      "التلات أرقام العادي، والـ12 هي الفرق b - a."),
    M("CT-1120", 11, "FL-5.1.4", 3, "Estimation based on ratios",
      "In past projects of this company the development-to-test effort ratio was 3:2. The development effort for a "
      "new project is estimated at 600 person-days. Using estimation based on ratios, what is the test effort?",
      "في مشاريع الشركة اللي فاتت نسبة مجهود التطوير للـtesting كانت 3:2. مجهود التطوير لمشروع جديد متقدر بـ600 "
      "person-days. بالـestimation based on ratios، مجهود الـtesting كام؟",
      ["400 person-days", "900 person-days", "240 person-days", "360 person-days"], "A",
      "5.1.4: with a 3:2 ratio, test effort = 600 x 2 / 3 = 400 person-days. 900 inverts the ratio; 240 and 360 "
      "divide by the total of 5 parts.",
      "حسب 5.1.4: النسبة 3:2، فمجهود الـtesting = 600 × 2 / 3 = 400 person-days. الـ900 بتقلب النسبة، والـ240 "
      "والـ360 بيقسموا على مجموع الأجزاء (5)."),
    M("CT-1121", 11, "FL-5.1.5", 3, "Risk-based prioritisation with a dependency",
      "Priorities (1 = highest): TC-A 2, TC-B 1, TC-C 3, TC-D 1. TC-B can only run after TC-C, because it needs the "
      "data that TC-C creates. Which execution order follows the priorities and the dependency?",
      "الأولويات (1 = الأعلى): TC-A 2، وTC-B 1، وTC-C 3، وTC-D 1. الـTC-B مينفعش يشتغل غير بعد TC-C، لأنه محتاج "
      "البيانات اللي TC-C بيعملها. أنهي ترتيب تنفيذ ماشي على الأولويات والاعتمادية؟",
      ["TC-D, TC-C, TC-B, TC-A", "TC-B, TC-D, TC-C, TC-A", "TC-D, TC-B, TC-A, TC-C", "TC-D, TC-A, TC-C, TC-B"], "B",
      "5.1.5: test cases run in priority order, but when a higher-priority test case depends on a lower-priority one, "
      "the lower-priority one must run first. TC-C therefore runs before TC-B, and TC-A (priority 2) runs after all "
      "the priority-1 work.",
      "حسب 5.1.5: الـtest cases بتشتغل بترتيب الأولوية، بس لو test case أولويته أعلى معتمد على واحد أولويته أقل، "
      "اللي أولويته أقل لازم يشتغل الأول. عشان كده TC-C قبل TC-B، والـTC-A (أولوية 2) بعد كل شغل الأولوية 1."),
    M("CT-1122", 11, "FL-5.1.5", 3, "Additional coverage prioritisation",
      "Coverage items covered by each test: T1 {1, 2, 3, 4}, T2 {3, 4, 5, 10}, T3 {5, 6, 7, 8, 9}, T4 {1, 9}. "
      "Using additional coverage prioritisation, which execution order is correct?",
      "الـcoverage items اللي كل test بيغطيها: T1 {1, 2, 3, 4}، وT2 {3, 4, 5, 10}، وT3 {5, 6, 7, 8, 9}، وT4 {1, 9}. "
      "بالـadditional coverage prioritisation، أنهي ترتيب تنفيذ صح؟",
      ["T3, T1, T2, T4", "T3, T2, T1, T4", "T1, T3, T2, T4", "T3, T1, T4, T2"], "C",
      "5.1.5: start with the test that covers the most items (T3: 5). Then pick the one that adds the most items not "
      "yet covered: T1 adds 4 (1-4), T2 adds 3 and T4 adds 1. After T3 and T1, T2 still adds item 10 and T4 adds "
      "nothing, so T2 comes before T4.",
      "حسب 5.1.5: نبدأ بالـtest اللي بيغطي أكتر عدد items (T3: خمسة). بعدها اللي بيضيف أكتر items لسه متغطتش: T1 بيضيف "
      "4 (من 1 لـ4)، وT2 بيضيف 3، وT4 بيضيف واحد. بعد T3 وT1، الـT2 لسه بيضيف item 10 والـT4 مش بيضيف حاجة، فـT2 قبل T4."),
    M("CT-1407", 14, "FL-5.5.1", 3, "Completing a defect report",
      "A defect report contains a title, the test object version, the environment (browser and OS), steps to "
      "reproduce and the actual result. Which important information is still missing?",
      "defect report فيه title، ونسخة الـtest object، والـenvironment (المتصفح ونظام التشغيل)، وخطوات إعادة المشكلة، "
      "والـactual result. إيه المعلومة المهمة اللي لسه ناقصة؟",
      ["The expected result, so the difference from the actual result is clear",
       "The name of the developer who most likely introduced the defect in the code",
       "The total number of test cases that passed in the same test cycle",
       "The tester's personal opinion of how the code should be rewritten"], "D",
      "5.5.1: a defect report describes the failure with steps to reproduce and both the expected and the actual "
      "results. Blaming a developer, unrelated pass counts and redesign opinions do not help to resolve the defect.",
      "حسب 5.5.1: الـdefect report بيوصف الفشل بخطوات إعادته وبالـexpected والـactual results مع بعض. تحديد مين "
      "المطور الغلطان، أو عدد الـtests اللي عدّت، أو رأي الـtester في إعادة كتابة الكود، مش بيساعدوا في حل المشكلة."),
]

# Learning objective and K-level for CTFL items written before v5 (K-level = the LO's K-level, as in the official tables).
TAGS = {
    "Q007": ("FL-1.3.1", "K2"), "Q008": ("FL-1.3.1", "K2"),
    "CT-202": ("FL-1.5.2", "K1"), "CT-301": ("FL-2.2.1", "K2"), "CT-303": ("FL-2.1.5", "K2"), "CT-304": ("FL-2.2.2", "K2"),
    "CT-307": ("FL-2.2.1", "K2"), "CT-308": ("FL-2.2.2", "K2"), "CT-401": ("FL-2.3.1", "K2"), "CT-403": ("FL-3.2.4", "K2"),
    "CT-404": ("FL-3.1.2", "K2"), "CT-601": ("FL-4.2.2", "K3"), "CT-602": ("FL-4.2.2", "K3"), "CT-604": ("FL-4.2.2", "K3"),
    "CT-701": ("FL-4.2.3", "K3"), "CT-702": ("FL-4.2.3", "K3"), "CT-901": ("FL-4.3.2", "K2"), "CT-902": ("FL-4.4.1", "K2"),
    "CT-1101": ("FL-5.1.3", "K2"), "CT-1102": ("FL-5.1.4", "K3"), "CT-1201": ("FL-5.2.2", "K2"), "CT-1301": ("FL-5.3.1", "K1"),
    "CT-1601": ("FL-6.2.1", "K1"),
}
