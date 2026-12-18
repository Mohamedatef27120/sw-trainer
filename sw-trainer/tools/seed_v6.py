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


def build(q, kp, opts):
    questions = [V5.ctfl_question(q, opts, it) for it in MORE.ITEMS]
    check_more(questions)
    return questions


def tags():
    """{question id: (learning objective, K-level)} for CTFL items written before v5."""
    return dict(MORE.TAGS)
