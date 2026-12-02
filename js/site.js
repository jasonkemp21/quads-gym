/* Quads Gym website concept. No build step, no framework.
   Edit hours in HOURS below. The status line, the visit table and the open-now dot all read from it. */
(function () {
  "use strict";

  /* ---------- config: edit here ---------- */
  var TIME_ZONE = "America/Chicago";
  // Minutes after midnight. Sunday is 0.
  var HOURS = [
    { day: "Sunday", open: 9 * 60, close: 20 * 60 },
    { day: "Monday", open: 5 * 60 + 30, close: 22 * 60 },
    { day: "Tuesday", open: 5 * 60 + 30, close: 22 * 60 },
    { day: "Wednesday", open: 5 * 60 + 30, close: 22 * 60 },
    { day: "Thursday", open: 5 * 60 + 30, close: 22 * 60 },
    { day: "Friday", open: 5 * 60 + 30, close: 22 * 60 },
    { day: "Saturday", open: 6 * 60, close: 20 * 60 }
  ];
  var ROUTES = ["home", "rates", "equipment", "trainers", "story", "visit", "admin"];
  var STORE_KEY = "quads-concept-inbox-v1";

  var doc = document;
  doc.documentElement.classList.add("js");
  function $(sel, root) { return (root || doc).querySelector(sel); }
  function $all(sel, root) { return Array.prototype.slice.call((root || doc).querySelectorAll(sel)); }
  function el(tag, cls, text) { var n = doc.createElement(tag); if (cls) n.className = cls; if (text != null) n.textContent = text; return n; }

  /* ---------- time and hours ---------- */
  function fmt(mins) {
    var h = Math.floor(mins / 60), m = mins % 60, ap = h >= 12 ? "pm" : "am";
    var h12 = h % 12 === 0 ? 12 : h % 12;
    return h12 + ":" + (m < 10 ? "0" : "") + m + " " + ap;
  }
  function chicagoNow() {
    try {
      var parts = new Intl.DateTimeFormat("en-US", { timeZone: TIME_ZONE, weekday: "long", hour: "numeric", minute: "numeric", hourCycle: "h23" }).formatToParts(new Date());
      var out = {};
      parts.forEach(function (p) { out[p.type] = p.value; });
      var idx = -1;
      HOURS.forEach(function (d, i) { if (d.day === out.weekday) idx = i; });
      var mins = (parseInt(out.hour, 10) % 24) * 60 + parseInt(out.minute, 10);
      if (idx < 0 || isNaN(mins)) return null;
      return { dayIndex: idx, minutes: mins };
    } catch (e) { return null; }
  }
  function statusFor(now) {
    var today = HOURS[now.dayIndex];
    if (now.minutes >= today.open && now.minutes < today.close) {
      return { state: "open", text: "Open now until " + fmt(today.close) };
    }
    if (now.minutes < today.open) {
      return { state: "closed", text: "Closed now. Opens today at " + fmt(today.open) };
    }
    var next = HOURS[(now.dayIndex + 1) % 7];
    return { state: "closed", text: "Closed now. Opens " + next.day + " at " + fmt(next.open) };
  }
  function renderHours() {
    var now = chicagoNow();
    var statusEl = $("[data-status]"), textEl = $("[data-status-text]");
    if (now && statusEl && textEl) {
      var s = statusFor(now);
      statusEl.setAttribute("data-state", s.state);
      textEl.textContent = s.text;
    }
    var table = $("[data-hours]");
    if (table) {
      var body = el("tbody");
      [1, 2, 3, 4, 5, 6, 0].forEach(function (i) {
        var d = HOURS[i], tr = el("tr");
        if (now && now.dayIndex === i) tr.className = "today";
        var th = el("th", null, d.day + (now && now.dayIndex === i ? " (today)" : ""));
        th.setAttribute("scope", "row");
        var td = el("td", "num", fmt(d.open) + " to " + fmt(d.close));
        tr.appendChild(th); tr.appendChild(td); body.appendChild(tr);
      });
      table.replaceChildren(body);
    }
  }

  /* ---------- storage (demo inbox) ---------- */
  var memory = [];
  function load() {
    try {
      var raw = window.localStorage.getItem(STORE_KEY);
      var list = raw ? JSON.parse(raw) : [];
      return Array.isArray(list) ? list : [];
    } catch (e) { return memory.slice(); }
  }
  function save(list) {
    memory = list.slice();
    try { window.localStorage.setItem(STORE_KEY, JSON.stringify(list)); } catch (e) { /* stays in memory for this visit */ }
  }
  function addItem(item) {
    var list = load();
    item.id = "r" + Date.now().toString(36) + Math.floor(Math.random() * 1e4).toString(36);
    item.at = new Date().toISOString();
    item.done = false;
    list.unshift(item);
    save(list);
    renderInbox();
  }

  /* ---------- router ---------- */
  function routeFromHash() {
    var h = (window.location.hash || "").replace(/^#\/?/, "").toLowerCase();
    return ROUTES.indexOf(h) >= 0 ? h : (h === "" ? "home" : null);
  }
  var firstRoute = true;
  function showRoute() {
    var route = routeFromHash();
    if (route === null) { if (firstRoute) route = "home"; else return; }
    $all(".view").forEach(function (v) { v.hidden = v.getAttribute("data-view") !== route; });
    $all("[data-nav]").forEach(function (a) {
      if (a.getAttribute("data-nav") === route) a.setAttribute("aria-current", "page"); else a.removeAttribute("aria-current");
    });
    var view = $('.view[data-view="' + route + '"]');
    if (view && view.getAttribute("data-title")) doc.title = view.getAttribute("data-title");
    closeNav();
    if (!firstRoute) {
      window.scrollTo(0, 0);
      var main = $("#main");
      if (main) main.focus({ preventScroll: true });
    }
    if (route === "admin") renderInbox();
    firstRoute = false;
  }

  /* ---------- nav ---------- */
  var menuBtn = $(".menu-btn"), nav = $("#nav");
  function closeNav() { if (nav) nav.classList.remove("open"); if (menuBtn) menuBtn.setAttribute("aria-expanded", "false"); }
  if (menuBtn && nav) {
    menuBtn.addEventListener("click", function () {
      var open = nav.classList.toggle("open");
      menuBtn.setAttribute("aria-expanded", open ? "true" : "false");
    });
  }
  var skip = $(".skip");
  if (skip) skip.addEventListener("click", function (e) { e.preventDefault(); var m = $("#main"); if (m) { m.focus(); m.scrollIntoView(); } });

  /* ---------- plan picking ---------- */
  function updatePicked() {
    var checked = $('input[name="plan"]:checked');
    var out = $("[data-picked]");
    if (checked && out) out.textContent = checked.getAttribute("data-label") + ", " + checked.getAttribute("data-price");
  }
  $all('input[name="plan"]').forEach(function (r) { r.addEventListener("change", updatePicked); });
  $all("[data-plan]").forEach(function (a) {
    a.addEventListener("click", function () {
      var input = $("#plan-" + a.getAttribute("data-plan"));
      if (input) { input.checked = true; updatePicked(); }
      resetForm("pass");
    });
  });

  /* ---------- forms ---------- */
  function digits(v) { return (v || "").replace(/\D/g, ""); }
  function setError(input, on) {
    var err = $("#" + input.id + "-err");
    if (on) { input.setAttribute("aria-invalid", "true"); if (err) { err.hidden = false; input.setAttribute("aria-describedby", err.id); } }
    else { input.removeAttribute("aria-invalid"); if (err) { err.hidden = true; input.removeAttribute("aria-describedby"); } }
    return on;
  }
  function validate(checks) {
    var firstBad = null;
    checks.forEach(function (c) { if (setError(c.input, !c.ok) && !firstBad) firstBad = c.input; });
    if (firstBad) firstBad.focus();
    return !firstBad;
  }
  function showSent(kind, summary) {
    var form = $("#" + kind + "-form"), sent = $("#" + kind + "-sent");
    if (!form || !sent) return;
    $("[data-sent-summary]", sent).textContent = summary;
    form.hidden = true; sent.hidden = false; sent.focus();
  }
  function resetForm(kind) {
    var form = $("#" + kind + "-form"), sent = $("#" + kind + "-sent");
    if (!form || !sent || sent.hidden) return;
    var plan = $('input[name="plan"]:checked', form);
    var planId = plan ? plan.id : null;
    form.reset();
    if (planId) { $("#" + planId).checked = true; updatePicked(); }
    sent.hidden = true; form.hidden = false;
  }
  $all("[data-reset]").forEach(function (b) {
    b.addEventListener("click", function () {
      var kind = b.getAttribute("data-reset");
      resetForm(kind);
      var first = $("#" + kind + "-form input:not([type=radio]), #" + kind + "-form select");
      if (first) first.focus();
    });
  });

  var passForm = $("#pass-form");
  if (passForm) passForm.addEventListener("submit", function (e) {
    e.preventDefault();
    var name = $("#pass-name"), phone = $("#pass-phone");
    if (!validate([{ input: name, ok: name.value.trim().length > 1 }, { input: phone, ok: digits(phone.value).length >= 10 }])) return;
    var plan = $('input[name="plan"]:checked');
    var label = plan.getAttribute("data-label") + ", " + plan.getAttribute("data-price");
    var date = $("#pass-date").value, discount = $("#pass-discount").value, note = $("#pass-note").value.trim();
    addItem({ type: "Pass request", name: name.value.trim(), contact: phone.value.trim(), lines: [
      "Rate: " + label,
      date ? "First visit: " + date : "",
      discount ? "Discount group: " + discount : "",
      note ? "Note: " + note : ""
    ].filter(Boolean) });
    showSent("pass", name.value.trim() + ", " + label + (date ? ", first visit " + date : "") + ".");
  });

  var trainerForm = $("#trainer-form");
  if (trainerForm) trainerForm.addEventListener("submit", function (e) {
    e.preventDefault();
    var name = $("#tr-name"), phone = $("#tr-phone");
    if (!validate([{ input: name, ok: name.value.trim().length > 1 }, { input: phone, ok: digits(phone.value).length >= 10 }])) return;
    var trainer = $("#tr-trainer").value || "No preference", note = $("#tr-goal").value.trim();
    addItem({ type: "Training request", name: name.value.trim(), contact: phone.value.trim(), lines: ["Trainer: " + trainer, note ? "Goal: " + note : ""].filter(Boolean) });
    showSent("trainer", name.value.trim() + ", trainer: " + trainer + ".");
  });
  $all("[data-ask]").forEach(function (b) {
    b.addEventListener("click", function () {
      resetForm("trainer");
      var sel = $("#tr-trainer"), want = b.getAttribute("data-ask");
      $all("option", sel).forEach(function (o) { if (o.textContent === want) sel.value = o.value; });
      $("#tr-name").focus();
      $("#trainer-form").scrollIntoView({ block: "start" });
    });
  });

  var questionForm = $("#question-form");
  if (questionForm) questionForm.addEventListener("submit", function (e) {
    e.preventDefault();
    var name = $("#q-name"), contact = $("#q-contact"), note = $("#q-note");
    var c = contact.value.trim();
    var contactOk = digits(c).length >= 10 || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(c);
    if (!validate([{ input: name, ok: name.value.trim().length > 1 }, { input: contact, ok: contactOk }, { input: note, ok: note.value.trim().length > 2 }])) return;
    addItem({ type: "Question", name: name.value.trim(), contact: c, lines: [note.value.trim()] });
    showSent("question", "Question from " + name.value.trim() + ".");
  });

  /* ---------- staff inbox ---------- */
  function when(iso) {
    try { return new Date(iso).toLocaleString("en-US", { month: "short", day: "numeric", hour: "numeric", minute: "2-digit" }); } catch (e) { return ""; }
  }
  function renderInbox() {
    var listEl = $("[data-inbox]"); if (!listEl) return;
    var list = load();
    var open = list.filter(function (i) { return !i.done; }).length;
    $("[data-inbox-count]").textContent = list.length ? open + " open, " + (list.length - open) + " done" : "No requests yet.";
    $("[data-inbox-empty]").hidden = list.length > 0;
    listEl.replaceChildren();
    list.forEach(function (item) {
      var li = el("li", "ticket" + (item.done ? " done" : ""));
      var head = el("div", "ticket-head");
      head.appendChild(el("span", "ticket-type", item.type + (item.sample ? " (sample)" : "") + (item.done ? ", done" : "")));
      head.appendChild(el("span", "ticket-time", when(item.at)));
      var body = el("div", "ticket-body");
      body.appendChild(el("strong", null, item.name));
      body.appendChild(el("p", "num", item.contact));
      (item.lines || []).forEach(function (l) { body.appendChild(el("p", null, l)); });
      var actions = el("div", "ticket-actions");
      var doneBtn = el("button", "btn btn-line", item.done ? "Reopen" : "Mark done"); doneBtn.type = "button";
      doneBtn.addEventListener("click", function () {
        var all = load(); all.forEach(function (x) { if (x.id === item.id) x.done = !x.done; }); save(all); renderInbox();
      });
      var delBtn = el("button", "btn btn-line", "Delete"); delBtn.type = "button";
      delBtn.addEventListener("click", function () {
        save(load().filter(function (x) { return x.id !== item.id; })); renderInbox();
      });
      actions.appendChild(doneBtn); actions.appendChild(delBtn);
      li.appendChild(head); li.appendChild(body); li.appendChild(actions);
      listEl.appendChild(li);
    });
  }
  var sampleBtn = $("[data-inbox-sample]");
  if (sampleBtn) sampleBtn.addEventListener("click", function () {
    var list = load(), now = Date.now();
    [
      { type: "Pass request", name: "Sample visitor", contact: "555 010 0142", lines: ["Rate: Weekly, $75.00", "Note: In town for a conference, staying downtown."] },
      { type: "Training request", name: "Sample member", contact: "555 010 0177", lines: ["Trainer: No preference", "Goal: First powerlifting meet in the spring."] },
      { type: "Question", name: "Sample caller", contact: "sample@example.com", lines: ["Do you sell chalk at the desk?"] }
    ].forEach(function (s, i) {
      s.id = "s" + (now + i).toString(36); s.at = new Date(now - i * 3600000).toISOString(); s.done = false; s.sample = true;
      list.unshift(s);
    });
    save(list); renderInbox();
  });
  var confirmEl = $("[data-inbox-confirm]");
  var clearBtn = $("[data-inbox-clear]");
  if (clearBtn && confirmEl) {
    clearBtn.addEventListener("click", function () { confirmEl.hidden = false; $("[data-inbox-clear-yes]").focus(); });
    $("[data-inbox-clear-no]").addEventListener("click", function () { confirmEl.hidden = true; clearBtn.focus(); });
    $("[data-inbox-clear-yes]").addEventListener("click", function () { save([]); confirmEl.hidden = true; renderInbox(); clearBtn.focus(); });
  }

  /* ---------- about dialog and tabs ---------- */
  var about = $("#about"), lastOpener = null;
  function openAbout(opener) {
    if (!about) return;
    lastOpener = opener || null;
    if (typeof about.showModal === "function") { if (!about.open) about.showModal(); } else { about.setAttribute("open", ""); }
    var sel = $('[role="tab"][aria-selected="true"]', about); if (sel) sel.focus();
  }
  function closeAbout() {
    if (!about) return;
    if (typeof about.close === "function") about.close(); else about.removeAttribute("open");
  }
  if (about) {
    $all("[data-open-about]").forEach(function (b) { b.addEventListener("click", function () { openAbout(b); }); });
    $all("[data-close-about]").forEach(function (b) { b.addEventListener("click", closeAbout); });
    about.addEventListener("close", function () { if (lastOpener) lastOpener.focus(); });
    about.addEventListener("click", function (e) { if (e.target === about) closeAbout(); });
    var tabs = $all('[role="tab"]', about);
    var selectTab = function (tab, focus) {
      tabs.forEach(function (t) {
        var on = t === tab;
        t.setAttribute("aria-selected", on ? "true" : "false");
        t.tabIndex = on ? 0 : -1;
        var panel = $("#" + t.getAttribute("aria-controls")); if (panel) panel.hidden = !on;
      });
      if (focus) tab.focus();
    };
    tabs.forEach(function (t, i) {
      t.addEventListener("click", function () { selectTab(t, false); });
      t.addEventListener("keydown", function (e) {
        var j = null;
        if (e.key === "ArrowRight") j = (i + 1) % tabs.length;
        else if (e.key === "ArrowLeft") j = (i - 1 + tabs.length) % tabs.length;
        else if (e.key === "Home") j = 0;
        else if (e.key === "End") j = tabs.length - 1;
        if (j !== null) { e.preventDefault(); selectTab(tabs[j], true); }
      });
    });
  }

  /* ---------- start ---------- */
  renderHours();
  updatePicked();
  renderInbox();
  showRoute();
  window.addEventListener("hashchange", showRoute);
  window.setInterval(renderHours, 60000);
})();
