# SW Trainer

Personal QA training platform built on the **Beyond ITI — QA Complete Program (Java, 3h)**: ISTQB CTFL v4, manual & API testing, SQL / SQL Server, Java OOP, automation, GenAI, interviews and ITI preparation — 600 planned hours in 200 sessions of 180 minutes over 40 weeks (`../STUDY_3H.md`).

Arabic (RTL) is the default interface; English (LTR) is one click away. Light and dark themes. Works offline; data stays in your browser.

## Run it

| | |
|---|---|
| Windows | double-click `START_SW_TRAINER.bat` (needs Python 3, same as ShopLab) |
| macOS / Linux | `sh start_sw_trainer.sh` |
| Manual | `python server.py` then open <http://127.0.0.1:8770> |

ShopLab is separate and unchanged: `../lab/START_LAB.bat` → <http://127.0.0.1:8765>. SW Trainer never shows ShopLab's source or seeded defects.

Opening `index.html` directly also works in Chrome/Edge, but then the PDF links and the optional automatic coach are unavailable.

## First start — restore your progress

This repository contains **no personal answers**. Your attempts, weaknesses, reviews, TC-001 and the latest checkpoint live in your own `Beyond_ITI_Interview_Log.md`:

1. **Settings & Backup → Import Beyond_ITI_Interview_Log.md**
2. Click **Use this checkpoint as my position**.

Importing the same file again adds nothing (idempotent). Original answers are never edited.

## Daily flow (Continue Training)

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
* **New questions for later topics:** *Question Bank → New question via Claude chat* (same copy/paste bridge); saved as "unverified".

Numeric scores exist only in **Exams & Interviews**. Mastery gates (ASSESSMENT.md) count only independent attempts; a weakness can be marked *Mastered* only after an independent pass on a new question.

## Sections

Dashboard · Continue Training · Curriculum (40-week schedule + 20 content weeks) · Learning Library (subjects → modules → lessons, project docs, original sources with searchable text, notes, bookmarks, terms, your own Markdown) · Question Bank · Flashcards (Again/Hard/Good/Easy) · Practical Labs (ShopLab tasks, **External practice** — 38 tasks on Expand Testing and other public practice sites mapped to curriculum days, SQL notebook, API log) · Test Cases (CSV import/export, learner draft vs coach review, execution rules) · Bug Reports (observed vs hypothetical) · Exams & Interviews (9 modes, timer, one question at a time) · Weaknesses & Reviews (+1/+3/+7/+14, rest days skipped) · Study Planner (net timer, Pomodoro, projection) · Progress Analytics · Settings & Backup.

## Your data

* Stored in IndexedDB in this browser; the timer state survives reloads.
* **Back up regularly:** Settings → Download full backup (JSON). Restore by merge (keeps newer) or replace (downloads a safety backup first).
* Exports: updated interview log (original text untouched + an appended app section), HANDOFF.md, progress.csv, BLOCK_TRACKER.csv, reviews, attempts, test cases, bug reports.
* `.gitignore` keeps logs, backups and `.env` out of git.

## Project layout

```
sw-trainer/
  index.html, css/app.css
  js/core/     pure logic: log parser, importer, rules (schedule, reviews, timer, validation), exporters, grading bridge, readiness (evidence per market skill)
  js/data/     IndexedDB wrapper + store (seeding, domain operations, backup/restore)
  js/ai/       coach client (talks only to the local server)
  js/ui/       i18n, components, views
  data/        content.js (generated), question_seed.json, log_questions.json, sources_text.js (generated)
  docs/        SOURCE_REVIEW.md (what to trust in the interview PDFs), PRACTICE_SITES.md (external practice guide)
  tools/       build_content.py, seed_bank.py (+ seed_extra.py, seed_v3.py, seed_v4.py)
  tests/       core.test.js, readiness.test.js, i18n.test.js (node), test_server.py, test_sql_answers.py, e2e_test.py (Playwright), fixtures/
  server.py    static server + /api/health + /api/coach proxy
```

Rebuild data after changing the curriculum: `python tools/seed_bank.py && python tools/build_content.py` (needs Node.js for the shared log parser; `pdftotext` optional for source text). `--personal` bakes your own log into the build — never publish that build.

## Tests

```
node --test tests/*.test.js
python -m unittest tests/test_server.py tests/test_sql_answers.py
python server.py &  python tests/e2e_test.py [--log path/to/your/log.md]
```

Internal training targets only — not ITI admission conditions; no acceptance or job outcome is predicted.

## Question bank and sources

* **215 questions**: 15 Day-1 questions from the training log (prompts and model answers only; Q015's model answer was written from CTFL v4.0.1 because the log had none), 65 authored in the first release, **112 reviewed v2 questions** (`tools/seed_extra.py`), **15 v3 questions** (`tools/seed_v3.py`) and **8 v4 questions** (`tools/seed_v4.py`: defect trackers, mobile, cross-browser, Daily Scrum, honest CV and portfolio — gaps from `../reports/JOB_MARKET_EGYPT.md`). The v3 questions correct claims from two LinkedIn posts (manual-testing notes and a MySQL-centred SQL interview PDF), with a SQL Server focus. The v2 set is written fresh from the topics in `sources/*.pdf`; where those PDFs are outdated or wrong (Selenium RC, "PUT responses are cacheable", "POST has no size limit", a muddled TDD definition, misstated testing principles…) the questions teach the corrected answer. See `docs/SOURCE_REVIEW.md`.
* SQL expected results were executed against `lab/sql_practice.sql`; `tests/test_sql_answers.py` re-runs every stored SQL answer and the numbers quoted in the v3 questions. SQL Server behaviour that cannot run in SQLite (TRUNCATE rollback, UNIQUE + NULL, NOLOCK) is labelled as documented in Microsoft Learn, not executed.
* 71 flashcards; ids are positional and append-only (v3 cards are FC-052…065, v4 cards FC-066…071). Corrected card text reaches existing learners on the next load; due dates, reps and history stay.
* **Job Readiness** (Assess menu): for each skill the Egyptian listings ask for, the page counts your own saved evidence — questions passed independently and practical records with real results. No readiness percentage; planned, simulated, hypothetical, assisted and imported-history records never count. It reads records and changes none.
* **Supplementary practice** EXT-39…EXT-44 sit inside existing blocks (days 14, 32, 84, 98) and add no hours.
* **External practice** (`docs/PRACTICE_SITES.md`): functional practice only — no load, performance or security testing on public sites; use test accounts and synthetic data; with no written contract the page text is the oracle and everything else is an assumption or a PO question.

