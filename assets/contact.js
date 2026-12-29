/* Contact form. GitHub Pages serves static files only, so messages go through
   Web3Forms (web3forms.com), which emails each one to the inbox tied to
   ACCESS_KEY. The key is public by design (it can only send to that inbox),
   so it is safe in page source. Switched from FormSubmit on 2026-12-29: its
   replies took up to 86 s and its activation page would not load. */
(function () {
  "use strict";

  var INBOX = "isaacphillips44@gmail.com"; /* shown only in the mailto fallback */
  var ENDPOINT = "https://api.web3forms.com/submit";
  var ACCESS_KEY = "edce661e-f02d-4263-b127-fa606ab8ab2a";
  var TIMEOUT_MS = 30000;
  var SLOW_MS = 6000;
  var THANKS = "Thanks. Your message is on its way, and we will get back to you soon.";

  var form = document.getElementById("contact-form");
  if (!form) return;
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
      message: v("message"),
      page: location.href.split("?")[0]
    };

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
})();
