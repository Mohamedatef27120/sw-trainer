"""Integration tests for server.py: static serving guards, health, coach proxy (against a fake model API).

    python -m unittest tests/test_server.py
"""
import json
import os
import socket
import subprocess
import sys
import threading
import time
import unittest
import urllib.error
import urllib.request
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path

HERE = Path(__file__).resolve().parent.parent


def free_port():
    s = socket.socket(); s.bind(("127.0.0.1", 0)); p = s.getsockname()[1]; s.close(); return p


class FakeModel(BaseHTTPRequestHandler):
    seen = []

    def log_message(self, *a):
        pass

    def do_POST(self):
        body = json.loads(self.rfile.read(int(self.headers["Content-Length"])))
        FakeModel.seen.append({"headers": {k.lower(): v for k, v in self.headers.items()}, "body": body})
        if body["messages"][0]["content"].find("FAIL_PLEASE") >= 0:
            self.send_response(500); self.end_headers(); self.wfile.write(b'{"error":"boom"}'); return
        text = 'BI-GRADE v1 {"items":[{"ref":"Q1","correct":["x"]}]}' if "grade" in body["system"] else '{"correct":["ok"],"missing":[]}'
        out = json.dumps({"model": "fake-model", "content": [{"type": "text", "text": text}]}).encode()
        self.send_response(200); self.send_header("Content-Type", "application/json"); self.send_header("Content-Length", str(len(out))); self.end_headers(); self.wfile.write(out)


class ServerTest(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.fake_port = free_port()
        cls.fake = ThreadingHTTPServer(("127.0.0.1", cls.fake_port), FakeModel)
        threading.Thread(target=cls.fake.serve_forever, daemon=True).start()
        cls.procs = []
        cls.on = cls.start({"ANTHROPIC_API_KEY": "test-key-123", "BI_AI_BASE_URL": f"http://127.0.0.1:{cls.fake_port}", "BI_AI_MODEL": "fake-model"})
        cls.off = cls.start({"ANTHROPIC_API_KEY": ""})

    @classmethod
    def start(cls, extra):
        port = free_port()
        env = dict(os.environ, BI_PORT=str(port), **extra)
        p = subprocess.Popen([sys.executable, "-I", str(HERE / "server.py")], env=env, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
        cls.procs.append(p)
        for _ in range(50):
            try:
                urllib.request.urlopen(f"http://127.0.0.1:{port}/api/health", timeout=1); break
            except Exception:
                time.sleep(0.1)
        return f"http://127.0.0.1:{port}"

    @classmethod
    def tearDownClass(cls):
        for p in cls.procs:
            p.terminate(); p.wait(5)
        cls.fake.shutdown()

    def get(self, base, path):
        try:
            r = urllib.request.urlopen(base + path, timeout=5); return r.status, r.read(), r.headers
        except urllib.error.HTTPError as e:
            return e.code, e.read(), e.headers

    def post(self, base, obj, raw=None, headers=None):
        data = raw if raw is not None else json.dumps(obj).encode()
        req = urllib.request.Request(base + "/api/coach", data=data, method="POST", headers=dict({"Content-Type": "application/json"}, **(headers or {})))
        try:
            r = urllib.request.urlopen(req, timeout=10); return r.status, json.loads(r.read())
        except urllib.error.HTTPError as e:
            return e.code, json.loads(e.read() or b"{}")

    def test_static_and_guards(self):
        s, body, h = self.get(self.off, "/")
        self.assertEqual(s, 200); self.assertIn(b"SW Trainer", body)
        self.assertIn("script-src 'self'", h["Content-Security-Policy"])
        for path in ["/server.py", "/.env", "/.env.example", "/../lab/server.py", "/sources/..%2Fstate%2FHANDOFF.md", "/sources/missing.pdf"]:
            self.assertEqual(self.get(self.off, path)[0], 404, path)

    def test_health_reports_ai_state_without_leaking_key(self):
        s, body, _ = self.get(self.on, "/api/health")
        j = json.loads(body)
        self.assertTrue(j["ai"]); self.assertEqual(j["model"], "fake-model"); self.assertNotIn(b"test-key-123", body)
        j2 = json.loads(self.get(self.off, "/api/health")[1])
        self.assertFalse(j2["ai"]); self.assertIn("ANTHROPIC_API_KEY", j2["reason"])

    def test_coach_proxy_happy_path_and_key_stays_server_side(self):
        s, j = self.post(self.on, {"task": "evaluate", "payload": {"question": "Q", "learnerAnswer": "A"}})
        self.assertEqual(s, 200); self.assertTrue(j["ok"]); self.assertEqual(j["json"], {"correct": ["ok"], "missing": []})
        last = FakeModel.seen[-1]
        self.assertEqual(last["headers"].get("x-api-key"), "test-key-123")
        self.assertEqual(last["body"]["model"], "fake-model")
        self.assertNotIn("test-key-123", json.dumps(j))
        s, j = self.post(self.on, {"task": "grade", "payload": {"prompt": "GRADE THIS"}})
        self.assertEqual(s, 200); self.assertEqual(FakeModel.seen[-1]["body"]["messages"][0]["content"], "GRADE THIS")

    def test_coach_input_validation(self):
        self.assertEqual(self.post(self.on, None, raw=b"{bad json")[0], 400)
        self.assertEqual(self.post(self.on, {"task": "delete-everything", "payload": {}})[0], 400)
        self.assertEqual(self.post(self.on, {"task": "evaluate"})[0], 400)
        self.assertEqual(self.post(self.on, None, raw=b"x" * 300000)[0], 413)
        self.assertEqual(self.post(self.on, {"task": "evaluate", "payload": {}}, headers={"Origin": "http://evil.example"})[0], 403)

    def test_coach_offline_and_upstream_errors(self):
        s, j = self.post(self.off, {"task": "evaluate", "payload": {"q": 1}})
        self.assertEqual(s, 503); self.assertFalse(j["ok"])
        s, j = self.post(self.on, {"task": "evaluate", "payload": {"q": "FAIL_PLEASE"}})
        self.assertEqual(s, 502); self.assertIn("model API error 500", j["error"])


if __name__ == "__main__":
    unittest.main()
