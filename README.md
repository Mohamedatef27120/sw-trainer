# SW Trainer

**English** · [العربية](#بالعربي)

A free study app for people starting out in software testing: questions with explanations, hands-on practice and a day-by-day study plan, all in one place.

### [Open the app](https://mohamedatef27120.github.io/sw-trainer/)

No sign-up. It works on phones and computers, and offline after the first visit. The app opens in Arabic. Switch to English from the top bar, or from the menu on a phone.

<p align="center">
  <img src="docs/images/question-en.png" width="205" alt="A question from the bank with the correct answer marked and the explanation in Arabic">
  <img src="docs/images/practice-en.png" width="205" alt="A hands-on task: explore a login page that has no written requirements">
  <img src="docs/images/plan-en.png" width="205" alt="My plan: what to study today, with the minutes for each part, and the stages of the road">
  <img src="docs/images/own-plan-en.png" width="205" alt="Arranging your own plan: the study days, the review day and how many weeks it takes">
</p>

## Why I built it

I built it while studying for ISTQB CTFL v4 and preparing for admission to ITI, the Information Technology Institute in Egypt. When you start in testing, the lessons are in one place, the questions in another and the practice sites in a third. Some of the interview-question files that people pass around also have old or wrong answers.

Here the questions, the practice and the plan sit together, in order. Your time goes into studying, not searching.

## What is inside

| Part | What you get |
|---|---|
| **Question Bank** | 708 questions, each with a model answer in English and an explanation in Arabic |
| **Exams & Interviews** | 15 modes, including a CTFL mock exam: 40 questions in 60 minutes, with the official split between chapters |
| **Practical Labs** | 44 hands-on tasks, 40 of them on 8 public practice sites. Each one says what to do and what to hand in |
| **Lessons and Flashcards** | 32 lessons and 100 review cards |
| **Test Cases and Bug Reports** | Write your own in the app and export them as CSV |
| **My plan** | What to study each day and for how many minutes, counted from the start day you choose. Follow the ready plan, or arrange your own: the hours, the subjects, the study days and the days off. It tells you when you will finish |
| **ShopLab** | A practice shop with planted bugs for you to find. [Open it in your browser](https://mohamedatef27120.github.io/sw-trainer/js/shoplab/), on a phone too |

Topics: CTFL v4, manual testing, API, SQL, Java, Selenium and using GenAI in testing. There is also practice for the ITI entrance exams: C and C++, data structures, IQ and English.

## New to testing? Start here

1. Open [the app](https://mohamedatef27120.github.io/sw-trainer/). On a phone, add it to your home screen: *Share → Add to Home Screen* in Safari, or *Install app* in the Chrome menu.
2. The app asks **When will you start?** Pick today, tomorrow, the coming Saturday or any other day. That day is day 1, and the whole plan is counted from it: five study days, a review day, then a day off, every week. To change it later, open **My plan**, then **Plan settings**.
   - Are 5 hours a day too many? Tap **Arrange your own plan** and choose the hours, the subjects, the study days and the days off.
3. Study chapter 1 from a course or from the official syllabus. Both links are inside your day in **My plan**. Then open **Question Bank**, choose ISTQB CTFL v4 and chapter 1. Answer first, and read the explanation even when you were right.
4. Open **Practical Labs**, then **External practice**, and start with the first task: a login page with no requirements.
5. Write what you find in **Test Cases** and **Bug Reports**.
6. Download a backup from **Settings** every week. If you clear your browser data without one, your progress is gone.

Not applying to ITI? Arrange your own plan and leave ITI, C, C++ and IQ out of it.

## Good to know

- The app is for practice and tracking. It is not a course: the lessons are in courses on their owners' sites, and each day in **My plan** links to them.
- Nobody sees your answers or scores, not even the person who made the app. There is no account and no server that receives them. Everything stays in your browser, on your device. Someone who uses the same browser on the same device will see the same data.
- The questions were written for this app. They are not official ISTQB or ITI questions.
- The CTFL questions follow the [ISTQB CTFL Syllabus v4.0.1](https://www.istqb.org/wp-content/uploads/2024/11/ISTQB_CTFL_Syllabus_v4.0.1.pdf). Its copyright belongs to its authors and to ISTQB®.
- Before you book the exam, solve the [official sample exams](https://istqb.org/certifications/certified-tester-foundation-level-ctfl-v4-0). A good score here does not guarantee a pass.
- The code and the content were made with Claude's help. They have automated tests, but you may still find a mistake.

## How it is built and tested

- Plain HTML, CSS and JavaScript, with no framework. Your data is saved in the browser (IndexedDB), and a service worker opens the app offline.
- Every push to `main` runs more than 150 unit tests, 30 Python tests and over 190 end-to-end checks in a real browser, on GitHub Actions.
- The same run stops if a personal file, an API key or someone else's PDF gets into the repository.

Technical details and how to run the tests: [`sw-trainer/README.md`](sw-trainer/README.md).

## Found a mistake?

Treat it as your first real bug report. [Open an issue](https://github.com/Mohamedatef27120/sw-trainer/issues/new) with the question number or the page name, the steps, the expected result and the actual result. Please leave personal data out of it.

## Run it on your own computer

1. [Download the project](https://github.com/Mohamedatef27120/sw-trainer/archive/refs/heads/main.zip) and unzip it, then install Python 3. On Windows, tick *Add python.exe to PATH* during the setup.
2. Run `sw-trainer/START_SW_TRAINER.bat`. It opens the app at <http://127.0.0.1:8770>; keep its black window open while you use the app. On macOS or Linux, run `sh start_sw_trainer.sh` inside the `sw-trainer` folder.
   - Updating? If an older copy is still running, the window says so. Press Enter to close it and open the new one. The version number is at the end of the app's menu.
3. ShopLab [opens in your browser](https://mohamedatef27120.github.io/sw-trainer/js/shoplab/) with nothing to install. To practise Postman, DevTools and SQL on it, run `lab/START_LAB.bat` and open <http://127.0.0.1:8765>. Log in with `tester@example.test` and the password `Test1234!` (the T is a capital letter). The requirements are in [lab/REQUIREMENTS.md](lab/REQUIREMENTS.md). Do not open its code before you test it.

## Folders

| Folder | What is in it |
|---|---|
| `sw-trainer` | The app and its tests |
| `lab` | The ShopLab shop, its requirements and SQL practice |
| `curriculum` | A full curriculum with 20 weeks of content |
| `assignments` | 3 practice scenarios: booking, inventory and library |
| `templates` | Templates for test cases, bug reports and test summaries |
| `reports` | Content review, test results and a sample of QA job ads in Egypt |

The other files on this page, such as `START_HERE.md` and `HANDOFF_DEV.md`, are the project's own working notes. You do not need them to use the app.

This is a personal study project. It is not an accredited course, and it is not affiliated with ISTQB® or ITI.

---

<div dir="rtl">

## بالعربي

للنسخة الإنجليزي: [English](#sw-trainer)

تطبيق مجاني بالعربي للي لسه بيبدأ في Software Testing: أسئلة بشرحها، وتدريب عملي، وخطة مذاكرة يوم بيوم، في مكان واحد.

### [افتح التطبيق من هنا](https://mohamedatef27120.github.io/sw-trainer/)

من غير تسجيل. بيشتغل على الموبايل والكمبيوتر، وبعد أول مرة بيفتح من غير نت.

<p align="center">
  <img src="docs/images/question.png" width="205" alt="سؤال من بنك الأسئلة ومعاه الإجابة الصح والشرح بالعربي">
  <img src="docs/images/practice.png" width="205" alt="مهمة تدريب عملي: استكشاف صفحة login من غير مواصفات">
  <img src="docs/images/plan.png" width="205" alt="صفحة خطتي وفيها مذاكرة النهارده بالدقايق ومراحل الطريق">
  <img src="docs/images/own-plan.png" width="205" alt="ترتيب خطتك بنفسك: أيام المذاكرة ويوم المراجعة وهتخلص في كام أسبوع">
</p>

### الفكرة

عملته وأنا بذاكر ISTQB CTFL v4 وبجهّز لقبول ITI. اللي بيبدأ بيلاقي الشرح في مكان، والأسئلة في مكان، ومواقع التدريب في مكان تالت. وبعض ملفات أسئلة الإنترفيو المنتشرة فيها إجابات قديمة أو غلط.

هنا الأسئلة بشرحها، والتدريب العملي، والخطة متجمّعين ومترتبين، عشان تقضّي وقتك في المذاكرة مش في التدوير.

### هتلاقي فيه إيه

| الجزء | بيفيدك في إيه |
|---|---|
| **بنك الأسئلة** | 708 سؤال، وكل سؤال معاه إجابة نموذجية بالإنجليزي وشرح بالعربي |
| **الامتحانات والمقابلات** | 15 نوع، منهم امتحان CTFL تجريبي: 40 سؤال في 60 دقيقة، بنفس توزيع الفصول الرسمي |
| **التدريب العملي** | 44 مهمة، منهم 40 على 8 مواقع تدريب عامة، ومكتوب في كل مهمة تعمل إيه وتسلّم إيه |
| **الدروس والبطاقات** | 32 درس، و100 بطاقة مراجعة |
| **حالات الاختبار وتقارير العيوب** | تكتب test cases و bug reports وتنزّلهم CSV |
| **خطتي** | تذاكر إيه كل يوم وكام دقيقة، من تاريخ البداية اللي تختاره. امشي على الخطة الجاهزة، أو رتّب خطتك بنفسك: الساعات والمواد وأيام المذاكرة والأجازة، وهتعرف هتخلص إمتى |
| **متجر ShopLab** | متجر تدريب فيه أخطاء مقصودة تدوّر عليها. [بيفتح من المتصفح](https://mohamedatef27120.github.io/sw-trainer/js/shoplab/)، ومن الموبايل كمان |

المواضيع: CTFL v4، و manual testing، و API، و SQL، و Java، و Selenium، واستخدام GenAI في الاختبار. ومعاهم تدريب على امتحانات القبول في ITI: لغة C ولغة C++‎، و data structures، و IQ، وإنجليزي.

### لو لسه بتبدأ، امشي كده

1. افتح [التطبيق](https://mohamedatef27120.github.io/sw-trainer/). على الموبايل تقدر [تسطّبه على الشاشة الرئيسية](sw-trainer/docs/HOSTING_AND_PHONE.md).
2. التطبيق هيسألك **هتبدأ إمتى؟** اختار النهارده، أو بكرة، أو السبت الجاي، أو أي يوم تاني. ده بيبقى اليوم الأول، والخطة كلها بتتحسب منه: كل أسبوع 5 أيام مذاكرة، وبعدهم يوم مراجعة، وبعده يوم أجازة. ولو حبيت تغيّره بعدين، افتح **خطتي** ثم **إعدادات الخطة**.
   - لو 5 ساعات في اليوم كتير عليك، دوس **رتّب خطتك بنفسك** واختار الساعات والمواد وأيام المذاكرة والأجازة.
3. ذاكر الفصل 1 من الكورس أو من ال syllabus الرسمي، ولينكاتهم جوه يومك في **خطتي**. وبعدها افتح **بنك الأسئلة**، واختار مادة ISTQB CTFL v4 والفصل 1. جاوب الأول، وبعدها اقرا الشرح حتى لو إجابتك صح.
4. افتح **المعامل العملية** ثم **تدريب خارجي**، وابدأ بأول مهمة: صفحة login ملهاش مواصفات.
5. اكتب اللي لقيته في **حالات الاختبار** و**تقارير العيوب**.
6. نزّل نسخة احتياطية من **الإعدادات** كل أسبوع. لو مسحت بيانات المتصفح من غيرها، تقدمك هيروح.

لو مش هتقدّم على ITI، رتّب خطتك بنفسك وسيب منها ITI و C و C++‎ و IQ.

### حاجات لازم تعرفها

- التطبيق للتدريب والمتابعة، ومش كورس شرح. الشرح في كورسات على مواقع أصحابها، ولينكاتها جوه كل يوم في **خطتي**. ولو ماشي على كورس تاني، كمّل فيه عادي.
- إجاباتك ودرجاتك محدش بيشوفها، لا صاحب التطبيق ولا أي حد تاني بيستخدمه. مفيش حساب، ومفيش سيرفر بيستقبلها، وكلها محفوظة في المتصفح على جهازك. لو حد تاني بيستخدم نفس المتصفح على نفس الجهاز، هيشوف نفس البيانات.
- الأسئلة مكتوبة للتطبيق ده، ومش أسئلة ISTQB أو ITI الرسمية. التطبيق مجهود شخصي للمذاكرة، ومش كورس معتمد ولا تابع لأي جهة منهم.
- مرجع أسئلة CTFL هو [ISTQB CTFL Syllabus v4.0.1](https://www.istqb.org/wp-content/uploads/2024/11/ISTQB_CTFL_Syllabus_v4.0.1.pdf)، وحقوقه لمؤلفيه ولمنظمة ISTQB®‎.
- قبل ما تحجز الامتحان، حل [الامتحانات التجريبية الرسمية](https://istqb.org/certifications/certified-tester-foundation-level-ctfl-v4-0). النتيجة هنا مش ضمان للنجاح.
- الكود والمحتوى اتعملوا بمساعدة Claude، وعليهم اختبارات أوتوماتيك، بس ممكن تلاقي غلطة.

### لقيت غلطة؟

اعتبرها أول bug report حقيقي ليك: [افتح Issue](https://github.com/Mohamedatef27120/sw-trainer/issues/new) واكتب رقم السؤال أو اسم الصفحة، والخطوات، وال expected وال actual result. متكتبش فيها أي بيانات شخصية.

### لو عايز تشغّله على جهازك

1. [نزّل ملفات المشروع](https://github.com/Mohamedatef27120/sw-trainer/archive/refs/heads/main.zip) وفك الضغط، وبعدها نزّل Python 3. وعلى Windows علّم على *Add python.exe to PATH* وإنت بتسطّبه.
2. شغّل `sw-trainer/START_SW_TRAINER.bat`، وهيفتح التطبيق لوحده على <http://127.0.0.1:8770>. سيب الشباك الأسود مفتوح طول ما إنت شغال.
   - لو بتحدّث، والنسخة القديمة لسه شغالة، الشباك هيقولك. دوس Enter يقفلها ويفتح الجديدة. ورقم النسخة مكتوب في آخر قايمة التطبيق.
3. متجر ShopLab [بيفتح من المتصفح](https://mohamedatef27120.github.io/sw-trainer/js/shoplab/) من غير تسطيب. ولو عايز تتدرب عليه بـPostman وDevTools وSQL، شغّل `lab/START_LAB.bat` وافتح <http://127.0.0.1:8765>. المواصفات في [lab/REQUIREMENTS.md](lab/REQUIREMENTS.md)، والحساب اللي هتدخل بيه مكتوب في أول بند فيها. ومتفتحش الكود بتاعه قبل ما تختبره.

التفاصيل التقنية وطريقة تشغيل الاختبارات في [sw-trainer/README.md](sw-trainer/README.md).

### الفولدرات

| الفولدر | فيه إيه |
|---|---|
| `sw-trainer` | التطبيق نفسه واختباراته |
| `lab` | متجر ShopLab ومواصفاته وتدريب SQL |
| `curriculum` | منهج كامل في 20 أسبوع محتوى |
| `assignments` | 3 سيناريوهات تدريب: حجز، ومخزن، ومكتبة |
| `templates` | قوالب test case و bug report و test summary |
| `reports` | مراجعة المحتوى، ونتايج الاختبارات، وعينة من إعلانات شغل ال QA في مصر |

باقي ملفات الصفحة الرئيسية، زي `START_HERE.md` و `HANDOFF_DEV.md`، ملفات شغل ومتابعة خاصة بالمشروع. مش محتاج تقراها عشان تستخدم التطبيق.

</div>
