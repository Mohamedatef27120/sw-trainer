# مراجعة مصادر الأسئلة — تعتمد على إيه وتحذر من إيه

> **تاريخ المراجعة:** 16 ديسمبر 2026.
> **اللي اتراجع:** خمس ملفات PDF، وبوستين LinkedIn (القسمين 6 و7). الملفات والبوستات مش متخزنة في الريبو: الـPDFs بتفضل عندك في فولدر `sources/` على جهازك بس.
> **طريقة الشغل:** استخدمت الـPDFs كـ**قائمة مواضيع** بس. الأسئلة اللي في SW Trainer اتكتبت من جديد بصياغة أصلية، وفيه حاجات اتصححت لأنها غلط أو قديمة في الملفات. نتايج الـSQL اتنفذت فعلًا على `lab/sql_practice.sql`.

## الخلاصة

| الملف | فيه كام سؤال تقريبًا | يتعتمد عليه في |
|---|---|---|
| `API_TESTING_INTERVIEW_QUESTIONS_…pdf` | ~48 | مواضيع الـAPI والـHTTP، وفيه 3 أخطاء تحت |
| `Automation_Selenium_Interview_Questions_and_Answers_pdf.pdf` | ~86 | أفكار الأسئلة بس. أجزاء كتير منه **قديمة** (Selenium 2/3) |
| `1683190156706.pdf` (500 سؤال) | ~497 | تغطية واسعة لـmanual وautomation وSQL، بس فيه تعريفات غلط |
| `All_interview_questions_for_testers_NEW.pdf` (عربي) | ~98 | أسئلة إنترفيو مصرية حقيقية الطابع، وفيه نقطة عن الـQA محتاجة تتصحح |
| `ITI 4 months next gen software testing.pdf` | بروشور | معلومات القبول والتراك (يوليو 2026)، واتعمل منها درس `L-ITI-ADMISSION` |

**النتيجة في التطبيق:**
- اتضاف **112 سؤال جديد** في كل المواد، علامتهم `seed-2`. كل سؤال ليه model answer بالإنجليزي، وشرح بالمصري، وkey points، وhint.
- اتضاف **26 flashcard** بتصحح الأساطير اللي تحت.
- من بوستات LinkedIn اتضاف **15 سؤال** علامتهم `seed-3` (4 manual و11 SQL)، و**14 flashcard** (FC-052…065). كل نتيجة SQL فيهم اتنفذت على SQLite، والاختبار `tests/test_sql_answers.py` بيعيد تشغيلها. سلوك SQL Server اللي مينفعش يشتغل على SQLite متعلّم إنه من docs مايكروسوفت ومش متنفذ.

## 1) API Testing PDF

- **الـPDF بيقول:** الـPOST ملوش حد لحجم البيانات.
  **الصح:** السيرفرات والـproxies بيحطوا حد لحجم الـbody، والطلب الكبير بيترفض بـ**413 Content Too Large**. الـPDF نفسه بيعترف إن فيه مشاكل أداء، بس الجملة الأساسية غلط.
- **الـPDF بيقول:** الـPUT ‏idempotent، فممكن تعمل cache للرد بتاعه.
  **الصح:** الـidempotency والـcacheability صفتين مختلفتين، وردود الـPUT **مش بتتعمل cache** حسب RFC 9110. اللي بيتعمله cache افتراضيًا هو الـGET. **راجع السؤال `API-403`.**
- **الـPDF بيقول:** الـOPTIONS بيعرض كل العمليات اللي الـservice بتدعمها.
  **الأدق:** الـOPTIONS بيسأل عن خيارات التواصل مع resource معين، زي الـmethods المسموحة في header اسمه `Allow`. وبيظهر كتير في الـCORS preflight.
- **الكويس في الملف:** قايمة checks مفيدة للـcaching والـrate limits والـpagination، واتحولت لأسئلة `API-903` و`API-904`.

## 2) Selenium PDF — قديم في أجزاء كتير

- **Selenium RC:** اتشال من زمان. الـSelenium 4 بيستخدم **W3C WebDriver protocol**. **راجع `AU-5602`.**
- **"Selenium بيدعم Firefox بس افتراضيًا":** ده كان صح زمان مع Selenium 2. دلوقتي مفيش متصفح افتراضي، وكل متصفح محتاج الـdriver بتاعه، والـ**Selenium Manager** بيجيبه أوتوماتيك من إصدار 4.6.
- **Selenium IDE ‏Firefox-only:** معلومة قديمة.
- **رفع الملفات بـAutoIT:** الطريقة الأبسط والقياسية هي `sendKeys` على `input[type=file]`. **راجع `EXT-22` و`AU-7002`.**
- **IE وSikuli وSelendroid وFlash وAnt وFirefoxProfile:** أدوات اتلغت أو نادر ما بنحتاجها دلوقتي. الموبايل بقى بـAppium، والـbuild بـMaven أو Gradle.
- **`getAttribute("value")`:** الإصدارات الحديثة من Selenium 4 في Java معلّماه deprecated، والبديل `getDomProperty` أو `getDomAttribute`. **راجع `AU-5803`، وفيه فخ في الفرق بينهم.**
- **الكويس في الملف:** أسئلة الـframes والـwindows والـwaits والـTestNG والـPOM. دي اتكتبت من جديد بأسلوب Selenium 4.

## 3) ملف الـ500 سؤال (1683190156706.pdf)

- **الـTDD:** تعريف الملف مش واضح. الصح إن **TDD = Red → Green → Refactor**: تكتب unit test يفشل، وبعدين كود يكفي إنه ينجح، وبعدين تحسّن الكود. **راجع `CT-305`.**
- **الـError guessing:** الملف وصفه بإنه "exploratory". الاتنين experience-based، بس الـerror guessing معناه إنك **تتوقع العيوب من أخطاء حصلت قبل كده**، والـexploratory معناه **تصميم وتنفيذ وتعلّم في نفس الوقت** بـcharter. **راجع `CT-903`.**
- **الـSanity:** الملف خلطه بالـretesting والـregression. في **ISTQB glossary**، الـsanity مرادف للـsmoke، وشركات كتير بتستخدمه لفحص ضيق بعد إصلاح معين. **اسأل فريقك بيستخدمه بأنهي معنى.**
- **المبدأ الأول:** الملف كتبه "الاختبار هيكشف العيوب". الصح إن **الاختبار بيثبت وجود العيوب، مش عدم وجودها**.
- **المبدأ السابع:** الملف كتب إن "مستحيل برنامج من غير عيوب". الصح إن **absence-of-defects fallacy** معناها إن برنامج من غير عيوب ممكن برضه يفشل لو مش بيلبّي احتياج المستخدم. **ودي نقطة ناس كتير بتلخبطها مع المبدأ الأول.**
- **الـPesticide paradox:** الاسم ده قديم. في CTFL v4.0 اسمه **"Tests wear out"**.
- **الكويس في الملف:** التغطية الواسعة. اتاخدت منه مواضيع زي الـintegration بـstubs وdrivers، والـtest plan، وإمتى نوقف الاختبار، والـalpha والـbeta، والـload والـstress، والـlimitations بتاعة Selenium.

## 4) الملف العربي (All interview questions for testers)

- **الملف بيوصف الـQA** بإنه "بيعمل audit على كل التيمات".
  **الأدق:** الـQA **process-oriented ووقائي** وبيحسّن العمليات في كل مراحل التطوير، والاختبار **product-oriented** ونوع من الـquality control. ده اتصحح في Q012 ومعاه flashcard.
- **الكويس في الملف:** أسئلة عملية زي "المطور قال not a bug"، و"bug ظهر في الـproduction بس"، و"اختبار من غير متطلبات"، و"عندك deadline". دي اتحولت لـscenario questions: `MN-203` و`MN-1401` و`MN-103` و`CT-1203`.

## 5) بروشور ITI (آخر تحديث يوليو 2026)

- **التراك:** 564 ساعة: 50% core، و18% fundamentals، و11% soft skills، و21% مشروع تخرج.
- **مراحل الاختيار:** IQ وإنجليزي، ثم امتحان تقني، ثم مقابلة تقنية، ثم مقابلة شخصية. **راجع `HR-9604`.**
- **الشهادات:** ISTQB CTFL وCT-GenAI. **راجع `HR-9605`.**
- **المهم:** البروشور بيطلب مراجعة كورسات MaharaTech قبل المقابلة، ومنها **C وOOP بـC++**. من 2026-12-18 التطبيق فيه مسار C وC++ ماشي على الكورسين دول (13 درس وأسئلة كود إجاباتها اتأكد منها بالـcompile والتشغيل).
- **دايمًا اتأكد من iti.gov.eg**، لأن تفاصيل الدفعات بتتغير.

## 6) بوست LinkedIn الأول: نوتس Manual Testing (الجزء الأول)

**اللي وصلنا:** 15 صفحة من 32 (الغلاف، والفهرس، والمواضيع من 1 لـ13). الصفحات من 16 لـ32 (bug life cycle، وseverity وpriority، والـAPI، والـSQL، وأسئلة الإنترفيو) مش في البوست، وصاحبه بيقول إن الجزء التاني جاي.

- **النوتس بتقول:** الـ"STLC" ست مراحل ورا بعض.
  **الصح:** CTFL v4.0 فيه 7 مجموعات أنشطة، والـmonitoring and control شغال طول الوقت، والـclosure اسمها test completion، والأنشطة بتتداخل. **راجع `CT-203`.**
- **النوتس بتقول:** الاختبار بيتعمل على 4 مستويات.
  **الصح:** ده تقسيم CTFL القديم. في v4.0 خمس مستويات: component، وcomponent integration، وsystem، وsystem integration، وacceptance. **موجود في `CT-301` وFC-008.**
- **النوتس بتقول:** الـverification مراجعات من غير تشغيل كود، والـvalidation على السوفتوير وهو شغال.
  **الصح:** الفرق في المرجع اللي بتقارن بيه (المواصفات ولا احتياج المستخدم)، مش في تشغيل الكود. والـsyllabus بيقول إن الـstatic testing ينفع للاتنين. **راجع `CT-404`.**
- **النوتس بتقول:** الـblack box للـtesters، والـwhite box للـdevelopers، والـgrey box نوع تالت.
  **الصح:** الـblack-box والـwhite-box ينفعوا في أي مستوى، والـgrey box مش test type في الـsyllabus. **راجع `CT-308`.**
- **قايمة "أنواع الاختبار" فيها Integration وSystem وUAT وExploratory.** دول مستويات وتكنيك، مش أنواع، والنوتس نفسها بتقول إن الأنواع حاجة والمستويات حاجة تانية. **راجع `CT-309`.**
- **"Other techniques" فيها use case testing وpairwise.** الاتنين مش من تكنيكات CTFL v4.0 Foundation: الـuse case testing اتشال في v4.0، والـpairwise مش في المستوى ده. **فلاش كارد FC-056.**
- **أسماء المبادئ:** "Pesticide paradox" اسمه في v4.0 ‏**"Tests wear out"**، و"Absence of errors fallacy" اسمه **"Absence-of-defects fallacy"**. **موجود في FC-002.**
- **الـsanity كـ"narrow check بعد fix":** ده المعنى الشائع في الشركات، بس الـISTQB glossary بيعتبره مرادف للـsmoke. **موجود في `MN-1601` وFC-040.**
- **الـalpha والـbeta كـ"UAT types":** دول أشكال acceptance testing جنب UAT وoperational وcontractual وregulatory. **موجود في `CT-307`.**
- **الـbranch coverage كـ"every if / else path":** الأدق "كل branch". الـpath coverage حاجة تانية وأتقل بكتير.
- **الكويس في النوتس:** أمثلة EP وBVA (بالـ3-value)، والـdecision tables، وحسبة الـpairwise (27 تركيبة تقل لـ9 صح)، والـtest case template، والـsmoke checklist.
- **مواقع تدريب:** مفيش. اللينك الوحيد جروب واتساب لكورس Playwright بـJavaScript/TypeScript، ومش هيتضاف: مش موقع تدريب، وبره نطاق Java، وميعاده (7 نوفمبر) عدّى.

## 7) بوست LinkedIn التاني: ملف "100 SQL Interview Questions"

**عن الملف:** 68 صفحة مقسمة beginner وintermediate وadvanced، وبعدهم real-time scenarios ونصايح optimization. التقسيم كويس للمراجعة السريعة، بس الملف مكتوب لـ**MySQL** أساسًا، والـITI بيستخدم **SQL Server**، وفيه أخطاء لازم تعرفها:

- **الملف بيقول:** الـUNIQUE بيقبل NULL واحدة بس "في أغلب قواعد البيانات".
  **الصح:** ده سلوك SQL Server بس. MySQL وPostgreSQL وSQLite بيقبلوا أكتر من NULL. **راجع `SQL-2105`.**
- **الملف بيقول:** الـTRUNCATE والـDROP مبيترجعوش.
  **الصح:** ده صح في MySQL وOracle بس. في SQL Server وPostgreSQL الاتنين بيترجعوا جوه transaction. **راجع `SQL-2402`.**
- **الملف بيقول:** الـUNION بيرتب النتيجة أوتوماتيك.
  **الصح:** مفيش ترتيب مضمون من غير ORDER BY، ونفس الكلام في "أول 5 صفوف" و"آخر 3 صفوف". **راجع `SQL-2201` و`SQL-2202`.**
- **سؤال 75 (الموظفين اللي مرتبهم أعلى من مديرهم):** الـoutput المعروض صف واحد، بس البيانات اللي في الملف نفسه بتطلّع **صفين**، واتنفذت على SQLite. **راجع `SQL-2303`.**
- **الملف بيقول:** حساب السن بـ`DATEDIFF` على 365 دقيق.
  **الصح:** بيغلط حوالين عيد الميلاد بسبب الأيام الكبيسة، وطريقة فرق السنين بـ`YEAR()` غلطانة أغلب السنة. **راجع `SQL-2504`.**
- **الملف بيقول:** الـRANK أبطأ من الـDENSE_RANK، والـRANK بيدي "unique rank".
  **الصح:** مفيش فرق سرعة معروف، والقيم المتساوية بتاخد نفس الرقم. **راجع `SQL-2503`.**
- **الملف بيقول:** الـEXISTS أسرع من الـIN.
  **الصح:** مش قاعدة. الفرق اللي بيغيّر النتيجة هو NOT IN لما يكون فيه NULL. **راجع `SQL-2302` و`SQL-2502`.**
- **الملف بيقول:** استخدم NOLOCK أو Read Uncommitted عشان تتجنب الـdeadlocks.
  **الصح:** ده بيجيب dirty reads، وصفوف ممكن تضيع أو تتقري مرتين. **راجع `SQL-2403`.**
- **الملف بيقول:** الـsubquery بيتنفذ دايمًا قبل الـquery الأساسي.
  **الصح:** الـoptimizer هو اللي بيقرر، والـcorrelated subquery منطقيًا بيتحسب لكل صف.
- **الملف بيقول:** الـGROUP BY لازم يبقى معاه aggregate.
  **الصح:** ينفع من غيره، وساعتها بيشتغل زي DISTINCT. اتنفذ على قاعدة التدريب.
- **الـrunning total بـSUM():** لازم يبقى فيه ORDER BY جوه OVER()، ومن غيره هتطلع الإجمالي الكلي في كل صف. **فلاش كارد FC-065، واتنفذ.**
- **الـCTE والـtemp table:**
  - الملف بيقول إن الـCTE بيتستخدم مرة واحدة بس. الصح إنه ينفع تستدعيه أكتر من مرة جوه نفس الـstatement.
  - وبيقول إن الـtemp table لازم يتمسح بإيدك، وده عكس كلامه هو في سؤال 35. الصح إنه بيتمسح لوحده آخر الـsession.
  - ومقارنة السرعة اللي فيه ملهاش أساس.
- **مثال الـnormalization المكتوب عليه "1NF & 2NF":** التقسيم اللي فيه بيشيل transitive dependency (القسم ← المكان)، يعني 3NF. **راجع `SQL-2104`.**
- **الصفوف الفردية والزوجية بـ`MOD(EmpID, 2)`:** ده بيجيب الـIDs الفردية والزوجية، مش ترتيب الصفوف. الصح `ROW_NUMBER()` مع ORDER BY، والملف نفسه بيستخدمها في طريقة تانية.
- **تبديل عمودين "بالطريقة الصح بـtemporary variable":** دي طريقة MySQL بس، لأن MySQL بيقيّم الـassignments من الشمال لليمين. في SQL Server والـstandard SQL، الجملة `SET a = b, b = a` بتبدّل صح، واتنفذت على SQLite.
- **مسح الـduplicates بـ`SELECT DISTINCT *` في temp table:**
  - لو كل صف ليه ID مختلف، مش هيمسح ولا صف. اتنفذت.
  - الـTRUNCATE في MySQL بيعمل commit، فلو حصل خطأ في النص البيانات هتضيع.
  - الـduplicate بيتحدد بالـbusiness key، زي الإيميل.
- **الـINTERSECT في SQL Server وPostgreSQL بس:** معلومة قديمة. MySQL بيدعمه من إصدار 8.0.31.
- **الملف بيقول:** الـSQL عملتها ANSI.
  **الصح:** اتعملت في IBM، والـANSI والـISO عملولها standard.
- **الـclustered index "أسرع"، والـnon-clustered "بيتعمل بالإيد بس":** مش دايمًا أسرع، والـUNIQUE constraint بيعمل non-clustered index لوحده. **راجع `SQL-2505`.**
- **سؤال 100 عنوانه "What is Query Optimization?":** بس المحتوى مقارنة OLTP وOLAP، يعني العنوان غلط.
- **الـsyntax بتاع MySQL وبديله في SQL Server:**
  - LIMIT ← TOP أو OFFSET…FETCH
  - IFNULL ← ISNULL أو COALESCE
  - AUTO_INCREMENT ← IDENTITY
  - BINARY ← COLLATE
  - OPTIMIZE TABLE ← ALTER INDEX REBUILD أو REORGANIZE

  **فلاش كارد FC-064.**
- **الكويس في الملف:**
  - تقسيم المستويات.
  - الـscenarios العملية، زي الـduplicates، وتاني أعلى مرتب، والـself join، وعدد الموظفين في كل قسم.
  - نصايح زي "متحطش functions على العمود في WHERE"، و"بص على الـexecution plan".
- **مواقع تدريب:** مفيش.

## إزاي تستخدم ده

- لما تذاكر من الـPDFs، **ابدأ بأسئلة SW Trainer** الأول، وبعدين اقرا الـPDF كتغطية زيادة.
- لو لقيت تعارض بين الـPDF والتطبيق، **ارجع للـCTFL v4.0 syllabus** أو الـdocs الرسمية، زي RFC 9110 وSelenium docs وMicrosoft Learn لـSQL Server.
- في الإنترفيو، **متقولش المعلومات القديمة** زي "Selenium RC" أو "Firefox افتراضي" على إنها حاجة حالية.
