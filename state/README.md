# state/

Planning trackers shared by the program:

* `BLOCK_TRACKER.csv` — all 360 blocks with planned minutes (source of truth for the 600 hours).
* `GATE_TRACKER.csv` — the internal mastery gates.

**Never in the repository** (every learner's own training data, see `.gitignore`):

* `Beyond_ITI_Interview_Log.md` or `INTERVIEW_LOG.md` — an interview log (answers, scores, weaknesses, checkpoints). Keep it on your computer or private storage.
* `QUESTION_LOG.csv`, `REVIEW_QUEUE.csv`, `HANDOFF.md` — files made from it.

To continue training, open SW Trainer → **Settings → Import Beyond_ITI_Interview_Log.md** → **Use this checkpoint**. SW Trainer can export an updated log, HANDOFF.md, progress.csv and BLOCK_TRACKER.csv at any time; keep those exports private as well.
