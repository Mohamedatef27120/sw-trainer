"""General English practice (grammar, vocabulary, reading): 40 MCQs. Data only; seed_v5.py builds them.

ITI lists an "IQ & English" exam as the first admission stage but does not publish its format.
These items are general practice written for SW Trainer, not ITI questions. Each item has one
answer that standard British and American usage agree on; items where usage varies were avoided
(for example "that" vs "who", or optional back-shifting in reported speech).

Item: E(id, topic, difficulty, prompt EN, prompt AR, options, position, why EN, why AR).
"""


def E(id, topic, difficulty, en, ar, options, pos, why_en, why_ar):
    return dict(id=id, topic=topic, difficulty=difficulty, en=en, ar=ar, options=options, pos=pos, why_en=why_en, why_ar=why_ar)


GAP = "اختار الاختيار اللي يكمّل الجملة صح."

PASSAGE_A = ("Nadia joined a small software company as a junior tester. In her first week she read the requirements for a "
             "delivery app and found two requirements that contradicted each other: one said that customers could cancel an "
             "order at any time, and another said that an order could not be cancelled after the restaurant had accepted it. "
             "Instead of guessing, she wrote a short note to the product owner with both requirement numbers and a question. "
             "The product owner thanked her and updated the second requirement. Nadia's manager later said that finding the "
             "problem before any code was written had saved the team several days of work.")
PASSAGE_B = ("Many teams run automated regression tests every night. The tests check that features which worked yesterday "
             "still work today. However, automated tests only check what they were written to check. If a new feature changes "
             "the layout of a screen, a test may still pass while users find the page confusing. For this reason, most teams "
             "combine automation with exploratory testing, in which a person investigates the product and looks for problems "
             "that no script expected.")
PASSAGE_C = ("Hi Omar,\nThanks for sending the test report. I noticed that test case TC-14 is marked as 'Passed', but the "
             "screenshot shows an error message. Could you check it again and update the status if needed? Also, the meeting "
             "with the client has moved from Tuesday to Wednesday at 11 a.m. Please bring the list of open defects.\n"
             "Best regards,\nSalma")


def read(passage, question):
    return "Read the text and answer the question.\n\n> " + passage.replace("\n", "\n> ") + "\n\n" + question


ITEMS = [
    # ------------------------------------------------------------ grammar
    E("EL-9701", "Present continuous", "Beginner", "Listen! Someone ___ at the door.", GAP,
      ["is knocking", "knocks", "knocked", "has knocked"], "B",
      "'Listen!' points to an action happening now, so we use the present continuous: is knocking.",
      "كلمة 'Listen!' معناها إن الحدث بيحصل دلوقتي، فبنستخدم present continuous: is knocking."),
    E("EL-9702", "Present perfect", "Beginner", "I ___ in this company since 2022.", GAP,
      ["have worked", "has worked", "was working", "am working"], "C",
      "'Since 2022' describes something that started in the past and continues now, so we use the present perfect: have worked (have been working is also correct, but it is not offered).",
      "'since 2022' معناها حاجة بدأت في الماضي ولسه مستمرة، فبنستخدم present perfect: have worked (و have been working صح برضه بس مش موجودة في الاختيارات)."),
    E("EL-9703", "Past simple", "Beginner", "We ___ the bug two days ago.", GAP,
      ["found", "have found", "find", "had found"], "D",
      "'Two days ago' is a finished time in the past, so we use the past simple: found. The present perfect does not go with 'ago'.",
      "'two days ago' وقت خلص في الماضي، فبنستخدم past simple: found. والـpresent perfect مينفعش مع 'ago'."),
    E("EL-9704", "Articles", "Beginner", "He wants to become ___ engineer.", GAP,
      ["an", "a", "the", "(no article)"], "A",
      "'Engineer' starts with a vowel sound, so we use 'an'. A singular countable job noun needs an article here.",
      "كلمة 'engineer' بتبدأ بصوت حرف متحرك، فبنستخدم 'an'. والوظيفة اسم مفرد معدود فلازم أداة."),
    E("EL-9705", "Articles", "Beginner", "___ Nile is the longest river in Africa.", GAP,
      ["The", "A", "An", "(no article)"], "C",
      "Names of rivers take 'the': the Nile, the Thames.", "أسماء الأنهار بتاخد 'the': the Nile وthe Thames."),
    E("EL-9706", "Prepositions of time", "Beginner", "The meeting is ___ Monday ___ 10 a.m.", GAP,
      ["on / at", "in / at", "at / on", "on / in"], "B",
      "We use 'on' with days and 'at' with clock times: on Monday at 10 a.m.", "بنستخدم 'on' مع الأيام و'at' مع الساعة: on Monday at 10 a.m."),
    E("EL-9707", "Prepositions", "Beginner", "She is interested ___ test automation.", GAP,
      ["in", "on", "at", "for"], "D",
      "The fixed phrase is 'interested in'.", "التعبير الثابت هو 'interested in'."),
    E("EL-9708", "Subject-verb agreement", "Intermediate", "Each of the test cases ___ reviewed yesterday.", GAP,
      ["was", "were", "are", "have been"], "A",
      "The subject is 'each', which is singular, and 'yesterday' needs the past: was reviewed.",
      "الفاعل هو 'each' وده مفرد، و'yesterday' محتاجة ماضي: was reviewed."),
    E("EL-9709", "Subject-verb agreement", "Intermediate", "The list of open defects ___ getting shorter.", GAP,
      ["is", "are", "were", "have"], "C",
      "The subject is 'the list' (singular); 'of open defects' only describes it. So: is getting.",
      "الفاعل هو 'the list' (مفرد)، و'of open defects' بس بتوصفها. فالصح: is getting."),
    E("EL-9710", "First conditional", "Intermediate", "If the build fails, the pipeline ___ the team.", GAP,
      ["will notify", "notified", "would notify", "would have notified"], "B",
      "A real, possible condition uses the first conditional: if + present simple, will + verb.",
      "الشرط الممكن الحقيقي بيستخدم first conditional: if + present simple، وبعدها will + فعل."),
    E("EL-9711", "Second conditional", "Intermediate", "If I ___ more time, I would automate these tests.", GAP,
      ["had", "have", "will have", "would have"], "D",
      "An imaginary present situation uses the second conditional: if + past simple, would + verb.",
      "الموقف الخيالي في الحاضر بيستخدم second conditional: if + past simple، وبعدها would + فعل."),
    E("EL-9712", "Third conditional", "Advanced", "If we had tested the login page, we ___ the defect.", GAP,
      ["would have found", "would have been found", "will find", "had found"], "A",
      "An imaginary past situation uses the third conditional: if + past perfect, would have + past participle.",
      "الموقف الخيالي في الماضي بيستخدم third conditional: if + past perfect، وبعدها would have + past participle."),
    E("EL-9713", "Passive voice", "Intermediate", "The report ___ by the QA lead every Friday.", GAP,
      ["is reviewed", "reviews", "is reviewing", "has review"], "C",
      "The report does not do the reviewing; it receives the action, and 'every Friday' is a routine. So we use the present simple passive: is reviewed.",
      "التقرير مش هو اللي بيراجع، ده اللي بيتراجع، و'every Friday' عادة متكررة. فبنستخدم present simple passive: is reviewed."),
    E("EL-9714", "Passive voice", "Intermediate", "The defect ___ by a customer last week.", GAP,
      ["was reported", "reported", "has reported", "is reporting"], "B",
      "The customer reported the defect, so the defect is the receiver of the action; 'last week' needs the past: was reported.",
      "العميل هو اللي بلّغ، فالـdefect هو اللي اتبلّغ عنه، و'last week' محتاجة ماضي: was reported."),
    E("EL-9715", "Comparatives", "Beginner", "This tool is ___ than the old one.", GAP,
      ["faster", "more fast", "fastest", "the fastest"], "D",
      "Short adjectives form the comparative with -er: fast → faster, followed by 'than'.", "الصفات القصيرة بتاخد -er في المقارنة: fast تبقى faster، وبعدها 'than'."),
    E("EL-9716", "Superlatives", "Intermediate", "It was ___ bug we found this year.", GAP,
      ["the most serious", "the more serious", "the most seriously", "the seriousest"], "A",
      "'Serious' is a longer adjective, so its superlative is 'the most serious'. 'Seriousest' is not a word.",
      "'serious' صفة طويلة، فالتفضيل بتاعها 'the most serious'. وكلمة 'seriousest' مش موجودة."),
    E("EL-9717", "Relative pronouns", "Beginner", "The tester ___ found the issue got a bonus.", GAP,
      ["who", "which", "whose", "whom"], "C",
      "We use 'who' for a person who is the subject of the relative clause ('that' is also possible, but it is not offered).",
      "بنستخدم 'who' مع الشخص اللي هو الفاعل في الجملة الموصولة (و'that' تنفع برضه بس مش موجودة في الاختيارات)."),
    E("EL-9718", "Question tags", "Intermediate", "You have finished the report, ___?", GAP,
      ["haven't you", "didn't you", "shouldn't you", "don't you"], "B",
      "A positive sentence with the auxiliary 'have' takes a negative tag with the same auxiliary: haven't you?",
      "الجملة المثبتة اللي فيها الفعل المساعد 'have' بتاخد tag منفي بنفس الفعل: haven't you?"),
    E("EL-9719", "Gerunds and infinitives", "Beginner", "I enjoy ___ new tools.", GAP,
      ["trying", "to try", "try", "tried"], "D",
      "'Enjoy' is followed by the -ing form: enjoy trying.", "الفعل 'enjoy' بييجي بعده الفعل بـ-ing: enjoy trying."),
    E("EL-9720", "Reported speech", "Intermediate",
      "He said, \"I will send the report tomorrow.\" → He said that he ___ send the report the next day.", GAP,
      ["would", "will", "shall", "can"], "A",
      "In reported speech after a past reporting verb, 'will' changes to 'would', and 'tomorrow' becomes 'the next day'.",
      "في الكلام المنقول بعد فعل ماضي زي 'said'، الـ'will' بتبقى 'would'، و'tomorrow' بتبقى 'the next day'."),

    # ------------------------------------------------------------ vocabulary
    E("EL-9721", "Synonyms", "Beginner", "\"The requirement is ambiguous.\" Which word is closest in meaning to 'ambiguous'?",
      "أنهي كلمة أقرب في المعنى لـ'ambiguous'؟",
      ["unclear", "accurate", "urgent", "optional"], "C",
      "'Ambiguous' means it can be understood in more than one way, so it is unclear.", "'ambiguous' معناها ممكن تتفهم بأكتر من طريقة، يعني مش واضحة (unclear)."),
    E("EL-9722", "Synonyms", "Beginner", "\"We need to verify the fix.\" Which word is closest in meaning to 'verify'?",
      "أنهي كلمة أقرب في المعنى لـ'verify'؟",
      ["check", "ignore", "delay", "design"], "B",
      "To verify something is to check that it is true or correct.", "'verify' معناها تتأكد إن الحاجة صح، يعني check."),
    E("EL-9723", "Antonyms", "Intermediate", "Which word is the opposite of 'consistent'?", "أنهي كلمة عكس 'consistent'؟",
      ["irregular", "predictable", "reliable", "uniform"], "D",
      "'Consistent' means always the same; 'irregular' means not the same each time. 'Predictable', 'reliable' and 'uniform' are close in meaning to 'consistent'.",
      "'consistent' معناها ثابت دايمًا بنفس الشكل، و'irregular' معناها مش ثابت. أما predictable وreliable وuniform فمعناهم قريب من consistent."),
    E("EL-9724", "Antonyms", "Beginner", "Which word is the opposite of 'mandatory'?", "أنهي كلمة عكس 'mandatory'؟",
      ["optional", "required", "compulsory", "necessary"], "A",
      "'Mandatory' means required; its opposite is 'optional'. The other three words mean almost the same as 'mandatory'.",
      "'mandatory' معناها إجباري، وعكسها 'optional' (اختياري). الكلمات التانية معناها قريب من إجباري."),
    E("EL-9725", "Words in context", "Intermediate",
      "Please ___ the meeting to Thursday, because the client is travelling.", GAP,
      ["postpone", "prevent", "prescribe", "propose"], "C",
      "To postpone something is to move it to a later time: postpone the meeting to Thursday.", "'postpone' معناها تأجّل حاجة لوقت بعدين: postpone the meeting to Thursday."),
    E("EL-9726", "Collocations", "Beginner", "The developer ___ a mistake in the query.", GAP,
      ["made", "did", "took", "had"], "B",
      "The fixed collocation is 'make a mistake' (past: made a mistake).", "التعبير الثابت 'make a mistake'، وفي الماضي made a mistake."),
    E("EL-9727", "Confusing words", "Intermediate", "The new release will ___ all users.", GAP,
      ["affect", "effect", "infect", "afford"], "D",
      "'Affect' is usually the verb (to influence); 'effect' is usually the noun (a result).", "'affect' غالبًا فعل (يأثر على)، و'effect' غالبًا اسم (نتيجة أو تأثير)."),
    E("EL-9728", "Confusing words", "Beginner", "The app crashed because ___ cache was full.", GAP,
      ["its", "it's", "it", "its'"], "A",
      "'Its' is the possessive (the cache belonging to the app); 'it's' means 'it is'. 'Its'' does not exist.",
      "'its' للملكية (الـcache بتاع الـapp)، و'it's' اختصار 'it is'. و'its'' مش موجودة أصلًا."),
    E("EL-9729", "Word forms", "Beginner", "The ___ of the system improved after the upgrade.", GAP,
      ["performance", "performative", "performer", "performing"], "C",
      "After 'the' and before 'of' we need a noun: performance.", "بعد 'the' وقبل 'of' محتاجين اسم: performance."),
    E("EL-9730", "Word meaning", "Beginner", "What does 'deadline' mean?", "كلمة 'deadline' معناها إيه؟",
      ["The latest time by which something must be done", "A line that marks a broken feature in the source code", "The first day of a project, when work begins", "A list of finished tasks for the whole week"], "B",
      "A deadline is the latest time or date by which a task must be completed.", "الـdeadline هو آخر وقت أو تاريخ لازم المهمة تخلص قبله."),

    # ------------------------------------------------------------ reading
    E("EL-9731", "Reading comprehension", "Intermediate", read(PASSAGE_A, "What did Nadia find in the requirements?"),
      "اقرا الفقرة اللي بالإنجليزي وجاوب: Nadia لقت إيه في الـrequirements؟",
      ["Two requirements that disagreed about cancelling orders", "A bug in the app's code that made the checkout crash", "A payment page that was missing from the requirements", "A restaurant that accepted too many orders"], "D",
      "The text says she found two requirements that contradicted each other about cancelling an order.", "الفقرة بتقول إنها لقت اتنين requirements متناقضين بخصوص إلغاء الأوردر."),
    E("EL-9732", "Reading comprehension", "Intermediate", read(PASSAGE_A, "What did Nadia do after she found the problem?"),
      "اقرا الفقرة وجاوب: Nadia عملت إيه بعد ما لقت المشكلة؟",
      ["She wrote a question to the product owner", "She changed the second requirement herself", "She guessed which of the two requirements was right", "She reported the problem to the restaurant owner"], "A",
      "'Instead of guessing, she wrote a short note to the product owner with both requirement numbers and a question.'",
      "الفقرة بتقول إنها بدل ما تخمّن، كتبت ملاحظة قصيرة للـproduct owner فيها رقمين الـrequirements وسؤال."),
    E("EL-9733", "Reading comprehension", "Intermediate", read(PASSAGE_A, "Why was Nadia's manager pleased?"),
      "اقرا الفقرة وجاوب: المدير بتاع Nadia كان مبسوط ليه؟",
      ["It was found before coding and saved days of work", "Nadia fixed the code quickly", "The app was released a week earlier than planned", "The product owner hired more testers for the team"], "C",
      "The manager said that finding the problem before any code was written saved the team several days of work.", "المدير قال إن اكتشاف المشكلة قبل كتابة أي كود وفّر على الفريق كذا يوم شغل."),
    E("EL-9734", "Reading vocabulary", "Intermediate", read(PASSAGE_A, "In the text, 'contradicted' is closest in meaning to:"),
      "اقرا الفقرة وجاوب: كلمة 'contradicted' في النص أقرب معنى ليها إيه؟",
      ["disagreed with", "were similar to", "repeated", "depended on"], "B",
      "Two statements that contradict each other say opposite things, so they disagree with each other.", "الجملتين اللي بيناقضوا بعض بيقولوا حاجات عكس بعض، يعني مش متفقين (disagreed with)."),
    E("EL-9735", "Reading comprehension", "Intermediate", read(PASSAGE_B, "What is the main idea of the text?"),
      "اقرا الفقرة وجاوب: الفكرة الأساسية للنص إيه؟",
      ["Automation helps, but people should also explore the product", "Automated tests find every problem in a product if they run nightly", "Exploratory testing should replace automation in most teams", "Teams should stop running regression tests at night to save time"], "D",
      "The text explains a limit of automated tests and says teams combine them with exploratory testing.", "النص بيشرح حدود الـautomated tests وبيقول إن الفرق بتجمع بينها وبين الـexploratory testing."),
    E("EL-9736", "Reading comprehension", "Intermediate", read(PASSAGE_B, "According to the text, when might an automated test pass even though users have a problem?"),
      "اقرا الفقرة وجاوب: حسب النص، إمتى ممكن automated test ينجح مع إن المستخدمين عندهم مشكلة؟",
      ["When a new layout confuses users, though the checks still pass", "When the test runs during the working day instead of at night", "When the team also uses exploratory testing on the same screen", "When a feature worked yesterday and it still works in the same way today"], "A",
      "The text gives the example of a new screen layout: the test may still pass while users find the page confusing.", "النص بيدي مثال إن لو شكل الشاشة اتغير، الاختبار ممكن ينجح والمستخدمين لاقيين الصفحة مش مفهومة."),
    E("EL-9737", "Reading vocabulary", "Beginner", read(PASSAGE_B, "In the text, 'investigates' is closest in meaning to:"),
      "اقرا الفقرة وجاوب: كلمة 'investigates' في النص أقرب معنى ليها إيه؟",
      ["examines carefully", "ignores completely", "builds quickly", "sells to customers"], "C",
      "To investigate is to examine something carefully to find out more about it.", "'investigate' معناها تفحص حاجة بعناية عشان تعرف عنها أكتر."),
    E("EL-9738", "Reading an email", "Intermediate", read(PASSAGE_C, "Why is Salma writing to Omar?"),
      "اقرا الإيميل وجاوب: سلمى بتكتب لعمر ليه؟",
      ["To ask him to recheck a result and tell him the meeting moved", "To thank him for fixing a defect before the meeting", "To cancel the meeting with the client that was planned for Tuesday", "To ask him to write a new test report for the client"], "B",
      "She asks him to check TC-14 again and tells him the client meeting moved to Wednesday.", "هي بتطلب منه يراجع TC-14 تاني، وبتقوله إن ميعاد اجتماع العميل اتغير للأربع."),
    E("EL-9739", "Reading an email", "Beginner", read(PASSAGE_C, "When is the meeting with the client now?"),
      "اقرا الإيميل وجاوب: اجتماع العميل بقى إمتى؟",
      ["Wednesday at 11 a.m.", "Tuesday at 11 a.m.", "Wednesday at 1:30 p.m.", "Thursday at 11 a.m."], "A",
      "'The meeting with the client has moved from Tuesday to Wednesday at 11 a.m.'", "الإيميل بيقول إن الاجتماع اتنقل من التلات للأربع الساعة 11 الصبح."),
    E("EL-9740", "Reading an email", "Beginner", read(PASSAGE_C, "What should Omar bring to the meeting?"),
      "اقرا الإيميل وجاوب: عمر المفروض ييجي ومعاه إيه؟",
      ["The list of open defects", "The screenshot of TC-14", "A new test plan for the client", "The client's contract"], "D",
      "'Please bring the list of open defects.'", "الإيميل بيقول: هات معاك قايمة الـdefects المفتوحة."),
]
