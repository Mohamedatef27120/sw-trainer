"""C and C++ questions: compile and run each snippet and compare the result with the marked option.

Run: python3 -m unittest tests/test_cpp_answers.py   (skipped when gcc and g++ are not installed)

- The snippets live in tools/v7/cpp_code.py; the marked options come from data/question_seed.json.
- Output questions: the program's printed output (trailing spaces trimmed) must equal the marked option.
- "Compilation error" questions: the compiler must refuse the code with the expected message.
- Programs are built with the undefined-behaviour and address sanitizers when the compiler supports them, so a
  snippet whose output depends on undefined behaviour fails here instead of teaching a wrong rule.
- The code examples in the C/C++ lessons are checked the same way against the "prints:" note in their comment.
"""
import importlib.util
import json
import os
import re
import shutil
import subprocess
import tempfile
import unittest
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
HEAD = {"c": "#include <stdio.h>\n#include <string.h>\n#include <stdlib.h>\n\n",
        "cpp": "#include <iostream>\n#include <string>\n#include <cstring>\nusing namespace std;\n\n"}
COMPILER = {"c": ["gcc", "-std=c11", "-w"], "cpp": ["g++", "-std=c++17", "-w"]}
SANITIZE = ["-fsanitize=undefined,address", "-fno-omit-frame-pointer"]
ENV = dict(os.environ, UBSAN_OPTIONS="halt_on_error=1", ASAN_OPTIONS="detect_leaks=1")


def load_code():
    spec = importlib.util.spec_from_file_location("v7_cpp_code", ROOT / "tools" / "v7" / "cpp_code.py")
    mod = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(mod)
    return mod.CODE


def sanitizers_work():
    with tempfile.TemporaryDirectory() as tmp:
        src = Path(tmp) / "t.c"
        src.write_text("int main(void) { return 0; }\n")
        c = subprocess.run(["gcc", *SANITIZE, str(src), "-o", str(Path(tmp) / "t")], capture_output=True, text=True)
        return c.returncode == 0 and subprocess.run([str(Path(tmp) / "t")], env=ENV).returncode == 0


def build_and_run(lang, code, sanitize):
    """Returns (compiled, compiler stderr, exit code, stdout, stderr)."""
    with tempfile.TemporaryDirectory() as tmp:
        src = Path(tmp) / ("prog." + lang)
        exe = Path(tmp) / "prog"
        src.write_text(HEAD[lang] + code + "\n", encoding="utf-8")
        c = subprocess.run(COMPILER[lang] + (SANITIZE if sanitize else []) + [str(src), "-o", str(exe)],
                           capture_output=True, text=True, timeout=180)
        if c.returncode != 0:
            return False, c.stderr, None, "", ""
        r = subprocess.run([str(exe)], capture_output=True, text=True, timeout=60, env=ENV)
        return True, c.stderr, r.returncode, r.stdout.rstrip(), r.stderr


@unittest.skipUnless(shutil.which("gcc") and shutil.which("g++"), "gcc/g++ not installed")
class CppAnswers(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.sanitize = sanitizers_work()
        seed = json.loads((ROOT / "data" / "question_seed.json").read_text(encoding="utf-8"))
        cls.by_id = {q["id"]: q for q in seed["questions"]}
        cls.lessons = [les for les in seed["lessons"] if les["subject"] == "cpp"]

    def test_each_snippet_gives_the_marked_answer(self):
        code = load_code()
        self.assertGreaterEqual(len(code), 80)
        with ThreadPoolExecutor(max_workers=max(2, os.cpu_count() or 2)) as pool:
            results = dict(zip(code, pool.map(lambda item: build_and_run(item[0], item[1], self.sanitize),
                                               [(lang, src) for lang, src, _ in code.values()])))
        errors = 0
        for qid, (lang, src, expected) in code.items():
            with self.subTest(qid=qid):
                q = self.by_id[qid]
                self.assertEqual(q["subject"], "cpp")
                self.assertIn(src, q["promptEn"], "the question shows the code that is tested")
                marked = next(o["text"] for o in q["options"] if o["id"] == q["correct"])
                compiled, cerr, rc, out, err = results[qid]
                if expected.startswith("Compilation error:"):
                    errors += 1
                    self.assertEqual(marked, "Compilation error")
                    self.assertFalse(compiled, "expected the compiler to refuse this code")
                    self.assertIn(expected.split(": ", 1)[1], cerr)
                else:
                    self.assertEqual(marked, expected)
                    self.assertTrue(compiled, cerr)
                    self.assertEqual(rc, 0, err)
                    self.assertEqual(err.strip(), "", "sanitizer or runtime message")
                    self.assertEqual(out, expected)
        self.assertGreaterEqual(errors, 5)

    def test_lesson_examples_print_what_their_comment_says(self):
        checked = 0
        for les in self.lessons:
            m = re.search(r"```(c|cpp)\n(.*?)\n```", les["example"], re.S)
            with self.subTest(lesson=les["id"]):
                self.assertTrue(m, "every C/C++ lesson has a code example")
                lang, src = m.group(1), m.group(2)
                note = re.search(r"prints: (.*?)(?:, not .*?)?(?: \*/)?$", src, re.M)
                self.assertTrue(note, "the example says what it prints")
                compiled, cerr, rc, out, err = build_and_run(lang, src, self.sanitize)
                self.assertTrue(compiled, cerr)
                self.assertEqual((rc, err.strip()), (0, ""))
                self.assertEqual(out, note.group(1).strip())
                checked += 1
        self.assertGreaterEqual(checked, 12)


if __name__ == "__main__":
    unittest.main()
