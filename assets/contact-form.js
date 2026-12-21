/* Contact page form.
   The Framer form only submits on Framer's own hosting, so on this site
   "Send message" did nothing. This script takes over the form:
   - sends the message to /api/contact (api/contact.js, a Vercel function),
     which appends it as a row to the Google Sheet; set up once as described
     in docs/contact-form-setup.md. The address is
     PORTFOLIO_CONTENT.contactForm.endpoint; if it is empty, the visitor's
     email app opens with the message filled in instead;
   - replaces the browser's own "What do you need?" list (blue highlight)
     with a list in the site's colours, and adds the extra services.
   Framer re-renders the page after loading, so everything is re-applied
   whenever it goes missing. */
(function () {
  var C = (window.PORTFOLIO_CONTENT && window.PORTFOLIO_CONTENT.contactForm) || {};
  var FORM_SEL = 'form[data-framer-name="Contact Form"]';
  var EXTRA = C.extraServices || [];

  function form() {
    var list = document.querySelectorAll(FORM_SEL);
    for (var i = 0; i < list.length; i++) if (list[i].offsetParent) return list[i];
    return list[0] || null;
  }

  // ---- service list -------------------------------------------------------
  function options(select) {
    var out = [];
    for (var i = 0; i < select.options.length; i++) {
      var o = select.options[i];
      out.push({ value: o.value, label: o.textContent, placeholder: o.disabled || o.value === "" });
    }
    // Extra services go before "Something else".
    EXTRA.forEach(function (label) {
      for (var j = 0; j < out.length; j++) if (out[j].label === label) return;
      var at = out.length;
      for (var k = 0; k < out.length; k++) if (/something else/i.test(out[k].label)) { at = k; break; }
      out.splice(at, 0, { value: label, label: label, placeholder: false });
    });
    return out;
  }

  // Add an extra service to the hidden native list too (before "Something
  // else"), so the form's own value always matches the choice.
  function ensureNativeOption(select, value, label) {
    for (var i = 0; i < select.options.length; i++) if (select.options[i].value === value) return;
    var o = document.createElement("option");
    o.value = value;
    o.textContent = label || value;
    var before = null;
    for (var j = 0; j < select.options.length; j++) if (/something else/i.test(select.options[j].textContent)) before = select.options[j];
    select.insertBefore(o, before);
  }

  // Keep the browser's own list out of reach: Framer re-renders the field
  // and can drop the classes and attributes set here, so they are re-applied.
  function hideNative(wrap, select) {
    wrap.classList.add("pf-select-wrap");
    select.setAttribute("tabindex", "-1");
    select.setAttribute("aria-hidden", "true");
  }

  var CHEVRON = '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 9l6 6 6-6"/></svg>';
  var uid = 0;

  function buildSelect(select) {
    var wrap = select.parentElement;
    if (!wrap) return;
    var existing = wrap.querySelector(".pf-select");
    if (existing) { hideNative(wrap, select); if (existing._pfBind) existing._pfBind(select); return; }
    var opts = options(select);
    var id = "pf-select-list-" + (++uid);
    var box = document.createElement("div");
    box.className = "pf-select";
    var btn = document.createElement("button");
    btn.type = "button";
    btn.className = "pf-select__button";
    btn.setAttribute("aria-haspopup", "listbox");
    btn.setAttribute("aria-expanded", "false");
    btn.setAttribute("aria-controls", id);
    btn.setAttribute("aria-label", "What do you need?");
    btn.innerHTML = '<span class="pf-select__value"></span>' + CHEVRON;
    var list = document.createElement("ul");
    list.className = "pf-select__list";
    list.id = id;
    list.setAttribute("role", "listbox");
    list.hidden = true;
    opts.forEach(function (o) {
      if (o.placeholder) return;
      var li = document.createElement("li");
      li.className = "pf-select__option";
      li.setAttribute("role", "option");
      li.setAttribute("data-value", o.value);
      li.textContent = o.label;
      list.appendChild(li);
    });
    box.appendChild(btn);
    box.appendChild(list);
    wrap.appendChild(box);
    hideNative(wrap, select);

    var placeholder = (opts[0] && opts[0].placeholder) ? opts[0].label : "Select a service…";
    var active = -1;
    function items() { return list.querySelectorAll(".pf-select__option"); }
    function show() {
      var v = box.getAttribute("data-value") || "";
      var label = btn.querySelector(".pf-select__value");
      var text = "";
      for (var o = 0; o < opts.length; o++) if (!opts[o].placeholder && opts[o].value === v) text = opts[o].label;
      label.textContent = text || placeholder;
      box.classList.toggle("is-empty", !v);
      var it = items();
      for (var i = 0; i < it.length; i++) {
        var on = it[i].getAttribute("data-value") === v;
        it[i].setAttribute("aria-selected", on ? "true" : "false");
      }
    }
    function mark(i) {
      var it = items();
      if (!it.length) return;
      active = (i + it.length) % it.length;
      for (var k = 0; k < it.length; k++) it[k].classList.toggle("is-active", k === active);
      it[active].scrollIntoView({ block: "nearest" });
    }
    function open() {
      list.hidden = false;
      box.classList.add("is-open");
      btn.setAttribute("aria-expanded", "true");
      var it = items(), v = box.getAttribute("data-value");
      var cur = 0;
      for (var i = 0; i < it.length; i++) if (it[i].getAttribute("data-value") === v) cur = i;
      mark(cur);
    }
    function close() {
      list.hidden = true;
      box.classList.remove("is-open");
      btn.setAttribute("aria-expanded", "false");
    }
    function choose(i) {
      var it = items();
      if (!it[i]) return;
      var v = it[i].getAttribute("data-value");
      box.setAttribute("data-value", v);
      ensureNativeOption(select, v, it[i].textContent);
      try { select.value = v; } catch (e) {}
      box.classList.remove("is-invalid");
      show();
      close();
      btn.focus();
    }
    btn.addEventListener("click", function () { list.hidden ? open() : close(); });
    btn.addEventListener("keydown", function (e) {
      var k = e.key;
      if (list.hidden && (k === "ArrowDown" || k === "ArrowUp" || k === "Enter" || k === " ")) { e.preventDefault(); open(); return; }
      if (list.hidden) return;
      if (k === "ArrowDown") { e.preventDefault(); mark(active + 1); }
      else if (k === "ArrowUp") { e.preventDefault(); mark(active - 1); }
      else if (k === "Home") { e.preventDefault(); mark(0); }
      else if (k === "End") { e.preventDefault(); mark(items().length - 1); }
      else if (k === "Enter" || k === " ") { e.preventDefault(); choose(active); }
      else if (k === "Escape" || k === "Tab") { close(); }
    });
    list.addEventListener("mousemove", function (e) {
      var li = e.target.closest(".pf-select__option");
      if (!li) return;
      var it = items();
      for (var i = 0; i < it.length; i++) if (it[i] === li && i !== active) mark(i);
    });
    // The field sits inside a <label>: a click in the list would otherwise
    // reach the label, which then opens the browser's own (blue) list.
    box.addEventListener("click", function (e) { e.preventDefault(); });
    list.addEventListener("mousedown", function (e) { e.preventDefault(); });
    list.addEventListener("click", function (e) {
      var li = e.target.closest(".pf-select__option");
      if (!li) return;
      var it = items();
      for (var i = 0; i < it.length; i++) if (it[i] === li) choose(i);
    });
    document.addEventListener("click", function (e) { if (!box.contains(e.target)) close(); });
    // If the native select is ever clicked or focused (e.g. through its
    // label), open this list instead of the browser's blue one.
    function bind(sel) {
      if (sel._pfBound) return;
      sel._pfBound = true;
      select = sel;
      sel.addEventListener("mousedown", function (e) { e.preventDefault(); btn.focus(); open(); });
      sel.addEventListener("focus", function () { btn.focus(); });
      sel.addEventListener("click", function (e) { e.preventDefault(); });
      sel.addEventListener("keydown", function (e) { e.preventDefault(); btn.focus(); open(); });
    }
    bind(select);
    box._pfBind = bind;
    // Keep a choice made before Framer re-rendered the form.
    if (select.value && !select.options[select.selectedIndex].disabled) box.setAttribute("data-value", select.value);
    show();
  }

  // ---- sending --------------------------------------------------------------
  function field(f, name) {
    var el = f.querySelector('[name="' + name + '"]');
    return el ? String(el.value || "").trim() : "";
  }

  function status(f, kind, text) {
    var el = f.querySelector(".pf-form-status");
    if (!el) {
      el = document.createElement("p");
      el.className = "pf-form-status";
      el.setAttribute("role", "status");
      el.setAttribute("aria-live", "polite");
      f.appendChild(el);
    }
    el.className = "pf-form-status" + (kind ? " is-" + kind : "");
    el.textContent = text || "";
  }

  function invalid(f, name) {
    var el = f.querySelector('[name="' + name + '"]');
    if (name === "Service") {
      var box = f.querySelector(".pf-select");
      if (box) { box.classList.add("is-invalid"); box.querySelector("button").focus(); return; }
    }
    if (el) el.focus();
  }

  // Empty the fields. Framer keeps its own copy of each value, so set them
  // the way typing does instead of only calling form.reset().
  function clear(f) {
    var els = f.querySelectorAll('input[name="Name"], input[name="Email"], textarea[name="Message"]');
    for (var i = 0; i < els.length; i++) {
      var el = els[i];
      var setter = Object.getOwnPropertyDescriptor(Object.getPrototypeOf(el), "value").set;
      setter.call(el, "");
      el.dispatchEvent(new Event("input", { bubbles: true }));
      el.dispatchEvent(new Event("change", { bubbles: true }));
    }
  }

  var sending = false;
  var lastSent = ""; // the last message saved, so it is not sent twice
  function submit(e) {
    var f = e.target;
    if (!f || !f.matches || !f.matches(FORM_SEL)) return;
    e.preventDefault();
    e.stopImmediatePropagation();
    if (sending) return;

    var box = f.querySelector(".pf-select");
    // The service's name as shown ("Full-Stack Web App"), not its internal value.
    var chosen = box && box.getAttribute("data-value") ? box.querySelector(".pf-select__value").textContent : "";
    if (!chosen) {
      var sel = f.querySelector('select[name="Service"]');
      if (sel && sel.value && sel.selectedIndex > -1 && !sel.options[sel.selectedIndex].disabled) chosen = sel.options[sel.selectedIndex].textContent;
    }
    var data = {
      name: field(f, "Name"),
      email: field(f, "Email"),
      service: String(chosen || "").trim(),
      message: field(f, "Message"),
      website: field(f, "pf_website"),
      page: location.href
    };
    if (!data.name) { status(f, "error", "Please enter your name."); return invalid(f, "Name"); }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(data.email)) { status(f, "error", "Please enter a valid email address."); return invalid(f, "Email"); }
    if (!data.service) { status(f, "error", "Please choose what you need."); return invalid(f, "Service"); }
    if (!data.message) { status(f, "error", "Please write a short message."); return invalid(f, "Message"); }
    if (data.website) { status(f, "ok", "Thank you! Your message has been sent."); return; } // bot

    if (!C.endpoint) {
      var body = "Name: " + data.name + "\nEmail: " + data.email + "\nService: " + data.service + "\n\n" + data.message;
      location.href = "mailto:" + (C.email || "") + "?subject=" + encodeURIComponent("Portfolio enquiry: " + data.service) + "&body=" + encodeURIComponent(body);
      status(f, "ok", "Your email app is opening with your message — just press send.");
      return;
    }

    var key = [data.name, data.email, data.service, data.message].join("\u0000");
    if (key === lastSent) { status(f, "ok", "This message has already been sent. Thank you!"); return; }

    sending = true;
    var btn = f.querySelector('button[type="submit"]');
    if (btn) { btn.setAttribute("aria-busy", "true"); btn.disabled = true; }
    f.classList.add("is-sending");
    status(f, "", "Sending…");
    var FIELD_NAMES = { name: "Name", email: "Email", service: "Service", message: "Message" };
    fetch(C.endpoint, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name: data.name, email: data.email, service: data.service, message: data.message, website: data.website })
    })
      .then(function (r) {
        return r.json().catch(function () { return {}; }).then(function (res) { res.httpOk = r.ok; return res; });
      })
      .then(function (res) {
        if (res.error === "invalid" && res.fields) {
          var first = Object.keys(res.fields)[0];
          status(f, "error", res.fields[first]);
          invalid(f, FIELD_NAMES[first] || "Name");
          return;
        }
        if (!res.httpOk || !res.ok) throw new Error(res.error || "not saved");
        lastSent = key;
        clear(f);
        if (box) { box.removeAttribute("data-value"); var v = box.querySelector(".pf-select__value"); if (v) v.textContent = "Select a service…"; box.classList.add("is-empty"); }
        status(f, "ok", "Thank you! Your message has been sent. I'll reply within 24 hours.");
      })
      .catch(function () {
        status(f, "error", "Sorry, the message could not be sent. Please try again, or email me at " + (C.email || "my email") + ".");
      })
      .then(function () {
        sending = false;
        f.classList.remove("is-sending");
        if (btn) { btn.removeAttribute("aria-busy"); btn.disabled = false; }
      });
  }
  // Capture phase, so Framer's own submit handler never runs.
  window.addEventListener("submit", submit, true);

  function ensure() {
    var f = form();
    if (!f) return;
    f.setAttribute("novalidate", "");
    if (!f.querySelector('[name="pf_website"]')) {
      var hp = document.createElement("input");
      hp.type = "text"; hp.name = "pf_website"; hp.tabIndex = -1; hp.autocomplete = "off";
      hp.className = "pf-form-hp"; hp.setAttribute("aria-hidden", "true");
      f.appendChild(hp);
    }
    var sel = f.querySelector('select[name="Service"]');
    if (sel) buildSelect(sel);
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", ensure);
  else ensure();
  setInterval(ensure, 500);
})();
