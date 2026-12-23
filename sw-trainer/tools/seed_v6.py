"""SW Trainer content v6 (2026-12-18): CTFL items and tags so that four unseen full mocks can follow the official
mix per chapter AND per K-level. Loaded by seed_bank.py; data lives in tools/v6/.

- 16 new CTFL v4.0.1 MCQs (tools/v6/ctfl_more.py), built with the v5 helpers; K3 answers are re-computed here.
- Learning objective + K-level for the 23 CTFL items written before v5 (K-level = the LO's K-level).
"""
import importlib.util
from pathlib import Path

HERE = Path(__file__).resolve().parent


def _load(path, name):
    spec = importlib.util.spec_from_file_location(name, path)
    mod = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(mod)
    return mod


V5 = _load(HERE / "seed_v5.py", "seed_v5_for_v6")
MORE = _load(HERE / "v6" / "ctfl_more.py", "v6_ctfl_more")


def _answer(by_id, qid):
    x = by_id[qid]
    return next(o["text"] for o in x["options"] if o["id"] == x["correct"])


def check_more(questions):
    by_id = {x["id"]: x for x in questions}
    a = lambda qid: _answer(by_id, qid)
    # 5.1.4 three-point estimation: E = (a + 4m + b) / 6, SD = (b - a) / 6
    lo, m, hi = 6, 9, 18
    assert a("CT-1119") == "E = %d, SD = %d" % ((lo + 4 * m + hi) / 6, (hi - lo) / 6)
    # 5.1.4 ratio: development : test = 3 : 2
    assert a("CT-1120") == "%d person-days" % (600 * 2 / 3)
    # 5.1.5 a prerequisite runs first and takes on the priority of the test that needs it
    prio = {"TC-A": 2, "TC-B": 1, "TC-C": 3, "TC-D": 1}
    eff = dict(prio, **{"TC-C": min(prio["TC-C"], prio["TC-B"])})
    good = []
    for o in by_id["CT-1121"]["options"]:
        seq = [s.strip() for s in o["text"].split(",")]
        if seq.index("TC-C") < seq.index("TC-B") and all(eff[seq[i]] <= eff[seq[i + 1]] for i in range(3)):
            good.append(o["text"])
    assert good == [a("CT-1121")], good
    # 5.1.5 additional coverage: each step takes the test adding the most uncovered items (must be unique)
    cover = {"T1": {1, 2, 3, 4}, "T2": {3, 4, 5, 10}, "T3": {5, 6, 7, 8, 9}, "T4": {1, 9}}
    order, seen = [], set()
    while len(order) < len(cover):
        gains = {t: len(c - seen) for t, c in cover.items() if t not in order}
        best = max(gains.values())
        top = [t for t, g in gains.items() if g == best]
        assert len(top) == 1, ("tie", gains)
        order.append(top[0]); seen |= cover[top[0]]
    assert a("CT-1122") == ", ".join(order)
    return True


# Curriculum day on which each content flashcard's topic is taught (anchored on the questions of the same topic).
FLASHCARD_DAYS = {
    "FC-001": 1, "FC-002": 1, "FC-003": 1, "FC-004": 1, "FC-005": 1, "FC-006": 2, "FC-007": 3, "FC-008": 3, "FC-009": 4,
    "FC-010": 6, "FC-011": 6, "FC-012": 7, "FC-013": 9, "FC-014": 12, "FC-015": 12, "FC-016": 14, "FC-017": 2, "FC-018": 4,
    "FC-019": 21, "FC-020": 21, "FC-021": 22, "FC-022": 41, "FC-023": 42, "FC-024": 36, "FC-025": 41, "FC-026": 4, "FC-027": 1,
    "FC-028": 9, "FC-029": 9, "FC-030": 3, "FC-031": 56, "FC-032": 58, "FC-033": 56, "FC-034": 58, "FC-035": 61, "FC-036": 61,
    "FC-037": 59, "FC-038": 3, "FC-039": 9, "FC-040": 3, "FC-041": 1, "FC-042": 3, "FC-043": 1, "FC-044": 21, "FC-045": 24,
    "FC-046": 25, "FC-047": 27, "FC-048": 27, "FC-049": 29, "FC-050": 51, "FC-051": 52, "FC-052": 2, "FC-053": 3, "FC-054": 3,
    "FC-055": 4, "FC-056": 6, "FC-057": 21, "FC-058": 24, "FC-059": 22, "FC-060": 23, "FC-061": 25, "FC-062": 25, "FC-063": 24,
    "FC-064": 21, "FC-065": 25, "FC-066": 84, "FC-067": 4, "FC-068": 32, "FC-069": 14, "FC-070": 10, "FC-071": 10,
}


def flashcard_days():
    return dict(FLASHCARD_DAYS)


def build(q, kp, opts):
    questions = [V5.ctfl_question(q, opts, it) for it in MORE.ITEMS]
    check_more(questions)
    return questions


def tags():
    """{question id: (learning objective, K-level)} for CTFL items written before v5."""
    return dict(MORE.TAGS)
