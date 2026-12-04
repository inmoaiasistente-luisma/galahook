/* =========================================================
   GALÁPAGOS HOOK ADVENTURE — inscripción a promociones
   ---------------------------------------------------------
   window.GHASignup. Pinta el MISMO formulario en:
     #signupFooter  (pie de todas las páginas públicas)
     #signupHome    (sección de la portada)
     popup          (una vez a visitantes nuevos, ver popupSkip)
   Envía a POST /api/subscribe (doble confirmación por correo).
   Textos en content.js -> S.signup (ES/EN). Todo el almacenamiento va en
   try/catch: sin almacenamiento no hay popup. Nunca rompe la página.
   ========================================================= */
(function () {
  "use strict";

  var K_DONE = "gha_signup_done";            // ya se inscribió: el popup no vuelve nunca
  var K_DISMISS = "gha_signup_dismissed";    // cerró el popup: no vuelve en 30 días
  var K_SESSION = "gha_signup_pop";          // popup mostrado en esta visita (sessionStorage)
  var K_BF_SEEN = "gha_promo_pop_seen";      // popup de Black Friday ya mostrado (sessionStorage)
  var K_NUDGE = "gha_nudge";                 // aviso a visitantes recurrentes (localStorage, marca de tiempo)
  var DAY = 86400000, DISMISS_MS = 30 * DAY, NUDGE_QUIET_MS = 2 * 3600000;
  var POP_DELAY_MS = 30000, POP_SCROLL = 0.5;

  /* Páginas donde NUNCA se pinta nada ni sale popup. */
  var BLOCK_PATHS = ["/admin", "/passengers", "/checkin", "/lock", "/tarjeta", "/saldo", "/inscripcion", "/baja"];
  var BLOCK_PAGES = ["admin", "passengers", "checkin", "lock", "tarjeta", "saldo", "inscripcion", "baja"];

  var INTERESTS = ["packages", "day_tours", "sport_fishing", "fishing_expedition", "diving", "other"];
  var CODES = ("AD AE AF AG AI AL AM AO AQ AR AS AT AU AW AX AZ BA BB BD BE BF BG BH BI BJ BL BM BN BO BQ BR BS BT BV BW BY BZ "
    + "CA CC CD CF CG CH CI CK CL CM CN CO CR CU CV CW CX CY CZ DE DJ DK DM DO DZ EC EE EG EH ER ES ET FI FJ FK FM FO FR "
    + "GA GB GD GE GF GG GH GI GL GM GN GP GQ GR GS GT GU GW GY HK HM HN HR HT HU ID IE IL IM IN IO IQ IR IS IT JE JM JO JP "
    + "KE KG KH KI KM KN KP KR KW KY KZ LA LB LC LI LK LR LS LT LU LV LY MA MC MD ME MF MG MH MK ML MM MN MO MP MQ MR MS MT MU MV MW MX MY MZ "
    + "NA NC NE NF NG NI NL NO NP NR NU NZ OM PA PE PF PG PH PK PL PM PN PR PS PT PW PY QA RE RO RS RU RW "
    + "SA SB SC SD SE SG SH SI SJ SK SL SM SN SO SR SS ST SV SX SY SZ TC TD TF TG TH TJ TK TL TM TN TO TR TT TV TW TZ "
    + "UA UG UM US UY UZ VA VC VE VG VI VN VU WF WS YE YT ZA ZM ZW").split(" ");

  function lang() { return (window.GHA && window.GHA.lang) === "es" ? "es" : "en"; }
  function T(k) {
    var S = (window.GHA && window.GHA.content && window.GHA.content.signup) || {};
    var e = S[k];
    return e ? (e[lang()] || e.en || "") : "";
  }
  function esc(s) {
    return String(s == null ? "" : s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  }
  function path() { try { return String(location.pathname || "/").toLowerCase(); } catch (e) { return "/"; } }

  /* ---------------- reglas puras (se prueban sin DOM) ---------------- */
  function isBlockedPath(p, page) {
    p = String(p || "/").toLowerCase();
    for (var i = 0; i < BLOCK_PATHS.length; i++) { if (p.indexOf(BLOCK_PATHS[i]) === 0) return true; }
    return !!page && BLOCK_PAGES.indexOf(page) !== -1;
  }
  function blockedHere() {
    var page = "";
    try { page = (document.body && document.body.getAttribute("data-page")) || ""; } catch (e) { /* sin body */ }
    return isBlockedPath(path(), page);
  }

  /* Motivo por el que NO debe salir el popup ("" = puede salir).
     env = { path, page, ls(k), ss(k), bfOpen, nudgeOpen, now } */
  function popupSkip(env) {
    if (isBlockedPath(env.path, env.page)) return "blocked-page";
    if (env.ls(K_DONE)) return "signed-up";
    var d = parseInt(env.ls(K_DISMISS) || "0", 10) || 0;
    if (d && env.now - d < DISMISS_MS) return "dismissed";
    if (env.ss(K_SESSION)) return "already-this-visit";
    if (env.ss(K_BF_SEEN)) return "black-friday-seen";
    if (env.bfOpen) return "black-friday-open";
    if (env.nudgeOpen) return "nudge-open";
    var n = parseInt(env.ls(K_NUDGE) || "0", 10) || 0;
    if (n && env.now - n < NUDGE_QUIET_MS) return "nudge-recent";
    return "";
  }

  function validEmail(s) { return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(s) && s.length <= 254; }
  function phoneDigits(s) { return String(s || "").replace(/\D/g, ""); }

  /* v = { name, email, phone, country, interests[], c1, c2, c3, company }
     Devuelve null si todo bien, o { key, field } con la clave de S.signup. */
  function validate(v) {
    if (!String(v.name || "").trim()) return { key: "errName", field: "name" };
    if (!validEmail(String(v.email || "").trim())) return { key: "errEmail", field: "email" };
    if (!/^[A-Z]{2}$/.test(String(v.country || ""))) return { key: "errCountry", field: "country" };
    if (!v.interests || !v.interests.length) return { key: "errInterests", field: "interests" };
    var ph = String(v.phone || "").trim();
    if (ph) { var n = phoneDigits(ph).length; if (n < 7 || n > 18) return { key: "errPhone", field: "phone" }; }
    if (!v.c1 || !v.c2) return { key: "errConsent", field: !v.c1 ? "c1" : "c2" };
    return null;
  }

  /* Cuerpo exacto que acepta POST /api/subscribe. WhatsApp solo con teléfono válido. */
  function payload(v, source, lng, srcPage) {
    var ph = String(v.phone || "").trim();
    var phoneOk = ph !== "" && phoneDigits(ph).length >= 7 && phoneDigits(ph).length <= 18;
    return {
      name: String(v.name).trim(),
      email: String(v.email).trim(),
      phone: ph,
      country: v.country,
      interests: v.interests.slice(),
      consent_email: v.c1 === true,
      consent_adult: v.c2 === true,
      consent_whatsapp: !!(v.c3 && phoneOk),
      source: source,
      source_page: srcPage || "/",
      lang: lng === "es" ? "es" : "en",
      company: String(v.company || "")
    };
  }

  /* Países: códigos ISO + nombre en el idioma del sitio (sin Intl: el código). */
  function countries(lng) {
    var dn = null;
    try { dn = new Intl.DisplayNames([lng], { type: "region" }); } catch (e) { dn = null; }
    var list = CODES.map(function (c) {
      var n = "";
      try { n = dn ? dn.of(c) : ""; } catch (e) { n = ""; }
      return { code: c, name: n || c };
    });
    list.sort(function (a, b) { try { return a.name.localeCompare(b.name, lng); } catch (e) { return a.name < b.name ? -1 : 1; } });
    return list;
  }

  /* ---------------- HTML del formulario ---------------- */
  function c1Html() {
    // El texto aprobado trae el enlace entre corchetes: [Política de privacidad].
    var m = /^([\s\S]*)\[([^\]]+)\]([\s\S]*)$/.exec(T("c1"));
    if (!m) return esc(T("c1"));
    return esc(m[1]) + '<a href="security-policy.html" target="_blank" rel="noopener">' + esc(m[2]) + "</a>" + esc(m[3]);
  }

  function html(src, lng) {
    var id = "su-" + src + "-";
    var opts = '<option value="">' + esc(T("fCountryPick")) + "</option>"
      + countries(lng).map(function (c) { return '<option value="' + c.code + '">' + esc(c.name) + "</option>"; }).join("");
    var chips = INTERESTS.map(function (k) {
      return '<label class="su-chip"><input type="checkbox" name="interest" value="' + k + '"><span>' + esc(T("int_" + k)) + "</span></label>";
    }).join("");
    return '<div class="su-head"><h3 class="su-title"' + (src === "popup" ? ' id="suPopTitle"' : "") + ">" + esc(T(src === "popup" ? "popTitle" : "formTitle")) + "</h3>"
      + '<p class="su-lead">' + esc(T("formLead")) + "</p></div>"
      + '<form class="su-form" data-src="' + src + '" novalidate>'
      + '<div class="su-grid">'
      + '<div class="su-f"><label for="' + id + 'name">' + esc(T("fName")) + '</label><input id="' + id + 'name" name="name" type="text" autocomplete="name" maxlength="120" required></div>'
      + '<div class="su-f"><label for="' + id + 'email">' + esc(T("fEmail")) + '</label><input id="' + id + 'email" name="email" type="email" autocomplete="email" inputmode="email" maxlength="254" required></div>'
      + '<div class="su-f"><label for="' + id + 'country">' + esc(T("fCountry")) + '</label><select id="' + id + 'country" name="country" autocomplete="country" required>' + opts + "</select></div>"
      + '<div class="su-f"><label for="' + id + 'phone">' + esc(T("fPhone")) + '</label><input id="' + id + 'phone" name="phone" type="tel" inputmode="tel" autocomplete="tel" maxlength="32" placeholder="+593…" aria-describedby="' + id + 'phint"><small id="' + id + 'phint">' + esc(T("fPhoneHint")) + "</small></div>"
      + "</div>"
      + '<fieldset class="su-int"><legend>' + esc(T("fInterests")) + "</legend>" + chips + "</fieldset>"
      + '<div class="su-hp" aria-hidden="true"><input name="company" type="text" tabindex="-1" autocomplete="off" value=""></div>'
      + '<label class="su-check"><input type="checkbox" name="c1"><span>' + c1Html() + "</span></label>"
      + '<label class="su-check"><input type="checkbox" name="c2"><span>' + esc(T("c2")) + "</span></label>"
      + '<label class="su-check su-c3" hidden><input type="checkbox" name="c3"><span>' + esc(T("c3")) + "</span></label>"
      + '<p class="su-msg" role="alert" aria-live="polite"></p>'
      + '<button type="submit" class="btn btn-gold su-submit">' + esc(T("submit")) + "</button>"
      + "</form>";
  }

  function okHtml(withClose) {
    return '<div class="su-ok" role="status"><p>' + esc(T("okMsg")) + "</p>"
      + (withClose ? '<button type="button" class="btn btn-ink" data-su-close>' + esc(T("popClose")) + "</button>" : "") + "</div>";
  }

  /* ---------------- DOM: lectura, envío ---------------- */
  var sent = {};   // fuente -> ya enviado en esta página (para repintar tras cambiar idioma)

  function readForm(form) {
    function val(n) { var e = form.elements[n]; return e ? e.value : ""; }
    function chk(n) { var e = form.elements[n]; return !!(e && e.checked); }
    var ints = [];
    var boxes = form.querySelectorAll('input[name="interest"]');
    for (var i = 0; i < boxes.length; i++) { if (boxes[i].checked) ints.push(boxes[i].value); }
    return { name: val("name"), email: val("email"), phone: val("phone"), country: val("country"), interests: ints,
      c1: chk("c1"), c2: chk("c2"), c3: chk("c3"), company: val("company") };
  }

  function syncC3(form) {
    var row = form.querySelector(".su-c3"), has = String(form.elements.phone.value || "").trim() !== "";
    if (!row) return;
    row.hidden = !has;
    if (!has && form.elements.c3) form.elements.c3.checked = false;   // sin teléfono no hay permiso de WhatsApp
  }

  function showMsg(form, text) { var m = form.querySelector(".su-msg"); if (m) m.textContent = text || ""; }

  function markDone() { try { localStorage.setItem(K_DONE, "1"); } catch (e) { /* sin storage */ } }

  function submit(form, src) {
    if (form.getAttribute("data-busy") === "1") return;
    var v = readForm(form), bad = validate(v);
    if (bad) {
      showMsg(form, T(bad.key));
      var f = form.elements[bad.field] || form.querySelector('[name="interest"]');
      try { if (f && f.focus) f.focus(); } catch (e) { /* sin foco */ }
      return;
    }
    showMsg(form, "");
    var btn = form.querySelector(".su-submit");
    form.setAttribute("data-busy", "1");
    if (btn) { btn.disabled = true; btn.textContent = T("sending"); }
    function fail(key) {
      form.removeAttribute("data-busy");
      if (btn) { btn.disabled = false; btn.textContent = T("submit"); }
      showMsg(form, T(key));
    }
    fetch("/api/subscribe", {
      method: "POST",
      headers: { "Content-Type": "application/json", Accept: "application/json" },
      body: JSON.stringify(payload(v, src, lang(), path()))
    }).then(function (res) {
      return res.json().catch(function () { return {}; }).then(function (d) { return { ok: res.ok, status: res.status, data: d || {} }; });
    }).then(function (r) {
      if (r.ok && r.data.ok === true) {
        sent[src] = true; markDone();
        var rep = document.createElement("div");
        rep.innerHTML = okHtml(src === "popup");
        var card = form.closest ? form.closest(".su-card") : null;
        form.parentNode.replaceChild(rep.firstChild, form);
        // En el estado de éxito del popup ya está el botón "Cerrar": se quita "Ahora no".
        var later = card && card.querySelector(".su-later");
        if (src === "popup" && later && later.parentNode) later.parentNode.removeChild(later);
      } else fail(r.status === 429 ? "errRate" : "errGeneric");
    }).catch(function () { fail("errGeneric"); });
  }

  function bind(root, src) {
    var form = root.querySelector(".su-form");
    if (!form) return;
    form.addEventListener("submit", function (e) { e.preventDefault(); submit(form, src); });
    form.elements.phone.addEventListener("input", function () { syncC3(form); });
    syncC3(form);
  }

  /* ---------------- montaje en pie y portada ---------------- */
  var SLOTS = [["footer", "signupFooter"], ["home", "signupHome"]];
  var shownLang = null;

  function mountAll() {
    shownLang = lang();
    for (var i = 0; i < SLOTS.length; i++) {
      var el = document.getElementById(SLOTS[i][1]);
      if (!el) continue;
      var src = SLOTS[i][0];
      var inner = sent[src] ? '<div class="su-head"><h3 class="su-title">' + esc(T("formTitle")) + "</h3></div>" + okHtml(false) : html(src, shownLang);
      el.innerHTML = '<div class="su-card su-card-' + src + '">' + inner + "</div>";
      bind(el, src);
    }
  }

  /* ---------------- popup ---------------- */
  var overlay = null, lastFocus = null, popShown = false, popTimer = null;

  function store(kind) {
    return function (k) { try { return window[kind].getItem(k); } catch (e) { return null; } };
  }
  function storageOk() {
    try {
      localStorage.setItem("gha_su_probe", "1"); localStorage.removeItem("gha_su_probe");
      sessionStorage.setItem("gha_su_probe", "1"); sessionStorage.removeItem("gha_su_probe");
      return true;
    } catch (e) { return false; }
  }
  function realEnv() {
    var page = "";
    try { page = document.body.getAttribute("data-page") || ""; } catch (e) { /* sin body */ }
    return { path: path(), page: page, ls: store("localStorage"), ss: store("sessionStorage"),
      bfOpen: !!document.getElementById("bfPop"), nudgeOpen: !!document.querySelector(".ghn-back"), now: Date.now() };
  }
  function busy() {
    return !!document.querySelector("#globeIntro, #bkDrop.open, #dtDrop.open, .bkdrop.open");
  }

  function closePopup(dismiss) {
    if (!overlay) return;
    if (dismiss && !store("localStorage")(K_DONE)) { try { localStorage.setItem(K_DISMISS, String(Date.now())); } catch (e) { /* sin storage */ } }
    document.removeEventListener("keydown", onKey, true);
    if (overlay.parentNode) overlay.parentNode.removeChild(overlay);
    overlay = null;
    document.documentElement.style.overflow = "";
    try { if (lastFocus && lastFocus.focus) lastFocus.focus(); } catch (e) { /* sin foco */ }
  }
  function onKey(e) {
    if (!overlay) return;
    if (e.key === "Escape") { e.preventDefault(); closePopup(true); return; }
    if (e.key !== "Tab") return;
    var nodes = overlay.querySelectorAll('a[href],button:not([disabled]),input:not([tabindex="-1"]):not([type="hidden"]),select,textarea');
    var list = [];
    for (var i = 0; i < nodes.length; i++) { if (nodes[i].offsetParent !== null) list.push(nodes[i]); }
    if (!list.length) return;
    var first = list[0], last = list[list.length - 1];
    if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
    else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
  }

  function openPopup() {
    if (overlay) return;
    try { sessionStorage.setItem(K_SESSION, "1"); } catch (e) { /* sin storage */ }
    lastFocus = document.activeElement;
    overlay = document.createElement("div");
    overlay.className = "su-back";
    overlay.setAttribute("role", "dialog"); overlay.setAttribute("aria-modal", "true"); overlay.setAttribute("aria-labelledby", "suPopTitle");
    overlay.innerHTML = '<div class="su-pop"><button type="button" class="su-x" data-su-close aria-label="' + esc(T("popClose")) + '">&times;</button>'
      + '<div class="su-card su-card-popup">' + html("popup", lang()) + '<button type="button" class="su-later" data-su-close>' + esc(T("popLater")) + "</button></div></div>";
    overlay.addEventListener("click", function (e) {
      var t = e.target;
      if (t === overlay || (t.closest && t.closest("[data-su-close]"))) closePopup(true);
    });
    document.body.appendChild(overlay);
    bind(overlay, "popup");
    document.documentElement.style.overflow = "hidden";
    document.addEventListener("keydown", onKey, true);
    try { overlay.querySelector('input[name="name"]').focus({ preventScroll: true }); } catch (e) { /* sin foco */ }
  }

  function disarm() { if (popTimer) { clearTimeout(popTimer); popTimer = null; } window.removeEventListener("scroll", onScroll); }
  function onScroll() {
    var h = document.documentElement, denom = (h.scrollHeight - h.clientHeight) || 1;
    if (((h.scrollTop || document.body.scrollTop) / denom) >= POP_SCROLL) trigger();
  }
  function trigger() {
    if (popShown) return;
    disarm();
    if (popupSkip(realEnv())) return;                       // se re-evalúa al momento de mostrar
    if (busy()) { popTimer = setTimeout(trigger, 8000); return; }
    popShown = true; openPopup();
  }
  function armPopup() {
    if (!storageOk() || popupSkip(realEnv())) return;       // sin storage o no elegible: ni se arma
    popTimer = setTimeout(trigger, POP_DELAY_MS);           // a los 30 s o al pasar la mitad de la página
    window.addEventListener("scroll", onScroll, { passive: true });
  }

  /* ---------------- arranque ---------------- */
  function init() {
    if (blockedHere()) return;
    mountAll();
    /* app.js repinta el pie al cambiar de idioma: se vuelve a montar con el idioma nuevo. */
    document.addEventListener("click", function (e) {
      var b = e.target && e.target.closest ? e.target.closest("[data-lang]") : null;
      if (b && lang() !== shownLang) mountAll();
    });
    armPopup();
  }

  window.GHASignup = {
    html: html, validate: validate, payload: payload, countries: countries, popupSkip: popupSkip,
    isBlockedPath: isBlockedPath, mount: mountAll, open: openPopup,
    CODES: CODES, INTERESTS: INTERESTS, KEYS: { done: K_DONE, dismissed: K_DISMISS, session: K_SESSION, bf: K_BF_SEEN, nudge: K_NUDGE }
  };

  try {
    if (document.readyState !== "loading") init(); else document.addEventListener("DOMContentLoaded", init);
  } catch (e) { /* nunca rompe la página */ }
})();
