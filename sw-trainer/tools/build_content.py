#!/usr/bin/env python3
"""Build sw-trainer/data/content.js from the Beyond ITI project files.

Reads (never modifies) the original pack: curriculum/, state/, lab/, templates/,
assignments/, top-level *.md, plus sw-trainer/data/question_seed.json (authored bank).

Usage:  python tools/build_content.py [PROJECT_ROOT] [--personal]
PROJECT_ROOT defaults to the folder above sw-trainer/.

Default (public) mode contains NO learner answers: curriculum, schedule, documents,
authored bank and the question prompts/model answers in data/log_questions.json.
Learners restore their own attempts in the app (Settings → Import interview log).
--personal additionally bakes state/Beyond_ITI_Interview_Log.md (answers, scores,
weaknesses, reviews, checkpoint) into data/content.js — never publish that build.
"""
import csv
import hashlib
import json
import re
import shutil
import subprocess
import sys
from datetime import datetime, timezone
from pathlib import Path

ACADEMY = Path(__file__).resolve().parent.parent
ARGS = [a for a in sys.argv[1:] if not a.startswith("--")]
PERSONAL = "--personal" in sys.argv
ROOT = Path(ARGS[0]).resolve() if ARGS else ACADEMY.parent

SESSION_MINUTES = 180
SUBJECTS = [
    ("ctfl", "ISTQB CTFL v4", "ISTQB CTFL v4"),
    ("manual", "Manual Testing & Execution", "الاختبار اليدوي والتنفيذ"),
    ("design", "Test Analysis & Design", "تحليل وتصميم الاختبارات"),
    ("api", "API Testing & Postman", "اختبار الـAPI وPostman"),
    ("sql", "SQL, SQL Server & DB Testing", "SQL وSQL Server واختبار قواعد البيانات"),
    ("foundations", "Web, Networks, OS, Linux & Security", "الويب والشبكات ونظم التشغيل ولينكس والأمان"),
    ("engineering", "Software Engineering, Git & Agile", "هندسة البرمجيات وGit وAgile"),
    ("java", "Java & OOP", "Java والبرمجة الكائنية"),
    ("automation", "Selenium, TestNG, POM, Maven, CI", "الأتمتة: Selenium وTestNG وPOM وMaven وCI"),
    ("genai", "GenAI in Testing (CT-GenAI)", "الذكاء التوليدي في الاختبار"),
    ("nonfunctional", "Performance, Mobile, Accessibility, Security, Docker, Playwright", "الأداء والموبايل والإتاحة والأمان وDocker وPlaywright"),
    ("capstone", "Capstone, Interviews & Career", "مشروع التخرج والمقابلات والتجهيز المهني"),
    ("cpp", "C & C++ (ITI admission)", "C وC++ (للقبول في ITI)"),
    ("dsa", "Data structures & algorithms (ITI admission)", "الـdata structures والـalgorithms (للقبول في ITI)"),
    ("ps", "Problem solving on paper (ITI admission)", "مسائل problem solving على الورق (للقبول في ITI)"),
    ("aptitude", "Admission practice: IQ & problem solving", "تدريب القبول: IQ وحل المشكلات"),
    ("english", "Admission practice: English", "تدريب القبول: الإنجليزي"),
]
TRACK_EARLY = {"CTFL": "ctfl", "Manual": "manual", "Test design": "design", "API": "api",
               "SQL": "sql", "Java OOP": "java"}
WEEK_SUBJECT = {5: "sql", 6: "foundations", 7: "engineering", 8: "java", 9: "java", 10: "java",
                11: "java", 12: "automation", 13: "automation", 14: "automation", 15: "automation",
                16: "genai", 17: "nonfunctional", 18: "nonfunctional", 19: "capstone", 20: "capstone"}

warnings = []


def read(p):
    return Path(p).read_text(encoding="utf-8")


def subject_for(week, track, block_no):
    if week <= 4:
        return TRACK_EARLY.get(track, "manual")
    if week == 5 and block_no == 2:
        return "foundations"
    return WEEK_SUBJECT.get(week, "capstone")


# ---------------------------------------------------------------- curriculum
def parse_curriculum():
    tracker = {r["Block_ID"]: r for r in csv.DictReader(open(ROOT / "state/BLOCK_TRACKER.csv", encoding="utf-8"))}
    weeks, days, blocks = [], [], []
    block_re = re.compile(r"^\*\*(D(\d{3})-B(\d{2})) — (.+?) \((\d+) min\)\*\*\s*$")
    for wf in sorted((ROOT / "curriculum").glob("WEEK_*.md")):
        text = read(wf)
        wnum = int(re.search(r"WEEK_(\d+)", wf.name).group(1))
        title = re.search(r"^# Week \d+ — (.+)$", text, re.M).group(1).strip()
        deliv = re.search(r"\*\*Weekly deliverables / exit checkpoint:\*\*\s*(.+)", text)
        weeks.append({"week": wnum, "theme": title, "deliverables": deliv.group(1).strip() if deliv else "",
                      "file": f"curriculum/{wf.name}"})
        parts = re.split(r"^### Day (\d{3}) .*$", text, flags=re.M)
        for i in range(1, len(parts), 2):
            dnum = int(parts[i])
            body = parts[i + 1]
            lines = body.splitlines()
            # intro = everything before first block header
            intro_lines, day_blocks, cur = [], [], None
            for ln in lines:
                m = block_re.match(ln.strip())
                if m:
                    cur = {"id": m.group(1), "day": dnum, "week": wnum, "blockNo": int(m.group(3)),
                           "track": m.group(4).strip(), "minutes": int(m.group(5)), "text": ""}
                    day_blocks.append(cur)
                    continue
                if ln.startswith("**End of day"):
                    cur = None
                    continue
                if ln.lstrip().startswith("- **الجلسة"):
                    continue
                if cur is None:
                    if not day_blocks:
                        intro_lines.append(ln)
                else:
                    s = ln.strip()
                    if s and not s.startswith("Submit:"):
                        cur["text"] = (cur["text"] + "\n" + s).strip()
            intro = "\n".join(intro_lines).strip()
            task = ""
            mq = re.search(r"^> (.+)$", intro, re.M)
            if mq:
                task = mq.group(1).strip()
            target = re.search(r"\*\*(D\d{3}-B\d{2})\*\*", intro)
            if dnum == 1:
                target_block = "D001-B01"
                task = task or "LAB-001 — Login: design TC-001/TC-002 from REQ-A01/REQ-A02, execute in ShopLab, record actual results and evidence."
            else:
                target_block = target.group(1) if target else day_blocks[0]["id"] if day_blocks else ""
            for b in day_blocks:
                tr = tracker.get(b["id"])
                if not tr:
                    warnings.append(f"{b['id']} missing in BLOCK_TRACKER.csv")
                elif int(tr["Planned_min"]) != b["minutes"]:
                    warnings.append(f"{b['id']} minutes differ: week file {b['minutes']} vs tracker {tr['Planned_min']}")
                b["subject"] = subject_for(wnum, b["track"], b["blockNo"])
            days.append({"day": dnum, "week": wnum, "dayInWeek": (dnum - 1) % 5 + 1,
                         "intro": intro, "practicalTask": task, "practicalBlock": target_block,
                         "blockIds": [b["id"] for b in day_blocks]})
            blocks.extend(day_blocks)
    missing = set(tracker) - {b["id"] for b in blocks}
    for m in sorted(missing):
        warnings.append(f"{m} in tracker but not in week files")
    return weeks, sorted(days, key=lambda d: d["day"]), blocks


def build_sessions(days, blocks):
    """Split each 360-minute content day into two 180-minute sessions A and B."""
    bmap = {b["id"]: b for b in blocks}
    sessions = []
    for d in days:
        queue = [(bid, bmap[bid]["minutes"]) for bid in d["blockIds"]]
        total = sum(m for _, m in queue)
        if total != 2 * SESSION_MINUTES:
            warnings.append(f"Day {d['day']:03d} has {total} min, expected 360")
        segs = {"A": [], "B": []}
        part, room = "A", SESSION_MINUTES
        for bid, mins in queue:
            left = mins
            while left > 0:
                take = min(left, room)
                portion = "full" if take == mins else ("part1" if left == mins else "part2")
                segs[part].append({"blockId": bid, "minutes": take, "portion": portion})
                left -= take
                room -= take
                if room == 0 and part == "A":
                    part, room = "B", SESSION_MINUTES
        for p in ("A", "B"):
            idx = (d["day"] - 1) * 2 + (0 if p == "A" else 1)
            sessions.append({
                "id": f"{d['day']:03d}{p}", "day": d["day"], "part": p, "index": idx + 1,
                "actualWeek": idx // 5 + 1, "slotInWeek": idx % 5 + 1, "contentWeek": d["week"],
                "segments": segs[p], "minutes": sum(s["minutes"] for s in segs[p]),
                "startsWithQuestions": p == "A",
                "hasPractical": any(s["blockId"] == d["practicalBlock"] for s in segs[p]),
            })
    return sessions


# ---------------------------------------------------------------- STUDY_3H (authoritative session map)
def parse_study3h(blocks):
    text = read(ROOT / "STUDY_3H.md")
    bmap = {b["id"]: b for b in blocks}
    sessions = []
    week = None
    row_re = re.compile(r"^\| (\d{3}) \| (\d) \| \[Day (\d{3}) / ([AB])\]\([^)]*\) \| (.+) \|\s*$")
    for ln in text.splitlines():
        mw = re.match(r"^## الأسبوع الفعلي (\d+)", ln)
        if mw:
            week = int(mw.group(1))
            continue
        m = row_re.match(ln)
        if not m:
            continue
        num, slot, day, part, cell = int(m.group(1)), int(m.group(2)), int(m.group(3)), m.group(4), m.group(5)
        segs = []
        for part_txt in cell.split(" + "):
            mb = re.search(r"`(D\d{3}-B\d{2})` (\d+) د(?:، دقائق البلوك (\d+)–(\d+))?", part_txt)
            if not mb:
                warnings.append(f"STUDY_3H session {num:03d}: cannot parse segment '{part_txt}'")
                continue
            bid, mins = mb.group(1), int(mb.group(2))
            seg = {"blockId": bid, "minutes": mins}
            if mb.group(3):
                seg["range"] = [int(mb.group(3)), int(mb.group(4))]
            if bid not in bmap:
                warnings.append(f"STUDY_3H session {num:03d}: unknown block {bid}")
            segs.append(seg)
        sessions.append({"id": f"S{num:03d}", "number": num, "label": f"{num:03d}", "day": day, "part": part,
                         "actualWeek": week, "slotInWeek": slot, "contentWeek": bmap[segs[0]["blockId"]]["week"] if segs and segs[0]["blockId"] in bmap else None,
                         "segments": segs, "minutes": sum(x["minutes"] for x in segs),
                         "startsWithQuestions": part == "A"})
    return sessions


def cross_check_sessions(official, derived):
    if len(official) != len(derived):
        warnings.append(f"Session count: STUDY_3H {len(official)} vs derived {len(derived)}")
    for o, d in zip(official, derived):
        osig = [(x["blockId"], x["minutes"]) for x in o["segments"]]
        dsig = [(x["blockId"], x["minutes"]) for x in d["segments"]]
        if osig != dsig or o["day"] != d["day"] or o["part"] != d["part"]:
            warnings.append(f"Session {o['label']} differs from derived split")
        if o["minutes"] != SESSION_MINUTES:
            warnings.append(f"Session {o['label']} has {o['minutes']} min (expected 180)")


def import_log_via_node():
    """Run the shared JS parser/importer so build-time and in-app imports produce identical records."""
    log = ROOT / "state/Beyond_ITI_Interview_Log.md"
    if not log.exists():
        warnings.append("state/Beyond_ITI_Interview_Log.md not found — falling back to state/INTERVIEW_LOG.md")
        log = ROOT / "state/INTERVIEW_LOG.md"
    script = r"""
const path=require('path'), fs=require('fs');
const core=path.resolve(process.argv[1]);
const lp=require(path.join(core,'logparser.js')), im=require(path.join(core,'importer.js'));
const text=fs.readFileSync(process.argv[2],'utf8');
const opts=JSON.parse(fs.readFileSync(0,'utf8'));
const parsed=lp.parseLog(text);
const out=im.canonicalize(parsed,opts);
out.logTitle=parsed.title; out.checkpointsFound=parsed.checkpoints.length;
process.stdout.write(JSON.stringify(out));
"""
    opts = {"sourceName": log.name, "reviewQueueRows": read_csv("state/REVIEW_QUEUE.csv"),
            "questionLogRows": read_csv("state/QUESTION_LOG.csv")}
    res = subprocess.run(["node", "-e", script, str(ACADEMY / "js/core"), str(log)], input=json.dumps(opts),
                         capture_output=True, text=True, encoding="utf-8")
    if res.returncode != 0:
        raise SystemExit("Log import failed:\n" + res.stderr)
    data = json.loads(res.stdout)
    for w in data.get("warnings", []):
        warnings.append("log: " + w)
    return log, data


def read_csv(rel):
    return list(csv.DictReader(open(ROOT / rel, encoding="utf-8")))


# ---------------------------------------------------------------- documents
DOC_FILES = [
    ("START_HERE.md", "guide"), ("AI_COACH.md", "guide"), ("ROADMAP.md", "guide"), ("ASSESSMENT.md", "guide"),
    ("CURRICULUM_INDEX.md", "guide"), ("SHOPLAB_WORKFLOW.md", "lab"), ("SOURCE_MAP.md", "guide"),
    ("TOOL_READINESS.md", "guide"), ("STUDY_3H.md", "guide"), ("lab/REQUIREMENTS.md", "lab"), ("lab/API.md", "lab"),
    ("lab/sql_practice.sql", "lab"), ("assignments/ASSIGNMENT_A_BOOKING.md", "assignment"),
    ("assignments/ASSIGNMENT_B_INVENTORY.md", "assignment"), ("assignments/ASSIGNMENT_C_LIBRARY.md", "assignment"),
    ("assignments/sql_server_training.sql", "assignment"), ("templates/bug_report.md", "template"),
    ("templates/rubric.md", "template"), ("templates/test_summary.md", "template"),
    ("templates/daily_lab_checkpoint.md", "template"), ("templates/test_cases.csv", "template"),
    ("templates/traceability.csv", "template"),
    ("sw-trainer/docs/SOURCE_REVIEW.md", "review"), ("sw-trainer/docs/PRACTICE_SITES.md", "practice"), ("sw-trainer/docs/HOSTING_AND_PHONE.md", "guide"),
    ("reports/JOB_MARKET_EGYPT.md", "report"), ("reports/GAP_ANALYSIS.md", "report"), ("reports/SOURCES_REGISTER.md", "report"),
]


def load_docs():
    docs = []
    for rel, group in DOC_FILES:
        p = ROOT / rel
        if not p.exists():
            warnings.append(f"Document missing: {rel}")
            continue
        body = read(p)
        if rel.endswith((".sql", ".csv")):
            body = "```\n" + body.rstrip() + "\n```\n"
        title = re.search(r"^# (.+)$", body, re.M)
        docs.append({"id": "DOC-" + re.sub(r"[^A-Za-z0-9]+", "-", rel).strip("-").upper(), "path": rel,
                     "group": group, "title": title.group(1).strip() if title else rel, "markdown": body})
    for w in sorted((ROOT / "curriculum").glob("WEEK_*.md")):
        body = read(w)
        docs.append({"id": "DOC-" + w.stem, "path": f"curriculum/{w.name}", "group": "curriculum",
                     "title": re.search(r"^# (.+)$", body, re.M).group(1), "markdown": body})
    return docs


SOURCES_STUB = ("/* Generated by tools/build_content.py. The public build carries no text from the source PDFs: they belong to\n"
                " * their authors and are not in the repository. The local server lists the PDFs you keep in ../sources at runtime;\n"
                " * a --personal build can still extract their text into this file on your own machine (never commit that). */\n"
                "window.BI_SOURCES_TEXT = {};\n")


def extract_sources_text():
    """Personal builds: extract searchable text from sources/*.pdf (pdftotext) and *.txt into data/sources_text.js (lazy-loaded).
    Public builds write a stub, so the committed file never holds third-party text and does not depend on local files."""
    out = ACADEMY / "data/sources_text.js"
    if not PERSONAL:
        out.write_text(SOURCES_STUB, encoding="utf-8")
        return
    exe = shutil.which("pdftotext")
    texts = {}
    for p in sorted((ROOT / "sources").glob("*")):
        if p.suffix.lower() == ".txt":
            texts[p.name] = read(p)
        elif p.suffix.lower() == ".pdf":
            if not exe:
                continue
            r = subprocess.run([exe, "-enc", "UTF-8", str(p), "-"], capture_output=True)
            if r.returncode == 0:
                texts[p.name] = r.stdout.decode("utf-8", "replace")
            else:
                warnings.append(f"pdftotext failed for {p.name}")
    if not exe and out.exists():
        warnings.append("pdftotext not installed — kept existing data/sources_text.js")
        return
    out.write_text("/* Generated by tools/build_content.py — text extracted from sources/ for search. */\nwindow.BI_SOURCES_TEXT = "
                   + json.dumps(texts, ensure_ascii=False) + ";\n", encoding="utf-8")


def list_sources():
    """Personal builds only. Public builds list nothing: the local server reports the learner's own PDFs at runtime (/api/sources)."""
    if not PERSONAL:
        return []
    out = []
    for p in sorted((ROOT / "sources").glob("*")):
        out.append({"file": p.name, "kind": p.suffix.lower().lstrip("."), "bytes": p.stat().st_size})
    return out


def parse_assessment_targets():
    text = read(ROOT / "ASSESSMENT.md")
    rows = []
    for m in re.finditer(r"^\| ([^|]+?) \| (\d+)% \| ([^|]+?) \|$", text, re.M):
        rows.append({"domain": m.group(1).strip(), "target": int(m.group(2)), "evidence": m.group(3).strip()})
    return rows


def main():
    weeks, days, blocks = parse_curriculum()
    derived = build_sessions(days, blocks)
    sessions = parse_study3h(blocks)
    cross_check_sessions(sessions, derived)
    bmap = {b["id"]: b for b in blocks}
    dmap = {d["day"]: d for d in days}
    for s_ in sessions:
        d = dmap[s_["day"]]
        s_["hasPractical"] = any(x["blockId"] == d["practicalBlock"] for x in s_["segments"])
    seed = json.loads(read(ACADEMY / "data/question_seed.json"))
    personal_log = ROOT / "state/Beyond_ITI_Interview_Log.md"
    if PERSONAL and personal_log.exists():
        log_path, imp = import_log_via_node()
        data_mode = "personal (contains learner answers — do not publish)"
    else:
        if PERSONAL:
            warnings.append("--personal requested but state/Beyond_ITI_Interview_Log.md is missing; built public data")
        log_path = None
        imp = {"questions": json.loads(read(ACADEMY / "data/log_questions.json"))["questions"], "attempts": [], "weaknesses": [],
               "reviews": [], "testCases": [], "checkpoint": None, "logTitle": ""}
        data_mode = "public (no learner answers)"

    questions = list(imp["questions"])
    known = {q["id"] for q in questions}
    for qid, extra in seed.get("logQuestionAdditions", {}).items():
        for q in questions:
            if q["id"] == qid:
                for k, v in extra.items():
                    if v and not q.get(k):
                        q[k] = v
    for q in seed["questions"]:
        if q["id"] in known:
            raise SystemExit(f"Duplicate question id {q['id']}")
        known.add(q["id"])
        questions.append(q)

    # checkpoint: map "001A" (session number + part) onto STUDY_3H session ids
    cp = imp.get("checkpoint") or {"id": "CP-DEFAULT", "source": "Default start — import your Beyond_ITI_Interview_Log.md in Settings to restore your progress",
                                   "sessionId": "001A", "blockId": "D001-B01", "actualWeek": 1, "nextActionAr": "", "lab": None, "raw": ""}
    if cp.get("sessionId"):
        num = int(cp["sessionId"][:3]); part = cp["sessionId"][3:]
        match = [x for x in sessions if x["number"] == num]
        if not match:
            warnings.append(f"Checkpoint session {cp['sessionId']} not found in STUDY_3H")
        else:
            if part and match[0]["part"] != part:
                warnings.append(f"Checkpoint says session {num:03d} part {part}; STUDY_3H has part {match[0]['part']}")
            cp["studySessionId"] = match[0]["id"]
    cp["nextActionEn"] = seed.get("checkpointTranslations", {}).get(cp.get("id", ""), "")

    subjects = [{"id": i, "en": en, "ar": ar} for i, en, ar in SUBJECTS]
    lab_tasks = [{"id": f"LAB-{d['day']:03d}", "day": d["day"], "blockId": d["practicalBlock"],
                  "task": d["practicalTask"], "week": d["week"]} for d in days]
    gates = read_csv("state/GATE_TRACKER.csv")

    total_min = sum(b["minutes"] for b in blocks)
    content = {
        "meta": {
            "app": "SW Trainer", "builtAt": datetime.now(timezone.utc).isoformat(timespec="seconds"),
            "sourcePack": "Beyond_ITI_QA_Complete_Program_Java_3h", "log": f"state/{log_path.name}" if log_path else "",
            "dataMode": data_mode,
            "logTitle": imp.get("logTitle", ""),
            "schedule": {"sessionMinutes": SESSION_MINUTES, "sessionsPerWeek": 5,
                         "weeks": max(s_["actualWeek"] for s_ in sessions), "sessions": len(sessions),
                         "plannedMinutes": total_min, "sessionMinutesTotal": sum(s_["minutes"] for s_ in sessions)},
            "splitRule": "STUDY_3H.md (authoritative); cross-checked against the block durations in curriculum/WEEK_XX.md.",
            "warnings": warnings,
            "counts": {"contentWeeks": len(weeks), "days": len(days), "blocks": len(blocks), "sessions": len(sessions),
                       "questions": len(questions), "logAttempts": len(imp["attempts"]),
                       "weaknesses": len(imp["weaknesses"]), "reviews": len(imp["reviews"]),
                       "testCases": len(imp["testCases"]), "labTasks": len(lab_tasks),
                       "documents": 0, "lessons": len(seed.get("lessons", [])), "flashcards": len(seed.get("flashcards", [])),
                       "practiceTasks": len(seed.get("practice", {}).get("tasks", [])),
                       "speakingDrills": len(seed.get("speaking", []))},
        },
        "subjects": subjects, "weeks": weeks, "days": days, "blocks": blocks, "sessions": sessions,
        "questions": questions, "logImport": {"attempts": imp["attempts"], "weaknesses": imp["weaknesses"],
                                              "reviews": imp["reviews"], "testCases": imp["testCases"]},
        "originalLogMarkdown": read(log_path) if log_path else "",
        "gates": gates, "assessmentTargets": parse_assessment_targets(),
        "checkpoint": cp, "labTasks": lab_tasks, "documents": load_docs(), "sources": list_sources(),
        "lessons": seed.get("lessons", []), "flashcards": seed.get("flashcards", []),
        "practice": seed.get("practice", {"rules": [], "sites": [], "tasks": []}),
        "speaking": seed.get("speaking", []),
    }
    content["meta"]["counts"]["documents"] = len(content["documents"])
    extract_sources_text()
    out = ACADEMY / "data/content.js"
    out.write_text("/* Generated by tools/build_content.py — do not edit by hand. */\nwindow.BI_CONTENT = "
                   + json.dumps(content, ensure_ascii=False, separators=(",", ":")) + ";\n", encoding="utf-8")
    print(json.dumps(content["meta"]["counts"], indent=1))
    print("planned minutes:", total_min, "=", total_min / 60, "h; session minutes:", content["meta"]["schedule"]["sessionMinutesTotal"])
    print("checkpoint:", cp.get("studySessionId"), cp.get("blockId"), cp.get("lab"))
    print("data mode:", data_mode)
    print("warnings:", warnings or "none")


if __name__ == "__main__":
    main()
