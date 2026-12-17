"""Java output questions: compile and run each snippet and compare the output with the marked option.

Run: python3 -m unittest tests/test_java_answers.py   (skipped when no JDK is installed)
The snippets live in tools/v5/gaps.py (JAVA); the marked options come from data/question_seed.json.
"""
import importlib.util
import json
import re
import shutil
import subprocess
import tempfile
import unittest
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent


def load_snippets():
    spec = importlib.util.spec_from_file_location("v5_gaps", ROOT / "tools" / "v5" / "gaps.py")
    mod = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(mod)
    return mod.JAVA


def program(snippet):
    """Wrap a question's snippet in a runnable class. Code before '// in main:' is either top-level types
    (classes/interfaces) or static members of the class; the rest is the body of main."""
    if "// in main:" in snippet:
        members, body = snippet.split("// in main:", 1)
    else:
        members, body = "", snippet
    top_level = bool(re.search(r"^\s*(class|interface)\b", members, re.M))
    return ("import java.math.*;\n" + (members if top_level else "") +
            "\npublic class Snippet {\n" + ("" if top_level else members) +
            "\n  public static void main(String[] args) {\n" + body + "\n  }\n}\n")


@unittest.skipUnless(shutil.which("javac") and shutil.which("java"), "no JDK installed")
class JavaAnswers(unittest.TestCase):
    def test_each_snippet_prints_the_marked_option(self):
        seed = json.loads((ROOT / "data" / "question_seed.json").read_text(encoding="utf-8"))
        by_id = {q["id"]: q for q in seed["questions"]}
        snippets = load_snippets()
        self.assertGreaterEqual(len(snippets), 4)
        for qid, (snippet, expected) in snippets.items():
            with self.subTest(qid=qid), tempfile.TemporaryDirectory() as tmp:
                q = by_id[qid]
                marked = next(o["text"] for o in q["options"] if o["id"] == q["correct"])
                self.assertEqual(marked, expected)
                self.assertIn(snippet, q["promptEn"], "the prompt shows the same code that is tested")
                (Path(tmp) / "Snippet.java").write_text(program(snippet), encoding="utf-8")
                c = subprocess.run(["javac", "Snippet.java"], cwd=tmp, capture_output=True, text=True, timeout=120)
                self.assertEqual(c.returncode, 0, c.stderr)
                r = subprocess.run(["java", "-cp", tmp, "Snippet"], cwd=tmp, capture_output=True, text=True, timeout=60)
                self.assertEqual(r.returncode, 0, r.stderr)
                self.assertEqual(r.stdout.strip(), expected)


if __name__ == "__main__":
    unittest.main()
