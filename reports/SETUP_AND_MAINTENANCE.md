# التشغيل والصيانة

## 1) تشغيل التطبيق

1. لازم يبقى عندك **Python 3** متسطب. ده نفس اللي ShopLab محتاجه.
2. **على Windows:** دبل كليك على `sw-trainer/START_SW_TRAINER.bat`. الملف بيشغّل السيرفر، ولما يبقى جاهز بيفتح `http://127.0.0.1:8770`. ولو نسخة قديمة لسه شغالة، بيقولك وبيعرض يقفلها.
3. **على macOS أو Linux:** شغّل `sh sw-trainer/start_sw_trainer.sh`.
4. **من غير سيرفر:** افتح `sw-trainer/index.html` في Chrome أو Edge. كل حاجة هتشتغل ما عدا الـAI coach ولينكات الـPDF.
5. **افتح التطبيق على `127.0.0.1` أو `localhost` بس.** السيرفر بيرفض أي اسم تاني، وده عن قصد للحماية.
6. **ShopLab** بيشتغل لوحده من `lab/START_LAB.bat` على `http://127.0.0.1:8765`. لو غيرت رابطه، غيّره كمان في الإعدادات.

## 2) استرجاع تقدّمك بعد التحديث

النسخة اللي على GitHub مفيهاش إجاباتك.

**أول مرة:**

1. افتح الإعدادات.
2. استورد `Beyond_ITI_Interview_Log.md`.

**الـbackup:**

- الإعدادات ← Backup بيعمل ملف JSON فيه كل حاجة.
- الـRestore بيرجّعه.
- **متحطش ملف الـbackup جوه الريبو.** الـ`.gitignore` بيمنع الأسماء المعروفة، بس الأحسن تحفظه برا فولدر الريبو خالص.

**لو عندك clone من قبل 2026-12-23:** اعمل clone جديد، أو نزّل ZIP. متعملش `git pull` ولا push من القديم.

## 3) الـAI coach (اختياري وبفلوس)

- ابدأ من `sw-trainer/.env.example`، وانسخه باسم `.env`، وحط فيه `ANTHROPIC_API_KEY`.
- المفتاح بيفضل على السيرفر، ومش بيروح للمتصفح.
- **من غير مفتاح:** استخدم "نسخ البرومبت" والصقه في شات Claude العادي. ده مجاني ومش محتاج API.

## 4) تحديث المحتوى

### إضافة أسئلة

1. اعمل ملف `tools/seed_vN.py` على نفس شكل `seed_v4.py`.
2. رقم السؤال لازم يبقى فيه يوم المنهج. مثلًا `NF-8402` معناه يوم 84.
3. كل سؤال لازم يبقى فيه:
   - نص بالعربي والإنجليزي.
   - إجابة نموذجية.
   - key points.
   - مصدر حقيقي.
4. أي ادعاء ملوش مصدر يتكتب كافتراض.
5. **البطاقات ترتيبها ثابت.** ضيف في آخر القايمة بس، ومتغيرش ترتيب القديم.
6. وصّل الملف الجديد في `tools/seed_bank.py` زي v4.

### تعديل نص موجود

- عدّل النص في ملف الـseed، وزوّد `SEED_VERSION` في `js/data/store.js`.
- البطاقات المتصححة بتوصل للمتدرب في أول فتح بعد التحديث، وجدولتها بتفضل زي ما هي.

### إعادة البناء

```bash
cd sw-trainer
python3 -I tools/seed_bank.py && python3 -I tools/build_content.py ..
```

- `seed_bank.py` بيرفض أي رقم مكرر أو مرجع لسؤال مش موجود.
- `--personal` بيحط سجلك جوه الـbuild. **الـbuild ده عمره ما يترفع.**

## 5) تحديث بيانات السوق (كل حوالي 3 شهور)

1. ضيف أو حدّث الصفوف في `reports/egypt_qa_listings_2026-12.csv`. ممكن تعمل ملف جديد بتاريخ جديد.
2. لكل صف، سجّل مصدره وأساس تاريخه، ومتحطش بيانات تواصل شخصية.
3. حدّث أرقام `listings` في `js/core/readiness.js`، والتاريخ في `SAMPLE`.
4. حدّث `JOB_MARKET_EGYPT.md`.
5. اختبار `market counts match the dated sample` هيفشل لو الأرقام مش متطابقة مع الـCSV.

## 6) التحقق قبل أي رفع

```bash
cd sw-trainer
node --test tests/*.test.js
python3 -m unittest tests/test_server.py tests/test_sql_answers.py
python3 server.py &
python3 tests/e2e_test.py --chrome /usr/bin/google-chrome
```

بعد كده اعمل **privacy scan**. لازم ميبقاش فيه أي حاجة من دول:

- interview logs، أو `QUESTION_LOG.csv`، أو `REVIEW_QUEUE.csv`، أو `state/HANDOFF.md`.
- ملفات "Pasted text".
- backups.
- `.env`، أو مفاتيح، أو tokens.
- `content.personal.js`.
- أي جملة من إجاباتك.

الـcommits لازم تبقى باسمك وبإيميل `noreply` بتاعك.

## 7) قواعد الصيانة

- **ShopLab** (فولدر `lab/`) ميتعدلش، وعيوبه المزروعة متتذكرش في أي مكان.
- **ممنوع** load أو security testing على أي موقع عام. الـthrottling والأداء على ShopLab بس.
- **البرمجة:** الـJava لغة المنهج والـautomation. ومن 2026-12-18 فيه مسار C وC++ لامتحان ITI ومقابلتها بس. الـPython للتشغيل وأدوات البناء بس.
- **الـ600 ساعة ثابتة.** أي إضافة تبقى تكميلية جوه بلوك موجود.
