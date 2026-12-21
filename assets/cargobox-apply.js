/* Short homepage quote form. Same destination as /contacto/ (WhatsApp, endpoint empty). */
(function () {
  "use strict";
  var cfg = window.CBX_FORM_CONFIG || { whatsapp: "5218114128229", endpoint: "" };
  var number = String(cfg.whatsapp || "5218114128229").replace(/\D/g, "");

  function phoneDigits(raw) {
    var d = String(raw || "").replace(/\D/g, "");
    if (d.length === 13 && d.indexOf("521") === 0) d = d.slice(3);
    else if (d.length === 12 && d.indexOf("52") === 0) d = d.slice(2);
    return d.length === 10 ? d : null;
  }
  function isEmail(v) { return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(String(v || "").trim()); }
  function waUrl(num, msg) {
    return "https://wa.me/" + num + "?text=" + encodeURIComponent(msg);
  }

  function init(root) {
    var form = root.querySelector("form");
    if (!form) return;
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var data = {
        nombre: (form.elements.nombre && form.elements.nombre.value || "").trim(),
        empresa: (form.elements.empresa && form.elements.empresa.value || "").trim(),
        telefono: (form.elements.telefono && form.elements.telefono.value || "").trim(),
        correo: (form.elements.correo && form.elements.correo.value || "").trim(),
        ciudad: (form.elements.ciudad && form.elements.ciudad.value || "").trim(),
        tipo_proyecto: (form.elements.tipo_proyecto && form.elements.tipo_proyecto.value || "").trim()
      };
      var ok = true;
      function flag(name, msg) {
        var wrap = form.querySelector('[data-field="' + name + '"]');
        if (!wrap) return;
        if (msg) { wrap.classList.add("is-invalid"); var err = wrap.querySelector(".cbx-quote__err"); if (err) err.textContent = msg; ok = false; }
        else wrap.classList.remove("is-invalid");
      }
      flag("nombre", data.nombre ? "" : "Escribe tu nombre.");
      if (!data.telefono) flag("telefono", "Escribe tu teléfono o WhatsApp.");
      else if (!phoneDigits(data.telefono)) flag("telefono", "Escribe un teléfono de 10 dígitos, por ejemplo 81 1234 5678.");
      else flag("telefono", "");
      if (data.correo && !isEmail(data.correo)) flag("correo", "Revisa tu correo, parece incompleto.");
      else flag("correo", "");
      flag("ciudad", data.ciudad ? "" : "Escribe tu ciudad y estado.");
      if (!ok) {
        var first = form.querySelector(".is-invalid input, .is-invalid select");
        if (first) first.focus();
        return;
      }
      var lines = [
        "Cotización Cargobox",
        "",
        "Nombre: " + data.nombre,
        "Empresa: " + (data.empresa || "—"),
        "Teléfono/WhatsApp: " + data.telefono,
        "Correo: " + (data.correo || "—"),
        "Ciudad y estado: " + data.ciudad,
        "Tipo de proyecto: " + (data.tipo_proyecto || "—")
      ];
      var msg = lines.join("\n");
      var url = waUrl(number, msg);
      root.classList.add("is-sent");
      var again = root.querySelector("[data-cbx-quote-wa]");
      if (again) again.href = url;
      try { window.dataLayer = window.dataLayer || []; window.dataLayer.push({event:'cbx_lead', cbx_method:'formulario', form_name:'home_cotizacion'}); } catch (err) {}
      try { document.dispatchEvent(new CustomEvent("cbx:lead", { detail: { form_name: "home_cotizacion", method: "formulario" } })); } catch (err) {}
      window.open(url, "_blank", "noopener");
    });
  }

  function boot() {
    Array.prototype.forEach.call(document.querySelectorAll("[data-cbx-quote]"), init);
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
  else boot();
})();


/* Fixed 136px bar from scroll 0; desktop shrink after 136px, restore only at 0.
   Do not observe the wrapper's style attribute: Flatsome also writes transform/top
   there, and a style observer that writes style back freezes the page at the shrink
   threshold. Only write a style when the value actually changes, and coalesce
   scroll/resize/class work into one rAF. */
(function () {
  var BAR_H = 136;
  var SHRINK_AT = 136;
  var MQ = 959;
  function y() {
    return window.pageYOffset || document.documentElement.scrollTop || 0;
  }
  function setStyle(el, prop, value) {
    if (el.style[prop] !== value) el.style[prop] = value;
  }
  var raf = 0;
  function schedule() {
    if (raf) return;
    raf = window.requestAnimationFrame(function () {
      raf = 0;
      apply();
    });
  }
  function apply() {
    var header = document.getElementById("header");
    if (!header) return;
    var wrap = header.querySelector(".header-wrapper") || header;
    setStyle(wrap, "position", "fixed");
    setStyle(wrap, "top", "0px");
    setStyle(wrap, "left", "0px");
    setStyle(wrap, "right", "0px");
    setStyle(wrap, "width", "100%");
    setStyle(wrap, "transform", "none");
    setStyle(header, "height", BAR_H + "px");
    setStyle(header, "minHeight", BAR_H + "px");
    var ph = document.getElementById("cbx-header-spacer");
    if (ph) setStyle(ph, "display", "none");
    var shrink = (window.innerWidth > MQ) && (y() > SHRINK_AT);
    if (shrink) {
      if (!wrap.classList.contains("cbx-bar-shrink")) wrap.classList.add("cbx-bar-shrink");
    } else if (window.innerWidth <= MQ || y() <= 0) {
      if (wrap.classList.contains("cbx-bar-shrink")) wrap.classList.remove("cbx-bar-shrink");
    }
  }
  function boot() {
    apply();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    var wrap = document.querySelector("#header .header-wrapper");
    if (wrap && window.MutationObserver) {
      new MutationObserver(function (muts) {
        for (var i = 0; i < muts.length; i++) {
          if (muts[i].attributeName === "class") {
            schedule();
            break;
          }
        }
      }).observe(wrap, { attributes: true, attributeFilter: ["class"] });
    }
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
  else boot();
})();


/* Add a Search row at the bottom of the Flatsome mobile overlay (Roxbox layout). */
(function () {
  function addSearch() {
    return; /* Borrador auditoría 16-12-2026: buscador retirado del menú móvil. */
    var menu = document.querySelector("#main-menu .nav-sidebar");
    if (!menu || menu.querySelector(".cbx-mobile-search")) return;
    var src = document.querySelector(".header-search-form form.searchform");
    var li = document.createElement("li");
    li.className = "cbx-mobile-search menu-item";
    var a = document.createElement("a");
    a.href = "#";
    a.setAttribute("aria-label", "Buscar");
    a.innerHTML = "Search";
    li.appendChild(a);
    if (src) {
      var wrap = document.createElement("div");
      wrap.hidden = true;
      var clone = src.cloneNode(true);
      var input = clone.querySelector("input[type='search'], input[name='s']");
      if (input) input.id = "cbx-mobile-s";
      wrap.appendChild(clone);
      li.appendChild(wrap);
      a.addEventListener("click", function (e) {
        e.preventDefault();
        wrap.hidden = !wrap.hidden;
        if (!wrap.hidden && input) input.focus();
      });
    } else {
      a.addEventListener("click", function (e) {
        e.preventDefault();
        var desk = document.querySelector(".header-search > a");
        if (desk) desk.click();
      });
    }
    menu.appendChild(li);
  }
  function boot() {
    addSearch();
    var obsTarget = document.body;
    if (obsTarget && window.MutationObserver) {
      new MutationObserver(addSearch).observe(obsTarget, { childList: true, subtree: true, attributes: true, attributeFilter: ["class"] });
    }
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
  else boot();
})();


/* Keep the Flatsome overlay menu under the 136px bar, not below the fold. */
(function () {
  function pin() {
    if (!document.documentElement.classList.contains("has-off-canvas")) return;
    var wrap = document.querySelector(".mfp-wrap.off-canvas, .mfp-wrap.off-canvas-center");
    var container = document.querySelector(".mfp-wrap .mfp-container");
    var content = document.querySelector(".mfp-wrap .mfp-content");
    var menu = document.querySelector("#main-menu");
    if (wrap) {
      wrap.style.position = "fixed";
      wrap.style.top = "136px";
      wrap.style.left = "0px";
      wrap.style.right = "0px";
      wrap.style.bottom = "0px";
      wrap.style.height = "auto";
      wrap.style.transform = "none";
      wrap.scrollTop = 0;
    }
    [container, content, menu].forEach(function (el) {
      if (!el) return;
      el.style.top = "0px";
      el.style.left = "0px";
      el.style.transform = "none";
      el.style.margin = "0px";
      el.style.height = "auto";
    });
  }
  function boot() {
    pin();
    if (window.MutationObserver) {
      new MutationObserver(pin).observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });
      new MutationObserver(pin).observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ["class", "style"] });
    }
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
  else boot();
})();


/* Detail typography card + photo zoom / lightbox, measured from Roxbox 2026-11-27. */
(function () {
  function boot() {
    typographyCard();
    lightbox();
  }
  function typographyCard() {
    var root = document.getElementById("cbx-proy-root");
    if (!root || !root.querySelector(".cbx-detail-hero")) return;
    if (root.querySelector(".cbx-detail-info")) return;
    var hero = root.querySelector(".cbx-detail-hero");
    var bandTitle = root.querySelector(".cbx-detail-band h1");
    var descEl = root.querySelector(".cbx-detail-main > .cbx-card-desc");
    var card = document.createElement("div");
    card.className = "cbx-detail-info";
    var title = document.createElement("div");
    title.className = "cbx-card-title";
    title.textContent = bandTitle ? bandTitle.textContent.trim() : "";
    card.appendChild(title);
    if (descEl && descEl.textContent.trim()) {
      var desc = document.createElement("div");
      desc.className = "cbx-card-desc";
      desc.textContent = descEl.textContent.trim();
      card.appendChild(desc);
      descEl.style.display = "none";
    }
    hero.parentNode.insertBefore(card, hero.nextSibling);
  }
  function lightbox() {
    var gallery = document.querySelector(".cbx-detail-gallery");
    if (!gallery) return;
    var imgs = [].slice.call(gallery.querySelectorAll("img"));
    if (!imgs.length) return;
    imgs.forEach(function (img, i) {
      if (img.closest("a.cbx-zoom")) return;
      var a = document.createElement("a");
      a.className = "cbx-zoom";
      a.href = img.currentSrc || img.src;
      a.setAttribute("data-index", String(i));
      img.parentNode.insertBefore(a, img);
      a.appendChild(img);
      a.addEventListener("click", function (e) {
        e.preventDefault();
        openLbox(imgs, i);
      });
    });
  }
  var lbox;
  function ensureLbox() {
    if (lbox) return lbox;
    lbox = document.createElement("div");
    lbox.className = "cbx-lbox";
    lbox.setAttribute("role", "dialog");
    lbox.setAttribute("aria-modal", "true");
    lbox.innerHTML =
      '<button type="button" class="cbx-lbox-close" aria-label="Cerrar">&times;</button>' +
      '<button type="button" class="cbx-lbox-prev" aria-label="Anterior">&#10094;</button>' +
      '<button type="button" class="cbx-lbox-next" aria-label="Siguiente">&#10095;</button>' +
      '<div class="cbx-lbox-stage"><img alt=""></div>';
    document.body.appendChild(lbox);
    lbox.querySelector(".cbx-lbox-close").addEventListener("click", closeLbox);
    lbox.querySelector(".cbx-lbox-prev").addEventListener("click", function () { step(-1); });
    lbox.querySelector(".cbx-lbox-next").addEventListener("click", function () { step(1); });
    lbox.addEventListener("click", function (e) {
      if (e.target === lbox || e.target.className === "cbx-lbox-stage") closeLbox();
    });
    document.addEventListener("keydown", function (e) {
      if (!lbox.classList.contains("is-open")) return;
      if (e.key === "Escape") closeLbox();
      if (e.key === "ArrowLeft") step(-1);
      if (e.key === "ArrowRight") step(1);
    });
    return lbox;
  }
  var lboxImgs = [];
  var lboxIdx = 0;
  function openLbox(imgs, i) {
    lboxImgs = imgs;
    lboxIdx = i;
    var box = ensureLbox();
    show();
    box.classList.add("is-open");
    document.documentElement.style.overflow = "hidden";
  }
  function show() {
    if (!lboxImgs.length) return;
    var img = lboxImgs[lboxIdx];
    var el = ensureLbox().querySelector(".cbx-lbox-stage img");
    el.src = img.currentSrc || img.src;
    el.alt = img.alt || "";
  }
  function step(d) {
    if (!lboxImgs.length) return;
    lboxIdx = (lboxIdx + d + lboxImgs.length) % lboxImgs.length;
    show();
  }
  function closeLbox() {
    if (!lbox) return;
    lbox.classList.remove("is-open");
    document.documentElement.style.overflow = "";
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
  else boot();
})();

/* Google Ads: conversiones con gtag (el tag GTM-M7PZDMQS ya incluye el destino AW-18629946394).
   Un solo módulo para todo el sitio: delegación de eventos, sin preventDefault, nunca lanza errores.
   - Clic WhatsApp: enlaces a wa.me / api.whatsapp.com / web.whatsapp.com y la acción "Abrir chat"
     de Joinchat (evento joinchat:open, que es cuando realmente se abre WhatsApp; abrir/cerrar el
     widget por sí solo no cuenta).
   - Clic teléfono: enlaces tel:.
   - Envío de formulario de cotización: evento cbx:lead con method "formulario" (home y /contacto/). */
(function () {
  "use strict";
  var AW = "AW-18629946394";
  var SEND_TO = {
    wa: AW + "/A6AqCLSxgcsdEJrYubNF",
    tel: AW + "/9i4qCLexgcsdEJrYubNF",
    form: AW + "/NSYGCLqxgcsdEJrYubNF"
  };
  var WA_HOST = /^(wa\.me|api\.whatsapp\.com|web\.whatsapp\.com)$/i;
  var lastAt = {};

  function fire(kind) {
    try {
      var now = Date.now();
      if (lastAt[kind] && now - lastAt[kind] < 1500) return; /* evita doble conteo del mismo gesto */
      lastAt[kind] = now;
      window.dataLayer = window.dataLayer || [];
      if (typeof window.gtag !== "function") window.gtag = function () { window.dataLayer.push(arguments); };
      window.gtag("event", "conversion", { send_to: SEND_TO[kind], value: 1, currency: "MXN", transport_type: "beacon" });
    } catch (err) {}
  }

  function onLinkClick(e) {
    try {
      if (e.type === "auxclick" && e.button !== 1) return;
      var a = e.target && e.target.closest ? e.target.closest("a[href]") : null;
      if (!a) return;
      if (a.protocol === "tel:") fire("tel");
      else if ((a.protocol === "https:" || a.protocol === "http:") && WA_HOST.test(a.hostname)) fire("wa");
    } catch (err) {}
  }
  document.addEventListener("click", onLinkClick);
  document.addEventListener("auxclick", onLinkClick);

  /* Joinchat abre WhatsApp con window.open (no es un <a>); avisa con joinchat:open justo antes. */
  document.addEventListener("joinchat:open", function (e) { try { if (!e.defaultPrevented) fire("wa"); } catch (err) {} });

  /* Formularios de cotización: la home y /contacto/ emiten cbx:lead al validar y enviar. */
  document.addEventListener("cbx:lead", function (e) {
    try { if (e.detail && e.detail.method === "formulario") fire("form"); } catch (err) {}
  });
})();


/* #7 Borrador auditoría 16-12-2026: mantiene el botón de WhatsApp por encima del aviso de cookies
   mientras el aviso esté visible; al cerrarlo, el botón vuelve a su posición normal. */
(function () {
  var root = document.documentElement;
  function bannerEl() {
    var sp = document.querySelector("spacefast-privacy");
    if (!sp) return null;
    var sr = sp.shadowRoot;
    var cands = [];
    if (sr) cands = Array.prototype.slice.call(sr.children);
    else cands = Array.prototype.slice.call(sp.children);
    var best = null, bestH = 0;
    cands.forEach(function (el) {
      var cs = getComputedStyle(el);
      if (cs.display === "none" || cs.visibility === "hidden") return;
      var r = el.getBoundingClientRect();
      if (r.height > bestH && r.width > 0) { best = el; bestH = r.height; }
    });
    if (best) return best;
    var r = sp.getBoundingClientRect();
    return r.height > 0 ? sp : null;
  }
  function update() {
    var b = bannerEl();
    var h = 0;
    if (b) {
      var r = b.getBoundingClientRect();
      // only count a banner docked at the bottom of the viewport
      if (r.height > 0 && r.bottom >= window.innerHeight - 2) h = Math.round(window.innerHeight - r.top);
    }
    if (h > 0) {
      root.classList.add("cbx-cookie-banner");
      root.style.setProperty("--cbx-cookie-h", h + "px");
    } else {
      root.classList.remove("cbx-cookie-banner");
      root.style.removeProperty("--cbx-cookie-h");
    }
  }
  function boot() {
    update();
    if (window.MutationObserver) {
      new MutationObserver(update).observe(document.body, { childList: true, subtree: true, attributes: true });
      var sp = document.querySelector("spacefast-privacy");
      if (sp && sp.shadowRoot) new MutationObserver(update).observe(sp.shadowRoot, { childList: true, subtree: true, attributes: true });
    }
    if (window.ResizeObserver) {
      var b = bannerEl();
      if (b) new ResizeObserver(update).observe(b);
    }
    window.addEventListener("resize", update);
    document.addEventListener("click", function () { setTimeout(update, 50); setTimeout(update, 600); }, true);
    var n = 0, t = setInterval(function () { update(); if (++n > 20) clearInterval(t); }, 500);
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
  else boot();
})();

/* Google Ads: etiquetado automático de mensajes de WhatsApp cuando la visita viene de un anuncio.
   Detecta gclid / gbraid / wbraid / gad_source (o utm_source=google + utm_medium de pago),
   recuerda el origen en sessionStorage durante la navegación y agrega la nota al texto precargado
   de cualquier enlace wa.me, botón Joinchat o formulario que abra WhatsApp. No altera el conteo de conversiones. */
(function () {
  "use strict";
  var STORAGE_KEY = "cbx_from_gads";
  var WA_HOST = /^(wa\.me|api\.whatsapp\.com|web\.whatsapp\.com)$/i;
  var DEFAULT_MSG = "Hola, vi su anuncio en Google y quiero más información sobre Cargobox.";
  var TAG_LINE = "(Llegué por su anuncio en Google)";

  function detectFromUrl() {
    try {
      var qs = new URLSearchParams(window.location.search || "");
      if (qs.get("gclid") || qs.get("gbraid") || qs.get("wbraid") || qs.get("gad_source")) return true;
      var src = String(qs.get("utm_source") || "").toLowerCase();
      var med = String(qs.get("utm_medium") || "").toLowerCase();
      if (src === "google" && /(cpc|ppc|paid|pmax|ads)/i.test(med)) return true;
    } catch (err) {}
    return false;
  }

  function isFromGoogleAds() {
    if (detectFromUrl()) {
      try { window.sessionStorage.setItem(STORAGE_KEY, "1"); } catch (err) {}
      return true;
    }
    try {
      return window.sessionStorage.getItem(STORAGE_KEY) === "1";
    } catch (err) {
      return false;
    }
  }

  function tagMessage(msg) {
    var clean = String(msg || "").trim();
    if (!clean) return DEFAULT_MSG;
    if (/anuncio en google|google ads/i.test(clean)) return clean;
    return clean + "\n\n" + TAG_LINE;
  }

  function tagWaUrl(rawUrl) {
    try {
      var u = new URL(rawUrl, window.location.href);
      if ((u.protocol !== "https:" && u.protocol !== "http:") || !WA_HOST.test(u.hostname)) return rawUrl;
      u.searchParams.set("text", tagMessage(u.searchParams.get("text")));
      return u.toString();
    } catch (err) {
      return rawUrl;
    }
  }

  if (!isFromGoogleAds()) return;

  /* 1. Enlaces directos <a href="https://wa.me/..."> */
  function patchLinks() {
    try {
      var links = document.querySelectorAll("a[href]");
      for (var i = 0; i < links.length; i++) {
        var a = links[i];
        if ((a.protocol === "https:" || a.protocol === "http:") && WA_HOST.test(a.hostname)) {
          a.href = tagWaUrl(a.href);
        }
      }
    } catch (err) {}
  }

  /* 2. Widget flotante Joinchat: actualiza data-settings y el evento joinchat:open */
  function patchJoinchat() {
    try {
      var nodes = document.querySelectorAll(".joinchat[data-settings]");
      for (var i = 0; i < nodes.length; i++) {
        var raw = nodes[i].getAttribute("data-settings");
        if (!raw) continue;
        var cfg = JSON.parse(raw);
        if (cfg && typeof cfg === "object") {
          cfg.message_send = tagMessage(cfg.message_send);
          nodes[i].setAttribute("data-settings", JSON.stringify(cfg));
        }
      }
    } catch (err) {}
  }

  document.addEventListener("joinchat:open", function (e) {
    try {
      if (e && e.detail && typeof e.detail.link === "string") {
        e.detail.link = tagWaUrl(e.detail.link);
      }
    } catch (err) {}
  }, true);

  document.addEventListener("click", function (e) {
    try {
      var a = e.target && e.target.closest ? e.target.closest("a[href]") : null;
      if (a && (a.protocol === "https:" || a.protocol === "http:") && WA_HOST.test(a.hostname)) {
        a.href = tagWaUrl(a.href);
      }
    } catch (err) {}
  }, true);

  /* 3. Formularios (home y /contacto/) que abren WhatsApp con window.open */
  try {
    var origOpen = window.open;
    if (typeof origOpen === "function") {
      window.open = function (url) {
        var args = Array.prototype.slice.call(arguments);
        if (typeof url === "string") args[0] = tagWaUrl(url);
        return origOpen.apply(this, args);
      };
    }
  } catch (err) {}

  function boot() {
    patchJoinchat();
    patchLinks();
  }
  patchJoinchat();
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
  else boot();
})();
