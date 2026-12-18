# سوق شغل الـSoftware Testing في مصر (ديسمبر 2026)

- تاريخ البحث: 2026-12-17
- ملف البيانات: `egypt_qa_listings_2026-12.csv`. فيه 31 إعلان شغل (L01–L31) وبرنامجين تدريب (P01–P02). كل صف فيه المصدر وتاريخ النشر وأساس التاريخ والمستوى والمهارات المطلوبة.
- الملف ده تحليل لعينة صغيرة. مش إحصائية رسمية عن السوق، ومفيهوش نسب مئوية عن السوق كله.

## 1) الطريقة وحدودها

المصادر اللي اتقرت فعلًا:

- صفحات الشركات نفسها: Siemens وExpleo (iCIMS) وBosta (Lever) وAdvansys وTagaddod (Workable) وFlash (JazzHR).
- مواقع الوظايف: Wuzzuf وBayt وGlassdoor وaggregators، بس عن طريق نتايج محرك البحث (snippets).
- بروشور ITI (يوليو 2026) من فولدر `sources/`.
- مشاريع تخرج DEPI المنشورة على GitHub.

الحدود (مهمة عشان تقرا الأرقام صح):

- Wuzzuf بيمنع القراءة الآلية في `robots.txt`، فاعتمدت على الـsnippets ومحاولتش ألف على المنع.
- LinkedIn Jobs وIndeed متقروش مباشرة. ده نقص في التغطية، والإعلانات اللي هناك ممكن تكون مختلفة.
- الـsnippet ممكن يكون مقطوع. لو مهارة مش ظاهرة في صف، ده مش معناه إنها مش مطلوبة.
- التاريخ ليه 4 أنواع في عمود `date_basis`: مكتوب صريح، أو سنة من رقم الوظيفة، أو تقريبي من عمر نتيجة البحث، أو مجهول.
- محدش يقدر يتأكد إن الإعلان لسه مفتوح يوم 2026-12-17. عشان كده التقسيم تحت هو "حديث" و"قديم"، مش "مفتوح" و"مقفول".
- العينة صغيرة ومش عشوائية، فالأرقام تحت عدد إعلانات بس.
- الإعلان اللي ظهر في أكتر من موقع اتحسب مرة واحدة، زي Flash (L06) وRAWAJ (L14).
- بيانات تواصل الـrecruiters الشخصية متسجلتش.

## 2) التقسيم حسب الحداثة

| Recency class | Listings | IDs |
|---|---|---|
| Published in 2026 | 13 | L01–L11, L14, L25 |
| Published in 2025 | 7 | L15, L18–L23 |
| Date not shown | 5 | L12, L13, L16, L17, L24 |
| Older, trend only (2017–2024) | 6 | L26–L31 |
| Training programs | 2 | P01 (ITI), P02 (DEPI) |

الإعلانات القديمة (L26–L31) متحسبتش في عدّ المهارات. هي بس بتوري إن نفس الأساسيات مطلوبة من سنين.

## 3) المهارات في الـ25 إعلان الحديثة والمجهولة التاريخ (L01–L25)

العدد هنا هو عدد الإعلانات اللي ذكرت المهارة في النص اللي اتقرا. مش نسبة من السوق.

| Skill group | Listings (of 25) |
|---|---|
| Defect reporting / tracking | 13 |
| Selenium | 12 |
| Test case design / execution | 9 |
| Mobile testing / Appium | 7 |
| SDLC / STLC | 7 |
| Requirements analysis / UAT / acceptance criteria | 7 |
| English / communication | 6 |
| Jira or a test-management tool | 5 |
| API testing | 5 |
| Java | 5 |
| Python | 5 |
| Git | 4 |
| SQL / database | 4 |
| Performance testing | 4 |
| JavaScript / Cypress | 4 |
| AI tools / AI testing | 4 |
| Regression testing | 4 |
| Agile / Scrum | 3 |
| ISTQB (always "preferred" or "plus") | 3 |
| CI/CD (Jenkins, GitHub Actions) | 3 |
| Linux | 2 |
| Playwright | 2 |
| Compatibility / cross-platform | 2 |
| Exploratory testing | 1 |
| TestNG / JUnit | 1 |

ملاحظات على الجدول:

- Java وPython متعادلين (5 و5)، بس مش في نفس نوع الشغل. Java ظهرت في وظايف web وmobile (L01, L05, L18, L23, L24). Python ظهرت أكتر في وظايف متخصصة: EDA عند Siemens، وautomotive وAI عند Valeo (L03, L04, L05, L25).
- ISTQB ظهرت كـ"preferred" أو "plus" بس، ومفيش إعلان حديث في العينة شرطها. الإعلان الوحيد اللي شرط "ISTQB certified" قديم (L28، حوالي 2020).
- Jira ظهرت بالاسم في 5 إعلانات، وموجودة كمان في قايمة أدوات Flash (L06).

## 4) التصنيف

التصنيف ده حكم مبني على العدد وعلى طبيعة الوظيفة، مش قاعدة رسمية.

**أساسي (Essential)، مطلوب تقريبًا في أي وظيفة مبتدئ:**

- Test case design وexecution.
- Defect reporting بتفاصيل واضحة.
- SDLC/STLC وفهم المتطلبات والـacceptance criteria.
- تواصل كويس بالإنجليزي، كتابة وكلام.

**متكرر (Frequent)، بيفرّق بين المتقدمين:**

- Selenium مع Java.
- Mobile testing.
- Jira أو أداة test management.
- API testing (Postman).
- SQL.
- Git.
- Agile/Scrum.
- ISTQB CTFL كميزة إضافية.

**تنافسي (Competitive)، بيرفع فرصتك بس مش شرط للمبتدئ:**

- CI (Jenkins أو GitHub Actions).
- Performance basics (JMeter).
- استخدام أدوات الـAI في الاختبار بمسؤولية.
- Playwright أو Cypress.
- Appium.
- Linux.

**خاص بشركة أو مجال (Employer-specific):**

- Automotive وembedded، زي Valeo (L05, L25) وLuxoft.
- EDA وhardware verification عند Siemens (L03, L04): Verilog وTcl وPerl.
- اللغة الألمانية في جزء من وظايف Expleo. ده اتشاف في نتايج البحث بتاعة Expleo، ومش متعدود في الجدول.
- Katalon (L24)، وOracle وLoadRunner وALM Octane (L16)، وMicrosoft Dynamics (RAWAJ، L14).

**متقدم (Advanced)، بعد أول وظيفة:**

- Test strategy لمنتجات AI (L25).
- Performance engineering وsecurity testing.
- تصميم automation frameworks.

## 5) شروط القبول وطرق الدخول

- **المؤهل:** إعلانات كتير بتطلب بكالوريوس CS أو IT أو هندسة (L01, L04, L06, L12, L17). ده عائق حقيقي لخريج تجارة.
- **ثغرات مفيدة في الشروط:** L26 قال "or equivalent practical experience". وL16 من Expleo قال إن خريجي CS وITI مرحب بيهم. وITI نفسه بيقبل "any background" بتقدير مقبول على الأقل (P01).
- **الخبرة:** وظايف كتير اسمها "junior" بتطلب من سنة لـ3 سنين. الوظايف اللي بتقبل صفر خبرة فعلًا أغلبها internships (L06–L10) أو trainee (L13) أو associate (L12، من 0 لـ2 سنة).
- **قيود الـinternships:** فيه ناس بتقبل طلبة بس (L07: متوقع تخرجهم 2027)، وفيه بدون مرتب (L06).
- **قيود مش عادلة:** إعلان قديم (L30، حوالي 2021) كان مقصور على الذكور. ده بيوري إن الإعلانات أحيانًا فيها شروط تمييزية.

المعنى العملي لخريج تجارة عنده تدريب في الـtesting، من غير مبالغة:

- أقوى طريق هو ITI، وبعده الوظايف اللي بتقبل خبرة عملية مكافئة.
- portfolio حقيقي بيعوّض جزء من فرق المؤهل: test cases وbug reports وSQL وAPI وautomation، بأدلة تشغيل حقيقية.
- متكتبش في الـCV أي حاجة معملتهاش. الـportfolio بيتشاف ويتسأل عليه في المقابلة.

## 6) برامج التدريب

**ITI Next-Gen Software Testing (P01)، بروشور يوليو 2026:**

- 564 ساعة: Core 284 وFundamentals 100 وSoft Skills 60 ومشروع تخرج 120.
- الشهادات: ISTQB CTFL وCT-GenAI.
- مراحل الاختيار: IQ وإنجليزي، ثم امتحان تقني، ثم مقابلة تقنية، ثم مقابلة شخصية.
- الـFundamentals فيها OOP بـC++، وكورسات ما قبل المقابلة فيها C وC++. من 2026-12-18 وبطلبك، SW Trainer فيه مسار C وC++ ماشي على الكورسين دول (أيام المحتوى 36–55)، والـJava فاضلة لغة الـautomation.

**DEPI Software Testing (P02):**

- مشاريع تخرج منشورة على GitHub بتستخدم Java وSelenium وTestNG وMaven وPostman وSQL Server وJenkins وJMeter.
- دي مقياس لـportfolio زمايلك في السوق، مش شروط شركات.

## 7) المطلوب من SW Trainer

التفاصيل في `GAP_ANALYSIS.md`. باختصار:

- مسار Java وSelenium مناسب للسوق، وهيفضل زي ما هو.
- الناقص من المتكرر: Jira وdefect workflow، والـmobile testing، والـcompatibility، والـuser stories والـacceptance criteria في شكل Agile.
- الإضافات اتعملت كتمارين وأسئلة اختيارية جوه الـ600 ساعة، من غير ما الساعات تزيد.
