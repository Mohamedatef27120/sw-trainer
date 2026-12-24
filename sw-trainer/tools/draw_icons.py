"""Draws the app's picture files again from their two sources: icons/icon.svg (the ladybug) and tools/share_card.html (the picture of a shared link).
Run after changing one of them:  python3 tools/draw_icons.py [--chrome /usr/bin/google-chrome]   (needs Playwright and Pillow, like the browser tests)."""
import argparse, io, pathlib
from PIL import Image
from playwright.sync_api import sync_playwright

APP = pathlib.Path(__file__).resolve().parent.parent
ICONS = APP / "icons"
# file, size, corner radius of the tile (phones round the corners themselves), and how much of it the drawing fills (a maskable icon keeps its middle 80%)
FILES = [("icon-192.png", 192, 28, 1), ("icon-512.png", 512, 28, 1), ("icon-maskable-512.png", 512, 0, .86), ("apple-touch-icon.png", 180, 0, .96)]


def main():
    ap = argparse.ArgumentParser(); ap.add_argument("--chrome", default="/usr/bin/google-chrome"); chrome = ap.parse_args().chrome
    svg = (ICONS / "icon.svg").read_text(encoding="utf-8")
    with sync_playwright() as p:
        b = p.chromium.launch(executable_path=chrome or None, args=["--no-sandbox"]); page = b.new_page(viewport={"width": 1200, "height": 630}, device_scale_factor=2)
        for name, size, radius, fill in FILES:
            page.set_content(f'<style>body{{margin:0}}svg{{display:block;width:{size}px;height:{size}px}}</style>' + svg)
            page.evaluate("""([r, k]) => { const s = document.querySelector('svg'); s.querySelector('#tile').setAttribute('rx', r);
                for (const id of ['disc', 'bug']) { const g = document.createElementNS(s.namespaceURI, 'g'), e = s.querySelector('#' + id); g.setAttribute('transform', `translate(64 64) scale(${k}) translate(-64 -64)`); e.replaceWith(g); g.append(e); } }""", [radius, fill])
            shot = page.locator("svg").screenshot(omit_background=radius > 0)
            im = Image.open(io.BytesIO(shot)); im = im.convert("RGBA" if radius else "RGB").resize((size, size), Image.LANCZOS); im.save(ICONS / name); print(name, im.size, im.mode)
        page.goto((APP / "tools/share_card.html").as_uri()); page.wait_for_timeout(300)
        im = Image.open(io.BytesIO(page.screenshot())).convert("RGB").resize((1200, 630), Image.LANCZOS); im.save(ICONS / "share.jpg", quality=90); print("share.jpg", im.size)
        b.close()


if __name__ == "__main__":
    main()
