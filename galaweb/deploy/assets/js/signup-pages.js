/* =========================================================
   GALÁPAGOS HOOK ADVENTURE — páginas /inscripcion y /baja
   ---------------------------------------------------------
   Los enlaces del correo son  /inscripcion#t=<token>  y  /baja#t=<token>.
   El token viaja en el FRAGMENTO (no llega a los logs ni al Referer) y aquí
   se lee SOLO de location.hash; el fragmento se queda en la barra. Nunca se
   guarda en almacenamiento del navegador ni cookies, ni se imprime en consola.

   Al cargar NO se envía nada: se muestra un botón y el POST {token} se hace
   solo al hacer clic. Así un escáner de correo que abre el enlace (incluso si
   ejecuta JS) no confirma ni da de baja nada por su cuenta.
   Textos en content.js → S.signup (ES/EN).
   ========================================================= */
(function () {
  "use strict";

  var root = document.getElementById("signupRoot");
  if (!root) return;

  var page = document.body.getAttribute("data-page");           // "inscripcion" | "baja"
  var isConfirm = page === "inscripcion";
  var API = isConfirm ? "/api/subscribe-confirm" : "/api/unsubscribe";
  var token = readToken();
  var view = token ? "ready" : "invalid";
  var busy = false;
  var shownLang = null;

  function readToken() {
    var m = /(?:^#|&)t=([^&]+)/.exec(location.hash || "");
    return (m && /^\S{1,600}$/.test(m[1])) ? m[1] : null;
  }

  function lang() { return (window.GHA && GHA.lang) === "es" ? "es" : "en"; }
  function T(k) {
    var S = (window.GHA && GHA.content && GHA.content.signup) || {};
    var e = S[k];
    return e ? (e[lang()] || e.en || "") : "";
  }
  function esc(s) { return String(s == null ? "" : s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;"); }

  function card(kind, msg, retry) {
    var icon = (kind === "ok" && window.GHA && GHA.svg) ? '<div class="tick">' + GHA.svg("check") + "</div>" : "";
    return '<div class="saldo-card saldo-result saldo-' + kind + '">' + icon
      + '<p class="lead">' + esc(msg) + "</p>"
      + (retry ? '<button type="button" class="btn btn-ink" id="signupRetry">' + esc(T("retry")) + "</button>" : "") + "</div>";
  }

  function setTitle() {
    document.title = T(isConfirm ? "confirmTitle" : "unsubTitle") + " — Galápagos Hook Adventure";
  }

  function draw() {
    setTitle();
    shownLang = lang();
    var html;
    switch (view) {
      case "ready": html = '<div class="saldo-card"><button type="button" class="btn btn-ink" id="signupGo">' + esc(T(isConfirm ? "confirmBtn" : "unsubBtn")) + "</button></div>"; break;
      case "loading": html = '<div class="saldo-card saldo-loading"><p>' + esc(T("loading")) + '</p><button type="button" class="btn btn-ink" id="signupGo" disabled>' + esc(T(isConfirm ? "confirmBtn" : "unsubBtn")) + "</button></div>"; break;
      case "done": html = card("ok", T(isConfirm ? "confirmDone" : "unsubDone")); break;
      case "already": html = card("ok", T("confirmAlready")); break;
      case "unsubscribed": html = card("warn", T("confirmUnsub")); break;
      case "invalid": html = card("warn", T("invalid")); break;
      default: html = card("warn", T("error"), true);
    }
    root.innerHTML = html;
    var retry = document.getElementById("signupRetry");
    if (retry) retry.addEventListener("click", load);
    var go = document.getElementById("signupGo");
    if (go) go.addEventListener("click", load);
  }

  /* Un POST por clic (botón o reintento explícito). Estado según la respuesta. */
  function load() {
    if (busy) return;
    if (!token) { view = "invalid"; draw(); return; }
    busy = true; view = "loading"; draw();
    fetch(API, {
      method: "POST",
      headers: { "Content-Type": "application/json", Accept: "application/json" },
      body: JSON.stringify({ token: token })
    }).then(function (res) {
      return res.json().catch(function () { return {}; }).then(function (d) { return { ok: res.ok, status: res.status, data: d || {} }; });
    }).then(function (r) {
      var d = r.data;
      if (r.ok && d.ok === true) view = (isConfirm && d.already) ? "already" : "done";
      else if (r.ok && isConfirm && d.ok === false && d.code === "UNSUBSCRIBED") view = "unsubscribed";
      else if (r.status === 400 && d.error === "INVALID_TOKEN") view = "invalid";
      else view = "error";
    }).catch(function () { view = "error"; }).then(function () { busy = false; draw(); });
  }

  /* El cambio de idioma lo hace app.js; aquí solo se repinta con el idioma nuevo. */
  document.addEventListener("click", function (e) {
    var b = e.target && e.target.closest ? e.target.closest("[data-lang]") : null;
    if (b) setTitle();
    if (b && lang() !== shownLang) draw();
  });

  draw();
})();
