"""One question for every curriculum day that had none (30 days; days 79-80 are covered by genai.py).

Written items carry key points for the offline keyword check; MCQs follow the CTFL modules' format.
Java MCQs keep their runnable source in JAVA (tests/test_java_answers.py compiles and runs each one
and compares the output with the marked option when a JDK is installed). Selenium, Playwright and
GitHub facts were checked on 2026-12-17 against selenium.dev, playwright.dev and docs.github.com.
"""


def kp(en, ar, *kw):
    return {"en": en, "ar": ar, "kw": list(kw)}


def W(id, subject, day, topic, difficulty, en, ar, model_en, explain_ar, key, hint, source, chapter):
    return dict(kind="written", id=id, subject=subject, day=day, topic=topic, difficulty=difficulty, en=en, ar=ar,
                model_en=model_en, explain_ar=explain_ar, key=key, hint=hint, source=source, chapter=chapter)


def Q(id, subject, day, topic, difficulty, en, ar, options, pos, why_en, why_ar, source, chapter):
    return dict(kind="mcq", id=id, subject=subject, day=day, topic=topic, difficulty=difficulty, en=en, ar=ar,
                options=options, pos=pos, why_en=why_en, why_ar=why_ar, source=source, chapter=chapter)


S_CTFL = "Authored for SW Trainer — CTFL v4.0.1 (sections named in the answer); exam-preparation guidance written for SW Trainer"
S_ENG = "Authored for SW Trainer — coaching guidance; reporting items follow CTFL v4.0.1 §5.3"
S_JAVA = "Authored for SW Trainer — output checked by compiling and running the snippet (tests/test_java_answers.py)"
S_JAVA_W = "Authored for SW Trainer — Java SE documentation concepts (try-with-resources, exceptions, collections)"
S_JUNIT = "Authored for SW Trainer — JUnit 5 Assertions.assertThrows (JUnit User Guide)"
S_SEL = "Authored for SW Trainer — Selenium documentation: 'Page object models' and 'Waiting strategies' (selenium.dev, checked 2026-12-17)"
S_AUTO = "Authored for SW Trainer — test automation practice; no ShopLab defect details"
S_NF = "Authored for SW Trainer — safe, authorized-lab practice only (no load or security testing of public sites)"
S_GH = "Authored for SW Trainer — GitHub Docs 'Removing sensitive data from a repository' (revoke or rotate first), checked 2026-12-17"
S_DOCKER = "Authored for SW Trainer — Docker documentation concepts (images and containers)"
S_PW = "Authored for SW Trainer — Playwright documentation 'Auto-waiting' (playwright.dev/docs/actionability, checked 2026-12-17)"
S_CAP = "Authored coaching guidance for SW Trainer; reporting items follow CTFL v4.0.1 §5.3 and §5.5"

JAVA = {
    "JV-3701": ("int a = 7, b = 2;\nSystem.out.println(a / b + \" \" + a % b);", "3 1"),
    "JV-4001": ("static void change(int x) { x = 10; }\nstatic void rename(StringBuilder sb) { sb.append(\"!\"); }\n"
                "// in main:\nint n = 5; change(n);\nStringBuilder s = new StringBuilder(\"hi\"); rename(s);\nSystem.out.println(n + \" \" + s);", "5 hi!"),
    "JV-4301": ("class Notifier { String send() { return \"base\"; } }\nclass EmailNotifier extends Notifier {\n  @Override String send() { return \"email\"; }\n}\n"
                "// in main:\nNotifier n = new EmailNotifier();\nSystem.out.println(n.send());", "email"),
    "JV-4901": ("interface DiscountPolicy { BigDecimal apply(BigDecimal price); }\nclass TenPercentOff implements DiscountPolicy {\n"
                "  public BigDecimal apply(BigDecimal price) {\n    return price.multiply(new BigDecimal(\"0.90\")).setScale(2, RoundingMode.HALF_UP);\n  }\n}\n"
                "// in main:\nSystem.out.println(new TenPercentOff().apply(new BigDecimal(\"19.99\")));", "17.99"),
}


def code(qid):
    return "```\n" + JAVA[qid][0] + "\n```"


ITEMS = [
    # ------------------------------------------------------------ week 4: CTFL mocks and gate (days 17-20)
    W("CT-1701", "ctfl", 17, "Analysing a mock exam", "Intermediate",
      "After a timed CTFL mock you scored 31 of 40. How do you analyse your mistakes so that the remediation is useful? Say what you record for each wrong answer.",
      "بعد mock CTFL بوقت جبت 31 من 40. هتحلل غلطاتك إزاي عشان المراجعة تبقى مفيدة؟ قول هتسجل إيه لكل إجابة غلط.",
      "For each wrong answer record:\n- the chapter and learning objective (and K-level);\n- the type of question (definition, scenario, calculation);\n- why you chose the wrong option: did not know the term, confused two concepts, misread the question, or made a calculation slip;\n- the correct reasoning, with the syllabus section.\n\nThen group the misses by chapter and compare them with the exam weight (chapter 4 has 11 questions, chapter 5 has 9). Re-study the weakest high-weight chapters from the syllabus, practise unseen questions on them (not the same questions again), and take the next full mock on another day. Also note the time you needed, so you know whether pacing is a problem.",
      "لكل إجابة غلط سجّل:\n- الفصل والـlearning objective (والـK-level)؛\n- نوع السؤال (تعريف، سيناريو، حساب)؛\n- ليه اخترت الغلط: مش عارف المصطلح، ولا لخبطت بين مفهومين، ولا قريت السؤال غلط، ولا غلطة حسابية؛\n- التفكير الصح مع رقم القسم في المنهج.\n\nبعد كده جمّع الغلطات حسب الفصل وقارنها بوزن الفصل في الامتحان (الفصل 4 ليه 11 سؤال، والفصل 5 ليه 9). ذاكر الفصول التقيلة اللي غلطت فيها من المنهج، واتمرن على أسئلة جديدة فيها (مش نفس الأسئلة)، وادخل الـmock الكامل الجاي في يوم تاني. وسجّل الوقت اللي خدته عشان تعرف لو السرعة مشكلة.",
      [kp("Classify each miss by chapter and learning objective", "صنّف كل غلطة بالفصل والـLO", "chapter", "learning objective", "LO", "فصل"),
       kp("Find why each wrong option was chosen", "اعرف سبب كل اختيار غلط", "why", "confus", "misread", "reason", "سبب", "لخبط"),
       kp("Prioritise by exam weight and number of misses", "رتّب حسب وزن الفصل وعدد الغلطات", "weight", "priorit", "most", "وزن", "أولوي"),
       kp("Re-study the syllabus, then practise unseen questions (not repeats)", "ذاكر المنهج واتمرن على أسئلة جديدة", "syllabus", "unseen", "new question", "not repeat", "منهج", "جديد"),
       kp("Take the next full mock on another day", "الـmock الجاي في يوم تاني", "another day", "next mock", "different day", "يوم تاني")],
      "ابدأ بسؤال: الغلطة دي سببها إيه بالظبط؟ وبعدين: أنهي فصل وزنه كبير في الامتحان؟", S_CTFL, "CTFL · exam preparation"),
    W("CT-1801", "ctfl", 18, "Commonly confused CTFL terms", "Intermediate",
      "During remediation you keep confusing (1) confirmation testing with regression testing and (2) test analysis with test design. Write one short sentence for each term that would let you answer an exam question correctly.",
      "وإنت بتراجع بتلخبط بين (1) الـconfirmation testing والـregression testing و(2) الـtest analysis والـtest design. اكتب جملة قصيرة لكل مصطلح تخليك تجاوب صح في الامتحان.",
      "- Confirmation testing: checks that a specific defect has been fixed, for example by re-running the tests that failed because of it (CTFL 2.2.3).\n"
      "- Regression testing: checks that a change, including a fix, has not caused adverse effects elsewhere: in the same component, other components, connected systems or the environment (2.2.3).\n"
      "- Test analysis: decides what to test: it identifies testable features and defines and prioritises test conditions from the test basis (1.4.1).\n"
      "- Test design: decides how to test: it turns test conditions into test cases, coverage items, test data requirements and test environment requirements (1.4.1).",
      "- الـconfirmation testing: بيتأكد إن defect معين اتصلح، مثلًا بإعادة الاختبارات اللي كانت فاشلة بسببه (2.2.3).\n"
      "- الـregression testing: بيتأكد إن أي تغيير، حتى التصليح، معملش آثار سلبية في أماكن تانية: نفس الـcomponent، أو components تانية، أو أنظمة متوصلة، أو البيئة (2.2.3).\n"
      "- الـtest analysis: بيحدد نختبر إيه: الحاجات القابلة للاختبار والـtest conditions وأولوياتها من الـtest basis (1.4.1).\n"
      "- الـtest design: بيحدد نختبر إزاي: بيحوّل الـtest conditions لـtest cases وcoverage items واحتياجات بيانات وبيئة (1.4.1).",
      [kp("Confirmation testing checks the fix itself", "الـconfirmation بيتأكد من التصليح نفسه", "fix", "fixed", "defect", "اتصلح", "تصليح"),
       kp("Regression testing checks for side effects of a change", "الـregression بيدوّر على آثار جانبية", "side effect", "adverse", "elsewhere", "unchanged", "آثار", "تاني"),
       kp("Analysis = what to test (test conditions)", "الـanalysis = نختبر إيه", "what to test", "test condition", "إيه"),
       kp("Design = how to test (test cases)", "الـdesign = نختبر إزاي", "how to test", "test case", "إزاي")],
      "اسأل نفسك: الاختبار ده بيبص على الـfix نفسه ولا على اللي حواليه؟ وبيجاوب على 'إيه' ولا 'إزاي'؟", S_CTFL, "CTFL 1.4 / 2.2"),
    W("CT-1901", "ctfl", 19, "Progress vs completion reports", "Intermediate",
      "Explain the difference between a test progress report and a test completion report, and give one item that belongs only in each.",
      "اشرح الفرق بين الـtest progress report والـtest completion report، واديني بند واحد بيظهر في كل واحد بس.",
      "A test progress report is produced regularly during testing (for example daily or weekly) to support test control: it covers the testing period, progress against the schedule and notable deviations, impediments and workarounds, metrics, new and changed risks, and the testing planned for the next period. Only in a progress report: the testing planned for the next period.\n\n"
      "A test completion report is produced when a test level, iteration or project is complete, ideally when its exit criteria are met: it gives a test summary, evaluates testing and product quality against the original test plan (objectives and exit criteria), lists deviations, unmitigated risks and unfixed defects, and records lessons learned. Only in a completion report: lessons learned (CTFL 5.3.2).",
      "الـtest progress report بيطلع بانتظام أثناء الاختبار (يومي أو أسبوعي مثلًا) عشان التحكم في الاختبار: فيه فترة الاختبار، والتقدم مقابل الجدول والانحرافات، والعوائق وحلولها، والـmetrics، والمخاطر الجديدة أو المتغيرة، والاختبار المخطط للفترة الجاية. بند بيظهر فيه بس: الاختبار المخطط للفترة الجاية.\n\n"
      "الـtest completion report بيطلع لما test level أو iteration أو مشروع يخلص، والأفضل لما الـexit criteria تتحقق: فيه ملخص، وتقييم للاختبار والجودة مقابل الخطة الأصلية (الأهداف والـexit criteria)، والانحرافات، والمخاطر والـdefects اللي فضلت، والدروس المستفادة. بند بيظهر فيه بس: الدروس المستفادة (5.3.2).",
      [kp("Progress report is regular, during testing, for control", "الـprogress report منتظم أثناء الاختبار", "regular", "during", "daily", "weekly", "control", "أثناء", "منتظم"),
       kp("Completion report is at the end of a level, iteration or project", "الـcompletion report في الآخر", "end", "complete", "exit criteria", "الآخر", "خلص"),
       kp("Next-period plan only in progress reports", "خطة الفترة الجاية في الـprogress بس", "next period", "planned", "الفترة الجاية"),
       kp("Lessons learned / unmitigated risks in the completion report", "الدروس المستفادة في الـcompletion", "lessons learned", "unmitigated", "unfixed", "الدروس")],
      "فكّر: التقرير ده بيتكتب والاختبار شغال، ولا بعد ما يخلص؟", S_CTFL, "CTFL 5.3.2"),
    W("CT-2001", "ctfl", 20, "Planning remediation after the gate", "Intermediate",
      "Your two full mocks scored 88% and 93% on different days. Your gate needs 90% on two fresh forms. Write a short remediation plan for the next three study days.",
      "الامتحانين الكاملين جابوا 88% و93% في يومين مختلفين، والبوابة محتاجة 90% في امتحانين جداد. اكتب خطة مراجعة قصيرة للتلات أيام مذاكرة الجايين.",
      "The gate is not passed yet: only one form is at 90% or more.\n"
      "- Day 1: list every miss from both mocks by chapter and learning objective; pick the two weakest chapters, weighted by their exam share; re-read those syllabus sections and write flashcards for the terms you confused.\n"
      "- Day 2: practise unseen questions on those chapters, including the K3 calculations (BVA, decision tables, state transitions, estimation); review spaced flashcards.\n"
      "- Day 3 (a different day from the earlier mocks): take one fresh full timed form you have not seen (the next unseen app mock or an official sample exam set you have not taken) and record the score honestly. Do not retake a seen form: a repeat is not fresh evidence.",
      "البوابة لسه متعدّتش: نتيجة واحدة بس 90% أو أكتر.\n"
      "- اليوم 1: اكتب كل غلطة من الامتحانين بالفصل والـLO، واختار أضعف فصلين مع مراعاة وزنهم في الامتحان، واقرا أقسامهم في المنهج، واعمل flashcards للمصطلحات اللي بتتلخبط فيها.\n"
      "- اليوم 2: اتمرن على أسئلة جديدة في الفصلين دول، ومنها حسابات الـK3 (BVA وdecision tables وstate transitions والتقدير)، وراجع الـflashcards.\n"
      "- اليوم 3 (يوم مختلف عن الامتحانات اللي فاتت): ادخل امتحان كامل بوقت مشفتهوش قبل كده (الـmock الجاي في التطبيق أو set رسمي محلتهوش)، وسجّل الدرجة بأمانة. متعيدش امتحان شفته: التكرار مش دليل جديد.",
      [kp("The gate is not passed (88% is below 90%)", "البوابة لسه متعدتش", "not passed", "below", "88", "لسه", "أقل"),
       kp("Analyse misses by chapter and learning objective", "حلل الغلطات بالفصل والـLO", "chapter", "learning objective", "LO", "فصل"),
       kp("Practise unseen questions, not repeats", "أسئلة جديدة مش متكررة", "unseen", "not repeat", "fresh", "جديد"),
       kp("A fresh full timed form on a different day", "امتحان جديد كامل بوقت في يوم تاني", "different day", "timed", "full", "يوم تاني", "وقت")],
      "ابدأ بالسؤال: البوابة اتعدّت ولا لأ؟ وبعدين: إيه اللي يخلّي المحاولة الجاية دليل جديد فعلًا؟", S_CTFL, "CTFL · exam preparation"),

    # ------------------------------------------------------------ week 7: engineering (days 34-35)
    W("EN-3401", "engineering", 34, "Writing a test status report", "Intermediate",
      "Write a short status report (5–6 lines, in English) for a sprint in which 50 test cases were planned: 42 were executed and 2 of them failed, 3 are blocked because the test environment is missing, and the rest have not been run yet. What must the report say about release risk?",
      "اكتب status report قصير (5–6 سطور بالإنجليزي) لـsprint كان مخطط فيه 50 test case: اتنفذ 42 منهم 2 فشلوا، و3 blocked عشان بيئة الاختبار مش موجودة، والباقي لسه متنفذش. التقرير لازم يقول إيه عن خطر الإطلاق؟",
      "Example:\n\"Sprint 7 test status (12 Dec): 42 of 50 planned test cases executed (84%): 40 passed, 2 failed (DEF-31, DEF-32, both medium severity). 3 are blocked because the payment test environment is not available (owner: DevOps, expected Sunday). 5 have not been run yet. Risk: payment refunds are untested until the environment is ready, so releasing now would ship untested payment behaviour. Next: run the 8 remaining cases when the environment is up; decision needed from the PO on DEF-31.\"\n\n"
      "The numbers add up and keep their denominators (40 + 2 = 42 executed; 42 + 3 blocked + 5 not run = 50). Blocked work is named with its reason, owner and impact, failures are linked to defect reports, and the residual risk is stated plainly so stakeholders can decide.",
      "مثال:\n\"Sprint 7 test status (12 Dec): 42 of 50 planned test cases executed (84%): 40 passed, 2 failed (DEF-31, DEF-32, both medium severity). 3 are blocked because the payment test environment is not available (owner: DevOps, expected Sunday). 5 have not been run yet. Risk: payment refunds are untested until the environment is ready, so releasing now would ship untested payment behaviour. Next: run the 8 remaining cases when the environment is up; decision needed from the PO on DEF-31.\"\n\n"
      "الأرقام لازم تتجمع صح ومعاها المقام (40 + 2 = 42 اتنفذوا، و42 + 3 blocked + 5 لسه = 50). الـblocked بيتكتب سببه ومسؤوله وأثره، والفشل مربوط بـdefect reports، والخطر المتبقي مكتوب بوضوح عشان الـstakeholders يقرروا.",
      [kp("Numbers with denominators that add up", "أرقام بمقام ومتسقة", "of 50", "42", "40 passed", "denominator", "/50"),
       kp("Blocked tests with reason, owner and impact", "الـblocked بسببه ومسؤوله", "blocked", "environment", "owner", "بيئة"),
       kp("Failures linked to defect reports", "الفشل مربوط بـdefects", "defect", "DEF", "bug", "failed"),
       kp("Residual release risk stated plainly", "خطر الإطلاق مكتوب بوضوح", "risk", "untested", "release", "خطر"),
       kp("Next steps or decision needed", "الخطوات الجاية أو القرار المطلوب", "next", "decision", "plan", "الجاي", "قرار")],
      "اتأكد إن الأرقام بتتجمع: اتنفذ + blocked + لسه = المخطط.", S_ENG, "Engineering · reporting"),
    W("EN-3501", "engineering", 35, "Handling 'it works on my machine'", "Intermediate",
      "A developer replies to your defect report: \"It works on my machine.\" How do you respond professionally and move the issue forward?",
      "مطور رد على الـdefect report بتاعك: \"It works on my machine.\" هترد إزاي باحترافية وتخلي المشكلة تتحرك لقدام؟",
      "Stay factual and do not take it personally. Share exact evidence: build or version, environment (browser, OS, configuration, test data), steps, expected and actual results, logs or screenshots. Compare the two environments to find the difference (versions, configuration, data, permissions, cache). Offer to reproduce it together or to share your environment. If it still cannot be reproduced, agree what extra information to collect next time and update the report. If you disagree about priority, take it to the team or product owner with the impact on users, instead of arguing.",
      "خليك على الحقايق ومتاخدهاش على نفسك. ابعت دليل دقيق: الـbuild أو الإصدار، والبيئة (المتصفح ونظام التشغيل والإعدادات والـtest data)، والخطوات، والـexpected والـactual، والـlogs أو الـscreenshots. قارنوا البيئتين عشان تلاقوا الفرق (إصدارات، إعدادات، بيانات، صلاحيات، cache). اعرض إنكم تكرروا المشكلة مع بعض أو شارك البيئة بتاعتك. لو برضه مش بتتكرر، اتفقوا على معلومات زيادة تتجمع المرة الجاية وحدّث التقرير. ولو الخلاف على الأولوية، ارجع للفريق أو الـproduct owner بأثر المشكلة على المستخدمين بدل الجدال.",
      [kp("Stay factual and non-blaming", "خليك على الحقايق من غير لوم", "fact", "calm", "not personal", "professional", "حقايق", "هادي"),
       kp("Share exact environment and evidence", "ابعت البيئة والدليل", "environment", "version", "build", "log", "screenshot", "بيئة", "دليل"),
       kp("Compare environments to find the difference", "قارن البيئتين", "compare", "difference", "config", "قارن", "فرق"),
       kp("Reproduce together", "كرروها مع بعض", "together", "pair", "reproduce", "مع بعض"),
       kp("Update the report / escalate priority with impact", "حدّث التقرير أو صعّد بالأثر", "update", "product owner", "impact", "escalat", "حدّث", "أثر")],
      "الهدف مش تكسب النقاش؛ الهدف إن المشكلة تتكرر قدام الاتنين.", S_ENG, "Engineering · communication"),

    # ------------------------------------------------------------ weeks 8-11: Java
    Q("JV-3701", "java", 37, "Integer division and remainder", "Beginner",
      "What does this Java code print?\n" + code("JV-3701"), "الكود ده بيطبع إيه؟",
      ["3 1", "3.5 1", "3.5 0", "4 1"], "C",
      "Both operands are int, so 7 / 2 is integer division and gives 3; 7 % 2 is the remainder, 1. String concatenation then gives \"3 1\".",
      "الاتنين int، فـ7 / 2 قسمة صحيحة وبتدي 3، و7 % 2 الباقي وهو 1، والـconcatenation بيدي \"3 1\".",
      S_JAVA, "Java · operators"),
    Q("JV-4001", "java", 40, "Java is pass-by-value", "Intermediate",
      "What does this Java code print?\n" + code("JV-4001"), "الكود ده بيطبع إيه؟",
      ["5 hi!", "10 hi!", "5 hi", "10 hi"], "B",
      "Java passes arguments by value. change() gets a copy of n, so n stays 5. rename() gets a copy of the reference, which still points to the same StringBuilder, so the object is changed to \"hi!\".",
      "الـJava بتبعت الـarguments بالقيمة. change() بتاخد نسخة من n فـn بتفضل 5. أما rename() فبتاخد نسخة من الـreference اللي بتشاور على نفس الـStringBuilder، فالـobject نفسه بيتغير لـ\"hi!\".",
      S_JAVA, "Java · methods"),
    W("JV-4201", "java", 42, "Encapsulation and invariants", "Intermediate",
      "A CartItem's quantity must always be between 1 and 5. Explain how encapsulation enforces this rule in Java, and list the boundary tests you would write.",
      "الكمية في CartItem لازم تفضل دايمًا من 1 لـ5. اشرح إزاي الـencapsulation بيفرض القاعدة دي في Java، واكتب الـboundary tests اللي هتعملها.",
      "Make the field private so no other class can set it directly. Validate in the constructor and in setQuantity(): if the value is below 1 or above 5, throw an IllegalArgumentException and leave the current value unchanged. Expose a getter, and a setter only if changes are allowed. Then every CartItem object always satisfies the invariant.\n\n"
      "Boundary tests (2-value BVA): 0 → exception, 1 → accepted, 5 → accepted, 6 → exception; also check that after a rejected setQuantity(6) the quantity is still the old value, and that the constructor rejects 0.",
      "خلّي الـfield يبقى private عشان مفيش class تانية تغيّره مباشرة. اعمل validation في الـconstructor وفي setQuantity(): لو القيمة أقل من 1 أو أكبر من 5 ارمي IllegalArgumentException وسيب القيمة الحالية زي ما هي. اعرض getter، وsetter بس لو التغيير مسموح. كده أي object من CartItem هيفضل ملتزم بالقاعدة.\n\n"
      "الـboundary tests (2-value BVA): الـ0 تترفض بـexception، والـ1 تتقبل، والـ5 تتقبل، والـ6 تترفض بـexception؛ وكمان اتأكد إن بعد setQuantity(6) المرفوضة الكمية فضلت القديمة، وإن الـconstructor بيرفض 0.",
      [kp("Private field", "field من نوع private", "private"),
       kp("Validation in constructor and setter", "validation في الـconstructor والـsetter", "constructor", "setter", "setQuantity", "validat"),
       kp("Invalid values throw an exception", "القيم الغلط بترمي exception", "exception", "IllegalArgument", "throw"),
       kp("Boundary values 0, 1, 5, 6", "القيم الحدية 0 و1 و5 و6", "0", "1", "5", "6", "boundar"),
       kp("State unchanged after a rejected update", "الحالة متتغيرش بعد الرفض", "unchanged", "still", "old value", "متتغيرش")],
      "مين يقدر يغيّر الـquantity؟ ولو حد بعت 6، الـobject يعمل إيه؟", S_JAVA_W, "Java · OOP"),
    Q("JV-4301", "java", 43, "Dynamic dispatch", "Intermediate",
      "What does this Java code print?\n" + code("JV-4301"), "الكود ده بيطبع إيه؟",
      ["email", "base", "A compile error", "A ClassCastException"], "D",
      "The variable's type is Notifier, but the object is an EmailNotifier. Java chooses an overridden instance method at run time from the object's class (dynamic dispatch), so it prints \"email\".",
      "نوع المتغير Notifier، بس الـobject نفسه EmailNotifier. الـJava بتختار الـmethod اللي اتعملها override وقت التشغيل حسب class الـobject (dynamic dispatch)، فبيطبع \"email\".",
      S_JAVA, "Java · OOP"),
    Q("JV-4901", "java", 49, "BigDecimal rounding in a policy", "Intermediate",
      "What does this Java code print? (imports for java.math.BigDecimal and java.math.RoundingMode are present)\n" + code("JV-4901"),
      "الكود ده بيطبع إيه؟ (الـimports بتاعة BigDecimal وRoundingMode موجودة)",
      ["17.99", "17.991", "18.00", "17.98"], "A",
      "19.99 × 0.90 = 17.991. setScale(2, HALF_UP) keeps two decimals; the dropped digit is 1, so the value rounds to 17.99. Using BigDecimal with an explicit rounding rule avoids the surprises of double for money.",
      "19.99 × 0.90 = 17.991. الـsetScale(2, HALF_UP) بيخلي رقمين عشريين، والرقم اللي اتشال 1 فالنتيجة 17.99. استخدام BigDecimal بقاعدة تقريب واضحة بيتجنب مفاجآت الـdouble مع الفلوس.",
      S_JAVA, "Java · interfaces"),
    W("JV-5301", "java", 53, "Robust CSV reading", "Intermediate",
      "Your Java CSV reader must report invalid rows without losing the valid ones. Describe your approach and the tests you would write.",
      "الـCSV reader بتاعك في Java لازم يبلّغ عن الصفوف الغلط من غير ما يضيّع الصفوف السليمة. اشرح طريقتك والاختبارات اللي هتكتبها.",
      "Open the file with try-with-resources, so the reader is closed even when an exception is thrown. Read line by line and validate each row inside its own try/catch (for example NumberFormatException for a bad quantity). Keep valid records in one list and errors in another, with the line number and the reason. One bad row must not stop the rest. A missing or unreadable file is a different case: report it clearly instead of returning an empty result silently. Do not log personal data from the rows.\n\n"
      "Tests: missing file; empty file; header only; a row with a missing field; a non-numeric quantity; extra columns; a blank line; a bad row between two valid rows (both valid rows are still loaded and the error names the right line).",
      "افتح الملف بـtry-with-resources عشان الـreader يتقفل حتى لو حصل exception. اقرا سطر سطر واعمل validation لكل صف في try/catch لوحده (زي NumberFormatException لكمية غلط). خلّي الصفوف السليمة في list والأخطاء في list تانية فيها رقم السطر والسبب. صف واحد غلط ميوقفش الباقي. الملف المش موجود أو مش مقروء حالة مختلفة: بلّغ عنها بوضوح بدل ما ترجّع نتيجة فاضية في صمت. ومتسجلش بيانات شخصية من الصفوف في الـlogs.\n\n"
      "الاختبارات: ملف مش موجود؛ ملف فاضي؛ header بس؛ صف ناقص field؛ كمية مش رقم؛ أعمدة زيادة؛ سطر فاضي؛ صف غلط بين صفين سليمين (الاتنين السليمين يتحملوا والخطأ يذكر السطر الصح).",
      [kp("try-with-resources closes the file", "try-with-resources بيقفل الملف", "try-with-resources", "close", "resource"),
       kp("Validate each row separately and record line number and reason", "validation لكل صف مع رقم السطر والسبب", "line number", "each row", "per row", "reason", "رقم السطر"),
       kp("Valid rows are kept", "الصفوف السليمة بتفضل", "valid row", "keep", "not lose", "continue", "السليم"),
       kp("Missing or empty file handled clearly", "الملف المش موجود أو الفاضي", "missing file", "empty", "not found", "مش موجود", "فاضي"),
       kp("Tests for malformed rows", "اختبارات للصفوف الغلط", "malformed", "missing field", "non-numeric", "invalid", "غلط")],
      "فرّق بين خطأ في صف واحد وخطأ في الملف كله.", S_JAVA_W, "Java · files"),
    Q("JV-5401", "java", 54, "Asserting exceptions in JUnit 5", "Intermediate",
      "item.setQuantity(0) must throw an IllegalArgumentException. Which JUnit 5 check tests this correctly?",
      "item.setQuantity(0) لازم ترمي IllegalArgumentException. أنهي check في JUnit 5 بيختبر ده صح؟",
      ["assertThrows(IllegalArgumentException.class, () -> item.setQuantity(0));",
       "assertEquals(IllegalArgumentException.class, item.setQuantity(0));",
       "try { item.setQuantity(0); } catch (IllegalArgumentException e) { /* ok */ }",
       "assertTrue(item.getQuantity() != 0, \"quantity must not be 0\");"], "B",
      "assertThrows runs the lambda and fails unless the given exception type is thrown. The try/catch without fail() passes even when nothing is thrown (a false positive); assertEquals on a void method does not compile; the last check never calls setQuantity(0).",
      "الـassertThrows بيشغّل الـlambda ويفشل لو الـexception المطلوب مترماش. الـtry/catch من غير fail() بينجح حتى لو مفيش exception (false positive)، والـassertEquals على method بترجّع void مش هيعمل compile، وآخر check مش بينادي setQuantity(0) أصلًا.",
      S_JUNIT, "Java · unit testing"),
    W("JV-5501", "java", 55, "Explaining time complexity", "Intermediate",
      "In a programming gate you must find duplicate IDs in a list of n orders and explain the time complexity. Compare (a) two nested loops with (b) a HashSet, and name the trade-off.",
      "في programming gate لازم تلاقي IDs متكررة في list فيها n أوردر وتشرح الـtime complexity. قارن بين (a) loopين جوه بعض و(b) HashSet، وقول المقايضة (trade-off).",
      "(a) Comparing every pair with two nested loops takes O(n²) time and O(1) extra memory.\n"
      "(b) Adding each ID to a HashSet takes O(n) time on average: add() returns false when the ID is already there, so the duplicate is found in one pass. It needs O(n) extra memory.\n"
      "Trade-off: the HashSet is much faster for large n but uses more memory, and its average-case speed relies on good hashing. If the IDs are objects instead of strings or numbers, equals() and hashCode() must be implemented consistently.",
      "(a) مقارنة كل اتنين بـloopين جوه بعض بتاخد O(n²) وقت وO(1) ذاكرة زيادة.\n"
      "(b) إضافة كل ID لـHashSet بتاخد O(n) وقت في المتوسط: الـadd() بترجّع false لو الـID موجود، فبنلاقي المتكرر في لفة واحدة، بس محتاج O(n) ذاكرة زيادة.\n"
      "المقايضة: الـHashSet أسرع بكتير مع n كبيرة بس بياخد ذاكرة أكتر، وسرعته في المتوسط معتمدة على hashing كويس. ولو الـIDs objects مش strings أو أرقام، لازم equals() وhashCode() يبقوا متسقين.",
      [kp("Nested loops: O(n²)", "اللوبات المتداخلة O(n²)", "n²", "n^2", "n2", "quadratic"),
       kp("HashSet: O(n) on average", "الـHashSet بـO(n) في المتوسط", "O(n)", "linear", "average"),
       kp("Extra memory for the set", "ذاكرة زيادة للـset", "memory", "space", "ذاكرة"),
       kp("equals()/hashCode() for object IDs", "equals وhashCode للـobjects", "equals", "hashCode")],
      "كام مقارنة بتحصل في اللوبين؟ وإيه اللي الـHashSet بيوفره مقابل إيه؟", S_JAVA_W, "Java · problem solving"),

    # ------------------------------------------------------------ weeks 13-15: automation
    W("AU-6401", "automation", 64, "Independent UI tests", "Intermediate",
      "Your Selenium cart tests sometimes fail because an earlier test left items in the cart. How do you make each test independent?",
      "الـSelenium tests بتاعة الـcart ساعات بتفشل عشان test قبلها ساب حاجات في الـcart. هتخلي كل test مستقل إزاي؟",
      "Each test must create the state it needs and must not rely on the order tests run in:\n- start every test with a fresh browser session (a new driver or a cleared session) in @BeforeMethod, and close it in @AfterMethod;\n- set up preconditions directly (for example empty the cart or create test data through the API or a reset endpoint of your own lab) instead of through another test;\n- use unique test data per test (for example its own user), so parallel runs do not collide;\n- check the precondition at the start (the cart is empty) so a broken setup fails clearly;\n- avoid dependsOnMethods and priority for passing state between tests.",
      "كل test لازم يجهز الحالة اللي محتاجها ومايعتمدش على ترتيب التشغيل:\n- ابدأ كل test بـsession جديدة (driver جديد أو session متنضفة) في @BeforeMethod، واقفلها في @AfterMethod؛\n- جهّز الـpreconditions مباشرة (زي تفضية الـcart أو عمل test data عن طريق الـAPI أو reset endpoint في المعمل بتاعك) مش عن طريق test تاني؛\n- استخدم بيانات خاصة بكل test (زي user لوحده) عشان التشغيل المتوازي ميتلخبطش؛\n- اتأكد من الـprecondition في الأول (الـcart فاضي) عشان لو الـsetup بايظ يفشل بوضوح؛\n- متستخدمش dependsOnMethods أو priority عشان تنقل حالة بين الـtests.",
      [kp("Fresh session per test (setup/teardown)", "session جديدة لكل test", "fresh", "new session", "BeforeMethod", "AfterMethod", "teardown", "جديد"),
       kp("Set preconditions directly (API/reset), not via other tests", "جهّز الـpreconditions مباشرة", "API", "reset", "precondition", "setup", "clean"),
       kp("No dependence on test order", "مفيش اعتماد على الترتيب", "order", "dependsOn", "independent", "ترتيب", "مستقل"),
       kp("Unique test data per test", "بيانات خاصة بكل test", "unique", "own user", "test data", "بيانات")],
      "لو شغلت الـtest ده لوحده أو آخر واحد، لازم ينجح بنفس الطريقة.", S_AUTO, "Automation · TestNG"),
    Q("AU-6701", "automation", 67, "Assertions and page objects", "Intermediate",
      "In the Page Object Model, where should the check \"the order total equals 180.00\" be written?",
      "في الـPage Object Model، الـcheck اللي بيقول \"إجمالي الأوردر = 180.00\" يتكتب فين؟",
      ["In the test method: the page object returns getTotal(), and the test asserts it",
       "Inside every method of the CheckoutPage class, after each action",
       "In the WebDriver setup class, after the browser has started",
       "In the page object's constructor, together with the check that the page has loaded"], "C",
      "Selenium's documentation says page objects should never make verifications or assertions; they provide the page's services and state, and the test asserts. The one check that belongs in a page object is that the page (and critical elements) loaded correctly, usually when the page object is created.",
      "توثيق Selenium بيقول إن الـpage objects عمرها ما تعمل verifications أو assertions؛ هي بتقدّم خدمات الصفحة وحالتها، والـtest هو اللي بيعمل الـassert. الـcheck الوحيد المسموح جوه الـpage object هو إن الصفحة (والعناصر المهمة) اتحملت صح، وغالبًا وقت إنشاء الـpage object.",
      S_SEL, "Automation · POM"),
    W("AU-7201", "automation", 72, "Classifying a UI failure with API evidence", "Advanced",
      "A UI test 'add to cart' fails, but calling the cart API directly shows that the item was added (200 OK, item listed). How do you investigate and classify the failure?",
      "UI test 'add to cart' فشل، بس لما ناديت الـcart API مباشرة لقيت إن المنتج اتضاف (200 OK والمنتج موجود). هتحقق إزاي وتصنّف الفشل؟",
      "The back end seems to work, so look at the UI layer and the test itself:\n- Reproduce manually in the browser with the same data and check what the page shows.\n- Check the screenshot, the DOM and the browser console/network at the moment of failure: did the UI call the API, did it get the response, did the page update?\n- Test defect? A stale locator, a missing wait for the cart badge to update, or an assertion on the wrong element.\n- Environment or session issue? The API call may have used a different session or cookie than the browser, so the browser's cart really is empty.\n- Product defect? The page does not refresh the cart after a successful response.\nClassify it as a product defect, an automation defect or an environment issue based on that evidence, and record the evidence either way.",
      "الـback end شكله شغال، فبص على طبقة الـUI والـtest نفسه:\n- كرر يدويًا في المتصفح بنفس البيانات وشوف الصفحة بتعرض إيه.\n- بص على الـscreenshot والـDOM والـconsole والـnetwork وقت الفشل: الـUI نادى الـAPI؟ الرد وصل؟ الصفحة اتحدثت؟\n- defect في الـtest؟ locator قديم، أو مفيش wait لحد ما رقم الـcart يتحدث، أو assert على عنصر غلط.\n- مشكلة بيئة أو session؟ يمكن نداء الـAPI استخدم session أو cookie غير المتصفح، فالـcart بتاع المتصفح فاضي فعلًا.\n- defect في المنتج؟ الصفحة مش بتحدّث الـcart بعد رد ناجح.\nصنّفه product defect أو automation defect أو مشكلة بيئة حسب الدليل، وسجّل الدليل في كل الحالات.",
      [kp("Reproduce manually and compare UI with API", "كرر يدويًا وقارن الـUI بالـAPI", "manual", "reproduce", "compare", "يدوي", "قارن"),
       kp("Check screenshot, DOM, console and network", "screenshot وDOM وconsole وnetwork", "screenshot", "DOM", "console", "network"),
       kp("Test defect: locator or wait", "defect في الـtest: locator أو wait", "locator", "wait", "test defect", "automation"),
       kp("Session/cookie mismatch between API and browser", "اختلاف الـsession أو الـcookie", "session", "cookie"),
       kp("Classify with evidence: product, automation or environment", "صنّف بالدليل", "classif", "product defect", "environment", "evidence", "صنّف", "دليل")],
      "الـAPI قال إن الداتا موجودة؛ يبقى السؤال: الصفحة شافتها ولا الـtest بص في المكان الغلط؟", S_AUTO, "Automation · investigation"),
    Q("AU-7501", "automation", 75, "Waiting strategies", "Intermediate",
      "An element appears a few seconds after an AJAX call. Which approach follows the Selenium documentation?",
      "عنصر بيظهر بعد كام ثانية من AJAX call. أنهي طريقة مطابقة لتوثيق Selenium؟",
      ["An explicit wait for a specific condition, with no implicit wait also set",
       "Thread.sleep(5000) before every step that touches the new element on the page",
       "A long implicit wait combined with explicit waits, for extra safety on slow pages",
       "Refreshing the page in a loop until the element appears in the DOM"], "D",
      "An explicit wait polls for a condition (for example element visible) and continues as soon as it is true. The Selenium documentation warns not to mix implicit and explicit waits, because the timeouts can combine unpredictably; fixed sleeps either waste time or are too short.",
      "الـexplicit wait بيستنى شرط معين (زي إن العنصر يظهر) ويكمّل أول ما يتحقق. توثيق Selenium بيحذّر من خلط الـimplicit والـexplicit waits لأن الأوقات ممكن تتجمع بشكل مش متوقع، والـsleep الثابت يا إما بيضيع وقت يا إما بيبقى قليل.",
      S_SEL, "Automation · waits"),

    # ------------------------------------------------------------ weeks 17-18: non-functional
    W("NF-8201", "nonfunctional", 82, "Designing a safe local load test", "Intermediate",
      "Design a small, safe load test for the GET /products endpoint of your local practice lab. State the workload, ramp-up, duration, stop conditions, and what you will and will not conclude.",
      "صمّم load test صغير وآمن لـGET /products في المعمل المحلي بتاعك. حدد الـworkload والـramp-up والمدة وإمتى توقف، وهتستنتج إيه ومش هتستنتج إيه.",
      "- Target: localhost only, your own lab; never a public or third-party site.\n- Baseline: 1 virtual user for 1–2 minutes, then 5 virtual users.\n- Ramp-up: add users gradually (for example one every 5 seconds); then hold for a fixed duration (for example 2 minutes) with the same think time in each run.\n- Data: a read-only GET, so the runs do not change the data.\n- Measure: response time percentiles (p50, p95), throughput (requests per second) and error rate, plus the machine's CPU and memory.\n- Stop conditions: errors above an agreed limit (for example 5%), or the machine becomes unstable.\n- Repeat each run once under the same conditions and record the tool, versions and hardware.\n- Conclusions: only about this machine and configuration. Do not extrapolate to production or to more users than you tested.",
      "- الهدف: localhost بس، المعمل بتاعك؛ عمره ما يبقى موقع عام أو لطرف تالت.\n- الـbaseline: مستخدم افتراضي واحد لدقيقة أو اتنين، وبعدين 5.\n- الـramp-up: زوّد المستخدمين بالتدريج (مثلًا واحد كل 5 ثواني)، وبعدين ثبّت لمدة محددة (مثلًا دقيقتين) بنفس الـthink time في كل تشغيل.\n- البيانات: GET للقراءة بس عشان التشغيل ميغيرش الداتا.\n- القياس: percentiles لزمن الاستجابة (p50 وp95)، والـthroughput (طلبات في الثانية)، ونسبة الأخطاء، وكمان CPU والذاكرة على الجهاز.\n- إمتى توقف: لو الأخطاء عدّت حد متفق عليه (مثلًا 5%) أو الجهاز بقى مش مستقر.\n- كرر كل تشغيل مرة تحت نفس الظروف وسجّل الأداة والإصدارات والجهاز.\n- الاستنتاج: عن الجهاز والإعدادات دي بس. متعممش على الـproduction ولا على عدد مستخدمين أكبر من اللي جربته.",
      [kp("Localhost / authorized lab only", "localhost أو معمل مسموح بس", "localhost", "own lab", "local", "authoriz", "محلي"),
       kp("Workload with ramp-up and duration", "workload بـramp-up ومدة", "ramp", "duration", "virtual user", "users", "مدة"),
       kp("Metrics: percentiles, throughput, error rate", "percentiles وthroughput وerror rate", "p95", "percentile", "throughput", "error rate"),
       kp("Stop conditions", "شروط الإيقاف", "stop", "abort", "unstable", "توقف"),
       kp("No extrapolation to production", "مفيش تعميم على الـproduction", "extrapolat", "production", "not conclude", "تعميم")],
      "ابدأ بسؤال: مين مسموح لي أحمّل عليه؟ وبعدين: هقيس إيه، وإمتى أوقف؟", S_NF, "Non-functional · performance"),
    W("NF-8601", "nonfunctional", 86, "Negative security checks in a lab", "Intermediate",
      "Write three negative security checks for a protected endpoint in your own lab, and explain how you report a result without claiming an exploit.",
      "اكتب 3 negative security checks لـendpoint محمي في المعمل بتاعك، واشرح هتبلّغ عن النتيجة إزاي من غير ما تدّعي exploit.",
      "Checks (dummy accounts in your own lab only):\n1. Call the endpoint with no session cookie or token → expect 401 or a redirect to login, and no data.\n2. Log in as dummy user A and request a resource that belongs to dummy user B → expect 403 or 404, never B's data (authorisation).\n3. Log out, then reuse the old session cookie → expect it to be rejected.\n(Also possible: malformed or oversized input → a validation error, not a 500 with a stack trace.)\n\n"
      "Reporting: write what you observed (request, response, status code, evidence), the expected behaviour from the requirement or security principle, and the risk. Label it as observed behaviour or as a potential vulnerability that needs review. Do not go further than the check, and do not use real data.",
      "الـchecks (بحسابات وهمية في المعمل بتاعك بس):\n1. نادِ الـendpoint من غير session cookie أو token، والمتوقع 401 أو تحويل لصفحة الدخول ومفيش بيانات.\n2. ادخل بالمستخدم الوهمي A واطلب حاجة بتاعة المستخدم B، والمتوقع 403 أو 404، وعمره ما يرجّع بيانات B (authorization).\n3. اعمل logout وبعدين استخدم الـsession cookie القديمة، والمتوقع إنها تترفض.\n(وممكن كمان: input غلط أو كبير جدًا، والمتوقع validation error مش 500 فيه stack trace.)\n\n"
      "التبليغ: اكتب اللي شفته (الـrequest والـresponse والـstatus code والدليل)، والسلوك المتوقع من الـrequirement أو مبدأ الأمان، والخطر. وصنّفه سلوك اتشاف أو ثغرة محتملة محتاجة مراجعة. متكملش أبعد من الـcheck، ومتستخدمش بيانات حقيقية.",
      [kp("No session/token → 401 or login redirect", "من غير session النتيجة 401", "401", "without", "no token", "no cookie", "unauth"),
       kp("Other user's resource → 403/404 (authorisation)", "بيانات مستخدم تاني النتيجة 403", "403", "another user", "other user", "authoriz"),
       kp("Old session after logout is rejected", "الـsession القديمة بعد الـlogout", "logout", "old session", "reuse"),
       kp("Observed behaviour vs potential vulnerability", "سلوك اتشاف مقابل ثغرة محتملة", "observed", "potential", "اتشاف", "محتمل"),
       kp("Own lab, dummy data only", "المعمل بتاعك وبيانات وهمية بس", "own lab", "dummy", "lab", "وهمي", "معمل")],
      "فكّر في 3 أسئلة: مين إنت؟ مسموح لك بإيه؟ والـsession بتنتهي إمتى؟", S_NF, "Non-functional · security"),
    Q("NF-8701", "nonfunctional", 87, "A secret pushed to a repository", "Intermediate",
      "You find a real API key committed to your public test repository. What should you do first?",
      "لقيت API key حقيقي متعمله commit في الـrepository العام بتاع الاختبارات. أول حاجة تعملها إيه؟",
      ["Revoke or rotate the key, then clean the history and add protection",
       "Delete the file in a new commit and carry on with the same key",
       "Make the repository private and keep using the same key as before, unchanged",
       "Rename the variable that holds the key so it is harder to find"], "A",
      "Once a secret is pushed it must be treated as exposed: copies may already exist. GitHub's guidance is to revoke or rotate it first; cleaning the history and adding secret scanning or .gitignore rules come after. Deleting the file in a new commit leaves the key in the history.",
      "أول ما secret يتعمله push لازم نعتبره اتكشف، لأنه ممكن يكون اتنسخ خلاص. إرشادات GitHub: اعمل revoke أو rotate الأول، وبعدين نضّف الـhistory وزوّد secret scanning أو قواعد .gitignore. ومسح الملف في commit جديد بيسيب المفتاح في الـhistory.",
      S_GH, "Non-functional · secrets"),
    Q("NF-8801", "nonfunctional", 88, "Docker images and containers", "Beginner",
      "Which statement about Docker images and containers is correct?", "أنهي جملة صح عن الـDocker images والـcontainers؟",
      ["An image is a read-only template; a container is a runnable instance of it",
       "A container is a read-only template; an image is a running instance of it",
       "Images and containers are two names for the same thing in Docker",
       "Data written inside a container survives its removal unless you use an image"], "B",
      "An image is a read-only template with the application and its dependencies; a container is an instance created from it, which can be started, stopped and removed. Data written in a container's writable layer is lost when the container is removed unless it is stored in a volume.",
      "الـimage قالب للقراءة بس فيه التطبيق واللي محتاجه، والـcontainer نسخة شغالة متعملة منه تقدر تشغّلها وتوقفها وتمسحها. والبيانات اللي بتتكتب جوه الـcontainer بتضيع لما يتمسح إلا لو اتحفظت في volume.",
      S_DOCKER, "Non-functional · Docker"),
    Q("NF-8901", "nonfunctional", 89, "Playwright auto-waiting", "Beginner",
      "What does Playwright do before it clicks an element?", "الـPlaywright بيعمل إيه قبل ما يدوس على عنصر؟",
      ["It waits for actionability checks (visible, stable, enabled), or times out",
       "It clicks immediately, so every test needs Thread.sleep before each click",
       "It reloads the page to make sure the element exists before each click",
       "It waits a fixed 30 seconds before every action, whatever the page state"], "C",
      "Playwright performs actionability checks and auto-waits for them before actions such as click(); if they do not pass within the timeout, the action fails with a TimeoutError. Web-first assertions also retry until the condition is met.",
      "الـPlaywright بيعمل actionability checks ويستنى لحد ما تتحقق قبل الأوامر زي click()، ولو متحققتش في الوقت المحدد الأمر بيفشل بـTimeoutError. وكمان الـweb-first assertions بتعيد المحاولة لحد ما الشرط يتحقق.",
      S_PW, "Non-functional · Playwright"),
    W("NF-9001", "nonfunctional", 90, "Evaluating AI-proposed regression tests", "Intermediate",
      "An AI tool proposes 12 regression tests for an API. How do you evaluate them against the actual contract before adding any of them to the suite?",
      "أداة AI اقترحت 12 regression test لـAPI. هتقيّمهم إزاي على الـcontract الحقيقي قبل ما تضيف أي واحد للـsuite؟",
      "- Check every test against the API contract: the endpoint, method, request fields, status codes and response fields must exist as specified. Remove tests that use invented endpoints or fields.\n- Check that each expected result comes from the contract or a requirement, not from the model's assumption.\n- Look for gaps: negative cases, boundaries, authentication and authorisation, error responses. Add what is missing.\n- Remove duplicates and keep traceability to requirements.\n- Run the remaining tests against the lab and record the actual results; investigate any that fail or are unstable before trusting them.\n- Note in the suite that the tests were AI-assisted and reviewed by a person.",
      "- راجع كل test على الـAPI contract: الـendpoint والـmethod وحقول الـrequest والـstatus codes وحقول الـresponse لازم تكون موجودة زي المكتوب. شيل أي test بيستخدم endpoints أو حقول متألفة.\n- اتأكد إن كل expected result جاي من الـcontract أو requirement، مش من افتراض الموديل.\n- دوّر على الناقص: negative cases، وboundaries، والـauthentication والـauthorization، وردود الأخطاء. ضيف اللي ناقص.\n- شيل المكرر وخلي الـtraceability للـrequirements.\n- شغّل اللي فاضل على المعمل وسجّل النتايج الفعلية، وحقق في أي test بيفشل أو مش مستقر قبل ما تثق فيه.\n- اكتب في الـsuite إن الاختبارات اتعملت بمساعدة AI واتراجعت من إنسان.",
      [kp("Verify against the contract; remove invented endpoints/fields", "راجع على الـcontract وشيل المتألف", "contract", "spec", "invented", "hallucinat", "عقد"),
       kp("Expected results from the contract, not assumptions", "الـexpected من الـcontract", "expected", "assumption", "requirement", "افتراض"),
       kp("Add missing negative/boundary/auth cases", "ضيف الناقص: negative وboundary وauth", "negative", "boundary", "auth", "gap", "ناقص"),
       kp("Run them and record actual results", "شغّلهم وسجّل النتايج الفعلية", "run", "execute", "actual", "شغّل"),
       kp("Human review and traceability", "مراجعة بشرية وtraceability", "review", "traceab", "human", "مراجع")],
      "الـAI مصدر اقتراحات، والـcontract هو المرجع.", S_NF, "Non-functional · GenAI"),

    # ------------------------------------------------------------ weeks 19-20: capstone
    W("HR-9101", "capstone", 91, "First pass on a new assignment", "Intermediate",
      "You read a new assignment's requirements for the first time. List what you produce in the first two hours, before touching any implementation.",
      "قريت requirements تكليف جديد لأول مرة. اكتب هتطلّع إيه في أول ساعتين قبل ما تلمس أي implementation.",
      "- A list of questions and ambiguities for the product owner, each tied to a requirement.\n- Assumptions you will work with until they are answered, clearly labelled as assumptions.\n- A first risk list with likelihood and impact.\n- The scope: what is in and out of testing.\n- Test conditions per requirement and a traceability matrix skeleton.\n- A rough estimate with its assumptions, and the environment and test data you will need.\nNothing about execution results yet: nothing has been run.",
      "- قايمة أسئلة وغموض للـproduct owner، كل واحد مربوط بـrequirement.\n- افتراضات هتشتغل بيها لحد ما تتجاوب، ومكتوب عليها إنها افتراضات.\n- أول قايمة مخاطر بالاحتمال والأثر.\n- النطاق: إيه داخل الاختبار وإيه بره.\n- test conditions لكل requirement وهيكل traceability matrix.\n- تقدير مبدئي بافتراضاته، والبيئة والـtest data اللي هتحتاجها.\nومفيش أي نتايج تنفيذ لسه: ولا حاجة اتشغلت.",
      [kp("Questions and ambiguities", "أسئلة وغموض", "question", "ambigu", "غموض", "سؤال"),
       kp("Labelled assumptions", "افتراضات مكتوبة", "assum", "افتراض"),
       kp("Risk list", "قايمة مخاطر", "risk", "مخاطر"),
       kp("Scope in/out", "النطاق", "scope", "in scope", "out of scope", "نطاق"),
       kp("Test conditions and traceability (RTM)", "test conditions وtraceability", "test condition", "traceab", "RTM", "matrix")],
      "قبل ما تختبر: إيه اللي مش واضح، وإيه اللي ممكن يبوظ؟", S_CAP, "Capstone · analysis"),
    W("HR-9201", "capstone", 92, "Cases that cannot be executed", "Beginner",
      "During your capstone you cannot run 6 test cases because that module is not implemented in the lab. How do you record them, and why?",
      "في الـcapstone مش قادر تشغّل 6 test cases عشان الموديول ده مش موجود في المعمل. هتسجلهم إزاي، وليه؟",
      "Record them as Not Run (or Blocked), with the reason \"module not implemented in the lab\", never as Passed or Failed. Keep their expected results, labelled as derived from the requirement, and keep their links to the requirements. In the summary, list them as untested scope and state the residual risk. An invented result would mislead whoever relies on the report.",
      "سجّلهم Not Run (أو Blocked) والسبب \"الموديول مش موجود في المعمل\"، وعمرك ما تكتبهم Passed أو Failed. خلّي الـexpected results بتاعتهم ومكتوب إنها متاخدة من الـrequirement، وخلي ربطهم بالـrequirements. وفي الملخص اذكرهم كنطاق متختبرش واكتب الخطر المتبقي. أي نتيجة متألفة هتضلل اللي معتمد على التقرير.",
      [kp("Status Not Run / Blocked, not Pass/Fail", "Not Run أو Blocked مش Pass أو Fail", "not run", "blocked"),
       kp("Reason recorded", "السبب مكتوب", "reason", "not implemented", "سبب"),
       kp("No invented results", "مفيش نتايج متألفة", "invent", "fake", "never", "متألف"),
       kp("Untested scope and residual risk in the summary", "النطاق المتختبرش والخطر في الملخص", "residual", "untested", "risk", "summary", "خطر")],
      "اسأل: لو حد قرا التقرير ده، هيفهم إن الحاجة دي اتجربت ولا لأ؟", S_CAP, "Capstone · execution"),
    W("HR-9301", "capstone", 93, "Writing a release recommendation", "Intermediate",
      "Write a release recommendation for a capstone in which two high-severity defects are still open.",
      "اكتب توصية بالإطلاق (release recommendation) لـcapstone فيه 2 defects خطورتهم عالية لسه مفتوحين.",
      "State the facts first: the scope tested, the results with denominators (for example 46 of 52 executed, 43 passed), and the open defects with their severity, priority, user impact and any workaround. Then recommend: for example \"Do not release the checkout change until DEF-12 and DEF-15 are fixed and confirmation tested\", or a release with stated conditions if the business accepts the risk. Make clear that the release decision belongs to the stakeholders, list the residual risks, and give the next steps with owners.",
      "ابدأ بالحقايق: النطاق اللي اتختبر، والنتايج بالمقام (مثلًا 46 من 52 اتنفذوا و43 نجحوا)، والـdefects المفتوحة بخطورتها وأولويتها وأثرها على المستخدم وأي workaround. بعدين التوصية: مثلًا \"متطلّعوش تعديل الـcheckout غير لما DEF-12 وDEF-15 يتصلحوا ويتعملهم confirmation test\"، أو إطلاق بشروط واضحة لو البيزنس قبل الخطر. ووضّح إن قرار الإطلاق بتاع الـstakeholders، واكتب المخاطر المتبقية، والخطوات الجاية ومسؤول كل خطوة.",
      [kp("Facts with denominators", "حقايق بالمقام", "of", "executed", "passed", "denominator"),
       kp("Open defects with severity and user impact", "الـdefects المفتوحة بخطورتها وأثرها", "severity", "impact", "open defect", "DEF", "خطورة"),
       kp("A clear recommendation (with conditions)", "توصية واضحة بشروط", "recommend", "do not release", "condition", "توصي"),
       kp("Stakeholders decide / accept risk", "القرار للـstakeholders", "stakeholder", "decision", "accept", "قرار"),
       kp("Residual risks and next steps", "المخاطر المتبقية والخطوات الجاية", "residual", "next step", "risk", "خطر")],
      "إنت بتوصي؛ مين اللي بيقرر؟", S_CAP, "Capstone · reporting"),
    W("HR-9401", "capstone", 94, "Honest test metrics", "Intermediate",
      "Your capstone summary says \"95% pass rate\". What makes that metric honest and useful?",
      "ملخص الـcapstone بتاعك مكتوب فيه \"95% pass rate\". إيه اللي يخلي الرقم ده أمين ومفيد؟",
      "Give the denominators: 95% of what? For example 38 passed of 40 executed, out of 52 planned. List Not Run and Blocked cases separately instead of hiding them. Name the build, environment and date. Link the failures to defect reports. Add coverage context: which requirements and risks the executed tests cover, and which they do not. A single percentage without these details can hide large untested areas.",
      "اكتب المقامات: 95% من إيه؟ مثلًا 38 نجحوا من 40 اتنفذوا، من أصل 52 مخطط. اذكر الـNot Run والـBlocked لوحدهم بدل ما تخبيهم. اكتب الـbuild والبيئة والتاريخ. اربط حالات الفشل بالـdefect reports. وضيف سياق الـcoverage: أنهي requirements ومخاطر الاختبارات اللي اتنفذت بتغطيها وأنهي لأ. رقم واحد من غير التفاصيل دي ممكن يخبي مناطق كبيرة متختبرتش.",
      [kp("Denominators (executed and planned)", "المقامات (المنفذ والمخطط)", "of", "executed", "planned", "denominator", "من أصل"),
       kp("Not Run / Blocked listed separately", "الـNot Run والـBlocked لوحدهم", "not run", "blocked"),
       kp("Build, environment and date", "الـbuild والبيئة والتاريخ", "build", "environment", "version", "date", "بيئة"),
       kp("Coverage context", "سياق الـcoverage", "coverage", "requirement", "risk")],
      "اسأل: 95% من كام؟ وكام واحد ماتجربش أصلًا؟", S_CAP, "Capstone · metrics"),
    W("HR-9501", "capstone", 95, "Defending a test choice to a stakeholder", "Intermediate",
      "During your demo a stakeholder asks: \"Why did you spend time on this edge case instead of more happy paths?\" Answer as you would in the meeting.",
      "في الـdemo بتاعك stakeholder سأل: \"ليه ضيعت وقت على الـedge case ده بدل happy paths أكتر؟\" جاوب كأنك في الاجتماع.",
      "\"Because of risk. The happy paths are already covered by our smoke and regression tests. Boundaries are where implementations often go wrong (that is why we use boundary value analysis), and this one affects how much the customer is charged, so a defect here has a high impact. This test found DEF-14, which would have charged some customers twice. If time is short, I can show you the coverage table and we can agree together which risks to accept.\"",
      "\"بسبب الخطر. الـhappy paths متغطية خلاص في الـsmoke والـregression tests. والحدود هي المكان اللي التنفيذ غالبًا بيغلط فيه (وعشان كده بنستخدم boundary value analysis)، والحالة دي بتأثر على المبلغ اللي العميل بيدفعه، فأي defect هنا أثره كبير. والاختبار ده لقى DEF-14 اللي كان هيحاسب بعض العملا مرتين. ولو الوقت ضيق، أقدر أوريك جدول الـcoverage ونتفق سوا على المخاطر اللي نقبلها.\"",
      [kp("Risk-based reason", "سبب مبني على الخطر", "risk", "خطر"),
       kp("Impact on customers or the business", "الأثر على العملا أو البيزنس", "impact", "customer", "charged", "أثر"),
       kp("Boundaries are a common defect area (BVA)", "الحدود مكان شائع للـdefects", "boundar", "BVA", "edge", "حدود"),
       kp("Happy paths already covered", "الـhappy paths متغطية", "happy path", "smoke", "regression", "covered", "متغطي"),
       kp("Evidence / offer to agree on accepted risks", "دليل واتفاق على المخاطر المقبولة", "found", "DEF", "coverage", "agree", "دليل", "نتفق")],
      "جاوب بالخطر والأثر، مش برأيك الشخصي.", S_CAP, "Capstone · communication"),
    W("HR-10001", "capstone", 100, "An honest graduation report", "Intermediate",
      "Write the 'certifications and gaps' section of your graduation report honestly.",
      "اكتب جزء 'الشهادات والفجوات' في تقرير التخرج بتاعك بأمانة.",
      "- Certifications: list only the ones actually earned, with their dates; write \"none yet\" if there are none. List booked exams with their date as \"booked\", not as earned.\n- Practice results: label them as practice (for example \"app mock, 36/40, 2026-12-20\" or \"official sample exam B, self-marked\"), never as official scores.\n- Skills with evidence: link each claimed skill to evidence (repository, test cases, defect reports, recorded mock interview).\n- Gaps: name the skills that are weak, blocked or not practised (for example \"no real mobile device testing\"), without hiding them.\n- Next 30 days: concrete, measurable goals with dates.",
      "- الشهادات: اذكر بس اللي خدتها فعلًا بتواريخها، ولو مفيش اكتب \"لسه مفيش\". والامتحانات المحجوزة اكتبها \"محجوز\" بتاريخها، مش كأنها اتاخدت.\n- نتايج التدريب: اكتب إنها تدريب (مثلًا \"app mock، 36/40، 2026-12-20\" أو \"official sample exam B، مصحّح بإيدي\")، وعمرها ما تتكتب كدرجات رسمية.\n- المهارات بالدليل: اربط كل مهارة بدليل (repository، أو test cases، أو defect reports، أو mock interview متسجل).\n- الفجوات: اذكر المهارات الضعيفة أو اللي اتعطلت أو متجربتش (مثلًا \"مفيش اختبار على موبايل حقيقي\") من غير ما تخبيها.\n- الـ30 يوم الجايين: أهداف محددة وقابلة للقياس بتواريخ.",
      [kp("Only earned certifications, with dates", "الشهادات اللي خدتها فعلًا بتواريخها", "earned", "none yet", "date", "certif", "شهاد"),
       kp("Practice scores labelled as practice", "نتايج التدريب مكتوب إنها تدريب", "practice", "mock", "sample", "self", "تدريب"),
       kp("Evidence links for claimed skills", "روابط دليل للمهارات", "evidence", "link", "repository", "دليل"),
       kp("Gaps listed openly", "الفجوات مكتوبة بوضوح", "gap", "weak", "not practised", "blocked", "فجو"),
       kp("Measurable 30-day plan", "خطة 30 يوم قابلة للقياس", "30", "plan", "goal", "measur", "خطة")],
      "أي جملة في التقرير لازم تقدر توريها بدليل لحد بيعينك.", S_CAP, "Capstone · career"),
]
