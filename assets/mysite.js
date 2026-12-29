/* My site (mysite.html): the pieces a visitor added, stacked in their order
   and drawn with their saved picks (builder.js). Move, remove, add, share
   the plan as a link, and send it with the Start a project form. */
(function () {
  "use strict";

  var B = window.Builder, PIECES = window.PIECES;
  var stack = document.querySelector("[data-site-stack]");
  if (!stack || !B) return;

  /* Spanish for the sample lines in the demos, for the language switch.
     A real site gets every page translated; this shows the idea. */
  var ES = {
    "Sample business": "Negocio de muestra",
    "Your business name": "El nombre de tu negocio",
    "One line on what you do and who you do it for.": "Una línea sobre lo que haces y para quién lo haces.",
    "Book now": "Reserva ahora", "Call now": "Llama ahora", "Call us": "Llámanos",
    "Get a free quote": "Pide un presupuesto gratis", "Get a quote": "Pide un presupuesto",
    "See the menu": "Ver el menú", "Order online": "Ordena en línea",
    "Special this week: 20% off your first visit": "Esta semana: 20% de descuento en tu primera visita",
    "Open now, until 7 PM": "Abierto ahora, hasta las 7 PM",
    "Services": "Servicios", "About": "Nosotros", "Contact": "Contacto",
    "Headline font": "Fuente del título", "Fresh daily": "Fresco cada día",
    "Body text stays plain and easy to read, even at small sizes on a phone.": "El texto se mantiene claro y fácil de leer, incluso en un teléfono.",
    "Dark mode": "Modo oscuro", "Light mode": "Modo claro",
    "Sample service": "Servicio de muestra", "From $00": "Desde $00", "Ask for a quote": "Pide un presupuesto",
    "New": "Nuevo", "Best value": "Mejor precio",
    "Your name": "Tu nombre", "What do you need?": "¿Qué necesitas?",
    "Photo or link of what you want (optional)": "Foto o enlace de lo que quieres (opcional)",
    "Request time": "Pedir esta hora", "Send request": "Enviar solicitud", "Get directions": "Cómo llegar",
    "Demo only. Tap a time, then request it.": "Solo es una muestra. Elige una hora y pídela.",
    "Pick a time first.": "Primero elige una hora.",
    "Then: a thank-you message on screen": "Después: un mensaje de gracias en pantalla",
    "Then: a text reminder the day before": "Después: un recordatorio por mensaje el día anterior",
    "Then: an email confirmation right away": "Después: una confirmación por correo al instante",
    "Your real customer review goes here.": "Aquí va la reseña real de tu cliente.",
    "Customer name": "Nombre del cliente", "From Google reviews": "De las reseñas de Google",
    "From Yelp": "De Yelp", "From Facebook": "De Facebook", "Collected on your site": "Recibidas en tu sitio",
    "Your average from 00 real reviews": "Tu promedio de 00 reseñas reales",
    "Licensed": "Con licencia", "Insured": "Asegurado", "Since 19XX": "Desde 19XX",
    "Before": "Antes", "After": "Después"
  };
  var lang = "en";
  var originals = new WeakMap();

  function translate(scope) {
    var walker = document.createTreeWalker(scope, NodeFilter.SHOW_TEXT);
    var node;
    while ((node = walker.nextNode())) {
      if (node.parentNode.closest("[data-bizname], [data-logo], .site-block-bar")) continue;
      if (lang === "es") {
        var key = node.nodeValue.trim();
        if (ES[key]) { originals.set(node, node.nodeValue); node.nodeValue = node.nodeValue.replace(key, ES[key]); }
      } else if (originals.has(node)) {
        node.nodeValue = originals.get(node);
        originals.delete(node);
      }
    }
  }

  function style() { return document.documentElement.getAttribute("data-style") || "simple"; }
  function pad(n) { return (n < 10 ? "0" : "") + n; }

  var seen = typeof IntersectionObserver === "function" ? new IntersectionObserver(function (entries) {
    entries.forEach(function (en) {
      if (!en.isIntersecting) return;
      seen.unobserve(en.target);
      var id = en.target.getAttribute("data-piece-id");
      B.play(en.target, B.picksFor(id).motion);
    });
  }, { threshold: 0.3 }) : null;

  function render() {
    var site = B.site();
    stack.innerHTML = site.order.map(function (id, i) {
      var p = B.byId(id);
      var last = i === site.order.length - 1;
      return '<li class="site-block">' +
        '<div class="site-block-bar"><span class="site-block-num">' + pad(i + 1) + "</span><b>" + p.title + "</b>" +
        '<span class="site-block-tools">' +
        '<button type="button" class="btn btn-ghost btn-small" data-move="-1" data-id="' + id + '"' + (i === 0 ? " disabled" : "") + ' aria-label="Move ' + p.title + ' up">Up</button>' +
        '<button type="button" class="btn btn-ghost btn-small" data-move="1" data-id="' + id + '"' + (last ? " disabled" : "") + ' aria-label="Move ' + p.title + ' down">Down</button>' +
        '<a class="btn btn-ghost btn-small" href="piece.html?p=' + id + "&style=" + style() + '#customize" aria-label="Edit ' + p.title + '">Edit</a>' +
        '<button type="button" class="btn btn-ghost btn-small" data-remove="' + id + '" aria-label="Remove ' + p.title + '">Remove</button>' +
        "</span></div>" +
        '<div class="stage" data-stage data-piece-id="' + id + '">' + p.demo + "</div></li>";
    }).join("");
    stack.querySelectorAll("[data-stage]").forEach(function (st) {
      var id = st.getAttribute("data-piece-id");
      B.applyTo(st, B.byId(id), B.picksFor(id));
      if (seen && B.picksFor(id).motion) seen.observe(st);
    });

    document.querySelector("[data-site-empty]").hidden = site.order.length > 0;
    var missing = PIECES.filter(function (p) { return !B.inSite(p.id); });
    document.querySelector("[data-site-add]").hidden = !missing.length;
    document.querySelector("[data-add-list]").innerHTML = missing.map(function (p) {
      return '<button type="button" class="btn btn-ghost btn-small add-piece" data-add="' + p.id + '">+ ' + p.title + "</button>";
    }).join("");

    var langOn = site.lang === "on";
    document.querySelectorAll('input[name="site-lang"]').forEach(function (r) { r.checked = r.value === (langOn ? "on" : ""); });
    document.querySelector("[data-lang-pill]").hidden = !langOn;
    document.querySelector("[data-lang-note]").hidden = !(langOn && lang === "es");
    if (!langOn) lang = "en";
    document.querySelectorAll("[data-lang]").forEach(function (b) { b.setAttribute("aria-pressed", b.getAttribute("data-lang") === lang ? "true" : "false"); });
    if (lang === "es") translate(stack);

    var none = !site.order.length;
    document.querySelector("[data-send-site]").textContent = none ? "Send my picks" : "Send my site";
    document.querySelector("[data-shared]").hidden = !B.isShared();
    B.counts();
  }

  document.addEventListener("click", function (e) {
    var t = e.target.closest ? e.target.closest("button, a") : null;
    if (!t) return;
    var site = B.site();
    if (t.hasAttribute("data-move")) {
      var id = t.getAttribute("data-id"), i = site.order.indexOf(id), j = i + Number(t.getAttribute("data-move"));
      if (i < 0 || j < 0 || j >= site.order.length) return;
      site.order.splice(i, 1);
      site.order.splice(j, 0, id);
      B.commit();
      var moved = stack.querySelector('[data-move="' + t.getAttribute("data-move") + '"][data-id="' + id + '"]');
      (moved && !moved.disabled ? moved : stack.querySelector('[data-id="' + id + '"]:not([disabled])') || stack).focus();
    } else if (t.hasAttribute("data-remove")) {
      B.toggle(t.getAttribute("data-remove"));
    } else if (t.hasAttribute("data-add")) {
      B.toggle(t.getAttribute("data-add"));
    } else if (t.hasAttribute("data-lang")) {
      var next = t.getAttribute("data-lang");
      if (next === lang) return;
      if (lang === "es") { lang = "en"; translate(stack); }
      lang = next;
      render();
    }
  });

  document.addEventListener("change", function (e) {
    if (e.target.name !== "site-lang") return;
    B.site().lang = e.target.value === "on" ? "on" : "";
    B.commit();
  });

  document.querySelector("[data-send-site]").addEventListener("click", function (e) {
    if (window.openProjectModal) window.openProjectModal(e.currentTarget, B.summary(null), true);
  });

  var status = document.querySelector("[data-copy-status]");
  var field = document.querySelector("[data-share-field]");
  document.querySelector("[data-copy-link]").addEventListener("click", function () {
    var url = B.shareURL();
    function manual() {
      field.hidden = false;
      field.value = url;
      field.focus();
      field.select();
      status.textContent = "Copy this link to share your plan.";
    }
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(url).then(function () {
        field.hidden = true;
        status.textContent = "Link copied. Anyone who opens it sees this plan in this style.";
      }, manual);
    } else manual();
  });

  /* Start over asks twice, so one stray tap never wipes a plan. */
  var clearBtn = document.querySelector("[data-clear-site]");
  var armed = null;
  clearBtn.addEventListener("click", function () {
    if (!armed) {
      clearBtn.textContent = "Tap again to clear everything";
      armed = setTimeout(function () { armed = null; clearBtn.textContent = "Start over"; }, 4000);
      return;
    }
    clearTimeout(armed); armed = null;
    clearBtn.textContent = "Start over";
    B.clearAll();
    var biz = document.querySelector("[data-biz]");
    if (biz) biz.value = "";
    status.textContent = "Cleared. Add pieces to start a new plan.";
    if (location.search.indexOf("s=") !== -1) history.replaceState(null, "", "mysite.html?style=" + style());
  });

  document.querySelector("[data-keep-shared]").addEventListener("click", function () {
    B.adoptShared();
    history.replaceState(null, "", "mysite.html?style=" + style());
    status.textContent = "Saved. This is your site plan now.";
  });

  B.onChange(render);
  document.addEventListener("stylechange", render);
  render();
})();
