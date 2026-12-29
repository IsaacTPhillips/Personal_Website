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

  /* ---------- piece page ----------
     Picks are saved per piece (builder.js), so they are still there after
     visiting other pieces, and every Start a project opener sends them all. */
  var B = window.Builder;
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
    buildAll(B.picksFor(piece.id));

    var prev = PIECES[(idx + PIECES.length - 1) % PIECES.length];
    var next = PIECES[(idx + 1) % PIECES.length];
    var a = document.querySelector("[data-prev]");
    var b = document.querySelector("[data-next]");
    a.setAttribute("href", pieceHref(prev.id, current));
    a.innerHTML = "&larr; " + prev.title;
    b.setAttribute("href", pieceHref(next.id, current));
    b.innerHTML = next.title + " &rarr;";

    document.querySelector("[data-reset]").addEventListener("click", function () {
      B.setPicks(piece.id, B.blank(piece));
      buildAll(B.picksFor(piece.id));
      B.play(stage(), "");
      applyOptions();
    });
    document.querySelector("[data-replay]").addEventListener("click", function () { B.play(stage(), readPicks().motion); });
    document.querySelector("[data-send-picks]").addEventListener("click", function (e) {
      if (window.openProjectModal) window.openProjectModal(e.currentTarget, window.getPicksSummary(), true);
    });
    var add = document.querySelector("[data-add-site]");
    add.addEventListener("click", function () { B.toggle(piece.id); syncAdd(); });
    syncAdd();

    /* A photo upload shows best in a split layout, so switch to it. */
    document.addEventListener("yours-image", function (e) {
      if (e.detail !== "photo" || piece.id !== "hero") return;
      var lay = readPicks().o.layout;
      if (lay !== "split" && lay !== "photo") {
        var r = document.querySelector('input[name="o-layout"][value="split"]');
        if (r) { r.checked = true; changedPick(); }
      }
    });
    B.onChange(applyOptions);
  }

  function stage() { return document.querySelector("[data-stage]"); }

  function syncAdd() {
    var add = document.querySelector("[data-add-site]");
    var on = B.inSite(piece.id);
    add.setAttribute("aria-pressed", on ? "true" : "false");
    add.textContent = on ? "In my site. Remove it" : "Add to my site";
  }

  function esc(s) { return String(s).replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;"); }

  function radios(name, choices, checked, cls) {
    return choices.map(function (c) {
      return '<label' + (cls ? ' class="' + cls + '"' : "") + '><input type="radio" name="' + name + '" value="' + esc(c[1]) + '"' +
        (c[1] === checked ? " checked" : "") + "> " + c[0] + "</label>";
    }).join("");
  }

  /* Builds every option row with the saved picks checked. */
  function buildAll(k) {
    document.querySelector("[data-piece-options]").innerHTML = (piece.options || []).map(function (o) {
      return '<fieldset class="opt"><legend>' + o.legend + '</legend><div class="opt-row">' + radios("o-" + o.name, o.choices, k.o[o.name]) + "</div></fieldset>";
    }).join("");
    document.querySelector("[data-motion-options]").innerHTML =
      radios("motion", [["None", ""]].concat(window.MOTIONS.map(function (m) { return [m[1], m[0]]; })), k.motion);
    document.querySelector("[data-corner-options]").innerHTML = radios("corners", B.CORNERS, k.corners);
    document.querySelector("[data-spacing-options]").innerHTML = radios("spacing", B.SPACING, k.spacing);
    buildAccentOptions(k.accent);
    var note = document.querySelector("[data-motion-note]");
    if (note) note.textContent = reduceMotion.matches
      ? "Your device is set to reduce motion, so the previews stay still. Pick one anyway and we will note it."
      : "Pick a motion to watch the preview play it. Replay runs it again.";
    applyOptions();
  }

  function buildAccentOptions(saved) {
    var box = document.querySelector("[data-accent-options]");
    if (!box) return;
    var colors = STYLES[current].accents;
    var has = saved && colors.some(function (c) { return c[1].toUpperCase() === saved; });
    box.innerHTML = '<label class="swatch-opt"><input type="radio" name="accent" value=""' + (has ? "" : " checked") + '><span class="chip chip-default"></span> Style default</label>' +
      colors.map(function (c) {
        return '<label class="swatch-opt"><input type="radio" name="accent" value="' + c[1] + '"' + (has && c[1].toUpperCase() === saved ? " checked" : "") +
          '><span class="chip" style="background:' + c[1] + '"></span> ' + c[0] + "</label>";
      }).join("");
  }

  /* One listener for every option row: save, redraw, and play a new motion. */
  document.addEventListener("change", function (e) {
    if (!piece || !e.target.closest || !e.target.closest(".customize")) return;
    if (e.target.type !== "radio") return;
    changedPick(e.target.name === "motion");
  });
  function changedPick(motionChanged) {
    var k = readPicks();
    B.setPicks(piece.id, k);
    applyOptions();
    if (motionChanged) B.play(stage(), k.motion);
  }

  function val(name) {
    var inp = document.querySelector('input[name="' + name + '"]:checked');
    return inp ? inp.value : "";
  }
  function readPicks() {
    var o = {};
    (piece.options || []).forEach(function (op) { o[op.name] = val("o-" + op.name); });
    var accent = val("accent");
    /* A saved accent from another style stays saved until a new one is picked. */
    var saved = B.picksFor(piece.id).accent;
    var inList = saved && STYLES[current].accents.some(function (c) { return c[1].toUpperCase() === saved; });
    return { o: o, motion: val("motion"), accent: accent || (inList ? "" : saved), corners: val("corners"), spacing: val("spacing") || "1" };
  }

  function applyOptions() {
    if (!piece) return;
    B.applyTo(stage(), piece, readPicks());
  }

  /* ---------- shared: swatches, fonts ---------- */
  function fillSpecimens() {
    var st = STYLES[current];
    B.fillSwatches(document, st.colors);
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
      var plan = window.getPicksSummary ? window.getPicksSummary() : null;
      if (plan) window.openProjectModal(cta, plan, true);
      else window.openProjectModal(cta, "I would like online booking with open time slots, like the demo.");
    }
  });

  /* Color demo: the dark mode switch a visitor would see on the real site. */
  document.addEventListener("click", function (e) {
    var sw = e.target.closest ? e.target.closest(".spec-mode") : null;
    if (!sw) return;
    var spec = sw.closest(".spec");
    var dark = spec.classList.toggle("is-dark");
    sw.setAttribute("aria-pressed", dark ? "true" : "false");
    sw.textContent = dark ? "Light mode" : "Dark mode";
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
    if (piece) { buildAccentOptions(B.picksFor(piece.id).accent); applyOptions(); }
    document.dispatchEvent(new CustomEvent("stylechange", { detail: style }));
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

  /* The sticky preview on phones sits just under the sticky top bar. */
  function topbarHeight() {
    var bar = document.querySelector(".topbar");
    if (bar) root.style.setProperty("--topbar-h", bar.offsetHeight + "px");
  }
  addEventListener("resize", topbarHeight);

  renderIndex();
  renderPiece();
  topbarHeight();
  applyStyle(current);
  setupReveals();
  setupTilt();
})();
