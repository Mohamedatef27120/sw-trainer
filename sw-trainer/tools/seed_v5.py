"""Question set v5 for SW Trainer (2026-12-17): the gaps named in the 68/100 review.

Contents (data modules live in tools/v5/):
- ctfl_ch1_3.py, ctfl_ch4_6.py — 137 exam-style CTFL v4.0.1 MCQs, spread over the 64 learning
  objectives so that the bank holds four full mock exams with the official chapter mix
  (8/6/4/11/9/2 questions for chapters 1-6). Each item carries its learning objective and K-level.
- aptitude.py, english.py — 40 + 40 general practice MCQs for the first ITI admission stage
  ("IQ & English"). ITI does not publish that test, so they are labelled general practice.
  Aptitude answers are re-computed in code; English items avoid usage that varies.
- genai.py — 28 CT-GenAI items mapped to the syllabus learning objectives (days 76-80), plus
  LO_MAP for the four older GenAI questions.
- gaps.py — one question for each curriculum day that had none (Java MCQ answers are checked by
  compiling and running the snippets in tests/test_java_answers.py).
- lessons.py — lessons for weeks 4-11 and 16-18, which had none.
- english_comm.py — 8 English writing tasks (normal answer + chat feedback flow, with an English
  writing rubric note) and 10 timed speaking drills with a self-checklist.

Rules kept here:
- Facts come from the CTFL v4.0.1 syllabus (2024-09-15), checked on 2026-12-17. The items are
  written for SW Trainer and are not ISTQB sample questions.
- Every K3 item whose answer is a number, a set or an order is re-computed below (check_ctfl);
  the build stops if an answer key disagrees with the computation.
- Nothing here describes ShopLab or its seeded defects.

Imported by seed_bank.py; question version "seed-5"; ids encode the curriculum day.
"""
import importlib.util
from pathlib import Path

HERE = Path(__file__).resolve().parent

SRC_CTFL = ("Authored for SW Trainer — exam-style item written from CTFL v4.0.1 (2024-09-15), {lo} ({k}); "
            "syllabus text checked 2026-12-17. Not an ISTQB sample question.")
DIFFICULTY = {1: "Beginner", 2: "Intermediate", 3: "Advanced"}
LETTERS = "ABCD"


def _load(name):
    spec = importlib.util.spec_from_file_location("v5_" + name, HERE / "v5" / (name + ".py"))
    mod = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(mod)
    return mod


def place(options, pos):
    """Return (options in final order, correct letter). pos 'B' moves options[0] to B; '=C' keeps the order."""
    options = list(options)
    assert len(options) == 4 and len(set(options)) == 4, options
    if pos.startswith("="):
        letter = pos[1]
    else:
        letter = pos
        correct = options.pop(0)
        options.insert(LETTERS.index(letter), correct)
    assert letter in LETTERS, pos
    return options, letter


def ctfl_question(q, opts, it):
    options, letter = place(it["options"], it["pos"])
    k = "K%d" % it["k"]
    section = it["lo"][3:].rsplit(".", 1)[0]          # FL-4.2.2 -> 4.2
    d = q(it["id"], "ctfl", it["topic"], it["day"], "mcq", DIFFICULTY[it["k"]], it["en"], it["ar"],
          "%s — %s" % (letter, it["why_en"]), "الإجابة %s. %s" % (letter, it["why_ar"]),
          options=opts(*options), correct=letter,
          rationale="CTFL v4.0.1 %s (%s)." % (it["lo"], k),
          source=SRC_CTFL.format(lo=it["lo"], k=k),
          chapter="CTFL %s · %s (%s)" % (section, it["lo"], k))
    d["lo"] = it["lo"]
    d["kLevel"] = k
    return d


# ---------------------------------------------------------------------- answer-key checks for K3 items
def _answer(by_id, qid):
    x = by_id[qid]
    return next(o["text"] for o in x["options"] if o["id"] == x["correct"])


def _pct(n, d):
    v = 100.0 * n / d
    return ("%d%%" % v) if v == int(v) else ("%.1f%%" % v)


def check_ctfl(questions):
    by_id = {x["id"]: x for x in questions}
    a = lambda qid: _answer(by_id, qid)

    # 4.2.1 equivalence partitioning
    fare = [(-10 ** 9, -1), (0, 17), (18, 64), (65, 120), (121, 10 ** 9)]
    assert a("CT-607") == str(len(fare))
    hit = {i for v in (5, 30, 45, 70) for i, (lo, hi) in enumerate(fare) if lo <= v <= hi}
    assert a("CT-608") == _pct(len(hit), len(fare))
    assert a("CT-609") == str(max(3, 2))
    code_len = [(1, 5), (6, 10), (11, 10 ** 9)]
    best = []
    for o in by_id["CT-610"]["options"]:
        vals = [int(v) for v in o["text"].split(",")]
        covered = {i for v in vals for i, (lo, hi) in enumerate(code_len) if lo <= v <= hi}
        if len(covered) == len(code_len):
            best.append((len(vals), o["text"]))
    best.sort()
    assert best[0][0] < best[1][0] and a("CT-610") == best[0][1], best

    # 4.2.2 boundary value analysis (valid partition [lo, hi], unbounded invalid partitions)
    def bva2(lo, hi):
        return {lo - 1, lo, hi, hi + 1}

    def bva3(lo, hi):
        return {n for b in bva2(lo, hi) for n in (b - 1, b, b + 1)}
    assert {int(v) for v in a("CT-611").split(",")} == bva2(16, 30)
    assert {int(v) for v in a("CT-612").split(",")} == {29, 30, 31}
    items = bva2(1, 50)
    assert a("CT-613") == _pct(len(items & {0, 1, 25, 50}), len(items))
    spec_fee = lambda amt: not (amt <= 100)
    impl_fee = lambda amt: not (amt == 100)
    only3 = bva3(-10 ** 9, 100) - bva2(-10 ** 9, 100)          # partition "≤100" vs "≥101": boundaries 100/101
    only3 = {v for v in only3 if 0 <= v < 10 ** 6}
    revealing = sorted(v for v in only3 if spec_fee(v) != impl_fee(v))
    assert revealing == [99] and a("CT-614") == "99", revealing
    assert not any(spec_fee(v) != impl_fee(v) for v in (100, 101))   # 2-value items miss it

    # 4.2.3 decision tables
    assert a("CT-703") == str(2 ** 3)
    assert a("CT-704") == _pct(3, 8 - 2)

    # 4.2.4 state transitions
    flow = {("Draft", "submit"): "Review", ("Review", "reject"): "Draft", ("Review", "approve"): "Approved",
            ("Approved", "publish"): "Published", ("Published", "withdraw"): "Draft"}
    states = {"Draft", "Review", "Approved", "Published"}
    events = {e for _, e in flow}

    def run(seq):
        s, seen, used = "Draft", {"Draft"}, set()
        for e in seq:
            nxt = flow.get((s, e))
            assert nxt, (s, e)
            used.add((s, e))
            s = nxt
            seen.add(s)
        return seen, used
    _, used = run(["submit", "reject", "submit", "approve", "publish", "withdraw"])
    assert used == set(flow) and a("CT-802") == "1"
    fits = [o["text"] for o in by_id["CT-803"]["options"]
            if (lambda r: r[0] == states and r[1] != set(flow))(run([e.strip() for e in o["text"].split(",")]))]
    assert fits == [a("CT-803")], fits
    assert a("CT-804") == str(len(states) * len(events))

    # 4.3 statement / branch coverage, by brute force over small inputs
    def branch_outcomes(x):
        return {("d1", x > 10), ("d2", x < 0)}
    from itertools import combinations
    need = {("d1", True), ("d1", False), ("d2", True), ("d2", False)}
    xs = range(-3, 14)
    min_tests = next(n for n in range(1, 5) if any(set().union(*map(branch_outcomes, c)) >= need for c in combinations(xs, n)))
    assert a("CT-906") == str(min_tests) == "2"
    stmt_min = next(n for n in range(1, 3) if any(any(v > 0 for v in c) for c in combinations(range(-2, 3), n)))
    branch_min = next(n for n in range(1, 3) if any({v > 0 for v in c} == {True, False} for c in combinations(range(-2, 3), n)))
    assert a("CT-904") == "Statement: %d; branch: %d" % (stmt_min, branch_min)

    # 5.1.4 estimation
    e = (4 + 4 * 7 + 16) / 6
    sd = (16 - 4) / 6
    assert a("CT-1111") == "E = %d, SD = %d" % (e, sd) and e == 8 and sd == 2
    assert a("CT-1112") == "%d person-days" % (800 * 1 / 4)

    # 5.1.5 prioritisation: a prerequisite takes on the priority of the test that needs it
    prio = {"TC1": 3, "TC2": 1, "TC3": 2, "TC4": 1}
    eff = dict(prio, TC1=min(prio["TC1"], prio["TC2"]))
    good = []
    for o in by_id["CT-1113"]["options"]:
        seq = [s.strip() for s in o["text"].split(",")]
        ok_dep = seq.index("TC1") < seq.index("TC2")
        ok_prio = all(eff[seq[i]] <= eff[seq[i + 1]] for i in range(len(seq) - 1))
        if ok_dep and ok_prio:
            good.append(o["text"])
    assert good == [a("CT-1113")], good
    cover = {"T1": set(range(1, 6)), "T2": set(range(5, 9)), "T3": set(range(1, 5))}
    first = max(cover, key=lambda t: len(cover[t]))
    second = max((t for t in cover if t != first), key=lambda t: len(cover[t] - cover[first]))
    assert first == "T1" and a("CT-1114").startswith(second + ",")

    # 5.2 risk level = likelihood x impact
    risks = {"R1": 4 * 2, "R2": 2 * 5, "R3": 3 * 3}
    assert a("CT-1205") == ", ".join(sorted(risks, key=lambda r: -risks[r]))
    return True


SRC_APT = ("Authored for SW Trainer — general aptitude practice. ITI does not publish its IQ & English test; "
           "this is not an ITI question. Answer re-computed in tools/v5/aptitude.py.")
SRC_ENG = ("Authored for SW Trainer — general English practice (grammar, vocabulary, reading). ITI does not publish "
           "its IQ & English test; this is not an ITI question.")
ADMISSION_DAY = 97      # curriculum day 97: "IQ/English practice: timed reasoning, comprehension and grammar"


def admission_question(q, opts, it, subject):
    options, letter = place(it["options"], it["pos"])
    src, chapter = (SRC_APT, "Admission practice · IQ & problem solving") if subject == "aptitude" else (SRC_ENG, "Admission practice · English")
    d = q(it["id"], subject, it["topic"], ADMISSION_DAY, "mcq", it["difficulty"], it["en"], it["ar"],
          "%s — %s" % (letter, it["why_en"]), "الإجابة %s. %s" % (letter, it["why_ar"]),
          options=opts(*options), correct=letter, rationale="General practice, not an ITI question.",
          source=src, chapter=chapter)
    if subject == "aptitude":
        shown = next(o["text"] for o in d["options"] if o["id"] == letter)
        assert shown == it["answer"], (it["id"], shown, it["answer"])
    return d


SRC_GENAI = ("Authored for SW Trainer — exam-style item written from the ISTQB CT-GenAI syllabus (v1.0 text, checked "
             "2026-12-17; the v1.1 release notes of 2026-04-27 renumber, add or remove no learning objective, checked 2026-12-19), "
             "{lo} ({k}). Not an ISTQB sample question.")


def genai_question(q, opts, it, chapters):
    options, letter = place(it["options"], it["pos"])
    k = "K%d" % it["k"]
    ch = int(it["lo"].split("-")[1].split(".")[0])
    d = q(it["id"], "genai", it["topic"], it["day"], "mcq", DIFFICULTY[it["k"]], it["en"], it["ar"],
          "%s — %s" % (letter, it["why_en"]), "الإجابة %s. %s" % (letter, it["why_ar"]),
          options=opts(*options), correct=letter, rationale="CT-GenAI %s (%s) — chapter %d: %s." % (it["lo"], k, ch, chapters[ch]),
          source=SRC_GENAI.format(lo=it["lo"], k=k), chapter="CT-GenAI ch.%d · %s (%s)" % (ch, it["lo"], k))
    d["lo"] = it["lo"]
    d["kLevel"] = k
    return d


def written_question(q, kp, it):
    keys = [kp(*k) if isinstance(k, tuple) else k for k in it["key"]]
    return q(it["id"], it["subject"], it["topic"], it["day"], "written", it["difficulty"], it["en"], it["ar"],
             it["model_en"], it["explain_ar"], key=keys, hint=it.get("hint", ""), source=it["source"], chapter=it["chapter"])


def gap_mcq(q, opts, it, java):
    options, letter = place(it["options"], it["pos"])
    d = q(it["id"], it["subject"], it["topic"], it["day"], "mcq", it["difficulty"], it["en"], it["ar"],
          "%s — %s" % (letter, it["why_en"]), "الإجابة %s. %s" % (letter, it["why_ar"]),
          options=opts(*options), correct=letter, source=it["source"], chapter=it["chapter"])
    if it["id"] in java:
        shown = next(o["text"] for o in d["options"] if o["id"] == letter)
        assert shown == java[it["id"]][1], (it["id"], shown, java[it["id"]][1])
    return d


def build(q, kp, opts):
    items = _load("ctfl_ch1_3").ITEMS + _load("ctfl_ch4_6").ITEMS
    questions = [ctfl_question(q, opts, it) for it in items]
    check_ctfl(questions)
    questions += [admission_question(q, opts, it, "aptitude") for it in _load("aptitude").ITEMS]
    questions += [admission_question(q, opts, it, "english") for it in _load("english").ITEMS]
    genai = _load("genai")
    questions += [genai_question(q, opts, it, genai.CHAPTERS) for it in genai.ITEMS]
    inj = genai.INJECTION
    injq = written_question(q, kp, dict(inj, subject="genai", source="Authored for SW Trainer — OWASP Top 10 for LLM Applications 2025, LLM01 Prompt Injection; course rule: treat documents as data",
                                        chapter="CT-GenAI ch.3 · prompt injection (OWASP LLM01)"))
    questions.append(injq)
    gaps = _load("gaps")
    for it in gaps.ITEMS:
        questions.append(written_question(q, kp, it) if it["kind"] == "written" else gap_mcq(q, opts, it, gaps.JAVA))
    comm = _load("english_comm")
    for it in comm.WRITING:
        w = written_question(q, kp, dict(it, subject="english", source=comm.SRC, chapter="English · writing"))
        w["rubricNote"] = comm.RUBRIC_NOTE
        questions.append(w)
    return questions


def speaking_drills():
    drills = _load("english_comm").DRILLS
    ids = [d["id"] for d in drills]
    assert len(ids) == len(set(ids)), "duplicate drill ids"
    for d in drills:
        assert d["titleEn"] and d["titleAr"] and d["promptEn"] and d["promptAr"] and 10 <= d["prepSec"] <= 120 and 30 <= d["speakSec"] <= 180, d["id"]
        assert len(d["checklist"]) >= 6 and all(c["en"] and c["ar"] for c in d["checklist"]), d["id"]
    return drills


def lessons():
    mod = _load("lessons")
    return mod.LESSONS, mod.DAY_ADDITIONS


def lo_map():
    return _load("genai").LO_MAP


def java_checks():
    return _load("gaps").JAVA
