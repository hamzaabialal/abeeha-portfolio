"""Build the portfolio pages from the original Framer export.

    python tools/build.py

Reads   framer-source/*.html        (untouched Framer export — do not edit)
        assets/portfolio-content.js (all text / image / colour changes)
        tools/seo.json              (share previews + structured data)
Writes  index.html, about.html, services.html, contact.html
        and the generated SEO block in each projects/**/index.html
        sitemap.xml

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


# Framer's script always calls hydrateRoot() on #__framer-badge-container. When
# remove_elements() had taken that element out, every page threw "React error
# #405" (container is not a DOM element). This empty stand-in keeps the call
# valid; "<!--$?-->" marks its content as pending, so React leaves it alone and
# the "Made in Framer" badge is neither downloaded nor shown.
BADGE_STUB = '<div id="__framer-badge-container" hidden><!--$?--><template></template><!--/$--></div>'


def add_teaching(s, item):
    """Same as ensureTeach() in portfolio-runtime.js: the instructor section on
    the About page, right after the element with class item["after"]."""
    m = item and re.search(r'<div class="' + re.escape(item["after"]) + r'[" ]', s)
    if not m:
        return s
    depth = 0
    for t in re.finditer(r"<(/?)div\b[^>]*>", s[m.start():]):
        depth += -1 if t.group(1) else 1
        if depth == 0:
            end = m.start() + t.end()
            return s[:end] + item["html"] + s[end:]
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


# ---- SEO: share previews, structured data, headings, links -----------------

def page_url(site, name):
    """Canonical address of a page file: "/", "/about", "/projects/x".
    No trailing slash: vercel.json redirects "/projects/x/" to "/projects/x"."""
    if name == "index.html":
        return site + "/"
    if name.endswith("index.html"):
        return site + "/" + name[: -len("/index.html")]
    return site + "/" + name[:-5]


def json_ld(seo, site, name, title, desc, image):
    """One JSON-LD @graph: WebSite, Person, the page, its breadcrumb and,
    where it fits, the service or project. Facts come from tools/seo.json."""
    p, cfg = seo["person"], seo["pages"].get(name, {})
    url = page_url(site, name)
    pid, wid = site + "/#person", site + "/#website"
    person = {
        "@type": "Person", "@id": pid, "name": p["name"], "url": site + "/",
        "image": site + "/" + p["image"], "jobTitle": p["jobTitle"],
        "description": p["description"], "email": "mailto:" + p["email"],
        "telephone": p["telephone"],
        "address": {"@type": "PostalAddress", "addressLocality": p["addressLocality"],
                    "addressCountry": p["addressCountry"]},
        "sameAs": p["sameAs"], "knowsAbout": p["knowsAbout"],
    }
    website = {"@type": "WebSite", "@id": wid, "url": site + "/", "name": seo["siteName"],
               "inLanguage": "en", "publisher": {"@id": pid}}
    page = {"@type": cfg.get("type", "WebPage"), "@id": url + "#webpage", "url": url,
            "name": title, "description": desc, "inLanguage": "en", "isPartOf": {"@id": wid},
            "primaryImageOfPage": {"@type": "ImageObject", "url": image}}
    graph = [website, person, page]
    if page["@type"] == "ProfilePage":
        page["mainEntity"] = {"@id": pid}
    else:
        page["about"] = {"@id": pid}

    project = name.startswith("projects/") and name != "projects/index.html"
    if cfg.get("crumb"):
        trail = [("Home", site + "/")]
        if project:
            trail.append(("Projects", site + "/projects"))
        trail.append((cfg["crumb"], url))
        page["breadcrumb"] = {"@id": url + "#breadcrumb"}
        graph.append({"@type": "BreadcrumbList", "@id": url + "#breadcrumb", "itemListElement": [
            {"@type": "ListItem", "position": i + 1, "name": n, "item": u} for i, (n, u) in enumerate(trail)]})
    if project:
        page["mainEntity"] = {"@id": url + "#project"}
        graph.append({"@type": "CreativeWork", "@id": url + "#project", "name": cfg.get("crumb", title),
                      "headline": title, "description": desc, "image": image, "url": url,
                      "author": {"@id": pid}, "creator": {"@id": pid}, "inLanguage": "en"})
    if name == "projects/index.html":
        items = [k for k in seo["pages"] if k.startswith("projects/") and k != name]
        page["mainEntity"] = {"@type": "ItemList", "itemListElement": [
            {"@type": "ListItem", "position": i + 1, "url": page_url(site, k), "name": seo["pages"][k]["crumb"]}
            for i, k in enumerate(items)]}
    if cfg.get("service"):
        sv = seo["service"]
        graph.append({
            "@type": "ProfessionalService", "@id": site + "/#service", "name": sv["name"],
            "description": sv["description"], "url": url, "image": site + "/" + seo["shareImage"]["path"],
            "email": person["email"], "telephone": p["telephone"], "address": person["address"],
            "areaServed": sv["areaServed"], "founder": {"@id": pid},
            "hasOfferCatalog": {"@type": "OfferCatalog", "name": "Services", "itemListElement": [
                {"@type": "Offer", "itemOffered": {"@type": "Service", "name": o, "provider": {"@id": pid}}}
                for o in sv["offers"]]},
        })
    data = json.dumps({"@context": "https://schema.org", "@graph": graph}, ensure_ascii=False, separators=(",", ":"))
    return '<script type="application/ld+json">' + data.replace("</", "<\\/") + "</script>"


def add_headings(s, headings):
    """Same as fixHeading() in portfolio-runtime.js: role="heading" on the
    template's section and card titles (not on the one holding the <h1>)."""
    for level, names in headings.items():
        for n in names:
            attr = r'class="' + re.escape(n[1:]) + r'[" ]' if n[0] == "." else r'data-framer-name="' + re.escape(n) + '"'

            def tag(m):
                if re.match(r"(?:(?!</svg>).)*<h1\b", s[m.end():], re.S) and n == "Title":
                    return m.group(0)
                return f'{m.group(1)} role="heading" aria-level="{level}"{m.group(2)}'

            s = re.sub(r"(<div\b)(?=[^>]*" + attr + r")([^>]*>)", tag, s)
    return s


def add_anchors(s, links):
    """Same as addAnchor() in portfolio-runtime.js: a real <a> in elements the
    template drew as plain boxes, so the projects can be crawled."""
    for item in links:
        if not item.get("anchor"):
            continue
        href = item["href"] if item["href"].startswith("http") else "/" + item["href"]
        a = (f'<a class="pf-link" href="{html.escape(href)}"><span class="pf-sr-only">'
             + html.escape(item["anchor"], quote=False) + "</span></a>")
        cls = re.escape(item["selector"].lstrip("."))
        s = re.sub(r'(<div class="' + cls + r'[" ][^>]*)>', lambda m: m.group(1) + ' data-pf-link="">' + a, s)
    return s


def image_loading(s, content):
    """The top photo loads first, all others lazily. Our images have one size,
    so the template's srcset (the same file several times) is dropped."""
    def tag(m):
        t = m.group(0)
        if any(i in t for i in content["priorityImages"]):
            t = t.replace("<img", '<img fetchpriority="high"', 1)
        elif " loading=" not in t:
            t = t.replace("<img", '<img loading="lazy"', 1)
        if any(i in t for i in content["images"]):
            t = re.sub(r'\s(?:srcset|sizes)="[^"]*"', "", t, flags=re.I)
        return t

    return re.sub(r"<img\b[^>]*>", tag, s)


def write_sitemap(seo, site):
    rows = "".join(f"  <url><loc>{page_url(site, n)}</loc><lastmod>{seo['lastmod']}</lastmod></url>\n" for n in seo["pages"])
    (ROOT / "sitemap.xml").write_text(
        '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'
        + rows + "</urlset>\n", encoding="utf-8", newline="")
    print("built sitemap.xml")


def meta_tags(pairs):
    out = []
    for attr, key, val in pairs:
        out.append(f'<meta {attr}="{key}" content="{html.escape(val)}">')
    return "".join(out)


def seo_main(s, name, page, seo, site):
    """Framer pages: share card, extra share/author tags, robots, JSON-LD,
    descriptive (visually hidden) H1 text and clean internal links."""
    img = seo["shareImage"]
    img_url = site + "/" + img["path"]
    s = re.sub(r'(<meta (?:property="og:image"|name="twitter:image") content=")[^"]*(")',
               lambda m: m.group(1) + img_url + m.group(2), s)
    extra = meta_tags([
        ("property", "og:image:width", str(img["width"])),
        ("property", "og:image:height", str(img["height"])),
        ("property", "og:image:alt", img["alt"]),
        ("name", "twitter:image:alt", img["alt"]),
        ("property", "og:site_name", seo["siteName"]),
        ("property", "og:locale", seo["locale"]),
        ("name", "author", seo["person"]["name"]),
    ])
    s = re.sub(r'(<meta name="twitter:image" content="[^"]*">)', lambda m: m.group(1) + extra, s, count=1)
    s = s.replace('<meta name="robots" content="max-image-preview:large">',
                  '<meta name="robots" content="index, follow, max-image-preview:large">', 1)
    s = s.replace("</head>", json_ld(seo, site, name, page["title"], page["description"], img_url) + "</head>", 1)
    if page.get("h1Suffix"):
        s = re.sub(r"(<h1\b[^>]*>.*?)(</h1>)", lambda m: m.group(1) + '<span class="pf-sr-only">'
                   + html.escape(page["h1Suffix"], quote=False) + "</span>" + m.group(2), s, count=1, flags=re.S)
    # Link straight to the clean addresses instead of "about.html" (each of
    # those is a 308 redirect on Vercel). The runtime does the same after
    # Framer re-renders, and maps them back to files on a local preview.
    s = re.sub(r'href="(index|about|services|contact)\.html(#[^"]*)?"',
               lambda m: 'href="/' + ("" if m.group(1) == "index" else m.group(1)) + (m.group(2) or "") + '"', s)
    return s


SEO_BLOCK = re.compile(r"\s*<!-- seo:start[^>]*-->.*?<!-- seo:end -->", re.S)


def seo_static(name, seo, site):
    """Hand-written project pages: (re)write the block between the seo
    markers from the page's own title, description and share image."""
    path = ROOT / name
    s = path.read_text(encoding="utf-8")
    base = SEO_BLOCK.sub("", s)

    def meta(key):
        m = re.search(r'<meta (?:name|property)="' + re.escape(key) + r'" content="([^"]*)"', base)
        return html.unescape(m.group(1)) if m else ""

    title = html.unescape(re.search(r"<title>(.*?)</title>", base, re.S).group(1))
    desc, image = meta("description"), meta("og:image")
    og_title, og_desc = meta("og:title") or title, meta("og:description") or desc
    alt = seo["pages"].get(name, {}).get("crumb", og_title) + " — project screenshot"
    pairs = [("property", "og:image:alt", alt), ("property", "og:site_name", seo["siteName"]),
             ("property", "og:locale", seo["locale"])]
    if not meta("twitter:card"):
        pairs.append(("name", "twitter:card", "summary_large_image"))
    pairs += [("name", "twitter:title", og_title), ("name", "twitter:description", og_desc),
              ("name", "twitter:image", image), ("name", "twitter:image:alt", alt)]
    block = ("\n  <!-- seo:start (generated by tools/build.py from tools/seo.json; do not edit) -->\n  "
             + meta_tags(pairs) + "\n  " + json_ld(seo, site, name, title, desc, image) + "\n  <!-- seo:end -->")
    out = base.replace("\n</head>", block + "\n</head>", 1)
    if out == base:
        raise SystemExit(f"{name}: no </head> on its own line")
    if out != s:
        path.write_text(out, encoding="utf-8", newline="")
    print(f"seo   {name}")


def main():
    content = load_content()
    seo = json.loads((ROOT / "tools" / "seo.json").read_text(encoding="utf-8"))
    site = content["siteUrl"].rstrip("/")
    for name in PAGES:
        s = (SRC / name).read_text(encoding="utf-8")
        s = apply_color_overrides(s, content.get("colorOverrides", {}))
        s = recolor(s, content["colors"])
        s = set_alts(s, content.get("alts", {}))
        s = image_loading(s, content)
        s = replace_images(s, content["images"])
        s = replace_scoped(s, content.get("scopedText", []))
        s = replace_text(s, content["text"])
        s = replace_meta(s, content["pages"][name])
        s = absolute_urls(s, content.get("siteUrl", ""), name)
        s = remove_elements(s, content.get("removeElements", []))
        if 'id="__framer-badge-container"' not in s:
            s = s.replace('<div id="svg-templates"', BADGE_STUB + '<div id="svg-templates"', 1)
        s = add_headings(s, content["headings"])
        s = add_anchors(s, content["links"])
        s = add_teaching(s, content.get("teaching"))
        s = seo_main(s, name, content["pages"][name], seo, site)
        s = s.replace("</head>", '<link rel="stylesheet" href="assets/portfolio-overrides.css"><link rel="stylesheet" href="assets/theme.css"><script src="assets/theme.js"></script></head>', 1)
        s = s.replace("</body>", RUNTIME_TAGS + "</body>", 1)
        (ROOT / name).write_text(s, encoding="utf-8", newline="")
        left = len(re.findall(r"(?i)joanne", re.sub(r'data-framer-name="[^"]*"', "", s)))
        print(f"built {name}  (remaining 'Joanne' mentions: {left})")
    for name in seo["pages"]:
        if name.startswith("projects/"):
            seo_static(name, seo, site)
    write_sitemap(seo, site)


if __name__ == "__main__":
    main()
