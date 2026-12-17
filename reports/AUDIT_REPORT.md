# تقرير المراجعة الشاملة — SW Trainer

- التاريخ: 2026-12-17
- الفرع: `wip/questions-v2`، وبيتدمج في `main` بعد ما الاختبارات تعدي.
- **تحديث:** يوم 2026-12-18 اتعمل v5 وقفل سبع نواقص لقيناها بعد التقرير ده (CTFL mocks، وIQ والإنجليزي، وفجوات المحتوى، وغيرهم). التفاصيل في `CHANGES.md`، والقيود المتبقية في `LIMITATIONS.md`.

## 1) النطاق والطريقة

**اللي اتراجع في الجلسة دي:**

- المحتوى العلمي:
  - كل نقطة كانت متعلّمة مشكوك فيها، اتراجعت على مصدرها الأصلي.
  - اتأكدنا إن الـbaselines لسه سارية.
  - كتبنا مادة جديدة للفجوات اللي طلعت من تحليل السوق.
- السوق المصري: 31 إعلان شغل وبرنامجين تدريب. التفاصيل في `JOB_MARKET_EGYPT.md`.
- المنهج: الـ20 أسبوع اتقارنوا بالسوق وبروشور ITI. التفاصيل في `GAP_ANALYSIS.md`.
- منطق التعلّم في الكود: المراجعات، والبطاقات، وقواعد الأدلة.
- الهندسة: أمان `server.py`، والخصوصية، وترجمة الواجهة، والـRTL، والـbackup والـrestore، وإمكانية الوصول، والترقية من نسخة لنسخة.

**اللي اتراجع قبل كده ومتعادش سؤال سؤال:**

- 65 سؤال من الإصدار الأول، و15 سؤال من السجل، و51 بطاقة، و9 دروس: اتراجعوا يدوي يوم 2026-12-16.
- 112 سؤال من v2 و15 من v3: اتراجعوا وقت كتابتهم، والتصحيحات متسجلة في `sw-trainer/docs/SOURCE_REVIEW.md`.

## 2) المراجع الأساسية (اتأكدنا منها النهارده)

| Baseline | Status on 2026-12-17 |
|---|---|
| ISTQB CTFL | Syllabus v4.0.1 (errata, 2024-09-15) of v4.0; sample exams A–D v1.5–1.7 |
| ISTQB CT-GenAI | v1.1 effective 2026-04-27 (minor update of v1.0); CTFL is a prerequisite |
| ISTQB CT-AI | v2.0 replaces v1.0 |
| ISTQB CT-MAT | Syllabus v1.0 (2019) |
| Scrum Guide | 2020 edition |
| HTTP | RFC 9110 (semantics), RFC 5789 (PATCH) |
| WCAG | 2.2 (W3C Recommendation; latest publication 2024-12-12) |
| OWASP Top 10 | 2025 is the current release |

## 3) نتايج المراجعة العلمية واللي اتصلّح

| ID | المشكلة | المصدر | الحالة |
|---|---|---|---|
| API-401 | Idempotent methods were listed as GET, PUT, DELETE only; PATCH not addressed | RFC 9110; RFC 5789 | Fixed |
| FC-018 | Same incomplete list | RFC 9110 | Fixed |
| AU-5901 | Absolute claim "Thread.sleep is never the right choice" | Selenium waits guidance | Reworded |
| FC-014, CT-1202 key point | "Likelihood × impact" shown as the definition | CTFL v4.0.1 §5.2.1 | Fixed |
| FC-040 | Sanity = smoke attributed to the ISTQB glossary with no source | Board reproductions of the glossary | Sourced and hedged |
| Q015 | Empty model answer, truncated topic | CTFL v4.0.1 §1.4.1 | Written; source says who wrote it |

مفيش سؤال اتشال. الإجابات القديمة اتصلحت في مكانها، وكل تصحيح مكتوب مصدره.

## 4) منطق التعلّم

### مشكلة 1: مراجعات بتضيع (اتصلحت)

- **اللي كان بيحصل:** الإعدادات الافتراضية فيها الجمعة والسبت راحة. أي نقطة ضعف تتسجل يوم خميس:
  - مراجعة +1 بتتنقل من الجمعة للأحد.
  - ومراجعة +3 كمان بتقع الأحد.
  - المراجعتين ليهم نفس الـid، فواحدة بتكتب فوق التانية.
  - النتيجة: 3 مراجعات بدل 4.
- **الإصلاح:** المراجعة اللي بتتزق بتنتقل لأول يوم مذاكرة بعد المراجعة اللي قبلها.
- **الاختبارات:**
  - unit test بيجرب كل أيام الأسبوع مع 5 إعدادات راحة مختلفة.
  - الـE2E بيغطيها كمان.
- **حدود الإصلاح:** المراجعات اللي ضاعت قبل كده مبترجعش لوحدها (شوف `LIMITATIONS.md`).

### مشكلة 2: تصحيح البطاقات مش بيوصل للمتدرب (اتصلحت)

- **اللي كان بيحصل:** البطاقة بتتنسخ في IndexedDB أول مرة وبس. فلو صححنا نص بطاقة، المتدرب القديم مكانش بيشوف التصحيح.
- **الإصلاح:** نص بطاقات المحتوى (FC-NNN) بيتحدث مع كل إصدار جديد، والجدولة بتفضل زي ما هي:
  - ميعاد المراجعة الجاي.
  - الـease.
  - عدد المرات.
  - السجل.
  - حالة الأرشفة.
- **بطاقات المتدرب (FC-U-…):** متتلمسش خالص.
- **التسجيل:** كل تحديث بيتسجل في الـactivity log بأرقام البطاقات.

### قواعد اتأكدنا إنها شغالة

- الـMastered محتاج نجاح مستقل في سؤال جديد.
- الـPass محتاج actual result ودليل.
- الـBlocked محتاج سبب.
- الـbug المُلاحَظ محتاج دليل.
- الامتحان بيفرق بين المستقل واللي بمساعدة.
- الإجابة الأصلية متتعدلش أبدًا.

كل دول عليهم اختبارات عدّت.

## 5) الهندسة

### الأمان (`server.py`)

| Finding | Risk | Status |
|---|---|---|
| No Host-header check: a site using DNS rebinding could read `data/content.js` (which holds learner answers in a `--personal` build) and use the server-side API key | Medium | Fixed: allowlist of 127.0.0.1, localhost, ::1 for GET, HEAD and POST |
| Windows path variants (`SERVER.PY`, `server.py::$DATA`, backslashes) bypassed the deny list | Low (the file holds no secret) | Fixed |
| HEAD on `/api/` and `/sources/` returned a body | Low | Fixed: 405 |
| Bind address, CSP, nosniff, Origin check, 200 KB body limit, task allowlist, key never sent to the browser | — | Checked, unchanged |

### الخصوصية

- الـprivacy scan على كل الملفات المتتبعة وعلى الملفات الجديدة: مفيش أي حاجة من دول:
  - logs أو backups أو `.env`.
  - مفاتيح API أو tokens.
  - ملف `state/` شخصي.
- اختبار E2E كان فيه أول 5 كلمات من إجابة حقيقية للمتدرب، واتغير بمقارنة بالملف نفسه. الجملة لسه في الـhistory بتاع git (شوف `LIMITATIONS.md`).
- الريبو لسه **عام** وفيه PDFs بتاعة ناس تانية. ده محتاج قرار منك.

### الترجمة والـRTL

- اختبار جديد بيتأكد إن كل مفتاح ترجمة مستخدم في الواجهة ليه نص عربي وإنجليزي. النتيجة: مفيش مفتاح ناقص.
- العربي RTL والإنجليزي LTR، واتأكدنا منهم في الـE2E، ومعاهم screenshots لصفحة الجاهزية باللغتين.

### الـbackup والترقية

- الـE2E بيعمل backup، وبعدين reset، وبعدين restore، وكل السجلات بترجع.
- اختبار جديد بيحاكي فتح v4 على بيانات v3: كل سجل متعلم فضل زي ما هو بالظبط.

### إمكانية الوصول

- فحص آلي: كل control ليه اسم في الـdashboard. كل لينك وزرار ليه اسم في صفحة الجاهزية.
- مفيش horizontal overflow على الموبايل في 12 صفحة.
- **متعملش:** مراجعة WCAG 2.2 كاملة، واختبار بـscreen reader.

### التكلفة

- مفيش خدمة مدفوعة إجبارية.
- الـAI coach اختياري، والمفتاح بيفضل على السيرفر.
- طريقة التصحيح المجانية من خلال شات Claude لسه شغالة.

## 6) الثوابت (اتأكدنا إنها متغيرتش)

- 360 بلوك = 36,000 دقيقة = 600 ساعة. فيه اختبار بيتأكد من ده.
- الترتيب: Manual الأول، وبعده Java، وبعده Automation.
- Java بس، من غير C/C++.
- ShopLab: فولدر `lab/` متغيرش (`git diff` فاضي)، ومفيش أي ذكر للعيوب المزروعة.
- مفيش أي تمرين بيطلب load أو security testing على موقع عام. الـthrottling بيتعمل على ShopLab بس، وفيه اختبار بيتأكد.
