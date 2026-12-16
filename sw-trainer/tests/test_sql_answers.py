"""Re-run every SQL answer in the question bank so expected results stay honest.

* Every question with a `solution` and an `expectedResult` is executed against a fresh
  in-memory copy of lab/sql_practice.sql (SQLite) and compared with the stored result.
* The numbers quoted in the v3 questions (LinkedIn post 2 corrections) are re-checked here.

Run from sw-trainer/:  python3 -m unittest tests/test_sql_answers.py
"""
import json
import sqlite3
import unittest
from datetime import date
from pathlib import Path

HERE = Path(__file__).resolve().parent
LAB_SQL = HERE.parent.parent / "lab" / "sql_practice.sql"
SEED = HERE.parent / "data" / "question_seed.json"


class Db:
    """In-memory SQLite database that closes itself (use with `with`)."""

    def __init__(self, script=None):
        self.c = sqlite3.connect(":memory:")
        self.c.executescript(LAB_SQL.read_text(encoding="utf-8") if script is None else script)

    def __enter__(self):
        return self.c

    def __exit__(self, *exc):
        self.c.close()


def run(c, sql):
    cur = c.execute(sql)
    return [d[0] for d in cur.description], [list(r) for r in cur.fetchall()]


def same(a, b):
    if isinstance(a, (int, float)) and isinstance(b, (int, float)):
        return abs(float(a) - float(b)) < 1e-9
    return a == b


class StoredSqlAnswers(unittest.TestCase):
    def test_every_solution_matches_its_expected_result(self):
        questions = json.loads(SEED.read_text(encoding="utf-8"))["questions"]
        checked = 0
        for q in questions:
            if not (q.get("solution") and q.get("expectedResult")):
                continue
            with self.subTest(q["id"]):
                with Db() as c:
                    header, rows = run(c, q["solution"])
                exp_header, exp_rows = q["expectedResult"][0], q["expectedResult"][1:]
                self.assertEqual([h.lower() for h in header], [h.lower() for h in exp_header])
                if "ORDER BY" not in q["solution"].upper():
                    rows, exp_rows = sorted(rows, key=repr), sorted(exp_rows, key=repr)
                self.assertEqual(len(rows), len(exp_rows), f"{q['id']}: row count")
                for got, exp in zip(rows, exp_rows):
                    self.assertTrue(all(same(g, e) for g, e in zip(got, exp)) and len(got) == len(exp),
                                    f"{q['id']}: {got} != {exp}")
                checked += 1
        self.assertGreaterEqual(checked, 13, "SQL notebook questions present")


class V3Claims(unittest.TestCase):
    """Numbers quoted in tools/seed_v3.py."""

    def test_union_vs_union_all(self):  # SQL-2201
        base = "SELECT product_id FROM order_items WHERE order_id = 101 {} SELECT product_id FROM order_items WHERE order_id = 103 ORDER BY product_id;"
        with Db() as c:
            self.assertEqual(run(c, base.format("UNION"))[1], [[1], [3]])
            self.assertEqual(run(c, base.format("UNION ALL"))[1], [[1], [3], [3]])

    def test_not_in_with_null_returns_nothing(self):  # SQL-2302, SQL-2502
        with Db() as c:
            self.assertEqual(run(c, "SELECT name FROM customers WHERE id NOT IN (SELECT customer_id FROM orders);")[1], [["Mona"]])
            self.assertEqual(run(c, "SELECT name FROM customers WHERE id NOT IN (SELECT customer_id FROM orders UNION ALL SELECT NULL);")[1], [])
            self.assertEqual(run(c, "SELECT c.name FROM customers c WHERE NOT EXISTS (SELECT 1 FROM orders o WHERE o.customer_id = c.id);")[1], [["Mona"]])
            self.assertEqual(run(c, "SELECT name FROM customers WHERE id IN (SELECT customer_id FROM orders UNION ALL SELECT NULL) ORDER BY id;")[1], [["Nour"], ["Ali"]])

    def test_self_join_example(self):  # SQL-2303 (setup from the question's example)
        q = next(x for x in json.loads(SEED.read_text(encoding="utf-8"))["questions"] if x["id"] == "SQL-2303")
        lines = [ln for ln in q["example"].splitlines() if ln.strip()]
        with Db("\n".join(lines[:-1])) as c:
            self.assertEqual(run(c, lines[-1])[1], [["Salma", "Hana"], ["Youssef", "Omar"]])

    def test_age_boundary_bug(self):  # SQL-2504
        dob, today = date(2008, 12, 20), date(2026, 12, 16)
        days = (today - dob).days
        self.assertEqual(days, 6570)
        self.assertEqual(days // 365, 18)
        true_age = today.year - dob.year - ((today.month, today.day) < (dob.month, dob.day))
        self.assertEqual(true_age, 17)
        early = [d for d in range(13, 25)
                 if (today - date(2008, 12, d)).days // 365 >= 18 and today.year - 2008 - ((12, 16) < (12, d)) < 18]
        self.assertEqual(early, [17, 18, 19, 20], "born 2008-12-17..20 are accepted early")
        with Db() as c:
            sqlite_row = run(c, "SELECT CAST((julianday('2026-12-16') - julianday('2008-12-20')) / 365 AS INTEGER), "
                                "(CAST(strftime('%Y','2026-12-16') AS INTEGER) - CAST(strftime('%Y','2008-12-20') AS INTEGER)) "
                                "- (strftime('%m-%d','2026-12-16') < strftime('%m-%d','2008-12-20'));")[1]
        self.assertEqual(sqlite_row, [[18, 17]])

    def test_sqlite_unique_allows_many_nulls(self):  # SQL-2105 (SQLite side; SQL Server side is documented)
        with Db("CREATE TABLE t(id INT, email TEXT UNIQUE); INSERT INTO t VALUES (1, NULL), (2, NULL), (3, 'a@x.test');") as c:
            self.assertEqual(run(c, "SELECT COUNT(*) FROM t WHERE email IS NULL;")[1], [[2]])
            with self.assertRaises(sqlite3.IntegrityError):
                c.execute("INSERT INTO t VALUES (4, 'a@x.test')")

    def test_source_review_claims(self):  # docs/SOURCE_REVIEW.md section 7
        with Db() as c:  # GROUP BY works without an aggregate (acts like DISTINCT)
            self.assertEqual(run(c, "SELECT status FROM orders GROUP BY status ORDER BY status;")[1], [["Cancelled"], ["Paid"], ["Pending"]])
        with Db("CREATE TABLE p(id INT, a TEXT, b TEXT); INSERT INTO p VALUES (1, 'x', 'y'); UPDATE p SET a = b, b = a;") as c:
            self.assertEqual(run(c, "SELECT a, b FROM p;")[1], [["y", "x"]], "standard SQL swaps with SET a = b, b = a")
        with Db("CREATE TABLE emp(id INT, name TEXT); INSERT INTO emp VALUES (1, 'Ali'), (2, 'Ali'), (3, 'Mona');"
                "CREATE TEMP TABLE t AS SELECT DISTINCT * FROM emp; DELETE FROM emp; INSERT INTO emp SELECT * FROM t;") as c:
            self.assertEqual(run(c, "SELECT COUNT(*) FROM emp WHERE name = 'Ali';")[1], [[2]], "DISTINCT * keeps rows whose ids differ")

    def test_running_total_card(self):  # FC "Running total"
        with Db() as c:
            rows = run(c, "SELECT SUM(quantity * unit_price) OVER (ORDER BY order_id, product_id), SUM(quantity * unit_price) OVER () "
                          "FROM order_items ORDER BY order_id, product_id;")[1]
        self.assertEqual(rows, [[90, 400], [105, 400], [355, 400], [400, 400]])


if __name__ == "__main__":
    unittest.main()
