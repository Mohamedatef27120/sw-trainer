"""Integration tests for server.py: static serving guards, health, coach proxy (against a fake model API).

    python -m unittest tests/test_server.py
"""
import importlib.util
import json
import os
import shutil
import socket
import subprocess
import sys
import tempfile
import threading
import time
import unittest
import urllib.error
import urllib.request
from http.server import BaseHTTPRequestHandler, SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from urllib.parse import quote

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
                with urllib.request.urlopen(f"http://127.0.0.1:{port}/api/health", timeout=1):
                    break
            except Exception:
                time.sleep(0.1)
        return f"http://127.0.0.1:{port}"

    @classmethod
    def tearDownClass(cls):
        for p in cls.procs:
            p.terminate(); p.wait(5)
        cls.fake.shutdown()
        cls.fake.server_close()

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
        self.assertIn("media-src 'self' blob:", h["Content-Security-Policy"])  # drill recordings play from local blobs only
        for path in ["/server.py", "/.env", "/.env.example", "/../lab/server.py", "/sources/..%2Fstate%2FHANDOFF.md", "/sources/missing.pdf"]:
            self.assertEqual(self.get(self.off, path)[0], 404, path)

    def test_source_list_comes_from_the_local_folder(self):
        # the PDFs are not in the repository; the server lists what the learner keeps in ../sources (name, type, size only)
        s, body, h = self.get(self.off, "/api/sources")
        self.assertEqual(s, 200)
        listed = json.loads(body)["sources"]
        folder = HERE.parent / "sources"
        expected = sorted(p.name for p in folder.iterdir() if p.is_file() and p.suffix.lower() in (".pdf", ".txt")) if folder.is_dir() else []
        self.assertEqual([x["file"] for x in listed], expected)
        for x in listed:
            self.assertEqual(set(x), {"file", "kind", "bytes"})
            si, data, hi = self.get(self.off, "/sources/" + quote(x["file"]))
            self.assertEqual(si, 200); self.assertEqual(len(data), x["bytes"])

    def test_offline_files(self):
        # the web app manifest, its icons and the service worker are served with the types browsers require
        s, body, h = self.get(self.off, "/manifest.webmanifest")
        self.assertEqual(s, 200); self.assertEqual(h["Content-Type"], "application/manifest+json")
        manifest = json.loads(body)
        self.assertEqual(manifest["display"], "standalone")
        for icon in manifest["icons"]:
            si, data, hi = self.get(self.off, "/" + icon["src"])
            self.assertEqual(si, 200, icon["src"]); self.assertEqual(hi["Content-Type"], icon["type"], icon["src"])
        s, body, h = self.get(self.off, "/sw.js")
        self.assertEqual(s, 200); self.assertIn("javascript", h["Content-Type"])
        self.assertEqual(h["Cache-Control"], "no-cache")  # a changed worker is picked up on the next visit
        self.assertIn(b"neverCached", body)
        s, body, h = self.get(self.off, "/")
        self.assertIn(b'rel="manifest" href="manifest.webmanifest"', body)

    def test_a_browser_that_knows_the_old_copy_gets_the_new_files(self):
        # it asks "changed since ...?" with the date of the old copy's file, which can be the same as the new one's or later
        first = self.get(self.off, "/js/ui/app.js")
        for since in (first[2]["Last-Modified"], "Fri, 01 Jan 2100 00:00:00 GMT"):
            r = urllib.request.urlopen(urllib.request.Request(self.off + "/js/ui/app.js", headers={"If-Modified-Since": since}), timeout=5)
            self.assertEqual((r.status, r.read()), (200, first[1]))

    def test_windows_style_paths_are_refused(self):
        for path in ["/SERVER.PY", "/Server.Py", "/server.py::$DATA", "/js%5C..%5Cserver.py", "/%2e%2e/lab/server.py", "/.git/config"]:
            self.assertEqual(self.get(self.off, path)[0], 404, path)

    def test_dns_rebinding_guard(self):
        port = self.off.rsplit(":", 1)[1]
        def get_with_host(host, path="/"):
            req = urllib.request.Request(self.off + path, headers={"Host": host})
            try:
                return urllib.request.urlopen(req, timeout=5).status
            except urllib.error.HTTPError as e:
                return e.code
        self.assertEqual(get_with_host(f"evil.example:{port}"), 403)
        self.assertEqual(get_with_host(f"evil.example:{port}", "/data/content.js"), 403)
        self.assertEqual(get_with_host(f"127.0.0.1.evil.example:{port}"), 403)
        self.assertEqual(get_with_host(f"localhost:{port}"), 200)
        self.assertEqual(get_with_host(f"127.0.0.1:{port}"), 200)
        # a rebinding page sends a matching Origin and Host; the Host check still refuses it
        s, j = self.post(self.on, {"task": "evaluate", "payload": {}}, headers={"Host": "evil.example:1", "Origin": "http://evil.example:1"})
        self.assertEqual(s, 403); self.assertIn("host not allowed", j["error"])

    def test_head_requests(self):
        req = urllib.request.Request(self.off + "/api/health", method="HEAD")
        with self.assertRaises(urllib.error.HTTPError) as cm:
            urllib.request.urlopen(req, timeout=5)
        self.assertEqual(cm.exception.code, 405)
        r = urllib.request.urlopen(urllib.request.Request(self.off + "/index.html", method="HEAD"), timeout=5)
        self.assertEqual(r.status, 200); self.assertEqual(r.read(), b"")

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


class StartTest(unittest.TestCase):
    """Starting the app while another copy still runs: the browser would go on showing the old copy, so the server must say so."""

    @classmethod
    def setUpClass(cls):
        spec = importlib.util.spec_from_file_location("sw_trainer_server", HERE / "server.py")
        cls.server = importlib.util.module_from_spec(spec); spec.loader.exec_module(cls.server)

    def setUp(self):
        self.port, self.procs, self.dir = free_port(), [], tempfile.TemporaryDirectory()
        self.addCleanup(self.dir.cleanup)

    def tearDown(self):
        for p in self.procs:
            if p.poll() is None:
                p.terminate()
            p.wait(5)
            if p.stdout:
                p.stdout.close()

    def old_copy(self, version="8-2"):
        """A folder like an older download: this server beside the sw.js of another version. Returns its running process."""
        old = Path(self.dir.name) / "old"; old.mkdir()
        shutil.copy(HERE / "server.py", old); (old / "sw.js").write_text(f"var VERSION = 'swt-cache-v{version}';", encoding="utf-8")
        p = self.run_server(old / "server.py", stdin=subprocess.DEVNULL)
        for _ in range(60):
            if self.server.who_answers(self.port):
                return p
            time.sleep(0.1)
        self.fail("the old copy did not start")

    def run_server(self, file, stdin, *args):
        p = subprocess.Popen([sys.executable, "-I", str(file), *args], env=dict(os.environ, BI_PORT=str(self.port), ANTHROPIC_API_KEY=""), stdin=stdin, stdout=subprocess.PIPE, stderr=subprocess.DEVNULL, text=True)
        self.procs.append(p); return p

    def test_the_version_is_read_from_the_app(self):
        self.assertRegex(self.server.app_version(), r"^\d+\.\d+(\.\d+)?$")
        self.assertEqual([self.server.version_in(x) for x in ("var VERSION = 'swt-cache-v8-4';", "swt-cache-v8-4-1", "nothing")], ["8.4", "8.4.1", ""])

    def test_nobody_an_old_copy_or_another_program_on_the_port(self):
        self.assertIsNone(self.server.who_answers(self.port))
        self.old_copy(); self.assertEqual(self.server.who_answers(self.port), "8.2")
        other = ThreadingHTTPServer(("127.0.0.1", 0), type("Quiet", (SimpleHTTPRequestHandler,), {"log_message": lambda *a: None}))
        threading.Thread(target=other.serve_forever, daemon=True).start()
        try:
            self.assertEqual(self.server.who_answers(other.server_address[1]), "")
        finally:
            other.shutdown(); other.server_close()
        with socket.socket() as mute:                # it listens and never answers
            mute.bind(("127.0.0.1", 0)); mute.listen()
            self.assertEqual(self.server.who_answers(mute.getsockname()[1]), "")

    def test_a_new_copy_does_not_start_silently_behind_an_old_one(self):
        old = self.old_copy()
        new = self.run_server(HERE / "server.py", subprocess.DEVNULL); out, _ = new.communicate(timeout=20)
        self.assertEqual(new.returncode, 1)
        self.assertIn("SW Trainer v8.2 is already running", out); self.assertIn("Close its black window", out); self.assertIn("v" + self.server.app_version(), out)
        self.assertIsNone(old.poll(), "nothing is closed without asking"); self.assertEqual(self.server.who_answers(self.port), "8.2")

    @unittest.skipUnless(os.name == "posix" and shutil.which("lsof"), "needs a terminal and lsof")
    def test_enter_closes_the_old_copy_and_opens_the_new_one(self):
        import pty
        for key, keeps_old in (("n\n", True), ("\n", False)):
            old = self.old_copy() if key == "n\n" else self.procs[0]
            master, slave = pty.openpty()
            try:
                new = self.run_server(HERE / "server.py", slave); os.write(master, key.encode())
                if keeps_old:
                    new.wait(20); self.assertEqual(new.returncode, 1); self.assertIsNone(old.poll()); self.assertEqual(self.server.who_answers(self.port), "8.2")
                else:
                    old.wait(20)
                    for _ in range(60):
                        if self.server.who_answers(self.port) == self.server.app_version():
                            break
                        time.sleep(0.1)
                    self.assertEqual(self.server.who_answers(self.port), self.server.app_version(), "the new copy answers now")
                    self.assertIsNone(new.poll())
            finally:
                os.close(master); os.close(slave)

    def test_another_program_is_named_and_never_closed(self):
        other = ThreadingHTTPServer(("127.0.0.1", self.port), type("Quiet", (SimpleHTTPRequestHandler,), {"log_message": lambda *a: None}))
        threading.Thread(target=other.serve_forever, daemon=True).start()
        try:
            new = self.run_server(HERE / "server.py", subprocess.DEVNULL); out, _ = new.communicate(timeout=20)
            self.assertEqual(new.returncode, 1); self.assertIn("Another program uses port", out)
        finally:
            other.shutdown(); other.server_close()

    def test_the_listening_process_is_found_in_any_language_of_windows(self):
        head = "\r\nActive Connections\r\n\r\n  Proto  Local Address          Foreign Address        State           PID\r\n"
        rows = lambda word: head + f"  TCP    0.0.0.0:135            0.0.0.0:0              {word}       1000\r\n  TCP    127.0.0.1:8770         0.0.0.0:0              {word}       4242\r\n" \
            f"  TCP    127.0.0.1:8770         127.0.0.1:50111        ESTABLISHED     4242\r\n  TCP    127.0.0.1:50111        127.0.0.1:8770         ESTABLISHED     777\r\n" \
            f"  TCP    127.0.0.1:18770        0.0.0.0:0              {word}       31\r\n  TCP    127.0.0.1:8770         0.0.0.0:0              {word}       5151\r\n"
        for word in ("LISTENING", "ABHÖREN", "À L’ÉCOUTE", "ESCUCHANDO"):
            self.assertEqual(self.server.netstat_pids(rows(word), 8770), [4242, 5151], word + ": two old copies on one port are both found, and nobody else")
        self.assertEqual(self.server.netstat_pids(head, 8770), [])

    def test_windows_never_lets_two_copies_share_the_port(self):
        self.assertEqual(self.server.Server.allow_reuse_address, os.name != "nt")
        bat, sh = (HERE / "START_SW_TRAINER.bat").read_bytes(), (HERE / "start_sw_trainer.sh").read_text(encoding="utf-8")
        self.assertNotIn(b"http://127.0.0.1", bat, "the browser is opened by the server, when this copy is the one that answers")
        self.assertEqual(bat.count(b"server.py --open"), 2); self.assertIn(b"if errorlevel 1 pause", bat); self.assertEqual(bat.count(b"\n"), bat.count(b"\r\n"))
        self.assertIn("server.py --open", sh)


if __name__ == "__main__":
    unittest.main()
