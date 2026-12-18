# تحليل الفجوات: المنهج قصاد سوق الشغل وITI

- التاريخ: 2026-12-17
- المدخلات:
  - `JOB_MARKET_EGYPT.md`: 25 إعلان حديث.
  - بروشور ITI (يوليو 2026).
  - `curriculum/WEEK_01.md` لحد `WEEK_20.md`.
  - بنك الأسئلة ومهام التدريب الخارجي.

## 0) الثوابت اللي متغيرتش

- 600 ساعة: 360 بلوك، و200 جلسة كل واحدة 180 دقيقة، على 40 أسبوع (3 ساعات في اليوم، 5 أيام في الأسبوع). كل إضافة تحت متحطة جوه بلوكات موجودة، ومفيش ساعة زيادة.
- الـManual قبل الـAutomation:
  - أسابيع 1–4: CTFL وتصميم وتنفيذ على ShopLab.
  - أسابيع 8–11: Java.
  - Selenium من أسبوع 12.
- البرمجة Java (ومن 2026-12-18، بطلبك، مسار C وC++ لامتحان ITI ومقابلتها بس).
- ShopLab متغيرش، وعيوبه المزروعة متذكرتش في أي مكان.

## 1) المغطي فعلًا في المنهج

| Skill | Where in the curriculum | Bank before this update |
|---|---|---|
| Test case design and techniques | Weeks 1–4, ShopLab labs | CT-601…CT-903, MN-1xx–3xx |
| Defect reports, severity/priority | Day 14 (D014-B01, D014-B03) | CT-1401, CT-1402, MN-201, MN-203 |
| SDLC/STLC, requirements, acceptance criteria | Weeks 1 and 7 (D031) | CT-203, CT-30x, CT-1001 |
| SQL / SQL Server | Daily SQL blocks in weeks 1–4, week 5 | 32 questions + SQL Notebook |
| API / Postman / REST Assured | Weeks 3, 5, 15 | 21 questions |
| Java and OOP | Weeks 8–11 | 24 questions |
| Selenium, TestNG, POM, Maven | Weeks 12–14 | 34 automation questions |
| CI (GitHub Actions) | Week 15 | AU-7301, AU-7302 |
| Git | Weeks 7, 15, 20 | EN-3201, EN-3103, EN-3301 |
| Agile / Scrum | Week 7 (D031–D035) | EN-3101, EN-3102, EN-3202 |
| CT-GenAI | Week 16 | 4 genai questions |
| Performance (local), mobile, accessibility | Week 17 (days 81–85) | NF-8101, NF-8301, NF-8401, NF-8501 |
| Security, Docker, Playwright | Weeks 6 and 18 | FD-3002 |
| CV, LinkedIn, GitHub | Day 35 gate, day 98 | HR-9601…HR-9901 |

## 2) فجوات اتلاقت واتقفلت

| Gap | Market evidence | Added | Sits inside |
|---|---|---|---|
| Defect tracker workflow (Jira) | Named in 5 listings, and in Flash's tool list | MN-1402, FC-069, EXT-39, EXT-43, Jira site entry | D014-B03, D032-B03 |
| Mobile test conditions; limits of emulation | 7 listings; the bank had no mobile question | NF-8402, NF-8403, FC-066, EXT-40, EXT-41 | D084-B02 |
| Cross-browser evidence | 2 listings | NF-8404, EXT-42 | D084-B03 |
| Daily Scrum per the 2020 Scrum Guide | Agile in 3 listings | EN-3203, FC-068 | D032 |
| Acceptance-criteria formats, user story 3 C's | Requirements and acceptance criteria in 7 listings | FC-070, FC-071 | D031 |
| Specific bug titles in English | Defect reporting in 13 listings | MN-1403 | D014 |
| Honest CV and public portfolio | Degree barriers in several listings | HR-9802, HR-9803, EXT-44 | D098 |
| Evidence view per market skill | — | Job Readiness page (Assess menu) | No study time |

كل المهام الجديدة متعلّمة "تكميلي · من غير ساعات زيادة"، وكل مهمة مكتوب فيها البلوك اللي بتتعمل جواه.

## 3) فجوات معروفة واتسابت عن قصد

1. **C/C++ (اتقفلت في v7، 2026-12-18، بطلبك).** بروشور ITI فيه OOP بـC++ في الـFundamentals، وكورسات ما قبل المقابلة فيها C وC++. دلوقتي فيه مسار C وC++ في التطبيق ماشي على الكورسين دول. التفاصيل في القسم 7.
2. **Appium وautomation للموبايل native.** تنافسي، ومش داخل في الـ600 ساعة. ممكن تبدأه بعد أول وظيفة.
3. **Cypress وJavaScript.** ظهروا في 4 إعلانات. المسار Java، والـPlaywright بتاع أسبوع 18 مقدمة بس.
4. **Python.** ظهرت في 5 إعلانات، أغلبها وظايف متخصصة (EDA وautomotive وAI). حسب قاعدتك، Python للتشغيل بس.
5. **أدوات خاصة بشركات معينة:** LoadRunner وALM Octane وKatalon، والألماني، والـautomotive والـEDA. دي برا نطاق المنهج.
6. **شرط المؤهل (CS أو هندسة).** المنهج ميقدرش يقفل الفجوة دي. اللي بيخفف أثرها: ITI، وportfolio بأدلة حقيقية، والتقديم على الوظايف اللي بتقبل خبرة عملية مكافئة.

## 4) ترتيب الأولويات من غير ساعات زيادة

1. خلّص الأساسي الأول: test cases بتتنفذ بدليل، وbug reports حقيقية، وإجابات مستقلة في CTFL.
2. بعد كده الحاجات المتكررة: SQL وAPI وSelenium/Java.
3. المهام التكميلية تتعمل في بلوكاتها: EXT-39 يوم 14، وEXT-43 يوم 32، وEXT-40 لـEXT-42 يوم 84، وEXT-44 يوم 98.
4. صفحة الجاهزية بتوريك المهارة اللي فيها إجابات بس، أو شغل عملي بس، أو مفيهاش دليل خالص. ابدأ بالأساسي اللي مفيهوش دليل.

## 5) فجوات اتقفلت في v5 (2026-12-18)

كلها جوه البلوكات الموجودة، ومفيش ساعة زيادة. التفاصيل في `CHANGES.md`.

| Gap | Before v5 | After v5 |
|---|---|---|
| Unseen full CTFL mocks for the 90% gate | 23 CTFL questions with options; no full mock possible | 160 in the pool: 4 disjoint full mocks in the official 8/6/4/11/9/2 mix |
| Official ISTQB sample exams | Nowhere to record them | Self-reported, timed records for sets A–D; first attempt per set counts |
| ITI stage 1 (IQ & English) | No practice | 40 IQ and 40 English questions, labelled as general practice |
| Days with no question | 32 | 0 |
| Weeks with no lesson | 11 | 0 |
| CT-GenAI learning objectives | 4 generic questions | 32 questions; 31 mapped to LOs on all 5 chapters |
| English writing and speaking | Not practised in the app | 8 writing tasks graded in Claude chat; 10 timed speaking drills with a self-checklist |
| Grading load for written answers | One copy/paste per answer | One prompt for up to 12 answers at the end of the day |
| Lost progress risk | Backup only if you remembered | Reminder after 7 days without a backup |
| Where to start each day | Dashboard with many panels | "Today": next step, due reviews, one practice item |

**لسه برا النطاق عن قصد:** Appium، وCypress، وPython، والأدوات الخاصة بشركات معينة (زي ما هي في القسم 3).

## 6) اللي اتقفل في v6 (2026-12-18)

الفجوات هنا في جودة التدريب نفسه، مش في المنهج. ومفيش ساعة زيادة. التفاصيل في `CHANGES.md`.

| Gap | Before v6 | After v6 |
|---|---|---|
| Option length gives the answer away | Picking the longest option was right 62% of the time (289 MCQs; CTFL 61%) | 25% on 305 MCQs, the same as guessing; CTFL 30%; the build refuses a bank above the limits |
| K-levels in CTFL mocks | K3 per mock anywhere from 1 to 13 | Exactly K1 8 / K2 24 / K3 8, per chapter as in the ISTQB tables v1.18; pool 176 |
| A wrong or unclear question | No way to flag it | ⚑ report, a list page and a Markdown export |
| Mastery gates | 7 of 8 always "Pending", with no rule | A rule and a checklist for each gate; the CTFL gate also needs every miss reviewed |
| Flashcards on day 1 | 71 due at once | 10 new at most; the rest unlock on their curriculum day |
| Weekly review from `ASSESSMENT.md` | Not in the app | `#/weekly`: six parts, no single score, Markdown export |
| Speaking practice | Nothing to listen back to | Optional recording on this device, last 3 per drill |
| English text in the Arabic interface | 18 sentences and many short labels | None left apart from names, file names and code |
| Form fields without a label | 42 | 0 on 28 pages at two widths and in 3 dialogs |
| Phone width | The Library page scrolled sideways (38px at 390px) | No sideways scroll on any checked page |
| Install and offline use | Needed the server running | Installable; opens offline after the first visit |
| Automatic checks on GitHub | None | Every push: privacy guard, rebuild comparison, unit, Python and browser tests |

## 7) اللي اتقفل في v7 (2026-12-18)

| Gap | Before v7 | After v7 |
|---|---|---|
| C and C++ for ITI's technical exam and interview | Not taught (Java only, by the learner's earlier choice); only a note to skim the syntax | A C/C++ track following ITI's two pre-interview MaharaTech courses: 13 lessons, 99 MCQs (89 code questions whose answers are the real result of compiling and running them), 12 interview questions, 29 flashcards, a C/C++ admission practice mode; days 36–55, no extra hours |
| Third-party PDFs in the public repository | Five PDFs and their full extracted text were public | Removed from the repository; public builds carry none of their text; the local server lists your own copies |
| Phone use | Needed an https host that you set up yourself | A manual publishing workflow that publishes only the app folder after two clicks of yours (nothing published yet) |
