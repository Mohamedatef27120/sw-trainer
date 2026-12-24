# SW Trainer

Personal QA training platform built on the **Beyond ITI — QA Complete Program (Java, 3h)**: ISTQB CTFL v4, manual & API testing, SQL / SQL Server, Java OOP, automation, GenAI, interviews and ITI preparation — 600 planned hours in 200 sessions of 180 minutes over 40 weeks (`../STUDY_3H.md`).

Arabic (RTL) is the default interface; English (LTR) is one click away. Light, dark and black (true dark) themes. Works offline; data stays in your browser.

## Run it

| | |
|---|---|
| Windows | double-click `START_SW_TRAINER.bat` (needs Python 3, same as ShopLab); it opens the app when it is ready |
| macOS / Linux | `sh start_sw_trainer.sh` |
| Manual | `python server.py` then open <http://127.0.0.1:8770> |

**Updating:** a port has room for one server. If an older copy still runs, the browser goes on showing that one, so the new copy says which version is running and offers to close it (Enter). It never closes another program. The version you are looking at is at the end of the app's menu.

ShopLab is separate and unchanged: `../lab/START_LAB.bat` → <http://127.0.0.1:8765>. SW Trainer never shows ShopLab's source or seeded defects.

Opening `index.html` directly also works in Chrome/Edge, but then the PDF links and the optional automatic coach are unavailable.

### Install as an app, offline use, phone

Once opened from the local server, Chrome/Edge can **Install** SW Trainer as an app, and it opens even when the server is not running (everything except the optional automatic coach and the PDF links). It always prefers the server's newer files, so updates are not held back. On a phone, open the published app: <https://mohamedatef27120.github.io/sw-trainer/> (install steps: [`docs/HOSTING_AND_PHONE.md`](docs/HOSTING_AND_PHONE.md)).

## First start

The app asks **When will you start?** on Today and My plan: today, tomorrow, the coming Saturday, or any day within a year. That day is day 1 of the plan, whatever weekday it is (five study days, a review day, a day off, and again), and nothing with a date is shown before it is chosen. Change it later in *My plan → Plan settings*.

Or **Arrange your own plan** on the same card (and later on My plan): the hours of a study day (half an hour to ten), the subjects and the hours each one needs, the study days (any number from one to seven), a review day or none, and the first day. The form says at once in how many weeks and on which date it ends if you keep to it, when each subject ends, and what your first week looks like. The hours beside a subject are estimates you can change.

This repository contains **no personal answers**. If you used SW Trainer before, bring your progress back in **Settings & Backup**:

* **Restore from backup** (JSON) from another device. Its plan start replaces a day you tapped on the new device, as long as nothing is ticked there yet.
* or **Import Beyond_ITI_Interview_Log.md**, then **Use this checkpoint as my position**. Importing the same file again adds nothing (idempotent). Original answers are never edited.

## Daily flow

**My plan** (`#/plan`) is the ready plan for CTFL v4 and ITI admission: today's blocks (CTFL 3 h, programming 1 h, English or IQ 1 h; after the CTFL exam: data structures, C + problem solving + SQL, and the interview) with links to public courses and to the right questions, and a tick for each block; the six CTFL chapters with their steps, quiz scores and your right/answered count in SW Trainer; the SW Trainer mocks and official sample exams A–D with the booking rule (two different official samples, first attempts, timed, 30/40 or more); the schedule; and the rules. *The day before / the next day* shows any other day. A plan you arranged yourself has the same page with your own days and subjects, how much of each one is ticked, and *Count the dates again from today* for when you missed some days. A small ladybug walks the road of the plan and says one line a day that fits where you are, with one more line between every two stages. Your ticks stay on this device and in your backup.

**Today** is the first screen: today's part of the plan, then the next Beyond ITI training step, the reviews and flashcards that are due, and one practice item. Everything else is one click away.

**Continue Training:**

1. Session A opens with at most two written questions (a third only if it unblocks the practical). One question at a time; hint on request; the model answer stays hidden until you submit.
2. Practical task of the day (ShopLab lab, test cases, evidence).
3. Session blocks (status + evidence note).
4. End & checkpoint — net minutes from the timer, next exact action, optional move to the next session.

Session B continues the practical work and never repeats the opening questions.

## Grading

* **Multiple choice** — automatic.
* **Written answers (free):** *Grade in Claude chat* → copy the prompt → paste it into a Claude chat (works on the free plan; best inside your project) → paste the reply back. Daily training is qualitative; exams get a rubric score /10 (accuracy 4, completeness 3, example 2, terminology 1) that you confirm.
* **Optional automatic coach:** put `ANTHROPIC_API_KEY` in `sw-trainer/.env` (see `.env.example`). The key stays on the local server.
* Without either, you get the key-point checklist (keyword heuristic, you confirm) and the model answer.
* **End-of-day grading** (Assess → End-of-day grading): one prompt holds up to 12 of today's or this week's ungraded written answers; paste Claude's reply once and each answer gets its own feedback. Original answers never change.
* **New questions for later topics:** *Question Bank → New question via Claude chat* (same copy/paste bridge); saved as "unverified".

Numeric scores exist only in **Exams & Interviews**. Mastery gates (ASSESSMENT.md) count only independent attempts; a weakness can be marked *Mastered* only after an independent pass on a new question.

## Sections

Today · Dashboard · Continue Training · Curriculum (40-week schedule + 20 content weeks) · Learning Library (subjects → modules → lessons, project docs, notes, bookmarks, terms, your own Markdown, and your own files from `../sources` on the local server) · Question Bank · Flashcards (Again/Hard/Good/Easy) · Practical Labs (ShopLab tasks, **External practice** — 44 tasks on Expand Testing and other practice sites mapped to curriculum days, SQL notebook, API log) · Test Cases (CSV import/export, learner draft vs coach review, execution rules) · Bug Reports (observed vs hypothetical) · Speaking drills (timed, self-checklist) · Exams & Interviews (15 modes, timer, one question at a time; official CTFL sample results) · End-of-day grading · Weaknesses & Reviews (+1/+3/+7/+14, rest days skipped) · Study Planner (net timer, Pomodoro, projection) · Progress Analytics · Settings & Backup.

## Your own study sources

The days in *My plan* link to a short list of public courses, tutorials and official pages (`LINKS` in `js/core/plan.js`). A learner who studies from something else can keep a private list instead: it adds a *Sources* table, replaces the links inside each day and can add notes to the questions. It is a small JSON file (shape: `js/core/ownsources.js`, example: `tests/fixtures/own_sources_sample.json`) that is added in *Settings → Restore from backup → Merge* and stays in that browser. A private copy of the app can carry it in `js/data/own_sources.js`, which is empty in this repository.

## Your data

* Stored in IndexedDB in this browser and nowhere else; the timer state survives reloads. Nobody using the same link sees it. Two people sharing one browser profile on one device do share the data.
* **Back up regularly:** Settings → Download full backup (JSON). Today and the Dashboard remind you when you have training data and no backup in the last 7 days; the reminder's button downloads one. Restore by merge (keeps newer) or replace (downloads a safety backup first).
* Exports: updated interview log (original text untouched + an appended app section), HANDOFF.md, progress.csv, BLOCK_TRACKER.csv, reviews, attempts, test cases, bug reports.
* `.gitignore` keeps logs, backups and `.env` out of git.

## Project layout

```
sw-trainer/
  index.html, css/app.css
  manifest.webmanifest, icons/, sw.js   install as an app + offline cache (network first; never caches /api/ or /sources/)
  js/core/     pure logic: log parser, importer, rules (schedule, reviews, timer, validation, balanced picking, backup and grading rules, flashcard queue), exporters, grading bridge, readiness (evidence per market skill), ctfl (full mocks in the official chapter and K-level mix, official sample records), gates (rules and checklists for all 8 mastery gates), weekly (weekly review)
  js/data/     IndexedDB wrapper + store (seeding, domain operations, backup/restore); audio.js keeps optional drill recordings on this device only
  js/ai/       coach client (talks only to the local server)
  js/ui/       i18n, components, views; art.js (the drawings: inline SVG in the colours of the theme)
  data/        content.js (generated), question_seed.json, log_questions.json, sources_text.js (generated; an empty stub in public builds — the source PDFs are not in the repository)
  docs/        PRACTICE_SITES.md (external practice guide), HOSTING_AND_PHONE.md (offline, install, the hosting decision)
  tools/       build_content.py, seed_bank.py (+ seed_extra.py, seed_v3.py, seed_v4.py, seed_v5.py and v5/, seed_v6.py and v6/, seed_v7.py and v7/ for C/C++)
  tests/       core, ctfl, plan, ownplan (a plan of the learner's own), cheer (the encouraging lines and the drawings), start (the start question on a device), ownsources (a learner's private sources), public_content (nothing personal, no private sources and only the listed course links in the published files), nav, gates, weekly, readiness, i18n, mcq_quality, pwa (*.test.js, node), test_server.py, test_sql_answers.py, test_java_answers.py, test_cpp_answers.py, e2e_test.py (Playwright), fixtures/
  server.py    static server + /api/health + /api/coach proxy
```

Rebuild data after changing the curriculum: `python tools/seed_bank.py && python tools/build_content.py` (needs Node.js for the shared log parser; `pdftotext` only for `--personal` builds, which extract searchable text from your own PDFs in ../sources). `--personal` bakes your own log into the build — never publish that build.

## Tests

```
node --test tests/*.test.js
python -m unittest tests/test_server.py tests/test_sql_answers.py tests/test_java_answers.py tests/test_cpp_answers.py   # Java needs a JDK, C/C++ needs gcc/g++; each skips without them
python server.py &  python tests/e2e_test.py [--log path/to/your/log.md]
```

GitHub Actions runs the same checks on every push to `main` and `wip/**`, plus a privacy guard that stops the run if a log, backup, `.env` or API key is ever tracked (`../.github/workflows/tests.yml`).

Internal training targets only — not ITI admission conditions; no acceptance or job outcome is predicted.

## Question bank

* **708 questions**: 15 Day-1 questions from the training log (prompts and model answers only; Q015's model answer was written from CTFL v4.0.1 because the log had none), 65 authored in the first release, **112 reviewed v2 questions** (`tools/seed_extra.py`), **15 v3 questions** (`tools/seed_v3.py`) **8 v4 questions** (`tools/seed_v4.py`: defect trackers, mobile, cross-browser, Daily Scrum, honest CV and portfolio — gaps from `../reports/JOB_MARKET_EGYPT.md`) and **283 v5 questions** (`tools/seed_v5.py`, `tools/v5/`: 141 CTFL, 40 IQ and 48 English admission and communication practice, 28 CT-GenAI, 26 for curriculum days that had no question), **16 v6 CTFL questions** (`tools/seed_v6.py`, `tools/v6/`) that complete the official K-level split, **111 v7 C and C++ questions** (`tools/seed_v7.py`, `tools/v7/`) for ITI's technical exam and interview, and **83 v8 questions** (`tools/seed_v8.py`, `tools/v8/`) for the CTFL + ITI plan: 34 data structures and algorithms, 12 problem-solving exercises with C and Java model answers that `tests/test_ps_answers.py` compiles and runs, 6 SQL (relationships, index, view), 6 personal ITI interview questions, 1 OOP vs procedural, 14 IQ series and patterns, and 10 English situations. The v3 questions correct claims that circulate in testing notes and in MySQL-centred SQL question lists, with a SQL Server focus. The v2 set is written fresh for SW Trainer and corrects outdated or wrong claims that circulate about its topics (Selenium RC, "PUT responses are cacheable", "POST has no size limit").
* SQL expected results were executed against `lab/sql_practice.sql`; `tests/test_sql_answers.py` re-runs every stored SQL answer and the numbers quoted in the v3 questions. SQL Server behaviour that cannot run in SQLite (TRUNCATE rollback, UNIQUE + NULL, NOLOCK) is labelled as documented in Microsoft Learn, not executed.
* 100 flashcards; ids are positional and append-only (v3 cards are FC-052…065, v4 cards FC-066…071, v7 C/C++ cards FC-072…100). Each card unlocks on the curriculum day its topic is taught, at most 10 new cards a day. Corrected card text reaches existing learners on the next load; due dates, reps and history stay.
* **CTFL mocks:** 176 questions with options in the CTFL pool, spread 32/29/18/48/41/8 over the six chapters, with every chapter × K-level cell at least four times its quota, so four full mocks of 40 in the official 8/6/4/11/9/2 chapter mix **and** the K1 8 / K2 24 / K3 8 split (ISTQB Exam Structure and Rules tables v1.18) never repeat a question. The v5 and v6 items carry their learning objective and K-level and say "Not an ISTQB sample question"; every K3 answer is recomputed at build time (`seed_v5.py`, `seed_v6.py`). Options are written so that length gives nothing away: `seed_bank.py` refuses a bank where picking the longest or shortest option beats chance by too much. Official ISTQB sample exams are taken on paper and recorded as self-reported results. The 90% gate from `../ASSESSMENT.md` needs two results on different days, each a fresh full mock or the first attempt of an official set, timed (75 min at most) and independent.
* **C and C++ for ITI** (v7): 13 lessons on the two programming topics ITI asks applicants to review (C, and OOP using C++), 99 MCQs and 12 interview questions on content days 36–55, beside the Java weeks and without extra hours. Every output answer is the real result of compiling and running the code, and every "Compilation error" answer matches the compiler's message (`tests/test_cpp_answers.py`, with the undefined-behaviour and address sanitizers). Practice them in Exams → "Admission practice: C & C++".
* **Admission practice** (IQ & English): general practice for ITI's first stage. ITI does not publish that exam's format, so these are not ITI questions; they never appear in daily picks or mixed interviews and never count for CTFL.
* **English communication:** 8 writing tasks graded in Claude chat with English-specific notes, and 10 timed speaking drills with a self-checklist (recording is optional and stays on the device). English stays "not measured" on the Job Readiness page; these counts show there as information only.
* **Job Readiness** (Assess menu): for each skill the Egyptian listings ask for, the page counts your own saved evidence — questions passed independently and practical records with real results. No readiness percentage; planned, simulated, hypothetical, assisted and imported-history records never count. It reads records and changes none.
* **Supplementary practice** EXT-39…EXT-44 sit inside existing blocks (days 14, 32, 84, 98) and add no hours.
* **External practice** (`docs/PRACTICE_SITES.md`): functional practice only — no load, performance or security testing on public sites; use test accounts and synthetic data; with no written contract the page text is the oracle and everything else is an assumption or a PO question.

