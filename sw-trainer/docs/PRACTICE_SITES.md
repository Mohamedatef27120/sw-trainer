# مواقع التدريب الخارجية — Expand Testing وغيره

> **تاريخ التحقق من المواقع:** 16 ديسمبر 2026.
> **فين تلاقيها في التطبيق:** Labs ← **External practice**. هناك فيه 38 مهمة مربوطة بأيام المنهج، وتقدر تسجّل حالة كل مهمة وملاحظاتك عليها.

## ليه المواقع دي مهمة؟

ShopLab هو المعمل الأساسي لأن ليه **عقد متطلبات مكتوب** (`lab/REQUIREMENTS.md`)، وده بيعلّمك تختبر ضد مواصفات.

المواقع العامة بتضيف حاجتين ShopLab ميقدرش يديهملك:
1. **تنوّع الصفحات:** frames، ونوافذ، وdialogs، وshadow DOM، وجداول، وملفات، وصفحات flaky، وAPIs موثقة بـSwagger. ده اللي بيتسأل عليه في إنترفيوهات الـautomation.
2. **الاختبار من غير عقد:** زي الشغل الحقيقي بالظبط. لازم تفرّق بين اللي الصفحة بتقوله واللي إنت بتفترضه.

## قواعد لازم تلتزم بيها

1. **اختبار وظيفي بس.** ممنوع load أو stress أو performance أو security testing، زي الـscanners والـbrute force وإغراق الطلبات، على أي موقع عام. اختبار الأداء على **ShopLab على جهازك** بس.
2. **حسابات وبيانات اختبار:** متدخلش إيميلك أو باسورد حقيقي أبدًا.
3. **الـoracle هو كلام الصفحة:** أي حاجة غيره تتكتب **افتراض** أو **سؤال للـPO**، ومتتحسبش Pass أو Fail على أساس حاجة إنت اخترعتها.
4. **صمّم حالاتك الأول:** صفحة `/test-cases` والـtips اللي في Expand Testing للمقارنة بعد ما تخلص بس.
5. **سجّل التاريخ والمتصفح والـURL مع الدليل:** المواقع العامة بتتغير وممكن تقع.
6. **نضّف البيانات اللي عملتها، وخلي الـautomation خفيف:** مفيش loops ضاغطة، والـCI بمواعيد معقولة.

## المواقع

| الموقع | بيفيد في | ملاحظات |
|---|---|---|
| [Expand Testing](https://practice.expandtesting.com/) | UI وAPI وتطبيقات كاملة | فيه حوالي 80 صفحة تدريب وتطبيقات زي Notes وWebPark وBookStore، وNotes API موثق بـSwagger على `/notes/api/api-docs/`، وأداة `/xpath-css-tester` |
| [Expand Testing — ISTQB mock exams](https://istqb.expandtesting.com/) | امتحانات CTFL تجريبية | جودته مش متراجعة. ابدأ بالامتحانات الرسمية، وراجع أي إجابة تشك فيها على الـsyllabus |
| [The Internet (herokuapp)](http://the-internet.herokuapp.com/) | Selenium | موقع تاني بنفس نوع الصفحات، عشان تتأكد إن الـhelpers بتاعتك عامة |
| [UI Testing Playground](http://www.uitestingplayground.com/) | مشاكل الـautomation | IDs بتتغير، وتأخير، وعناصر متغطية |
| [Sauce Demo](https://www.saucedemo.com/) | e-commerce | فيه مستخدمين جاهزين، وكل واحد بيغيّر سلوك الموقع |
| [Restful Booker](https://restful-booker.herokuapp.com/) | API | فيه توكن وdocs، وفيه bugs مقصودة |
| [ParaBank](https://parabank.parasoft.com/parabank/index.htm) | SOAP وREST | تشوف WSDL جنب REST |
| [API Challenges](https://apichallenges.eviltester.com) | API | تحديات بالتدريج |

## التوزيع على المنهج

| الأسبوع | الأيام | المهام | بتتدرب على |
|---|---|---|---|
| 1 | 2–4 | EXT-01..03 | exploratory على login، وحالات OTP، وقراية Swagger |
| 2 | 6–10 | EXT-04..08 | EP/BVA على فورم، وdecision table، وstatus codes، وpagination، وSOAP |
| 3 | 11–15 | EXT-09..13 | API Challenges، وsessions على Notes app، وbug reports، وcollection كاملة لـNotes API، وRestful Booker |
| 4 | 18 | EXT-14 | امتحان CTFL تجريبي إضافي |
| 5–6 | 24–29 | EXT-15..17 | validation في المتصفح والسيرفر، والـheaders والـBasic auth، ومراقبة الـsession بأمان |
| 12 | 56–60 | EXT-18..27 | أول اختبار Selenium، والـlocators، والـframes والـdialogs، والـshadow DOM، والملفات، والـwaits، والـoverlays، والـflaky، والـportability |
| 13 | 62–65 | EXT-28..31 | DataProvider، والجداول، وSauce Demo، والـgroups والـheadless والـlisteners |
| 14 | 66–69 | EXT-32..33 | POM لتطبيق Notes، وBDD لـWebPark |
| 15 | 71–74 | EXT-34..36 | REST Assured، وCI بمواعيد، والاختبار المختلط API+UI |
| 16 | 78 | EXT-37 | تقييم test cases طالعة من AI |
| 17 | 85 | EXT-38 | accessibility بالكيبورد وLighthouse/axe |

## إزاي تستخدمها في الإنترفيو

لما يسألوك "اشتغلت automation على إيه؟"، قول حاجة محددة وحقيقية.

مثال: "عملت suite بـSelenium 4 وTestNG وPOM على practice app عام. الـsuite بتغطي login وframes وshadow DOM وwaits وجداول، وفيها listener بياخد screenshot لما اختبار يفشل، وبتشتغل headless في GitHub Actions. ومعاها API tests بـREST Assured على Notes API بتغطي CRUD وحالات auth سالبة."

متقولش الكلام ده غير لما تكون عملته فعلًا، وسجّلته كـDone في التطبيق بدليل.
