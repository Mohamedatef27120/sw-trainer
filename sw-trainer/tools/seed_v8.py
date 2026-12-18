"""SW Trainer content v8 (2026-12-18): the gaps of the CTFL + ITI plan.

The learner's plan (CTFL v4 first, then ITI preparation from February to April) and the ITI posts they shared name
topics the bank lacked or barely covered. Data lives in tools/v8/:

- dsa.py  — data structures and algorithms (new subject "dsa"): 28 MCQs and 6 written questions. Traces are recomputed
            by tests/test_dsa_answers.py; the binary-search model code is compiled by tests/test_ps_answers.py.
- ps.py   — problem solving on paper (new subject "ps"): 12 exercises, each with a full C and a full Java model answer
            that tests/test_ps_answers.py compiles and runs on every test case.
- more.py — SQL relationships, index and view (6), the personal ITI interview (6, subject "capstone"), OOP vs procedural
            programming (1, "java"), IQ series and patterns (14, "aptitude"), English situations (10, "english").

All items are written for SW Trainer; none is an ITI question. Loaded by seed_bank.py; question version "seed-8".
"""
import importlib.util
import random
from pathlib import Path

HERE = Path(__file__).resolve().parent


def _load(path, name):
    spec = importlib.util.spec_from_file_location(name, path)
    mod = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(mod)
    return mod


V5 = _load(HERE / "seed_v5.py", "seed_v5_for_v8")
DSA = _load(HERE / "v8" / "dsa.py", "v8_dsa")
PS = _load(HERE / "v8" / "ps.py", "v8_ps")
MORE = _load(HERE / "v8" / "more.py", "v8_more")

SRC_DSA = ("Authored for SW Trainer from standard data-structures facts; every trace is recomputed by tests/test_dsa_answers.py. "
           "Topics follow the ITI posts the learner shared (2026-12-18); not an ITI question.")
SRC_PS = ("Authored for SW Trainer; the C and Java model answers are compiled and run on the listed inputs by tests/test_ps_answers.py. "
          "Problem names from the ITI posts the learner shared (2026-12-18); not an ITI question.")
SRC_SQL = "Authored for SW Trainer; the ITI posts the learner shared (2026-12-18) list these SQL terms; not an ITI question."
SRC_IQ = "Authored for SW Trainer; every answer is recomputed by tests/test_dsa_answers.py; not an ITI question."
SRC_EN = "Authored for SW Trainer from the ITI interview advice in the learner's posts (2026-12-18); not an ITI question."
SRC_JV = "Authored for SW Trainer; corrects a sample answer in one of the learner's ITI posts (2026-12-18)."


def day_of(qid):
    """Content day from the id: DS-4702 → 47, SQL-2506 → 25, IQ-9741 → 97."""
    return int(qid.split("-")[1][:2])


def positions(n, seed):
    letters = list("ABCD" * ((n + 3) // 4))[:n]
    random.Random(seed).shuffle(letters)
    return letters


def _mcqs(q, opts, items, subject, source, seed, chapter=""):
    out = []
    for it, pos in zip(items, positions(len(items), seed)):
        assert len(it["options"]) == 4 and len(set(it["options"])) == 4, it["id"]
        options, letter = V5.place(it["options"], pos)
        out.append(q(it["id"], subject, it["topic"], day_of(it["id"]), "mcq", it.get("difficulty", "Beginner"), it["en"], it["ar"],
                     "%s — %s" % (letter, it["why_en"]), "الإجابة %s. %s" % (letter, it["why_ar"]),
                     options=opts(*options), correct=letter, source=source, chapter=chapter))
    return out


def _written(q, kp, items, subject, source, chapter=""):
    return [q(it["id"], subject, it["topic"], it.get("day") or day_of(it["id"]), "written", it["difficulty"], it["en"], it["ar"],
              it["model_en"], it["explain_ar"], key=[kp(*k) for k in it["key"]], hint=it["hint"], source=it.get("source", source), chapter=chapter)
            for it in items]


def ps_example(it):
    rows = ["Input: %s → Output: %s" % (i.replace("\n", " / "), o.replace("\n", " / ")) for i, o in it["tests"][:3]]
    return "\n".join(rows)


def build(q, kp, opts):
    questions = []
    questions += _mcqs(q, opts, DSA.MCQ, "dsa", SRC_DSA, 8, "Data structures and algorithms")
    questions += _written(q, kp, DSA.WRITTEN, "dsa", SRC_DSA, "Data structures and algorithms")
    for it in PS.ITEMS:
        model = ("```c\n" + it["c"].rstrip() + "\n```\n\n```java\n" + it["java"].rstrip() + "\n```\n\n" + it["why_en"])
        questions.append(q(it["id"], "ps", it["topic"], day_of(it["id"]), "code", it["difficulty"], it["en"], it["ar"], model, it["why_ar"],
                           key=[kp(*k) for k in it["key"]], hint=it["hint"], example=ps_example(it), source=SRC_PS, chapter="Problem solving on paper"))
    questions += _mcqs(q, opts, MORE.SQL_MCQ, "sql", SRC_SQL, 9)
    questions += _written(q, kp, MORE.SQL_WRITTEN, "sql", SRC_SQL)
    questions += _written(q, kp, [dict(it, day=99) for it in MORE.HR_WRITTEN], "capstone", MORE.SRC_HR)
    questions += _written(q, kp, MORE.JAVA_WRITTEN, "java", SRC_JV)
    questions += _mcqs(q, opts, MORE.IQ_MCQ, "aptitude", SRC_IQ, 10)
    questions += _mcqs(q, opts, MORE.ENGLISH_MCQ, "english", SRC_EN, 11)
    ids = [x["id"] for x in questions]
    assert len(ids) == len(set(ids)), "duplicate v8 ids"
    for x in questions:
        assert 1 <= x["contentDay"] <= 100, x["id"]
    return questions


def code_checks():
    """Programs to compile and run: {id: [(language, source, [(stdin, expected stdout)])]}."""
    out = {}
    for it in PS.ITEMS:
        out[it["id"]] = [("c", it["c"], it["tests"]), ("java", it["java"], it["tests"])]
    for qid, (lang, src, tests) in DSA.PROGRAMS.items():
        out[qid] = [(lang, src, tests)]
    return out
