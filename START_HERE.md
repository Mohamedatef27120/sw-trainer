# Beyond ITI | QA Training — Start here

## الجدول الحالي: ٣ ساعات صافية في اليوم

- ٥ أيام دراسة في الأسبوع، والبريكات خارج الـ١٨٠ دقيقة.
- نفس الـ٦٠٠ ساعة ونفس المحتوى: ٢٠٠ جلسة فعلية على ٤٠ أسبوعًا مخططة. كل يوم منهجي قديم يتوزّع على جلستين A وB. أسماء الأسابيع والأيام والبلوكات القديمة هي عناوين المحتوى، مش مواعيد الجلسات الجديدة.
- استخدم [خريطة الجلسات](STUDY_3H.md) للتوقيت. ابدأ من آخر سؤال أو مهمة في سجلك الحالي، من غير إعادة أو حذف. في نهاية الـ١٨٠ دقيقة سجّل وقتك الفعلي وآخر خطوة وكمل منها الجلسة التالية.
- بعد السؤالين التحريريين في بداية الوحدة، ابدأ العملي، من غير انتظار جلسة B. في B كمّل تطبيق اليوم ومهامه، ولا تكرّر الأسئلة لمجرد تغيير اليوم. التدريب اليومي من غير درجات إلزامية؛ الـmocks والبوابات الرسمية تظل جلسات قياس مستقلة.
- لو الجزء التاني من بلوك مش مناسب لنقطة الوقف، اختار حد طبيعي بين مهمتين. ما تقطعش اختبار محدد بوقت أو تنفيذ لازم يفضل متصل: خليه في جلسة يتّسع لها، وانقل التحضير أو المراجعة للجلسة المجاورة بنفس الدقائق. لو حاجة أخذت أطول من المتوقع، زوّد عدد الجلسات، ما تحذفش محتوى أو تتجاوز السقف اليومي.

## طريقة التدريب الحالية — ١٠٠ يوم

ابدأ كل يوم بسؤالين إنترفيو تحريريين على الأكثر قبل أول تطبيق. السؤال الثالث اختياري لو بيفك نقطة بتعطّل التطبيق. سؤال واحد في كل مرة. جاوب بكلامك، وخد تلميح عند الحاجة، ثم راجع السبب ومثالًا صغيرًا. ما توقفش اليوم لحد ما تخلص بنك الأسئلة أو توصل لدرجة معينة.

بعد الأسئلة على طول نفّذ المهمة المحددة في اليوم بإيدك، حتى لو بدأت بأول جزء منها فقط. كمّل بلوكات اليوم الأصلية داخل نفس إجمالي وقت الوحدة، موزّع على جلستين. اختبارات CTFL الكاملة وبوابات الإتقان تظل موجودة كجلسات قياس منفصلة، مش شرط عشان تبدأ العملي. الهدف فهم ISTQB وتطبيقه، ثم التمرّن على إجابته، مش حفظ تعريفاته.

**ابدأ من `curriculum/WEEK_01.md`، اليوم 001.** فيه أول تدريب ShopLab قابل للتنفيذ بعد Q001 وQ002. استخدم `CURRICULUM_INDEX.md` لباقي الأيام، و`NEW_CHAT_PROMPT.txt` لو هتفتح شات تاني.

سجّل كل محاولة تحريرية والتعليق والتصحيح والتلميح ومثال المراجعة في السجل التراكمي `state/INTERVIEW_LOG.md` أو النسخة المنفصلة الأحدث منه، مع رقم السؤال والمحاولة. احتفظ بالإجابات القديمة وسجل نقاط الضعف؛ اربط كل نقطة برقم السؤال وسجّل حالتها من غير إعلان إتقان قبل إعادة تقييم مستقلة. لا تخلط التقييم الجديد مع الدرجات القديمة. احفظ مخرجات العملي والأدلة حتى لو ما ظهرش عيب. لو لم تنفذ، سجّل Not Run أو Blocked والسبب؛ لا تختلق نتيجة. فصل الشرح العربي عن صياغة الإجابة الإنجليزية.

البداية: السبت 28 نوفمبر 2026 (أو أول يوم تختاره). ٣ ساعات دراسة صافية × ٥ أيام أسبوعيًا. يومان للراحة/التعويض. الخطة ٤٠ أسبوعًا / ٦٠٠ ساعة مبدئيًا، والانتقال بالإتقان لا بالوقت.

## بكرة اعمل إيه؟
1. فك الضغط في فولدر عادي. لا تفتح كود المعمل قبل اختبار الـ black-box.
2. افتح الشات واكتب: `ابدأ Day 1 – Beyond ITI`.
3. افتح `WEEK_01.md` و`lab/REQUIREMENTS.md`. متحاولش تحل كل المهام مسبقًا.
4. شغّل `lab/START_LAB.bat` على Windows (يحتاج Python 3 مثبتًا، لا تحتاج تعلم Python). لو لم يعمل: من نفس الفولدر شغّل `py -3 server.py` أو `python server.py`، ثم افتح http://127.0.0.1:8765. لإيقافه Ctrl+C. لا تعرضه على الإنترنت؛ بيانات وهمية فقط.
5. لو Python غير متاح، ابدأ بتحليل المتطلبات والأسئلة وتصميم الاختبارات أولًا. اختبار التنفيذ الفعلي مؤجل لحين تشغيل المعمل. لا تسجل Pass/Fail من غير تنفيذ.
6. احفظ مخرجاتك بنسخ من templates. لا تعدل القوالب الأصلية. لا تشارك passwords حقيقية أو بيانات شخصية.

## طريقة التدريب
- سؤال تحريري واحد كل مرة. التدريب اليومي: ملاحظة عملية بدل درجة إلزامية. درجة /10 في الـmock أو التقييم المستقل فقط.
- مهام عملية: Requirements → questions → scenarios → test data → test cases → execution → defects → summary.
- لا نكشف الحل أو العيوب المزروعة قبل المحاولة. لا نخترع bugs. أي expected result غير منصوص عليه يوثق كافتراض أو سؤال للـ Product Owner.
- سجّل التقدم في `templates/progress.csv`، وأرسل آخر سجل للشات عند الحاجة. لا يوجد مزامنة تلقائية.
- نقطة الجولة الجديدة Q001. نتائج الجولة الأولى محفوظة؛ اعتمد السجل الأحدث لو معاك.
- مراجعة الأخطاء بعد يوم، 3 أيام، 7 أيام، 14 يومًا من ظهورها، حسب أيام الدراسة.

## الملفات
- ROADMAP.md: تغطية برنامج ITI المعلن والإضافات ومعايير الانتقال.
- WEEK_01.md: 5 أيام / 30 ساعة وخطوات اليوم الأول.
- lab/REQUIREMENTS.md: عقد الاختبار للتطبيق التجريبي (مصدر الـ expected behavior).
- lab/API.md: عقد الـ API وطلبات قابلة للتجربة في Postman.
- lab/server.py: معمل محلي قابل للتشغيل، فيه عيوب مقصودة غير معلنة. لا تفتح المصدر أثناء التمرين.
- lab/START_LAB.bat: تشغيل Windows.
- lab/sql_practice.sql: قاعدة بيانات تدريب مستقلة للـ SQL (SQLite). سننتقل لاحقًا إلى SQL Server/T-SQL.
- templates/: Test cases, bug reports, RTM, progress, execution summary.

المعمل تم تأليفه خصيصًا للتدريب، وليس امتحان ITI أو برنامجًا للإنتاج. كل مخرجات اليوم الأول يكتبها المتدرب بنفسه.

SQL practice: double-click `lab/START_SQL.bat`, then type one SQL statement per line. No SQL Server or SQLite install required if Python is installed. The independent training dataset resets when you restart the console. This is separate from live shop state; use `shoplab.sqlite` for live data verification with a SQLite viewer later.


## تحديث v2
اقرأ SHOPLAB_WORKFLOW.md لمسار المشروع داخل الجدول، واستخدم templates/daily_lab_checkpoint.md في نهاية اليوم. لا تغيير في المعمل أو جدول الساعات.

## V3 — Full portable course (current entry point)
**V4 is the operational plan (Java for programming).** All curriculum programming/OOP and automation tasks use Java. Since 2026-12-18, at the learner's request, SW Trainer adds a C/C++ track for the ITI admission exam and interview (13 lessons on content days 36–55, no extra hours); see `SOURCE_MAP.md`. Read `CURRICULUM_INDEX.md` for all 20 weekly files (100 days, 360 blocks, 600 planned hours). `curriculum/WEEK_01.md` is the expanded version of original `WEEK_01.md`; the original remains for reference. Weeks 1–4 retain the agreed 6-track daily timing (including introductory OOP), weeks 5–20 use three 120-minute blocks. This means older illustrative per-subject hour totals in ROADMAP are not exact V4 time allocations; phase totals remain unchanged. The later blocks deliberately combine theory and practice, not rigid subject-only hours.

To move chats, upload the latest ZIP (or extracted files if ZIP unsupported), paste `NEW_CHAT_PROMPT.txt`, and include updated `state/` plus relevant evidence. Start from `state/HANDOFF.md`, never from an old blank tracker. `AI_COACH.md` tells a new assistant exactly how to teach, grade and resume. `ASSESSMENT.md` defines gates; `SOURCE_MAP.md` maps ITI scope and the seven original sources; `TOOL_READINESS.md` lists dependencies; `assignments/` contains independent Booking/Inventory/Library scenarios and a T-SQL training schema. The source PDFs are preserved, not fully individually fact-checked. The plan and tasks are prewritten; individual adaptive interview/MCQ variants, official mocks and some future tool setup are not pre-generated or bundled. No automatic syncing or future background work. Save the updated state after each session.
