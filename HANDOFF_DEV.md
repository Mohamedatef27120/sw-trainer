# SW Trainer — development handoff

> This file holds no learner answers or personal training data. Personal files stay out of this repo; see `.gitignore`.

**Last updated:** 2026-12-16
**Source of truth:** `main`. The branch `wip/questions-v2` was merged and points at the same commit.

## Last completed task: PDF review + external practice (v2)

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

1. **LinkedIn posts.** `lnkd.in/p/e6d5Kdiq`, `lnkd.in/p/esXtQ_DC` and the LinkedIn activity post could not be read automatically (robots-blocked). If the user pastes their text, add any new resources to `PRACTICE` in `tools/seed_extra.py`:
   - The data shape is `_SITES` and `_TASKS`.
   - Keep each task's `day` aligned with the curriculum.
   - Run `seed_bank.py`, which validates everything.
2. **Optional ideas, not requested yet:**
   - A CSV export of external-practice status.
   - An analytics tile for external practice.

## How to rebuild and verify

```bash
cd sw-trainer
python3 -I tools/seed_bank.py && python3 -I tools/build_content.py ..
node --test tests/*.test.js
python3 -m unittest tests/test_server.py
python3 server.py &            # then:
python3 tests/e2e_test.py --chrome /usr/bin/google-chrome
```

Before any push, run a privacy scan:
- **Forbidden files:** none of these may be tracked: interview logs, `QUESTION_LOG.csv`, `REVIEW_QUEUE.csv`, `state/HANDOFF.md`, `sources/Pasted text*.txt`, backups, `.env`.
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
- **Pre-interview courses:** they include C and C++. SW Trainer stays Java-only by design and tells the learner to skim C/C++ syntax before the exam.

## Fixed project rules

- **Privacy:** no learner answers, logs or backups in the repo; no `.env` or API keys (the key is server-side only).
- **ShopLab:** don't modify ShopLab or reveal its seeded defects.
- **Honest data:** no fabricated execution results and no fake mastery or analytics.
- **Public practice sites:** functional testing only.
- **Languages:** Java only for programming; Python only as the ShopLab runtime and build tooling.
- **Replies to the user:** Egyptian Arabic, with English technical terms.
