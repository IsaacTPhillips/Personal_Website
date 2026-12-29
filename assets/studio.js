(function () {
  "use strict";

  var STYLES = window.STYLES;
  var ORDER = window.STYLE_ORDER;
  var PIECES = window.PIECES;
  var root = document.documentElement;
  var params = new URLSearchParams(location.search);
  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

  function validStyle(s) { return ORDER.indexOf(s) !== -1 ? s : null; }

  function storedStyle() {
    try { return localStorage.getItem("ip-style"); } catch (e) { return null; }
  }

  var current = validStyle(params.get("style")) || validStyle(storedStyle()) || "simple";

  function pad(n) { return (n < 10 ? "0" : "") + n; }

  function pieceHref(id, style, hash) {
    return "piece.html?p=" + encodeURIComponent(id) + "&style=" + style + (hash || "");
  }

  function withStyle(href, style) {
    var parts = href.split("#");
    var base = parts[0].split("?")[0];
    var q = new URLSearchParams(parts[0].split("?")[1] || "");
    q.set("style", style);
    return base + "?" + q.toString() + (parts[1] ? "#" + parts[1] : "");
  }

  var TOTAL = pad(PIECES.length);

  /* Wrap each letter so Motion can animate them; screen readers get the plain title. */
  function splitLetters(text) {
    var i = 0;
    var words = text.split(" ").map(function (w) {
      return '<span class="word">' + w.split("").map(function (ch) {
        return '<span class="ch" style="--i:' + (i++) + '">' + ch + "</span>";
      }).join("") + "</span>";
    }).join(" ");
    return '<span class="sr-only">' + text + '</span><span class="letters" aria-hidden="true">' + words + "</span>";
  }

  /* ---------- index page: hero tiles, marquee, piece sections ---------- */
  function renderIndex() {
    var list = document.getElementById("piece-list");
    if (!list) return;

    var bento = document.querySelector(".hero-bento");
    if (bento) {
      bento.innerHTML = [0, 3, 4, 5].map(function (i, n) {
        return '<div class="tile t' + (n + 1) + '"><span>' + pad(i + 1) + "</span>" + PIECES[i].title + "</div>";
      }).join("");
    }
    var track = document.querySelector(".marquee-track");
    if (track) {
      var once = PIECES.map(function (p) { return "<span>" + p.title + "</span>"; }).join("");
      track.innerHTML = once + once;
    }

    var html = "";
    PIECES.forEach(function (p, i) {
      var changes = p.changes.slice(0, 3).map(function (c) { return "<li>" + c + "</li>"; }).join("");
      html +=
        '<section class="piece reveal" id="piece-' + p.id + '" data-piece="' + p.id + '">' +
        '<div class="piece-num" aria-hidden="true">' + pad(i + 1) + "</div>" +
        '<div class="piece-text">' +
        '<p class="kicker">Piece ' + pad(i + 1) + " of " + TOTAL + "</p>" +
        "<h2>" + (p.id === "hero" ? splitLetters(p.title) : p.title) + "</h2>" +
        '<p class="motion-tag">Motion: ' + p.motion + "</p>" +
        "<p>" + p.short + "</p>" +
        '<ul class="piece-changes">' + changes + "</ul>" +
        '<div class="piece-actions">' +
        '<a class="btn btn-ghost" data-read href="' + pieceHref(p.id, current) + '">Read more</a>' +
        '<a class="btn btn-primary" data-customize href="' + pieceHref(p.id, current, "#customize") + '"><span>Customize in <span data-style-label></span></span></a>' +
        "</div></div>" +
        '<div class="piece-demo">' + p.demo + "</div>" +
        "</section>";
    });
    list.innerHTML = html;
  }

  /* ---------- piece page ---------- */
  var piece = null;
  function renderPiece() {
    if (!document.body.classList.contains("piece-page")) return;
    var id = params.get("p");
    var idx = 0;
    PIECES.forEach(function (p, i) { if (p.id === id) idx = i; });
    piece = PIECES[idx];
    document.title = piece.title + " | Isaac Phillips";
    var canon = document.querySelector('link[rel="canonical"]');
    if (canon) canon.setAttribute("href", "https://isaacphillips.net/piece.html?p=" + piece.id);
    var desc = document.querySelector('meta[name="description"]');
    if (desc) desc.setAttribute("content", piece.short);
    document.querySelector("[data-piece-num]").textContent = "Piece " + pad(idx + 1) + " of " + TOTAL;
    document.querySelector("[data-piece-title]").textContent = piece.title;
    document.querySelector("[data-piece-long]").innerHTML = piece.long.map(function (t) { return "<p>" + t + "</p>"; }).join("");
    document.querySelector("[data-piece-changes]").innerHTML = piece.changes.map(function (c) { return "<li>" + c + "</li>"; }).join("") +
      '<li class="and-more">And more. If you can picture it, ask.</li>';
    document.querySelector("[data-stage]").innerHTML = piece.demo;
    buildPieceOptions();
    buildMotionOptions();

    var prev = PIECES[(idx + PIECES.length - 1) % PIECES.length];
    var next = PIECES[(idx + 1) % PIECES.length];
    var a = document.querySelector("[data-prev]");
    var b = document.querySelector("[data-next]");
    a.setAttribute("href", pieceHref(prev.id, current));
    a.innerHTML = "&larr; " + prev.title;
    b.setAttribute("href", pieceHref(next.id, current));
    b.innerHTML = next.title + " &rarr;";

    document.querySelectorAll('input[name="corners"], input[name="spacing"]').forEach(function (inp) {
      inp.addEventListener("change", applyOptions);
    });
    document.querySelector("[data-reset]").addEventListener("click", function () {
      document.querySelector('input[name="corners"][value=""]').checked = true;
      document.querySelector('input[name="spacing"][value="1"]').checked = true;
      buildAccentOptions();
      buildPieceOptions();
      buildMotionOptions();
      playMotion(); /* "None" is checked again: clears the motion */
      applyOptions();
    });
    document.querySelector("[data-replay]").addEventListener("click", playMotion);
    document.querySelector("[data-send-picks]").addEventListener("click", function (e) {
      if (window.openProjectModal) window.openProjectModal(e.currentTarget, picksSummary(), true);
    });
    window.getPicksSummary = picksSummary; /* contact.js: every opener on this page sends the picks */
  }

  function esc(s) { return String(s).replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;"); }

  /* One radio row per piece option (see the options note in pieces.js). */
  function buildPieceOptions() {
    var box = document.querySelector("[data-piece-options]");
    if (!box || !piece) return;
    box.innerHTML = (piece.options || []).map(function (o) {
      var def = 0;
      o.choices.forEach(function (c, i) { if (c[1] === "" && !o.target) def = i; });
      return '<fieldset class="opt"><legend>' + o.legend + '</legend><div class="opt-row">' +
        o.choices.map(function (c, i) {
          return '<label><input type="radio" name="o-' + o.name + '" value="' + esc(c[1]) + '"' + (i === def ? " checked" : "") + "> " + c[0] + "</label>";
        }).join("") + "</div></fieldset>";
    }).join("");
    box.querySelectorAll("input").forEach(function (inp) { inp.addEventListener("change", applyOptions); });
  }

  function buildMotionOptions() {
    var box = document.querySelector("[data-motion-options]");
    if (!box) return;
    box.innerHTML = '<label><input type="radio" name="motion" value="" checked> None</label>' +
      window.MOTIONS.map(function (m) {
        return '<label><input type="radio" name="motion" value="' + m[0] + '"> ' + m[1] + "</label>";
      }).join("");
    box.querySelectorAll("input").forEach(function (inp) { inp.addEventListener("change", playMotion); });
    var note = document.querySelector("[data-motion-note]");
    if (note) note.textContent = reduceMotion.matches
      ? "Your device is set to reduce motion, so the previews stay still. Pick one anyway and we will note it."
      : "Pick a motion to watch the preview play it. Replay runs it again.";
  }

  var MOTION_PARTS = ".spec-bar, .spec-hero-body > *, .spec-navbar:not(.small) > *, .spec-phone, .spec-aa, .spec-type .spec-h, .spec-type .spec-p, .spec-fonts, " +
    ".sw, .spec-card, .spec-booking > :not(.spec-callrow), .spec-callrow > *, .spec-review > *, .spec-summary > *, .spec-badges > *";

  /* Replays the chosen entrance motion on the preview's parts. */
  function playMotion() {
    var stage = document.querySelector("[data-stage]");
    var pick = document.querySelector('input[name="motion"]:checked');
    if (!stage) return;
    stage.classList.remove("is-playing");
    var m = pick ? pick.value : "";
    if (!m) { stage.removeAttribute("data-anim"); return; }
    stage.setAttribute("data-anim", m);
    if (reduceMotion.matches) return;
    /* Animate the small visible parts (headline, button, each swatch, each
       card), not the one or two outer blocks, so each motion reads clearly. */
    stage.querySelectorAll(".mo-part").forEach(function (el) { el.classList.remove("mo-part"); });
    var n = 0;
    stage.querySelectorAll(MOTION_PARTS).forEach(function (el) {
      if (el.offsetParent === null && getComputedStyle(el).position !== "fixed") return; /* hidden by an option */
      el.classList.add("mo-part");
      el.style.setProperty("--n", n++);
    });
    void stage.offsetWidth; /* restart the animation */
    stage.classList.add("is-playing");
  }

  function checkedLabel(name) {
    var inp = document.querySelector('input[name="' + name + '"]:checked');
    return inp ? inp.parentNode.textContent.trim() : "";
  }

  /* Plain-text list of everything picked, for the Start a project form. */
  function picksSummary() {
    var lines = ["My picks for " + piece.title + " (" + STYLES[current].label + " style):"];
    (piece.options || []).forEach(function (o) { lines.push("- " + o.legend + ": " + checkedLabel("o-" + o.name)); });
    lines.push("- Motion: " + checkedLabel("motion"));
    lines.push("- Accent color: " + checkedLabel("accent"));
    lines.push("- Corners: " + checkedLabel("corners"));
    lines.push("- Spacing: " + checkedLabel("spacing"));
    return lines.join("\n");
  }

  function buildAccentOptions() {
    var box = document.querySelector("[data-accent-options]");
    if (!box) return;
    var colors = STYLES[current].accents;
    box.innerHTML = '<label class="swatch-opt"><input type="radio" name="accent" value="" checked><span class="chip chip-default"></span> Style default</label>' +
      colors.map(function (c) {
        return '<label class="swatch-opt"><input type="radio" name="accent" value="' + c[1] + '"><span class="chip" style="background:' + c[1] + '"></span> ' + c[0] + "</label>";
      }).join("");
    box.querySelectorAll("input").forEach(function (inp) { inp.addEventListener("change", applyOptions); });
  }

  function applyOptions() {
    var stage = document.querySelector("[data-stage]");
    if (!stage) return;
    var accent = document.querySelector('input[name="accent"]:checked');
    var corners = document.querySelector('input[name="corners"]:checked');
    var spacing = document.querySelector('input[name="spacing"]:checked');
    if (accent && accent.value) stage.style.setProperty("--accent", accent.value);
    else stage.style.removeProperty("--accent");
    if (corners && corners.value) stage.style.setProperty("--radius", corners.value);
    else stage.style.removeProperty("--radius");
    stage.style.setProperty("--space", spacing ? spacing.value : "1");

    (piece && piece.options || []).forEach(function (o) {
      var inp = document.querySelector('input[name="o-' + o.name + '"]:checked');
      var val = inp ? inp.value : "";
      if (o.target) {
        stage.querySelectorAll(o.target).forEach(function (el) { el.textContent = val; });
        return;
      }
      if (val) stage.setAttribute("data-o-" + o.name, val);
      else stage.removeAttribute("data-o-" + o.name);
      if (o.kind === "font") {
        var f = val ? val.split("|") : null;
        if (f) {
          stage.style.setProperty("--font-d", '"' + f[0] + '", system-ui, sans-serif');
          stage.style.setProperty("--font-b", '"' + f[1] + '", system-ui, sans-serif');
        } else {
          stage.style.removeProperty("--font-d");
          stage.style.removeProperty("--font-b");
        }
        stage.querySelectorAll('[data-font="display"]').forEach(function (el) { el.textContent = f ? f[0] : STYLES[current].fonts.display; });
        stage.querySelectorAll('[data-font="body"]').forEach(function (el) { el.textContent = f ? f[1] : STYLES[current].fonts.body; });
      }
      if (o.kind === "palette") fillSwatches(stage, val && window.PALETTES[val] ? window.PALETTES[val] : STYLES[current].colors);
    });
  }

  /* ---------- shared: swatches, fonts, slots ---------- */
  function fillSwatches(scope, colors) {
    scope.querySelectorAll(".spec-swatches").forEach(function (box) {
      box.innerHTML = colors.map(function (c) {
        return '<span class="sw" style="background:' + c[1] + '"><b>' + c[0] + "</b><code>" + c[1] + "</code></span>";
      }).join("");
    });
  }

  function fillSpecimens() {
    var st = STYLES[current];
    fillSwatches(document, st.colors);
    document.querySelectorAll('[data-font="display"]').forEach(function (el) { el.textContent = st.fonts.display; });
    document.querySelectorAll('[data-font="body"]').forEach(function (el) { el.textContent = st.fonts.body; });
  }

  /* Booking demo: "Request time" needs a picked slot, then opens the
     Start a project pop-up (contact.js). "Book now" buttons open it directly
     through their data-open-project attribute. */
  document.addEventListener("click", function (e) {
    var cta = e.target.closest ? e.target.closest('[data-demo-cta="booking"]') : null;
    if (!cta) return;
    var spec = cta.closest(".spec");
    var msg = spec ? spec.querySelector(".spec-msg") : null;
    var on = spec ? spec.querySelector(".slot.on") : null;
    if (!on) { if (msg) msg.textContent = "Pick a time first."; return; }
    if (msg) msg.textContent = "Demo only. Tap a time, then request it.";
    if (window.openProjectModal) {
      if (window.getPicksSummary) window.openProjectModal(cta, window.getPicksSummary(), true);
      else window.openProjectModal(cta, "I would like online booking with open time slots, like the demo.");
    }
  });

  document.addEventListener("click", function (e) {
    var slot = e.target.closest ? e.target.closest(".slot") : null;
    if (!slot) return;
    slot.parentNode.querySelectorAll(".slot").forEach(function (s) {
      s.classList.toggle("on", s === slot);
      s.setAttribute("aria-pressed", s === slot ? "true" : "false");
    });
  });

  /* ---------- style switching ---------- */
  function applyStyle(style) {
    current = style;
    root.setAttribute("data-style", style);
    try { localStorage.setItem("ip-style", style); } catch (e) { /* private mode */ }

    document.querySelectorAll("[data-set-style]").forEach(function (btn) {
      btn.setAttribute("aria-pressed", btn.getAttribute("data-set-style") === style ? "true" : "false");
    });
    document.querySelectorAll("[data-style-label]").forEach(function (el) { el.textContent = STYLES[style].label; });
    document.querySelectorAll("[data-style-blurb]").forEach(function (el) { el.textContent = STYLES[style].blurb; });

    document.querySelectorAll("[data-read], [data-customize]").forEach(function (a) {
      a.setAttribute("href", withStyle(a.getAttribute("href"), style));
    });
    document.querySelectorAll("[data-keep-style]").forEach(function (a) {
      var href = a.getAttribute("href");
      if (href && href !== "#") a.setAttribute("href", withStyle(href, style));
    });

    var q = new URLSearchParams(location.search);
    q.set("style", style);
    history.replaceState(null, "", location.pathname + "?" + q.toString() + location.hash);

    fillSpecimens();
    if (piece) { buildAccentOptions(); applyOptions(); }
    heroVideo();
    onScroll();
  }

  /* Modern hero: ambient background video. Loaded only in Modern, never with reduced motion. */
  function heroVideo() {
    var v = document.querySelector(".hero-video");
    if (!v) return;
    if (current !== "modern" || reduceMotion.matches) { v.pause(); return; }
    if (!v.querySelector("source")) {
      var small = window.matchMedia("(max-width: 640px)").matches;
      v.innerHTML = '<source src="assets/media/ambient-720.webm" type="video/webm">' +
        '<source src="assets/media/ambient-' + (small ? "360" : "720") + '.mp4" type="video/mp4">';
      v.load();
    }
    var p = v.play();
    if (p && p.catch) p.catch(function () { /* autoplay blocked: the poster stays */ });
  }

  document.querySelectorAll("[data-set-style]").forEach(function (btn) {
    btn.addEventListener("click", function () { applyStyle(btn.getAttribute("data-set-style")); });
  });

  /* ---------- reveals and scroll motion ---------- */
  function setupReveals() {
    var items = document.querySelectorAll(".reveal");
    if (!("IntersectionObserver" in window)) {
      items.forEach(function (el) { el.classList.add("in"); });
      return;
    }
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add("in"); io.unobserve(en.target); }
      });
    }, { threshold: 0.15 });
    items.forEach(function (el) { io.observe(el); });
  }

  function clamp01(v) { return Math.max(0, Math.min(1, v)); }

  /* Color section: dark tints of the Motion palette, blended by scroll. */
  var COLOR_STOPS = ["#0E0E0E", "#33102A", "#1C2A06", "#0A2230", "#0E0E0E"];
  function hexRgb(h) { return [1, 3, 5].map(function (i) { return parseInt(h.substr(i, 2), 16); }); }
  function blendStops(stops, t) {
    var seg = t * (stops.length - 1);
    var i = Math.min(Math.floor(seg), stops.length - 2);
    var f = seg - i, a = hexRgb(stops[i]), b = hexRgb(stops[i + 1]);
    return "rgb(" + a.map(function (v, k) { return Math.round(v + (b[k] - v) * f); }).join(",") + ")";
  }

  /* Booking section: 3D tilt toward the cursor, button pulled like a magnet. */
  function setupTilt() {
    var demo = document.querySelector("#piece-booking .piece-demo");
    if (!demo) return;
    demo.addEventListener("pointermove", function (e) {
      if (current !== "motion" || reduceMotion.matches || e.pointerType === "touch") return;
      var r = demo.getBoundingClientRect();
      var x = (e.clientX - r.left) / r.width - 0.5;
      var y = (e.clientY - r.top) / r.height - 0.5;
      demo.style.setProperty("--ry", (x * 16).toFixed(2) + "deg");
      demo.style.setProperty("--rx", (y * -16).toFixed(2) + "deg");
      var btn = demo.querySelector(".spec-btn");
      if (btn) {
        var b = btn.getBoundingClientRect();
        var dx = e.clientX - (b.left + b.width / 2), dy = e.clientY - (b.top + b.height / 2);
        var near = Math.hypot(dx, dy) < 140;
        btn.style.setProperty("--mx", (near ? dx * 0.35 : 0).toFixed(1) + "px");
        btn.style.setProperty("--my", (near ? dy * 0.35 : 0).toFixed(1) + "px");
      }
    });
    demo.addEventListener("pointerleave", function () {
      ["--rx", "--ry"].forEach(function (v) { demo.style.removeProperty(v); });
      var btn = demo.querySelector(".spec-btn");
      if (btn) { btn.style.removeProperty("--mx"); btn.style.removeProperty("--my"); }
    });
  }

  var ticking = false;
  function onScroll() {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(function () {
      ticking = false;
      var colorSec = document.getElementById("piece-color");
      if (current !== "motion" || reduceMotion.matches) {
        root.style.removeProperty("--scroll");
        if (colorSec) colorSec.style.removeProperty("background-color");
        return;
      }
      var max = document.documentElement.scrollHeight - innerHeight;
      root.style.setProperty("--scroll", max > 0 ? (scrollY / max).toFixed(4) : "0");
      document.querySelectorAll(".piece").forEach(function (sec) {
        var r = sec.getBoundingClientRect();
        var p = 1 - (r.top + r.height) / (innerHeight + r.height);
        sec.style.setProperty("--p", clamp01(p).toFixed(3));
        if (sec.id === "piece-services") {
          var span = r.height - innerHeight;
          sec.style.setProperty("--pin", (span > 0 ? clamp01(-r.top / span) : 0).toFixed(3));
        }
      });
      if (colorSec) {
        var cp = parseFloat(colorSec.style.getPropertyValue("--p")) || 0;
        colorSec.style.backgroundColor = blendStops(COLOR_STOPS, cp);
      }
    });
  }
  addEventListener("scroll", onScroll, { passive: true });
  addEventListener("resize", onScroll);

  renderIndex();
  renderPiece();
  applyStyle(current);
  setupReveals();
  setupTilt();
})();
