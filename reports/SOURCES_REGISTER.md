# سجل المصادر (Sources Register)

- تاريخ المراجعة: 2026-12-17

## إزاي اتراجع كل مصدر

عمود Checked بيقول اتأكدنا من المصدر إزاي:

- **fetched**: الصفحة اتقرت مباشرة النهارده.
- **search**: نتيجة البحث النهارده رجّعت محتوى الصفحة نفسها من الموقع الرسمي.
- **2026-12-16**: اتراجع في الجلسة اللي فاتت، والتفاصيل في `sw-trainer/docs/PRACTICE_SITES.md`.
- **not checked**: اللينك جاي من مصدر موثوق زي بروشور ITI، بس متفتحش النهارده.

## عمود Cost

- **Free**: مجاني.
- **Free plan**: فيه خطة مجانية بحدود، والحدود بتتغير.
- **Paid**: بفلوس.
- امتحانات ISTQB بفلوس، والسعر بيختلف حسب الجهة. متسجلش هنا عشان مش متراجع.

## القواعد

- المصادر الرسمية الأول، وبعدها أي حاجة تانية.
- أي ادعاء في التطبيق بيتراجع على المصدر الرسمي، مش على كورس أو بوست.
- أي كورس أو PDF من طرف تالت مرجع للمواضيع بس. التصحيحات بتاعته في `sw-trainer/docs/SOURCE_REVIEW.md`.

## 1) ISTQB والمعايير

| Title | URL | Topic | Level | Why | Section | Cost | Checked |
|---|---|---|---|---|---|---|---|
| CTFL Syllabus v4.0.1 (2024-09-15) | https://www.istqb.org/wp-content/uploads/2024/11/ISTQB_CTFL_Syllabus_v4.0.1.pdf | CTFL body of knowledge | Beginner | The oracle for every CTFL question in the bank | Weeks 1–4, 7 | Free | fetched |
| CTFL v4.0 certification page and sample exams A–D | https://istqb.org/certifications/certified-tester-foundation-level-ctfl-v4-0 | Official sample exams | Beginner | Use before any third-party mock | Week 4 gate | Free (exam itself paid) | search |
| ISTQB Glossary | https://glossary.istqb.org/ | Terminology | Reference | Check term definitions; needs JavaScript | All | Free | fetched (content needs JavaScript) |
| CT-GenAI (syllabus v1.1 effective 2026-04-27) | https://isqi.org/ISTQB-Certified-Tester-Testing-with-Generative-AI-CT-GenAI/CT-GenAI | GenAI in testing | Intermediate | ITI certification target; CTFL is a prerequisite | Week 16 | Free syllabus (exam paid) | search |
| CT-AI v2.0 announcement | https://istqb.org/certifications/artificial-inteligence-tester/ | Testing AI-based systems | Advanced | Shows CT-AI v2.0 replaces v1.0; optional after CTFL | Optional | Free page | search |
| CT-MAT Syllabus v1.0 (2019) | https://www.istqb.org/wp-content/uploads/2024/11/ISTQB-CT-MAT_Syllabus_v1.0_2019.pdf | Mobile application testing | Intermediate | Source for NF-8402/NF-8403 | Day 84 | Free | fetched |
| The 2020 Scrum Guide | https://scrumguides.org/scrum-guide.html | Scrum events and accountabilities | Beginner | Source for EN-3101, EN-3203 | Week 7 | Free | fetched |
| RFC 9110 HTTP Semantics (via MDN reference) | https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Methods | Methods, idempotency, status codes | Beginner | Safe/idempotent table for API questions | Weeks 3, 5, 15 | Free | search |
| RFC 5789 PATCH | https://www.rfc-editor.org/rfc/rfc5789 | PATCH semantics | Intermediate | Source for API-401 correction and FC-067 | Week 3 | Free | fetched |
| WCAG 2.2 (W3C Recommendation) | https://www.w3.org/TR/WCAG22/ | Accessibility success criteria | Intermediate | Checklist basis for day 85 | Day 85 | Free | search |
| OWASP Top 10 | https://www.owasp.org/index.php/Top_Ten | Web security risks | Intermediate | Awareness only; no testing on public sites | Weeks 6, 18 | Free | search (current list: 2025) |

## 2) أدوات ولغات (توثيق رسمي)

| Title | URL | Topic | Level | Why | Section | Cost | Checked |
|---|---|---|---|---|---|---|---|
| dev.java — Learn Java | https://dev.java/learn/ | Java language | Beginner | Official, current tutorials (Oracle's old tutorials target JDK 8) | Weeks 8–11 | Free | search |
| Selenium documentation | https://www.selenium.dev/documentation/ | WebDriver, waits, Grid | Intermediate | Source for automation questions | Weeks 12–15 | Free | fetched |
| TestNG documentation | https://testng.org/ | Annotations, testng.xml, DataProvider | Intermediate | Week 13 framework | Weeks 11, 13 | Free | search |
| JUnit 5 User Guide | https://junit.org/junit5/docs/current/user-guide/ | JUnit Jupiter | Intermediate | Alternative runner seen in peer projects | Week 11 | Free | search |
| Maven Getting Started Guide | https://maven.apache.org/guides/getting-started/ | Build, dependencies, lifecycle | Intermediate | POM and dependency questions | Weeks 11–14 | Free | search |
| Postman Docs | https://learning.postman.com/docs/introduction/overview/ | Requests, tests, collections | Beginner | API practice | Weeks 3, 5, 15 | Free docs; app has a free plan (limits not re-checked) | search |
| REST Assured | https://rest-assured.io/ | Java API automation | Intermediate | Week 15 API automation | Week 15 | Free | search |
| Microsoft Learn — Transact-SQL reference | https://learn.microsoft.com/en-us/sql/t-sql/ | T-SQL | Reference | SQL Server behaviour (TRUNCATE, UNIQUE + NULL, NOLOCK) | Week 5 | Free | search |
| Pro Git (2nd ed.) | https://git-scm.com/book/en/v2 | Git | Beginner | Free official book | Week 7 | Free (CC BY-NC-SA) | search |
| GitHub Docs — Issues and Projects | https://docs.github.com/en/issues | Issue tracking, boards | Beginner | EXT-39/EXT-43 alternative to Jira | Days 14, 32 | Free | search |
| GitHub Actions quickstart | https://docs.github.com/en/actions/get-started/quickstart | CI workflows | Intermediate | Week 15 CI | Week 15 | Free for public repos (private-repo minutes not re-checked) | search |
| Jira pricing (Free plan) | https://www.atlassian.com/software/jira/pricing | Defect tracker | Beginner | Free plan: up to 10 users, 2 GB storage | Days 14, 32 | Free plan | search |
| Chrome DevTools — device mode | https://developer.chrome.com/docs/devtools/device-mode | Mobile emulation | Beginner | Source for NF-8402 and EXT-40 | Day 84 | Free | search |
| Apache JMeter — Getting Started | https://jmeter.apache.org/usermanual/get-started.html | Performance tests (local only) | Intermediate | Week 17 on ShopLab only | Week 17 | Free | search |
| Playwright for Java | https://playwright.dev/java/docs/intro | Playwright intro | Intermediate | Week 18 introduction | Week 18 | Free | search |
| GitHub Docs — Removing sensitive data from a repository | https://docs.github.com/en/authentication/keeping-your-account-and-data-secure/removing-sensitive-data-from-a-repository | Secrets in Git history | Intermediate | Source for HR-9803 and EXT-44: revoke or rotate first | Day 98 | Free | search |
| GitHub Docs — Setting your commit email address | https://docs.github.com/en/account-and-profile/how-tos/email-preferences/setting-your-commit-email-address | noreply commit email | Beginner | Keeps a personal email out of public commits | Weeks 7, 20 | Free | search |
| The Linux Command Line (W. Shotts) | https://www.linuxcommand.org/tlcl.php | Linux shell | Beginner | Free PDF under Creative Commons | Week 6 | Free | search |

## 3) ITI والسوق

| Title | URL | Topic | Level | Why | Section | Cost | Checked |
|---|---|---|---|---|---|---|---|
| ITI Next-Gen Software Testing brochure (Jul 2026) | sources/ITI 4 months next gen software testing.pdf | Programme content and selection | — | Basis for ROADMAP and HR-9604/HR-9605 | All | Free | local file |
| ITI website | https://iti.gov.eg | Intake dates and rules | — | Confirm details before applying; content needs JavaScript | — | Free | fetched (no text without JavaScript) |
| MaharaTech — Introduction to software testing | https://maharatech.gov.eg/course/view.php?id=2 | Pre-interview course | Beginner | Listed in the ITI brochure | Weeks 1–4 | Free | not checked |
| MaharaTech — ISTQB Foundation Level v4.0 | https://maharatech.gov.eg/course/view.php?id=2372 | Pre-interview course | Beginner | Listed in the ITI brochure | Weeks 1–4 | Free | not checked |
| MaharaTech — Test case writing and bug reporting | https://maharatech.gov.eg/course/view.php?id=4 | Pre-interview course | Beginner | Listed in the ITI brochure | Weeks 1–3 | Free | not checked |
| Egypt job-market dataset | reports/egypt_qa_listings_2026-12.csv | 31 listings + 2 programmes | — | Basis for the Job Readiness page | — | Free | 2026-12-17 |

## 4) مواقع التدريب (اختبار وظيفي بس)

| Title | URL | Topic | Level | Section | Cost | Checked |
|---|---|---|---|---|---|---|
| Expand Testing | https://practice.expandtesting.com/ | UI and API | Beginner–Intermediate | Weeks 2–19 | Free | 2026-12-16 |
| The Internet (herokuapp) | http://the-internet.herokuapp.com/ | UI automation | Intermediate | Weeks 12–14 | Free | 2026-12-16 |
| UI Testing Playground | http://www.uitestingplayground.com/ | Automation pitfalls | Intermediate | Weeks 12–14 | Free | 2026-12-16 |
| Sauce Demo | https://www.saucedemo.com/ | E-commerce UI | Beginner | Weeks 12–17 | Free | 2026-12-16 |
| Restful Booker | https://restful-booker.herokuapp.com/ | API with planted bugs | Beginner | Weeks 3, 15 | Free | 2026-12-16 |
| ParaBank | https://parabank.parasoft.com/parabank/index.htm | UI, SOAP and REST | Intermediate | Weeks 3, 15 | Free | 2026-12-16 |
| API Challenges (Evil Tester) | https://apichallenges.eviltester.com | API | Intermediate | Week 15 | Free | 2026-12-16 |
| ShopLab | lab/ (your computer) | Contracted lab | All | All | Free | local |

## 5) خطة CTFL وقبول ITI (2026-12-18)

| Title | URL | Topic | Level | Why | Section | Cost | Checked |
|---|---|---|---|---|---|---|---|
| MaharaTech — C Programming From Basics to Mastery | https://maharatech.gov.eg/course/view.php?id=2247 | C | Beginner | Listed in the ITI brochure | My plan: programming (Wednesday) | Free | not checked |
| MaharaTech — Mastering OOP using C++ | https://maharatech.gov.eg/course/view.php?id=2206 | C++ OOP | Beginner | Listed in the ITI brochure | My plan: programming (Wednesday) | Free | not checked |
| The Complete Java Course SE+EE in Arabic (playlist) | https://youtube.com/playlist?list=PLfk2WzKnj2GQ6P4_4o4R2G-eSwXikXIT8 | Java SE and OOP | Beginner | The learner's choice | My plan: programming (Sat–Tue) | Free | not checked |
| W3Schools C tutorial | https://www.w3schools.com/c/ | C | Beginner | The learner studies basics there | My plan: programming (Wednesday) | Free | 2026-12-18 (page title "C Tutorial") |
| W3Schools C++ tutorial | https://www.w3schools.com/cpp/ | C++ | Beginner | The learner studies basics there | My plan: programming (Wednesday) | Free | not checked |
| Data structures playlist (LinkedIn post) | https://lnkd.in/dAG3PQus | DS&A | Beginner | Named in an ITI post | My plan: DS&A hour | Free | not checked (LinkedIn short link) |
| Data structures / SQL PDF (LinkedIn post) | https://lnkd.in/dkd_HfYY | DS&A, SQL | Beginner | Named in an ITI post (the same link for both) | My plan: DS&A and SQL | Free | not checked (LinkedIn short link) |
| OOP PDF (LinkedIn post) | https://lnkd.in/d5j225na | OOP | Beginner | Named in an ITI post | My plan: interview hour | Free | not checked (LinkedIn short link) |
| Soft-skills interview playlist (LinkedIn post) | https://lnkd.in/dGcjYmiy | Personal interview | — | Named in an ITI post (about two hours) | My plan: interview hour | Free | not checked (LinkedIn short link) |
| Night-before interview PDF (LinkedIn post) | https://lnkd.in/djmwqwhb | Personal interview | — | Named in an ITI post | My plan: interview hour | Free | not checked (LinkedIn short link) |
| ITI Values & Mission | https://iti.gov.eg/about-us | ITI | — | Listed in the ITI brochure | My plan: the week after the CTFL exam | Free | not checked |
| Ultimate IQ Tests; Advanced IQ Tests (books) | — | IQ | — | The learner's books | My plan: IQ (Sunday, Tuesday) | — | — |
| English summary and situations files (LinkedIn post) | — (no link reached SW Trainer) | English | — | The learner's files | My plan: English | — | — |

## مصادر قصادها تحذير

- **مواقع امتحانات CTFL تجريبية غير رسمية**، زي istqb.expandtesting.com وكورسات Udemy: جودتها مش متراجعة. ابدأ بالامتحانات الرسمية A–D.
- **ملفات PDF والبوستات من LinkedIn**: فيها أخطاء متسجلة ومتصححة في `docs/SOURCE_REVIEW.md`.
- **موقع softwaretestpilot.com**: بيقول إن الـsmoke غير الـsanity على إنه تعريف ISTQB. ده مختلف عن نسخ الـglossary اللي اتراجعت (`FC-040`)، فمتعتمدش عليه في التعريفات.
