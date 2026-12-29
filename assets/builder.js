/* The visitor's site plan, shared by every page.
   - Picks for each of the seven pieces are kept in localStorage ("ip-site"),
     so an owner can customize several pieces and send them together.
   - "My site" (mysite.html) stacks the pieces they added, in their order.
   - A share link carries the whole plan in the URL (?s=), so Isaac can open
     exactly what a lead built. Everything read from storage or a link goes
     through clean(), which keeps only known pieces and listed choices.
   - Their business name is saved; their logo and photo stay in this tab
     (sessionStorage) and are never uploaded or sent. */
(function () {
  "use strict";

  var PIECES = window.PIECES, STYLES = window.STYLES, MOTIONS = window.MOTIONS;
  var KEY = "ip-site", IMG_KEY = "ip-site-img";
  var CORNERS = [["Style default", ""], ["Sharp", "0px"], ["Soft", "10px"], ["Round", "24px"]];
  var SPACING = [["Compact", "0.75"], ["Comfortable", "1"], ["Airy", "1.35"]];
  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  var params = new URLSearchParams(location.search);

  function byId(id) { for (var i = 0; i < PIECES.length; i++) if (PIECES[i].id === id) return PIECES[i]; return null; }
  function style() { var s = document.documentElement.getAttribute("data-style"); return STYLES[s] ? s : "simple"; }
  function hasVal(list, v) { return list.some(function (c) { return c[1] === v; }); }
  function labelOf(list, v) { for (var i = 0; i < list.length; i++) if (list[i][1] === v) return list[i][0]; return v; }

  /* An option's default: its "" choice, or for text options the first one. */
  function defVal(o) {
    if (o.target) return o.choices[0][1];
    return hasVal(o.choices, "") ? "" : o.choices[0][1];
  }
  function blank(p) {
    var o = {};
    (p.options || []).forEach(function (op) { o[op.name] = defVal(op); });
    return { o: o, motion: "", accent: "", corners: "", spacing: "1" };
  }

  function cleanPicks(p, r) {
    var k = blank(p);
    if (!r || typeof r !== "object") return k;
    (p.options || []).forEach(function (op) {
      var v = r.o && r.o[op.name];
      if (typeof v === "string" && hasVal(op.choices, v)) k.o[op.name] = v;
    });
    if (MOTIONS.some(function (m) { return m[0] === r.motion; })) k.motion = r.motion;
    if (typeof r.accent === "string" && /^#[0-9a-fA-F]{6}$/.test(r.accent)) k.accent = r.accent.toUpperCase();
    if (hasVal(CORNERS, r.corners)) k.corners = r.corners;
    if (hasVal(SPACING, r.spacing)) k.spacing = r.spacing;
    return k;
  }

  function clean(raw) {
    var s = { name: "", lang: "", order: [], picks: {} };
    if (!raw || typeof raw !== "object") return s;
    if (typeof raw.name === "string") s.name = raw.name.replace(/[\u0000-\u001f]/g, "").slice(0, 60);
    if (raw.lang === "on") s.lang = "on";
    if (Array.isArray(raw.order)) raw.order.forEach(function (id) {
      if (byId(id) && s.order.indexOf(id) === -1) s.order.push(id);
    });
    if (raw.picks && typeof raw.picks === "object") PIECES.forEach(function (p) {
      if (raw.picks[p.id]) s.picks[p.id] = cleanPicks(p, raw.picks[p.id]);
    });
    return s;
  }

  function changed(p, k) {
    var b = blank(p);
    if (k.motion || k.accent || k.corners || k.spacing !== "1") return true;
    return (p.options || []).some(function (o) { return k.o[o.name] !== b.o[o.name]; });
  }

  /* ---------- storage ---------- */
  var listeners = [];
  function load() {
    try { return clean(JSON.parse(localStorage.getItem(KEY) || "null")); } catch (e) { return clean(null); }
  }
  function save(s) {
    try { localStorage.setItem(KEY, JSON.stringify(s)); } catch (e) { /* private mode: works for this page only */ }
    counts();
  }
  function emit() { listeners.forEach(function (fn) { fn(); }); }

  var memImages = null;
  function images() {
    if (memImages) return memImages;
    var out = {};
    try {
      var raw = JSON.parse(sessionStorage.getItem(IMG_KEY) || "{}");
      ["logo", "photo"].forEach(function (k) {
        if (typeof raw[k] === "string" && /^data:image\/(jpeg|png);base64,[A-Za-z0-9+/=]+$/.test(raw[k])) out[k] = raw[k];
      });
    } catch (e) { /* none */ }
    memImages = out;
    return out;
  }
  function setImage(kind, url) {
    var im = images();
    if (url) im[kind] = url; else delete im[kind];
    try { sessionStorage.setItem(IMG_KEY, JSON.stringify(im)); } catch (e) { /* too big: kept in memory only */ }
  }

  /* The plan this page shows: a shared one from the link, or the visitor's own. */
  var shared = null;
  if (params.get("s") && document.body.classList.contains("mysite-page")) shared = decode(params.get("s"));
  var site = shared || load();
  function commit() { if (!shared) save(site); emit(); }

  function picksFor(id) { return site.picks[id] || blank(byId(id)); }
  function setPicks(id, k) { site.picks[id] = cleanPicks(byId(id), k); commit(); }
  function inSite(id) { return site.order.indexOf(id) !== -1; }
  function toggle(id) {
    var i = site.order.indexOf(id);
    if (i === -1) site.order.push(id); else site.order.splice(i, 1);
    commit();
  }

  function counts() {
    var n = (shared ? load() : site).order.length;
    document.querySelectorAll("[data-site-count]").forEach(function (el) { el.textContent = n ? "(" + n + ")" : ""; });
  }

  /* ---------- applying picks to one preview ---------- */
  function applyTo(stage, p, k) {
    var st = STYLES[style()];
    var accentOk = k.accent && st.accents.some(function (c) { return c[1].toUpperCase() === k.accent; });
    if (accentOk) stage.style.setProperty("--accent", k.accent); else stage.style.removeProperty("--accent");
    if (k.corners) stage.style.setProperty("--radius", k.corners); else stage.style.removeProperty("--radius");
    stage.style.setProperty("--space", k.spacing || "1");

    (p.options || []).forEach(function (o) {
      var val = k.o[o.name];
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
        stage.querySelectorAll('[data-font="display"]').forEach(function (el) { el.textContent = f ? f[0] : st.fonts.display; });
        stage.querySelectorAll('[data-font="body"]').forEach(function (el) { el.textContent = f ? f[1] : st.fonts.body; });
      }
      if (o.kind === "palette") fillSwatches(stage, val && window.PALETTES[val] ? window.PALETTES[val] : st.colors);
    });
    personalize(stage, k);
  }

  /* Business name, logo and photo, typed or picked by the visitor. */
  function personalize(stage, k) {
    var im = images();
    stage.querySelectorAll("[data-bizname]").forEach(function (el) { el.textContent = site.name || el.getAttribute("data-bizname"); });
    stage.querySelectorAll("[data-logo]").forEach(function (el) {
      el.textContent = "";
      if (im.logo) {
        var img = document.createElement("img");
        img.src = im.logo;
        img.alt = site.name ? site.name + " logo" : "Your logo";
        el.appendChild(img);
      } else {
        el.textContent = site.name || "Logo";
      }
    });
    var layout = k && k.o ? k.o.layout : "";
    stage.querySelectorAll(".spec-photo").forEach(function (el) {
      if (!im.photo) { el.style.removeProperty("background-image"); return; }
      el.style.backgroundImage = (layout === "photo" ? "linear-gradient(rgba(0,0,0,.45), rgba(0,0,0,.55)), " : "") + 'url("' + im.photo + '")';
      el.style.backgroundSize = "cover";
      el.style.backgroundPosition = "center";
    });
  }

  function fillSwatches(scope, colors) {
    scope.querySelectorAll(".spec-swatches").forEach(function (box) {
      box.innerHTML = colors.map(function (c) {
        return '<span class="sw" style="background:' + c[1] + '"><b>' + c[0] + "</b><code>" + c[1] + "</code></span>";
      }).join("");
    });
  }

  /* ---------- entrance motions ---------- */
  var MOTION_PARTS = ".spec-bar, .spec-announce, .spec-hero-body > *, .spec-navbar:not(.small) > *, .spec-phone, .spec-aa, " +
    ".spec-type .spec-script, .spec-type .spec-h, .spec-type .spec-p, .spec-fonts, .spec-mode, .sw, .spec-card, " +
    ".spec-booking > :not(.spec-callrow), .spec-callrow > *, .spec-review > *, .spec-summary > *, .spec-badges > *, .spec-ba > *, .spec-strip > *";

  /* Plays motion m on the small visible parts of one preview (headline,
     button, each swatch, each card), so each motion reads clearly. */
  function play(stage, m) {
    stage.classList.remove("is-playing");
    if (!m) { stage.removeAttribute("data-anim"); return; }
    stage.setAttribute("data-anim", m);
    if (reduceMotion.matches) return;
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

  /* ---------- the message sent with a lead ---------- */
  function accentLabel(hex) {
    var found = hex;
    Object.keys(STYLES).forEach(function (s) {
      STYLES[s].accents.forEach(function (c) { if (c[1].toUpperCase() === hex) found = c[0]; });
    });
    return found;
  }
  function describe(p, k, all) {
    var b = blank(p), parts = [];
    (p.options || []).forEach(function (o) {
      var v = k.o[o.name];
      if (all || v !== b.o[o.name]) parts.push(o.legend + ": " + labelOf(o.choices, v));
    });
    var m = MOTIONS.filter(function (x) { return x[0] === k.motion; })[0];
    if (all || m) parts.push("Motion: " + (m ? m[1] : "None"));
    if (all || k.accent) parts.push("Accent color: " + (k.accent ? accentLabel(k.accent) : "Style default"));
    if (all || k.corners) parts.push("Corners: " + labelOf(CORNERS, k.corners));
    if (all || k.spacing !== "1") parts.push("Spacing: " + labelOf(SPACING, k.spacing));
    return parts.length ? parts.join("; ") : "style defaults";
  }

  /* focusId: the piece page the visitor is on, always listed with every pick. */
  function summary(focusId) {
    var lines = ["My site plan (" + STYLES[style()].label + " style)"];
    if (site.name) lines.push("Business name: " + site.name);
    if (site.order.length) {
      lines.push("", "My site, in order:");
      site.order.forEach(function (id, i) { var p = byId(id); lines.push((i + 1) + ". " + p.title + ": " + describe(p, picksFor(id), id === focusId)); });
    }
    var extra = PIECES.filter(function (p) { return !inSite(p.id) && (p.id === focusId || (site.picks[p.id] && changed(p, site.picks[p.id]))); });
    if (extra.length) {
      lines.push("", site.order.length ? "Also customized:" : "My picks:");
      extra.forEach(function (p) { lines.push("- " + p.title + (p.id === focusId ? " (looking at it now)" : "") + ": " + describe(p, picksFor(p.id), p.id === focusId)); });
    }
    if (site.lang) lines.push("", "Language: an English and Spanish switch");
    var im = images();
    if (im.logo || im.photo) lines.push("", "I tried my own " + [im.logo ? "logo" : "", im.photo ? "photo" : ""].filter(Boolean).join(" and ") + " in the preview. It stays on my device, so I can send it later.");
    lines.push("", "See it: " + shareURL());
    return lines.join("\n");
  }
  function hasAnything() {
    return !!(site.name || site.order.length || site.lang ||
      PIECES.some(function (p) { return site.picks[p.id] && changed(p, site.picks[p.id]); }));
  }

  /* ---------- share link ---------- */
  function compact() {
    var out = { r: site.order, p: {} };
    if (site.name) out.n = site.name;
    if (site.lang) out.l = site.lang;
    PIECES.forEach(function (p) {
      var k = site.picks[p.id];
      if (!k || !changed(p, k)) return;
      var b = blank(p), c = {}, o = {};
      (p.options || []).forEach(function (op) { if (k.o[op.name] !== b.o[op.name]) o[op.name] = k.o[op.name]; });
      if (Object.keys(o).length) c.o = o;
      ["motion", "accent", "corners"].forEach(function (f) { if (k[f]) c[f] = k[f]; });
      if (k.spacing !== "1") c.spacing = k.spacing;
      out.p[p.id] = c;
    });
    return out;
  }
  function encode() {
    return btoa(unescape(encodeURIComponent(JSON.stringify(compact())))).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
  }
  function decode(str) {
    try {
      str = String(str).replace(/-/g, "+").replace(/_/g, "/");
      while (str.length % 4) str += "=";
      var o = JSON.parse(decodeURIComponent(escape(atob(str))));
      return clean({ name: o.n, lang: o.l, order: o.r, picks: o.p });
    } catch (e) { return null; }
  }
  function shareURL() {
    var u = new URL("mysite.html", location.href);
    u.search = "?style=" + style() + "&s=" + encode();
    return u.toString();
  }

  /* ---------- "Make it yours": name, logo, photo ---------- */
  function shrink(file, max, type) {
    return new Promise(function (resolve, reject) {
      if (!file || !/^image\//.test(file.type)) { reject(new Error("not an image")); return; }
      var url = URL.createObjectURL(file);
      var img = new Image();
      img.onload = function () {
        var scale = Math.min(1, max / Math.max(img.naturalWidth, img.naturalHeight));
        var c = document.createElement("canvas");
        c.width = Math.max(1, Math.round(img.naturalWidth * scale));
        c.height = Math.max(1, Math.round(img.naturalHeight * scale));
        c.getContext("2d").drawImage(img, 0, 0, c.width, c.height);
        URL.revokeObjectURL(url);
        resolve(c.toDataURL(type, 0.82));
      };
      img.onerror = function () { URL.revokeObjectURL(url); reject(new Error("unreadable")); };
      img.src = url;
    });
  }

  function wireYours() {
    document.querySelectorAll("[data-yours]").forEach(function (box) {
      var name = box.querySelector("[data-biz]");
      var note = box.querySelector("[data-yours-note]");
      var clear = box.querySelector("[data-img-clear]");
      function sync() {
        var im = images();
        if (clear) clear.hidden = !(im.logo || im.photo);
        box.querySelectorAll("[data-img-name]").forEach(function (el) {
          el.textContent = im[el.getAttribute("data-img-name")] ? "Added" : "";
        });
      }
      if (name) {
        name.value = site.name;
        name.addEventListener("input", function () {
          site.name = name.value.replace(/[\u0000-\u001f]/g, "").slice(0, 60);
          commit();
        });
      }
      box.querySelectorAll("[data-img]").forEach(function (inp) {
        inp.addEventListener("change", function () {
          var kind = inp.getAttribute("data-img");
          var file = inp.files && inp.files[0];
          inp.value = "";
          if (!file) return;
          shrink(file, kind === "logo" ? 400 : 1000, kind === "logo" ? "image/png" : "image/jpeg").then(function (url) {
            setImage(kind, url);
            if (note) note.textContent = kind === "logo" ? "Logo added. It shows in the Navigation piece." : "Photo added. It shows in First impression with a split or photo layout.";
            sync();
            emit();
            box.dispatchEvent(new CustomEvent("yours-image", { bubbles: true, detail: kind }));
          }).catch(function () {
            if (note) note.textContent = "That file did not open as an image. Try a JPG or PNG.";
          });
        });
      });
      if (clear) clear.addEventListener("click", function () {
        setImage("logo", null); setImage("photo", null);
        if (note) note.textContent = "Your images were removed.";
        sync(); emit();
      });
      sync();
    });
  }

  window.Builder = {
    CORNERS: CORNERS, SPACING: SPACING,
    byId: byId, blank: blank, defVal: defVal, changed: changed,
    site: function () { return site; }, isShared: function () { return !!shared; },
    picksFor: picksFor, setPicks: setPicks, inSite: inSite, toggle: toggle,
    applyTo: applyTo, fillSwatches: fillSwatches, play: play, summary: summary,
    hasAnything: hasAnything, shareURL: shareURL, images: images, setImage: setImage,
    onChange: function (fn) { listeners.push(fn); },
    commit: commit, counts: counts,
    adoptShared: function () { if (shared) { save(shared); site = load(); shared = null; emit(); } },
    clearAll: function () { site = clean(null); shared = null; setImage("logo", null); setImage("photo", null); save(site); emit(); }
  };

  /* Every Start a project opener sends the plan, once there is one.
     On a piece page it always does, so that piece's picks go along. */
  window.getPicksSummary = function () {
    var onPiece = document.body.classList.contains("piece-page");
    var focus = onPiece ? (byId(params.get("p")) || PIECES[0]).id : null;
    if (!onPiece && !hasAnything()) return null;
    return summary(focus);
  };
  window.getBusinessName = function () { return site.name; };

  wireYours();
  counts();
})();
