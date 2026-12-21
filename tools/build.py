"""Build the portfolio pages from the original Framer export.

    python tools/build.py

Reads   framer-source/*.html        (untouched Framer export — do not edit)
        assets/portfolio-content.js (all text / image / colour changes)
Writes  index.html, about.html, services.html, contact.html

Uses only the Python standard library.
"""
import html
import json
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
SRC = ROOT / "framer-source"
PAGES = ["index.html", "about.html", "services.html", "contact.html"]
RUNTIME_TAGS = (
    '<script src="assets/portfolio-content.js"></script>'
    '<script src="assets/portfolio-runtime.js"></script>'
    '<script src="assets/contact-form.js"></script>'
)


def norm(s):
    return re.sub(r"\s+", " ", s).strip()


def load_content():
    js = (ROOT / "assets" / "portfolio-content.js").read_text(encoding="utf-8")
    body = js[js.index("{", js.index("PORTFOLIO_CONTENT")): js.rindex("}") + 1]
    content = json.loads(body)
    text = {norm(k): v for k, v in content["text"].items()}
    # A replacement must never itself be a key, or two rules would fight.
    loops = [k for k, v in text.items() if norm(v) in text and norm(v) != k]
    if loops:
        raise SystemExit(f"These replacements are also keys (would loop): {loops}")
    content["text"] = text
    return content


def apply_color_overrides(s, overrides):
    """Replace exact colour strings (spacing-insensitive), e.g. a faint
    "rgba(255, 255, 255, 0.7)" raised for WCAG AA contrast. Runs before recolor."""
    for key, value in overrides.items():
        body = re.sub(r"\)\s*$", "", key)
        pat = re.escape(body).replace(r"\ ", " ")
        pat = re.sub(r"\s*,\s*", r"\\s*,\\s*", pat)
        to = re.sub(r"\)\s*$", "", value)
        s = re.sub(pat + r"(?=\s*\))", lambda m: to, s, flags=re.I)
    return s


def recolor(s, colors):
    def hx(m):
        h = m.group(1).lower()
        return "#" + colors[h] if h in colors else m.group(0)

    s = re.sub(r"#([0-9a-fA-F]{6})(?=[0-9a-fA-F]{2}\b|\b)", hx, s)
    rgb = {
        tuple(int(k[i:i + 2], 16) for i in (0, 2, 4)): tuple(int(v[i:i + 2], 16) for i in (0, 2, 4))
        for k, v in colors.items()
    }

    def rg(m):
        t = (int(m.group(2)), int(m.group(4)), int(m.group(6)))
        if t not in rgb:
            return m.group(0)
        r, g, b = rgb[t]
        return f"{m.group(1)}{r}{m.group(3)}{g}{m.group(5)}{b}"

    return re.sub(r"(rgba?\(\s*)(\d+)(\s*,\s*)(\d+)(\s*,\s*)(\d+)", rg, s)


def set_alts(s, alts):
    def tag(m):
        t = m.group(0)
        for img_id, alt in alts.items():
            if img_id in t:
                return re.sub(r'\balt(="[^"]*")?(?=[\s>/])', 'alt="' + html.escape(alt) + '"', t, count=1)
        return t

    return re.sub(r"<img\b[^>]*>", tag, s)


def replace_images(s, images):
    ids = "|".join(map(re.escape, images))
    pat = re.compile(r"https://framerusercontent\.com/images/(" + ids + r")\.[a-z]+(?:\?[^\"')\s,]*)?")
    return pat.sub(lambda m: images[m.group(1)], s)


def replace_text(s, text):
    # Only touch text between tags, never inside <script>/<style>.
    parts = re.split(r"(<script\b.*?</script>|<style\b.*?</style>)", s, flags=re.S)

    def tx(m):
        raw = m.group(1)
        key = norm(html.unescape(raw))
        if not key or key not in text:
            return m.group(0)
        lead = raw[: len(raw) - len(raw.lstrip())]
        trail = raw[len(raw.rstrip()):]
        return ">" + lead + html.escape(text[key], quote=False) + trail + "<"

    for i in range(0, len(parts), 2):
        parts[i] = re.sub(r">([^<>]+)<", tx, parts[i])
    return "".join(parts)


def replace_scoped(s, scoped):
    """Text inside one element only, e.g. {"within": ".framer-8mnrm6", "text": "..."}."""
    for item in scoped:
        cls = item["within"].lstrip(".")
        pat = re.compile(r'(class="' + re.escape(cls) + r'"[^>]*>(?:\s*<p\b[^>]*>)?)[^<]*(<)')
        s = pat.sub(lambda m: m.group(1) + html.escape(item["text"], quote=False) + m.group(2), s)
    return s


def replace_meta(s, page):
    title = html.escape(page["title"])
    desc = html.escape(page["description"])
    s = re.sub(r"<title>.*?</title>", f"<title>{title}</title>", s, count=1, flags=re.S)
    for attr, val in [
        ('name="description"', desc),
        ('property="og:title"', title),
        ('property="og:description"', desc),
        ('name="twitter:title"', title),
        ('name="twitter:description"', desc),
    ]:
        s = re.sub(r'(<meta ' + attr + r' content=")[^"]*(")', lambda m: m.group(1) + val + m.group(2), s)
    return s


def remove_elements(s, classes):
    """Remove whole <div class="CLASS ..."> elements (with their content), e.g.
    the hidden template testimonials, so they are not in the page source.
    A name starting with "#" removes <div id="NAME"> instead."""
    for cls in classes:
        while True:
            if cls.startswith("#"):
                m = re.search(r'<div id="' + re.escape(cls[1:]) + r'"', s)
            else:
                m = re.search(r'<div class="' + re.escape(cls) + r'[" ]', s)
            if not m:
                break
            i, depth = m.start(), 0
            for t in re.finditer(r"<(/?)div\b[^>]*>", s[i:]):
                depth += -1 if t.group(1) else 1
                if depth == 0:
                    s = s[:i] + s[i + t.end():]
                    break
            else:
                break
    return s


def absolute_urls(s, site, name):
    """Share previews (WhatsApp, LinkedIn...) and search engines need full
    addresses: the clean page URL and an absolute image URL."""
    if not site:
        return s
    site = site.rstrip("/")
    page = "/" if name == "index.html" else "/" + name[:-5]
    s = re.sub(r'(<link rel="canonical" href=")[^"]*(")', lambda m: m.group(1) + site + page + m.group(2), s)
    s = re.sub(r'(<meta property="og:url" content=")[^"]*(")', lambda m: m.group(1) + site + page + m.group(2), s)
    def img(m):
        v = m.group(2)
        if not re.match(r"https?://", v):
            v = site + "/" + v.lstrip("./")
        return m.group(1) + v + m.group(3)
    s = re.sub(r'(<meta (?:property="og:image"|name="twitter:image") content=")([^"]*)(")', img, s)
    return s


def main():
    content = load_content()
    for name in PAGES:
        s = (SRC / name).read_text(encoding="utf-8")
        s = apply_color_overrides(s, content.get("colorOverrides", {}))
        s = recolor(s, content["colors"])
        s = set_alts(s, content.get("alts", {}))
        s = replace_images(s, content["images"])
        s = replace_scoped(s, content.get("scopedText", []))
        s = replace_text(s, content["text"])
        s = replace_meta(s, content["pages"][name])
        s = absolute_urls(s, content.get("siteUrl", ""), name)
        s = remove_elements(s, content.get("removeElements", []))
        s = s.replace("</head>", '<link rel="stylesheet" href="assets/portfolio-overrides.css"><link rel="stylesheet" href="assets/theme.css"><script src="assets/theme.js"></script></head>', 1)
        s = s.replace("</body>", RUNTIME_TAGS + "</body>", 1)
        (ROOT / name).write_text(s, encoding="utf-8", newline="")
        left = len(re.findall(r"(?i)joanne", re.sub(r'data-framer-name="[^"]*"', "", s)))
        print(f"built {name}  (remaining 'Joanne' mentions: {left})")


if __name__ == "__main__":
    main()
