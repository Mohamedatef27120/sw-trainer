# SW Trainer — development handoff

> This file holds no learner answers or personal training data. Personal files stay out of this repo; see `.gitignore`.

**Last updated:** 2026-12-26
**Source of truth:** `main`. This repository starts at v8.3; never push from a clone made before 2026-12-23.
**Commit identity:** commit as the repo owner, `Mohamedatef27120 <187138426+Mohamedatef27120@users.noreply.github.com>` (GitHub's private noreply address). No `Co-Authored-By` trailers.

## Last task: v8.3, the start question and private sources (2026-12-23)

The published app and this repository say nothing about one particular learner, and hold no list of anybody's study sources: no sources table, no posts, no files. The days still link to public courses, tutorials and official pages, as decided on 2026-12-23 (`LINKS` in `js/core/plan.js`, 11 links, all opened that day). Anything more is private to each learner: one small file that lives in their own browser or in their own copy of the app. Nobody's filled file belongs in this repository.

**1. «هتبدأ إمتى؟»** (`js/core/plan.js`, `js/ui/views-myplan.js`, `js/data/store.js`)

- `BI.plan.startState(saved, origin)` → `set` (a start is saved), `confirm` (someone who had already ticked the plan before v8.3: one line above the plan asks "is this your start?") or `ask` (everybody else). In the `ask` state Today and My plan show the question (`startCard`) and nothing with a date.
- `kv plan:origin` `{kind: 'old' | 'new'}` is written once, on the first load of v8.3, from `originOf(data)`: `old` only if the device already holds plan ticks (`planWork`: `plan:ch`, `plan:milestones`, `plan:day:*`). If that write fails, the start of the app does not.
- Choices: `startOptions(today)` = today (any weekday since v8.3.2) and the coming Saturday; any other day within a year either way (`startRange`, `startOk`; impossible dates such as 31 February are refused).
- `defaultIti(start)`: the default ITI date is an estimate and is empty for a start from 2027-03-06 on; every screen works without an ITI date.
- `curriculumStart()`: the 40-week planner starts at the learner's first study session, else at the plan's start. The fixed date it used is gone.
- **Restore:** a start chosen on a new device (`firstRun: true`) with nothing ticked gives way to the backup's plan. A backup with ticks but no saved start leads to the `confirm` line.

**2. Private study sources** (`js/core/ownsources.js`, `js/data/own_sources.js`)

- `js/data/own_sources.js` holds `BI.ownSourcesFile = null` here. In a private copy of the app the same file is filled. On a phone the same record comes in through Settings → Restore → Merge (a backup file with the single record `kv own:sources`) and stays in that browser.
- `clean(rec)` trusts nothing (http(s) links only, no markup in interface texts); `apply(content, pack)` puts the notes, references, wording and documents into the loaded content; `i18n.own(map)` does it for the plan's texts. Shape: the comment at the top of `ownsources.js` and `tests/fixtures/own_sources_sample.json`.
- `base` marks: a private text stands in only for the published text it was made from. When a question, lesson or document is corrected later, everybody sees the correction, with or without a private file.
- Without a pack: no Sources panel, the days show `LINKS`, «عن السؤال» instead of «المصدر» on a question page, no "Original sources" in the library. With a pack its own links stand in for `LINKS` (`srcLinks(slot)` in `views-myplan.js`).
- **A private copy of a new release** = this tree plus that learner's filled `js/data/own_sources.js`. A phone needs nothing: the record stays in its browser.
- A file with nothing but `own:sources` is always merged, whichever restore button it was given to (`ownsources.only`), and a full replace keeps the sources of the browser.
- `.gitignore` keeps any `*sources*.json` out. Official references (ISTQB, RFCs, Microsoft Learn, Selenium, MDN) and the practice sites that the tasks run on stay.

**3. Nothing about one person.** Wording that described or addressed one learner is gone from the library, four interview questions, one English task, week 18 and the reports. `tests/public_content.test.js` checks the files that `pages.yml` publishes: no learner records, emails, phone numbers or IDs, no sentence about one learner, no posts or files, course links only in `LINKS`, an empty private file, no fixed start day in the interface, and no new network call.

**4. Updates and restore.** `sw.js` asks the server about every file (`cache: 'no-cache'`), because GitHub Pages lets a browser reuse a file for 10 minutes and a release could mix old and new files. `VERSION` is `swt-cache-v8-3`. The restore message is shown after the page is redrawn (it used to be wiped).

**5. Direction of mixed text.** `BI.dom.md()` gives each block its direction with `blockDir()`: an Arabic sentence that begins with an English term is right-to-left. `dir="auto"` looks at the first letter only and had about 90 blocks out of order. Blocks that are mostly English or code stay `auto`.

**6. Long code on a phone.** `.option`, page titles and list items wrap long code words (`overflow-wrap: anywhere`, `fieldset { min-width: 0 }`); an automation question used to push the whole page sideways.

- `SEED_VERSION` stays `seed-2026-12-18-v7`: question text reaches everybody from `content.js`.
- **Tests:** see `reports/TEST_RESULTS.md`.

## v8.4.4: a tick on Today is saved (2026-12-26)

- The parts of the day on Today (`todayPanel(date, { compact: true })`) had tick boxes that nothing answered: `plan-block` was a handler of the page My plan alone, and the shell looks in the page that is open and then in `BI.comp`. It is in `BI.comp.changes` now. **A control that is drawn on more than one page needs its handler in `BI.comp`.**
- `tests/e2e_test.py` ticks a part on Today and opens the app again, and looks on 36 pages for a `data-act`, `data-change`, `data-form` or `data-input` that no code answers.

## v8.4.3: ShopLab opens from the link (2026-12-24)

- `js/shoplab/` is the shop of `lab/` without Python: `index.html` (the page of `lab/index.html` under a training note), `shop.js` (its script, word for word) and `server.js` (answers `/api/...` inside the page, like `lab/server.py`; the shop is kept in `sessionStorage`). It is under `js/` because `pages.yml` publishes that folder.
- No script inside the page: the local server's Content-Security-Policy refuses it.
- `tests/shoplab.test.js` sends the same 1,560 requests to `server.js` and to `lab/server.py` and compares the answers, compares the pages, and compares the practice account with REQ-A01. **Change both shops together.**
- `UI.shopUrl()` is where «Open ShopLab» goes: the browser shop, unless Settings names another address. Tasks that need a real HTTP server still use the address in Settings.
- Requests of the browser shop do not show in DevTools and cannot come from Postman; the page `labs/run` says to use the full copy for that.

## v8.4.2: today or tomorrow, the ladybug as the emblem, and nobody else's rounds (2026-12-24)

**1. The day that is chosen is day one**

- `ownplan.js`: `kindOf(own, date, start)` makes the start date a study day whatever weekday it is, and `build()` and `settings()` keep it. Until v8.4.1 a start on a weekly day off moved to the next study day without asking. `nextStudyDay()` is used only by `plan-again` (missed days: the same plan from the next study day).
- `startOptions(today)` = today, tomorrow and the coming Saturday (two of them on a Friday). The form of one's own plan asks the same: `whenField()` (radio `when` = a date, or `other`, which shows `#own-start`), and `saveLabel()` puts the day on the save button.
- «ابدأ من النهارده» (`start-now`) stands on Today and My plan while the plan has not begun and nothing is ticked today.
- Going back to the ready plan opens its start card (`returning`); `chooseStart()` then clears `own`. Before, it kept the old start day.

**2. The emblem**

- `icons/icon.svg` is the ladybug of `js/ui/art.js` with fixed colours. `python3 tools/draw_icons.py` draws the four PNG files from it and `icons/share.jpg` from `tools/share_card.html`; run it after changing either. The top bar and the browser tab use `icon.svg` itself.
- A phone that installed the app before may keep the old icon. Nobody should remove the app for that: the learner's records can go with it.

**3. Nobody else's progress**

- The app used to begin in training round 2 and showed an empty "round 1" from an old log. Now `DEFAULT_SETTINGS.round` is 1. `ensureRound()` in `store.js` puts it back to 1 on a device that has not answered anything yet, and keeps the round that existing answers carry. A log with a scored first round goes on in round 2 (`lastRound()`).
- `UI.roundLabel()` names the round only for somebody with answers from more than one. The dashboard, Analytics and Job Readiness mention a log only when one was imported.
- The importer takes dates and session labels from the log itself; it had fixed ones. The sample log in `tests/fixtures` has neutral dates and scores.
- `tests/public_content.test.js` also reads the documents of the repository: no sentence may tell what one person asked for, chose or did.

**4. The local server never answers "not modified"** (`Handler.send_head`). That answer goes by file dates, so a new copy with files dated like the old copy's, or before them, left the browser on the old app even though the new server was running.

## v8.4.1: an old copy no longer hides behind a new one (2026-12-24)

Whoever started a new copy while the server of an older one still ran on port 8770 kept seeing the old app. On Windows, Python's `HTTPServer` lets two programs listen on one port (`allow_reuse_address`), the first one keeps getting the requests, and `START_SW_TRAINER.bat` opened the browser before anything was checked.

- `server.py`: `who_answers(port)` asks the port first (an SW Trainer is known by its `Server` header, its version by `sw.js`). `make_way()` says which version runs and, at a keyboard, closes it after Enter (`listeners()`: `netstat -ano` on Windows, `lsof` elsewhere). It never closes another program. `Server.allow_reuse_address` is off on Windows. `--open` opens the browser once this copy is the one that answers; the `.bat` and `.sh` files use it, and the `.bat` stays open after an error.
- Do not move the app to another port when 8770 is taken: the learner's records belong to that address.
- **Not tried on a Windows computer.** The Windows branch is only covered by tests on sample `netstat` output.
- `APP_VERSION` in `js/ui/app.js` is shown beside the name (wide screens) and at the end of the menu. A test compares it with `VERSION` in `sw.js`: change both.

## v8.4: a plan of the learner's own, encouraging lines and drawings (2026-12-24)

Three things are new: everybody can arrange their own plan (hours a day, what to study and what not, any number of study days and days off) and see when they finish if they keep to it; short lines between all the stages that encourage people to go on, in the language of the app; and drawings, so that the app does not look boring.

**1. A plan of one's own** (`js/core/ownplan.js`, pure, `tests/ownplan.test.js`)

- `plan:settings.own = { minutes, days, review, hours, done }`: minutes of a study day (30–600, by half hours); weekdays studied (0 = Sunday, at least one); the weekday of a review of one hour at most, or `null`; hours by subject (`TOPICS`: ctfl, practice, api, sql, java, cpp, auto, english, iq, iti); `done` = minutes by subject from before this plan's start. `clean()` returns a valid record or `null`. No `own` = the ready plan, unchanged.
- `build(own, start, examDone)` works out every day from the start: the main work (CTFL until its hours are done and through the two exam weeks, then ITI preparation) gets about 60% of a day, the other subjects take turns, and a subject that reached its hours drops out. It returns the days, the day each subject ends, `end`, `weeks`, the five steps of the CTFL part and the exam window. Every study day adds up to exactly the chosen hours. `plan()` keeps the last few results, because a page asks for the same plan many times.
- `HOURS` are suggestions the learner can change: what the ready plan gives each subject up to the ITI month, and for sql, api and auto their hours in the app's own curriculum.
- `js/core/plan.js` answers for both kinds of plan: `settings()`, `phaseOf()` (adds `own` and `done`), `dayPlan()` (adds `step` and the kind `done`), `countdowns()` (adds `end`), `targets()`, `stageStart()`. (Since v8.4.2 a start on a day off is studied; see above.)
- **Arranging a running plan again:** `ticked(kv, settings, examDone, until)` counts the minutes that were ticked for each subject, in the ready plan too. The form opens from today and puts them in `own.done`, so the steps and the end stay right. «احسب المواعيد من النهارده» (`plan-again`) does the same in one tap for somebody who missed days. `plan:settings.since` = the learner's first day by any plan here, so the mock exams taken since then still count (`mocksFrom()`); it also fixes the same loss after "one week later" in the ready plan.
- The form (`builder()` in `views-myplan.js`) is on the start card of Today and My plan, and behind a button on My plan. While it is open it stands alone on the page. `draft` keeps what was changed when the page is drawn again. The study settings (minutes a day and a week, days off) follow the saved plan.

**2. Lines that encourage** (`js/core/cheer.js`, pure, `tests/cheer.test.js`; wording: `cheer_*` in `i18n.js`)

- `line(day, o)` picks one line for today: day one, back after more than three days, a new stage, the last day of a subject, part of the day done, all of it done, review, day off, exam weeks, the end; on other days twelve lines take turns. `BETWEEN` stands between every two stages of the schedule, `cheer_t_own*` between the subjects of a plan without CTFL, and `result(pct)` after an exam.
- **Rule:** a line never says that something is finished when the learner's own ticks say it is not (`behind`, `open`). Keep it when you add lines. Every line needs both languages, at most 110 characters, and an Arabic text that begins with an Arabic word; the tests check this.

**3. Drawings** (`js/ui/art.js`)

- Original inline SVG, no image files: a ladybug (the friendly kind of bug) in 16 scenes, and 12 line icons for the subjects. Colours come from the theme (`--art-*` in `app.css`). They are `aria-hidden`; nothing is said by a picture only. The small movements stop with `prefers-reduced-motion`.
- `PAGE_ART` in `app.js` puts one beside the title of each main page; `UI.empty(title, body, art)`, the answer verdict and the exam results use them too. The road (`journey()`) shows the stages with the ladybug on today's.
- In Arabic text, a Latin name before a number goes in `<bdi>`, or the number jumps to its other side.

- `VERSION` is `swt-cache-v8-4`. New files need a `<script>` line in `index.html`; the service worker takes its list from there.
- **Before every push:** 45 documents of this repository are also in the app's library (`data/content.js`). After changing any of them run `python3 -I tools/seed_bank.py && python3 -I tools/build_content.py ..` in `sw-trainer/` and commit the result; the GitHub workflow compares it with a fresh build. v8.3.2 and the first push of v8.4 missed this.
- The top bar also fits a 320 px phone in English now.

## v8.3.2: the chosen start day is day 1 of the week (2026-12-24)

A start on a Thursday gave the one-hour review instead of the first study day. Until v8.3.1 the kind of a day came from its weekday (Saturday to Wednesday study, Thursday review, Friday off). Now it is counted from the start day, whatever weekday it is.

- `js/core/plan.js`: `planDay(start, date)` = 1–7. Days 1–5 study (`WEEK`, keyed by day number), day 6 review, day 7 off (`REVIEW_DAY`, `REST_DAY`); SQL in ITI preparation is on days 2 and 4 (`SQL_DAYS`). `weekRange().studyTo` = day 5. The diagnostic mock is on the start date. `restWeekday(start)` = the weekday that is off. `firstStudyDay()` and `saturdayOf()` are gone.
- `startOptions(today)` offers today, always, and the coming Saturday (and tomorrow, since v8.4.2). The card says that a Saturday start keeps Friday off.
- **Day off in the study settings** (`restDays`, which the spaced reviews skip): `moveRestDay()` in `views-myplan.js` moves it with the start day, unless the learner has set other days off. A device that chose another weekday with v8.3 or v8.3.1 still has Friday there; the "use the plan's targets" line on My plan now names both days off, and its button fixes it.
- `weekStart(date, start)`: the weekly minutes in the Study Planner and the hours-per-week chart in Analytics count the plan's own week (from Saturday only while no start is chosen).
- Nothing in the plan is tied to a weekday now. What still uses weekdays is what the learner sets there: the days off in Settings.
- A Saturday start (the default) gives exactly the plan it gave before. A unit test compares every other start day with it, day by day, for 16 weeks.

## v8.3.1: what a shared link shows (2026-12-23)

- `sw-trainer/index.html` has Open Graph tags (`og:*`, `twitter:card`) and an Arabic description, so a chat or LinkedIn shows a title, a description and a picture with the app's link. The addresses in them are complete (`https://mohamedatef27120.github.io/sw-trainer/...`), as those sites ask for. A copy hosted somewhere else needs its own address there.
- The picture is `sw-trainer/icons/share.jpg` (1200x630; `pages.yml` already copies `icons/`). Its source is `sw-trainer/tools/share_card.html`; `tools/draw_icons.py` draws it again. The question on it is CT-1201, word for word.
- `tests/public_content.test.js` compares the numbers in the description, the picture's alt text and its source (708 questions, 44 tasks) with the content. If the counts change, this test fails: update the texts and draw the picture again.
- Sites keep a copy of a link's preview. For LinkedIn, open the link once in Post Inspector after a release to refresh it.
- `VERSION` was `swt-cache-v8-3-1`. Nothing else in the app changed.

## Docs only: a README for newcomers (2026-12-23)

- `README.md` is in two full halves: English first, then the same content in Arabic (`## بالعربي`, inside `<div dir="rtl">`), with a language link at the top of each. Change both halves together. In the Arabic half every paragraph and list item starts with an Arabic word, because GitHub picks each block's direction from its first letter.
- Each half has its own three screenshots in `docs/images/` (`*-en.png` for English): question CT-1201 answered, task EXT-01, and the first day of the plan, at 390x844, scale 2.
- `SECURITY.md`: GitHub's placeholder text replaced.
- `sw-trainer/README.md`: the published link, 15 exam modes, optional speaking recordings.
- No app file changed, so there is no new version and nothing to publish.

## Publishing from this repository

- v8.3 was published from here on 2026-12-23 with `pages.yml` and checked on the live site: `sw.js` is `swt-cache-v8-3` and a new visitor gets the start question.
- Settings → Pages → Source stays **GitHub Actions**. Do not press *Configure* on the Jekyll or static-site suggestion there: it adds a workflow that puts this page over the app at every push.

## Earlier task: v8.2, any start day, navigation, overnight polish (2026-12-19)

Released and published on 2026-12-19: unit 103 = 102 pass + 1 skipped, Python 30/30, E2E 152/152, here and on GitHub. Checked on the live site in a phone-sized browser: the countdowns, the bottom tab bar, «بداية الخطة (أي يوم)» and Back/Forward (plan → Back → today; today → flashcards → Back → Forward → flashcards).

- **Any start day** (`plan.js`): `settings()` keeps the chosen start (no snap to Saturday); a plan week = the 7 days from the start (since v8.3.2 its days are counted from the start too, see above); `weekRange().studyTo` = the last study day of that week. UI strings name the real weekday (`planBefore`, `plan_ms_diag` take `{day}`).
- **Navigation** (`js/core/nav.js`, pure, `tests/nav.test.js`; wired in `app.js`): the first version (browser `history.back()` + a menu-order pager at the bottom) did not work well (a fresh tab had nothing to go back to and Forward did nothing), so it was replaced:
  - Top bar Back/Forward follow the pages opened in this tab (sessionStorage `bi.nav.v1`, max 60). Back with no earlier page goes one level up and replaces the page (`bank/CT-905` → `bank` → `today`); a button with nowhere to go is `disabled`. The phone's own back button or a link to the previous page counts as a move, not a new page.
  - `UI.seqNav(ids, id, href, label)` = previous/next + "i of n" under the title of ordered pages: question (bank filter order, else the whole bank), lesson (curriculum blocks; authored lessons in their order), speaking drill, lab.
  - Phone tab bar (≤ 900 px): My plan, Today, Questions, Cards, More (opens the menu); `aria-current` from the same `[data-nav]` loop. Crumb links point the right way in Arabic (`UI.backArrow()`).
- **Speaking:** leaving a drill while it records (to the list or another drill) stops the microphone and keeps the clip (it used to keep recording). E2E: leaving mid-recording, and a refused microphone.
- **Countdowns:** `plan.countdowns()` → days to the start, to the CTFL exam window (week 6) and to the ITI date; a recorded exam replaces the CTFL line. Shown under «خطتي»'s title and in Today's plan panel.
- **Page audit** (Playwright, not in CI; script idea: 33 routes × ar/en × 3 themes × 360/1280 px, empty and with the sample log): fixed light-theme `--text-3` (#6b7686 → #5f6a7a, WCAG AA on every light background), curriculum filter widening the phone page (`.page-head > *` may shrink; `select { max-width: 100% }`), lesson key-term chips joined into one word for screen readers.
- **References:** CT-GenAI LO numbers checked against the official v1.1 release notes (open item 5 below). CTFL exam numbers checked against ISTQB Exam Structure Tables v1.21 (2026-11-09): same as v1.18; `ctfl.js` and the lesson references updated; content rebuilt.
- **Docs:** `sw-trainer/docs/HOSTING_AND_PHONE.md` rewritten for the published app. `sw.js` VERSION `swt-cache-v8-2`.
- **Tests (local, 2026-12-19):** unit 103 = 102 pass + 1 skipped, Python 30/30, E2E 152/152. Not run on GitHub yet.

## Earlier task: v8.1, quiet answer screen, Enter to move on, black theme (2026-12-18)

- **Answer card** (`components.js` `qaRender`): after an answer it shows only the verdict (MCQ), the options with the right one marked, `explainAr` (or `modelEn`; written questions show `modelEn` + `explainAr`) and one main button `[data-testid=qa-go]`. Everything else is under `details.qa-more` («More details»): the frozen answer and attempt line, key points, coach and chat bridge, rationale, example, report button and the weakness form. Its open state is kept in `s.moreOpen` across repaints. The "Show model answer" step (`qa-model`) is gone.
- **One button saves and moves on:** `qa-go` is the weakness form's submit button through `form="qa-weak-<inst>"`, so it saves with the choice as it stands. With `ctx.onNext` (bank, training) it calls `onSaved` then `onNext` straight away; without it (reviews, reassessment) the card shows "Saved" as before. Default choice unchanged, plus: a wrong answer whose topic already has an open weakness with the same title links to it instead of creating a duplicate. `s.saving` stops a second submit while the first is saving.
- **Bank:** `views-practice.js` `bankList()` (the filtered, sorted list) and `bankPractice(id)`: the next question in the list opens after saving; after the last one, the list.
- **Keyboard:** `UI.qaKey` (called from the keydown listener in `app.js`): Enter submits a picked MCQ option, Enter on an answered card presses its main button, Ctrl+Enter submits a written answer. Text fields, buttons, links and selects keep their own Enter; nothing happens while a modal is open.
- **Black theme:** `[data-theme="black"]` in `app.css` (pure black page, `#0b0b0c` cards, soft white text, muted status colours). Theme button cycles light → dark → black (`THEMES` in `app.js`); settings offer auto/light/dark/black; `meta[name=theme-color]` follows the theme. Dark text on ok/bad toasts and done steps in both dark themes.
- **Tests:** E2E updated for the new card, plus checks for the folded details, Enter in the bank, and the black theme. Local run 2026-12-18: unit 93 pass + 1 skipped, server 10/10, E2E 142/142.

## Earlier task: v8, the CTFL + ITI plan inside the app (2026-12-18)

- **Plan engine:** `js/core/plan.js` (pure, `tests/plan.test.js`). The start can be any day (v8.2; since v8.3 the app asks for it), and a plan week is the 7 days from the start, and its days are counted from it (v8.3.2). The diagnostic mock is on day 1. Study days 1–5 = 300 min: CTFL 180 (150 with the 4-hour fallback), programming 60 (Java on days 1–4, C/C++ on day 5), English (days 1, 3, 5) or IQ (days 2, 4) 60 (30 with the fallback). Day 6 = 60-min review; day 7 = rest. Phases: `ctfl` weeks 1–5, `exam` until the real CTFL exam, `bridge` = the week after the recorded exam (default week 8), `iti` until the ITI date (default 2027-05-01), then `itiMonth`. ITI phase: DS&A 60, C + problem solving 60 (+ SQL on Sunday and Tuesday — the plan says "two days a week"; the days are a choice), interview 60, programming 60, English/IQ 60.
- **Page:** `js/ui/views-myplan.js`, route `#/plan` and `#/plan/day/YYYY-MM-DD`; Today embeds `BI.planUI.todayPanel(today, {compact:true})`. State in IndexedDB `kv`: `plan:settings`, `plan:ch`, `plan:milestones`, `plan:day:<date>` (in backups, never in the repository). Shared action `plan-bank` sets `ui:bankFilter` (subject, optional CTFL `chapter`); the bank got a chapter filter.
- **CTFL gate = the plan's booking rule** (`ctfl.js` `BOOK`, `gateReason`, `gate`): two different official sample sets, first attempts, independent, within time, score ≥ 30/40; app mocks → `gateWhyMock`. `gates.js` has one CTFL check `ctflOfficialSets`; `missesCorrected` stays as advice on result pages. Defaults in `store.js`: 300 min/day, 1560/week, rest day Friday (it follows the start day, see v8.3.2).
- **Content v8:** `tools/seed_v8.py` + `tools/v8/{dsa,ps,more}.py`; subjects `dsa` and `ps` added in `build_content.py`; exam mode `dsa`; `iti` mode includes `dsa` and `ps`. New answer tests: `tests/test_ps_answers.py` (gcc + javac, runs every input, checks the shown code is the tested code) and `tests/test_dsa_answers.py` (recomputes traces and IQ answers). Both are in CI.
- **Docs:** ASSESSMENT.md (CTFL row), ROADMAP.md, state/GATE_TRACKER.csv, READMEs, reports/CHANGES.md.

## Earlier task: v7, no third-party files, C/C++ and the phone (2026-12-18)

1. **No third-party files.** The repository holds none. `sources/` is ignored except its README, public builds write a stub `data/sources_text.js` and an empty `sources` list, the local server lists the learner's own files at `/api/sources`, and CI refuses any tracked PDF or extracted text.
2. **C/C++ for the ITI admission exam.** Until v7 the app taught Java only. `tools/seed_v7.py` + `tools/v7/` add the `cpp` subject: 13 lessons on the C and C++ OOP topics that ITI asks applicants to review, 99 MCQs (89 code questions in `tools/v7/cpp_code.py`), 12 interview questions, 29 flashcards (FC-072…FC-100), all on content days 36–55 with no extra hours. `tests/test_cpp_answers.py` compiles and runs every snippet and lesson example with gcc/g++ and the UB/address sanitizers; "Compilation error" answers are matched against the compiler message. Exam mode `cpp` (admission practice, MCQ, 20 per full set); `cpp` added to the ITI interview practice; Java-week block pages show the day's C/C++ lesson.
3. **The phone.** `.github/workflows/pages.yml` publishes only the app folder and runs only by `workflow_dispatch`, with Settings → Pages → Source set to GitHub Actions. First published on 2026-12-18; the site is <https://mohamedatef27120.github.io/sw-trainer/> (the very first load right after the deploy showed "Startup failed" while files were still propagating; a reload a minute later worked). The workflow stays manual: re-run it after every content change. Steps in `sw-trainer/docs/HOSTING_AND_PHONE.md` (rewritten 2026-12-19 for the published app: install on Android/iPhone, the v8.2 navigation, the microphone, data per device and backups, updates, republishing).

- **Seed version:** `seed-2026-12-18-v7`.
- **Bank:** 610 seed questions (+ 15 from the log = 625 in the app), 32 lessons, 100 flashcards.

## Earlier task: v6, the priorities from the rating (2026-12-18)

The app was measured (70/100), and every priority on that list was done. Full list in `reports/CHANGES.md`.

1. **Option-length cue:** 186 MCQs rewritten in place in the seed sources. Longest option right 25% on 305 MCQs (was 62% on 289), shortest 17%, mean length ratio 0.98. `seed_bank.check_mcq_cues()` refuses to write a bank over the limits (aptitude exempt); `tests/mcq_quality.test.js`.
2. **CTFL K-levels:** 16 new items in `tools/v6/ctfl_more.py` (loaded by `tools/seed_v6.py`, version `seed-6`) and LO/K tags for 23 older items. Pool 176 (32/29/18/48/41/8). `js/core/ctfl.js` picks full mocks by chapter × K-level cell (K1 8, K2 24, K3 8 per ISTQB Exam Structure and Rules tables v1.18); `isOfficialMix()` checks both splits; result page shows `kBreakdown()`.
3. **Report a problem:** `UI.reportButton(qid)`, kv `qissue:*`, `#/issues` with Markdown export (no learner answers).
4. **Gates:** `js/core/gates.js` (`DEFS`, `evaluate`, `missesCorrected`); `#/gates`; official sample records carry `missesReviewed`; new exam mode `foundations`.
5. **Flashcards:** every card has `day`; `rules.cardQueue()` unlocks by current day and caps new cards (`newCardsPerDay`, default 10). Learner cards are never held back.
6. **Weekly review:** `js/core/weekly.js` + `#/weekly`, six parts, Markdown export.
7. **Speaking recording:** `js/data/audio.js`, separate IndexedDB database `swt-audio`, last 3 clips per drill, not in backups; CSP `media-src 'self' blob:`.
8. **Translation:** remaining English UI text moved to `i18n.js` (763 keys); `tests/i18n.test.js` fails on duplicate keys. Real bug fixed: the coach hint named `START_ACADEMY.bat`.
9. **Accessibility:** `BI.dom.linkLabels()` + a MutationObserver link every `<label>` to its field on each render; filter selects carry `aria-label`; long names wrap in lists. E2E checks 28 routes × 2 widths + 3 dialogs.
10. **Install and offline:** `manifest.webmanifest`, `icons/`, `sw.js` (network first; never `/api/` or `/sources/`; registered only on https or localhost). Hosting: `sw-trainer/docs/HOSTING_AND_PHONE.md`.
11. **CI:** `.github/workflows/tests.yml` (privacy guard, rebuild comparison, node, Python server/SQL/Java, E2E in Chrome).

- **Seed version:** `seed-2026-12-18-v6`.
- **Tests (a clean copy, and GitHub Actions):** unit 80 = 79 pass + 1 skipped, Python 18/18 (server 9, SQL 8, Java 1), E2E 118/118 (twice locally, once in CI). Details in `reports/TEST_RESULTS.md`.

## Earlier task: v5, the seven gaps (2026-12-18)

After the audit the app was measured at 68/100, with seven gaps, and all seven were fixed. Content is in `sw-trainer/tools/seed_v5.py` and `sw-trainer/tools/v5/` (version `seed-5`); the full list is in `reports/CHANGES.md`.

1. **CTFL mocks and official samples:** 137 new MCQs over 64 CTFL v4.0.1 learning objectives (K1 27, K2 85, K3 25). The pool of CTFL questions with options is 160, spread 32/24/16/44/36/8, so four full mocks in the official 8/6/4/11/9/2 mix never repeat. `seed_v5.check_ctfl()` recomputes every K3 answer at build time. `js/core/ctfl.js` picks mocks, validates self-reported official sample results (sets A–D) and decides the 90% gate from `ASSESSMENT.md`: two results on different days, each a fresh full mock or the first attempt of a set, timed (75 min at most), independent.
2. **ITI stage 1 practice:** 40 IQ questions (answers computed in `tools/v5/aptitude.py`) and 40 English questions, as two exam modes. Labelled as general practice because ITI does not publish that exam's format; kept out of daily picks and mixed interviews.
3. **Content gaps:** 30 questions so every curriculum day has one (32 days had none), 10 lessons so every week has one (11 weeks had none), 28 CT-GenAI questions; 31 of the 32 GenAI questions carry a learning objective. Java outputs are verified by `tests/test_java_answers.py`.
4. **End-of-day grading:** `#/grade` builds one Claude-chat prompt for up to 12 ungraded written answers and attaches the pasted feedback to each attempt; originals never change (`rules.ungradedWritten`, `rules.BATCH_LIMIT`).
5. **Weekly backup reminder** on Today and the Dashboard (`rules.backupDue`, `UI.backupReminder`, kv `lastBackup`).
6. **Today screen** (`#/today`, the default route): next step, due reviews and cards, one practice item.
7. **English:** 8 writing tasks with English-specific grading notes (`rubricNote` reaches the grading prompt) and 10 timed speaking drills (`#/speaking`, self-checklist saved as kv `speak:*`, nothing recorded). The readiness page keeps English unmeasured and shows these counts as information only.

Other: subject-balanced picking for mixed modes (`rules.balancedPick`), `i18n.t()` now replaces repeated placeholders, `tests/test_server.py` closes its sockets.

- **Seed version:** `seed-2026-12-17-v5` (an identifier; the work finished on 2026-12-18).
- **Tests (a clean copy):** unit 58 = 57 pass + 1 skipped, server 8/8, SQL 8/8, Java 1/1 (4 snippets), E2E 97/97 twice. Details in `reports/TEST_RESULTS.md`.
- **Fixed during v5:** `i18n.t()` replaced only the first copy of a placeholder; the dashboard showed IQ practice as interview readiness. Both have tests now.

## Earlier task: full audit, market review and v4 (2026-12-17)

A full audit: scientific accuracy, the Egyptian job market, a gap analysis, learning and engineering improvements, honest tests and reports. All deliverables are in `reports/` (index: `reports/README.md`).

- **Content fixes:** API-401 and FC-018 (idempotent methods per RFC 9110; PATCH per RFC 5789), AU-5901 (no absolute claim about Thread.sleep), FC-014 and CT-1202 (risk level per CTFL v4.0.1 5.2.1; likelihood × impact is a convention), FC-040 (sanity/smoke glossary claim sourced and hedged), Q015 (model answer from CTFL v4.0.1 1.4.1 because the log had none; topic completed; source says so).
- **v4 (`tools/seed_v4.py`, version `seed-4`):** 8 questions, 6 flashcards (FC-066…071), 3 practice sites (ShopLab local, Jira Free, GitHub docs), 6 supplementary tasks EXT-39…44 that sit inside existing blocks, and one practice rule (simulated steps are labelled, never passed).
- **App:** Job Readiness page (`js/core/readiness.js` + view); corrected flashcard text reaches existing learners without touching study history; review dates no longer collapse (from a Thursday with Fri/Sat off, +1 and +3 both became Sunday and one review was lost); supplementary badge; ShopLab task links follow Settings.
- **Server:** Host-header allowlist against DNS rebinding (GET and POST), Windows path variants refused, HEAD returns no body on `/api/` and `/sources/`.
- **Seed version then:** `seed-2026-12-17-v4`.
- **Tests then:** unit 40 = 39 pass + 1 skipped, server 8/8, SQL 8/8, E2E 71/71.

## Earlier task: corrections to common wrong answers (v3, 2026-12-16)

- **Content added in `sw-trainer/tools/seed_v3.py`** (version `seed-3`; ids encode the curriculum day):
  - 15 questions: 4 CTFL and 11 SQL. The SQL ones sit on days 21–25 with a SQL Server focus.
  - 14 flashcards: FC-052…065. Flashcard ids are positional, so only ever append.
  - Every question teaches the corrected answer.
- **Honest data:**
  - Every SQL result quoted in v3 was executed in SQLite.
  - New `tests/test_sql_answers.py` re-runs all 13 stored SQL answers, and the v3 numbers. All the old v2 answers still match.
  - SQL Server-only behaviour (TRUNCATE rollback, UNIQUE + NULL, NOLOCK) is labelled "documented, not executed" with Microsoft Learn as the source, and the learner is asked to confirm it in D024-B03.
- **Seed version:** bumped to `seed-2026-12-16-v3`, so existing users get a "Content updated" activity line. New flashcards are added on the next load; questions come from content.js.
- **Tests on a clean repo copy (2026-12-16):**

  | Suite | Result |
  |---|---|
  | Unit | 24 pass + 1 skipped (needs a real log) |
  | Server | 5/5 |
  | SQL answers (`tests/test_sql_answers.py`) | 8/8 |
  | E2E | 55/55 |

  The rebuild had no warnings. The privacy scan found no learner answers and no new third-party files.

## Previous task: reviewed questions + external practice (v2)

### Done and merged to `main`

- **Reviewed question set v2** (`sw-trainer/tools/seed_extra.py`):
  - 112 new questions with version `seed-2`, for a total of 192 in the app.
  - Each question has original wording, an English model answer, an Egyptian-Arabic explanation, key points, and options plus an answer for MCQs.
  - IDs encode the curriculum day: `AU-5903` is day 59.
  - SQL expected results were executed against `lab/sql_practice.sql`.
- **26 new flashcards** (`FC-026…051`) that correct common myths. Ids are append-only.
- **Two new lessons:**
  - `L-ITI-ADMISSION`: Jul-2026 brochure facts, the 4 selection stages, CTFL + CT-GenAI, and the topics to review before the interview, including the C/C++ note.
  - `L-EXPAND-TESTING`.
- **External practice:** 38 tasks (`EXT-01…38`) across 8 sites, mapped to curriculum days.
  - **Sites:** Expand Testing (main), its ISTQB mock exams, The Internet, UI Testing Playground, Sauce Demo, Restful Booker, ParaBank, API Challenges.
  - **Safety rules are built in:** no load, performance or security testing on public sites; test accounts only; the page text is the oracle.
  - **UI:**
    - Labs → **External practice** tab, with filters, per-task status (Done or Blocked needs a note), and status saved in IndexedDB `kv` as `ext:<id>`, so backup and restore include it.
    - The training *practical* step shows the week's optional tasks.
- **Library doc:** `sw-trainer/docs/PRACTICE_SITES.md`.
- **Seed version:** bumped to `seed-2026-12-16-v2`, and existing users get a "Content updated" activity line.
- **Validation:** `tools/seed_bank.py` checks question ids, MCQ answers, key points, lesson and practice references, and site URLs.
- **Tests:**

  | Suite | Clean repo copy |
  |---|---|
  | Unit | 23 pass + 1 skipped (needs a real log) |
  | Server | 5/5 |
  | E2E | 55/55 |

- **Privacy scan:** no learner answers and no forbidden files tracked.

### Open items

1. **New material** is reviewed the same way as before: corrections go into a new `tools/seed_vN.py`, appended like `seed_v3.py`…`seed_v8.py`, in general wording that names no post, file or course; practice sites go into `PRACTICE` in `tools/seed_extra.py` (`_SITES`/`_TASKS`, `day` aligned with the curriculum); then run `seed_bank.py`, which validates everything.
2. **Audit follow-ups (2026-12-17):** see `reports/LIMITATIONS.md` for the prioritised list.
3. **A private file after a content change:** when a release rewords a question, lesson or document that the private file also covers, its owner sees the new public text there (see `base` above).
4. **Optional ideas, not requested yet:**
   - A CSV export of external-practice status.
   - An analytics tile for external practice.
5. **CT-GenAI v1.1 (checked 2026-12-19):** the official v1.1 release notes (2026-04-27) renumber, add or remove no learning objective, so `LO_MAP` and the item `lo` fields stay. v1.1 rewords GenAI-2.2.4 and changes GenAI-3.1.2 from "Analyze" to "Identify" (no item uses either); the content changes in 2.3.1, 3.2.2 and 4.1.3 are listed in the `tools/v5/genai.py` docstring. The v1.1 syllabus PDF itself could not be read from the session (binary download), so item wording still comes from the v1.0 text; the item source line says so.
6. **v5 follow-ups:** see `reports/LIMITATIONS.md` items 6 and 10–15 (authored CTFL items are not ISTQB questions, self-reported official results, admission practice is not ITI's format, English is practice and not measurement).
7. **v6 follow-ups:** see `reports/LIMITATIONS.md` items 5, 11–13, 17 and 18–21 (phone needs an https host, recordings stay on the device, gate rules for the seven non-CTFL gates are a reading of `ASSESSMENT.md`, Chrome/Linux only, offline needs one online visit and the same port, CI minutes if the repo turns private).

## How to rebuild and verify

```bash
cd sw-trainer
python3 -I tools/seed_bank.py && python3 -I tools/build_content.py ..
node --test tests/*.test.js
python3 -W error::ResourceWarning -m unittest tests/test_server.py tests/test_sql_answers.py tests/test_java_answers.py tests/test_cpp_answers.py tests/test_ps_answers.py tests/test_dsa_answers.py   # Java needs a JDK, C/C++ needs gcc/g++; each skips without them
python3 server.py &            # then:
python3 tests/e2e_test.py --chrome /usr/bin/google-chrome
```

The same steps run on GitHub Actions on every push (`.github/workflows/tests.yml`); `python3 tests/e2e_test.py --chrome ""` uses Playwright's own Chromium when Chrome is not installed.

Before any push, run a privacy scan:
- **Forbidden files:** none of these may be tracked: interview logs, `QUESTION_LOG.csv`, `REVIEW_QUEUE.csv`, `state/HANDOFF.md`, `sources/Pasted text*.txt`, backups, `.env`, any `*.pdf`, a `sources_text.js` holding extracted text, a filled `js/data/own_sources.js`, and any `*sources*.json` except the test fixture.
- **Learner text:** none of the learner's answer text may appear in tracked files.

## Common wrong claims the bank corrects

- "POST has no size limit" (oversized bodies get 413); "PUT is idempotent, so it is cacheable" (responses to PUT are not, RFC 9110).
- Selenium: RC was removed; "Firefox by default" is wrong (every browser needs its driver, and Selenium Manager finds drivers since 4.6); uploads need `sendKeys` on `input[type=file]`, not AutoIT; `getAttribute` is deprecated in recent Java releases in favour of `getDomProperty` and `getDomAttribute`.
- TDD is red-green-refactor; error guessing is not exploratory testing; the ISTQB glossary treats sanity as a synonym of smoke; CTFL v4.0 says "tests wear out", not "pesticide paradox"; QA is process-oriented and preventive, testing is product-oriented quality control.

**ITI brochure (Jul 2026):** selection = IQ & English exam → technical exam → technical interview → interpersonal interview; certifications = CTFL and CT-GenAI; the topics to review before the interview include C and OOP using C++ (the C/C++ track). Java stays the curriculum and automation language.

## Fixed project rules

- **Privacy:** no learner answers, logs or backups in the repo; no `.env` or API keys (the key is server-side only). No study sources and nothing about one learner (`tests/public_content.test.js`).
- **ShopLab:** don't modify ShopLab or reveal its seeded defects.
- **Honest data:** no fabricated execution results and no fake mastery or analytics.
- **Public practice sites:** functional testing only.
- **Languages:** Java for the curriculum and automation; C/C++ only in the ITI admission track (since v7); Python only as the ShopLab runtime and build tooling.
- **Replies to the user:** Egyptian Arabic, with English technical terms.
