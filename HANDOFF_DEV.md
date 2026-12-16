# SW Trainer — development handoff

> This file holds no learner answers or personal training data. Personal files stay out of this repo; see `.gitignore`.

**Last updated:** 2026-12-16
**Branch in progress:** `wip/questions-v2` (merge it into `main` once the steps below pass)

## Current task

The user asked for three things:
1. Review the question pools in `sources/*.pdf` and build good questions from them.
2. Add what the LinkedIn posts the user shared contain, especially the **Expand Testing** practice site.
3. Find the best ways to use both inside SW Trainer.

## Done (on `wip/questions-v2`)

- **`sw-trainer/tools/seed_extra.py`:** 112 new reviewed questions (version `seed-2`).
  - Every question has original wording, an English model answer, an Egyptian-Arabic explanation, key points, and options plus an answer for MCQs.
  - IDs encode the curriculum day: `AU-5903` is day 59.
  - Count by subject: automation 32, api 16, java 13, ctfl 10, sql 10, capstone (HR/ITI) 8, foundations 7, manual 5, engineering 4, nonfunctional 4, genai 3.
- **SQL expected results** were executed against `lab/sql_practice.sql` with SQLite.
  - The average price is exactly 100, so "Archived bag" at 100 is *not* above average.
- **Two new lessons:**
  - `L-ITI-ADMISSION`: brochure facts from Jul 2026 — 564 h, the 4 selection stages, CTFL + CT-GenAI, and the MaharaTech pre-interview courses, which include C and C++.
  - `L-EXPAND-TESTING`.
- **`tools/seed_bank.py`:** loads `seed_extra.py`, validates the questions (ids, MCQ answers, key points, lesson references) and writes `practice` into `question_seed.json`.
- **`tests/core.test.js`:** the question-count test now follows the seed file, and the id↔day check applies to `seed-2` questions.
- **Build state:** 192 questions, 23/23 unit tests pass, public data mode (no learner answers).

## Remaining steps (in order)

1. **`seed_extra.py` → `FLASHCARDS_V2`:** add flashcards that correct the myths below, as `(front, back, explainAr, topic)` tuples. Append them only: never reorder, so the existing `FC-001…025` ids stay stable.
2. **`seed_extra.py` → `PRACTICE`:**
   - **Contents:** `{rules, sites, tasks}`.
   - **Task fields:** `{id: "EXT-01", site, path, day, subject, kind, titleEn, titleAr, taskEn, taskAr, deliverableEn, relatedQuestions, minutes}`.
   - **Coverage:** map Expand Testing pages to curriculum days:
     - manual/API: days 2–15 and 24–29
     - Selenium: days 56–60 (`/login`, `/locators`, `/dynamic-id`, `/xpath-css-tester`, `/iframe`, `/windows`, `/js-dialogs`, `/shadowdom`, `/upload`, `/download`, `/dynamic-loading`, `/dynamic-controls`, `/entry-ad`, `/flaky-test`)
     - TestNG: days 62–65 (`/dynamic-table`)
     - POM / BDD: days 66–69 (`/webpark`)
     - REST Assured and CI: days 71–74 (Notes API `/notes/api/api-docs/`)
     - GenAI evaluation: day 78
     - accessibility: day 85
   - **Secondary sites:** add a few tasks on Restful Booker, Sauce Demo, The Internet, UI Testing Playground, ParaBank and API Challenges.
   - **Rules:**
     - Functional practice only.
     - **No load, performance or security testing on public sites.** Performance work stays on ShopLab localhost.
     - Use test accounts and synthetic data.
     - With no written contract, write each expected result as an assumption or a PO question.
     - Design your own cases before looking at the site's `/test-cases`.
     - Clean up any data you create.
3. **Library docs.** Add both files to `DOC_FILES` in `tools/build_content.py` so they appear in Library:
   - `sw-trainer/docs/SOURCE_REVIEW.md` (findings below)
   - `sw-trainer/docs/PRACTICE_SITES.md`
4. **Practice UI** (`js/ui/views-practice.js`):
   - Add a Labs tab `ext` (External practice), grouped by week, with site and subject filters.
   - Each task gets a status: Not started / In progress / Done / Blocked.
     - **Done** requires observation notes.
     - **Blocked** requires a reason.
   - Store statuses in IndexedDB; they must be included in backup, restore and export.
   - Open links with `target=_blank rel="noopener noreferrer"`.
5. **Training view:** show this week's external tasks as optional practice (`views-learn.js`).
6. **Store:** bump `SEED_VERSION` in `js/data/store.js` and log a "content updated" activity line.
7. **i18n:** add the ar/en keys for everything new.
8. **Tests:**
   - Unit: practice data integrity — unique ids, days 1–100, `relatedQuestions` exist, URLs on the site list.
   - E2E: mark an external task Done with notes, reload and confirm it persists, confirm the backup contains it.
9. **Build and verify:**
   - Rebuild: `python3 -I tools/seed_bank.py && python3 -I tools/build_content.py ..` from `sw-trainer/`.
   - Run `node --test tests/*.test.js`, `python3 -m unittest tests/test_server.py` and `python3 tests/e2e_test.py --chrome /usr/bin/google-chrome` (if Chrome is available).
10. **Privacy scan, then merge `wip/questions-v2` → `main` and push.** The scan must find no interview logs, `QUESTION_LOG.csv`, `REVIEW_QUEUE.csv`, `state/HANDOFF.md`, `sources/Pasted text*.txt`, backups or `.env`.
11. **LinkedIn posts:** these links could not be read automatically (robots-blocked): `lnkd.in/p/e6d5Kdiq`, `lnkd.in/p/esXtQ_DC` and the LinkedIn activity post. Ask the user to paste their text or screenshots, then fold any new resources into `PRACTICE`.

## Source review findings (for `docs/SOURCE_REVIEW.md`)

**API PDF:**
- **"POST has no size limit"** — wrong. Servers enforce limits, and an oversized body gets 413.
- **"PUT is idempotent so it is cacheable"** — wrong. Responses to PUT are not cacheable (RFC 9110).
- **OPTIONS** is described too simply.

**Selenium PDF (outdated):**
- **Obsolete tooling:**
  - It covers Selenium RC, which has been removed.
  - "Firefox by default" is wrong: every browser needs its driver, and Selenium Manager resolves drivers since 4.6.
  - Selenium IDE is described as Firefox-only.
- **Old workarounds:** AutoIT for uploads (use `sendKeys` on `input[type=file]`), Firefox profiles, IE (retired), Sikuli, Selendroid, Flash, Ant.
- **`getAttribute`:** recent Selenium 4 Java releases deprecate it in favour of `getDomProperty` and `getDomAttribute`.

**1683190156706.pdf (500 questions):**
- **TDD** is described in a muddled way; it should be the red-green-refactor cycle.
- **Error guessing** is described as exploratory testing. Both are experience-based, but they are different techniques.
- **Sanity, retesting and regression** are mixed up. The ISTQB glossary treats sanity as a synonym of smoke; many companies use it for a narrow check after a fix.
- **Principle 1** is misstated as "testing will uncover defects". It should be: testing shows the presence, not the absence, of defects.

**All_interview_questions_for_testers_NEW.pdf (Arabic):**
- QA is described as an "audit on all teams". QA is process-oriented and preventive, while testing is product-oriented quality control.

**ITI brochure (Jul 2026):**
- **Selection:** IQ & English exam → technical exam → technical interview → interpersonal interview.
- **Certifications:** ISTQB CTFL and CT-GenAI.
- **Pre-interview courses:** MaharaTech, including C and OOP using C++. SW Trainer stays Java-only by design and tells the learner to skim C/C++ syntax before the technical exam.

## Expand Testing facts (verified 2026-12-16)

- **Home:** https://practice.expandtesting.com/ — a practice web app for UI and API testing.
- **APIs:**
  - Notes API Swagger: `/notes/api/api-docs/`
  - Practice API: `/api/api-docs/` and `/api/health-check`
- **Apps:** `/notes/app`, `/webpark`, `/bmi`, `/secure-password-checker`, `/tracalorie`, `/bookstore`, `/cars`
- **Also linked:** `/test-cases`, `/tips`, `/xpath-css-tester`, and an ISTQB mock-exam site at `istqb.expandtesting.com` (unverified quality; check against the official syllabus).
- **Terms of use:** none published, so treat load and security testing as not allowed.

## Fixed project rules

- **Privacy:** no learner answers, logs or backups in the repo; no `.env` or API keys (the key is server-side only).
- **ShopLab:** don't modify ShopLab or reveal its seeded defects.
- **Honest data:** no fabricated execution results and no fake mastery or analytics.
- **Languages:** Java only for programming; Python only as the ShopLab runtime and build tooling.
- **Replies to the user:** Egyptian Arabic, with English technical terms.
