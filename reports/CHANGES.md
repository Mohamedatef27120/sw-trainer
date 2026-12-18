# ملخص التصحيحات والإضافات (2026-12-17 و2026-12-18)

كل التعديلات على فرع `wip/questions-v2`، ومتعملة باسمك كصاحب الريبو.

## تحديث v7 (2026-12-18): الـPDFs وC/C++ والموبايل

- رديت على التلات قرارات، وطلبت إن الشغل يكمل كله وإنت مشغول.
- إصدار المحتوى بقى `seed-2026-12-18-v7`. ده بيسجل سطر "Content updated" مرة واحدة، وسجلاتك مبتتلمسش.
- بنك الأسئلة في التطبيق كان **514** وبقى **625** (‏111 سؤال C/C++).

### 1) الـPDFs بتاعة ناس تانية اتشالت من الريبو العام

- الـ5 PDFs، ومعاهم `sw-trainer/data/sources_text.js` اللي كان فيه نصهم كله، اتشالوا من ملفات الريبو على `main` و`wip`.
- النسخة العامة بقت مفيهاش أي نص من الـPDFs، ولا حتى قايمة بأساميهم.
- السيرفر المحلي بقى بيعرض الـPDFs اللي عندك في فولدر `sources` (عن طريق `/api/sources`)، فالمكتبة على جهازك شغالة زي ما هي.
- فولدر `sources/` بقى متجاهل في git، وفيه README بيشرح تحط الملفات فين.
- الـCI بيوقف لو أي PDF أو نص مستخرج رجع الريبو.
- اتعمل فحص للريبو كله: مفيش نص طويل منقول من الـPDFs. أطول تطابقات كانت جملة شروط التقديم من البروشور ولينكات الكورسات، ودول معلومات قصيرة.
- **الـhistory:** بموافقتك، اتعمل force push للفرعين بـhistory نضيف:
  - نفس الـ30 commit ونفس المحتوى بالظبط، كلهم باسمك.
  - مفيهوش الـPDFs، وملف `sources_text.js` فاضي في كل commit.
  - جملة الـ5 كلمات من إجابتك اللي كانت في test قديم اتشالت هي كمان.
  - أرقام الـcommits اتغيرت. عندي نسخة احتياطية كاملة من الـhistory القديم، مش منشورة.
- **ريبو جديد:** بعد الـforce push، GitHub كان لسه بيفتح الـcommits القديمة لأي حد معاه رقمها، واتأكدنا إن PDF قديم لسه موجود تحت رقم commit قديم. فالـhistory النضيف اترفع على ريبو جديد خالص، والـCI عدّى فيه:
  - الريبو الجديد اتعمل Private باسم `sw-trainer-new`، لأن الجلسة مسموح لها تعمل ريبوهات Private بس.
  - بعدها إنت مسحت الريبو القديم، وسمّيت الجديد `sw-trainer`، وخليته Public. اللينك رجع زي ما كان، والـcommits القديمة مبقتش موجودة على GitHub.

### 2) C وC++ لامتحان ITI ومقابلتها

- البروشور بتاع ITI بيطلب من المتقدمين يراجعوا كورسين على MaharaTech قبل المقابلة: «C Programming From Basics to Mastery» و«Mastering OOP using C++». المسار الجديد ماشي على فصولهم (اتراجعت عناوين الفصول يوم 2026-12-18).
- **13 درس** (مادة جديدة اسمها C وC++): 9 للـC (من البداية للـpointers والـstructures والـpreprocessor والـdynamic memory) و4 للـC++ (الـreferences والـclasses والـoperator overloading والعلاقات بين الـclasses والـinheritance والـpolymorphism). كل درس فيه شرح إنجليزي وعربي ومثال كود وأخطاء شائعة.
- **99 سؤال MCQ**، منهم **89 سؤال كود** (توقّع الـoutput أو هل هيحصل compilation error):
  - كل إجابة output هي الناتج الحقيقي لما الكود اتعمله compile واتشغل بـgcc/g++، مع sanitizers بتمسك أي undefined behavior.
  - كل إجابة "Compilation error" اتأكد منها من رسالة الـcompiler نفسها.
  - وقت المراجعة لقيت سؤال كان ناتجه معتمد على undefined behavior في C، واتغيّر قبل ما يدخل البنك.
  - الإجابات الصح موزعة بالتساوي على A وB وC وD، وطول الاختيار مش بيفضح الإجابة (أطول اختيار صح في 22%).
- **12 سؤال إنترفيو مكتوب** بإجابة نموذجية إنجليزي وشرح عربي: الـpointers مقابل الـarrays، والـstack والـheap، والـcall by reference، والـvirtual functions، والأعمدة الأربعة للـOOP، وغيرهم.
- **29 flashcard** جديدة، بتفتح مع أيام المحتوى من 36 لـ55 (أسابيع الـJava).
- **امتحان جديد:** «تدريب القبول: C وC++ (الامتحان التقني)»، والـC/C++ بقت جزء من «تدريب مقابلة ITI التقنية».
- صفحة كل بلوك في أسابيع الـJava بقت بتوريك درس الـC/C++ بتاع اليوم ده. المسار قراية وتمرين، ومفيش ساعات زيادة على الخطة.
- الـJava فاضلة لغة المنهج والـautomation، والملفات اللي كانت بتقول "Java بس" اتحدثت.

### 3) الموبايل

- رأيي: لو مش هتذاكر من الموبايل، سيبه local. ولو هتذاكر منه، انشر التطبيق بس على GitHub Pages.
- النشر متجهز في `.github/workflows/pages.yml`: بينشر فولدر التطبيق بس (من غير reports أو tests أو tools)، وبيرفض لو الـbuild شخصي أو فيه نص من الـPDFs.
- الـworkflow مش بيشتغل لوحده. محتاج منك خطوتين، ومكتوبين في `sw-trainer/docs/HOSTING_AND_PHONE.md`. مفيش حاجة اتنشرت.
- اتجرب محليًا: نفس الملفات اتقدمت من فولدر فرعي زي GitHub Pages بالظبط، والتطبيق فتح واشتغل من غير نت.

### تصليحات صغيرة

- labels كانت لسه بالإنجليزي في العربي واتترجمت: القايمة الرئيسية، وأسئلة الامتحان، و"(block)"، و"read-only original"، وملحوظة ناتج الـAI.

## تحديث v6 (2026-12-18): أولويات التقييم

- بعد التقييم (70 من 100) طلبت تتعمل كل الأولويات. اتعملت بالترتيب، وكل بند اتعمله commit لوحده.
- إصدار المحتوى بقى `seed-2026-12-18-v6`. ده بيسجل سطر "Content updated" مرة واحدة، وسجلاتك مبتتلمسش.
- بنك الأسئلة كان **498** وبقى **514** (‏16 سؤال CTFL جديد في `sw-trainer/tools/v6/ctfl_more.py`).

### 1) الاختيارات مبقتش بتفضح الإجابة بطولها

- **قبل:** لو اخترت أطول اختيار من غير ما تقرا السؤال، كنت بتجاوب صح في **62%** من 289 سؤال MCQ (وفي CTFL ‏61%). يعني الدرجة كانت بتقيس "مين أطول"، مش الفهم.
- **اللي اتعمل:** 186 سؤال اتعدلت اختياراتهم في مكانها: الإجابة الصح اتقصرت، أو الاختيارات الغلط بقت قد الصح، والمعنى زي ما هو. اتنين explanation اتعدلوا عشان يطابقوا النص الجديد (EL-9723 وJV-5201).
- **بعد:** على 305 سؤال MCQ (من غير الـIQ):
  - أطول اختيار صح في **25%**، وده نفس التخمين العشوائي (4 اختيارات).
  - أقصر اختيار صح في 17%.
  - متوسط طول الإجابة الصح لطول الغلط 0.98.
  - في CTFL أطول اختيار صح في 30%.
- **عشان المشكلة مترجعش:** `tools/seed_bank.py` بيرفض يكتب البنك لو الأرقام دي عدّت الحدود، وعليه test (`tests/mcq_quality.test.js`).

### 2) الـCTFL mock بقى بنفس توزيع الـK-levels الرسمي

- **قبل:** عدد أسئلة K3 في الـmock كان بيطلع أي رقم من 1 لـ13. الامتحان الحقيقي فيه 8 بالظبط.
- **المرجع:** جداول ISTQB "Exam Structure and Rules" v1.18، اتراجعت يوم 2026-12-18. في كل امتحان: K1 ‏8، وK2 ‏24، وK3 ‏8، وكل فصل ليه توزيعه.
- **اللي اتضاف:** 16 سؤال جديد (CT-113، وCT-326 لـCT-330، وCT-422، وCT-615، وCT-916، وCT-917، وCT-1009، وCT-1119 لـCT-1122، وCT-1407)، واتحط learning objective وK-level لـ23 سؤال قديم.
- **الـpool بقى 176 سؤال:** 32/29/18/48/41/8 على الفصول. كل خانة (فصل × K-level) فيها على الأقل 4 أضعاف المطلوب، فـ4 mocks كاملين من غير تكرار بالتوزيعين مع بعض.
- كل حرف إجابة بقى 44 مرة. إجابات K3 الجديدة (three-point estimation والـratio والترتيب بالـdependencies والـadditional coverage) بتتحسب تاني بالكود وقت الـbuild.
- صفحة النتيجة بقت بتوريك درجتك في كل K-level.

### 3) "بلّغ عن مشكلة في السؤال"

- زرار ⚑ تحت الإجابة النموذجية وفي صفحة السؤال. بتختار النوع (مفتاح غلط، أو مش واضح، أو معلومة غلط، أو typo، أو ترجمة، أو حاجة تانية) وتكتب ملاحظة.
- البلاغات محفوظة عندك بس (kv `qissue:*`)، وفيه صفحة ليهم (`#/issues`): تقفل البلاغ، أو تمسحه، أو تنسخهم وتنزلهم Markdown. الملف مفيهوش إجاباتك.

### 4) قواعد لكل بوابات الإتقان الـ8

- **قبل:** 7 من 8 بوابات كانت "لسه" على طول، لأن مكانش ليها قاعدة.
- **دلوقتي** (`js/core/gates.js` وصفحة `#/gates`): كل بوابة ليها checklist بالناقص:
  - امتحان مستقل جديد في نفس المجال ≥ الهدف اللي في `ASSESSMENT.md`.
  - الأدلة المطلوبة: أسابيع الـlab، وtest cases اتنفذت بدليل، وbug reports كاملة، وAPI logs، وSQL اتشغل فعلًا.
- **بوابة CTFL** بقت محتاجة كمان إنك تراجع كل سؤال غلطت فيه في الامتحانين اللي بيتحسبوا:
  - في الـmock: كل غلطة لازم تبقى مربوطة بنقطة ضعف ليها مراجعة خلصت يوم الامتحان أو بعده.
  - في الـofficial sample: بتعلّم إنك راجعت كل الغلطات بالمفتاح الرسمي.
- نوع امتحان جديد: **الأساسيات التقنية** (الويب والشبكات ولينكس وGit وAgile).

### 5) الـflashcards بقت بتفتح مع المنهج

- **قبل:** أول يوم كان فيه 71 بطاقة مستحقة مرة واحدة.
- **دلوقتي:**
  - كل بطاقة ليها يوم في المنهج، ومبتظهرش غير لما توصله.
  - في اليوم بالكتير 10 بطاقات جديدة، وتقدر تغيّر الرقم من الإعدادات (1–50).
  - البطاقات اللي إنت عملتها مبتستناش، والبطاقات اللي ذاكرتها قبل كده متغيرتش.

### 6) صفحة المراجعة الأسبوعية

- `#/weekly`: آخر 7 أيام (أو أي فترة تختارها)، مقسومة لستة أجزاء زي ما `ASSESSMENT.md` بيقول: الوقت، والنظري، والعملي، والتواصل، والتغطية، والعوائق.
- مفيش رقم واحد بيلخص الأسبوع. تقدر تنسخها أو تنزلها Markdown، ومن غير إجاباتك.

### 7) تسجيل اختياري في تدريبات الكلام

- لو علّمت "سجّل كلامي"، التطبيق بيسجل وقت الكلام بس، وبيحتفظ بآخر 3 تسجيلات لكل تدريب. تقدر تسمعهم أو تمسحهم.
- التسجيلات على الجهاز ده بس، في database لوحدها. **مش بتدخل في الـbackup**، والصفحة بتقول كده. لو مسحت بيانات المتصفح بتروح.
- التقييم لسه self-checklist، والتطبيق مش بيحكم على كلامك.

### 8) الترجمة

- الواجهة العربي مبقاش فيها جمل إنجليزي: المخطط، والتحليلات، والإعدادات، والمعامل، وملاحظات الـSQL والـAPI، وطريقة تشغيل ShopLab، والحالات، وأسماء البوابات، ومستوى الصعوبة والأولوية.
- اللي فضل بالإنجليزي: أسماء البرامج، وأسماء الملفات، والكود، والمصطلحات التقنية.
- **bug اتصلح:** تلميح الكوتش كان بيقولك تشغّل `START_ACADEMY.bat`، والملف ده مش موجود. الصح `START_SW_TRAINER.bat`.
- test جديد بيتأكد إن مفيش مفتاح ترجمة متكرر، لأن النسخة التانية كانت بتلغي الأولى من غير ما حد ياخد باله. القاموس دلوقتي 763 مفتاح.

### 9) إمكانية الوصول والموبايل

- **قبل:** 42 خانة مالهاش label حقيقي، وصفحة المكتبة كانت بتتحرك يمين وشمال 38px على موبايل عرضه 390px.
- **دلوقتي:**
  - كل خانة بتترابط بالـlabel بتاعها أوتوماتيك في كل عرض، حتى جوه النوافذ. وخانات الفلترة ليها اسم.
  - أسماء الملفات الطويلة بتتكسر على سطرين.
- test جديد في الـE2E بيلف على 28 صفحة بعرض موبايل وعرض كمبيوتر، وعلى 3 نوافذ. النتيجة: 0 خانة من غير label، و0 زرار من غير اسم، و0 scroll للجنب.

### 10) Install كـapp، ويفتح من غير نت

- `manifest.webmanifest` وأيقونات وservice worker (`sw.js`) بيشتغل network first. يعني أي تحديث بيوصلك على طول، والـcache بيُستخدم بس لما مفيش نت.
- الكوتش (`/api/`) وملفات الـPDF (`/sources/`) عمرهم ما بيتحفظوا في الـcache، وبياناتك فاضلة في IndexedDB.
- Chrome شايف التطبيق قابل للتثبيت. الملاحظة الوحيدة كانت إن متصفح الاختبار incognito.
- **الموبايل محتاج استضافة https، وده قرارك.** الاختيارات وأثرها على الخصوصية مكتوبة في `sw-trainer/docs/HOSTING_AND_PHONE.md`. مفيش حاجة اتنشرت.

### 11) CI على GitHub

- `.github/workflows/tests.yml` بيشتغل مع كل push على `main` و`wip/**`:
  - **privacy guard:** بيوقف لو اتتبع log أو backup أو `.env` أو API key. اتجرب بملفات مزروعة ووقف فعلًا.
  - إعادة بناء البنك والمحتوى ومقارنتهم بالملفات اللي في الريبو.
  - الـunit tests، وtests السيرفر والـSQL والـJava، والـE2E في Chrome.
- التشغيل الكامل على GitHub عدّى على `670e9ed` وعلى آخر commit فيه كود (`6764274`). الأرقام في `TEST_RESULTS.md`.

## تحديث v5 (2026-12-18): السبع نواقص

- اتعملوا بالترتيب اللي اتفقنا عليه.
- المحتوى الجديد في `sw-trainer/tools/seed_v5.py` وفولدر `sw-trainer/tools/v5/`.
- إصدار المحتوى بقى `seed-2026-12-17-v5`، وده بيسجل "Content updated" في الـactivity log من غير ما يلمس سجلاتك.
- بنك الأسئلة كان 215 سؤال، وبقى **498** (283 سؤال جديد).

### 1) CTFL: بنك mocks حقيقي، وتسجيل الـsample exams الرسمية

- **137 سؤال MCQ جديد** على 64 learning objective من CTFL v4.0.1:
  - ‏K1: ‏27، وK2: ‏85، وK3: ‏25.
  - الـmock pool بقى 160 سؤال، موزعين 32/24/16/44/36/8 على الست فصول. يعني **4 mocks كاملين من غير ولا سؤال متكرر**، بالتوزيع الرسمي 8/6/4/11/9/2.
  - كل إجابة K3 بتتحسب تاني بالكود وقت الـbuild، ولو طلعت مختلفة الـbuild بيقف. ده بيشمل EP وBVA والـdecision tables والـstate transitions والـstatement/branch coverage والـthree-point estimation والـprioritisation والـrisk.
  - الإجابة الصح موزعة بالتساوي: A وB وC وD كل واحدة 40 مرة.
  - كل سؤال مكتوب عليه "Not an ISTQB sample question".
- **الـmock الكامل:** 40 سؤال في 60 دقيقة بالتوزيع الرسمي. الأسئلة اللي شفتها قبل كده متجيش غير لما الجديد يخلص.
- **الـofficial sample exams (A–D):**
  - بتنزلهم من istqb.org، وتحلهم بتايمر، وتصححهم بالمفتاح الرسمي.
  - بعد كده تسجل الدرجة في صفحة الامتحانات. التسجيل متعلّم "self-reported"، والتاريخ اللي في المستقبل بيترفض.
- **الـgate بتاع `ASSESSMENT.md` (‏90%) بقى بيتحسب زي ما هو مكتوب:**
  - نتيجتين ≥ 90% في يومين مختلفين.
  - كل نتيجة لازم تبقى mock كامل جديد، أو أول محاولة في sample set رسمي.
  - بتايمر (75 دقيقة بالكتير)، ومن غير مساعدة.
  - صفحة النتيجة بتقولك ليه النتيجة اتحسبت أو لأ، وبتوريك درجتك في كل فصل.

### 2) تدريب أول مرحلة في قبول ITI (IQ والإنجليزي)

- **40 سؤال IQ:** متسلسلات، وأكواد، ونسب، وشغل وسرعة، ومنطق، وتقويم، وزاوية الساعة. كل إجابة بتتحسب بالكود.
- **40 سؤال إنجليزي:** ‏20 grammar، و10 vocabulary، و10 reading.
- **امتحانين جداد** في صفحة الامتحانات: "تدريب القبول: IQ" و"تدريب القبول: الإنجليزي"، لحد 20 سؤال في المرة.
- الصفحة بتقول بوضوح إنهم **مش أسئلة ITI**. ITI بتقول إن أول مرحلة IQ & English، بس مش بتنشر شكل الامتحان ولا عدد الأسئلة ولا الوقت.
- مش بيدخلوا في الـmixed interview ولا في أسئلة التدريب اليومي، ومش بيتحسبوا في الـCTFL gate.

### 3) فجوات المحتوى وربط الـGenAI

- **30 سؤال جديد** للأيام اللي مكانش ليها ولا سؤال (10 MCQ و20 written). الأيام دي كانت 32، وبقت صفر.
  - مخرجات الـJava في JV-3701 وJV-4001 وJV-4301 وJV-4901 اتشغلت فعلًا بـjavac وjava.
  - فيه test بيعيد تشغيلها كل مرة: `tests/test_java_answers.py`.
- **10 دروس جديدة:**
  - الدروس كانت 9 وبقت 19، والأيام اللي ليها درس كانت 23 وبقت 81.
  - الأسابيع اللي مكانش فيها ولا درس كانت 11، وبقت صفر.
  - الأمثلة templates إنت اللي تملاها، ومفيش فيها نتايج مخترعة.
- **CT-GenAI:**
  - 28 سؤال جديد، فبقوا 32.
  - كلهم مربوطين بـlearning objective على الخمس فصول، ما عدا GA-7905 عن الـprompt injection، ومصدره OWASP LLM01:2025.
  - فيه امتحان GenAI جديد من 10 أسئلة.

### 4) تصحيح آخر اليوم مرة واحدة

- صفحة جديدة "تصحيح آخر اليوم" (`#/grade`). بتجمع إجاباتك المكتوبة اللي لسه متصححتش، بتاعة النهارده أو الأسبوع.
- زرار واحد بيطلع prompt واحد فيه لحد 12 إجابة. تلصقه في شات Claude، وتلصق الرد كله مرة واحدة.
- الـfeedback بيتحط على كل إجابة لوحدها، وإجابتك الأصلية مبتتغيرش.

### 5) تذكير الـbackup كل أسبوع

- لو عندك بيانات تدريب، ومعملتش backup خالص أو بقالك 7 أيام، بيظهر تنبيه في "النهارده" وفي لوحة المتابعة.
- زرار التنبيه بينزّل الـbackup على طول ويسجّل التاريخ.

### 6) شاشة "النهارده"

- بقت أول شاشة بتفتح.
- فيها 3 حاجات بس: خطوة التدريب الجاية، والمراجعات والبطاقات المستحقة، وتمرين عملي واحد.
- تحتهم: وقت المذاكرة النهارده، ولينك للإجابات اللي مستنية تصحيح.

### 7) الكتابة والكلام بالإنجليزي

- **8 تمارين كتابة:** زي bug report وstatus update وإيميل. كل تمرين ليه model answer وأخطاء شائعة، وملاحظات تصحيح للإنجليزي بتدخل في الـgrading prompt.
- **10 تدريبات كلام** (صفحة "تدريبات الكلام"): وقت تحضير ووقت كلام بتايمر، وبعدها self-checklist. التطبيق مش بيسجل صوتك ولا بيقيّمه.
- **صفحة الجاهزية:** الإنجليزي لسه "مش بيتقاس في التطبيق". بس بقت بتعرض عدد تمارين الكتابة اللي خدت feedback وعدد تدريبات الكلام، كمعلومة مش كدليل.

### تعديلات تانية

- **توزيع الأسئلة في الامتحانات المختلطة:** الـmixed وتدريب ITI بقوا بياخدوا من كل subject بالدور، عشان الـ160 سؤال CTFL ميغطوش على الباقي.
- **bug في الترجمة:** لو نفس الـplaceholder موجود مرتين في النص، كان بيتبدل أول مرة بس. اتصلح، وعليه test.
- **اختبار السيرفر** كان سايب sockets مفتوحة (ResourceWarning)، واتقفلت.
- **لوحة المتابعة والتحليلات:** تدريب الـIQ والإنجليزي مبقاش بيظهر كـ"أداء مثبت" ولا كـ"جاهزية للمقابلة". ده bug ظهر مع الامتحانات الجديدة، واتصلح قبل الـpush.

### الاختبارات الجديدة

| File | What it covers |
|---|---|
| `tests/ctfl.test.js` (new) | Chapter quotas, 4 disjoint full mocks then repeats, the 160-question pool (chapters, 64 LOs, answer letters), official record validation, gate rules |
| `tests/test_java_answers.py` (new) | Compiles and runs the Java snippets; the output must match the marked option |
| `tests/core.test.js` | Every day has a question and every week a lesson, GenAI LOs on all 5 chapters, admission practice kept out of daily picks, balanced picking, end-of-day grading selection, backup reminder rule, English writing tasks and speaking drills |
| `tests/readiness.test.js` | English stays unmeasured; speaking and writing counts are information only |
| `tests/i18n.test.js` | Keys built at run time, repeated placeholders |
| `tests/e2e_test.py` | Today screen, full CTFL mock, official sample records and the gate, IQ practice kept off the dashboard's results, end-of-day grading, speaking drill, backup reminder; the written-interview step now uses the Manual pool so it never draws only auto-scored questions |

## المراجعة الشاملة وv4 (2026-12-17)

### تصحيحات في المحتوى

| Item | Before | After | Source |
|---|---|---|---|
| API-401 | "GET, PUT, DELETE are defined as idempotent" | PUT, DELETE and the safe methods are idempotent; PATCH is not by definition but can be designed to be | RFC 9110; RFC 5789 |
| FC-018 | (GET, PUT, DELETE) | Full RFC 9110 list; PATCH and POST not idempotent by definition | RFC 9110 |
| AU-5901 | "Thread.sleep is never the right choice" | Explains why a fixed sleep is slow or flaky for synchronisation | Selenium waits guidance |
| FC-014 | "Likelihood × impact." | Risk level is expressed by likelihood and impact (5.2.1); quantitative approach: likelihood × impact; qualitative approach: risk matrix (5.2.3) | CTFL v4.0.1 §5.2.1, §5.2.3 |
| CT-1202 key point | "Likelihood × impact" | "Likelihood and impact" | CTFL v4.0.1 §5.2.1 |
| FC-040 | "ISTQB glossary: synonym of smoke test" | Says where the claim comes from and asks to check the current glossary | Board reproductions of the glossary |
| Q015 | No model answer; topic "Test Implementation vs" | Model answer, 5 key points, Arabic explanation, hint; topic completed; source says the answer was written for SW Trainer | CTFL v4.0.1 §1.4.1 |

### محتوى جديد (v4، `tools/seed_v4.py`)

**8 أسئلة:**

| ID | Topic | Day |
|---|---|---|
| MN-1402 | A defect report in a tracker (Jira) | 14 |
| MN-1403 | Bug titles a developer understands | 14 |
| EN-3203 | Daily Scrum in the 2020 Scrum Guide | 32 |
| NF-8402 | What device mode cannot tell you | 84 |
| NF-8403 | Mobile-specific test conditions | 84 |
| NF-8404 | Cross-browser difference: defect or observation? | 84 |
| HR-9802 | A career change on your CV, without overstating | 98 |
| HR-9803 | A public QA portfolio: what goes in, what stays out | 98 |

**6 بطاقات (FC-066 لـFC-071):**

- device mode.
- الـPATCH والـidempotency.
- الـDaily Scrum.
- الـSeverity في Jira.
- أشكال الـacceptance criteria.
- الـ3 C's بتاعة الـuser story.

**3 مواقع في التدريب الخارجي:**

- ShopLab على جهازك، واللينك بيتبع الإعدادات.
- Jira Free.
- GitHub docs.

**6 مهام تكميلية (EXT-39 لـEXT-44):** كل واحدة جوه بلوك موجود، فمفيش ساعات زيادة.

| Task | Block | What it practises |
|---|---|---|
| EXT-39 | D014-B03 | A defect report and its workflow in a tracker |
| EXT-43 | D032-B03 | Sprint board |
| EXT-40 | D084-B02 | Mobile with device mode on ShopLab |
| EXT-41 | D084-B02 | Real phone on Sauce Demo |
| EXT-42 | D084-B03 | Cross-browser |
| EXT-44 | Day 98 | CV and portfolio review |

**قاعدة تدريب جديدة:** أي خطوة محتاجة إصلاح أو جهاز أو زميل مش موجود تتعلّم Blocked أو simulated، وعمرها ما تتعلّم passed.

### تعديلات في التطبيق

- **صفحة "الجاهزية للشغل"** في قايمة التقييم (`js/core/readiness.js` و`views.readiness`):
  - لكل مهارة من مهارات السوق، الصفحة بتعد الإجابات المستقلة الناجحة والأدلة العملية الحقيقية بس.
  - مفيش نسبة جاهزية.
  - مش بتعدل أي سجل.
  - بتوري المحاولات القديمة المتستوردة والمحاولات بمساعدة لوحدهم، ومش بتحسبهم.
- **إصلاح المراجعات المتباعدة** (`rules.reviewDates`): مفيش مراجعتين بيقعوا في نفس اليوم ويضيعوا بعض.
- **تحديث نص البطاقات المتصححة** عند المتدرب الحالي، والجدولة والسجل بيفضلوا زي ما هم (`store.seed`).
- **إصدار المحتوى:** `seed-2026-12-17-v4`، وده بيسجل "Content updated" في الـactivity log.
- **التدريب الخارجي:**
  - علامة "تكميلي · من غير ساعات زيادة" على المهام الجديدة.
  - لينك ShopLab بيتبع رابط الإعدادات.
- **المكتبة:** فيها دلوقتي تقرير السوق، وتحليل الفجوات، وسجل المصادر.
- **الترجمة:** 47 مفتاح جديد بالعربي والإنجليزي. الأرقام بتظهر "9 من 25" بدل "9 / 25" عشان متتقلبش في الـRTL.

### تعديلات في السيرفر

- **Host allowlist** ضد الـDNS rebinding: 127.0.0.1 وlocalhost و::1 بس.
- **مسارات Windows:** الأسماء بحروف كبيرة، والـ`::$DATA`، والـbackslash، كلهم بيترفضوا.
- **HEAD:** على `/api/` و`/sources/` بيرجع 405 من غير body.

### الاختبارات

| File | What it covers |
|---|---|
| `tests/readiness.test.js` (new) | Only independent answers and real evidence count; the page never changes its input; listing counts match the CSV |
| `tests/i18n.test.js` (new) | Every UI key has Arabic and English text |
| `tests/core.test.js` | v4 set, content fixes, Q015, supplementary tasks, review dates from every weekday |
| `tests/test_server.py` | DNS rebinding, Windows paths, HEAD |
| `tests/e2e_test.py` | Flashcard text update keeps history, content upgrade keeps every record, readiness page, supplementary tasks, ShopLab link; the learner text fragment was removed |

### المستندات

- `reports/`: العشر مستندات المطلوبين. الفهرس في `reports/README.md`.
- `sw-trainer/README.md` و`HANDOFF_DEV.md`: اتحدثوا.
