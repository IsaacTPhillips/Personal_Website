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
        "<h2>" + p.title + "</h2>" +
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
    document.querySelector("[data-piece-num]").textContent = "Piece " + pad(idx + 1) + " of " + TOTAL;
    document.querySelector("[data-piece-title]").textContent = piece.title;
    document.querySelector("[data-piece-long]").innerHTML = piece.long.map(function (t) { return "<p>" + t + "</p>"; }).join("");
    document.querySelector("[data-piece-changes]").innerHTML = piece.changes.map(function (c) { return "<li>" + c + "</li>"; }).join("");
    document.querySelector("[data-stage]").innerHTML = piece.demo;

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
      applyOptions();
    });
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
  }

  /* ---------- shared: swatches, fonts, slots ---------- */
  function fillSpecimens() {
    var st = STYLES[current];
    document.querySelectorAll(".spec-swatches").forEach(function (box) {
      box.innerHTML = st.colors.map(function (c) {
        return '<span class="sw" style="background:' + c[1] + '"><b>' + c[0] + "</b><code>" + c[1] + "</code></span>";
      }).join("");
    });
    document.querySelectorAll('[data-font="display"]').forEach(function (el) { el.textContent = st.fonts.display; });
    document.querySelectorAll('[data-font="body"]').forEach(function (el) { el.textContent = st.fonts.body; });
  }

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
    onScroll();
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

  var ticking = false;
  function onScroll() {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(function () {
      ticking = false;
      if (current !== "motion" || reduceMotion.matches) {
        root.style.removeProperty("--scroll");
        return;
      }
      var max = document.documentElement.scrollHeight - innerHeight;
      root.style.setProperty("--scroll", max > 0 ? (scrollY / max).toFixed(4) : "0");
      document.querySelectorAll(".piece").forEach(function (sec) {
        var r = sec.getBoundingClientRect();
        var p = 1 - (r.top + r.height) / (innerHeight + r.height);
        sec.style.setProperty("--p", Math.max(0, Math.min(1, p)).toFixed(3));
      });
    });
  }
  addEventListener("scroll", onScroll, { passive: true });
  addEventListener("resize", onScroll);

  renderIndex();
  renderPiece();
  applyStyle(current);
  setupReveals();
})();
