(function () {
  var DATA_URL = "/assets/proyectos/projects.json";

  function $(sel, root) { return (root || document).querySelector(sel); }
  function escapeHtml(s) {
    return String(s == null ? "" : s)
      .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  }
  function escapeAttr(s) { return escapeHtml(s).replace(/'/g, "&#39;"); }
  function descriptor(p) {
    if (p.uso && String(p.uso).trim()) return String(p.uso).trim();
    if (p.container && String(p.container).trim()) return String(p.container).trim();
    return "";
  }
  function hrefFor(p) { return "/proyectos/" + encodeURIComponent(p.id) + "/"; }

  function clientLine(p) {
    var raw = p.cliente || p.client || p.clients || "";
    if (raw && String(raw).trim()) return String(raw).trim();
    return "";
  }
  function cardHtml(p) {
    var img = (p.images && p.images[0]) ? p.images[0] : "";
    var desc = descriptor(p);
    var client = clientLine(p);
    return (
      '<a class="cbx-card" href="' + escapeAttr(hrefFor(p)) + '">' +
        '<span class="cbx-card-imgwrap">' +
          (img ? '<img src="' + escapeAttr(img) + '" alt="' + escapeAttr(p.title || "") + '" loading="lazy">' : "") +
        "</span>" +
        '<span class="cbx-card-body">' +
          '<span class="cbx-card-title">' + escapeHtml(p.title || "") + "</span>" +
          (desc ? '<span class="cbx-card-desc">' + escapeHtml(desc) + "</span>" : "") +
          (client ? '<span class="cbx-card-client">Cliente: ' + escapeHtml(client) + "</span>" : "") +
          '<span class="cbx-card-btn">Ver proyecto</span>' +
        "</span>" +
      "</a>"
    );
  }

  function init(projects) {
    var box = $(".cbx-cards");
    if (!box) return;
    box.innerHTML = (projects || []).map(cardHtml).join("");
  }

  function load() {
    fetch(DATA_URL, { credentials: "same-origin" })
      .then(function (r) { if (!r.ok) throw new Error("projects.json " + r.status); return r.json(); })
      .then(init)
      .catch(function (err) { console.error(err); });
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", load);
  else load();
})();
