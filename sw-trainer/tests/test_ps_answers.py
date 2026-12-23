"""Problem-solving model answers (subject "ps") and the binary-search model code (DS-4710) are real programs.

Every C program is built with gcc -std=c11 -Wall -Wextra -Werror and the undefined-behaviour and address sanitizers,
every Java program with javac, and both are run on each listed input; the printed output must match exactly.
The code checked here is the code the app shows: the test also finds it inside the model answer in
data/question_seed.json. Run: python3 -m unittest tests/test_ps_answers.py   (skipped without gcc or a JDK)
"""
import importlib.util
import json
import shutil
import subprocess
import tempfile
import unittest
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent


def load_v8():
    spec = importlib.util.spec_from_file_location("seed_v8", ROOT / "tools" / "seed_v8.py")
    mod = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(mod)
    return mod


def normalise(out):
    return "\n".join(line.rstrip() for line in out.strip().splitlines())


@unittest.skipUnless(shutil.which("gcc") and shutil.which("javac") and shutil.which("java"), "needs gcc and a JDK")
class ProblemSolvingAnswers(unittest.TestCase):
    def test_every_program_prints_the_expected_output(self):
        checks = load_v8().code_checks()
        self.assertGreaterEqual(len(checks), 13)
        with tempfile.TemporaryDirectory() as tmp:
            for qid, programs in sorted(checks.items()):
                for lang, src, tests in programs:
                    work = Path(tmp) / (qid + "-" + lang)
                    work.mkdir()
                    if lang == "c":
                        (work / "main.c").write_text(src, encoding="utf-8")
                        build = subprocess.run(["gcc", "-std=c11", "-Wall", "-Wextra", "-Werror", "-fsanitize=undefined,address",
                                                "-o", str(work / "prog"), str(work / "main.c")], capture_output=True, text=True)
                        run = [str(work / "prog")]
                    else:
                        (work / "Main.java").write_text(src, encoding="utf-8")
                        build = subprocess.run(["javac", "-d", str(work), str(work / "Main.java")], capture_output=True, text=True)
                        run = ["java", "-cp", str(work), "Main"]
                    self.assertEqual(build.returncode, 0, "%s %s does not build:\n%s" % (qid, lang, build.stderr))
                    for stdin, expected in tests:
                        out = subprocess.run(run, input=stdin + "\n", capture_output=True, text=True, timeout=30)
                        self.assertEqual(out.returncode, 0, "%s %s exit code on %r: %s" % (qid, lang, stdin, out.stderr))
                        self.assertEqual(normalise(out.stdout), expected, "%s %s on input %r" % (qid, lang, stdin))

    def test_the_app_shows_the_tested_code(self):
        seed = json.loads((ROOT / "data" / "question_seed.json").read_text(encoding="utf-8"))
        by_id = {x["id"]: x for x in seed["questions"]}
        for qid, programs in load_v8().code_checks().items():
            if not qid.startswith("PS-"):
                continue
            model = by_id[qid]["modelEn"]
            for lang, src, _ in programs:
                self.assertIn(src.rstrip(), model, "%s: the %s code in the model answer is not the tested code" % (qid, lang))
        # DS-4710 shows the function only; it must be the same function the test runs
        fn = load_v8().DSA.PROGRAMS["DS-4710"][1].split("int main")[0].replace("#include <stdio.h>\n\n", "").strip()
        self.assertIn(fn, by_id["DS-4710"]["modelEn"])


if __name__ == "__main__":
    unittest.main()
