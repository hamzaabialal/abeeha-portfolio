/* Light / dark theme switch, shared by every page.
   Loaded in <head> so the saved theme is applied before the page paints.
   Dark is the site's own design; light is derived from it in theme.css.
   The button shows a sun in dark mode and a moon in light mode. */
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

  function mount() {
    if (document.getElementById("pf-theme-toggle")) return;
    var btn = document.createElement("button");
    btn.type = "button";
    btn.id = "pf-theme-toggle";
    btn.className = "pf-theme-toggle";
    render(btn);
    btn.addEventListener("click", function () {
      var next = root.getAttribute("data-theme") === "light" ? "dark" : "light";
      root.classList.add("pf-theme-anim");
      apply(next);
      try { localStorage.setItem(KEY, next); } catch (e) {}
      render(btn);
      setTimeout(function () { root.classList.remove("pf-theme-anim"); }, 500);
    });
    document.body.appendChild(btn);
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", mount);
  else mount();
  // Framer re-renders the page after load; put the button back if it was removed.
  window.addEventListener("load", function () { setTimeout(mount, 500); setTimeout(mount, 2000); });

  // Keep several open tabs in step.
  window.addEventListener("storage", function (e) {
    if (e.key !== KEY) return;
    apply(saved());
    var btn = document.getElementById("pf-theme-toggle");
    if (btn) render(btn);
  });
})();
