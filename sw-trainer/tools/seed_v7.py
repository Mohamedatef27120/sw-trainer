"""SW Trainer content v7 (2026-12-18): C and C++ for the ITI admission exam and technical interview.

The learner asked for C/C++ preparation on 2026-12-18. ITI's brochure lists two MaharaTech courses that applicants
are expected to have reviewed before the interview ("C Programming From Basics to Mastery" and "Mastering
Object-Oriented Programming (OOP) using C++"), so the set follows their chapters. Data lives in tools/v7/:

- cpp_code.py  — the code of every output question, with the output that tests/test_cpp_answers.py reproduces by
                 compiling and running it (gcc -std=c11 / g++ -std=c++17, with the undefined-behaviour and address
                 sanitizers); "Compilation error" answers are checked against the compiler's message.
- cpp_mcq.py   — the options and explanations for those questions, plus questions without code.
- cpp_learn.py — interview (written) questions, 13 lessons and 29 flashcards.

Everything sits on content days 36-55, next to the Java weeks, and adds no study hours. Java stays the language of
the automation track. The items are written for SW Trainer and are not ITI questions.
Loaded by seed_bank.py; question version "seed-7"; ids encode the content day (CP-4202 = day 42).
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


V5 = _load(HERE / "seed_v5.py", "seed_v5_for_v7")
CODE = _load(HERE / "v7" / "cpp_code.py", "v7_cpp_code").CODE
MCQ = _load(HERE / "v7" / "cpp_mcq.py", "v7_cpp_mcq")
LEARN = _load(HERE / "v7" / "cpp_learn.py", "v7_cpp_learn")

SOURCE_CODE = ("Authored for SW Trainer — the answer is the real result of compiling and running the code with gcc/g++ "
               "(tests/test_cpp_answers.py). Topics follow ITI's pre-interview MaharaTech courses; not an ITI question.")
SOURCE_TEXT = ("Authored for SW Trainer — C11 / C++17 rules; topics follow ITI's pre-interview MaharaTech courses "
               "(outlines checked 2026-12-18). Not an ITI question.")
HEADERS = {"c": ("C", "c", "stdio.h, string.h and stdlib.h are included"),
           "cpp": ("C++", "cpp", "iostream, string and cstring are included, with using namespace std")}
CHAPTERS = [  # (first day, label)
    (36, "C · getting started, types and modifiers (MaharaTech C, CH01/CH08)"),
    (37, "C · operators (MaharaTech C, CH02)"),
    (38, "C · decision making (MaharaTech C, CH03)"),
    (39, "C · loops (MaharaTech C, CH04)"),
    (40, "C · functions and storage classes (MaharaTech C, CH05/CH08)"),
    (41, "C · arrays and strings (MaharaTech C, CH06)"),
    (42, "C · pointers (MaharaTech C, CH07)"),
    (44, "C · structures, unions and enums (MaharaTech C, CH09)"),
    (45, "C · preprocessor and the build (MaharaTech C, CH10)"),
    (46, "C · dynamic memory (MaharaTech C, CH11)"),
    (47, "C++ · from C to C++ (MaharaTech OOP, CH01-CH02)"),
    (48, "C++ · classes and objects (MaharaTech OOP, CH02-CH03)"),
    (50, "C++ · operator overloading (MaharaTech OOP, CH04)"),
    (51, "C++ · relations between classes (MaharaTech OOP, CH05)"),
    (52, "C++ · inheritance and polymorphism (MaharaTech OOP, CH06-CH08)"),
]
COMPILE_ERROR = "Compilation error"
AR_NOTE = {"c": "مكتبات stdio.h وstring.h وstdlib.h متضافة", "cpp": "مكتبات iostream وstring وcstring متضافة، ومعاها using namespace std"}


def day_of(qid):
    return int(qid[3:5])


def chapter_of(day):
    return [label for first, label in CHAPTERS if first <= day][-1]


def positions(n):
    """Balanced answer letters in a fixed pseudo-random order, so no letter is favoured."""
    letters = list("ABCD" * ((n + 3) // 4))[:n]
    random.Random(7).shuffle(letters)
    return letters


def shown_answer(expected):
    return COMPILE_ERROR if expected.startswith(COMPILE_ERROR + ":") else expected


def code_block(qid):
    lang, code, _ = CODE[qid]
    return "```" + HEADERS[lang][1] + "\n" + code + "\n```"


def build(q, kp, opts):
    items = sorted(MCQ.CODE_ITEMS + MCQ.CONCEPT_ITEMS, key=lambda it: it["id"])
    assert set(CODE) == {it["id"] for it in MCQ.CODE_ITEMS}, "every snippet needs exactly one question"
    questions = []
    for it, pos in zip(items, positions(len(items))):
        assert len(it["options"]) == 4 and len(set(it["options"])) == 4, it["id"]
        options, letter = V5.place(it["options"], pos)
        day = day_of(it["id"])
        if it["id"] in CODE:
            lang, code, expected = CODE[it["id"]]
            assert it["options"][0] == shown_answer(expected), (it["id"], it["options"][0], expected)
            name, _, note = HEADERS[lang]
            en = "What is the result of compiling and running this %s program? (%s.)\n%s" % (name, note, code_block(it["id"]))
            ar = "إيه نتيجة الـcompile والتشغيل للبرنامج اللي فوق؟ (%s)" % AR_NOTE[lang]
            source = SOURCE_CODE
        else:
            en, ar, source = it["en"], it["ar"], SOURCE_TEXT
        questions.append(q(it["id"], "cpp", it["topic"], day, "mcq", it["difficulty"], en, ar,
                           "%s — %s" % (letter, it["why_en"]), "الإجابة %s. %s" % (letter, it["why_ar"]),
                           options=opts(*options), correct=letter, source=source, chapter=chapter_of(day)))
    for it in LEARN.WRITTEN:
        questions.append(q(it["id"], "cpp", it["topic"], it["day"], "written", it["difficulty"], it["en"], it["ar"],
                           it["model_en"], it["explain_ar"], key=it["key"], hint=it["hint"], source=SOURCE_TEXT, chapter=it["chapter"]))
    ids = [x["id"] for x in questions]
    assert len(ids) == len(set(ids)), "duplicate C/C++ ids"
    for x in questions:
        assert 36 <= x["contentDay"] <= 55, x["id"]
    return questions


def lessons():
    known = {it["id"] for it in MCQ.CODE_ITEMS + MCQ.CONCEPT_ITEMS + LEARN.WRITTEN}
    for les in LEARN.LESSONS:
        assert les["subject"] == "cpp" and all(36 <= d <= 55 for d in les["contentDays"]), les["id"]
        assert set(les["relatedQuestions"]) <= known, (les["id"], set(les["relatedQuestions"]) - known)
    covered = {qid for les in LEARN.LESSONS for qid in les["relatedQuestions"]}
    assert covered == known, ("questions without a lesson", known - covered)
    return [dict(les) for les in LEARN.LESSONS]


def flashcards():
    """[(front, back, Arabic note, topic)] and their curriculum days, in the same order."""
    cards = [(f, b, a, "cpp") for f, b, a, _ in LEARN.FLASHCARDS]
    days = [d for *_, d in LEARN.FLASHCARDS]
    assert all(36 <= d <= 55 for d in days)
    return cards, days


def code_checks():
    return dict(CODE)
