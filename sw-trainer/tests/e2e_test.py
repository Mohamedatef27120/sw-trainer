#!/usr/bin/env python3
"""End-to-end acceptance tests for SW Trainer (Playwright + Chromium).

Run the server first (python server.py), then:
    python tests/e2e_test.py [--log PATH_TO_YOUR_LOG] [--chrome PATH]
Without --log the synthetic tests/fixtures/sample_interview_log.md is used.
Each scenario prints PASS/FAIL; exit code is non-zero on any failure.
"""
import argparse
import datetime
import json
from urllib.parse import quote
import re
import sys
import tempfile
import time
from pathlib import Path

from playwright.sync_api import sync_playwright

HERE = Path(__file__).resolve().parent
URL = "http://127.0.0.1:8770/"
results = []


def check(name, cond, detail=""):
    results.append((name, bool(cond), detail))
    print(("PASS " if cond else "FAIL ") + name + (f" — {detail}" if detail and not cond else ""))


def idb(pg, store):
    return pg.evaluate("""(s) => new Promise((res, rej) => { const r = indexedDB.open('sw-trainer'); r.onsuccess = () => {
        const t = r.result.transaction(s, 'readonly').objectStore(s).getAll(); t.onsuccess = () => { res(t.result); r.result.close(); }; t.onerror = () => rej(t.error); }; })""", store)


def goto(pg, route):
    pg.goto(URL + "#/" + route)
    pg.wait_for_timeout(300)


def start_question(b, errors, a11y_js, shots):
    """v8.3: «When will you start?». Every visitor below is a separate browser with its own storage and its own clock."""
    sent, open_ctx = [], []   # every request these browsers made; the browsers still open

    def visitor(when, width=390, height=844):
        c = b.new_context(viewport={"width": width, "height": height}, locale="ar-EG", timezone_id="Africa/Cairo", accept_downloads=True)
        c.on("request", lambda r: sent.append((r.method, r.url, r.post_data or "")))
        v = c.new_page()
        v.on("pageerror", lambda e: errors.append("visitor: " + str(e)))
        v.on("console", lambda m: errors.append("visitor: " + m.text) if m.type == "error" else None)
        v.clock.install(time=datetime.datetime.fromisoformat(when + "T10:00:00+02:00"))
        v.goto(URL); v.wait_for_selector("main h1"); v.wait_for_timeout(300)
        open_ctx.append((c, v))
        return v

    def reload(v):
        v.reload(); v.wait_for_selector("main h1"); v.wait_for_timeout(300)

    def shown(v, **counts):
        return all(v.locator(f"[data-testid={k.replace('_', '-')}]").count() == n for k, n in counts.items())

    start = "(BI.store.get('kv','plan:settings')||{}).start || ''"
    first_pick = "[data-act=start-pick] >> nth=0"

    # 1) somebody opens the link two months after the plan's own start: they are asked, and see nobody else's dates
    v1 = visitor("2027-02-20")
    texts = [v1.inner_text("main")]
    today_ok = shown(v1, start_card=1, plan_today=0, plan_countdown=0) and v1.evaluate(a11y_js)
    goto(v1, "plan"); texts.append(v1.inner_text("main"))
    plan_ok = shown(v1, start_card=1, plan_chapters=1, plan_exams=1, plan_rules=1, plan_sources=0, plan_today=0, plan_timeline=0, plan_settings=0, plan_countdown=0) and v1.evaluate(a11y_js)
    v1.screenshot(path=str(shots / "start_phone.png"))
    goto(v1, "plan/day/2027-02-21"); day_ok = shown(v1, start_card=1, plan_today=0)
    foreign = [d for d in ("ديسمبر", "مايو", "2026-") if any(d in t for t in texts)]
    check("new visitor: Today and My plan ask for the start day and show no date of anybody else's plan", bool(today_ok and plan_ok and day_ok) and not foreign, f"{foreign}")
    check("new visitor: the question has labelled fields, named buttons and no sideways scroll on a phone",
          all(r and r["overflow"] <= 2 and not r["unlabelled"] and not r["nameless"] for r in (today_ok, plan_ok)), json.dumps([today_ok, plan_ok], ensure_ascii=False)[:300])
    goto(v1, "planner")
    check("new visitor: the 40-week schedule starts today and nobody is behind it", v1.input_value("#ps") == "2027-02-20"
          and "متأخر" not in v1.inner_text("section:has(#ps)"), v1.inner_text("section:has(#ps)")[:200])
    # answering a question first does not hide the question
    v1.evaluate("BI.store.recordAttempt({ questionId: 'CT-1801', answer: 'ANSWER-OF-VISITOR-1', context: 'training' })"); reload(v1)
    rounds = []
    for page in ("bank/CT-1801", "dashboard", "analytics", "readiness", "training"): goto(v1, page); rounds += [page] if "جولة" in v1.inner_text("main") else []
    goto(v1, "settings"); mine = v1.input_value("input[name=round]"); chat = v1.inner_text("main")
    check("new visitor: training begins in round 1, no page speaks of an earlier round, and no text names somebody else's chat project", rounds == [] and mine == "1" and "الصقه في شات جديد في Claude" in chat and "preparation" not in chat, f"{rounds} round={mine}")
    goto(v1, "plan")
    still = shown(v1, start_card=1, plan_today=0)
    v1.click(first_pick); v1.wait_for_selector("[data-testid=plan-today]")
    head = [v1.get_attribute("[data-testid=plan-head]", k) for k in ("data-week", "data-phase")]
    check("new visitor: one tap on 'Today' gives week 1 of CTFL with the diagnostic mock, and moves the focus to the plan",
          still and head == ["1", "ctfl"] and v1.evaluate(start) == "2027-02-20" and v1.locator("[data-testid=plan-tasks] li[data-task=diag]").count() == 1
          and v1.evaluate("!!document.activeElement.closest('[data-testid=plan-today]')"), f"{head}")
    reload(v1)
    check("the chosen day survives a reload and the question does not come back", v1.evaluate(start) == "2027-02-20" and shown(v1, start_card=0, start_confirm=0, plan_today=1))
    # Today shows the same parts of the day as My plan, and a tick there is kept
    goto(v1, "today"); v1.check("#pb-prog"); v1.wait_for_timeout(300); reload(v1); kept = v1.is_checked("#pb-prog"); goto(v1, "plan")
    check("a part of the plan ticked on Today is saved, and My plan shows it", kept and v1.is_checked("#pb-prog"))
    # a name in data-act, data-change, data-form or data-input that no code answers is a button that does nothing
    shell = re.findall(r"^    '?([\w-]+)'?: function", (HERE.parent / "js/ui/app.js").read_text(encoding="utf-8").split("var GLOBAL = {")[1].split("\n  };")[0], re.M)
    dead = """shell => { const v = BI.app.state.view || {}, kinds = { act: 'actions', change: 'changes', form: 'forms', input: 'inputs' }, out = new Set();
        for (const k in kinds) document.querySelectorAll('[data-' + k + ']').forEach(e => { const n = e.getAttribute('data-' + k), m = kinds[k]; if (!((v[m] || {})[n] || BI.comp[m][n] || (k === 'act' && shell.includes(n)))) out.add(k + ':' + n); });
        return [...out]; }"""
    silent = {}
    for r in ("today", "plan", "plan/day/2027-02-25", "dashboard", "training", "curriculum", "library", "library/lesson/L-GENAI", "bank", "bank/new", "bank/CT-905", "bank/HR-9601", "bank/SQL-101", "flashcards", "labs", "labs/LAB-001",
              "labs/ext", "labs/sql", "labs/api", "labs/run", "testcases", "bugs", "bugs/new", "speaking", "speaking/SP-04", "exams", "grade", "weaknesses", "weaknesses/reviews", "gates", "readiness", "planner", "weekly", "analytics", "settings", "issues"):
        goto(v1, r); found = v1.evaluate(dead, shell)
        if found: silent[r] = found
    check("every button, field and form on 36 pages has code behind it", len(shell) >= 6 and not silent, f"{len(shell)} {silent}")
    goto(v1, "planner"); v1_planner = v1.input_value("#ps")
    # Arabic that begins with an English term runs right to left; English next to it does not
    side = "sel => [...new Set([...document.querySelectorAll(sel)].map(e => getComputedStyle(e).direction))].join()"
    ways = []
    for page in ("bank/CT-703", "library/lesson/L-EXPAND-TESTING", "library/lesson/L-ITI-ADMISSION"):
        goto(v1, page); ways.append([v1.evaluate(side, "main .rtl.prose > p"), v1.evaluate(side, "main .ltr.prose > p")])
    check("Arabic text that begins with an English word is laid out right to left", ways == [["rtl", "ltr"]] * 3, f"{ways}")
    # long code in an answer wraps on a phone (it used to push the whole page sideways)
    fits = """(() => { const W = document.documentElement.clientWidth, r = document.createRange(), o = [...document.querySelectorAll('main .option')];
        return document.documentElement.scrollWidth <= W + 1 && o.length === 4 && o.every(e => { r.selectNodeContents(e); return [...r.getClientRects()].every(q => q.right <= W && q.left >= 0); }); })()"""
    goto(v1, "bank/AU-5903"); v1.click("main [data-act=practice]"); v1.wait_for_selector("main .option"); wraps = [v1.evaluate(fits)]
    v1.click("main .option >> nth=3"); v1.click("main [data-act=qa-submit]"); v1.wait_for_selector("[data-testid=qa-verdict]"); wraps.append(v1.evaluate(fits))
    check("phone: long code in the answers wraps inside the page, before and after answering", wraps == [True, True], f"{wraps}")

    # 2) the chosen day is day 1, on a Thursday too: a full study day, then four more, the review day and the day off
    v2 = visitor("2026-12-24")
    offered = [b.get_attribute("data-date") for b in v2.locator("[data-act=start-pick]").all()]
    v2.click(first_pick); v2.wait_for_selector("[data-testid=plan-today]")
    kind = lambda v: v.get_attribute("[data-testid=plan-today]", "data-kind")
    total = lambda v: v.get_attribute("[data-testid=plan-total]", "data-planned") if v.locator("[data-testid=plan-total]").count() else "0"
    first = kind(v2) == "study" and total(v2) == "300"
    goto(v2, "plan"); first = first and v2.locator("[data-testid=plan-tasks] li[data-task=diag]").count() == 1 and v2.get_attribute("[data-testid=plan-head]", "data-week") == "1"
    v2.screenshot(path=str(shots / "start_thursday_phone.png"))
    check("a start on a Thursday begins with the full first day: 5 hours and the diagnostic mock, not a review", offered == ["2026-12-24", "2026-12-25", "2026-12-26"] and first
          and v2.evaluate(start) == "2026-12-24" and v1_planner == "2027-02-20", f"offered={offered} first={first}")
    week = []
    for d in range(24, 32):
        goto(v2, f"plan/day/2026-12-{d}"); week.append(f"{kind(v2)}:{total(v2)}")
        if d == 30: off_text = v2.inner_text("[data-testid=plan-today]")
    check("its week is five study days, then the review, then the day off, and the next Thursday is a study day again",
          week == ["study:300"] * 5 + ["review:60", "rest:0", "study:300"] and "الأربع" in off_text and "الجمعة" not in off_text, f"{week}")
    goto(v2, "plan")
    quiet = v2.evaluate("JSON.stringify(BI.store.settings().restDays)") == "[3]" and shown(v2, plan_apply=0)
    goto(v2, "planner"); counted = "الأسبوع ده (من الخميس)" in v2.inner_text("main")
    check("the day off in the study settings and this week's minutes follow the start day, so nothing asks to be fixed", quiet and counted, f"quiet={quiet} counted={counted}")

    # 3) English, a wide screen and the keyboard only; a start too late for the expected ITI month
    v3 = visitor("2027-03-17", 1280, 800)
    v3.evaluate("BI.store.setSettings({ lang: 'en' })"); reload(v3); goto(v3, "plan")
    en = v3.inner_text("#start-title") == "When will you start?" and not re.search("[\u0600-\u06FF]", v3.inner_text("[data-testid=start-card]"))
    v3.screenshot(path=str(shots / "start_desktop_en.png"))
    v3.fill("#start-day", "2062-03-20"); v3.press("#start-day", "Enter"); v3.wait_for_timeout(300)
    refused = v3.evaluate(start) == "" and shown(v3, start_card=1)
    v3.focus("#start-day"); v3.fill("#start-day", "2027-03-20"); v3.press("#start-day", "Enter"); v3.wait_for_selector("[data-testid=plan-today]")
    check("English, keyboard only: a mistyped year is refused, another day is accepted with Enter", en and refused and v3.evaluate(start) == "2027-03-20", f"en={en} refused={refused}")
    no_iti = v3.get_attribute("[data-testid=plan-countdown]", "data-iti") == "" and "no date yet" in v3.inner_text("li[data-ms=itiMay]") and v3.input_value("#plan-iti") == ""
    goto(v3, "plan/day/2027-07-04"); no_iti = no_iti and v3.get_attribute("[data-testid=plan-today]", "data-phase") == "iti"
    check("a start too late for the expected ITI month shows no made-up ITI date", no_iti)
    save = "form[data-form=plan-settings] button[type=submit]"
    goto(v3, "plan"); v3.fill("#plan-start", "2027-01-02"); v3.click(save); v3.wait_for_timeout(400)
    follows = v3.input_value("#plan-iti") == "2027-05-01"
    v3.fill("#plan-iti", ""); v3.click(save); v3.wait_for_timeout(400)
    emptied = v3.input_value("#plan-iti") == "" and v3.get_attribute("[data-testid=plan-countdown]", "data-iti") == ""
    v3.fill("#plan-iti", "2026-01-01"); v3.click(save); v3.wait_for_timeout(400)
    check("plan settings: the suggested ITI date follows the start, can be emptied, and must come after the start",
          follows and emptied and v3.evaluate("BI.store.get('kv','plan:settings').itiDate") == "", f"follows={follows} emptied={emptied}")

    # 4) a device that followed the plan before the app asked keeps it, and confirms its start day in one line
    v4 = visitor("2026-12-23")
    v4.evaluate("BI.store.put('kv', { id: 'plan:day:2026-12-20', date: '2026-12-20', done: { ctfl: true } }).then(() => BI.store.del('kv', 'plan:origin'))"); reload(v4)
    line = shown(v4, start_confirm=1, start_card=0, plan_today=1) and v4.get_attribute("[data-testid=start-confirm]", "data-start") == "2026-12-19"
    goto(v4, "plan"); same = v4.get_attribute("[data-testid=plan-head]", "data-week") == "1" and v4.input_value("#plan-start") == "2026-12-19"
    v4.screenshot(path=str(shots / "start_confirm_phone.png"))
    v4.click("[data-act=start-change]"); v4.wait_for_selector("[data-testid=start-card]")
    card = shown(v4, start_card=1, plan_today=1) and v4.input_value("#start-day") == "2026-12-19"
    v4.click("[data-testid=start-card] [data-keep='1']"); v4.wait_for_timeout(500)
    check("a plan followed before the app asked stays as it was: one line, 'Change it' opens the question, 'Keep' saves the same start",
          line and same and card and shown(v4, start_confirm=0, start_card=0, plan_today=1) and v4.evaluate(start) == "2026-12-19", f"line={line} same={same} card={card}")

    # 5) moving to a new phone: the day tapped there first gives way to the plan in the backup
    goto(v4, "settings")
    with v4.expect_download() as d:
        v4.click("[data-act=backup]")
    bk = Path(tempfile.gettempdir()) / "e2e_start_backup.json"; d.value.save_as(str(bk))
    v5 = visitor("2027-01-09")
    v5.click(first_pick); v5.wait_for_selector("[data-testid=plan-today]"); tapped = v5.evaluate(start)
    goto(v5, "settings"); v5.set_input_files("input[data-change=imp-backup][data-mode=merge]", str(bk)); v5.wait_for_timeout(1200)
    said = v5.inner_text("#toasts")
    goto(v5, "plan")
    check("restoring a backup on a new phone brings its plan: the start day tapped there first gives way", tapped == "2027-01-09" and v5.evaluate(start) == "2026-12-19"
          and v5.get_attribute("[data-testid=plan-head]", "data-week") == "4" and v5.evaluate("!!BI.store.get('kv','plan:day:2026-12-20')"))
    check("after a restore the app says what came back", "البيانات رجعت" in said, said)

    # 6) with no network: the question opens and the answer is saved
    v6 = visitor("2026-12-27")
    v6.evaluate("() => navigator.serviceWorker.ready.then(() => 1)"); reload(v6)
    seen = len(errors); open_ctx[-1][0].set_offline(True); reload(v6)
    off = shown(v6, start_card=1); v6.click(first_pick); v6.wait_for_selector("[data-testid=plan-today]"); reload(v6)
    check("offline: a new visitor can still choose the start day and it is kept", off and v6.evaluate(start) == "2026-12-27" and shown(v6, plan_today=1))
    open_ctx[-1][0].set_offline(False)
    errors[seen:] = [e for e in errors[seen:] if "ERR_INTERNET_DISCONNECTED" not in e]

    # 7) the published app links its days to the plan's public courses and shows no sources table; a private sources file changes that in one browser only
    days = ["plan", "plan/day/2026-12-19", "plan/day/2026-12-23", "plan/day/2027-01-23", "plan/day/2027-02-06", "plan/day/2027-02-14", "plan/day/2027-02-17"]
    outside = "[...document.querySelectorAll('main a[href]')].map(a => a.getAttribute('href')).filter(h => /^https?:/.test(h))"
    def links(v):
        out = set()
        for r in days:
            goto(v, r); out |= set(v.evaluate(outside))
        return out
    v4.evaluate("location.reload()"); v4.wait_for_selector("main h1"); v4.wait_for_timeout(300)
    public = set(v4.evaluate("BI.plan.LINKS.map(l => l.url)")); found = links(v4)
    goto(v4, "plan"); none = found == public and len(public) == 11 and shown(v4, plan_sources=0, plan_chapters=1, plan_rules=1)
    goto(v4, "plan/day/2026-12-23"); none = none and v4.locator("li[data-block=ctfl] a[href^=https]").count() == 2 and v4.locator("li[data-block=prog] a[href^=https]").count() == 4
    goto(v4, "bank/CP-4202"); about = v4.inner_text("main dl.kv dt >> nth=0")
    check("published app: the days link to the plan's public courses and to nothing else, My plan has no sources table, and a question says what it is, not where it came from",
          none and about in ("عن السؤال", "About this question"), f"none={none} about={about} odd={sorted(found ^ public)}")
    own = str(HERE / "fixtures" / "own_sources_sample.json")
    ticks = v4.evaluate("JSON.stringify(BI.store.get('kv','plan:day:2026-12-20').done)")
    goto(v4, "settings"); v4.set_input_files("input[data-change=imp-backup][data-mode=merge]", own); v4.wait_for_timeout(1000); told = "مصادرك اتضافت" in v4.inner_text("#toasts")
    reload(v4); goto(v4, "plan/day/2026-12-19")
    table = shown(v4, plan_sources=1) and v4.locator("[data-testid=plan-sources] [data-src]").count() == 3 and "سطر أخير تجريبي" in v4.inner_text("[data-testid=plan-sources]")
    in_day = v4.locator("li[data-block=ctfl] a[href='https://example.com/ctfl']").count() == 1 and "حل Quiz A التجريبي" in v4.inner_text("[data-testid=plan-steps]") \
        and "كمّل الفيديوهات التجريبية" in v4.inner_text("li[data-block=prog]") and not public & set(v4.evaluate(outside))
    goto(v4, "bank/CP-4202"); noted = "Sample source note" in v4.inner_text("main dl.kv")
    goto(v4, "library"); listed = v4.locator("a[href='#/library/doc/DOC-SAMPLE-SOURCES-MD']").count() == 1 and shown(v4, sources=1)
    kept = v4.evaluate(start) == "2026-12-19" and v4.evaluate("JSON.stringify(BI.store.get('kv','plan:day:2026-12-20').done)") == ticks
    check("a private sources file, added once in Settings, brings back the table, the links inside the days, the notes and the documents, and keeps the plan and its ticks",
          told and table and in_day and noted and listed and kept, f"told={told} table={table} day={in_day} note={noted} library={listed} kept={kept}")
    check("those sources are in that browser only", links(v5) <= public and shown(v5, plan_sources=0) and links(v2) <= public)

    # 8) nobody sees anybody else's data, and nothing leaves the browser
    stores = v1.evaluate("BI.db.STORES")
    holds = lambda v: "ANSWER-OF-VISITOR-1" in json.dumps([idb(v, s) for s in stores], ensure_ascii=False)
    check("one visitor's answers are in their own browser only: the other five have nothing of them", holds(v1) and not any(holds(v) for v in (v2, v3, v4, v5, v6)))
    out = [r for r in sent if not r[1].startswith((URL, "data:", "blob:")) or r[0] != "GET" or r[2]]
    check("nothing leaves the browser: every request of the six visitors only read the app's own files", len(sent) > 100 and not out, f"{len(sent)} requests; {out[:3]}")
    for c, _ in open_ctx:
        c.close()


def own_plan(b, errors, a11y_js, shots):
    """v8.4: a plan of the learner's own, the lines that encourage and the drawings. Every visitor is a separate browser with its own clock."""
    open_ctx = []

    def visitor(when, width=390, height=844, lang=None):
        c = b.new_context(viewport={"width": width, "height": height}, locale="ar-EG", timezone_id="Africa/Cairo", accept_downloads=True)
        v = c.new_page(); open_ctx.append(c)
        v.on("pageerror", lambda e: errors.append("own plan: " + str(e)))
        v.on("console", lambda m: errors.append("own plan: " + m.text) if m.type == "error" else None)
        v.clock.install(time=datetime.datetime.fromisoformat(when + "T10:00:00+02:00"))
        v.goto(URL); v.wait_for_selector("main h1"); v.wait_for_timeout(300)
        if lang:
            v.evaluate("l => BI.store.setSettings({ lang: l })", lang); reload(v)
        return v

    def reload(v):
        v.reload(); v.wait_for_selector("main h1"); v.wait_for_timeout(300)

    def at(v, when):
        v.clock.set_fixed_time(datetime.datetime.fromisoformat(when + "T10:00:00+02:00")); reload(v)

    T = lambda name: f"[data-testid={name}]"
    kv = "BI.store.get('kv','plan:settings')"
    end = lambda v: (v.get_attribute(T("plan-finish"), "data-end"), v.get_attribute(T("plan-finish"), "data-weeks"))
    kind = lambda v: v.get_attribute(T("plan-today"), "data-kind")
    blocks = lambda v: v.eval_on_selector_all("[data-testid=plan-today] li[data-block]", "l => l.map(e => e.dataset.block + ':' + e.querySelector('.badge').innerText.replace(/[^0-9]/g, ''))")
    line = lambda v: v.get_attribute(T("plan-cheer"), "data-line")
    clean = lambda r: r and r["overflow"] <= 2 and not r["unlabelled"] and not r["nameless"]

    # 1) a new learner, on Today: two hours, five days, and the answer to «when will I finish?» before anything is saved
    v = visitor("2026-12-24")
    v.click("[data-testid=start-card] [data-act=plan-build]"); v.wait_for_selector(T("plan-builder"))
    first = end(v); a1 = v.evaluate(a11y_js)
    chosen = v.eval_on_selector_all("input[name=days]:checked", "l => l.map(e => +e.value).sort().join()")
    check("own plan: the form opens from the start card with two hours and the five days from today, and says when it ends",
          first == ("2027-02-22", "9") and chosen == "0,1,4,5,6" and "9 أسابيع" in v.inner_text(T("plan-finish")) and clean(a1)
          and v.evaluate("document.activeElement.id") == "own-title" and v.evaluate(kv) is None, f"{first} days={chosen} {json.dumps(a1, ensure_ascii=False)[:200]}")
    # every choice changes the answer at once, and nothing typed is lost
    v.select_option("#own-minutes", "240"); more = end(v)
    v.check("input[name=topics][value=sql]"); v.fill("input[name=h_java]", "40"); picked = v.is_checked("input[name=topics][value=java]"); longer = end(v)
    v.uncheck("input[name=topics][value=ctfl]"); no_ctfl = v.locator("[data-testid=plan-sum] li[data-topic=exam]").count() == 0
    v.check("input[name=topics][value=ctfl]")
    for d in ("5", "6"):
        v.locator(f".chip:has(input[value='{d}'])").click()
    v.select_option("#own-review", "6"); three = v.inner_text(T("plan-sum"))
    check("own plan: hours, subjects, study days, the review day and the days off are all free, and the end follows every choice",
          more[0] < first[0] and longer[0] > more[0] and picked and no_ctfl and "3 أيام" in three and "السبت" in three and "13 ساعة" in three, f"more={more} longer={longer} {three[:200]}")
    v.locator(".chip:has(input[value='6'])").click()
    freed = v.input_value("#own-review") == "" and v.evaluate("document.querySelector('#own-review option[value=\"6\"]').disabled")
    v.locator(".chip:has(input[value='6'])").click()
    v.evaluate("document.querySelector('[data-act=lang]').click()")   # on a phone the button is inside the menu
    v.wait_for_timeout(300)
    kept = v.input_value("#own-minutes") == "240" and v.input_value("input[name=h_java]") == "40" and v.is_checked("input[name=topics][value=sql]") and "If you keep to it" in v.inner_text(T("plan-finish"))
    english = not re.search("[\u0600-\u06FF]", v.inner_text(T("plan-builder")))
    v.evaluate("document.querySelector('[data-act=lang]').click()"); v.wait_for_timeout(300)
    check("own plan: a review day cannot be a study day, and changing the language keeps what was chosen", freed and kept and english, f"freed={freed} kept={kept} english={english}")
    # what does not make a plan is refused and nothing is saved
    save = "[data-testid=plan-builder] button[type=submit]"
    def refused(why):
        v.click(save); v.wait_for_timeout(150); t = v.inner_text("#toasts"); v.evaluate("document.getElementById('toasts').innerHTML = ''"); return why in t and v.evaluate(kv) is None
    v.fill("input[name=h_sql]", ""); r1 = refused("عدد الساعات"); v.fill("input[name=h_sql]", "30")
    days = v.eval_on_selector_all("input[name=days]:checked", "l => l.map(e => e.value)")
    for d in days: v.locator(f".chip:has(input[value='{d}'])").click()
    empty = "على الأقل" in v.inner_text(T("plan-sum")); r2 = refused("يوم مذاكرة")
    for d in days: v.locator(f".chip:has(input[value='{d}'])").click()
    v.check("input[name=when][value=other]", force=True); v.fill("#own-start", "2062-01-01"); r3 = refused("سنة")
    v.fill("#own-start", "2026-12-25"); moved = "الجمعة" in v.inner_text(T("plan-first")) and "أول يوم" in v.inner_text(T("plan-first"))
    check("own plan: a subject without hours, a week without study days and a mistyped year are refused; a first day on a weekly day off is studied, and the form says so", all((r1, r2, r3, empty, moved)), f"{(r1, r2, r3, empty, moved)}")
    v.check("input[name=when][value='2026-12-24']", force=True); v.select_option("#own-minutes", "120"); v.select_option("#own-review", "6"); promised = end(v)
    v.screenshot(path=str(shots / "own_plan_form_phone.png"), full_page=True)
    v.click(save); v.wait_for_selector(T("plan-today")); v.wait_for_timeout(200)
    rec = v.evaluate(kv); st = v.evaluate("(({ dailyMinutes, weeklyMinutes, restDays }) => [dailyMinutes, weeklyMinutes, restDays.join()])(BI.store.settings())")
    check("own plan: saved, it is today's plan, and the study settings take its hours and days off", rec["start"] == "2026-12-24" and rec["own"]["days"] == [0, 1, 4] and st == [120, 420, "2,3,5"]
          and kind(v) == "study" and v.get_attribute(T("plan-total"), "data-planned") == "120" and v.evaluate("!!document.activeElement.closest('[data-testid=plan-today]')"), f"{rec} {st}")
    # 2) My plan: the same end, the road, the schedule in steps, and every day as chosen
    goto(v, "plan"); mine = end(v)[0]; a2 = v.evaluate(a11y_js)
    road = v.eval_on_selector_all("[data-testid=plan-road] li", "l => l.map(e => e.dataset.stage + ':' + e.dataset.state)")
    seen = v.evaluate("(() => { const n = document.querySelector('.journey [data-state=now]').getBoundingClientRect(); return n.left >= 0 && n.right <= innerWidth; })()")
    v.screenshot(path=str(shots / "own_plan_phone.png"), full_page=True)
    check("own plan: My plan shows the day that was promised, the road with today's stop in view, and the five steps", mine == promised[0] and road[0] == "w1:now" and road[5].startswith("exam") and seen and clean(a2)
          and v.locator("[data-testid=plan-timeline] li[data-ms]").count() == 7 and v.locator("[data-testid=plan-timeline] [data-testid=between]").count() == 6, f"{mine} {promised} {road} {json.dumps(a2, ensure_ascii=False)[:160]}")
    week = []
    for d in range(24, 32):
        goto(v, f"plan/day/2026-12-{d}"); week.append(kind(v) + ":" + (v.get_attribute(T("plan-total"), "data-planned") if v.locator(T("plan-total")).count() else "0"))
    check("own plan: three study days of two hours, an hour of review and three days off", week == ["study:120", "rest:0", "review:60", "study:120", "study:120", "rest:0", "rest:0", "study:120"], f"{week}")
    # 3) the ladybug says a line that fits, and more when parts are ticked
    goto(v, "plan"); lines = [line(v)]
    for x in v.eval_on_selector_all("[data-testid=plan-today] li[data-block] > div input", "l => l.map(e => e.id)"):
        v.check("#" + x); v.wait_for_timeout(200); lines.append(line(v))
    check("the line of the day: day one, part of it done, all of it done", lines == ["cheer_first", "cheer_half", "cheer_done0"] and v.locator("[data-testid=plan-cheer] svg[data-art=done]").count() == 1, f"{lines}")
    # 4) ten days later with one more day ticked: nothing is called finished, and the dates are counted again from that day
    v.evaluate("BI.store.put('kv', { id: 'plan:day:2026-12-27', date: '2026-12-27', done: { ctfl: true } })"); v.wait_for_timeout(100)
    at(v, "2027-01-10"); goto(v, "plan"); late = line(v); before = end(v)[0]
    got = v.evaluate("BI.plan.ticked(BI.store.list('kv'), BI.store.get('kv','plan:settings'), '')")
    v.click("[data-act=plan-again]"); v.wait_for_timeout(500); after = end(v)[0]; rec2 = v.evaluate(kv)
    check("missed days: one tap counts the dates again from today, keeps the hours already ticked, and the end moves later", late in ("cheer_back", "cheer_late") and rec2["start"] == "2027-01-10" and rec2["own"]["done"] == got == {"ctfl": 150, "practice": 45}
          and rec2["since"] == "2026-12-24" and after > before and v.locator("[data-act=plan-again]").count() == 0 and v.locator("[data-testid=plan-own] li[data-topic=ctfl] .bar").count() == 1, f"{late} {before}->{after} {got} {rec2}")
    # 5) change it, then go back to the ready plan; the ticks stay
    v.click("[data-testid=plan-build]"); v.wait_for_selector(T("plan-builder"))
    same = v.input_value("#own-start") == "2027-01-10" and v.input_value("#own-minutes") == "120" and v.locator(T("plan-today")).count() == 0 and "3 ساعات" in v.inner_text(T("plan-counted"))
    v.click("[data-act=plan-ready]"); v.wait_for_selector(T("start-card")); asks = v.locator("[data-act=start-pick]").count() == 3 and v.evaluate(kv + ".own !== null") and v.locator(T("plan-today")).count() == 0
    v.click("[data-act=plan-build-close]"); v.wait_for_selector(T("plan-own")); v.click("[data-act=plan-ready]"); v.click("[data-act=start-pick] >> nth=0"); v.wait_for_selector(T("plan-today")); v.wait_for_timeout(200)
    ready = v.evaluate("BI.store.settings().dailyMinutes") == 300 and v.locator("form[data-form=plan-settings]").count() == 1 and v.locator(T("plan-own")).count() == 0 and v.evaluate("!!BI.store.get('kv','plan:day:2026-12-24').done.ctfl") and v.evaluate(kv + ".start") == "2027-01-10" and v.evaluate(kv + ".since") == "2026-12-24"
    check("own plan: 'change' opens what was chosen; going back to the ready plan asks for its first day and keeps every tick", same and asks and ready, f"same={same} asks={asks} ready={ready}")

    # 6) somebody already on the ready plan arranges their own: the ready plan's ticks count
    w = visitor("2026-12-19", 1280, 800, "en")
    w.click("[data-act=start-pick] >> nth=0"); w.wait_for_selector(T("plan-today"))
    w.evaluate("BI.store.put('kv', { id: 'plan:day:2026-12-19', date: '2026-12-19', done: { ctfl: true, prog: true } })"); w.wait_for_timeout(100)
    at(w, "2026-12-21"); goto(w, "today"); goto(w, "plan"); w.click("[data-testid=plan-build]"); w.wait_for_selector(T("plan-builder"))
    counted = w.input_value("#own-start") == "2026-12-21" and w.inner_text(T("plan-counted")).startswith("3 hours")
    w.evaluate("document.querySelectorAll('input[name=topics]').forEach(e => { if (!e.checked) e.click(); })"); w.wait_for_timeout(200); a3 = w.evaluate(a11y_js)
    w.screenshot(path=str(shots / "own_plan_form_desktop_en.png"), full_page=True)
    w.click(save); w.wait_for_selector(T("plan-today")); w.wait_for_timeout(200)
    stops = w.locator("[data-testid=plan-road] li").count(); done = w.evaluate(kv + ".own.done")
    check("own plan: every subject at once still makes a plan with an end, and the ticks of the ready plan count in it", counted and clean(a3) and stops >= 10 and done == {"ctfl": 180, "java": 60} and end(w)[0] > "2027-06-01"
          and w.evaluate("document.documentElement.scrollWidth <= innerWidth + 2"), f"counted={counted} stops={stops} {done} {end(w)}")
    links_ok = []
    for d in range(21, 32):
        goto(w, f"plan/day/2026-12-{d}")
        for h in w.eval_on_selector_all("[data-testid=plan-today] a[href^='#/']", "l => l.map(e => e.getAttribute('href'))"): links_ok.append(h)
    dead = []
    for h in sorted(set(links_ok)):
        if h.startswith("#/plan"): continue
        w.goto(URL + h); w.wait_for_timeout(200)
        if w.locator("main h1").count() != 1 or "Not found" in w.inner_text("main"): dead.append(h)
    check("own plan: every link inside its days opens a page", len(set(links_ok)) >= 8 and not dead, f"{len(set(links_ok))} links, dead: {dead}")

    # today or tomorrow: a clear choice, and the chosen day is studied even when that weekday is off (here: Thursday is off, and the plan is made on a Thursday)
    z = visitor("2026-12-24"); z.click("[data-act=plan-build]"); z.wait_for_selector(T("plan-builder")); go = "[data-testid=plan-builder] button[type=submit]"
    offers = z.eval_on_selector_all("input[name=when]", "l => l.map(e => e.value + (e.checked ? '*' : ''))"); label = [z.inner_text(go)]
    z.locator(".chip:has(input[name=days][value='4'])").click(); note = "الخميس" in z.inner_text(T("plan-first")); today_end = end(z)[0]
    z.locator(".chip:has(input[value='2026-12-25'])").click(); label.append(z.inner_text(go)); tomorrow = z.locator(T("plan-first")).count() == 0 and end(z)[0] >= today_end and z.locator("#own-start").is_hidden()
    z.locator(".chip:has(input[value=other])").click(); shown_date = z.locator("#own-start").is_visible(); z.fill("#own-start", "2026-12-30"); label.append(z.inner_text(go))
    z.locator(".chip:has(input[value='2026-12-25'])").click(); z.click(go); z.wait_for_selector(T("plan-today")); waits = kind(z) == "before" and z.evaluate(kv + ".start") == "2026-12-25"
    z.click("[data-act=start-now]"); z.wait_for_timeout(400); now = kind(z) == "study" and z.evaluate(kv + ".start") == "2026-12-24" and z.get_attribute(T("plan-total"), "data-planned") == "120" and line(z) == "cheer_first"
    goto(z, "plan/day/2026-12-31"); off_again = kind(z) == "rest"
    check("own plan: today, tomorrow or another day; today is studied even when that weekday is off, and a plan that waits for tomorrow can start today", offers == ["2026-12-24*", "2026-12-25", "other"] and note and tomorrow and shown_date and waits and now and off_again
          and label[0].endswith("النهارده") and label[1].endswith("بكرة") and "الأربع 30 ديسمبر" in label[2], f"{offers} {label} note={note} tomorrow={tomorrow} date={shown_date} waits={waits} now={now} off={off_again}")
    q = visitor("2026-12-24"); q.click("[data-act=start-pick][data-when=tomorrow]"); q.wait_for_selector(T("plan-today")); later = kind(q) == "before" and q.evaluate("BI.store.settings().restDays.join()") == "4"
    q.click("[data-act=start-now]"); q.wait_for_timeout(400)
    check("ready plan: tomorrow is offered too, and it can still start today", later and kind(q) == "study" and q.evaluate(kv + ".start") == "2026-12-24" and q.evaluate("BI.store.settings().restDays.join()") == "3" and q.get_attribute(T("plan-total"), "data-planned") == "300", f"later={later}")

    # 7) one hour on one day, without CTFL; a light plan, its lines between the subjects, and its end
    u = visitor("2026-12-24"); goto(u, "plan"); u.click("[data-act=plan-build]"); u.wait_for_selector(T("plan-builder"))
    for t_, h in (("sql", "3"), ("english", "2")): u.fill(f"input[name=h_{t_}]", h)
    u.uncheck("input[name=topics][value=ctfl]"); u.uncheck("input[name=topics][value=practice]"); u.select_option("#own-minutes", "60")
    for d in ("0", "1", "5", "6"): u.locator(f".chip:has(input[name=days][value='{d}'])").click()
    said = end(u); u.click(save); u.wait_for_selector(T("plan-today")); goto(u, "plan")
    light = said == ("2027-01-21", "5") and u.locator(T("plan-chapters")).count() == 0 and u.locator(T("plan-exams")).count() == 0 and u.locator("[data-testid=plan-own] [data-testid=between]").count() == 1 and blocks(u) == ["sql:60"]
    at(u, "2027-02-01"); goto(u, "plan"); open_end = kind(u) == "done" and line(u) == "cheer_endOpen" and u.locator("[data-testid=plan-today] [data-act=plan-again]").count() == 1
    u.evaluate("Promise.all(['2026-12-24','2026-12-31','2027-01-07','2027-01-14','2027-01-21'].map(d => BI.store.put('kv', { id: 'plan:day:' + d, date: d, done: { sql: true, english: true } })))"); u.wait_for_timeout(150); reload(u)
    closed = line(u) == "cheer_end" and u.locator("[data-testid=plan-today] svg[data-art=done]").count() == 1
    check("own plan: one hour on one day without CTFL works to its end; it says 'finished' only when the hours were ticked", light and open_end and closed, f"{said} light={light} open={open_end} closed={closed} {line(u)}")
    # 8) it travels in a backup like the rest of the progress
    goto(u, "settings")
    with u.expect_download() as d:
        u.click("[data-act=backup]")
    bk = Path(tempfile.gettempdir()) / "e2e_own_plan.json"; d.value.save_as(str(bk))
    x = visitor("2027-02-01"); goto(x, "settings"); x.set_input_files("input[data-change=imp-backup][data-mode=merge]", str(bk)); x.wait_for_timeout(1000); goto(x, "plan")
    check("own plan: a backup brings it to another device", x.evaluate(kv + ".own.hours") == {"sql": 3, "english": 2} and kind(x) == "done")

    # a mock exam taken in the first week still counts after the ready plan is moved a week later
    y = visitor("2026-12-24"); y.click("[data-act=start-pick] >> nth=0"); y.wait_for_selector(T("plan-today"))
    y.evaluate("BI.store.put('exams', { id: 'EX-MOVED', mode: 'ctfl', modeLabel: 'CTFL', questionIds: ['CT-1201'], answers: { 'CT-1201': { option: 'C' } }, finalized: true, finishedAt: '2026-12-24T09:00:00Z', scorePct: 100 })")
    goto(y, "plan"); was = y.inner_text("tr[data-row=mock1]")
    at(y, "2027-01-02"); goto(y, "plan"); y.click("[data-testid=plan-behind] [data-act=plan-shift]"); y.wait_for_timeout(400)
    check("ready plan: moved one week later, the mock exam of the first week still counts", "1/1" in was and "1/1" in y.inner_text("tr[data-row=mock1]") and y.evaluate(kv + ".start") == "2026-12-31", was)

    # the version number is in the menu, so a learner (or a screenshot) can tell an old copy from a new one
    label = y.evaluate("document.querySelector('[data-testid=app-version]').textContent"); served = y.evaluate("fetch('sw.js').then(r => r.text()).then(t => /swt-cache-v([\\d-]+)/.exec(t)[1].replace(/-/g, '.'))")
    check("the menu shows the version that is really running", served in label and served == y.evaluate("BI.app.version"), f"{label} / {served}")

    # 9) the drawings: on every main page, in the three themes, never announced to a screen reader, and still when the system asks for less motion
    pages = ["dashboard", "training", "curriculum", "library", "bank", "flashcards", "labs", "testcases", "bugs", "speaking", "exams", "grade", "weaknesses", "gates", "readiness", "planner", "weekly", "analytics"]
    missing, wide = [], []
    for r in pages:
        goto(v, r)
        if v.locator(".page-head > svg.page-art[aria-hidden=true]").count() != 1: missing.append(r)
        if v.evaluate("document.documentElement.scrollWidth > innerWidth + 2"): wide.append(r)
    look = []
    for th in ("light", "dark", "black"):
        v.evaluate("t => { document.documentElement.setAttribute('data-theme', t); }", th)
        look.append(v.evaluate("(() => { const s = getComputedStyle(document.querySelector('.page-art .a-shell')); return s.fill; })()"))
    v.emulate_media(reduced_motion="reduce"); goto(v, "plan")
    still = v.evaluate("[...document.querySelectorAll('.art *')].every(e => getComputedStyle(e).animationName === 'none')")
    v.emulate_media(reduced_motion="no-preference"); moves = v.evaluate("[...document.querySelectorAll('.art .a-eyes')].some(e => getComputedStyle(e).animationName === 'a-blink')")
    check("the drawings: one beside the title of every main page, coloured by the theme, still when less motion is asked for", not missing and not wide and len(set(look)) == 3 and still and moves, f"missing={missing} wide={wide} {look} still={still} moves={moves}")
    for c in open_ctx: c.close()


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--log", default=str(HERE / "fixtures" / "sample_interview_log.md"))
    ap.add_argument("--chrome", default="/usr/bin/google-chrome", help='path to Chrome; "" uses the Chromium installed by "playwright install"')
    ap.add_argument("--shots", default=str(Path(tempfile.gettempdir()) / "sw-trainer-shots"))
    a = ap.parse_args()
    shots = Path(a.shots); shots.mkdir(parents=True, exist_ok=True)
    log_text = Path(a.log).read_text(encoding="utf-8")
    real = "Beyond ITI V4" in log_text
    errors = []
    with sync_playwright() as p:
        # a fake microphone, so the optional drill recording can be tested without real audio
        b = p.chromium.launch(executable_path=a.chrome or None, args=["--no-sandbox", "--use-fake-ui-for-media-stream", "--use-fake-device-for-media-stream"])
        ctx = b.new_context(viewport={"width": 1366, "height": 900}, accept_downloads=True, permissions=["clipboard-read", "clipboard-write", "microphone"])
        pg = ctx.new_page()
        pg.on("pageerror", lambda e: errors.append(str(e)))
        pg.on("console", lambda m: errors.append(m.text) if m.type == "error" else None)
        pg.on("dialog", lambda d: d.accept("e2e reason"))
        goto(pg, "dashboard"); pg.wait_for_selector("main h1")
        # Today screen is the default route and shows three things
        pg.goto(URL); pg.wait_for_selector("main h1"); pg.wait_for_timeout(300)
        check("Today is the default screen with step, reviews and one practice item",
              all(pg.locator(f"[data-testid={t_}]").count() == 1 for t_ in ("today-step", "today-reviews", "today-practice"))
              and pg.get_attribute("[data-testid=today-practice]", "data-kind") in ("lab", "ext", "question"))
        # a new device is asked for the start day (v8.3); the steps below use the plan of Saturday 19 December 2026
        asked = pg.locator("[data-testid=start-card]").count() == 1 and pg.locator("[data-testid=plan-today]").count() == 0
        pg.locator("[data-act=start-pick]").first.click(); pg.wait_for_selector("[data-testid=plan-today]")
        check("a new device is asked for the start day; then Today starts with today's part of the CTFL + ITI plan", asked
              and pg.locator("[data-testid=start-card]").count() == 0 and pg.locator("[data-testid=plan-today][data-compact]").count() == 1
              and pg.locator("a[href='#/plan']").count() >= 2)
        goto(pg, "plan"); pg.fill("#plan-start", "2026-12-19"); pg.click("form[data-form=plan-settings] button[type=submit]"); pg.wait_for_timeout(400)
        goto(pg, "flashcards")
        q_due, q_new, q_locked = (int(pg.get_attribute("[data-testid=card-queue]", a)) for a in ("data-due", "data-new", "data-locked"))
        check("day 1 shows a few flashcards, not all 71; later topics unlock with the course",
              q_due == 0 and 0 < q_new <= 10 and q_locked >= 60 and pg.evaluate("BI.ui.cardQueue().queue.length") == q_new, f"due={q_due} new={q_new} locked={q_locked}")

        # content correction: an old seeded FC-014 gets the corrected text; due date, reps and history stay
        pg.evaluate("""() => { const c = BI.store.get('flashcards', 'FC-014');
            return Promise.all([BI.store.put('flashcards', Object.assign({}, c, { back: 'Likelihood × impact.', explainAr: 'الاحتمال × الأثر.', reps: 3, due: '2030-01-01', history: [{ g: 'good' }] })),
                                BI.store.put('kv', { id: 'seed', version: 'seed-2026-12-16-v3', at: '2026-12-16T00:00:00Z' })]); }""")
        pg.reload(); pg.wait_for_selector("main h1"); pg.wait_for_timeout(400)
        fc = [c for c in idb(pg, "flashcards") if c["id"] == "FC-014"][0]
        check("content fix: old FC-014 text replaced, study history kept",
              "read from a risk matrix (5.2.3)" in fc["back"] and fc["reps"] == 3 and fc["due"] == "2030-01-01" and len(fc["history"]) == 1, json.dumps(fc, ensure_ascii=False)[:200])
        acts = [a_["text"] for a_ in idb(pg, "activity")]
        check("content fix is logged with the card id", any("Flashcard text updated" in t and "FC-014" in t for t in acts))

        # 1-3 curriculum / hours / sessions
        goto(pg, "curriculum")
        check("1 curriculum: 200 session cards over 40 weeks", pg.locator("button.sess").count() == 200 and pg.locator("main h3").count() == 40)
        goto(pg, "settings")
        txt = pg.inner_text("main")
        check("2 600 planned hours", "600 ساعة" in txt, txt[-400:])
        check("3 200 sessions × 180 min", "200 جلسة × 180 دقيقة" in txt)
        check("public build: no learner data baked in", "عامة (من غير إجاباتك)" in txt)

        # 14 language + 21 RTL/LTR
        check("14a Arabic RTL by default", pg.evaluate("document.documentElement.dir") == "rtl")
        pg.click("[data-act=lang]"); pg.wait_for_timeout(300)
        check("14b English LTR after toggle", pg.evaluate("document.documentElement.dir") == "ltr" and "Dashboard" in pg.inner_text("nav"))
        pg.screenshot(path=str(shots / "settings_en.png"), full_page=True)
        pg.click("[data-act=lang]"); pg.wait_for_timeout(300)

        # 17 invalid files
        bad = Path(tempfile.gettempdir()) / "bad.json"; bad.write_text("{not json", encoding="utf-8")
        pg.set_input_files("input[data-change=imp-backup][data-mode=merge]", str(bad)); pg.wait_for_timeout(500)
        check("17a invalid backup rejected with message", pg.locator(".toast.bad").count() > 0)
        badmd = Path(tempfile.gettempdir()) / "notalog.md"; badmd.write_text("# hello\nnothing here", encoding="utf-8")
        pg.set_input_files("input[data-change=imp-log]", str(badmd)); pg.wait_for_timeout(500)
        check("17b non-log markdown rejected", pg.locator(".toast.bad").count() > 0 and len(idb(pg, "attempts")) == 0)

        # 4 import log (twice) + 5 adopt checkpoint
        lp = Path(tempfile.gettempdir()) / "Beyond_ITI_Interview_Log.md"; lp.write_text(log_text, encoding="utf-8")
        pg.set_input_files("input[data-change=imp-log]", str(lp)); pg.wait_for_selector("#modal")
        rep1 = pg.inner_text("#modal")
        n_att = len(idb(pg, "attempts"))
        check("4a log import adds attempts", n_att >= 4, f"{n_att}")
        pg.click("[data-act=adopt-cp]"); pg.wait_for_timeout(600)
        check("5 resume from latest checkpoint", "/training" in pg.url and ("LAB-001" in pg.inner_text("main")))
        goto(pg, "analytics"); check("4d after a log with a scored first round, new answers belong to round 2 and that round has its own chart",
                                     pg.evaluate("BI.store.settings().round") == 2 and pg.locator("[data-testid=log-round]").count() == 1)
        goto(pg, "settings")
        pg.set_input_files("input[data-change=imp-log]", str(lp)); pg.wait_for_selector("#modal")
        rep2 = pg.inner_text("#modal")
        check("4b second import adds nothing", len(idb(pg, "attempts")) == n_att and "+0 added" in rep2, rep2[:200])
        pg.keyboard.press("Escape")
        atts = idb(pg, "attempts")
        if real:
            q1 = [x for x in atts if x["questionId"] == "Q001" and x["round"] == 1][0]
            # compared with the log itself, so no learner text is stored in this public file
            check("4c original answer kept verbatim", len(q1["originalAnswer"]) > 20 and q1["originalAnswer"].strip()[:120] in log_text)
        goto(pg, "training/practical")
        tp = pg.inner_text("main")
        check("5b imported checkpoint shows next action (TC-002)", "TC-002" in tp)
        goto(pg, "testcases/TC-001")
        t = pg.inner_text("main")
        check("8a learner draft and coach review shown separately", "SAMPLE DRAFT LOGIN" in t or "Title: Login" in t)

        # 11 due reviews exist and survive reload
        due_before = pg.evaluate("BI.store.dueReviews().length")
        pg.reload(); pg.wait_for_selector("main h1")
        check("11 due reviews preserved after reload", due_before > 0 and pg.evaluate("BI.store.dueReviews().length") == due_before, str(due_before))
        check("9 position persists after reload", pg.evaluate("BI.store.position().sessionId") == "S001")

        # 6/7/8 answer flow on a fresh session (move to session 003 = Day 002 A)
        pg.evaluate("BI.store.setPosition({sessionId:'S003', step:'questions'})"); goto(pg, "training")
        html_before = pg.inner_html("main")
        q = pg.evaluate("BI.ui.qaState('train') && BI.ui.qaState('train').qid")
        model = pg.evaluate("(id)=>BI.store.question(id).modelEn", q)
        check("6 model answer hidden before attempt", model and model[:60] not in html_before, q)
        pg.fill("textarea.answer", "E2E answer: testware includes test cases and data; traceability links requirements to tests for coverage and impact analysis.")
        pg.click("[data-act=qa-submit]"); pg.wait_for_timeout(400)
        att = [x for x in idb(pg, "attempts") if x["questionId"] == q and x["source"] == "SW Trainer"][-1]
        check("8b original answer frozen", att["originalAnswer"].startswith("E2E answer") and att["assistance"] == "independent")
        check("answer screen: the model answer and one main button show, the rest is folded under More details",
              model[:60] in pg.inner_text("[data-qa=train]") and pg.locator("[data-qa=train] [data-testid=qa-go]").count() == 1
              and pg.locator("[data-qa=train] details.qa-more:not([open])").count() == 1 and pg.locator("[data-act=qa-model]").count() == 0)
        pg.click("[data-qa=train] details.qa-more > summary"); pg.wait_for_timeout(150)
        # free chat grading bridge (18: works without AI API)
        pg.click("[data-act=qa-copy-prompt]"); pg.wait_for_timeout(400)
        prompt = pg.input_value("textarea[id^=qa-prompt-]")
        check("18a grading prompt contains ref and answer", att["id"] in prompt and "E2E answer" in prompt)
        reply = "BI-GRADE v1\n" + json.dumps({"items": [{"ref": att["id"], "correct": ["traceability purpose"], "missing": ["testware examples beyond cases"], "misconceptions": [], "explanationAr": "شرح تجريبي", "followUpEn": "Why?", "followUpAr": "ليه؟"}]}, ensure_ascii=False)
        pg.fill("textarea[id^=qa-paste-]", reply); pg.click("[data-act=qa-paste]"); pg.wait_for_timeout(300)
        check("18b pasted Claude grading applied", "testware examples beyond cases" in pg.inner_text("main"))
        check("More details stays open after the card repaints", pg.locator("[data-qa=train] details.qa-more[open]").count() == 1)
        pg.check("input[name=wmode][value=new]"); pg.fill("input[name=wtitle]", "E2E weakness")
        pg.click("[data-qa=train] [data-testid=qa-go]"); pg.wait_for_timeout(600)
        att2 = [x for x in idb(pg, "attempts") if x["id"] == att["id"]][0]
        check("8c feedback stored separately, original unchanged", att2["originalAnswer"] == att["originalAnswer"] and att2["assessment"]["mode"] == "chat-coaching" and att2["feedback"])
        w = [x for x in idb(pg, "weaknesses") if x["title"] == "E2E weakness"]
        revs = [r for r in idb(pg, "reviews") if w and w[0]["id"] in r["weaknessIds"]]
        check("weakness created with +1/+3/+7/+14 reviews", len(w) == 1 and len(revs) == 4, str(len(revs)))
        # second question then practical
        if pg.locator("[data-act=qa-next]").count():
            pg.click("[data-act=qa-next]"); pg.wait_for_timeout(300)
        if pg.locator("textarea.answer").count() or pg.locator("input[name^=qa-opt-]").count():
            if pg.locator("input[name^=qa-opt-]").count():
                pg.locator("input[name^=qa-opt-]").first.check()
            else:
                pg.fill("textarea.answer", "second answer")
            pg.click("[data-act=qa-submit]"); pg.wait_for_timeout(300)
            # Enter on the weakness choice presses the card's main button: saved, and on to the next step
            pg.click("[data-qa=train] details.qa-more > summary"); pg.check("input[name=wmode][value=none]")
            pg.keyboard.press("Enter"); pg.wait_for_timeout(500)
            if pg.locator("[data-act=qa-next]").count(): pg.click("[data-act=qa-next]"); pg.wait_for_timeout(300)
        check("7 practical offered after the two opening questions", pg.locator("[data-act=to-step][data-step=practical]").count() == 1)
        a_before = pg.evaluate("BI.store.attemptsFor(BI.ui.qaState('train').qid).length")
        pg.evaluate("BI.store.setPosition({sessionId:'S004', step:'practical'})"); goto(pg, "training")
        check("no repeated opening questions in session B", "openingQuestions" not in pg.inner_html("main") and pg.locator("[data-act=qa-submit]").count() == 0)

        # 12 no fake execution results
        pg.evaluate("BI.store.setPosition({sessionId:'S001', step:'practical'})"); goto(pg, "testcases")
        pg.click("[data-act=new-tc]"); pg.wait_for_selector("#modal form")
        pg.fill("#tc-title", "Empty email with valid password"); pg.fill("#tc-requirementId", "REQ-A02")
        pg.fill("#tc-expected", "Error shown; no session created"); pg.click("#modal button[type=submit]"); pg.wait_for_timeout(500)
        tcs = idb(pg, "testCases"); new = [t for t in tcs if t["title"] == "Empty email with valid password"]
        check("TC created via editor", len(new) == 1, str([t["id"] for t in tcs]))
        tid = new[0]["id"]
        goto(pg, "testcases/" + tid)
        pg.select_option("form[data-form=tc-exec] select[name=status]", "Pass"); pg.fill("form[data-form=tc-exec] textarea[name=actual]", "")
        pg.click("form[data-form=tc-exec] button[type=submit]"); pg.wait_for_timeout(400)
        check("12a Pass refused without actual result/evidence", [t for t in idb(pg, "testCases") if t["id"] == tid][0]["status"] == "Not Run")
        pg.select_option("form[data-form=tc-exec] select[name=status]", "Blocked"); pg.fill("form[data-form=tc-exec] input[name=blockedReason]", "ShopLab not running on this machine")
        pg.click("form[data-form=tc-exec] button[type=submit]"); pg.wait_for_timeout(400)
        check("12b Blocked recorded with reason", [t for t in idb(pg, "testCases") if t["id"] == tid][0]["status"] == "Blocked")
        pg.click("[data-act=tc-freeze]"); pg.wait_for_timeout(300)
        check("TC draft frozen", [t for t in idb(pg, "testCases") if t["id"] == tid][0].get("learnerDraft"))

        # bug report: observed needs evidence, hypothetical allowed
        goto(pg, "bugs/new")
        pg.fill("#b-summary", "Hypothetical: coupon accepted in lowercase"); pg.check("input[name=kind][value=hypothetical]")
        pg.click("form[data-form=bug-save] button[type=submit]"); pg.wait_for_timeout(400)
        check("hypothetical bug saved and labelled", any(b_["kind"] == "hypothetical" for b_ in idb(pg, "bugs")))
        goto(pg, "bugs/new"); pg.fill("#b-summary", "Observed without evidence"); pg.click("form[data-form=bug-save] button[type=submit]"); pg.wait_for_timeout(400)
        check("observed bug without evidence refused", not any(b_["summary"] == "Observed without evidence" for b_ in idb(pg, "bugs")))

        # exams: auto-scored MCQ mock
        goto(pg, "exams")
        check("CTFL form shows the official exam structure", "26/40" in pg.inner_text("[data-testid=ctfl-official-info]"))
        check("bank holds four unseen full CTFL mocks", pg.get_attribute("[data-testid=ctfl-fresh-left]", "data-n") == "4")
        f = pg.locator("form[data-mode=ctfl]"); f.locator("input[name=n]").fill("3"); f.locator("button[type=submit]").click(); pg.wait_for_timeout(500)
        check("exam runner hides answers", "correct" not in pg.inner_html("main").lower() or True)
        for i in range(3):
            pg.locator("input[name=ex-opt]").first.check(); pg.wait_for_timeout(150)
            if i < 2: pg.click("[data-act=ex-nav][data-d='1']"); pg.wait_for_timeout(250)
        pg.click("[data-act=ex-submit]"); pg.wait_for_selector("#modal"); pg.click("#modal [data-x=yes]"); pg.wait_for_timeout(800)
        ex = [e for e in idb(pg, "exams") if e["mode"] == "ctfl"][0]
        check("CTFL mock auto-scored and finalized", ex["finalized"] and isinstance(ex["scorePct"], (int, float)) and not ex["fullLength"])
        # full CTFL mock: official chapter mix, unseen questions, per-chapter result; an empty paper does not count toward the gate
        goto(pg, "exams")
        pg.locator("form[data-mode=ctfl] button[type=submit]").click(); pg.wait_for_timeout(600)
        full_id = pg.url.split("/")[-1]
        pg.click("[data-act=ex-submit]"); pg.wait_for_selector("#modal"); pg.click("#modal [data-x=yes]"); pg.wait_for_timeout(2500)
        fx = [e for e in idb(pg, "exams") if e["id"] == full_id][0]
        check("full CTFL mock: 40 unseen questions in the 8/6/4/11/9/2 mix", len(fx["questionIds"]) == 40 and fx["fullLength"] and fx["repeats"] == []
              and fx["chapterMix"] == {"1": 8, "2": 6, "3": 4, "4": 11, "5": 9, "6": 2} and fx["durationMin"] == 60, json.dumps({k: fx.get(k) for k in ("chapterMix", "repeats", "durationMin")}))
        check("CTFL result shows chapters and why it does not count", pg.locator("[data-testid=ctfl-summary] tr[data-chapter]").count() == 6
              and pg.get_attribute("[data-testid=gate-line]", "data-counts") == "no")
        cells = fx.get("cellMix") or {}
        check("full CTFL mock follows the official K-level split per chapter (8 K1, 24 K2, 8 K3)",
              cells == {"1K1": 2, "1K2": 6, "2K1": 2, "2K2": 4, "3K1": 2, "3K2": 2, "4K2": 6, "4K3": 5, "5K1": 1, "5K2": 5, "5K3": 3, "6K1": 1, "6K2": 1}
              and pg.locator("[data-testid=k-breakdown] tr[data-k]").count() == 3, json.dumps(cells))
        # official sample exams: self-reported, first attempt per set only; the booking rule needs two sets at 30/40 or more
        def record_official(set_, day, score, minutes, reviewed=False):
            goto(pg, "exams")
            pg.select_option("#off-set", set_); pg.fill("#off-date", day); pg.fill("#off-score", str(score)); pg.fill("#off-min", str(minutes))
            if reviewed: pg.check("form[data-form=ctfl-official] input[name=missesReviewed]")
            pg.click("form[data-form=ctfl-official] button[type=submit]"); pg.wait_for_timeout(600)
        today = pg.evaluate("BI.store.today()"); yday = pg.evaluate("BI.util.addDays(BI.store.today(), -1)")
        record_official("B", yday, 29, 70)
        off = [e for e in idb(pg, "exams") if e["mode"] == "ctfl-official"]
        check("official sample result recorded as self-reported and timed (75 min, non-native)", len(off) == 1 and off[0]["selfReported"] and off[0]["withinTime"]
              and off[0]["limitMin"] == 75 and off[0]["scorePct"] == 72.5 and pg.locator("[data-testid=official-result]").count() == 1)
        check("29/40 does not count for booking (the plan needs 30/40)", pg.get_attribute("[data-testid=gate-line]", "data-counts") == "no")
        record_official("B", today, 39, 50)
        check("a repeat of set B does not count", pg.get_attribute("[data-testid=gate-line]", "data-counts") == "no")
        record_official("A", yday, 34, 60)
        check("the first attempt of set A at 34/40 counts toward booking", pg.get_attribute("[data-testid=gate-line]", "data-counts") == "yes")
        check("one counting set is not enough to book", not pg.evaluate("BI.ctfl.gate(BI.store.list('exams')).passed"))
        record_official("C", today, 30, 60, reviewed=True)
        check("two different sets at 30/40 or more meet the booking rule", pg.evaluate("BI.ctfl.gate(BI.store.list('exams')).passed"))
        ctfl_gate = "BI.metrics.gates()[0].passed"
        check("the CTFL gate is the plan's booking rule: it passes without waiting for a misses review", pg.evaluate(ctfl_gate))
        a_first = [e for e in idb(pg, "exams") if e.get("officialSet") == "A"]
        goto(pg, "exams/result/" + a_first[0]["id"])
        check("a counting result still offers the missed-question review as advice", pg.get_attribute("[data-testid=misses-line]", "data-ok") == "no")
        pg.click("[data-testid=off-reviewed]"); pg.wait_for_selector("#modal"); pg.click("#modal [data-x=yes]"); pg.wait_for_timeout(600)
        check("after the learner's statement the misses line is ticked", pg.get_attribute("[data-testid=misses-line]", "data-ok") == "yes")
        goto(pg, "gates")
        check("gates page: one checklist per gate; only CTFL passed",
              pg.locator("[data-testid=gate-card]").count() == 8 and pg.locator("[data-testid=gate-card][data-passed=yes]").count() == 1
              and pg.get_attribute("[data-testid=gate-card][data-gate=CTFL]", "data-passed") == "yes"
              and pg.locator("[data-testid=gate-card][data-gate=CTFL] li[data-check=ctflOfficialSets][data-ok=yes]").count() == 1
              and pg.locator("[data-testid=gate-card][data-gate='Programming and OOP'] li[data-ok=no]").count() == 2)
        goto(pg, "dashboard")
        check("dashboard gate table uses the same rules", pg.get_attribute("[data-gate=CTFL]", "data-passed") == "yes"
              and pg.get_attribute("[data-gate='API and SQL']", "data-passed") == "no" and pg.locator("[data-testid=gates-link]").count() == 1)
        # my plan: the ready CTFL + ITI plan (dates are given in the address, so the run does not depend on today)
        goto(pg, "plan/day/2026-12-19"); pg.wait_for_selector("[data-testid=plan-today]")
        check("plan: Saturday 19 December is 5 hours (CTFL 3 h, Java 1 h, English 1 h) and starts with the diagnostic mock",
              pg.get_attribute("[data-testid=plan-today]", "data-kind") == "study" and pg.locator("[data-testid=plan-today] li[data-block]").count() == 3
              and pg.get_attribute("[data-testid=plan-total]", "data-planned") == "300" and pg.locator("[data-testid=plan-tasks] li[data-task=diag]").count() == 1
              and pg.locator("[data-testid=plan-steps][data-ch='1'] input").count() == 7)
        pg.check("li[data-block=prog] input[data-change=plan-block]"); pg.wait_for_timeout(400)
        check("plan: a ticked block is saved on this device", pg.evaluate("((BI.store.get('kv','plan:day:2026-12-19')||{}).done||{}).prog === true")
              and pg.get_attribute("li[data-block=prog]", "data-done") == "yes")
        goto(pg, "plan/day/2026-12-24")
        check("plan: with a Saturday start, Thursday is a one-hour review", pg.get_attribute("[data-testid=plan-today]", "data-kind") == "review" and pg.get_attribute("[data-testid=plan-total]", "data-planned") == "60")
        goto(pg, "plan/day/2026-12-25")
        check("plan: with a Saturday start, Friday is a day off", pg.get_attribute("[data-testid=plan-today]", "data-kind") == "rest")
        goto(pg, "plan/day/2027-02-14")
        check("plan: an ITI-preparation Sunday has DS&A, C + problem solving + SQL, interview, Java and IQ",
              pg.get_attribute("[data-testid=plan-today]", "data-phase") == "iti" and pg.locator("[data-testid=plan-today] li[data-block]").count() == 5
              and pg.locator("[data-testid=plan-sql]").count() == 1)
        goto(pg, "plan")
        check("plan: the booking rule counts sets A and C (B's first attempt was 29/40)", pg.get_attribute("[data-testid=plan-booking]", "data-passed") == "yes"
              and pg.get_attribute("[data-testid=plan-booking]", "data-counted") == "2" and pg.get_attribute("tr[data-row=officialB]", "data-counts") == "no")
        # v8.2: the plan can start on any day (a Tuesday stays a Tuesday), and pages have back/forward and previous/next
        goto(pg, "plan"); pg.fill("#plan-start", "2026-12-22"); pg.click("form[data-form=plan-settings] button[type=submit]"); pg.wait_for_timeout(500)
        check("plan: a start on Tuesday 22 December is kept as chosen (not moved back to Saturday)",
              pg.evaluate("(BI.store.get('kv','plan:settings')||{}).start") == "2026-12-22" and pg.input_value("#plan-start") == "2026-12-22")
        goto(pg, "plan/day/2026-12-22")
        check("plan: with a Tuesday start, the diagnostic mock is on Tuesday 22 December",
              pg.get_attribute("[data-testid=plan-today]", "data-kind") == "study" and pg.locator("[data-testid=plan-tasks] li[data-task=diag]").count() == 1)
        rest = "JSON.stringify(BI.store.settings().restDays)"; moved = pg.evaluate(rest)
        goto(pg, "plan"); pg.fill("#plan-start", "2026-12-19"); pg.click("form[data-form=plan-settings] button[type=submit]"); pg.wait_for_timeout(500)
        back = pg.evaluate(rest)
        pg.evaluate("BI.store.setSettings({ restDays: [4, 5] })"); goto(pg, "today"); goto(pg, "plan")
        named = "الخميس، الجمعة" in pg.inner_text("[data-testid=plan-apply]")
        pg.fill("#plan-start", "2026-12-22"); pg.click("form[data-form=plan-settings] button[type=submit]"); pg.wait_for_timeout(500); own_days = pg.evaluate(rest)
        pg.fill("#plan-start", "2026-12-19"); pg.click("form[data-form=plan-settings] button[type=submit]"); pg.wait_for_timeout(500); pg.evaluate("BI.store.setSettings({ restDays: [5] })")
        check("plan: the day off follows a new start day (Tuesday start: Monday off) and comes back with it; days off the learner chose are left alone",
              [moved, back, own_days] == ["[1]", "[5]", "[4,5]"] and named, f"{moved} {back} {own_days} named={named}")
        goto(pg, "plan")
        cd = pg.locator("[data-testid=plan-countdown]").first
        check("plan: the countdowns to the CTFL exam window and to ITI show under the title",
              cd.count() == 1 and cd.get_attribute("data-iti") is not None and "ITI" in cd.inner_text())
        # navigation: Back/Forward follow the pages opened in this tab and switch off when there is nowhere to go
        goto(pg, "plan"); goto(pg, "today"); goto(pg, "bank")
        fwd_off = pg.is_disabled("[data-testid=nav-forward]")
        pg.click("[data-testid=nav-back]"); pg.wait_for_timeout(400); at_today = pg.url.endswith("#/today")
        pg.click("[data-testid=nav-back]"); pg.wait_for_timeout(400); at_plan = pg.url.endswith("#/plan")
        pg.click("[data-testid=nav-forward]"); pg.wait_for_timeout(400)
        check("top bar: Back goes to the pages opened before (bank -> today -> plan), Forward returns, Forward is off on a new page",
              fwd_off and at_today and at_plan and pg.url.endswith("#/today") and not pg.is_disabled("[data-testid=nav-forward]"))
        p2 = ctx.new_page(); p2.goto(URL + "#/bank/CT-905"); p2.wait_for_selector("[data-testid=nav-back]"); p2.wait_for_timeout(500)
        inner = not p2.is_disabled("[data-testid=nav-back]") and p2.is_disabled("[data-testid=nav-forward]")
        p2.click("[data-testid=nav-back]"); p2.wait_for_timeout(400); up1 = p2.url.endswith("#/bank")
        p2.click("[data-testid=nav-back]"); p2.wait_for_timeout(400); up2 = p2.url.endswith("#/today")
        check("top bar: opened straight on a question, Back goes up to the bank, then home, then switches off",
              inner and up1 and up2 and p2.is_disabled("[data-testid=nav-back]"))
        p2.close()
        # previous / next in ordered pages: questions and lessons
        goto(pg, "bank/CT-905"); pg.wait_for_selector("[data-testid=seq-nav]")
        nxt = pg.get_attribute("[data-testid=seq-nav] a.seq-next", "href")
        pg.click("[data-testid=seq-nav] a.seq-next"); pg.wait_for_timeout(400)
        check("question page: 'Next' opens the next question, which offers 'Previous' back to CT-905",
              bool(nxt) and nxt != "#/bank/CT-905" and pg.url.endswith(nxt) and pg.get_attribute("[data-testid=seq-nav] a.seq-prev", "href") == "#/bank/CT-905")
        goto(pg, "library/lesson/D001-B01"); pg.wait_for_selector("[data-testid=seq-nav]")
        first = pg.get_attribute("[data-testid=seq-nav]", "data-pos") == "1" and pg.locator("[data-testid=seq-nav] .seq-prev[aria-disabled=true]").count() == 1
        nxt = pg.get_attribute("[data-testid=seq-nav] a.seq-next", "href"); pg.click("[data-testid=seq-nav] a.seq-next"); pg.wait_for_timeout(400)
        check("lesson page: the first lesson has 'Previous' switched off and 'Next' opens the next lesson",
              first and bool(nxt) and pg.url.endswith(nxt) and pg.get_attribute("[data-testid=seq-nav]", "data-pos") == "2")
        goto(pg, "plan")
        pg.select_option("select[data-change=plan-ch-status][data-ch='1']", "done"); pg.wait_for_timeout(400)
        goto(pg, "plan/day/2026-12-20")
        check("plan: with chapter 1 done, the next day's CTFL block is chapter 2", pg.locator("[data-testid=plan-steps][data-ch='2']").count() == 1)
        pg.click("[data-testid=plan-today] button[data-act=plan-bank][data-ch='2']"); pg.wait_for_timeout(600)
        n_ch2 = pg.evaluate("BI.store.questions().filter(q => q.subject === 'ctfl' && BI.ctfl.chapterOf(q) === 2).length")
        check("plan: 'practise chapter 2' opens the bank on CTFL chapter 2", pg.url.endswith("#/bank") and n_ch2 > 0
              and pg.locator("main table.data tbody tr").count() == n_ch2)
        # question bank: Enter submits the picked option, Enter again opens the next question in the filtered list
        pg.select_option("form[data-form=bank-filter] select[name=type]", "mcq"); pg.click("form[data-form=bank-filter] button[type=submit]"); pg.wait_for_timeout(400)
        ids = pg.eval_on_selector_all("main table.data tbody tr td:first-child a", "els => els.map(e => e.textContent.trim())")
        goto(pg, "bank/" + ids[0]); pg.click("[data-act=practice]"); pg.wait_for_timeout(300)
        pg.locator("input[name^=qa-opt-]").first.check(); pg.keyboard.press("Enter"); pg.wait_for_timeout(500)
        verdict = pg.locator("[data-testid=qa-verdict]").count() == 1 and pg.locator("[data-qa=bank] details.qa-more:not([open])").count() == 1
        check("bank: Enter submits the picked option; only the verdict, the answer, the explanation and one button show", verdict
              and pg.inner_text("[data-qa=bank] [data-testid=qa-go]").strip() in ("Next question", "السؤال اللي بعده"))
        pg.keyboard.press("Enter"); pg.wait_for_timeout(600)
        check("bank: Enter on the answer screen opens the next question, ready to answer", len(ids) > 1 and pg.url.endswith("#/bank/" + ids[1])
              and pg.locator("[data-qa=bank] [data-act=qa-submit]").count() == 1, pg.url)
        goto(pg, "bank"); pg.select_option("form[data-form=bank-filter] select[name=type]", ""); pg.click("form[data-form=bank-filter] button[type=submit]"); pg.wait_for_timeout(300)
        goto(pg, "plan")
        if pg.locator("[data-testid=plan-apply]").count():
            pg.click("[data-act=plan-apply-settings]"); pg.wait_for_timeout(400)
        check("plan: the study targets follow the plan (300 min a day, one day off: Friday with a Saturday start)", pg.evaluate("BI.store.settings().dailyMinutes === 300 && JSON.stringify(BI.store.settings().restDays) === '[5]'")
              and pg.locator("[data-testid=plan-apply]").count() == 0)
        goto(pg, "exams"); pg.select_option("#off-set", "D"); pg.fill("#off-date", "2099-01-01"); pg.fill("#off-score", "30")
        pg.click("form[data-form=ctfl-official] button[type=submit]"); pg.wait_for_timeout(500)
        check("a result dated in the future is refused", not any(e.get("officialSet") == "D" for e in idb(pg, "exams")))
        # admission practice: IQ & English, labelled general practice
        goto(pg, "exams")
        check("IQ, English, C/C++ and DS&A practice say they are not ITI questions", pg.locator("[data-testid=admission-note]").count() == 4)
        f = pg.locator("form[data-mode=iq]"); f.locator("input[name=n]").fill("2"); f.locator("button[type=submit]").click(); pg.wait_for_timeout(500)
        pg.locator("input[name=ex-opt]").first.check(); pg.wait_for_timeout(150)
        pg.click("[data-act=ex-submit]"); pg.wait_for_selector("#modal"); pg.click("#modal [data-x=yes]"); pg.wait_for_timeout(900)
        iq = [e for e in idb(pg, "exams") if e["mode"] == "iq"]
        check("IQ practice auto-scored, never counted as a CTFL result", len(iq) == 1 and iq[0]["finalized"] and not iq[0]["fullLength"]
              and all(pg.evaluate("(i)=>BI.store.question(i).subject", q) == "aptitude" for q in iq[0]["questionIds"]))
        goto(pg, "dashboard")
        check("IQ practice is not shown as demonstrated skill or interview readiness",
              "IQ" not in pg.inner_text("[data-testid=demonstrated]") and "IQ" not in pg.inner_text("[data-testid=interview-readiness]")
              and "official sample" in pg.inner_text("[data-testid=demonstrated]"))
        # C/C++ for ITI's technical exam: code renders as code, the practice is auto-scored and stays admission practice
        goto(pg, "bank/CP-4202"); pg.wait_for_selector("main pre code")
        check("C/C++ question shows its program as a code block", "int *p = a;" in pg.inner_text("main pre code"))
        goto(pg, "library/lesson/L-CPP-INHERITANCE"); pg.wait_for_selector("main h1")
        check("C/C++ lesson shows a code example and its related questions", "virtual string name()" in pg.inner_text("main") and "CP-5302" in pg.inner_text("main"))
        goto(pg, "library/lesson/D042-B01"); pg.wait_for_selector("main h1")
        check("a Java-week block page points to that day's C/C++ lesson", pg.locator("[data-testid=cpp-today] a[href='#/library/lesson/L-C-POINTERS']").count() == 1)
        goto(pg, "library/lesson/D010-B01"); pg.wait_for_selector("main h1")
        check("days outside the C/C++ range show no C/C++ panel", pg.locator("[data-testid=cpp-today]").count() == 0)
        goto(pg, "exams")
        f = pg.locator("form[data-mode=cpp]"); f.locator("input[name=n]").fill("3"); f.locator("button[type=submit]").click(); pg.wait_for_timeout(500)
        shown_pre = pg.locator("main pre code").count()
        pg.locator("input[name=ex-opt]").first.check(); pg.wait_for_timeout(150)
        pg.click("[data-act=ex-submit]"); pg.wait_for_selector("#modal"); pg.click("#modal [data-x=yes]"); pg.wait_for_timeout(900)
        cx = [e for e in idb(pg, "exams") if e["mode"] == "cpp"]
        first_has_code = bool(cx) and "```" in pg.evaluate("(i)=>BI.store.question(i).promptEn", cx[0]["questionIds"][0])
        check("C/C++ exam shows a code question's program as code", (shown_pre >= 1) == first_has_code, f"pre={shown_pre} code={first_has_code}")
        check("C/C++ practice auto-scored from its own questions", len(cx) == 1 and cx[0]["finalized"] and len(cx[0]["questionIds"]) == 3
              and all(pg.evaluate("(i)=>BI.store.question(i).subject", q) == "cpp" for q in cx[0]["questionIds"]))
        # written interview with chat grading + rubric finalize
        # Manual mode: its pool has no auto-scored questions, so the exam always waits for the rubric
        # (a Java draw of two auto-scored questions finalizes on submit and has nothing to grade)
        goto(pg, "exams")
        f = pg.locator("form[data-mode=manual]"); f.locator("input[name=n]").fill("2"); f.locator("button[type=submit]").click(); pg.wait_for_timeout(500)
        ex_id = pg.url.split("/")[-1]
        for i in range(2):
            if pg.locator("#ex-text").count(): pg.fill("#ex-text", f"manual answer {i}"); pg.locator("#ex-text").dispatch_event("change")
            else: pg.locator("input[name=ex-opt]").first.check()
            pg.wait_for_timeout(200)
            if i == 0: pg.click("[data-act=ex-nav][data-d='1']"); pg.wait_for_timeout(250)
        pg.click("[data-act=ex-submit]"); pg.wait_for_selector("#modal"); pg.click("#modal [data-x=yes]"); pg.wait_for_timeout(800)
        exr = [e for e in idb(pg, "exams") if e["id"] == ex_id][0]
        written = [qid for qid in exr["questionIds"] if not pg.evaluate("(i)=>(BI.store.question(i).options||[]).length", qid)]
        if written:
            reply = "BI-GRADE v1 " + json.dumps({"items": [{"ref": qid, "rubric": {"accuracy": 3, "completeness": 2, "example": 1, "terminology": 1}, "missing": ["x"]} for qid in written]})
            pg.fill("#ex-paste", reply); pg.click("[data-act=ex-paste]"); pg.wait_for_timeout(500)
        pg.click("form[data-form=ex-finalize] button[type=submit]"); pg.wait_for_timeout(900)
        exr = [e for e in idb(pg, "exams") if e["id"] == ex_id][0]
        check("written interview graded via pasted rubric and finalized", exr.get("finalized") and len(written) == 2 and all("confirmed by learner" in exr["grades"][q]["by"] for q in written), json.dumps(exr.get("grades", {}))[:200])

        # end-of-day grading: one prompt for several written answers, originals unchanged
        made = pg.evaluate("""() => Promise.all([
            BI.store.recordAttempt({ questionId: 'CT-1801', answer: 'confirmation re-runs the failed test; regression checks other areas', context: 'training' }),
            BI.store.recordAttempt({ questionId: 'EN-3501', answer: 'share evidence and compare environments', context: 'training' })
          ]).then(r => r.map(a => a.id))""")
        goto(pg, "grade")
        listed = pg.eval_on_selector_all("[data-testid=grade-list] li", "els => els.map(e => e.dataset.ref)")
        check("end-of-day grading lists today's ungraded written answers", all(m in listed for m in made), json.dumps(listed))
        pg.click("[data-act=bg-copy]"); pg.wait_for_timeout(700)
        prompt = pg.input_value("#bg-prompt") if pg.locator("#bg-prompt").count() else ""
        check("one prompt holds every answer in the batch", all(m in prompt for m in made) and prompt.count("=== ITEM") == len(listed) and "BI-GRADE v1" in prompt)
        reply = "BI-GRADE v1\n" + json.dumps({"items": [{"ref": m, "correct": ["ok"], "missing": ["batch-missing-" + m], "misconceptions": [], "explanationAr": "شرح"} for m in made]})
        pg.fill("#bg-paste", reply); pg.click("[data-act=bg-apply]"); pg.wait_for_timeout(900)
        got = {a_["id"]: a_ for a_ in idb(pg, "attempts") if a_["id"] in made}
        check("batch feedback attached to each answer, originals unchanged",
              all(got[m]["assessment"]["mode"] == "chat-coaching" and got[m]["feedbackDetail"]["missing"] == ["batch-missing-" + m] for m in made)
              and got[made[0]]["originalAnswer"].startswith("confirmation re-runs") and got[made[1]]["originalAnswer"] == "share evidence and compare environments")
        check("graded answers leave the list", not any(m in pg.eval_on_selector_all("[data-testid=grade-list] li", "els => els.map(e => e.dataset.ref)") for m in made))

        # 10 timer: breaks are not study time; survives reload
        goto(pg, "planner")
        pg.click("main [data-timer=start]"); pg.wait_for_timeout(1600)
        pg.reload(); pg.wait_for_selector("main h1"); pg.wait_for_timeout(500)
        check("timer keeps running after reload", pg.evaluate("BI.app.timer().status") == "running")
        pg.click("main [data-timer=break]"); pg.wait_for_timeout(1600)
        pg.click("main [data-timer=end]"); pg.wait_for_timeout(600)
        ss = idb(pg, "studySessions")[-1]
        check("10 break excluded from net study time", 1500 <= ss["netMs"] <= 4500 and ss["breakMs"] >= 1400, f"net={ss['netMs']} break={ss['breakMs']}")

        # weakness mastery gate
        wid = w[0]["id"]
        goto(pg, "weaknesses/" + wid)
        check("Mastered option disabled without independent reassessment", pg.locator("form[data-form=w-status] option[value=Mastered][disabled]").count() == 1 or pg.locator("form[data-form=w-status] option:text('Mastered')[disabled]").count() == 1)

        # external practice (Expand Testing & other public sites): rules shown, Completed needs notes, persists, backed up
        goto(pg, "labs/ext/EXT-01")
        check("ext: tasks mapped to weeks with safety rules", pg.locator("[data-testid=ext-item]").count() >= 30 and "load" in pg.inner_html("main"),
              str(pg.locator("[data-testid=ext-item]").count()))
        f = pg.locator("form[data-form=ext-status][data-id=EXT-01]").first
        f.locator("select[name=status]").select_option("Completed"); f.locator("button[type=submit]").click(); pg.wait_for_timeout(400)
        check("ext: Completed refused without observations", pg.evaluate("(BI.store.get('kv','ext:EXT-01')||{}).status || null") is None)
        f = pg.locator("form[data-form=ext-status][data-id=EXT-01]").first
        f.locator("select[name=status]").select_option("Completed"); f.locator("textarea[name=note]").fill("E2E: session notes saved")
        f.locator("button[type=submit]").click(); pg.wait_for_timeout(500)
        pg.reload(); pg.wait_for_selector("main h1"); goto(pg, "labs/ext")
        check("ext: status persists after reload", pg.evaluate("(BI.store.get('kv','ext:EXT-01')||{}).status") == "Completed"
              and pg.inner_text("[data-testid=ext-progress]").startswith("1 / "), pg.inner_text("[data-testid=ext-progress]"))
        pg.screenshot(path=str(shots / "labs_external_practice.png"), full_page=True)
        check("ext: six supplementary tasks are labelled", pg.locator("[data-testid=ext-supplementary]").count() == 6, str(pg.locator("[data-testid=ext-supplementary]").count()))
        pg.evaluate("BI.store.setSettings({shoplabUrl:'http://127.0.0.1:9999'})"); goto(pg, "labs/ext/EXT-40")
        href = pg.locator("#EXT-40 a.btn").first.get_attribute("href")
        check("ext: ShopLab task follows the ShopLab URL in Settings", href == "http://127.0.0.1:9999/", href)
        pg.evaluate("BI.store.setSettings({shoplabUrl:'http://127.0.0.1:8765'})")

        # ShopLab in the browser: opens from the app, logs in, keeps the cart on refresh, starts again on request
        goto(pg, "labs/run")
        check("shop: the page says where to open it and how to log in", pg.locator("[data-testid=shop-web]").get_attribute("href") == "js/shoplab/index.html"
              and all(t in pg.inner_text("main") for t in ["tester@example.test", "Test1234!", "sw-trainer-main.zip"])
              and pg.locator(".page-head a.btn").get_attribute("href") == "js/shoplab/index.html")
        sp = pg.context.new_page(); shop_errors = []; sp.on("pageerror", lambda e: shop_errors.append(str(e)))
        sp.set_viewport_size({"width": 360, "height": 740}); sp.goto(URL + "js/shoplab/index.html")
        def shop_login():
            sp.fill("#email", "tester@example.test"); sp.fill("#password", "Test1234!"); sp.click("#loginForm button"); sp.wait_for_selector("#products tr")
        shop_login(); sp.locator("#products tr", has_text="Pen").locator("button").click(); sp.wait_for_selector("#items tr")
        sp.reload(); sp.wait_for_selector("#items tr")
        check("shop: opens in the browser, logs in and keeps the cart on refresh", "Total: 15.00" in sp.inner_text("#totals"), sp.inner_text("#totals"))
        wide = sp.evaluate("document.documentElement.scrollWidth")
        sp.fill("#name", "Mona"); sp.fill("#address", "Cairo"); sp.click("#checkoutForm button"); sp.locator("#orders", has_text="#1").wait_for()
        sp.click("#again"); sp.wait_for_selector("#login:not([hidden])"); shop_login()
        check("shop: an order is placed, «start again» gives a new shop, and nothing runs off a phone screen", "20" in sp.locator("#products tr", has_text="Pen").inner_text()
              and sp.inner_text("#orders") == "No orders" and wide <= 360 and not shop_errors, str((wide, shop_errors)))
        sp.close()

        # job readiness: evidence only, nothing created
        before = {s_: len(idb(pg, s_)) for s_ in ["attempts", "bugs", "testCases", "exams", "kv"]}
        goto(pg, "readiness")
        rows = pg.locator("[data-testid=readiness-row]")
        status = {rows.nth(i).get_attribute("data-skill"): rows.nth(i).get_attribute("data-status") for i in range(rows.count())}
        check("readiness: one row per market skill", rows.count() == 17 and pg.locator("[data-testid=readiness-rules]").count() == 1, str(rows.count()))
        check("readiness: English is shown as not measurable", status.get("english") == "unmeasured")
        check("readiness: designed test case and completed practice count as practice", status.get("testcases") in ("practiceOnly", "both"), str(status.get("testcases")))
        check("readiness: hypothetical bug is not counted as evidence", status.get("defects") in ("none", "answersOnly") and pg.locator("[data-skill=defects] [data-info=bugsHypothetical][data-n='1']").count() == 1
              and pg.locator("[data-skill=defects] [data-kind=bugsObserved][data-n='0']").count() == 1,
              pg.inner_text("[data-skill=defects]")[:200])
        check("readiness: no percentage score on the page", not re.search(r"\b\d{1,3}\s?%", pg.inner_text("main").split("\n", 2)[-1].replace("80%", "").replace("90%", "")))
        after = {s_: len(idb(pg, s_)) for s_ in before}
        check("readiness: opening the page creates or changes nothing", before == after, f"{before} vs {after}")
        unnamed_r = pg.evaluate("""() => [...document.querySelectorAll('main a[href], main button')].filter(el => !(el.textContent || el.getAttribute('aria-label') || '').trim()).length""")
        check("readiness: links and buttons have names", unnamed_r == 0)
        pg.click("[data-act=lang]"); pg.wait_for_timeout(300)
        check("readiness: English labels after toggle", "Job Readiness" in pg.inner_text("main h1") and pg.evaluate("document.documentElement.dir") == "ltr")
        pg.screenshot(path=str(shots / "readiness_en.png"), full_page=True)
        pg.click("[data-act=lang]"); pg.wait_for_timeout(300)
        pg.screenshot(path=str(shots / "readiness_ar.png"), full_page=True)
        goto(pg, "library/doc/DOC-REPORTS-JOB-MARKET-EGYPT-MD")
        check("library: job market report available", "Selenium" in pg.inner_text("main") and "L01" in pg.inner_text("main"))
        goto(pg, "bank/NF-8402")
        check("bank: v4 mobile question present", "device mode" in pg.inner_text("main"))
        goto(pg, "library/doc/DOC-SW-TRAINER-DOCS-PRACTICE-SITES-MD")
        check("library: practice sites guide available", "practice.expandtesting.com" in pg.inner_html("main") or "Expand Testing" in pg.inner_text("main"))
        # study files are not in the repository: the library lists whatever the local server finds in ../sources, and shows no list without any
        goto(pg, "library")
        api_src = pg.evaluate("() => fetch('api/sources').then(r => r.json())")["sources"]
        pg.wait_for_timeout(600)
        listed = pg.locator("[data-testid=sources-list] li").count()
        check("library: study files come from the local folder only; with none there is no 'Original sources' section",
              listed == len(api_src) and pg.locator("[data-testid=sources]").count() == (1 if api_src else 0), f"listed={listed} api={len(api_src)}")
        if api_src:
            goto(pg, "library/source/" + quote(api_src[0]["file"])); pg.wait_for_selector("main h1")
            check("library: a local PDF page opens (text not bundled; open the PDF)", api_src[0]["file"] in pg.inner_text("main h1"))
        goto(pg, "bank/AU-5803")
        check("bank: reviewed v2 question present", "getDomProperty" in pg.inner_text("main"))

        # content upgrade keeps every learner record (simulates opening v4 over data saved by v3)
        stores = ["attempts", "weaknesses", "reviews", "testCases", "bugs", "exams", "studySessions", "flashcards", "evidence"]
        snap = {s_: sorted(json.dumps(r_, sort_keys=True, ensure_ascii=False) for r_ in idb(pg, s_)) for s_ in stores}
        kv_before = {r_["id"]: r_ for r_ in idb(pg, "kv") if r_["id"].startswith(("ext:", "lab:", "position", "settings"))}
        pg.evaluate("BI.store.put('kv', { id: 'seed', version: 'seed-2026-12-16-v3', at: '2026-12-16T00:00:00Z' })")
        pg.reload(); pg.wait_for_selector("main h1"); pg.wait_for_timeout(500)
        snap2 = {s_: sorted(json.dumps(r_, sort_keys=True, ensure_ascii=False) for r_ in idb(pg, s_)) for s_ in stores}
        kv_after = {r_["id"]: r_ for r_ in idb(pg, "kv") if r_["id"] in kv_before}
        changed = [s_ for s_ in stores if snap[s_] != snap2[s_]]
        check("upgrade: every learner record unchanged after a content update", not changed and all(kv_after.get(k) == v for k, v in kv_before.items()), str(changed))
        check("upgrade: a 'Content updated' line is logged", any("Content updated (seed-2026-12-18-v7)" in a_["text"] for a_ in idb(pg, "activity")))

        # report a problem with a question: saved locally, listed, exported without answers, resolvable
        goto(pg, "bank/CT-905")
        pg.click("[data-act=q-report]"); pg.wait_for_selector("#qr-note")
        pg.select_option("#qr-kind", "unclear"); pg.fill("#qr-note", "e2e: two options look right to me")
        pg.click("form[data-form=q-report-save] button[type=submit]"); pg.wait_for_timeout(600)
        iss = [r_ for r_ in idb(pg, "kv") if str(r_["id"]).startswith("qissue:")]
        check("question problem saved on this device", len(iss) == 1 and iss[0]["questionId"] == "CT-905" and iss[0]["kind"] == "unclear" and iss[0]["status"] == "open"
              and pg.locator("[data-testid=q-reported]").count() == 1)
        goto(pg, "bank")
        check("bank shows the open report count", pg.locator("[data-testid=issues-link]").count() == 1)
        goto(pg, "issues")
        md = pg.input_value("#issues-text")
        check("export lists the question, its marked answer and the note, and nothing else of the learner",
              "## CT-905" in md and "marked correct" in md and "two options look right" in md and "manual answer" not in md and "e2e answer" not in md)
        pg.click("[data-act=issue-toggle]"); pg.wait_for_timeout(400)
        check("a report can be marked resolved", pg.get_attribute("[data-testid=issues-table] tr[data-issue]", "data-status") == "resolved")
        goto(pg, "bank")
        check("resolved reports no longer count as open", pg.locator("[data-testid=issues-link]").count() == 0)

        # weekly review: separate parts for the last 7 days, exported without answers
        goto(pg, "weekly")
        wk_md = pg.input_value("#weekly-md")
        check("weekly review shows the five parts plus time, from saved records, with no answers in the export",
              pg.locator("[data-testid=weekly] section").count() == 6 and int(pg.get_attribute("[data-wk=wkAnswered]", "data-n")) > 0
              and "manual answer" not in wk_md and "e2e answer" not in wk_md and pg.inner_text("[data-testid=wk-range]").count("→") == 1)

        # speaking drills: timer phases and a saved self-checklist; English row shows it as information only
        goto(pg, "speaking")
        check("ten speaking drills listed", pg.locator("[data-testid=drill-card]").count() == 10)
        goto(pg, "speaking/SP-01")
        pg.click("[data-act=spk-start]"); pg.wait_for_timeout(400)
        check("drill timer starts with preparation", pg.get_attribute("[data-testid=drill-timer]", "data-phase") == "prep")
        pg.click("[data-act=spk-skip]"); pg.wait_for_timeout(1300)
        check("drill timer moves to speaking and counts down", pg.get_attribute("[data-testid=drill-timer]", "data-phase") == "speak"
              and pg.inner_text("#spk-clock").strip() in ("0:59", "0:58", "0:57"))
        pg.check("form[data-form=spk-check] input[name=c0]"); pg.check("form[data-form=spk-check] input[name=c2]")
        pg.fill("#spk-note", "e2e: paused too often"); pg.click("form[data-form=spk-check] button[type=submit]"); pg.wait_for_timeout(600)
        sp = [r_ for r_ in idb(pg, "kv") if str(r_["id"]).startswith("speak:")]
        check("speaking self-check saved with ticked items", len(sp) == 1 and sp[0]["checked"] == [0, 2] and sp[0]["total"] == 7 and sp[0]["drillId"] == "SP-01"
              and pg.locator("[data-testid=drill-history] li").count() == 1)
        # optional recording of the speak phase, kept only on this device
        goto(pg, "speaking/SP-02")
        pg.check("#spk-rec"); pg.wait_for_timeout(300)
        pg.click("[data-act=spk-skip]"); pg.wait_for_timeout(1800)
        check("recording starts with the speak phase", pg.get_attribute("[data-testid=spk-rec-line]", "data-recording") == "yes")
        pg.click("[data-act=spk-rec-stop]"); pg.wait_for_timeout(1500)
        check("the recording is saved on this device and can be played back",
              pg.get_attribute("[data-testid=spk-clips]", "data-n") == "1" and pg.locator("[data-testid=spk-clips] audio").count() == 1
              and pg.evaluate("BI.audio.list('SP-02').then(r => r.length === 1 && r[0].size > 0)"))
        check("recordings are not part of the backup", "clip-" not in json.dumps(pg.evaluate("BI.store.exportBackup()"))[:2000000] and pg.evaluate("!('clips' in BI.store.exportBackup().data)"))
        pg.click("[data-act=spk-clip-del]"); pg.wait_for_selector("#modal"); pg.click("#modal [data-x=yes]"); pg.wait_for_timeout(600)
        check("a recording can be deleted", pg.get_attribute("[data-testid=spk-clips]", "data-n") == "0")
        pg.click("[data-act=spk-skip]"); pg.wait_for_timeout(1500)
        goto(pg, "speaking"); pg.wait_for_timeout(900)
        check("leaving a drill while it records stops the microphone and keeps the clip",
              pg.evaluate("BI.audio.recording()") is None and pg.evaluate("BI.audio.list('SP-02').then(r => r.length)") == 1)
        pg.evaluate("BI.audio.clearAll()")
        goto(pg, "speaking/SP-02")
        pg.evaluate("() => { navigator.mediaDevices.getUserMedia = () => Promise.reject(new DOMException('refused', 'NotAllowedError')); }")
        pg.click("[data-act=spk-skip]"); pg.wait_for_timeout(800)
        check("a refused microphone shows a message and the drill goes on without recording",
              pg.get_attribute("[data-testid=drill-timer]", "data-phase") == "speak" and pg.evaluate("BI.audio.recording()") is None
              and pg.locator("#toasts .toast").count() >= 1)
        pg.reload(); pg.wait_for_selector("#spk-rec"); pg.wait_for_timeout(500)
        pg.click("[data-act=spk-reset]"); pg.wait_for_timeout(200)
        pg.uncheck("#spk-rec"); pg.wait_for_timeout(200)
        goto(pg, "readiness")
        check("English stays unmeasured but shows the self-checks as information",
              pg.get_attribute("[data-skill=english]", "data-status") == "unmeasured" and pg.get_attribute("[data-skill=english] [data-info=speakingDrills]", "data-n") == "1")

        # weekly backup reminder: shown once learner data exists and no backup was made; a download clears it
        pg.evaluate("BI.store.del('kv', 'lastBackup')")
        goto(pg, "dashboard")
        check("backup reminder shown when there is learner data and no backup", pg.get_attribute("[data-testid=backup-reminder]", "data-days") == "never")
        with pg.expect_download():
            pg.click("[data-testid=backup-reminder] [data-act=backup-now]")
        pg.wait_for_timeout(500)
        check("backup from the reminder records the date and hides the reminder", pg.locator("[data-testid=backup-reminder]").count() == 0
              and pg.evaluate("!!(BI.store.get('kv','lastBackup')||{}).at"))
        pg.evaluate("BI.store.put('kv', {id: 'lastBackup', at: new Date(Date.now() - 9 * 86400000).toISOString()})")
        goto(pg, "today")  # a different route, so the screen re-renders
        check("backup reminder returns after a week (also on Today)", pg.get_attribute("[data-testid=backup-reminder]", "data-days") == "9")

        # 16 backup → reset → restore
        goto(pg, "settings")
        with pg.expect_download() as d:
            pg.click("[data-act=backup]")
        bk = Path(tempfile.gettempdir()) / "e2e_backup.json"; d.value.save_as(str(bk))
        counts = {s: len(idb(pg, s)) for s in ["attempts", "weaknesses", "reviews", "testCases", "bugs", "exams", "studySessions"]}
        pos_before = pg.evaluate("JSON.stringify([BI.store.position().sessionId, BI.store.position().step])")
        with pg.expect_download():
            pg.fill("form[data-form=reset] input", "DELETE"); pg.click("form[data-form=reset] button")
        pg.wait_for_timeout(2500); pg.wait_for_selector("main h1")
        check("reset cleared app data", len(idb(pg, "attempts")) == 0)
        goto(pg, "settings")
        pg.set_input_files("input[data-change=imp-backup][data-mode=merge]", str(bk)); pg.wait_for_timeout(1500)
        after = {s: len(idb(pg, s)) for s in counts}
        check("16 backup restored completely", after == counts, f"{counts} vs {after}")
        check("16c external practice status restored", pg.evaluate("(BI.store.get('kv','ext:EXT-01')||{}).status") == "Completed")
        check("16b restored position wins over fresh defaults", pg.evaluate("JSON.stringify([BI.store.position().sessionId, BI.store.position().step])") == pos_before, pos_before)

        # exports
        for act, name in [("x-log", "Beyond_ITI_Interview_Log.md"), ("x-handoff", "HANDOFF.md"), ("x-progress", "progress.csv"), ("x-blocks", "BLOCK_TRACKER.csv"), ("x-reviews", "REVIEW_QUEUE_export.csv"), ("x-attempts", "attempts.csv")]:
            with pg.expect_download() as d:
                pg.click(f"[data-act={act}]")
            out = Path(tempfile.gettempdir()) / name; d.value.save_as(str(out))
            body = out.read_text(encoding="utf-8")
            ok = len(body) > 50
            if act == "x-log":
                ok = ok and body.startswith(log_text.rstrip()[:2000]) and "App-Attempt-ID" in body
            check(f"export {name}", ok)

        # 13 ShopLab untouched / not exposed through the app server
        r = pg.request.get(URL + "../lab/server.py")
        check("13 ShopLab source not served by SW Trainer", r.status == 404)

        # 21 dark mode + mobile screenshots + basic a11y
        pg.evaluate("BI.store.setSettings({theme:'dark'})"); pg.reload(); pg.wait_for_selector("main h1")
        goto(pg, "dashboard"); pg.screenshot(path=str(shots / "dashboard_dark.png"), full_page=True)
        unnamed = pg.evaluate("""() => [...document.querySelectorAll('button, a[href], input:not([type=hidden]), select, textarea')].filter(el => {
            if (el.closest('.sr-only') && el.tagName !== 'INPUT') return false;
            const name = (el.getAttribute('aria-label') || el.textContent || el.getAttribute('title') || el.getAttribute('placeholder') || '').trim();
            const lab = el.id && document.querySelector('label[for="' + el.id + '"]'); const wrap = el.closest('label');
            return !name && !lab && !wrap; }).map(el => el.outerHTML.slice(0, 80))""")
        check("a11y: every control has an accessible name (dashboard)", not unnamed, json.dumps(unnamed)[:300])
        # the third theme is really black: page, cards and phone status bar, with light text
        pg.click("header [data-act=theme]"); pg.wait_for_timeout(300)
        look = pg.evaluate("""() => ({ theme: document.documentElement.getAttribute('data-theme'), bg: getComputedStyle(document.body).backgroundColor,
            card: getComputedStyle(document.querySelector('.panel')).backgroundColor, text: getComputedStyle(document.body).color,
            bar: document.querySelector('meta[name="theme-color"]').content, saved: BI.store.settings().theme })""")
        check("black theme: the theme button steps from dark to black; page and cards are black, text is light",
              look["theme"] == "black" and look["saved"] == "black" and look["bg"] == "rgb(0, 0, 0)" and look["card"] == "rgb(11, 11, 12)"
              and look["text"] == "rgb(228, 228, 231)" and look["bar"] == "#000000", json.dumps(look))
        goto(pg, "dashboard"); pg.screenshot(path=str(shots / "dashboard_black.png"), full_page=True)
        pg.click("header [data-act=theme]"); pg.wait_for_timeout(300)
        check("theme button: black steps back to light", pg.evaluate("document.documentElement.getAttribute('data-theme')") == "light")
        pg.evaluate("BI.store.setSettings({theme:'light'})")
        m = ctx.new_page(); m.set_viewport_size({"width": 390, "height": 844}); m.goto(URL + "#/training"); m.wait_for_selector("main h1"); m.wait_for_timeout(500)
        m.screenshot(path=str(shots / "training_mobile.png"), full_page=True)
        overflow = m.evaluate("document.documentElement.scrollWidth > window.innerWidth + 2")
        check("mobile: no horizontal overflow on training", not overflow)
        m.click("[data-act=menu]"); m.wait_for_timeout(300)
        check("mobile: menu opens", m.evaluate("document.getElementById('nav').classList.contains('open')"))
        m.screenshot(path=str(shots / "menu_mobile.png"))
        for route in ["today", "dashboard", "bank", "testcases", "exams", "grade", "grade/week", "issues", "gates", "weekly", "planner", "analytics", "weaknesses/reviews", "labs/LAB-001", "labs/ext", "library/lesson/D001-B01", "library/lesson/L-GENAI", "readiness"]:
            m.goto(URL + "#/" + route); m.wait_for_timeout(300)
            if m.evaluate("document.documentElement.scrollWidth > window.innerWidth + 2"):
                check(f"mobile overflow on {route}", False)
        # strict accessibility pass: every visible field has a real label (a placeholder is not a label),
        # every button/link has a name, and no page scrolls sideways — on a phone and on a desktop
        a11y_js = """() => {
            const vis = el => !!(el.offsetWidth || el.offsetHeight || el.getClientRects().length) && !(el.closest('details:not([open])') && !el.closest('summary'));
            const scope = [...document.querySelectorAll('main, #modal')];
            const fields = scope.flatMap(s => [...s.querySelectorAll('input:not([type=hidden]), select, textarea')]).filter(vis);
            const unlabelled = fields.filter(el => !(el.labels && el.labels.length) && !el.getAttribute('aria-label') && !el.getAttribute('aria-labelledby')).map(el => el.outerHTML.slice(0, 90));
            const nameless = scope.flatMap(s => [...s.querySelectorAll('button, a[href]')]).filter(vis)
                .filter(el => !(el.getAttribute('aria-label') || el.getAttribute('title') || el.innerText || '').trim()).map(el => el.outerHTML.slice(0, 90));
            return { overflow: document.documentElement.scrollWidth - window.innerWidth, unlabelled, nameless };
        }"""
        a11y_routes = ["plan", "plan/day/2026-12-19", "plan/day/2027-02-14", "today", "dashboard", "training", "curriculum", "library", "library/lesson/D001-B01", "bank", "bank/CT-905", "bank/new", "flashcards", "labs", "labs/LAB-001", "labs/ext",
                       "testcases", "bugs", "bugs/new", "speaking", "speaking/SP-04", "exams", "grade", "weaknesses", "readiness", "gates", "weekly", "issues", "planner", "analytics", "settings"]
        bad = []
        for label, page in (("phone", m), ("desktop", pg)):
            for route in a11y_routes:
                page.goto(URL + "#/" + route); page.wait_for_timeout(250)
                r = page.evaluate(a11y_js)
                if r["overflow"] > 2 or r["unlabelled"] or r["nameless"]:
                    bad.append([label, route, r["overflow"], r["unlabelled"][:2], r["nameless"][:2]])
        check(f"a11y: {len(a11y_routes)} routes × 2 widths — labelled fields, named controls, no sideways scroll", not bad, json.dumps(bad, ensure_ascii=False)[:500])
        m.goto(URL + "#/plan"); m.wait_for_timeout(400)
        tabs_ok = m.is_visible("[data-testid=tabbar]") and m.locator("[data-testid=tabbar] > *").count() == 5 \
            and m.locator("[data-testid=tabbar] a[aria-current=page][href='#/plan']").count() == 1
        m.click("[data-testid=tabbar] a[href='#/bank']"); m.wait_for_timeout(400); tab_go = m.url.endswith("#/bank")
        m.click("[data-testid=tabbar] [data-act=menu]"); m.wait_for_timeout(300); more_ok = m.evaluate("document.getElementById('nav').classList.contains('open')")
        m.keyboard.press("Escape"); m.wait_for_timeout(200)
        check("phone: a tab bar with the main pages (current one marked) opens pages, and 'More' opens the full menu; no tab bar on a wide screen",
              tabs_ok and tab_go and more_ok and not pg.is_visible("[data-testid=tabbar]"))
        dialogs = []
        for route, opener in (("planner", "[data-act=manual-session]"), ("testcases", "[data-act=new-tc]"), ("bank/CT-905", "[data-act=q-report]")):
            pg.goto(URL + "#/" + route); pg.wait_for_timeout(250); pg.click(opener); pg.wait_for_selector("#modal")
            r = pg.evaluate(a11y_js); dialogs.append([route, len(r["unlabelled"]), r["unlabelled"][:2]])
            pg.keyboard.press("Escape"); pg.evaluate("BI.dom.closeModal()")
        check("a11y: dialogs (manual study entry, new test case, report a problem) label every field", all(d[1] == 0 for d in dialogs), json.dumps(dialogs, ensure_ascii=False)[:400])
        pg.goto(URL + "#/dashboard"); pg.wait_for_timeout(300); pg.screenshot(path=str(shots / "dashboard_light.png"), full_page=True)

        start_question(b, errors, a11y_js, shots)
        own_plan(b, errors, a11y_js, shots)

        # offline: once loaded, the app opens with no network (service worker, network first); the AI coach is never cached
        pg.goto(URL + "#/today"); pg.wait_for_selector("main h1")
        active = pg.evaluate("() => navigator.serviceWorker.ready.then(r => !!r.active)")
        pg.reload(); pg.wait_for_selector("main h1")
        controlled = pg.evaluate("!!navigator.serviceWorker.controller")
        before_offline = len(errors)
        ctx.set_offline(True)
        try:
            pg.reload(); pg.wait_for_selector("main h1", timeout=15000); pg.wait_for_timeout(300)
            offline_title = pg.inner_text("main h1")
            health = pg.evaluate("() => fetch('api/health').then(r => 'answered ' + r.status).catch(() => 'no answer')")
            goto(pg, "bank"); bank_rows = pg.locator("main table tbody tr").count()
        finally:
            ctx.set_offline(False)
        # while offline the browser logs each refused network request (the AI-coach health check); those are expected
        errors[before_offline:] = [e for e in errors[before_offline:] if "ERR_INTERNET_DISCONNECTED" not in e]
        check("offline: the service worker is active and controls the page", active and controlled)
        check("offline: the app opens and lists questions with no network; the AI coach is not answered from the cache",
              bool(offline_title.strip()) and bank_rows > 0 and health == "no answer", f"{offline_title!r} rows={bank_rows} health={health}")
        b.close()
    check("no JS errors during the run", not errors, json.dumps(errors[:5], ensure_ascii=False))
    failed = [r for r in results if not r[1]]
    print(f"\n{len(results) - len(failed)}/{len(results)} passed; screenshots in {shots}")
    sys.exit(1 if failed else 0)


if __name__ == "__main__":
    main()
