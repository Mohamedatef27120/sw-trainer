# SW Trainer — development handoff

> This file holds no learner answers or personal training data. Personal files stay out of this repo; see `.gitignore`.

**Last updated:** 2026-12-17
**Source of truth:** `main`. The branch `wip/questions-v2` was merged and points at the same commit.
**Commit identity:** commit as the repo owner, `Mohamedatef27120 <187138426+Mohamedatef27120@users.noreply.github.com>` (GitHub's private noreply address). Do not commit as Claude and do not add `Co-Authored-By` trailers. The owner removed Claude from the contributors list on 2026-12-16 by rewriting the author of every commit; commit hashes changed then, and content and dates did not.

## Last completed task: full audit, market review and v4 (2026-12-17)

The learner asked for a full audit: scientific accuracy, the Egyptian job market, a gap analysis, a sources register, learning and engineering improvements, honest tests and reports. All deliverables are in `reports/` (index: `reports/README.md`).

- **Content fixes:** API-401 and FC-018 (idempotent methods per RFC 9110; PATCH per RFC 5789), AU-5901 (no absolute claim about Thread.sleep), FC-014 and CT-1202 (risk level per CTFL v4.0.1 5.2.1; likelihood × impact is a convention), FC-040 (sanity/smoke glossary claim sourced and hedged), Q015 (model answer from CTFL v4.0.1 1.4.1 because the log had none; topic completed; source says so).
- **v4 (`tools/seed_v4.py`, version `seed-4`):** 8 questions, 6 flashcards (FC-066…071), 3 practice sites (ShopLab local, Jira Free, GitHub docs), 6 supplementary tasks EXT-39…44 that sit inside existing blocks, and one practice rule (simulated steps are labelled, never passed).
- **App:** Job Readiness page (`js/core/readiness.js` + view); corrected flashcard text reaches existing learners without touching study history; review dates no longer collapse (from a Thursday with Fri/Sat off, +1 and +3 both became Sunday and one review was lost); supplementary badge; ShopLab task links follow Settings.
- **Server:** Host-header allowlist against DNS rebinding (GET and POST), Windows path variants refused, HEAD returns no body on `/api/` and `/sources/`.
- **Seed version:** `seed-2026-12-17-v4`.
- **Tests:** see `reports/TEST_RESULTS.md` (unit 40 = 39 pass + 1 skipped, server 8/8, SQL 8/8, E2E 69/69).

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
     - Corrections go into a source-review section and `seed_v3.py`, or a new `seed_v4.py` appended the same way.
     - Practice sites go into `PRACTICE` in `tools/seed_extra.py` (`_SITES`/`_TASKS`, `day` aligned with the curriculum).
     - Then run `seed_bank.py`, which validates everything.
2. **Audit follow-ups (2026-12-17):** see `reports/LIMITATIONS.md` for the prioritised list (C/C++ decision, repo privacy, learner log import, real-device checks).
3. **Public repo with third-party material.** The repo is public. `sources/*.pdf` and `sw-trainer/data/sources_text.js` (their full extracted text) redistribute other people's PDFs. Owner decision pending: either make the repo private, or untrack those files and add them to `.gitignore`. A full purge needs a history rewrite.
4. **Optional ideas, not requested yet:**
   - A CSV export of external-practice status.
   - An analytics tile for external practice.

## How to rebuild and verify

```bash
cd sw-trainer
python3 -I tools/seed_bank.py && python3 -I tools/build_content.py ..
node --test tests/*.test.js
python3 -m unittest tests/test_server.py tests/test_sql_answers.py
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
