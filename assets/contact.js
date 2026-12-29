/* "Start a project" form, in two places: the #contact section on the homepage
   and a pop-up that any [data-open-project] button opens (index and piece
   pages). Both are built from formHTML() below, so there is one form to edit.

   GitHub Pages serves static files only, so messages go through Web3Forms
   (web3forms.com), which emails each one to the inbox tied to ACCESS_KEY.
   The key is public by design (it can only send to that inbox), so it is safe
   in page source. Switched from FormSubmit on 2026-12-29: its replies took up
   to 86 s and its activation page would not load. */
(function () {
  "use strict";

  var INBOX = "isaacphillips44@gmail.com"; /* shown only in the mailto fallback */
  var ENDPOINT = "https://api.web3forms.com/submit";
  var ACCESS_KEY = "edce661e-f02d-4263-b127-fa606ab8ab2a";
  var TIMEOUT_MS = 30000;
  var SLOW_MS = 6000;
  var THANKS = "Thanks. Your message is on its way, and we will get back to you soon.";
  var STYLE_OPTIONS = ["Simple", "Vibe-coded", "Modern", "Motion", "Playful", "Luxe", "Not sure yet"];

  /* p is an id prefix, so two copies of the form can share a page. */
  function formHTML(p) {
    var id = p === "cf" ? "contact-form" : p + "-form";
    return '<form class="contact-form" id="' + id + '" novalidate>' +
      '<div class="field"><label for="' + p + '-name">Your name</label>' +
      '<input id="' + p + '-name" name="name" type="text" autocomplete="name" required maxlength="100"></div>' +
      '<div class="field"><label for="' + p + '-business">Business name <span class="opt-label">(optional)</span></label>' +
      '<input id="' + p + '-business" name="business" type="text" autocomplete="organization" maxlength="120"></div>' +
      '<div class="field"><label for="' + p + '-email">Email</label>' +
      '<input id="' + p + '-email" name="email" type="email" autocomplete="email" required maxlength="160"></div>' +
      '<div class="field"><label for="' + p + '-phone">Phone <span class="opt-label">(optional)</span></label>' +
      '<input id="' + p + '-phone" name="phone" type="tel" autocomplete="tel" maxlength="40"></div>' +
      '<div class="field"><label for="' + p + '-style">Style you liked</label>' +
      '<select id="' + p + '-style" name="style_liked">' +
      STYLE_OPTIONS.map(function (o) { return '<option value="' + o + '">' + o + "</option>"; }).join("") +
      "</select></div>" +
      '<div class="field"><label for="' + p + '-reference">A website you like <span class="opt-label">(optional)</span></label>' +
      '<input id="' + p + '-reference" name="reference" type="text" inputmode="url" autocomplete="off" maxlength="300" placeholder="Paste a link to use as a reference"></div>' +
      '<div class="field field-wide"><label for="' + p + '-message">What does your business need?</label>' +
      '<textarea id="' + p + '-message" name="message" rows="5" required maxlength="4000" placeholder="For example: a menu and hours page, online booking, or a quote form."></textarea></div>' +
      '<input type="text" name="_honey" class="hp" tabindex="-1" autocomplete="off" aria-hidden="true">' +
      '<div class="field-wide form-actions"><button type="submit" class="btn btn-primary">Get my free preview</button>' +
      '<p class="form-status" role="status" aria-live="polite"></p>' +
      '<p class="form-plan" hidden>Your site plan from this visit goes along with your message. <a href="mysite.html">See it</a></p></div>' +
      "</form>";
  }

  /* ---------- one form's behavior ---------- */
  function wire(form) {
    var status = form.querySelector(".form-status");
    var button = form.querySelector('button[type="submit"]');
    var styleSelect = form.querySelector('[name="style_liked"]');

    /* Preselect the style the visitor is looking at. */
    function syncStyle() {
      if (!styleSelect || styleSelect.dataset.touched) return;
      var key = document.documentElement.getAttribute("data-style");
      var label = window.STYLES && window.STYLES[key] ? window.STYLES[key].label : null;
      if (label) styleSelect.value = label;
    }
    if (styleSelect) styleSelect.addEventListener("change", function () { styleSelect.dataset.touched = "1"; });
    new MutationObserver(syncStyle).observe(document.documentElement, { attributes: true, attributeFilter: ["data-style"] });
    syncStyle();

    /* A plan built on the customize pages (builder.js) is sent with any form. */
    var planNote = form.querySelector(".form-plan");
    function plan() { return window.getPicksSummary ? window.getPicksSummary() : null; }
    function syncPlan() { if (planNote) planNote.hidden = !plan(); }
    form.addEventListener("focusin", syncPlan);
    syncPlan();

    function v(n) { var el = form.elements.namedItem(n); return el ? String(el.value).trim() : ""; }

    function say(msg, kind) {
      status.textContent = msg;
      status.className = "form-status" + (kind ? " is-" + kind : "");
    }

    /* On a send failure, give a direct way to reach Isaac. */
    function fail(msg) {
      say(msg + " You can also email ", "error");
      var a = document.createElement("a");
      a.href = "mailto:" + INBOX + "?subject=" + encodeURIComponent("Website inquiry");
      a.textContent = INBOX;
      status.appendChild(a);
      status.appendChild(document.createTextNode("."));
    }

    function check() {
      var bad = null;
      form.querySelectorAll("[required]").forEach(function (el) {
        var ok = el.value.trim() !== "" && (el.type !== "email" || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(el.value.trim()));
        el.setAttribute("aria-invalid", ok ? "false" : "true");
        if (!ok && !bad) bad = el;
      });
      return bad;
    }

    form.addEventListener("submit", function (e) {
      e.preventDefault();
      if (v("_honey")) { form.reset(); say(THANKS, "ok"); return; }
      var bad = check();
      if (bad) {
        say(bad.type === "email" ? "Please enter a valid email address." : "Please fill in your name, email and message.", "error");
        bad.focus();
        return;
      }

      var name = v("name");
      var business = v("business");
      var data = {
        access_key: ACCESS_KEY,
        subject: "New website inquiry from " + name + (business ? " (" + business + ")" : ""),
        from_name: "isaacphillips.net",
        replyto: v("email"),
        name: name,
        business: business || "Not given",
        email: v("email"),
        phone: v("phone") || "Not given",
        style_liked: styleSelect ? styleSelect.value : "",
        reference_site: v("reference") || "Not given",
        message: v("message"),
        page: location.href /* keeps ?p= and style, so Isaac sees what they were looking at */
      };
      var sitePlan = plan();
      if (sitePlan && data.message.indexOf("My site plan") === -1) data.site_plan = sitePlan;

      button.disabled = true;
      say("Sending...", "");

      /* A slow reply can still be delivered. So: reassure after a few seconds,
         and on timeout say delivery is unconfirmed rather than failed. */
      var timedOut = false;
      var ctrl = "AbortController" in window ? new AbortController() : null;
      var slow = setTimeout(function () { say("Still sending. This can take up to a minute, please keep this page open.", ""); }, SLOW_MS);
      var timer = setTimeout(function () { timedOut = true; if (ctrl) ctrl.abort(); }, TIMEOUT_MS);

      /* FormData with only an Accept header is a "simple" CORS request: no
         preflight, so nothing extra for the API's bot shield to refuse. */
      var body = new FormData();
      Object.keys(data).forEach(function (k) { body.append(k, data[k]); });

      fetch(ENDPOINT, {
        method: "POST",
        signal: ctrl ? ctrl.signal : undefined,
        headers: { Accept: "application/json" },
        body: body
      })
        .then(function (r) { return r.json().catch(function () { return { success: false }; }); })
        .then(function (res) {
          if (res && String(res.success) === "true") {
            form.reset();
            if (styleSelect) delete styleSelect.dataset.touched;
            syncStyle();
            say(THANKS, "ok");
          } else {
            fail("Something went wrong sending your message. Please try again in a minute.");
          }
        })
        .catch(function () {
          if (timedOut) fail("We could not confirm your message was delivered, though it may still arrive.");
          else fail("Could not reach the server. Check your connection and try again.");
        })
        .then(function () { clearTimeout(timer); clearTimeout(slow); button.disabled = false; });
    });
  }

  /* ---------- the homepage section ---------- */
  var mount = document.querySelector("[data-contact-form]");
  if (mount) {
    mount.outerHTML = formHTML("cf");
    wire(document.getElementById("contact-form"));
  }

  /* ---------- the pop-up ---------- */
  var dialog = document.createElement("dialog");
  dialog.className = "project-modal";
  dialog.setAttribute("aria-labelledby", "pm-title");
  dialog.innerHTML =
    '<div class="contact modal-panel">' +
    '<button type="button" class="modal-close" aria-label="Close">&times;</button>' +
    '<h2 id="pm-title">Start a project</h2>' +
    "<p>Tell us about your business and which style caught your eye. We will build a free preview of your homepage before you pay anything.</p>" +
    formHTML("pm") +
    "</div>";
  document.body.appendChild(dialog);
  var modalForm = dialog.querySelector("form");
  wire(modalForm);

  var opener = null;
  function closeModal() { if (dialog.open) dialog.close(); }
  dialog.addEventListener("close", function () {
    document.documentElement.classList.remove("modal-open");
    if (opener && opener.focus) opener.focus();
  });
  dialog.querySelector(".modal-close").addEventListener("click", closeModal);
  /* A click on the dimmed area outside the panel closes it. */
  dialog.addEventListener("click", function (e) { if (e.target === dialog) closeModal(); });

  /* note: optional text for the message box. It never overwrites what the
     visitor typed: it fills an empty box, or (with replace, used by "Send
     these picks") swaps out a note we wrote earlier, or adds below their text. */
  var autoNote = "";
  window.openProjectModal = function (from, note, replace) {
    opener = from || document.activeElement;
    var msg = modalForm.elements.namedItem("message");
    if (note && msg) {
      var cur = msg.value.trim();
      if (!cur || (replace && cur === autoNote.trim())) { msg.value = note; autoNote = note; }
      else if (replace && autoNote && cur.indexOf(autoNote) !== -1) { msg.value = cur.replace(autoNote, note); autoNote = note; } /* swap the old picks */
      else if (replace && cur.indexOf(note) === -1) { msg.value = cur + "\n\n" + note; autoNote = note; } /* keep their words, add the picks */
    }
    /* The business name typed into a preview fills the form too. */
    var biz = modalForm.elements.namedItem("business");
    var typed = window.getBusinessName ? window.getBusinessName() : "";
    if (biz && typed && !biz.value.trim()) biz.value = typed;
    if (typeof dialog.showModal === "function") dialog.showModal();
    else dialog.setAttribute("open", "");
    document.documentElement.classList.add("modal-open");
    var first = modalForm.elements.namedItem("name");
    if (first) first.focus();
  };

  document.addEventListener("click", function (e) {
    var t = e.target.closest ? e.target.closest("[data-open-project]") : null;
    if (!t) return;
    e.preventDefault();
    /* Once the visitor has a site plan (builder.js), every opener sends it,
       so the note always matches what they chose. Otherwise, the button's note. */
    var plan = window.getPicksSummary ? window.getPicksSummary() : null;
    if (plan) window.openProjectModal(t, plan, true);
    else window.openProjectModal(t, t.getAttribute("data-open-project") || "");
  });
})();
