"""Data-structures traces and IQ series (content v8) are recomputed here, and the marked option must be the result.

Run: python3 -m unittest tests/test_dsa_answers.py
"""
import json
import unittest
from collections import deque
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent


def marked(qid):
    q = BY_ID[qid]
    return next(o["text"] for o in q["options"] if o["id"] == q["correct"])


BY_ID = {x["id"]: x for x in json.loads((ROOT / "data" / "question_seed.json").read_text(encoding="utf-8"))["questions"]}


def stack_trace(ops):
    s = []
    for op in ops:
        s.append(op) if isinstance(op, int) else s.pop()
    return s[-1]


def queue_trace(ops):
    q = deque()
    for op in ops:
        q.append(op) if isinstance(op, int) else q.popleft()
    return q[0]


def binary_search_compared(a, x):
    low, high, seen = 0, len(a) - 1, []
    while low <= high:
        mid = (low + high) // 2
        seen.append(a[mid])
        if a[mid] == x:
            break
        if a[mid] < x:
            low = mid + 1
        else:
            high = mid - 1
    return seen


def bubble_first_pass(a):
    a = list(a)
    for i in range(len(a) - 1):
        if a[i] > a[i + 1]:
            a[i], a[i + 1] = a[i + 1], a[i]
    return a


class Node:
    def __init__(self, key, left=None, right=None):
        self.key, self.left, self.right = key, left, right


def preorder(n):
    return [] if n is None else [n.key] + preorder(n.left) + preorder(n.right)


def inorder(n):
    return [] if n is None else inorder(n.left) + [n.key] + inorder(n.right)


def postorder(n):
    return [] if n is None else postorder(n.left) + postorder(n.right) + [n.key]


def levelorder(n):
    out, q = [], deque([n])
    while q:
        x = q.popleft()
        out.append(x.key)
        q.extend(c for c in (x.left, x.right) if c)
    return out


def bst_height(keys):
    root, height = None, 0
    for k in keys:
        depth, parent, cur = 1, None, root
        while cur:
            parent, cur, depth = cur, (cur.left if k < cur.key else cur.right), depth + 1
        node = Node(k)
        if parent is None:
            root = node
        elif k < parent.key:
            parent.left = node
        else:
            parent.right = node
        height = max(height, depth)
    return height


def series_next(seq, rule):
    return rule(seq)


class DataStructureTraces(unittest.TestCase):
    def test_stack_and_queue(self):
        self.assertEqual(marked("DS-4603"), str(stack_trace([1, 2, 3, "pop", 4, "pop"])))
        self.assertEqual(marked("DS-4604"), str(queue_trace([5, 8, 2, "deq", 7, "deq"])))

    def test_binary_search_trace(self):
        seen = binary_search_compared([3, 8, 15, 21, 34, 42, 57], 42)
        self.assertEqual(marked("DS-4702"), ", ".join(map(str, seen[:-1])) + ", then " + str(seen[-1]))

    def test_bubble_sort_first_pass(self):
        self.assertEqual(marked("DS-4801"), str(bubble_first_pass([5, 1, 4, 2, 8])))

    def test_tree_traversals(self):
        tree = Node(8, Node(3, Node(1), Node(6)), Node(10, None, Node(14)))
        fmt = lambda xs: ", ".join(map(str, xs))
        self.assertEqual(marked("DS-4904"), fmt(preorder(tree)))
        options = {o["text"] for o in BY_ID["DS-4904"]["options"]}
        self.assertEqual(options, {fmt(preorder(tree)), fmt(inorder(tree)), fmt(postorder(tree)), fmt(levelorder(tree))},
                         "the wrong options are the other three traversals, as the explanation says")
        self.assertEqual(bst_height([1, 2, 3, 4, 5]), 5, "DS-4903: sorted inserts make a chain")
        self.assertEqual(marked("DS-4903")[:4], "O(n)")

    def test_loop_counts(self):
        n = 1024
        nested = sum(1 for i in range(n) for j in range(n))
        doubling, i = 0, 1
        while i < n:
            doubling, i = doubling + 1, i * 2
        self.assertEqual(nested, n * n); self.assertEqual(marked("DS-4905"), "O(n²)")
        self.assertEqual(doubling, 10); self.assertEqual(marked("DS-4906"), "O(log n)")


class IqSeries(unittest.TestCase):
    RULES = {
        "IQ-9741": ([2, 6, 12, 20, 30], lambda s: s[-1] + (s[-1] - s[-2]) + 2),
        "IQ-9742": ([3, 9, 27, 81], lambda s: s[-1] * 3),
        "IQ-9743": ([1, 4, 9, 16, 25], lambda s: (len(s) + 1) ** 2),
        "IQ-9744": ([5, 11, 23, 47], lambda s: s[-1] * 2 + 1),
        "IQ-9745": ([2, 3, 5, 7, 11, 13], lambda s: next(k for k in range(s[-1] + 1, 100) if all(k % d for d in range(2, k)))),
        "IQ-9746": ([1, 1, 2, 3, 5, 8], lambda s: s[-1] + s[-2]),
        "IQ-9747": ([100, 96, 88, 76, 60], lambda s: s[-1] - ((s[-2] - s[-1]) + 4)),
        "IQ-9748": ([7, 10, 8, 11, 9, 12], lambda s: s[-1] - 2),
        "IQ-9749": ([1, 2, 6, 24, 120], lambda s: s[-1] * (len(s) + 1)),
    }

    def test_number_series(self):
        for qid, (seq, rule) in self.RULES.items():
            self.assertEqual(marked(qid), str(rule(seq)), qid)
            self.assertIn(", ".join(map(str, seq)), BY_ID[qid]["promptEn"], qid + ": the prompt shows this series")

    def test_letter_series_and_patterns(self):
        a = lambda c: ord(c) - 64
        letters = [a(c) for c in "ACFJO"]
        steps = [y - x for x, y in zip(letters, letters[1:])]
        self.assertEqual(steps, [2, 3, 4, 5])
        self.assertEqual(marked("IQ-9750"), chr(64 + letters[-1] + 6))
        back = [a(c) for c in "ZXUQL"]
        self.assertEqual([x - y for x, y in zip(back, back[1:])], [2, 3, 4, 5])
        self.assertEqual(marked("IQ-9751"), chr(64 + back[-1] - 6))
        self.assertEqual(marked("IQ-9752"), chr(65 + 4) + chr(90 - 4))
        self.assertEqual(marked("IQ-9753"), str(6 * 7))
        nums = [3, 5, 7, 9, 11, 13]
        not_prime = [k for k in nums if any(k % d == 0 for d in range(2, k))]
        self.assertEqual(not_prime, [9]); self.assertEqual(marked("IQ-9754"), "9")


if __name__ == "__main__":
    unittest.main()
