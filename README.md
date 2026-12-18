# SW Trainer — Beyond ITI QA training

A personal, offline-first training platform (**`sw-trainer/`**) on top of the **Beyond ITI — QA Complete Program (Java, 3h)** — the curriculum, schedule, practice lab and assignments it is built from.

* **Current plan (December 2026 → May 2027): CTFL v4 first, then ITI admission preparation** — 5 net hours a day from Saturday to Wednesday, a 1-hour review on Thursday, Friday off. The app's **My plan** page (`#/plan`) shows each day's blocks with their links, the CTFL chapters, the exams and the booking rule (two official sample exams at 30/40 or more). Your ticks stay on your device.
* **600 planned hours** (the Beyond ITI curriculum, after ITI) — 200 sessions × 180 net minutes, 5 days a week, 40 weeks (`STUDY_3H.md`), 20 content weeks / 100 content days / 360 blocks (`curriculum/`).
* **Tracks:** ISTQB CTFL v4 · manual testing & test design · bug reporting · API testing (Postman) · SQL / SQL Server · web, networks, OS, Linux, security · Git & Agile · Java & OOP · C & C++, data structures & algorithms and problem solving for the ITI admission exam · Selenium, TestNG, POM, Maven, CI · performance, mobile, accessibility · GenAI in testing · capstone, interviews, ITI admission & career.
* **ShopLab** (`lab/`) — a local practice shop with intentionally seeded defects. Its requirements contract is the test oracle; do not read its source while practising.

## Quick start

1. Install Python 3 (Windows: tick *Add python.exe to PATH*).
2. Start SW Trainer: `sw-trainer/START_SW_TRAINER.bat` (or `python sw-trainer/server.py`) → <http://127.0.0.1:8770>
3. Start ShopLab when a lab needs it: `lab/START_LAB.bat` → <http://127.0.0.1:8765>
4. In SW Trainer: **Settings → Import Beyond_ITI_Interview_Log.md** (your private log), then **Use this checkpoint**.

Details: [`sw-trainer/README.md`](sw-trainer/README.md). Program rules: `START_HERE.md`, `AI_COACH.md`, `ASSESSMENT.md`.

## Privacy

This repository intentionally contains **no personal answers or scores**. Logs, trackers with scores, backups and `.env` files are excluded by `.gitignore` (see `state/README.md`). Your training data lives in your browser (IndexedDB) and in backups you download.

## Layout

```
START_HERE.md  AI_COACH.md  ROADMAP.md  ASSESSMENT.md  STUDY_3H.md  CURRICULUM_INDEX.md  SHOPLAB_WORKFLOW.md  SOURCE_MAP.md  TOOL_READINESS.md
curriculum/    20 weekly content files
assignments/   Booking / Inventory / Library scenarios + T-SQL training schema
lab/           ShopLab (server, requirements, API contract, SQL practice)
templates/     test case, bug report, RTM, rubric, summary, checkpoint templates
sources/       reference PDFs (third-party material — keep this repository private)
state/         planning trackers (personal logs excluded)
sw-trainer/    the training app
```
