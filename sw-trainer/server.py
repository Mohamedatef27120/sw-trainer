#!/usr/bin/env python3
"""SW Trainer local server (standard library only).

Serves the SW Trainer web app, the original source PDFs (read-only) and an optional
server-side AI coach proxy. The API key is read from the environment or from
sw-trainer/.env (never sent to the browser, never written to disk by this server).

    python server.py            -> http://127.0.0.1:8770
Environment:
    ANTHROPIC_API_KEY   enables the AI coach (optional)
    BI_AI_MODEL         model id (default claude-sonnet-5-5)
    BI_AI_BASE_URL      API base URL (default https://api.anthropic.com)
    BI_PORT             port (default 8770)
"""
import json
import mimetypes
import os
import sys
import urllib.error
import urllib.request
from http import HTTPStatus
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


def main():
    mimetypes.add_type("text/javascript", ".js")
    mimetypes.add_type("application/manifest+json", ".webmanifest")
    srv = ThreadingHTTPServer(("127.0.0.1", PORT), Handler)
    print(f"SW Trainer: http://127.0.0.1:{PORT}  (AI coach: {'on, ' + MODEL if API_KEY else 'off'}) — Ctrl+C to stop")
    try:
        srv.serve_forever()
    except KeyboardInterrupt:
        pass
    finally:
        srv.server_close()


if __name__ == "__main__":
    main()
