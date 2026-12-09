/* Light / dark theme switch, shared by every page.
   Loaded in <head> so the saved theme is applied before the page paints.
   Dark is the site's own design; light is derived from it in theme.css.
   The button (in the header, next to "Let's talk") shows a sun in dark mode and a moon in light mode. */
(function () {
  var KEY = "pf-theme";
  var root = document.documentElement;

  function saved() {
    try { return localStorage.getItem(KEY) === "light" ? "light" : "dark"; } catch (e) { return "dark"; }
  }
  function apply(theme) {
    if (theme === "light") root.setAttribute("data-theme", "light");
    else root.removeAttribute("data-theme");
  }
  apply(saved());

  var SUN = '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
    '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M4.93 19.07l1.41-1.41M17.66 6.34l1.41-1.41"/></svg>';
  var MOON = '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
    '<path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/></svg>';

  function render(btn) {
    var light = root.getAttribute("data-theme") === "light";
    btn.innerHTML = light ? MOON : SUN;
    btn.setAttribute("aria-label", light ? "Switch to dark theme" : "Switch to light theme");
    btn.setAttribute("title", light ? "Dark mode" : "Light mode");
    btn.setAttribute("aria-pressed", light ? "true" : "false");
  }

  // The header button the switch sits next to: "Let's talk" on wide screens,
  // the menu button on phones (Framer pages and the static project pages).
  var ANCHORS = [
    '[data-framer-name="Nav"] > [data-framer-name="CTA"]',
    '[data-framer-name="Menu Button"]',
    ".site-nav__bar > .btn",
    ".site-nav__toggle"
  ];
  var GAP = 10;
  function anchor() {
    for (var i = 0; i < ANCHORS.length; i++) {
      var list = document.querySelectorAll(ANCHORS[i]);
      for (var j = 0; j < list.length; j++) {
        var r = list[j].getBoundingClientRect();
        if (r.width > 0 && r.height > 0 && r.bottom > 0 && r.top < 200) return r;
      }
    }
    return null;
  }
  // The button is fixed to the window and lined up with the header button,
  // so Framer's own header markup is never changed.
  var last = "";
  function place() {
    var btn = document.getElementById("pf-theme-toggle");
    if (!btn) return;
    var r = anchor();
    var key = r ? [r.left, r.top, r.height].map(Math.round).join() : "none";
    if (key === last) return;
    last = key;
    if (!r) {
      btn.classList.remove("is-docked");
      btn.style.left = btn.style.top = btn.style.width = btn.style.height = "";
      return;
    }
    var size = Math.round(Math.min(Math.max(r.height, 36), 48));
    btn.classList.add("is-docked");
    btn.style.width = btn.style.height = size + "px";
    btn.style.left = Math.round(r.left - GAP - size) + "px";
    btn.style.top = Math.round(r.top + (r.height - size) / 2) + "px";
  }

  function mount() {
    if (!document.getElementById("pf-theme-toggle")) {
      var btn = document.createElement("button");
      btn.type = "button";
      btn.id = "pf-theme-toggle";
      btn.className = "pf-theme-toggle";
      render(btn);
      btn.addEventListener("click", function () {
        var next = root.getAttribute("data-theme") === "light" ? "dark" : "light";
        function swap() {
          apply(next);
          try { localStorage.setItem(KEY, next); } catch (e) {}
          render(btn);
        }
        // The colours are never animated: that showed photos in the wrong
        // colours for a moment. Browsers that support it cross-fade between
        // a picture of the old page and the new one, so every frame is correct;
        // elsewhere the theme simply switches at once.
        var calm = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
        if (document.startViewTransition && !calm) document.startViewTransition(swap);
        else swap();
      });
      document.body.appendChild(btn);
      last = "";
    }
    place();
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", mount);
  else mount();
  // Framer re-renders the page after load; put the button back if it was removed.
  window.addEventListener("load", function () { setTimeout(mount, 500); setTimeout(mount, 2000); });
  var queued = false;
  function queue() {
    if (queued) return;
    queued = true;
    requestAnimationFrame(function () { queued = false; place(); });
  }
  window.addEventListener("resize", queue);
  window.addEventListener("scroll", queue, { passive: true });
  setInterval(function () { if (!document.getElementById("pf-theme-toggle")) mount(); else place(); }, 400);

  // Keep several open tabs in step.
  window.addEventListener("storage", function (e) {
    if (e.key !== KEY) return;
    apply(saved());
    var btn = document.getElementById("pf-theme-toggle");
    if (btn) render(btn);
  });
})();
