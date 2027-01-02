/*
 * About page · "Course Instructor" section (HTML: "teaching" in
 * portfolio-content.js, also in the built about.html). Framer's script throws
 * the page's HTML away and draws it again, without this section. It is put
 * back at that same moment, before the browser paints, and does not wait for
 * the page to finish loading. Kept apart from the rest of this file so that
 * nothing else going wrong can take the section down with it.
 */
(function () {
  "use strict";
  var T = (window.PORTFOLIO_CONTENT || {}).teaching;
  if (!T || !window.MutationObserver) return;
  function put() {
    if (document.getElementById(T.id)) return;
    var after = document.querySelector("." + T.after);
    if (after) after.insertAdjacentHTML("afterend", T.html);
  }
  put();
  new MutationObserver(put).observe(document.documentElement, { childList: true, subtree: true });
  window.addEventListener("pageshow", put);

  // A shared ".../about#pf-teaching" link: the page grows while it loads, so
  // keep the section in view until it settles or the visitor scrolls.
  if (location.hash !== "#" + T.id) return;
  var done = false, tries = 0;
  ["wheel", "touchstart", "mousedown", "keydown"].forEach(function (n) {
    window.addEventListener(n, function () { done = true; }, { passive: true });
  });
  var timer = setInterval(function () {
    var el = document.getElementById(T.id);
    if (done || ++tries > 32) { clearInterval(timer); return; }
    if (el && Math.abs(el.getBoundingClientRect().top - 70) > 12) el.scrollIntoView();
  }, 250);
})();

/*
 * Keeps Abeeha's content, images and ash-grey colours on the page.
 *
 * The page is a Framer export: Framer's script (loaded from its CDN) hydrates
 * the page with the ORIGINAL template content, which would undo edits made to
 * the HTML. This script applies assets/portfolio-content.js once on load and
 * then watches the DOM, re-applying it whenever Framer re-renders something.
 */
(function () {
  "use strict";
  var C = window.PORTFOLIO_CONTENT;
  if (!C || !window.MutationObserver) return;

  function norm(s) { return s.replace(/\s+/g, " ").trim(); }

  // ---- text -------------------------------------------------------------
  var scoped = C.scopedText || [];
  var textMap = Object.create(null);
  Object.keys(C.text).forEach(function (k) { textMap[norm(k)] = C.text[k]; });

  function fixText(node) {
    var v = node.nodeValue;
    if (!v) return;
    var p = node.parentNode;
    if (p && p.nodeName === "STYLE") {
      var s = fixStyleString(v);
      if (s !== v) node.nodeValue = s;
      return;
    }
    if (p && p.nodeName === "SCRIPT") return;
    // Added copies (extra skill bars) carry their own text.
    if (p && p.closest && p.closest("[data-pf-skill]")) return;
    // Scoped replacements: text inside one specific element only.
    if (p && p.closest) {
      for (var si = 0; si < scoped.length; si++) {
        if (p.closest(scoped[si].within)) {
          if (v.trim() && v.trim() !== scoped[si].text) node.nodeValue = scoped[si].text;
          return;
        }
      }
    }
    var key = norm(v);
    if (!key || !(key in textMap)) return;
    var nv = v.replace(v.trim(), textMap[key]);
    if (nv !== v) node.nodeValue = nv;
    var fo = p && p.closest && p.closest("foreignObject.framer-fit-text");
    if (fo && fo.ownerSVGElement) trackFitSvg(fo.ownerSVGElement);
  }

  // ---- colours + image urls inside style strings -------------------------
  var hexKeys = Object.keys(C.colors);
  var hexRe = new RegExp("#(" + hexKeys.join("|") + ")(?=[0-9a-f]{2}\\b|\\b)", "gi");
  function toRgb(h) { return [0, 2, 4].map(function (i) { return parseInt(h.substr(i, 2), 16); }); }
  var rgbMap = Object.create(null);
  hexKeys.forEach(function (k) { rgbMap[toRgb(k).join(",")] = toRgb(C.colors[k]); });
  var rgbRe = /(rgba?\(\s*)(\d+)(\s*,\s*)(\d+)(\s*,\s*)(\d+)/gi;

  var imgIds = Object.keys(C.images);
  var imgSrc = "https://framerusercontent\\.com/images/(" + imgIds.join("|") + ")\\.[a-z]+(\\?[^\"')\\s,]*)?";
  var imgRe = new RegExp(imgSrc, "g");
  var imgOne = new RegExp(imgSrc);

  // Framer creates its images with the TEMPLATE photo first, so the browser
  // downloaded those files before they were swapped. Put our image in before
  // the request starts, and load everything below the top photo lazily.
  var priority = C.priorityImages || [];
  var nativeSet = Element.prototype.setAttribute;
  HTMLImageElement.prototype.setAttribute = function (name, value) {
    var n = String(name).toLowerCase();
    var v = String(value);
    if ((n === "src" || n === "srcset") && v.indexOf("framerusercontent.com/images/") !== -1) {
      var first = priority.some(function (id) { return v.indexOf(id) !== -1; });
      if (first) nativeSet.call(this, "fetchpriority", "high");
      else if (!this.hasAttribute("loading")) nativeSet.call(this, "loading", "lazy");
      var m = imgOne.exec(v);
      if (m && n === "srcset") return;
      if (m) {
        if (C.alts && C.alts[m[1]]) nativeSet.call(this, "alt", C.alts[m[1]]);
        value = C.images[m[1]];
      }
    }
    nativeSet.call(this, name, value);
  };

  // Exact colour strings to replace before recolouring, e.g. a faint
  // "rgba(255, 255, 255, 0.7)" raised to meet WCAG AA contrast.
  // Keys/values are written like "rgba(255, 255, 255, 0.7)"; matching ignores
  // spacing and requires the closing ")" so 0.7 never matches 0.75.
  var overrides = Object.keys(C.colorOverrides || {}).map(function (k) {
    var body = k.replace(/\)\s*$/, "");
    var src = body.replace(/[.*+?^${}()|[\]\\]/g, "\\$&").replace(/\s*,\s*/g, "\\s*,\\s*");
    return { re: new RegExp(src + "(?=\\s*\\))", "gi"), to: C.colorOverrides[k].replace(/\)\s*$/, "") };
  });

  function fixStyleString(s) {
    if (!s) return s;
    for (var oi = 0; oi < overrides.length; oi++) s = s.replace(overrides[oi].re, overrides[oi].to);
    return s
      .replace(hexRe, function (m, h) { return "#" + C.colors[h.toLowerCase()]; })
      .replace(rgbRe, function (m, a, r, c1, g, c2, b) {
        var t = rgbMap[r + "," + g + "," + b];
        return t ? a + t[0] + c1 + t[1] + c2 + t[2] : m;
      })
      .replace(imgRe, function (m, id) { return C.images[id]; });
  }

  // ---- Framer "fit text" ---------------------------------------------------
  // Some headings are an <svg viewBox="0 0 W H"> sized for the ORIGINAL word.
  // When our word is longer, widen the viewBox so it still fits its box.
  var reverseMap = Object.create(null);
  Object.keys(textMap).forEach(function (k) {
    var v = norm(textMap[k]);
    if (!(v in reverseMap)) reverseMap[v] = k;
  });
  var ctx = document.createElement("canvas").getContext("2d");
  // The text may be a <p> or a heading (the About hero "Abeeha" is an <h1>).
  var FIT_TEXT = "p, h1, h2, h3, h4, h5, h6";

  // The heading's own words, without the screen-reader suffix (h1Suffix).
  function shownText(p) {
    var extra = p.querySelector(".pf-sr-only");
    var t = p.textContent;
    return norm(extra ? t.slice(0, t.length - extra.textContent.length) : t);
  }

  function fitSvg(svg) {
    var p = svg.querySelector(FIT_TEXT);
    var orig = svg.__pfOrig;
    var vb = svg.getAttribute("viewBox");
    if (!p || !orig || !vb) return;
    if (vb !== svg.__pfVb) svg.__pfBase = vb; // Framer (re)set its own value
    var parts = svg.__pfBase.split(/[\s,]+/).map(Number);
    var cs = getComputedStyle(p);
    ctx.font = cs.fontStyle + " " + cs.fontWeight + " 100px " + cs.fontFamily;
    var ratio = ctx.measureText(shownText(p)).width / ctx.measureText(orig).width;
    // Also measure the rendered text itself (letter-spacing and the real
    // glyphs included; offsetWidth ignores the SVG's scaling), so the last
    // letter is never clipped.
    var prevW = p.style.width;
    p.style.width = "max-content";
    var natural = p.offsetWidth;
    p.style.width = prevW;
    var w = Math.max(parts[2] * ratio, natural ? natural + 2 : 0);
    var nvb = w > parts[2] * 1.001
      ? [parts[0], parts[1], +w.toFixed(2), parts[3]].join(" ")
      : svg.__pfBase;
    svg.__pfVb = nvb;
    if (vb !== nvb) svg.setAttribute("viewBox", nvb);
  }

  function trackFitSvg(svg) {
    var p = svg.querySelector(FIT_TEXT);
    if (!p) return;
    var t = shownText(p);
    if (t in textMap) svg.__pfOrig = t;           // will be replaced below
    else if (t in reverseMap) svg.__pfOrig = reverseMap[t]; // already replaced
    if (svg.__pfOrig) {
      (window.queueMicrotask || setTimeout)(function () { fitSvg(svg); });
    }
  }

  // ---- headings ------------------------------------------------------------
  // Only attributes are added, so Framer's own elements stay as they are.
  var headings = [];
  Object.keys(C.headings || {}).forEach(function (level) {
    headings.push({
      level: level,
      selector: C.headings[level].map(function (n) {
        return n.charAt(0) === "." ? n : '[data-framer-name="' + n + '"]';
      }).join(",")
    });
  });
  function fixHeading(el) {
    for (var i = 0; i < headings.length; i++) {
      if (!el.matches(headings[i].selector) || el.querySelector("h1")) continue;
      if (el.getAttribute("aria-level") !== headings[i].level) {
        el.setAttribute("role", "heading");
        el.setAttribute("aria-level", headings[i].level);
      }
      return;
    }
  }
  // "PORTFOLIO" + " — Abeeha Aamir, ..." for screen readers (see h1Suffix).
  function fixH1(h1) {
    var meta = pageMeta();
    if (!meta || !meta.h1Suffix || !h1.textContent.trim() || h1.querySelector(".pf-sr-only")) return;
    var s = document.createElement("span");
    s.className = "pf-sr-only";
    s.textContent = meta.h1Suffix;
    h1.appendChild(s);
  }
  // A real link over an element that Framer drew as a plain box.
  function addAnchor(el, link) {
    if (el.querySelector(":scope > .pf-link")) return;
    var a = document.createElement("a");
    a.className = "pf-link";
    a.href = /^https?:/.test(link.href) ? link.href : "/" + link.href;
    var s = document.createElement("span");
    s.className = "pf-sr-only";
    s.textContent = link.anchor;
    a.appendChild(s);
    el.setAttribute("data-pf-link", "");
    el.appendChild(a);
  }

  // ---- elements ----------------------------------------------------------
  function fixEl(el) {
    if (el.nodeName === "svg" || el.nodeName === "SVG") {
      if (el.querySelector && el.querySelector("foreignObject.framer-fit-text")) trackFitSvg(el);
    }
    var st = el.getAttribute("style");
    if (st) {
      var ns = fixStyleString(st);
      if (ns !== st) el.setAttribute("style", ns);
    }
    ["fill", "stroke"].forEach(function (a) {
      var v = el.getAttribute(a);
      if (v) { var nv = fixStyleString(v); if (nv !== v) el.setAttribute(a, nv); }
    });
    if (el.nodeName === "IMG") {
      var src = el.getAttribute("src") || "";
      var set = el.getAttribute("srcset") || "";
      var m = imgOne.exec(src) || imgOne.exec(set);
      if (m) {
        var local = C.images[m[1]];
        if (set) el.removeAttribute("srcset");
        if (src !== local) el.setAttribute("src", local);
        var alt = C.alts && C.alts[m[1]];
        if (alt && el.getAttribute("alt") !== alt) el.setAttribute("alt", alt);
      } else if (C.alts) {
        // Images still served from Framer's CDN (not replaced locally) can
        // also have alt text, matched by their image id.
        for (var aid in C.alts) {
          if ((src.indexOf(aid) !== -1 || set.indexOf(aid) !== -1) && el.getAttribute("alt") !== C.alts[aid]) {
            el.setAttribute("alt", C.alts[aid]);
            break;
          }
        }
      }
    }
    if (el.matches) fixHeading(el);
    if (el.nodeName === "H1") fixH1(el);
    if (links.length && el.matches) {
      // Inside the cloned Project 04 card only its own link applies.
      var inExtra = el.closest && el.closest(".pf-extra-project");
      for (var i = 0; i < links.length; i++) {
        if (inExtra && links[i].selector.indexOf("#" + inExtra.id + " ") !== 0) continue;
        if (el.matches(links[i].selector)) {
          if (links[i].anchor) { addAnchor(el, links[i]); continue; }
          if (el.getAttribute("role") !== "link") el.setAttribute("role", "link");
          if (!el.hasAttribute("tabindex")) el.setAttribute("tabindex", "0");
          // Image-only links need an accessible name.
          if (links[i].label && el.getAttribute("aria-label") !== links[i].label) el.setAttribute("aria-label", links[i].label);
        }
      }
    }
  }

  // ---- extra links (elements that were not links in the template) --------
  var links = C.links || [];
  function linkFor(target) {
    if (!target || !target.closest) return null;
    for (var i = 0; i < links.length; i++) {
      if (target.closest(links[i].selector)) return links[i].href;
    }
    return null;
  }
  // Framer navigates between its pages client-side (no reload) and injects the
  // ORIGINAL page CSS through the CSSOM, which brings back the old colours and
  // changes the URL to e.g. "/services". Force normal page loads instead, so
  // every page comes from the rebuilt ash-grey HTML.
  var PAGES = { "": "index.html", "index": "index.html", "about": "about.html", "services": "services.html", "contact": "contact.html" };
  function pageHref(target) {
    var a = target && target.closest && target.closest("a[href]");
    if (!a || (a.target && a.target !== "_self") || a.hasAttribute("download")) return null;
    var url;
    try { url = new URL(a.getAttribute("href"), location.href); } catch (err) { return null; }
    if (url.origin !== location.origin) return null;
    var seg = url.pathname.split("/").pop().replace(/\.html$/, "");
    if (!(seg in PAGES)) return null;
    var file = PAGES[seg];
    var hereSeg = location.pathname.split("/").pop().replace(/\.html$/, "");
    var here = PAGES[hereSeg] || "index.html";
    if (file === here && url.hash) return null; // same-page anchor: let Framer scroll
    return pageUrl(file) + url.search + url.hash;
  }
  // On the live site (Vercel, "cleanUrls") pages are /, /about, /services and
  // /contact, without ".html". The local preview server needs the file names.
  var LOCAL = location.protocol === "file:" || /^(localhost|127\.0\.0\.1|\[::1\])$/.test(location.hostname);
  function pageUrl(file) {
    if (LOCAL) return file;
    return file === "index.html" ? "/" : "/" + file.replace(/\.html$/, "");
  }

  function go(e) {
    var href = linkFor(e.target) || (e.type === "click" ? pageHref(e.target) : null);
    if (!href) return;
    if (e.type === "keydown" && e.key !== "Enter" && e.key !== " ") return;
    e.preventDefault();
    e.stopPropagation();
    // "#scroll:<selector>" scrolls to a section on the same page.
    if (href.indexOf("#scroll:") === 0) {
      var target = document.querySelector(href.slice(8));
      if (target) target.scrollIntoView({ behavior: "smooth", block: "start" });
      return;
    }
    // The CV (PDF) opens in a new tab, where it can be viewed or saved.
    if (/\.pdf($|[?#])/i.test(href)) {
      window.open(href, "_blank", "noopener");
      return;
    }
    // External profiles/maps open in a new tab; mailto:/tel: and pages load here.
    if (/^https?:\/\//i.test(href) && href.indexOf(location.origin) !== 0) {
      window.open(href, "_blank", "noopener");
      return;
    }
    if (e.ctrlKey || e.metaKey) window.open(href, "_blank");
    else location.href = href;
  }
  // Capture phase so Framer's own handlers do not swallow the click.
  window.addEventListener("click", go, true);
  window.addEventListener("keydown", go, true);

  function walk(root) {
    if (root.nodeType === 3) { fixText(root); return; }
    if (root.nodeType !== 1) return;
    fixEl(root);
    var w = document.createTreeWalker(root, 5 /* ELEMENT | TEXT */, null);
    var n;
    while ((n = w.nextNode())) {
      if (n.nodeType === 3) fixText(n); else fixEl(n);
    }
  }

  walk(document.documentElement);

  // ---- Homepage · extra project cards (Projects 04, 05, …) ----------------
  // The Framer template only has three project rows. Each extra project is a
  // copy of the Project 03 row (same classes, so it inherits the exact styling
  // and the overrides in portfolio-overrides.css) with its own text,
  // screenshots and link. They are added after Framer has hydrated, in order,
  // and put back if a Framer re-render ever removes them.
  // The home page shows only the first 3 projects; "View all projects" opens
  // projects/, which lists every project. Set "extraProjectsOnHome": true in
  // portfolio-content.js to show projects 04+ on the home page again.
  var EXTRA = C.extraProjectsOnHome === false ? [] : (C.extraProjects || []);
  var extraReady = false;
  function buildExtra(src, X) {
    var el = src.cloneNode(true);
    el.id = X.id;
    el.classList.add("pf-extra-project");
    el.classList.remove("is-in");
    // Drop Framer's appear-animation start state (opacity 0 + offset); the
    // card gets its own fade-in from portfolio-overrides.css instead.
    el.querySelectorAll("[style*='opacity']").forEach(function (n) {
      n.style.opacity = ""; n.style.transform = ""; n.style.willChange = "";
    });
    if (el.style) { el.style.opacity = ""; el.style.transform = ""; }
    el.querySelectorAll("[role='link'],[tabindex],[aria-label]").forEach(function (n) {
      n.removeAttribute("role"); n.removeAttribute("tabindex"); n.removeAttribute("aria-label");
    });
    var set = function (sel, text) { var p = el.querySelector(sel); if (p) p.textContent = text; };
    set(".framer-1k4mpbm p", X.number);
    set(".framer-12fp2ru p", X.script);
    set(".framer-bh896d p", X.title);
    set(".framer-qbs28w p", X.description);
    var cols = [".framer-16uzqtl", ".framer-1kh2pnn"];
    cols.forEach(function (c, i) {
      var shot = X.images[i] || X.images[0];
      el.querySelectorAll(c + " img").forEach(function (img) {
        img.removeAttribute("srcset");
        img.removeAttribute("sizes");
        img.setAttribute("src", shot.src);
        img.setAttribute("alt", shot.alt);
        img.setAttribute("loading", "lazy");
      });
    });
    return el;
  }
  function ensureExtra() {
    if (!extraReady) return;
    var src = document.querySelector(".framer-yilt0s:not(.pf-extra-project)");
    if (!src || !src.parentNode) return;
    var prev = src;
    for (var k = 0; k < EXTRA.length; k++) {
      var X = EXTRA[k];
      var cur = document.getElementById(X.id);
      if (!(cur && cur.previousElementSibling === prev)) {
        if (cur) cur.parentNode.removeChild(cur);
        cur = buildExtra(src, X);
        prev.parentNode.insertBefore(cur, prev.nextSibling);
        walk(cur);
        observeIn(cur);
      }
      prev = cur;
    }
  }
  function observeIn(el) {
    if (!("IntersectionObserver" in window)) { el.classList.add("is-in"); return; }
    var io = new IntersectionObserver(function (en) {
      if (en[0].isIntersecting) { el.classList.add("is-in"); io.disconnect(); }
    }, { threshold: 0.1 });
    io.observe(el);
  }
  function extraMissing() {
    for (var k = 0; k < EXTRA.length; k++) if (!document.getElementById(EXTRA[k].id)) return true;
    return false;
  }
  var extraTimer = null;
  function queueExtra() {
    if (extraTimer) return;
    extraTimer = setTimeout(function () { extraTimer = null; ensureExtra(); ensureServices(); ensureStory(); ensureList(); ensureSkills(); }, 50);
  }
  // Wait for Framer's hydration, so React never sees a node it did not render.
  var startExtra = function () { setTimeout(function () { extraReady = true; ensureExtra(); ensureServices(); ensureStory(); ensureList(); ensureSkills(); }, 400); };
  if (document.readyState === "complete") startExtra();
  else window.addEventListener("load", startExtra);

  // ---- Services page · "What I Offer" cards ------------------------------
  // Adds an icon to each of the six Framer service cards, turns "Learn more →"
  // into "Learn more" + a round arrow (CSS), and appends a wide 07 card for AI
  // automation. Styling lives in portfolio-overrides.css. Runs after Framer
  // hydrates and again if a re-render drops the additions.
  var SVC_ICONS = [
    '<path d="M8.5 7.5 4 12l4.5 4.5M15.5 7.5 20 12l-4.5 4.5M13.5 5l-3 14"/>',
    '<ellipse cx="12" cy="5.5" rx="7" ry="2.6"/><path d="M5 5.5v13c0 1.4 3.1 2.6 7 2.6s7-1.2 7-2.6v-13M5 12c0 1.4 3.1 2.6 7 2.6s7-1.2 7-2.6"/>',
    '<rect x="2.5" y="3.5" width="19" height="16" rx="2.5"/><path d="M2.5 7.5h19"/><circle cx="12" cy="13.5" r="3.6"/><path d="M8.4 13.5h7.2M12 9.9c.9 1 1.3 2.2 1.3 3.6s-.4 2.6-1.3 3.6c-.9-1-1.3-2.2-1.3-3.6s.4-2.6 1.3-3.6z"/>',
    '<circle cx="12" cy="12" r="6.2"/><path d="M12 2.5v3M12 18.5v3M2.5 12h3M18.5 12h3M5.3 5.3l2.1 2.1M16.6 16.6l2.1 2.1M5.3 18.7l2.1-2.1M16.6 7.4l2.1-2.1"/><text x="12" y="13.9" text-anchor="middle" font-size="5.2" font-weight="700" font-family="Poppins, Arial, sans-serif" fill="currentColor" stroke="none">API</text>',
    '<rect x="2.5" y="3.5" width="19" height="13" rx="2.2"/><path d="M8 20.5h8M12 16.5v4"/>',
    '<path d="M12 2.8 19.5 6v5.3c0 4.6-3.1 8.5-7.5 9.9-4.4-1.4-7.5-5.3-7.5-9.9V6z"/><path d="m8.6 12 2.3 2.3 4.5-4.6"/>'
  ];
  var ROBOT_SMALL = '<svg viewBox="0 0 64 64" aria-hidden="true"><path d="M32 6v7" stroke="#5e6b63" stroke-width="3" stroke-linecap="round"/><circle cx="32" cy="6" r="3.5" fill="#5e6b63"/><rect x="10" y="13" width="44" height="36" rx="14" fill="#5e6b63"/><rect x="16" y="20" width="32" height="22" rx="9" fill="#262b28"/><path d="M23 31c1.5-3 5-3 6.5 0M34.5 31c1.5-3 5-3 6.5 0" stroke="#b2beb5" stroke-width="2.6" fill="none" stroke-linecap="round"/><path d="M28 36.5c2.5 2 5.5 2 8 0" stroke="#b2beb5" stroke-width="2.2" fill="none" stroke-linecap="round"/><rect x="5" y="26" width="5" height="12" rx="2.5" fill="#3a423d"/><rect x="54" y="26" width="5" height="12" rx="2.5" fill="#3a423d"/><rect x="22" y="51" width="20" height="8" rx="4" fill="#3a423d"/></svg>';
  var ROBOT_BIG = '<svg viewBox="0 0 160 150" aria-hidden="true"><g stroke="#5e6b63" stroke-width="4" stroke-linecap="round"><path d="M18 34 8 26M22 22 18 10M34 20l4-12"/></g><path d="M80 14v14" stroke="#5e6b63" stroke-width="4" stroke-linecap="round"/><circle cx="80" cy="12" r="6" fill="#5e6b63"/><rect x="42" y="26" width="76" height="62" rx="26" fill="#ffffff" stroke="#cfd6d1" stroke-width="3"/><rect x="52" y="38" width="56" height="38" rx="16" fill="#262b28"/><path d="M63 57c2.5-5 8.5-5 11 0M86 57c2.5-5 8.5-5 11 0" stroke="#e6eae7" stroke-width="4" fill="none" stroke-linecap="round"/><path d="M73 66c4.5 3.5 9.5 3.5 14 0" stroke="#e6eae7" stroke-width="3.5" fill="none" stroke-linecap="round"/><rect x="34" y="48" width="9" height="20" rx="4.5" fill="#5e6b63"/><rect x="117" y="48" width="9" height="20" rx="4.5" fill="#5e6b63"/><rect x="52" y="94" width="56" height="44" rx="18" fill="#ffffff" stroke="#cfd6d1" stroke-width="3"/><circle cx="80" cy="114" r="8" fill="#5e6b63"/><path d="M110 104c10-6 16-18 18-32" stroke="#cfd6d1" stroke-width="10" fill="none" stroke-linecap="round"/><circle cx="129" cy="66" r="8" fill="#ffffff" stroke="#cfd6d1" stroke-width="3"/><path d="M50 104c-8 6-12 14-13 22" stroke="#cfd6d1" stroke-width="10" fill="none" stroke-linecap="round"/></svg>';
  var SVC_07 = {
    title: "AI Automation Expert",
    text: "Automating your business with smart AI solutions using tools like n8n, Make and Zapier. From workflows to AI agents — I help you save time and work smarter.",
    href: "projects"
  };
  function svcIcon(i) {
    var s = document.createElement("span");
    s.className = "pf-svc-icon";
    s.setAttribute("aria-hidden", "true");
    s.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">' + SVC_ICONS[i] + "</svg>";
    return s;
  }
  function buildSvc07() {
    var el = document.createElement("div");
    el.id = "pf-svc-07";
    el.className = "pf-svc-wide";
    el.innerHTML =
      '<span class="pf-svc-wide__num">07</span>' +
      '<span class="pf-svc-wide__icon">' + ROBOT_SMALL + "</span>" +
      '<div class="pf-svc-wide__text"><h3>' + SVC_07.title + "</h3><p>" + SVC_07.text + "</p></div>" +
      '<a class="pf-svc-wide__btn" href="' + SVC_07.href + '">Learn more <span aria-hidden="true">→</span></a>' +
      '<span class="pf-svc-wide__robot">' + ROBOT_BIG + "</span>";
    return el;
  }
  // About page · "My Story": the template has two paragraphs; add a third
  // one (a copy of the second, so it gets the same styling) after it.
  // Extra lines appended to a list paragraph group (home "Core Expertise").
  var LIST = C.listExtra;
  function listBoxes() {
    if (!LIST) return [];
    return [].filter.call(document.querySelectorAll(LIST.within), function (box) {
      return !!box.querySelector("p") && !box.querySelector("[data-pf-list]");
    });
  }
  function listMissing() { return listBoxes().length > 0; }
  function ensureList() {
    listBoxes().forEach(function (box) {
      var ps = box.querySelectorAll("p");
      var last = ps[ps.length - 1];
      LIST.items.forEach(function (t) {
        var p = last.cloneNode(true);
        p.setAttribute("data-pf-list", "");
        p.textContent = (LIST.prefix || "") + t;
        box.appendChild(p);
      });
    });
  }

  var STORY = C.storyExtra;
  function storyMissing() {
    return !!STORY && !!document.querySelector(STORY.after) && !document.getElementById(STORY.id);
  }
  function ensureStory() {
    if (!storyMissing()) return;
    var src = document.querySelector(STORY.after);
    var el = src.cloneNode(true);
    el.id = STORY.id;
    el.removeAttribute("data-framer-name");
    el.style.opacity = ""; el.style.transform = ""; el.style.willChange = "";
    var ps = el.querySelectorAll("p");
    if (ps.length) {
      ps[0].textContent = STORY.text;
      for (var i = 1; i < ps.length; i++) ps[i].parentNode.removeChild(ps[i]);
    } else {
      el.textContent = STORY.text;
    }
    src.parentNode.insertBefore(el, src.nextSibling);
  }

  // About page · "Skills & Tools": the template has five skill bars; add the
  // extra ones (copies of the last bar, so they get its styling) and put a
  // logo on each of the six tool cards. Styling in portfolio-overrides.css.
  var SKILLS = C.skillsExtra || [];
  var LOGOS = C.toolLogos || [];
  function skillBars() { return document.querySelectorAll('[data-framer-name="Skill Bars"]'); }
  function toolCards() { return document.querySelectorAll('[data-framer-name="Tools"] > [data-framer-name="Tool"]'); }
  function skillsMissing() {
    var bars = skillBars(), tools = toolCards();
    for (var i = 0; i < bars.length; i++) if (SKILLS.length && !bars[i].querySelector("[data-pf-skill]")) return true;
    for (var j = 0; j < tools.length && j < LOGOS.length; j++) if (!tools[j].querySelector(".pf-tool-logo")) return true;
    return false;
  }
  function ensureSkills() {
    [].forEach.call(skillBars(), function (box) {
      if (!SKILLS.length || box.querySelector("[data-pf-skill]")) return;
      var rows = box.querySelectorAll(':scope > [data-framer-name="Skill"]');
      var src = rows[rows.length - 1];
      if (!src) return;
      var prev = src;
      SKILLS.forEach(function (sk) {
        var el = src.cloneNode(true);
        el.setAttribute("data-pf-skill", "");
        el.removeAttribute("data-framer-appear-id");
        [el].concat([].slice.call(el.querySelectorAll("[style]"))).forEach(function (n) {
          n.style.opacity = ""; n.style.transform = ""; n.style.willChange = "";
        });
        var name = el.querySelector('[data-framer-name="Skill Name"] p');
        var pct = el.querySelector('[data-framer-name="Percent"] p');
        var bar = el.querySelector('[data-framer-name="Bar"]');
        if (name) name.textContent = sk.name;
        if (pct) pct.textContent = sk.level + "%";
        if (bar) bar.style.setProperty("width", sk.level + "%", "important");
        prev.parentNode.insertBefore(el, prev.nextSibling);
        prev = el;
      });
    });
    [].forEach.call(toolCards(), function (card, i) {
      var L = LOGOS[i];
      if (!L || card.querySelector(".pf-tool-logo")) return;
      card.classList.add("pf-tool-card");
      var s = document.createElement("span");
      s.className = "pf-tool-logo";
      var img = document.createElement("img");
      img.src = L.src; img.alt = L.alt || ""; img.width = 40; img.height = 40;
      img.loading = "lazy"; img.decoding = "async";
      s.appendChild(img);
      card.insertBefore(s, card.firstChild);
    });
  }

  function svcGrid() { return document.querySelector('[data-framer-name="Services Grid"]'); }
  function servicesMissing() {
    var g = svcGrid();
    return !!g && (!document.getElementById("pf-svc-07") || g.querySelectorAll(".pf-svc-icon").length < 6);
  }
  function ensureServices() {
    var g = svcGrid();
    if (!g) return;
    g.classList.add("pf-services-grid");
    var cards = g.querySelectorAll(':scope > [data-framer-name="Service Card"]');
    for (var i = 0; i < cards.length && i < SVC_ICONS.length; i++) {
      var c = cards[i];
      c.classList.add("pf-svc-card");
      if (!c.querySelector(":scope > .pf-svc-icon")) c.insertBefore(svcIcon(i), c.firstChild);
      var more = c.querySelector('[data-framer-name="More"] p');
      if (more && more.textContent !== "Learn more") more.textContent = "Learn more";
    }
    if (!document.getElementById("pf-svc-07")) g.appendChild(buildSvc07());
  }

  new MutationObserver(function (records) {
    // Text and colours first, each record on its own, so one failure can
    // never leave template text (e.g. "Joanne Alexander") on the page.
    for (var i = 0; i < records.length; i++) {
      var r = records[i];
      try {
        if (r.type === "childList") {
          for (var j = 0; j < r.addedNodes.length; j++) walk(r.addedNodes[j]);
        } else if (r.type === "characterData") {
          fixText(r.target);
        } else if (r.type === "attributes") {
          fixEl(r.target);
        }
      } catch (err) {}
    }
    try {
      if (extraReady && ((EXTRA.length && extraMissing()) || servicesMissing() || storyMissing() || listMissing() || skillsMissing())) queueExtra();
    } catch (err) {}
  }).observe(document.documentElement, {
    subtree: true,
    childList: true,
    characterData: true,
    attributes: true,
    attributeFilter: ["style", "src", "srcset", "fill", "stroke", "viewBox"]
  });

  // Safety net for slow connections: while Framer may still re-render the
  // page, check all text again every 0.7 s for the first 20 seconds.
  var textSweeps = 0;
  var textSweep = setInterval(function () {
    try { if (document.body) walk(document.body); } catch (err) {}
    if (++textSweeps > 28) clearInterval(textSweep);
  }, 700);

  // Safety net: recolour CSS rules that Framer inserts through the CSSOM
  // (insertRule does not show up as a DOM mutation).
  var oldColour = new RegExp(hexRe.source + "|rgba?\\(\\s*(" +
    Object.keys(rgbMap).map(function (k) { return k.replace(/,/g, ",\\s*"); }).join("|") + ")\\b", "i");
  function fixRules(rules) {
    for (var i = 0; i < rules.length; i++) {
      var r = rules[i];
      if (r.cssRules && r.cssRules.length) fixRules(r.cssRules);
      if (!r.style) continue;
      var txt = r.cssText;
      if (!oldColour.test(txt) && !overrides.some(function (o) { o.re.lastIndex = 0; return o.re.test(txt); })) continue;
      for (var j = 0; j < r.style.length; j++) {
        var prop = r.style[j];
        var val = r.style.getPropertyValue(prop);
        var nv = fixStyleString(val);
        if (nv !== val) r.style.setProperty(prop, nv, r.style.getPropertyPriority(prop));
      }
    }
  }
  function fixSheets() {
    var sheets = document.styleSheets;
    for (var i = 0; i < sheets.length; i++) {
      try { fixRules(sheets[i].cssRules); } catch (err) { /* cross-origin sheet */ }
    }
  }
  fixSheets();
  var sweeps = 0;
  var sweepTimer = setInterval(function () { fixSheets(); if (++sweeps > 15) clearInterval(sweepTimer); }, 1000);
  window.addEventListener("load", fixSheets);

  // Re-measure fit-text headings once the web fonts have loaded.
  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(function () {
      var all = document.querySelectorAll("svg");
      for (var i = 0; i < all.length; i++) if (all[i].__pfOrig) fitSvg(all[i]);
    });
  }

  // Framer can also reset the document title during client-side navigation.
  function pageMeta() {
    if (!C.pages) return null;
    var page = location.pathname.split("/").pop() || "index.html";
    if (!/\.html$/.test(page)) page += ".html";
    return C.pages[page] || C.pages["index.html"];
  }
  function setTitle() {
    var meta = pageMeta();
    if (meta && meta.title && document.title !== meta.title) document.title = meta.title;
  }
  setTitle();
  new MutationObserver(setTitle).observe(document.head, { childList: true, characterData: true, subtree: true });
})();
