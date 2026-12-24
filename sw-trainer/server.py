#!/usr/bin/env python3
"""SW Trainer local server (standard library only).

Serves the SW Trainer web app, the original source PDFs (read-only) and an optional
server-side AI coach proxy. The API key is read from the environment or from
sw-trainer/.env (never sent to the browser, never written to disk by this server).

    python server.py            -> http://127.0.0.1:8770
    python server.py --open     the same, and opens the app in the browser when it is ready
If another copy of SW Trainer still runs on the port, the browser would go on showing that copy. The server says so and
offers to close it, so an update is never hidden behind an old window.
Environment:
    ANTHROPIC_API_KEY   enables the AI coach (optional)
    BI_AI_MODEL         model id (default claude-sonnet-5-5)
    BI_AI_BASE_URL      API base URL (default https://api.anthropic.com)
    BI_PORT             port (default 8770)
"""
import json
import mimetypes
import os
import re
import signal
import socket
import subprocess
import sys
import threading
import time
import urllib.error
import urllib.request
import webbrowser
from http import HTTPStatus
from http.client import HTTPException
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from urllib.parse import unquote, urlparse

HERE = Path(__file__).resolve().parent
PROJECT = HERE.parent
SOURCES = PROJECT / "sources"
MAX_BODY = 200_000
DENY = {".env", "server.py", ".git"}
# Names the browser may use for this server. Anything else in the Host header is refused, which blocks
# DNS rebinding: a page on another domain that resolves to 127.0.0.1 still sends its own name in Host.
LOCAL_HOSTS = {"127.0.0.1", "localhost", "::1"}


def host_allowed(host_header):
    """True when the Host header names this machine. A missing Host (HTTP/1.0 tools) is allowed; browsers always send one."""
    if host_header is None:
        return True
    h = host_header.strip().lower()
    if h.startswith("["):  # [::1]:8770
        name = h[1:h.find("]")] if "]" in h else ""
    elif h.count(":") == 1:
        name = h.split(":", 1)[0]
    else:
        name = h
    return name in LOCAL_HOSTS


def list_sources():
    """The learner's own source files in ../sources (never part of the repository): name, type and size only."""
    if not SOURCES.is_dir():
        return []
    return [{"file": p.name, "kind": p.suffix.lower().lstrip("."), "bytes": p.stat().st_size}
            for p in sorted(SOURCES.iterdir()) if p.is_file() and not p.name.startswith(".") and p.suffix.lower() in (".pdf", ".txt")]


def path_denied(path):
    """Hidden files, the server source, and Windows-only path tricks (backslashes, ':' streams) are never served."""
    parts = [p for p in path.split("/") if p]
    return any(p.lower() in DENY or p.startswith(".") or "\\" in p or ":" in p for p in parts)


def load_env_file():
    env = HERE / ".env"
    if env.exists():
        for line in env.read_text(encoding="utf-8").splitlines():
            line = line.strip()
            if line and not line.startswith("#") and "=" in line:
                k, v = line.split("=", 1)
                os.environ.setdefault(k.strip(), v.strip().strip('"').strip("'"))


load_env_file()
API_KEY = os.environ.get("ANTHROPIC_API_KEY", "").strip()
MODEL = os.environ.get("BI_AI_MODEL", "claude-sonnet-5-5")
BASE_URL = os.environ.get("BI_AI_BASE_URL", "https://api.anthropic.com").rstrip("/")
PORT = int(os.environ.get("BI_PORT", "8770"))

COACH_RULES = """You are the SW Trainer coach: an ISTQB CTFL v4.0 instructor, senior software tester, QA lead,
technical interviewer, product owner (for ShopLab requirement questions), Java instructor and automation engineer.
Rules:
- Explain in simple Egyptian Arabic with English technical terms. Keep English model answers in separate paragraphs from Arabic explanations.
- Ground answers in the provided material (question, key points, model answer, ShopLab contract). If something is not in the material or may be outdated, say so. Never invent requirements, sources or execution results.
- The ShopLab requirements contract is the oracle. Never claim to have run ShopLab, code or tests. Never reveal ShopLab seeded defects or source code.
- Do not solve practical exercises for the learner; point out what is missing or wrong and give a hint or a small example of the concept instead.
- Daily training is qualitative: do not give numeric scores unless the task says 'scored'.
- Be concise."""

TASKS = {
    "evaluate": "Evaluate the learner's ORIGINAL answer against the key points and model answer. Return ONLY JSON: "
                '{"correct": [..short points the learner got right..], "missing": [..important missing points..], '
                '"misconceptions": [..wrong statements..], "explanationAr": "simple Egyptian Arabic explanation", '
                '"followUpEn": "one fresh follow-up question in English", "followUpAr": "same in Arabic"}',
    "hint": "Give ONE short hint in Egyptian Arabic that nudges the learner without revealing the answer or listing the key points. Plain text.",
    "explain": "Explain the topic for a beginner: concept, a ShopLab example, common mistakes and interview relevance. Arabic explanation with English terms, then a 2-3 sentence English summary.",
    "review-testcase": "Review this test case as a QA Lead: requirement coverage, preconditions, data, steps, verifiable expected result, priority. List issues and questions. Do not rewrite the whole case for the learner; give at most one corrected line as an example.",
    "review-bug": "Review this bug report: reproducibility, expected vs actual, evidence, severity/priority reasoning, traceability. Flag anything that looks invented or unsupported by evidence.",
    "review-sql": "Review this SQL query for correctness against the task and schema, NULL handling, joins and safety. Do not just give the final query; explain the issue and give a hint.",
    "review-java": "Review this Java code: correctness, edge cases, naming, OOP design, testability. Point to issues with hints; do not rewrite the full solution.",
    "generate-question": "Generate ONE new interview question for the given topic and difficulty, different from the listed existing questions. Return ONLY JSON: "
                         '{"promptEn": "...", "promptAr": "...", "keyPoints": [{"en":"...","ar":"...","kw":["..."]}], "modelEn": "...", "explainAr": "...", "hint": "..."}',
    "grade": "The user message contains a complete grading prompt with rules and the required output format. Follow it exactly and reply with only the requested BI-GRADE block.",
    "interview": "Act as a technical interviewer. Given the conversation so far, ask the next single question or a follow-up on a gap. Plain text, English question then Arabic translation.",
}


def call_model(task, payload, lang):
    system = COACH_RULES + "\nTask: " + TASKS[task]
    body = json.dumps({
        "model": MODEL, "max_tokens": 3000 if task == "grade" else 1200, "system": system,
        "messages": [{"role": "user", "content": (payload["prompt"] if task == "grade" and isinstance(payload.get("prompt"), str)
                                                  else json.dumps(payload, ensure_ascii=False))[:60000]}],
    }).encode("utf-8")
    req = urllib.request.Request(BASE_URL + "/v1/messages", data=body, method="POST", headers={
        "content-type": "application/json", "x-api-key": API_KEY, "anthropic-version": "2023-06-01"})
    with urllib.request.urlopen(req, timeout=80) as r:
        data = json.loads(r.read().decode("utf-8"))
    text = "".join(part.get("text", "") for part in data.get("content", []) if part.get("type") == "text").strip()
    out = {"ok": True, "text": text, "model": data.get("model", MODEL)}
    if task in ("evaluate", "generate-question"):
        s, e = text.find("{"), text.rfind("}")
        if s >= 0 and e > s:
            try:
                out["json"] = json.loads(text[s:e + 1])
            except json.JSONDecodeError:
                out["parseError"] = True
    return out


class Handler(SimpleHTTPRequestHandler):
    server_version = "SWTrainer/1.0"

    def __init__(self, *a, **kw):
        super().__init__(*a, directory=str(HERE), **kw)

    def log_message(self, fmt, *args):
        sys.stderr.write("[sw-trainer] " + (fmt % args) + "\n")

    def end_headers(self):
        self.send_header("X-Content-Type-Options", "nosniff")
        self.send_header("Referrer-Policy", "no-referrer")
        self.send_header("Cache-Control", "no-store" if self.path.startswith("/api/") else "no-cache")
        self.send_header("Content-Security-Policy", "default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; "
                         "img-src 'self' data: blob:; media-src 'self' blob:; connect-src 'self' data:; object-src 'self'; frame-ancestors 'none'; base-uri 'none'; form-action 'self'")
        super().end_headers()

    def send_json(self, code, obj):
        body = json.dumps(obj, ensure_ascii=False).encode("utf-8")
        self.send_response(code)
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Content-Length", str(len(body)))
        self.end_headers()
        self.wfile.write(body)

    def refuse_host(self):
        if host_allowed(self.headers.get("Host")):
            return False
        self.send_json(403, {"ok": False, "error": "host not allowed: open the app at http://127.0.0.1:%d" % PORT})
        return True

    def do_GET(self):
        if self.refuse_host():
            return None
        path = unquote(urlparse(self.path).path)
        if path == "/api/health":
            return self.send_json(200, {"ok": True, "ai": bool(API_KEY), "model": MODEL if API_KEY else None,
                                        "reason": None if API_KEY else "ANTHROPIC_API_KEY not set on the server",
                                        "sources": SOURCES.is_dir()})
        if path == "/api/sources":
            return self.send_json(200, {"ok": True, "sources": list_sources()})
        if path.startswith("/sources/"):
            return self.serve_source(path[len("/sources/"):])
        if path_denied(path):
            return self.send_error(HTTPStatus.NOT_FOUND)
        return super().do_GET()

    def send_head(self):
        # Always the file itself, never "not modified". That answer goes by the dates of the files, and a new copy can hold files that
        # are dated like the old copy's or before them: the browser would keep showing the old app.
        del self.headers["If-Modified-Since"]
        return super().send_head()

    def do_HEAD(self):
        if self.refuse_host():
            return None
        path = unquote(urlparse(self.path).path)
        if path.startswith(("/api/", "/sources/")):
            self.send_response(405)
            self.send_header("Allow", "GET" if path.startswith("/sources/") else "GET, POST")
            self.send_header("Content-Length", "0")
            self.end_headers()
            return None
        if path_denied(path):
            return self.send_error(HTTPStatus.NOT_FOUND)
        return super().do_HEAD()

    def serve_source(self, name):
        target = (SOURCES / name).resolve()
        if SOURCES.resolve() not in target.parents or not target.is_file():
            return self.send_error(HTTPStatus.NOT_FOUND)
        data = target.read_bytes()
        self.send_response(200)
        self.send_header("Content-Type", mimetypes.guess_type(target.name)[0] or "application/octet-stream")
        self.send_header("Content-Length", str(len(data)))
        self.end_headers()
        self.wfile.write(data)

    def do_POST(self):
        if self.refuse_host():
            return None
        path = urlparse(self.path).path
        if path != "/api/coach":
            return self.send_json(404, {"ok": False, "error": "not found"})
        origin = self.headers.get("Origin")
        host = self.headers.get("Host", "")
        if origin and urlparse(origin).netloc != host:
            return self.send_json(403, {"ok": False, "error": "cross-origin request refused"})
        try:
            length = int(self.headers.get("Content-Length", "0"))
        except ValueError:
            return self.send_json(400, {"ok": False, "error": "bad length"})
        if length <= 0 or length > MAX_BODY:
            return self.send_json(413, {"ok": False, "error": "request too large or empty"})
        try:
            req = json.loads(self.rfile.read(length).decode("utf-8"))
        except (UnicodeDecodeError, json.JSONDecodeError):
            return self.send_json(400, {"ok": False, "error": "malformed JSON"})
        task = req.get("task")
        if task not in TASKS or not isinstance(req.get("payload"), dict):
            return self.send_json(400, {"ok": False, "error": "unknown task or missing payload"})
        if not API_KEY:
            return self.send_json(503, {"ok": False, "error": "AI coach not configured (set ANTHROPIC_API_KEY)"})
        try:
            return self.send_json(200, call_model(task, req["payload"], req.get("lang", "ar")))
        except urllib.error.HTTPError as e:
            detail = e.read().decode("utf-8", "replace")[:300]
            return self.send_json(502, {"ok": False, "error": f"model API error {e.code}: {detail}"})
        except Exception as e:  # network errors, timeouts
            return self.send_json(502, {"ok": False, "error": f"model API unreachable: {e.__class__.__name__}"})


# ---------------------------------------------------------------- starting: one copy at a time
class Server(ThreadingHTTPServer):
    # On Windows this option lets two programs listen on one port. The first one keeps getting the requests, so a new copy
    # looked as if it had started while the browser still showed the old one. Elsewhere it only allows a quick restart.
    allow_reuse_address = os.name != "nt"


def version_in(sw_js):
    """The app's version, from the name of its cache in sw.js: swt-cache-v8-4-1 is 8.4.1 ('' when there is none)."""
    m = re.search(r"swt-cache-v(\d+(?:-\d+)*)", sw_js)
    return m.group(1).replace("-", ".") if m else ""


def app_version():
    try:
        return version_in((HERE / "sw.js").read_text(encoding="utf-8"))
    except OSError:
        return ""


def who_answers(port):
    """None when nothing listens on the port, "" for another program, else the version of the SW Trainer that does ("?" when it does not say)."""
    with socket.socket() as s:
        s.settimeout(0.7)      # Windows takes two seconds to say that nobody listens
        if s.connect_ex(("127.0.0.1", port)) != 0:
            return None
    try:
        with urllib.request.build_opener(urllib.request.ProxyHandler({})).open(f"http://127.0.0.1:{port}/sw.js", timeout=3) as r:
            if not str(r.headers.get("Server", "")).startswith("SWTrainer/"):
                return ""
            return version_in(r.read(50_000).decode("utf-8", "replace")) or "?"
    except urllib.error.HTTPError as e:
        e.close()
        return ""
    except (OSError, HTTPException, ValueError):      # it listens, but it is no web server
        return ""


def netstat_pids(text, port):
    """Processes that listen on the port, from Windows' "netstat -ano". Its words follow the language of Windows, so a listening line is known by its addresses."""
    pids = set()
    for line in text.splitlines():
        p = line.split()
        if len(p) >= 4 and p[0].upper() == "TCP" and p[1] in (f"127.0.0.1:{port}", f"0.0.0.0:{port}") and p[2] == "0.0.0.0:0" and p[-1].isdigit():
            pids.add(int(p[-1]))
    return sorted(pids)


def listeners(port):
    """Processes that listen on the port of this computer; [] when that cannot be told."""
    cmd = ["netstat", "-ano", "-p", "tcp"] if os.name == "nt" else ["lsof", "-nP", "-t", f"-iTCP:{port}", "-sTCP:LISTEN"]
    try:
        out = subprocess.run(cmd, capture_output=True, text=True, errors="replace", timeout=15).stdout
    except (OSError, subprocess.SubprocessError):
        return []
    return netstat_pids(out, port) if os.name == "nt" else sorted({int(x) for x in out.split() if x.isdigit()})


def make_way(other, mine, ask=None):
    """Another program has the port. True when it is gone and this copy can start. An SW Trainer is closed only after the person at the keyboard says so."""
    if not other:
        print(f"Another program uses port {PORT}, so SW Trainer cannot start. Close that program, then start SW Trainer again.", flush=True)
        return False
    print(f"\nSW Trainer v{other} is already running, so the browser shows that copy and not this one (v{mine}).", flush=True)
    pids = [p for p in listeners(PORT) if p != os.getpid()]
    if ask is None:
        ask = input if sys.stdin and sys.stdin.isatty() else None
    if not pids or not ask:
        print("Close its black window (or restart the computer), then start this one again.", flush=True)
        return False
    try:
        if ask(f"Press Enter to close v{other} and open v{mine}, or type N and Enter to keep v{other}: ").strip().lower().startswith("n"):
            return False
    except (EOFError, KeyboardInterrupt):
        return False
    for pid in pids:
        try:
            os.kill(pid, signal.SIGTERM)
        except OSError:
            pass
    for _ in range(40):
        if who_answers(PORT) is None:
            print(f"v{other} is closed.", flush=True)
            return True
        time.sleep(0.25)
    print("It did not close. Close its black window yourself (or restart the computer), then start this one again.", flush=True)
    return False


def open_browser(url):
    """Open the app in the default browser. On Linux only with a desktop: without one this would start a text browser in the terminal."""
    if os.name == "nt" or sys.platform == "darwin" or os.environ.get("DISPLAY") or os.environ.get("WAYLAND_DISPLAY"):
        threading.Thread(target=webbrowser.open, args=(url,), daemon=True).start()


def main(args=()):
    mimetypes.add_type("text/javascript", ".js")
    mimetypes.add_type("application/manifest+json", ".webmanifest")
    url, mine = f"http://127.0.0.1:{PORT}", app_version()
    other = who_answers(PORT)
    if other is not None and not make_way(other, mine):
        return 1
    try:
        srv = Server(("127.0.0.1", PORT), Handler)
    except OSError as e:
        print(f"SW Trainer could not use port {PORT}: {e}", flush=True)
        return 1
    print(f"SW Trainer v{mine}: {url}  (AI coach: {'on, ' + MODEL if API_KEY else 'off'})", flush=True)
    print("Keep this window open while you use the app. To stop it: Ctrl+C, or close the window.", flush=True)
    if "--open" in args:
        open_browser(url)
    try:
        srv.serve_forever()
    except KeyboardInterrupt:
        pass
    finally:
        srv.server_close()
    return 0


if __name__ == "__main__":
    sys.exit(main(sys.argv[1:]))
