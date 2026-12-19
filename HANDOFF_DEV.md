# SW Trainer — development handoff

> This file holds no learner answers or personal training data. Personal files stay out of this repo; see `.gitignore`.

**Last updated:** 2026-12-19
**Source of truth:** `main`. The branch `wip/questions-v2` was merged and points at the same commit.
**Commit identity:** commit as the repo owner, `Mohamedatef27120 <187138426+Mohamedatef27120@users.noreply.github.com>` (GitHub's private noreply address). Do not commit as Claude and do not add `Co-Authored-By` trailers. The owner removed Claude from the contributors list on 2026-12-16 by rewriting the author of every commit; commit hashes changed then, and content and dates did not.

## Last completed task: v8.2, any start day, navigation, overnight polish (2026-12-19)

Pushed 2026-12-19 to `main` (`8de6dca`) and `wip/questions-v2` (same commit) after the owner linked GitHub; the `tests` workflow passed on both ([main run 50459117973](https://github.com/Mohamedatef27120/sw-trainer/actions/runs/50459117973): unit 103 = 102 pass + 1 skipped, Python 30/30, E2E 152/152). **Published** the same morning after the owner approved it by name: [Pages run 50460476681](https://github.com/Mohamedatef27120/sw-trainer/actions/runs/50460476681) deployed `e053b8a` (app files identical to `8de6dca`). Checked on the live site: `sw.js` says `swt-cache-v8-2`; in a phone-sized browser the countdowns, the bottom tab bar, «بداية الخطة (أي يوم)» and Back/Forward work (plan → Back → today; today → flashcards → Back → Forward → flashcards).

**The plan doc is now a page:** the Claude Doc could not show Arabic right-to-left (mixed Arabic/English lines came out of order), so the plan was rebuilt the same morning as an Arabic RTL page with the `db` capability: https://claude.ai/artifact/Fh9RUrruW1kcNdkqHkULn9 (slug `76fae1e0-3d0e-4a59-8a6b-b569b2830b4e`). The owner's ticks and choices are documents in its database, collection `plan`: `src-<id>` {status}, `ch-<n>` {status, quizA, quizB}, `step-<n>-<key>` {done}, `ms-<key>` {done}, `ex-<id>` {date, score, counted}, `settings` {start, iti, exam}. Its script mirrors `js/core/plan.js` (week = 7 days from the start, phases, blocks, countdowns): change both together. The old doc carries a line pointing to the page and is no longer updated.

- **Any start day** (`plan.js`): `settings()` keeps the chosen start (no snap to Saturday); a plan week = the 7 days from the start, so each week still has 5 study days, the Thursday review and the Friday rest (unit test over all 7 weekdays); `weekRange().studyTo` = the last study day of that week; `firstStudyDay()` = where the diagnostic mock goes. UI strings name the real weekday (`planBefore`, `plan_ms_diag` take `{day}`).
- **Navigation** (`js/core/nav.js`, pure, `tests/nav.test.js`; wired in `app.js`): the first version (browser `history.back()` + a menu-order pager at the bottom) confused the owner — a fresh tab had nothing to go back to and Forward did nothing — so it was replaced the same night:
  - Top bar Back/Forward follow the pages opened in this tab (sessionStorage `bi.nav.v1`, max 60). Back with no earlier page goes one level up and replaces the page (`bank/CT-905` → `bank` → `today`); a button with nowhere to go is `disabled`. The phone's own back button or a link to the previous page counts as a move, not a new page.
  - `UI.seqNav(ids, id, href, label)` = previous/next + "i of n" under the title of ordered pages: question (bank filter order, else the whole bank), lesson (curriculum blocks; authored lessons in their order), speaking drill, lab.
  - Phone tab bar (≤ 900 px): My plan, Today, Questions, Cards, More (opens the menu); `aria-current` from the same `[data-nav]` loop. Crumb links point the right way in Arabic (`UI.backArrow()`).
- **Speaking:** leaving a drill while it records (to the list or another drill) stops the microphone and keeps the clip (it used to keep recording). E2E: leaving mid-recording, and a refused microphone.
- **Countdowns:** `plan.countdowns()` → days to the start, to the CTFL exam window (week 6) and to the ITI date; a recorded exam replaces the CTFL line. Shown under «خطتي»'s title and in Today's plan panel.
- **Page audit** (Playwright, not in CI; script idea: 33 routes × ar/en × 3 themes × 360/1280 px, empty and with the sample log): fixed light-theme `--text-3` (#6b7686 → #5f6a7a, WCAG AA on every light background), curriculum filter widening the phone page (`.page-head > *` may shrink; `select { max-width: 100% }`), lesson key-term chips joined into one word for screen readers.
- **References:** CT-GenAI LO numbers checked against the official v1.1 release notes (open item 5 below). CTFL exam numbers checked against ISTQB Exam Structure Tables v1.21 (2026-11-09): same as v1.18; `ctfl.js` source, the plan's source link and lesson references updated; content rebuilt.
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

- **Plan engine:** `js/core/plan.js` (pure, `tests/plan.test.js`). Default start 2026-12-19 (a Saturday); the start can be any day (v8.2), and a plan week is the 7 days from the start, so it always holds 5 study days, the Thursday review and the Friday rest. The diagnostic mock is on the first study day on or after the start (`firstStudyDay`). Study days Sat–Wed = 300 min: CTFL 180 (150 with the 4-hour fallback), programming 60 (Java Sat–Tue, C/C++ Wed), English (Sat/Mon/Wed) or IQ (Sun/Tue) 60 (30 with the fallback). Thursday = 60-min review; Friday = rest. Phases: `ctfl` weeks 1–5, `exam` until the real CTFL exam, `bridge` = the week after the recorded exam (default week 8), `iti` until the ITI date (default 2027-05-01), then `itiMonth`. ITI phase: DS&A 60, C + problem solving 60 (+ SQL on Sunday and Tuesday — the plan says "two days a week"; the days are a choice), interview 60, programming 60, English/IQ 60.
- **Page:** `js/ui/views-myplan.js`, route `#/plan` and `#/plan/day/YYYY-MM-DD`; Today embeds `BI.planUI.todayPanel(today, {compact:true})`. State in IndexedDB `kv`: `plan:settings`, `plan:ch`, `plan:milestones`, `plan:day:<date>` (in backups, never in the repository). Shared action `plan-bank` sets `ui:bankFilter` (subject, optional CTFL `chapter`); the bank got a chapter filter.
- **CTFL gate = the plan's booking rule** (`ctfl.js` `BOOK`, `gateReason`, `gate`): two different official sample sets, first attempts, independent, within time, score ≥ 30/40; app mocks → `gateWhyMock`. `gates.js` has one CTFL check `ctflOfficialSets`; `missesCorrected` stays as advice on result pages. Defaults in `store.js`: 300 min/day, 1560/week, rest day Friday.
- **Content v8:** `tools/seed_v8.py` + `tools/v8/{dsa,ps,more}.py`; subjects `dsa` and `ps` added in `build_content.py`; exam mode `dsa`; `iti` mode includes `dsa` and `ps`. New answer tests: `tests/test_ps_answers.py` (gcc + javac, runs every input, checks the shown code is the tested code) and `tests/test_dsa_answers.py` (recomputes traces and IQ answers). Both are in CI.
- **Docs:** ASSESSMENT.md (CTFL row), ROADMAP.md, state/GATE_TRACKER.csv, READMEs, docs/SOURCE_REVIEW.md §8, reports/SOURCES_REGISTER.md §5, reports/CHANGES.md.

## Earlier task: v7, the learner's three answers (2026-12-18)

The learner answered the three open decisions and asked for everything to be finished while they were busy.

1. **Third-party PDFs: remove them from the public repo.** Done in the current tree (`b1f85e9`): the five PDFs are untracked (`sources/` is ignored except its README), public builds write a stub `data/sources_text.js` and an empty `sources` list, the local server lists the learner's own PDFs at `/api/sources`, and CI refuses any tracked PDF or extracted text. The **history** was then rewritten with the owner's explicit approval (filter-branch: PDFs dropped, every `sources_text.js` replaced by the stub, and the 5-word answer fragment removed from old `tests/e2e_test.py` versions) and force-pushed to `main` and `wip/questions-v2`; 30 commits kept, all authored by the owner, tip tree unchanged, so every commit ID changed. A full bundle of the old history is kept outside the repo, never published.

**New repository (2026-12-18).** After the force push, GitHub still served the old commits by SHA (an old PDF was still retrievable at its old commit), and GitHub Support only removes sensitive data. So the clean history was pushed to a brand-new repository; old SHAs return "No commit found" there and CI passed. This session's proxy only allows creating private repositories and refuses repository-settings writes, so the new repository was created private as `Mohamedatef27120/sw-trainer-new`. The owner then deleted the old repository, renamed `sw-trainer-new` to `sw-trainer` and made it public (same day); on that name old SHAs return "No commit found" and old commit pages return 404. Clone `https://github.com/Mohamedatef27120/sw-trainer`, and never push from a clone made before 2026-12-18 (it would bring the old history back).
2. **C/C++: prepare.** The Java-only rule was set by the learner and changed by the learner on 2026-12-18. `tools/seed_v7.py` + `tools/v7/` add the `cpp` subject: 13 lessons following ITI's pre-interview MaharaTech courses (C CH01–CH11, C++ OOP CH01–CH08; outlines checked 2026-12-18), 99 MCQs (89 code questions in `tools/v7/cpp_code.py`), 12 interview questions, 29 flashcards (FC-072…FC-100), all on content days 36–55 with no extra hours. `tests/test_cpp_answers.py` compiles and runs every snippet and lesson example with gcc/g++ and the UB/address sanitizers; "Compilation error" answers are matched against the compiler message. Exam mode `cpp` (admission practice, MCQ, 20 per full set); `cpp` added to the ITI interview practice; Java-week block pages show the day's C/C++ lesson.
3. **Phone: what to do?** Advice given (stay local unless you will study on the phone; then publish only the app). `.github/workflows/pages.yml` publishes only the app folder and runs only by `workflow_dispatch` after the owner sets Pages → Source: GitHub Actions. The owner enabled Pages on 2026-12-18 and the first publish run succeeded; the site is <https://mohamedatef27120.github.io/sw-trainer/> (the very first load right after the deploy showed "Startup failed" while files were still propagating; a reload a minute later worked). The workflow stays manual: re-run it after every content change. Steps in `sw-trainer/docs/HOSTING_AND_PHONE.md` (rewritten 2026-12-19 for the published app: install on Android/iPhone, the v8.2 navigation, the microphone, data per device and backups, updates, republishing).

- **Seed version:** `seed-2026-12-18-v7`.
- **Bank:** 610 seed questions (+ 15 from the log = 625 in the app), 32 lessons, 100 flashcards.

## Earlier task: v6, the priorities from the rating (2026-12-18)

The learner asked for an honest score (70/100 after measuring) and then for every priority on the list, working unattended overnight. Each item is its own commit on `wip/questions-v2`; `main` was fast-forwarded to the same commit. Full list in `reports/CHANGES.md`.

1. **Option-length cue:** 186 MCQs rewritten in place in the seed sources. Longest option right 25% on 305 MCQs (was 62% on 289), shortest 17%, mean length ratio 0.98. `seed_bank.check_mcq_cues()` refuses to write a bank over the limits (aptitude exempt); `tests/mcq_quality.test.js`.
2. **CTFL K-levels:** 16 new items in `tools/v6/ctfl_more.py` (loaded by `tools/seed_v6.py`, version `seed-6`) and LO/K tags for 23 older items. Pool 176 (32/29/18/48/41/8). `js/core/ctfl.js` picks full mocks by chapter × K-level cell (K1 8, K2 24, K3 8 per ISTQB Exam Structure and Rules tables v1.18); `isOfficialMix()` checks both splits; result page shows `kBreakdown()`.
3. **Report a problem:** `UI.reportButton(qid)`, kv `qissue:*`, `#/issues` with Markdown export (no learner answers).
4. **Gates:** `js/core/gates.js` (`DEFS`, `evaluate`, `missesCorrected`); `#/gates`; official sample records carry `missesReviewed`; new exam mode `foundations`.
5. **Flashcards:** every card has `day`; `rules.cardQueue()` unlocks by current day and caps new cards (`newCardsPerDay`, default 10). Learner cards are never held back.
6. **Weekly review:** `js/core/weekly.js` + `#/weekly`, six parts, Markdown export.
7. **Speaking recording:** `js/data/audio.js`, separate IndexedDB database `swt-audio`, last 3 clips per drill, not in backups; CSP `media-src 'self' blob:`.
8. **Translation:** remaining English UI text moved to `i18n.js` (763 keys); `tests/i18n.test.js` fails on duplicate keys. Real bug fixed: the coach hint named `START_ACADEMY.bat`.
9. **Accessibility:** `BI.dom.linkLabels()` + a MutationObserver link every `<label>` to its field on each render; filter selects carry `aria-label`; long names wrap in lists. E2E checks 28 routes × 2 widths + 3 dialogs.
10. **Install and offline:** `manifest.webmanifest`, `icons/`, `sw.js` (network first; never `/api/` or `/sources/`; registered only on https or localhost). Hosting is the learner's decision: `sw-trainer/docs/HOSTING_AND_PHONE.md`. Nothing was deployed.
11. **CI:** `.github/workflows/tests.yml` (privacy guard, rebuild comparison, node, Python server/SQL/Java, E2E in Chrome). Green on `670e9ed` and on `6764274`.

- **Seed version:** `seed-2026-12-18-v6`.
- **Tests (isolated clone of `6764274`, and GitHub Actions on the same commit):** unit 80 = 79 pass + 1 skipped, Python 18/18 (server 9, SQL 8, Java 1), E2E 118/118 (twice locally, once in CI). Details in `reports/TEST_RESULTS.md`.
- **Not decided by me (the learner's call):** making the repo private, C/C++ preparation, hosting for the phone.

## Earlier task: v5, the seven gaps (2026-12-18)

After the audit the learner asked for an honest score; it came out at 68/100 with seven gaps, and the learner asked to fix all seven in order. Content is in `sw-trainer/tools/seed_v5.py` and `sw-trainer/tools/v5/` (version `seed-5`); the full list is in `reports/CHANGES.md`.

1. **CTFL mocks and official samples:** 137 new MCQs over 64 CTFL v4.0.1 learning objectives (K1 27, K2 85, K3 25). The pool of CTFL questions with options is 160, spread 32/24/16/44/36/8, so four full mocks in the official 8/6/4/11/9/2 mix never repeat. `seed_v5.check_ctfl()` recomputes every K3 answer at build time. `js/core/ctfl.js` picks mocks, validates self-reported official sample results (sets A–D) and decides the 90% gate from `ASSESSMENT.md`: two results on different days, each a fresh full mock or the first attempt of a set, timed (75 min at most), independent.
2. **ITI stage 1 practice:** 40 IQ questions (answers computed in `tools/v5/aptitude.py`) and 40 English questions, as two exam modes. Labelled as general practice because ITI does not publish that exam's format; kept out of daily picks and mixed interviews.
3. **Content gaps:** 30 questions so every curriculum day has one (32 days had none), 10 lessons so every week has one (11 weeks had none), 28 CT-GenAI questions; 31 of the 32 GenAI questions carry a learning objective. Java outputs are verified by `tests/test_java_answers.py`.
4. **End-of-day grading:** `#/grade` builds one Claude-chat prompt for up to 12 ungraded written answers and attaches the pasted feedback to each attempt; originals never change (`rules.ungradedWritten`, `rules.BATCH_LIMIT`).
5. **Weekly backup reminder** on Today and the Dashboard (`rules.backupDue`, `UI.backupReminder`, kv `lastBackup`).
6. **Today screen** (`#/today`, the default route): next step, due reviews and cards, one practice item.
7. **English:** 8 writing tasks with English-specific grading notes (`rubricNote` reaches the grading prompt) and 10 timed speaking drills (`#/speaking`, self-checklist saved as kv `speak:*`, nothing recorded). The readiness page keeps English unmeasured and shows these counts as information only.

Other: subject-balanced picking for mixed modes (`rules.balancedPick`), `i18n.t()` now replaces repeated placeholders, `tests/test_server.py` closes its sockets.

- **Seed version:** `seed-2026-12-17-v5` (an identifier; the work finished on 2026-12-18).
- **Tests (isolated clone of `d72272c`):** unit 58 = 57 pass + 1 skipped, server 8/8, SQL 8/8, Java 1/1 (4 snippets), E2E 97/97 twice. Details in `reports/TEST_RESULTS.md`.
- **Fixed during v5:** `i18n.t()` replaced only the first copy of a placeholder; the dashboard showed IQ practice as interview readiness. Both have tests now.

## Earlier task: full audit, market review and v4 (2026-12-17)

The learner asked for a full audit: scientific accuracy, the Egyptian job market, a gap analysis, a sources register, learning and engineering improvements, honest tests and reports. All deliverables are in `reports/` (index: `reports/README.md`).

- **Content fixes:** API-401 and FC-018 (idempotent methods per RFC 9110; PATCH per RFC 5789), AU-5901 (no absolute claim about Thread.sleep), FC-014 and CT-1202 (risk level per CTFL v4.0.1 5.2.1; likelihood × impact is a convention), FC-040 (sanity/smoke glossary claim sourced and hedged), Q015 (model answer from CTFL v4.0.1 1.4.1 because the log had none; topic completed; source says so).
- **v4 (`tools/seed_v4.py`, version `seed-4`):** 8 questions, 6 flashcards (FC-066…071), 3 practice sites (ShopLab local, Jira Free, GitHub docs), 6 supplementary tasks EXT-39…44 that sit inside existing blocks, and one practice rule (simulated steps are labelled, never passed).
- **App:** Job Readiness page (`js/core/readiness.js` + view); corrected flashcard text reaches existing learners without touching study history; review dates no longer collapse (from a Thursday with Fri/Sat off, +1 and +3 both became Sunday and one review was lost); supplementary badge; ShopLab task links follow Settings.
- **Server:** Host-header allowlist against DNS rebinding (GET and POST), Windows path variants refused, HEAD returns no body on `/api/` and `/sources/`.
- **Seed version then:** `seed-2026-12-17-v4`.
- **Tests then:** unit 40 = 39 pass + 1 skipped, server 8/8, SQL 8/8, E2E 71/71.

## Earlier task: LinkedIn posts 1 and 2 (v3)

The learner pasted two of the LinkedIn posts that could not be read automatically.

- **Post 1, "Manual Testing Notes" part 1:** 15 of 32 pages arrived.
  - No practice sites. The only link is a WhatsApp group for a paid JS/TS Playwright course; it is not added (not a practice site, outside the Java-only scope, start date already passed).
- **Post 2, "100 SQL interview questions" PDF:** 68 pages, MySQL-centred.
  - No practice sites.
- **Content added in `sw-trainer/tools/seed_v3.py`** (version `seed-3`; ids encode the curriculum day):
  - 15 questions: 4 CTFL and 11 SQL. The SQL ones sit on days 21–25 with a SQL Server focus.
  - 14 flashcards: FC-052…065. Flashcard ids are positional, so only ever append.
  - Every question teaches the corrected answer. The full list of what is wrong in each post is in `docs/SOURCE_REVIEW.md`, sections 6–7.
- **Honest data:**
  - Every SQL result quoted in v3 was executed in SQLite.
  - New `tests/test_sql_answers.py` re-runs all 13 stored SQL answers, the v3 numbers, and the claims in the source review. All the old v2 answers still match.
  - SQL Server-only behaviour (TRUNCATE rollback, UNIQUE + NULL, NOLOCK) is labelled "documented, not executed" with Microsoft Learn as the source, and the learner is asked to confirm it in D024-B03.
- **Seed version:** bumped to `seed-2026-12-16-v3`, so existing users get a "Content updated" activity line. New flashcards are added on the next load; questions come from content.js.
- **Not committed:** the posts themselves (PDF and page images). They are third-party material and stay with the learner.
- **Tests on a clean repo copy (2026-12-16):**

  | Suite | Result |
  |---|---|
  | Unit | 24 pass + 1 skipped (needs the personal log) |
  | Server | 5/5 |
  | SQL answers (`tests/test_sql_answers.py`) | 8/8 |
  | E2E | 55/55 |

  The rebuild had no warnings. The privacy scan found no learner answers and no new third-party files.

## Previous task: PDF review + external practice (v2)

### Done and merged to `main`

- **Reviewed question set v2** (`sw-trainer/tools/seed_extra.py`):
  - 112 new questions with version `seed-2`, for a total of 192 in the app.
  - Each question has original wording, an English model answer, an Egyptian-Arabic explanation, key points, and options plus an answer for MCQs.
  - IDs encode the curriculum day: `AU-5903` is day 59.
  - SQL expected results were executed against `lab/sql_practice.sql`.
- **26 new flashcards** (`FC-026…051`) that correct the myths found in the PDFs. Ids are append-only.
- **Two new lessons:**
  - `L-ITI-ADMISSION`: Jul-2026 brochure facts, the 4 selection stages, CTFL + CT-GenAI, and the MaharaTech pre-interview courses, including the C/C++ note.
  - `L-EXPAND-TESTING`.
- **External practice:** 38 tasks (`EXT-01…38`) across 8 sites, mapped to curriculum days.
  - **Sites:** Expand Testing (main), its ISTQB mock exams, The Internet, UI Testing Playground, Sauce Demo, Restful Booker, ParaBank, API Challenges.
  - **Safety rules are built in:** no load, performance or security testing on public sites; test accounts only; the page text is the oracle.
  - **UI:**
    - Labs → **External practice** tab, with filters, per-task status (Done or Blocked needs a note), and status saved in IndexedDB `kv` as `ext:<id>`, so backup and restore include it.
    - The training *practical* step shows the week's optional tasks.
- **Library docs:**
  - `sw-trainer/docs/SOURCE_REVIEW.md`: what is wrong or outdated in each PDF, and the correction.
  - `sw-trainer/docs/PRACTICE_SITES.md`.
- **Seed version:** bumped to `seed-2026-12-16-v2`, and existing users get a "Content updated" activity line.
- **Validation:** `tools/seed_bank.py` checks question ids, MCQ answers, key points, lesson and practice references, and site URLs.
- **Tests:**

  | Suite | Clean repo copy | With the personal log, locally |
  |---|---|---|
  | Unit | 23 pass + 1 skipped (needs the personal log) | 24/24 |
  | Server | 5/5 | — |
  | E2E | 55/55 | 56/56 |

- **Privacy scan:** no learner answers and no forbidden files tracked.

### Open items

1. **LinkedIn posts:**
   - Posts 1 and 2 are done (see above).
   - **Still missing:** the LinkedIn *activity* post.
   - Part 2 of the manual-testing notes (pages 16–32) may come later.
   - If the learner pastes more, review it the same way:
     - Corrections go into a source-review section and a new `seed_v7.py`, appended the same way as `seed_v3.py`…`seed_v6.py`.
     - Practice sites go into `PRACTICE` in `tools/seed_extra.py` (`_SITES`/`_TASKS`, `day` aligned with the curriculum).
     - Then run `seed_bank.py`, which validates everything.
2. **Audit follow-ups (2026-12-17):** see `reports/LIMITATIONS.md` for the prioritised list (C/C++ decision, repo privacy, learner log import, real-device checks).
3. **Third-party material (2026-12-18, the owner's choice: remove).** The five PDFs in `sources/` and their extracted text were removed from the current tree; the history purge (filter-branch + force push; no forks, PRs or tags exist) is described under the v7 task above. `sources/` is ignored except its README; public builds write a stub `data/sources_text.js` and an empty `sources` list, and the local server lists the learner's own PDFs at `/api/sources`. CI fails if a PDF or extracted text is ever tracked again. Only `--personal` builds (never committed) extract PDF text.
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
python3 -m unittest tests/test_server.py tests/test_sql_answers.py tests/test_java_answers.py tests/test_cpp_answers.py   # Java needs a JDK, C/C++ needs gcc/g++; each skips without them
python3 server.py &            # then:
python3 tests/e2e_test.py --chrome /usr/bin/google-chrome
```

The same steps run on GitHub Actions on every push (`.github/workflows/tests.yml`); `python3 tests/e2e_test.py --chrome ""` uses Playwright's own Chromium when Chrome is not installed.

Before any push, run a privacy scan:
- **Forbidden files:** none of these may be tracked: interview logs, `QUESTION_LOG.csv`, `REVIEW_QUEUE.csv`, `state/HANDOFF.md`, `sources/Pasted text*.txt`, backups, `.env`, any `*.pdf`, and a `sources_text.js` holding extracted text.
- **Learner text:** none of the learner's answer text may appear in tracked files.

## Source review findings

Full text is in `sw-trainer/docs/SOURCE_REVIEW.md`. In short:

**API PDF:**
- "POST has no size limit" is wrong: oversized bodies get 413.
- "PUT is idempotent so it is cacheable" is wrong: responses to PUT are not cacheable (RFC 9110).
- OPTIONS is oversimplified.

**Selenium PDF (outdated):**
- Selenium RC has been removed.
- "Firefox by default" is wrong: every browser needs its driver, and Selenium Manager resolves drivers since 4.6.
- AutoIT for uploads is outdated: use `sendKeys` on `input[type=file]`.
- IE, Sikuli, Selendroid, Flash and Ant are obsolete.
- `getAttribute` is deprecated in recent Java releases in favour of `getDomProperty` and `getDomAttribute`.

**500-question PDF:**
- TDD is muddled; it should be red-green-refactor.
- Error guessing is mixed up with exploratory testing.
- Sanity, retesting and regression are mixed up (the ISTQB glossary treats sanity as a synonym of smoke).
- Principle 1 is misstated.
- Principle 7 is misstated.
- It uses "pesticide paradox"; v4.0 calls this "tests wear out".

**Arabic PDF:**
- QA is described as "an audit on all teams". QA is process-oriented and preventive; testing is product-oriented QC.

**ITI brochure (Jul 2026):**
- **Selection:** IQ & English exam → technical exam → technical interview → interpersonal interview.
- **Certifications:** CTFL and CT-GenAI.
- **Pre-interview courses:** they include C and C++. Since v7 (the learner's request) SW Trainer has a C/C++ track that follows them; Java stays the curriculum and automation language.

## Fixed project rules

- **Privacy:** no learner answers, logs or backups in the repo; no `.env` or API keys (the key is server-side only).
- **ShopLab:** don't modify ShopLab or reveal its seeded defects.
- **Honest data:** no fabricated execution results and no fake mastery or analytics.
- **Public practice sites:** functional testing only.
- **Languages:** Java for the curriculum and automation; C/C++ only in the ITI admission track (learner's request, 2026-12-18); Python only as the ShopLab runtime and build tooling.
- **Replies to the user:** Egyptian Arabic, with English technical terms.
