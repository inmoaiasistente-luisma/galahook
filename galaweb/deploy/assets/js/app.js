/* =========================================================
   GALÁPAGOS HOOK ADVENTURE — app core
   store · i18n · header/footer · hero · render · forms · map
   ========================================================= */
(function(){
"use strict";

/* ---------------- ICONS ---------------- */
const ICONS = {
  clock:'<path d="M12 7v5l3 2" stroke="currentColor" stroke-width="2" fill="none" stroke-linecap="round"/><circle cx="12" cy="12" r="9" stroke="currentColor" stroke-width="2" fill="none"/>',
  tag:'<path d="M3 11l8-8 10 10-8 8z" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/><circle cx="8" cy="8" r="1.6" fill="currentColor"/>',
  check:'<path d="M4 12l5 5L20 6" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>',
  info:'<circle cx="12" cy="12" r="9" fill="none" stroke="currentColor" stroke-width="2"/><path d="M12 11v5" stroke="currentColor" stroke-width="2" stroke-linecap="round"/><circle cx="12" cy="7.6" r="1.2" fill="currentColor"/>',
  arrow:'<path d="M2 6h14M11 1l5 5-5 5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>',
  user:'<circle cx="12" cy="8" r="4" fill="none" stroke="currentColor" stroke-width="2"/><path d="M4 21c0-4 4-6 8-6s8 2 8 6" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>',
  hook:'<path d="M16 3v8a5 5 0 11-10 0" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/><circle cx="16" cy="3" r="1.6" fill="currentColor"/>',
  shield:'<path d="M12 2l8 3v6c0 5-3.5 8.5-8 11-4.5-2.5-8-6-8-11V5z" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/>',
  boat:'<path d="M4 14h16l-2 5H6z" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/><path d="M12 14V4l6 6" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/>',
  pin:'<path d="M12 22s7-7 7-12a7 7 0 10-14 0c0 5 7 12 7 12z" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/><circle cx="12" cy="10" r="2.5" fill="currentColor"/>',
  family:'<circle cx="8" cy="8" r="3" fill="none" stroke="currentColor" stroke-width="2"/><circle cx="17" cy="9" r="2.4" fill="none" stroke="currentColor" stroke-width="2"/><path d="M2 20c0-3.3 2.7-5 6-5s6 1.7 6 5M14 20c.3-2.4 1.8-3.6 4-3.6S21.7 17.6 22 20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>',
  experience:'<path d="M12 3l2.6 5.3 5.9.9-4.3 4.1 1 5.8L12 16.6 6.8 19.1l1-5.8L3.5 9.2l5.9-.9z" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/>',
  commitment:'<path d="M12 21c-5-3-8-6.5-8-11a4.5 4.5 0 018-2.8A4.5 4.5 0 0120 10c0 4.5-3 8-8 11z" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/>',
  community:'<circle cx="12" cy="12" r="9" fill="none" stroke="currentColor" stroke-width="2"/><path d="M3 12h18M12 3c3 3 3 15 0 18M12 3c-3 3-3 15 0 18" fill="none" stroke="currentColor" stroke-width="2"/>',
  fish:'<path d="M3 12c4-6 11-6 15 0-4 6-11 6-15 0z" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/><path d="M18 12c1.5-1 3-1.5 3-1.5s-.5 3-1.5 4M18 12c1.5 1 3 1.5 3 1.5" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/><circle cx="8" cy="11" r="1" fill="currentColor"/>',
  calendar:'<rect x="3" y="5" width="18" height="16" rx="2" fill="none" stroke="currentColor" stroke-width="2"/><path d="M3 9h18M8 3v4M16 3v4" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>',
  gear:'<circle cx="12" cy="12" r="3" fill="none" stroke="currentColor" stroke-width="2"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M5 5l2 2M17 17l2 2M19 5l-2 2M7 17l-2 2" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>',
  star:'<path d="M12 3l2.6 5.3 5.9.9-4.3 4.1 1 5.8L12 16.6 6.8 19.1l1-5.8L3.5 9.2l5.9-.9z" fill="currentColor"/>',
  phone:'<path d="M5 4h4l2 5-3 2a12 12 0 005 5l2-3 5 2v4a2 2 0 01-2 2A17 17 0 013 6a2 2 0 012-2z" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/>',
  mail:'<rect x="3" y="5" width="18" height="14" rx="2" fill="none" stroke="currentColor" stroke-width="2"/><path d="M3 7l9 6 9-6" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/>',
  wa:'<path d="M12 2a10 10 0 00-8.5 15.2L2 22l4.9-1.3A10 10 0 1012 2zm0 18a8 8 0 01-4.1-1.1l-.3-.2-2.9.8.8-2.8-.2-.3A8 8 0 1112 20zm4.4-6c-.2-.1-1.4-.7-1.6-.8s-.4-.1-.5.1-.6.8-.8 1-.3.2-.5.1a6.5 6.5 0 01-1.9-1.2 7.2 7.2 0 01-1.3-1.7c-.1-.2 0-.4.1-.5l.4-.4.2-.4v-.4l-.8-1.8c-.2-.5-.4-.4-.5-.4h-.5a1 1 0 00-.7.3A2.8 2.8 0 006 8.9a4.9 4.9 0 001 2.6 11.2 11.2 0 004.3 3.8c2 .8 2 .5 2.4.5a2.5 2.5 0 001.6-1.2 2 2 0 00.1-1.2c0-.1-.2-.2-.4-.3z" fill="currentColor"/>',
  insta:'<rect x="3" y="3" width="18" height="18" rx="5" fill="none" stroke="currentColor" stroke-width="2"/><circle cx="12" cy="12" r="4" fill="none" stroke="currentColor" stroke-width="2"/><circle cx="17.5" cy="6.5" r="1.3" fill="currentColor"/>',
  tiktok:'<path d="M15 3c.3 2.5 1.8 4 4.5 4.2v3C18 10 16.5 9.5 15 8.6V15a5.5 5.5 0 11-5.5-5.5c.3 0 .7 0 1 .1v3.1a2.5 2.5 0 101.8 2.4V3z" fill="currentColor"/>',
  fb:'<path d="M14 8h2V5h-2c-2 0-3 1.3-3 3.2V10H9v3h2v8h3v-8h2.2l.4-3H14V8.5c0-.3.2-.5.6-.5z" fill="currentColor"/>',
  menu:'<path d="M3 6h18M3 12h18M3 18h18" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>',
};
function svg(name, cls){ return '<svg viewBox="0 0 24 24"'+(cls?' class="'+cls+'"':'')+' aria-hidden="true">'+ (ICONS[name]||'') +'</svg>'; }

/* ---------------- STORE ---------------- */
const CKEY='GHA_CONTENT', LKEY='GHA_LANG';
function deepMerge(base, over){
  if(Array.isArray(base)){ return Array.isArray(over)? over : base; }
  if(base && typeof base==='object'){
    const out={...base};
    if(over && typeof over==='object'){ for(const k in over){ out[k]= (k in base)? deepMerge(base[k], over[k]) : over[k]; } }
    return out;
  }
  return (over!==undefined)? over : base;
}
/* FUENTE ÚNICA DE PRECIOS (hotfix): los precios mostrados provienen SIEMPRE
   del catálogo canónico horneado (window.GHA_DEFAULT, espejo verificado del
   catálogo del servidor server/lib/tour-catalog.js). El editor de contenido
   local (localStorage) puede cambiar textos/imágenes pero NUNCA el precio:
   aquí se reimponen los precios canónicos por id. Ids sin catálogo → 0. */
function reconcilePrices(S){
  const def = window.GHA_DEFAULT || {};
  const map = function(arr){ const m={}; (arr||[]).forEach(function(x){ if(x&&x.id!=null) m[x.id]=x; }); return m; };
  const dp=map(def.packages), dt=map(def.tours), dfr=map(def.fishing&&def.fishing.trips);
  (S.packages||[]).forEach(function(p){ p.price = dp[p.id]?dp[p.id].price:0; });
  (S.tours||[]).forEach(function(t){ t.price = dt[t.id]?dt[t.id].price:0; });
  if(S.fishing&&S.fishing.trips) S.fishing.trips.forEach(function(f){ f.price = dfr[f.id]?dfr[f.id].price:0; });
  return S;
}
/* El editor de contenido LOCAL del panel guarda una copia COMPLETA del
   contenido en ese navegador, y esa copia se queda congelada. Así tapaba lo
   publicado solo para el owner (charters con las mismas 3 fotos, la expedición
   como tarjeta, paquetes con textos viejos). El catálogo (paquetes, tours y
   pesca) sale siempre de content.js; el resto de lo editado se respeta. */
function dropStaleCatalog(stored){
  if(stored && typeof stored==='object'){ delete stored.packages; delete stored.tours; delete stored.fishing; delete stored.mealNote; delete stored.pkgMealNote; delete stored.pkgTourSwap; }
  return stored;
}
function loadContent(){
  let stored=null;
  try{ stored=dropStaleCatalog(JSON.parse(localStorage.getItem(CKEY)||'null')); }catch(e){}
  const merged = stored ? deepMerge(window.GHA_DEFAULT, stored) : window.GHA_DEFAULT;
  return reconcilePrices(merged);
}
let S = loadContent();
/* Páginas de enlace de correo/pago: sin checkout, sin barra ni popup de promo. */
const NOCHECKOUT_PAGES=['saldo','inscripcion','baja'];
let L = localStorage.getItem(LKEY) || 'en';
window.GHA = { get content(){return S;}, reload(){ S=loadContent(); render(); }, get lang(){return L;}, svg };

function t(v){ if(v==null) return ''; if(typeof v==='object') return v[L]!=null? v[L] : (v.en!=null? v.en : ''); return v; }
function money(n){ return '$'+Number(n).toLocaleString('en-US'); }

/* ---------------- WHATSAPP ---------------- */
function waLink(msg){
  const num=(S.meta.whatsapp||'').replace(/\D/g,'');
  return 'https://wa.me/'+num+(msg?('?text='+encodeURIComponent(msg)):'');
}

/* ---------------- HEADER / FOOTER ---------------- */
const NAV=[
  {p:'index',     href:'/',         en:'Home',         es:'Inicio'},
  {p:'packages',  href:'packages.html',      en:'Packages',     es:'Paquetes'},
  {p:'tours',     href:'tours.html',         en:'Tours',        es:'Tours'},
  {p:'fishing',   href:'sport-fishing.html', en:'Sport Fishing',es:'Pesca'},
  {p:'about',     href:'about.html',         en:'About',        es:'Nosotros'},
  {p:'conservation',href:'conservation.html',en:'Conservation', es:'Conservación'},
  {p:'trivia',    href:'trivia/',            en:'GalaHookTrivia',es:'GalaHookTrivia'},
  {p:'contact',   href:'contact.html',       en:'Contact',      es:'Contacto'},
];
function logoSrc(){ return (window.__resources && window.__resources['assets/img/logo.png']) || 'assets/img/logo.png'; }
function buildHeader(){
  const el=document.getElementById('site-header'); if(!el) return;
  const active=document.body.dataset.page;
  el.innerHTML=
  '<div class="wrap-wide">'
   +'<a class="brand" href="/">'
     +'<img src="'+logoSrc()+'" alt="Galápagos Hook Adventure">'
     +'<span class="brand-text"><b>Galápagos Hook</b><span>Adventure</span></span>'
   +'</a>'
   +'<nav class="nav" id="nav">'
     + NAV.map(n=>'<a href="'+n.href+'" data-en="'+n.en+'" data-es="'+n.es+'" class="'+(n.p===active?'active':'')+'">'+(L==='es'?n.es:n.en)+'</a>').join('')
     +'<div class="mobile-lang lang-toggle" style="margin-top:18px">'
        +'<button data-lang="en" class="'+(L==='en'?'on':'')+'">EN</button>'
        +'<button data-lang="es" class="'+(L==='es'?'on':'')+'">ES</button>'
     +'</div>'
   +'</nav>'
   +'<div class="header-tools">'
     +'<div class="hdr-social-group">'
       +'<a class="hdr-social" href="https://instagram.com/'+S.meta.instagram+'" target="_blank" rel="noopener" aria-label="Instagram @'+S.meta.instagram+'" data-handle="@'+S.meta.instagram+'">'+svg('insta')+'<span class="hdr-social-name">@'+S.meta.instagram+'</span></a>'
       +'<a class="hdr-social" href="https://tiktok.com/@'+S.meta.tiktok+'" target="_blank" rel="noopener" aria-label="TikTok @'+S.meta.tiktok+'" data-handle="@'+S.meta.tiktok+'">'+svg('tiktok')+'<span class="hdr-social-name">@'+S.meta.tiktok+'</span></a>'
       +(S.meta.facebook?'<a class="hdr-social" href="'+S.meta.facebook+'" target="_blank" rel="noopener" aria-label="Facebook" data-handle="Facebook">'+svg('fb')+'<span class="hdr-social-name">Facebook</span></a>':'')
     +'</div>'
     +'<div class="lang-toggle">'
        +'<button data-lang="en" class="'+(L==='en'?'on':'')+'">EN</button>'
        +'<button data-lang="es" class="'+(L==='es'?'on':'')+'">ES</button>'
     +'</div>'
     +(NOCHECKOUT_PAGES.indexOf(document.body.dataset.page)>=0?'':'<button type="button" class="btn btn-gold btn-sm js-book" data-name="" data-price="0" data-unit="person" data-en="Book Now" data-es="Reservar">'+(L==='es'?'Reservar':'Book Now')+'</button>')   // /saldo, /inscripcion y /baja: sin checkout
     +'<button class="nav-toggle" id="navToggle" aria-label="Menu"><span></span><span></span><span></span></button>'
   +'</div>'
  +'</div>';

  el.querySelectorAll('[data-lang]').forEach(b=>b.addEventListener('click',()=>setLang(b.dataset.lang)));
  const nav=el.querySelector('#nav'), tog=el.querySelector('#navToggle');
  tog.addEventListener('click',()=>nav.classList.toggle('open'));
  nav.querySelectorAll('a').forEach(a=>a.addEventListener('click',()=>nav.classList.remove('open')));
}
function buildFooter(){
  const el=document.getElementById('site-footer'); if(!el) return;
  const m=S.meta;
  el.innerHTML=
  '<div class="wrap">'
   +'<div id="signupFooter"></div>'   // bloque de inscripción a promociones (lo pinta signup.js)
   +'<div class="footer-top">'
     +'<div class="footer-brand">'
       +'<img src="'+logoSrc()+'" alt="Galápagos Hook Adventure">'
       +'<p data-en="Local operators in San Cristóbal, Galápagos. Ocean tours, sport fishing and authentic island experiences." data-es="Operadores locales en San Cristóbal, Galápagos. Tours oceánicos, pesca deportiva y experiencias isleñas auténticas."></p>'
       +'<p class="h-script" style="font-size:26px;margin-top:14px">'+t(m.slogan)+'</p>'
     +'</div>'
     +'<div class="footer-col"><h4 data-en="Explore" data-es="Explorar"></h4><ul>'
       + NAV.slice(1).map(n=>'<li><a href="'+n.href+'" data-en="'+n.en+'" data-es="'+n.es+'">'+(L==='es'?n.es:n.en)+'</a></li>').join('')
     +'</ul></div>'
     +'<div class="footer-col"><h4 data-en="Company" data-es="Empresa"></h4><ul>'
       +'<li><a href="about.html" data-en="Our Story" data-es="Nuestra Historia"></a></li>'
       +'<li><a href="conservation.html" data-en="Conservation" data-es="Conservación"></a></li>'
       +'<li><a href="contact.html" data-en="Contact" data-es="Contacto"></a></li>'
       +'<li><a href="admin.html" data-en="Admin" data-es="Admin"></a></li>'
     +'</ul></div>'
     +'<div class="footer-col"><h4 data-en="Get in touch" data-es="Contáctanos"></h4><ul class="footer-contact">'
       +'<li>'+svg('pin')+'<span><b style="display:block;font-weight:700;color:var(--gold-soft);font-family:var(--body);font-size:11px;letter-spacing:.1em;text-transform:uppercase;margin-bottom:2px" data-en="Main office · USA" data-es="Domicilio principal · EE. UU.">Main office · USA</b>'+t(m.addressUs)+'</span></li>'
       +'<li>'+svg('pin')+'<span><b style="display:block;font-weight:700;color:var(--gold-soft);font-family:var(--body);font-size:11px;letter-spacing:.1em;text-transform:uppercase;margin-bottom:2px" data-en="Galápagos operations" data-es="Operaciones en Galápagos">Galápagos operations</b>'+t(m.address)+'</span></li>'
       +'<li>'+svg('phone')+'<span>'+m.phone+'</span></li>'
       +'<li>'+svg('mail')+'<span>'+m.email+'</span></li>'
       +'<li>'+svg('clock')+'<span>'+t(m.hours)+'</span></li>'
     +'</ul></div>'
   +'</div>'
   +'<div class="footer-bottom">'
     +'<span>© '+new Date().getFullYear()+' Galápagos Hook Adventure. '+(L==='es'?'Todos los derechos reservados.':'All rights reserved.')+'</span>'
     +'<div class="footer-legal">'
       +'<a href="security-policy.html" data-en="Privacy &amp; Security" data-es="Privacidad y Seguridad">Privacy &amp; Security</a>'
       +'<a href="terms.html" data-en="Terms &amp; Conditions" data-es="Términos y Condiciones">Terms &amp; Conditions</a>'
       +'<a href="legal.html" data-en="Legal" data-es="Legal">Legal</a>'
     +'</div>'
     +'<div class="socials">'
       +'<a href="https://instagram.com/'+m.instagram+'" target="_blank" rel="noopener" aria-label="Instagram @'+m.instagram+'" title="Instagram @'+m.instagram+'">'+svg('insta')+'</a>'
       +'<a href="https://tiktok.com/@'+m.tiktok+'" target="_blank" rel="noopener" aria-label="TikTok @'+m.tiktok+'" title="TikTok @'+m.tiktok+'">'+svg('tiktok')+'</a>'
       +(m.facebook?'<a href="'+m.facebook+'" target="_blank" rel="noopener" aria-label="Facebook" title="Facebook">'+svg('fb')+'</a>':'')
       +'<a href="'+waLink('')+'" target="_blank" rel="noopener" aria-label="WhatsApp">'+svg('wa')+'</a>'
     +'</div>'
   +'</div>'
   +'<div class="footer-credits"><div class="credit-badge"><img src="assets/img/loan-ix-logo.png" alt="Loan-IX Softworks"></div><span data-en="Powered &amp; Owned by Loan-IX" data-es="Desarrollado y propiedad de Loan-IX">Powered &amp; Owned by Loan-IX</span></div>'
  +'</div>';
}
function buildWhatsAppFloat(){
  if(document.querySelector('.wa-float')) return;
  const a=document.createElement('a');
  a.className='wa-float'; a.target='_blank'; a.rel='noopener'; a.setAttribute('aria-label','WhatsApp');
  a.href=waLink(L==='es'?'¡Hola Galápagos Hook! Me gustaría más información.':'Hi Galápagos Hook! I would love more information.');
  a.innerHTML=svg('wa');
  document.body.appendChild(a);
}

/* ---------------- HEADER SCROLL ---------------- */
function initHeaderScroll(){
  const h=document.getElementById('site-header'); if(!h) return;
  const hasHero=!!document.querySelector('.hero,.pagehero');
  const on=()=>{ h.classList.toggle('scrolled', window.scrollY>40 || !hasHero); };
  on(); window.addEventListener('scroll',on,{passive:true});
}

/* ---------------- HERO SLIDESHOW ---------------- */
let heroTimer;
function renderHero(){
  const box=document.getElementById('heroSlides'); if(!box) return;
  box.innerHTML=S.hero.slides.map((src,k)=>'<div class="hero-slide'+(k===0?' on':'')+'" style="background-image:url('+src+')"></div>').join('');
  const slides=[...box.children]; const dotsWrap=document.getElementById('heroDots');
  let i=0;
  if(dotsWrap){ dotsWrap.innerHTML=slides.map((_,k)=>'<button aria-label="slide '+(k+1)+'"></button>').join(''); }
  const dots=dotsWrap?[...dotsWrap.children]:[];
  function show(n){ slides.forEach((s,k)=>s.classList.toggle('on',k===n)); dots.forEach((d,k)=>d.classList.toggle('on',k===n)); i=n; }
  dots.forEach((d,k)=>d.addEventListener('click',()=>{show(k);reset();}));
  show(0);
  function reset(){ clearInterval(heroTimer); heroTimer=setInterval(()=>show((i+1)%slides.length),5200); }
  if(slides.length>1) reset();
}

/* ---------------- GENERIC SLIDESHOW (fishing reel etc) ---------------- */
function initReels(){
  document.querySelectorAll('[data-reel]').forEach(box=>{
    const slides=[...box.children]; if(slides.length<2){ if(slides[0])slides[0].classList.add('on'); return; }
    let i=0; slides.forEach((s,k)=>s.classList.toggle('on',k===0));
    setInterval(()=>{ slides[i].classList.remove('on'); i=(i+1)%slides.length; slides[i].classList.add('on'); }, 4200);
  });
}

/* ---------------- TRIP CARD CAROUSELS (sport fishing) ---------------- */
let tripCarTimers=[];
function initTripCarousels(){
  tripCarTimers.forEach(clearInterval); tripCarTimers=[];
  document.querySelectorAll('[data-trip-car]').forEach((box,idx)=>{
    const slides=[...box.querySelectorAll('.trip-car-slide')];
    const dots=[...box.querySelectorAll('.trip-car-dots span')];
    if(slides.length<2) return;
    let i=0;
    const go=n=>{ slides.forEach((s,k)=>s.classList.toggle('on',k===n)); dots.forEach((d,k)=>d.classList.toggle('on',k===n)); i=n; };
    dots.forEach((d,k)=>d.addEventListener('click',()=>go(k)));
    // stagger start so the three cards aren't in lockstep
    setTimeout(()=>{ tripCarTimers.push(setInterval(()=>go((i+1)%slides.length), 3600)); }, idx*1200);
  });
}

/* ---------------- REVEAL ---------------- */
let io;
function initReveal(){
  if(!('IntersectionObserver' in window)){ document.querySelectorAll('.reveal').forEach(e=>e.classList.add('in')); return; }
  io=new IntersectionObserver((ents)=>{ ents.forEach(e=>{ if(e.isIntersecting){ e.target.classList.add('in'); io.unobserve(e.target);} }); },{threshold:.12,rootMargin:'0px 0px -8% 0px'});
  observeReveals();
  // failsafe: never leave content permanently hidden
  setTimeout(()=>document.querySelectorAll('.reveal:not(.in)').forEach(e=>{ var r=e.getBoundingClientRect(); if(r.top < window.innerHeight*1.1) e.classList.add('in'); }),2600);
}
function observeReveals(){ if(io) document.querySelectorAll('.reveal:not(.in)').forEach(e=>io.observe(e)); }

/* ====================================================
   RENDERERS
   ==================================================== */
function renderTrust(){
  const el=document.getElementById('trustStrip'); if(!el) return;
  const ic=['user','check','shield','boat','pin'];
  el.innerHTML='<div class="wrap">'+S.trust.map((x,k)=>'<div class="trust-item">'+svg(ic[k]||'pin')+'<b>'+t(x)+'</b></div>').join('')+'</div>';
}

function detailBtn(type, id, cls, label){
  return '<button type="button" class="'+cls+' js-detail" data-type="'+type+'" data-id="'+esc(id)+'">'+label+'</button>';
}
function tourCard(tr){
  const quote = !tr.price;
  const hasDetail = !!(window.GHA_DETAILS && GHA_DETAILS.tours && GHA_DETAILS.tours[tr.id]);
  /* Sin foto real del lugar → panel neutro con el nombre (nunca la foto de otro sitio). */
  const isl = tr.img ? null : (S.tourIslands||[]).find(function(x){ return x.id===tr.island; });
  const media = tr.img
    ? '<img src="'+tr.img+'" alt="'+t(tr.name)+'" loading="lazy">'
    : '<div class="tcard-noimg" role="img" aria-label="'+esc(t(tr.name))+'"><b>'+t(tr.name)+'</b>'+(isl?'<small>'+t(isl)+'</small>':'')+'</div>';
  return '<article class="tcard reveal" data-cat="'+tr.cat+'" data-island="'+esc(tr.island||'')+'">'
    +'<div class="tcard-media'+(hasDetail?' js-detail':'')+'"'+(hasDetail?' data-type="tour" data-id="'+esc(tr.id)+'"':'')+'>'+media+'<span class="tcard-tag">'+t(tr.tag)+'</span></div>'
    +'<div class="tcard-body">'
      +'<h3>'+t(tr.name)+'</h3>'
      +(tr.duration?'<div class="tcard-meta"><span>'+svg('clock')+t(tr.duration)+'</span></div>':'')
      +'<p>'+t(tr.blurb)+'</p>'
      +(tr.note?'<div class="tcard-note">'+svg('boat')+'<span><b>'+t(tr.note.title)+'.</b> '+t(tr.note.short)+'</span></div>':'')
      +'<div class="tcard-foot">'
        +'<div class="price'+(quote?' quote':'')+'">'+(quote
            ? '<small>'+ (L==='es'?'Precio':'Price') +'</small><b>'+t(tr.priceLabel)+'</b>'
            : '<small>'+ (L==='es'?'Precio':'Price') +'</small><b>'+money(tr.price)+' <em>'+t(tr.priceLabel)+'</em></b>')+'</div>'
        +'<div class="tcard-btns">'
          +(hasDetail?detailBtn('tour', tr.id, 'btn btn-ghost btn-sm', (L==='es'?'Ver más':'More info')):'')
          +bookBtn(t(tr.name), tr.price, 'person', 'btn '+(quote?'btn-ink':'btn-ink')+' btn-sm', quote?(L==='es'?'Cotizar':'Get Quote'):(L==='es'?'Reservar':'Book'), 1, tr.id)
        +'</div>'
      +'</div>'
    +'</div>'
  +'</article>';
}
function bookMsg(name){ return (L==='es'?'¡Hola! Me interesa el tour "':'Hi! I\'m interested in the "')+name+(L==='es'?'". ¿Me dan más información?':'" tour. Could you tell me more?'); }

/* ====================================================
   BOOKING / CHECKOUT  (choose dates + pay by card)
   ==================================================== */
function esc(s){ return String(s==null?'':s).replace(/"/g,'&quot;'); }
function bookBtn(name, price, unit, cls, label, min, tourId){
  return '<button type="button" class="'+cls+' js-book" data-name="'+esc(name)+'" data-price="'+(price||0)+'" data-unit="'+unit+'" data-min="'+(min||1)+'" data-tour-id="'+esc(tourId||'')+'">'+label+'</button>';
}
/* ===== Checkout de PAQUETES ACTIVO. La contención temporal (bug de display
   100x del total del modal) se resolvió: pricing-preview y create-payment-intent
   coinciden y el total se muestra en dólares (÷100 una sola vez). Precios
   canónicos 2026 vigentes. Poner en true reactivaría la contención (tarjeta con
   "Contáctenos" + guard server-side) sin afectar tours de día ni cotizaciones. */
var PKG_CHECKOUT_PAUSED = false;
/* Niveles de hotel de un paquete (2026-12-17): cada nivel (LUX / MEDIA) es
   un id propio con su precio en Supabase. Sin "tiers" = un solo nivel. */
function pkgTiers(p){ return (p && Array.isArray(p.tiers) && p.tiers.length) ? p.tiers : [{ key:'lux', id:p.id, price:p.price }]; }
function pkgTierLabel(tr){ return (S && S.pkgTiers && S.pkgTiers[tr.key]) ? t(S.pkgTiers[tr.key]) : String(tr.key||'').toUpperCase(); }
function pkgTierShort(tr){ return pkgTierLabel(tr).split(' / ')[0]; }
function pkgTierName(p, tr){ return t(p.name)+' · '+t(p.days)+(pkgTiers(p).length>1?' · '+pkgTierShort(tr):''); }
function isPackageTour(id){ return !!(S && S.packages && S.packages.some(function(p){ return pkgTiers(p).some(function(tr){ return tr.id===id; }); })); }
function bookables(){
  const PK=L==='es'?'Paquetes':'Packages', TO=L==='es'?'Tours':'Tours', FI=L==='es'?'Pesca deportiva':'Sport fishing';
  const out=[];
  if(!PKG_CHECKOUT_PAUSED) S.packages.forEach(p=>{ pkgTiers(p).forEach(tr=>{ var ps=pkgPriceState(tr.id); if(ps.state==='priced') out.push({tourId:tr.id, label:pkgTierName(p,tr), price:ps.price, unit:'person', min:(p.minGuests||2), requiresQuote:false, group:PK}); }); });
  S.tours.forEach(tr=>{ if(tr.price) out.push({tourId:tr.id, label:t(tr.name), price:tr.price, unit:'person', min:1, requiresQuote:false, group:TO}); });
  S.fishing.trips.forEach(tr=>{ if(tr.price) out.push({tourId:tr.id, label:t(tr.name), price:tr.price, unit:'boat', min:1, requiresQuote:false, group:FI}); });
  return out;
}
let bkState={tourId:'',name:'',price:0,unit:'person',min:1,requiresQuote:false};
/* Precio del servidor (pricing-preview). El navegador NUNCA decide el total:
   muestra una estimación local (bruto) al instante y la reemplaza por el
   total del servidor cuando llega. `seq` descarta respuestas fuera de orden. */
let bkPricing={seq:0, applied:null, pending:false};
let bkPromoDebounce=null;
/* Notas importantes del tour (de /api/pricing-preview). Si alguna exige
   aceptación, el botón se bloquea hasta marcar la casilla. El gate real lo
   reaplica el servidor en create-payment-intent / quote-request. */
let bkNotesState={tourId:null, notes:[], version:null, requiresAck:false};
/* ---- idempotencia del formulario (Fase 3) ---- */
let bkRequestId=null, bkFingerprint=null, bkSubmitting=false;
/* Versión del texto de la casilla opcional de promociones (debe coincidir con SIGNUP_CONSENT_VERSION del servidor). */
const MARKETING_OPTIN_VERSION='2026-12-02';
/* Bloque de depósito vigente al pagar (para el recibo si la respuesta es alreadyPaid, sin chargeCents). */
let bkRecapDep=null;
function bkUuid(){
  try{ if(window.crypto && crypto.randomUUID) return crypto.randomUUID(); }catch(e){}
  const b=new Uint8Array(16);
  try{ crypto.getRandomValues(b); }catch(e){ for(let i=0;i<16;i++) b[i]=Math.floor(Math.random()*256); }
  b[6]=(b[6]&0x0f)|0x40; b[8]=(b[8]&0x3f)|0x80;
  const h=[]; for(let i=0;i<16;i++) h.push(b[i].toString(16).padStart(2,'0'));
  return h[0]+h[1]+h[2]+h[3]+'-'+h[4]+h[5]+'-'+h[6]+h[7]+'-'+h[8]+h[9]+'-'+h[10]+h[11]+h[12]+h[13]+h[14]+h[15];
}
function bkNormEmail(e){ return String(e||'').trim().toLowerCase(); }
function bkComputeFingerprint(){
  const dt=(document.getElementById('bkDate')||{}).value||'';
  const guests=Math.max(bkState.min||1, parseInt(((document.getElementById('bkGuests')||{}).value||'1'),10));
  const email=bkNormEmail((document.getElementById('bkTravEmail')||{}).value);
  const plan=(window.GHADeposit&&GHADeposit.plan())||'full';   // cambiar de plan = nueva huella = nuevo request_id
  const optin=(document.getElementById('bkOptin')||{}).checked?1:0;   // desmarcar tras un rechazo = reserva nueva sin consentimiento
  return [bkState.tourId||'', dt, guests, email, plan, optin].join('|');
}
/* Reutiliza el request_id salvo que cambien tour/fecha/guests/email → entonces genera uno nuevo */
function bkEnsureRequestId(){
  const fp=bkComputeFingerprint();
  if(!bkRequestId || fp!==bkFingerprint){ bkRequestId=bkUuid(); bkFingerprint=fp; }
  return bkRequestId;
}
function bkResetRequestId(){ bkRequestId=null; bkFingerprint=null; }
function fmtDate(s){ if(!s) return '—'; const d=new Date(s+'T00:00'); return d.toLocaleDateString(L==='es'?'es-ES':'en-US',{weekday:'short',day:'numeric',month:'short',year:'numeric'}); }
function money2(n){ return '$'+Number(n).toLocaleString('en-US'); }

/* Foco de las ventanas (ficha y reserva): no se sale con Tab mientras están
   abiertas y vuelve al botón que las abrió al cerrar. */
function modalOpen(d){ d._back=document.activeElement; d.classList.add('open'); document.documentElement.style.overflow='hidden'; }
function modalClose(d){
  document.documentElement.style.overflow='';
  if(!d || !d.classList.contains('open')) return;
  d.classList.remove('open');
  if(d._back && d._back.isConnected && d._back.focus) d._back.focus({preventScroll:true});
  d._back=null;
}
function modalKeys(d, close){
  document.addEventListener('keydown',e=>{
    if(!d.classList.contains('open')) return;
    if(e.key==='Escape'){ close(); return; }
    if(e.key!=='Tab') return;
    const f=[].filter.call(d.querySelectorAll('a[href],button:not([disabled]),input:not([disabled]),select:not([disabled]),textarea:not([disabled]),summary,iframe'), x=>x.tabIndex>=0 && x.getClientRects().length);
    if(!f.length) return;
    const first=f[0], last=f[f.length-1], inside=d.contains(document.activeElement);
    if(e.shiftKey && (!inside || document.activeElement===first)){ e.preventDefault(); last.focus(); }
    else if(!e.shiftKey && (!inside || document.activeElement===last)){ e.preventDefault(); first.focus(); }
  });
}
function buildBookingModal(){
  if(document.getElementById('bkDrop')) return;
  const d=document.createElement('div'); d.className='bkdrop'; d.id='bkDrop';
  d.innerHTML=
   '<div class="bkmodal" role="dialog" aria-modal="true" aria-label="Booking">'
   +'<button class="bk-close" id="bkClose" aria-label="Close">&times;</button>'
   // Marca oficial Hook Adventure: logo en la esquina superior izquierda +
   // marca de agua de fondo. Ambos decorativos (aria-hidden) y sin capturar
   // clics; la marca de agua va DETRÁS del contenido (z-index inferior).
   +'<div class="brand-badge" aria-hidden="true"><img src="'+logoSrc()+'" alt=""></div>'
   +'<div class="brand-watermark" aria-hidden="true"><img src="'+logoSrc()+'" alt=""></div>'
   +'<div class="bk-grid" id="bkGrid">'
     +'<aside class="bk-summary">'
       +'<p class="eyebrow" id="bkEyebrow">Your booking</p>'
       +'<h3 id="bkSumName">—</h3>'
       +'<div class="bk-line"><span id="bkL1">Travel date</span><b id="bkSumDate">—</b></div>'
       +'<div class="bk-line" id="bkSumGuestsRow"><span id="bkL2">Guests</span><b id="bkSumGuests">—</b></div>'
       +'<div class="bk-line"><span id="bkL3">Price</span><b id="bkSumPrice">—</b></div>'
       +'<div class="bk-line bk-promo" id="bkPromoRow" style="display:none"><span id="bkPromoLab">Discount</span><b id="bkSumPromo">—</b></div>'
       +'<div class="bk-total"><span id="bkL4">Total</span><b id="bkSumTotal">—</b></div>'
       +'<ul class="bk-trust">'
         +'<li>'+svg('shield')+'<span id="bkT1">Secure checkout</span></li>'
         +'<li>'+svg('check')+'<span id="bkT2">Free cancellation more than 15 days before</span></li>'
         +'<li>'+svg('user')+'<span id="bkT3">Hosted by a local family</span></li>'
       +'</ul>'
     +'</aside>'
     +'<form class="bk-form" id="bkForm" novalidate>'
       +'<div class="field" id="bkSelectWrap" style="display:none"><label id="bkLabExp">Experience</label><select id="bkSelect"></select></div>'
       +'<div class="form-row">'
         +'<div class="field"><label id="bkLabName">Full name</label><input id="bkTravName" required></div>'
         +'<div class="field"><label id="bkLabEmail">Email</label><input type="email" id="bkTravEmail" required></div>'
       +'</div>'
       +'<div class="form-row">'
         +'<div class="field"><label id="bkLabDate">Travel date</label><input type="date" id="bkDate" required></div>'
         +'<div class="field" id="bkGuestsWrap"><label id="bkLabGuests">Guests</label><input type="number" id="bkGuests" min="1" max="20" value="2"></div>'
       +'</div>'
       +'<div class="field" id="bkPromoWrap"><label id="bkLabPromo">Discount code (optional)</label><input id="bkPromoInput" autocomplete="off" maxlength="30" style="text-transform:uppercase"><small class="bk-sub-hint" id="bkPromoHint" style="display:none"></small><div class="bf-suggest" id="bkPromoSuggest" style="display:none"></div></div>'
       +'<div class="bk-notes" id="bkNotes" style="display:none"></div>'
       +'<div class="bk-pay" id="bkPay">'
         +'<h4 id="bkPayTitle">'+svg('shield')+'Payment</h4>'
         +'<div class="bk-cards"><span>VISA</span><span>Mastercard</span><span>Amex</span></div>'
         +'<div class="field"><label id="bkLabCardName">Cardholder name</label><input id="bkCardName" autocomplete="cc-name"></div>'
         // Stripe Elements individuales (mismos huecos/estilo que los inputs). Los datos de tarjeta viven solo en los iframes de Stripe.
         +'<div class="field"><label id="bkLabCardNum">Card number</label><div id="bkCardNumber" class="stripe-field"></div></div>'
         +'<div class="form-row">'
           +'<div class="field"><label id="bkLabExp2">Expiry</label><div id="bkCardExpiry" class="stripe-field"></div></div>'
           +'<div class="field"><label>CVC</label><div id="bkCardCvc" class="stripe-field"></div></div>'
         +'</div>'
         +'<div class="field"><label id="bkLabZip">Billing ZIP / Postal code</label><input id="bkZip" autocomplete="postal-code"></div>'
       +'</div>'
       +'<div class="field" id="bkMsgWrap" style="display:none"><label id="bkLabMsg">Your message</label><textarea id="bkMsg"></textarea></div>'
       // Política de cancelación ANTES de cobrar (Fla. Stat. 559.9335(10); LODC Ecuador: información veraz).
       // Opción de depósito del 30 % (la pinta GHADeposit con el bloque `deposit` de pricing-preview).
       +'<div class="bk-plan" id="bkPlan" style="display:none"></div>'
       // Opcional y SIN marcar: promociones por correo (inscripción confirmada tras el pago). Nunca bloquea el pago.
       +'<label class="bk-note-ack bk-optin" id="bkOptinWrap"><input type="checkbox" id="bkOptin"> <span id="bkOptinText"></span></label>'
       +'<p class="bk-policy" id="bkPolicy"></p>'
       +'<button type="submit" class="btn btn-gold btn-block" id="bkPayBtn" style="margin-top:6px">Pay</button>'
       +'<p class="bk-secure" id="bkSecure"></p>'
     +'</form>'
   +'</div>'
   +'<div class="bk-success" id="bkSuccess">'
     +'<div class="tick">'+svg('check')+'</div>'
     +'<h3 id="bkSucTitle">Booking confirmed!</h3>'
     +'<p id="bkSucMsg" class="lead" style="margin:0 auto;max-width:44ch;color:var(--ink-soft)"></p>'
     +'<div class="bk-recap" id="bkRecap"></div>'
     +'<button class="btn btn-ink" id="bkDone">Done</button>'
   +'</div>'
   +'</div>';
  document.body.appendChild(d);

  d.addEventListener('click',e=>{ if(e.target===d) closeBooking(); });
  d.querySelector('#bkClose').addEventListener('click',closeBooking);
  d.querySelector('#bkDone').addEventListener('click',closeBooking);
  d.querySelector('#bkGuests').addEventListener('input',function(){ updateBkSummary(); refreshPricing(); });
  d.querySelector('#bkPromoInput').addEventListener('input',function(){
    clearTimeout(bkPromoDebounce); bkPromoDebounce=setTimeout(refreshPricing,400);
  });
  /* "Aplicar" de la sugerencia Black Friday: pone el código y recalcula. */
  d.querySelector('#bkPromoSuggest').addEventListener('click',function(e){
    const b=e.target.closest('.bf-sg-apply'); if(!b) return;
    const inp=document.getElementById('bkPromoInput'); inp.value=b.dataset.code;
    clearTimeout(bkPromoDebounce); updateBkSummary(); refreshPricing();
  });
  d.querySelector('#bkDate').addEventListener('change',function(){ updateBkSummary(); refreshPricing(); });
  if(window.GHADeposit) GHADeposit.onChange(updateBkSummary);   // plan o casilla de aceptación cambiaron
  // Los campos de tarjeta son Stripe Elements — formateo/validación los maneja Stripe (ver setupPaymentFields).
  d.querySelector('#bkForm').addEventListener('submit',e=>{ e.preventDefault(); submitBooking(); });
  modalKeys(d, closeBooking);
}
function applyBookingLang(){
  const es=L==='es'; const set=(id,txt)=>{ const el=document.getElementById(id); if(el) el.textContent=txt; };
  set('bkEyebrow', es?'Tu reserva':'Your booking');
  set('bkL1', es?'Fecha de viaje':'Travel date'); set('bkL2', es?'Viajeros':'Guests'); set('bkL3', es?'Precio':'Price'); set('bkL4', es?'Total':'Total');
  set('bkT1', es?'Pago seguro':'Secure checkout'); set('bkT2', es?('Cancelación gratis con más de '+(S.meta.cancelDays||15)+' días de anticipación'):('Free cancellation more than '+(S.meta.cancelDays||15)+' days before')); set('bkT3', es?'Atendido por una familia local':'Hosted by a local family');
  set('bkLabExp', es?'Experiencia':'Experience'); set('bkLabName', es?'Nombre completo':'Full name'); set('bkLabEmail', es?'Correo':'Email');
  set('bkLabDate', es?'Fecha de viaje':'Travel date'); set('bkLabGuests', es?'Viajeros':'Guests');
  set('bkLabPromo', es?'Código de descuento (opcional)':'Discount code (optional)');
  if(S.pkgPromo&&S.pkgPromo.summary) set('bkPromoLab', t(S.pkgPromo.summary));
  set('bkLabCardName', es?'Nombre en la tarjeta':'Cardholder name'); set('bkLabCardNum', es?'Número de tarjeta':'Card number'); set('bkLabExp2', es?'Vencimiento':'Expiry'); set('bkLabZip', es?'Código postal de facturación':'Billing ZIP / Postal code');
  set('bkLabMsg', es?'Tu mensaje':'Your message');
  { const oo=S.signup&&S.signup.checkoutOptin; set('bkOptinText', oo?(oo[L]||oo.en||''):''); }
  const pt=document.getElementById('bkPayTitle'); if(pt) pt.innerHTML=svg('shield')+(es?'Pago':'Payment');
  set('bkSecure', es?'🔒 Pago seguro · procesado por Stripe':'🔒 Secure checkout · powered by Stripe');
  const cd=S.meta.cancelDays||15, pol=document.getElementById('bkPolicy');
  if(pol) pol.innerHTML=es
    ?('Cancelación con más de '+cd+' días de anticipación: reembolso del 100%. Con '+cd+' días o menos: <b>sin reembolso</b>. Al reservar aceptas los <a href="terms.html" target="_blank" rel="noopener">Términos y Condiciones</a>.')
    :('Cancel more than '+cd+' days before: 100% refund. '+cd+' days or less: <b>no refund</b>. By booking you accept the <a href="terms.html" target="_blank" rel="noopener">Terms &amp; Conditions</a>.');
  const t2=document.getElementById('bkT2');
  bkPolicyOrig={pol:pol?pol.innerHTML:'', t2:t2?t2.textContent:''};   // textos de pago completo, para restaurarlos tal cual
  renderBkNotes();   // relocaliza cabecera y casilla de notas
}
/* Con depósito, la política y la insignia lateral deben decir la regla del depósito (no la de 15 días). */
let bkPolicyOrig=null;
function setBkPolicy(dep){
  const pol=document.getElementById('bkPolicy'), t2=document.getElementById('bkT2'); if(!pol||!t2) return;
  if(dep && window.GHADeposit){
    const G=GHADeposit, es=L==='es';
    const terms=es?' Al reservar aceptas los <a href="terms.html" target="_blank" rel="noopener">Términos y Condiciones</a>.':' By booking you accept the <a href="terms.html" target="_blank" rel="noopener">Terms &amp; Conditions</a>.';
    pol.innerHTML=G.fill(G.tx(S,'policyBox',L),{refund:G.date(dep.depositRefundableUntil,L)})+terms;
    t2.textContent=G.tx(S,'badgeDeposit',L);
  } else if(bkPolicyOrig){ pol.innerHTML=bkPolicyOrig.pol; t2.textContent=bkPolicyOrig.t2; }
}
/* Renderiza las notas importantes activas del tour y, si corresponde, la
   casilla obligatoria de aceptación (conserva su estado al re-renderizar). */
function renderBkNotes(){
  const box=document.getElementById('bkNotes'); if(!box) return;
  const es=L==='es';
  const notes=bkNotesState.notes||[];
  if(!notes.length){ box.style.display='none'; box.innerHTML=''; return; }
  const prev=document.getElementById('bkNotesAck'); const wasChecked=!!(prev&&prev.checked);
  let html='<div class="bk-notes-head">'+(es?'Notas importantes':'Important notes')+'</div>';
  notes.forEach(function(n){
    const title=es?(n.title_es||n.title_en):(n.title_en||n.title_es);
    const content=es?(n.content_es||n.content_en):(n.content_en||n.content_es);
    html+='<div class="bk-note">'+(title?'<b>'+esc(title)+'</b>':'')+'<p>'+esc(content||'').replace(/\n/g,'<br>')+'</p></div>';
  });
  if(bkNotesState.requiresAck){
    html+='<label class="bk-note-ack"><input type="checkbox" id="bkNotesAck"'+(wasChecked?' checked':'')+'> <span>'
      +(es?'He leído y acepto las notas importantes.':'I have read and accept the important notes.')+'</span></label>';
  }
  box.innerHTML=html; box.style.display='';
  const cb=document.getElementById('bkNotesAck'); if(cb) cb.addEventListener('change', updateBkSummary);
}
function updateBkSummary(){
  if(!document.getElementById('bkDrop')) return;
  const es=L==='es';
  const guests=Math.max(bkState.min||1, parseInt((document.getElementById('bkGuests').value||'1'),10));
  const request=!(bkState.price>0);
  const tot=bkTotal(guests);
  const gi=document.getElementById('bkGuests'); if(document.activeElement!==gi && parseInt(gi.value||'0',10)!==guests) gi.value=guests;
  document.getElementById('bkSumName').textContent=bkState.name||'—';
  document.getElementById('bkSumDate').textContent=fmtDate(document.getElementById('bkDate').value);
  document.getElementById('bkSumGuests').textContent=guests;
  document.getElementById('bkSumPrice').textContent= request?(es?'A cotizar':'Custom quote'):(money2(bkState.price)+(bkState.unit==='person'?(es?' /persona':' /person'):(es?' /bote':' /boat')));
  /* Total del servidor si ya llegó y coincide con tour+pax; si no, estimación
     local (bruto). El descuento y su etiqueta vienen del servidor. */
  const sp=(bkPricing.applied&&bkPricing.applied.tourId===bkState.tourId&&bkPricing.applied.guests===guests)?bkPricing.applied:null;
  /* UNIDADES: bkPricing.applied.amount/discount vienen del servidor (pricing-preview)
     en CENTAVOS → se convierten a dólares UNA sola vez (÷100) para mostrarlos.
     tot.gross ya está en dólares (estimación local base×pax): NO se divide.
     El cobro real lo fija el servidor (create-payment-intent); esto es solo display. */
  const amount= request?0:(sp?sp.amount/100:tot.gross);
  const discount= sp?sp.discount/100:0;
  const promoRow=document.getElementById('bkPromoRow');
  if(promoRow){
    const show=!request&&discount>0;
    promoRow.style.display=show?'':'none';
    if(show){ document.getElementById('bkSumPromo').textContent='−'+money2(discount); const lab=document.getElementById('bkPromoLab'); if(lab) lab.textContent=(sp&&sp.label)?sp.label:(es?'Descuento':'Discount'); }
  }
  document.getElementById('bkSumTotal').textContent= request?'—':money2(amount);
  document.getElementById('bkPay').style.display=request?'none':'';
  document.getElementById('bkMsgWrap').style.display=request?'':'none';
  { const ow=document.getElementById('bkOptinWrap'); if(ow) ow.style.display=request?'none':''; }   // nunca en cotizaciones
  document.getElementById('bkSecure').style.display=request?'none':'';
  const promoWrap=document.getElementById('bkPromoWrap');
  if(promoWrap){
    /* También en solicitudes (p. ej. la expedición de 8 días): el código se
       valida en el servidor y el equipo lo aplica al cotizar. */
    promoWrap.style.display='';
    const promoInput=document.getElementById('bkPromoInput'), hint=document.getElementById('bkPromoHint');
    const typedCode=promoInput?promoInput.value.trim():'';
    if(hint){
      const invalid=!!typedCode&&!!bkPricing.codeInvalid;
      const qd=(request&&typedCode&&!invalid)?bkPricing.quoteDiscount:null;
      hint.style.display=(invalid||qd)?'':'none';
      if(invalid) hint.textContent=es?'Código no válido para esta experiencia.':'That code is not valid for this experience.';
      else if(qd) hint.textContent=es?('Código '+qd.code+' aplicado: '+qd.percent+'% de descuento en tu cotización.'):('Code '+qd.code+' applied: '+qd.percent+'% off your quote.');
    }
    /* Black Friday: sugiere el código de esta experiencia (se apaga sola al vencer). */
    const sug=document.getElementById('bkPromoSuggest');
    if(sug){
      const pc=(window.GHAPromo&&S.promo)?GHAPromo.codeFor(S.promo, bkState.tourId):null;
      const showSug=!!pc && typedCode.toUpperCase()!==pc.code;
      sug.style.display=showSug?'':'none';
      if(showSug) sug.innerHTML='<span class="bf-sg-badge">'+esc((S.promo.badge&&(S.promo.badge[L]||S.promo.badge.en))||'Promo')+'</span><span>'
        +(es?('Usa <b>'+esc(pc.code)+'</b> y ahorra '+pc.pct+'% · viaja hasta el 31 dic 2027'):('Use <b>'+esc(pc.code)+'</b> to save '+pc.pct+'% · travel through Dec 31, 2027'))
        +'</span><button type="button" class="bf-sg-apply" data-code="'+esc(pc.code)+'">'+(es?'Aplicar':'Apply')+'</button>';
    }
  }
  document.getElementById('bkSumGuestsRow').style.display=bkState.unit==='boat'?'none':'';
  const dep=request?null:bkCurrentDeposit(sp, document.getElementById('bkDate').value);
  renderBkPlan(dep);   // si ya no es elegible, GHADeposit vuelve a 'full' y borra la aceptación
  const depPlan=!!(dep&&dep.eligible&&window.GHADeposit&&GHADeposit.plan()==='deposit');
  setBkPolicy(depPlan?dep:null);
  const pb=document.getElementById('bkPayBtn'); pb.disabled=false; if(pb.dataset.idle) delete pb.dataset.idle;
  /* El botón muestra lo que se cobra HOY: el depósito si el plan es 'deposit', el total si no. */
  pb.textContent= request?(es?'Enviar solicitud':'Send request'):((es?'Pagar ':'Pay ')+(depPlan?GHADeposit.money(dep.depositCents):money2(amount)));
  /* Gate de notas: si exige aceptación y la casilla no está marcada, se bloquea. */
  if(bkNotesState.requiresAck){ const cb=document.getElementById('bkNotesAck'); if(!cb||!cb.checked) pb.disabled=true; }
  /* Gate del depósito: sin la casilla de aceptación marcada no se puede pagar el 30 %. */
  if(depPlan && !GHADeposit.ack()) pb.disabled=true;
}
/* Bloque `deposit` del servidor para ESTA fecha (si cambió la fecha, aún no vale). */
function bkCurrentDeposit(sp, dt){ return (sp && sp.date===dt && sp.deposit)?sp.deposit:null; }
function renderBkPlan(dep){ const el=document.getElementById('bkPlan'); if(el&&window.GHADeposit) GHADeposit.render(el, dep, L, S); }
/* Bruto local para la estimación inmediata (base × pax). Los descuentos ya
   NO viven en el frontend: los calcula el servidor con reglas configurables
   (/api/pricing-preview). El antiguo −20 % fijo se retiró. */
function bkTotal(guests){
  const gross=bkState.unit==='person'?bkState.price*guests:bkState.price;
  return { gross:gross };
}
/* Pide el precio autorizado al servidor. Descarta respuestas viejas (seq) y,
   si falla la red, deja la estimación local (el cobro real lo fija igualmente
   create-payment-intent en el servidor). */
/* Llama a pricing-preview para TODOS los tours: en pagables trae precio+notas;
   en cotización trae 400 QUOTE_REQUIRED pero con las notas en el cuerpo. */
function refreshPricing(){
  const guests=Math.max(bkState.min||1, parseInt(((document.getElementById('bkGuests')||{}).value||'1'),10));
  const tourId=bkState.tourId; const mySeq=++bkPricing.seq;
  const promoEl=document.getElementById('bkPromoInput');
  const code=promoEl?promoEl.value.trim():'';
  const reqBody={tour_id:tourId, guests:guests}; if(code) reqBody.discount_code=code;
  const bdt=(document.getElementById('bkDate')||{}).value||'';
  if(/^\d{4}-\d{2}-\d{2}$/.test(bdt)) reqBody.booking_date=bdt;   // el servidor decide si hay depósito
  bkPricing.pending=true;
  bkPost('/api/pricing-preview',reqBody).then(function(r){
    if(mySeq!==bkPricing.seq) return;                 // respuesta fuera de orden → ignorar
    bkPricing.pending=false;
    const data=(r&&r.data)||{};
    bkPricing.codeInvalid=!!(code && data.codeInvalid);
    bkPricing.quoteDiscount=(code && data.quoteDiscount && data.quoteDiscount.code)?data.quoteDiscount:null;
    /* Notas: vienen tanto en 200 (pagable) como en 400 QUOTE_REQUIRED. */
    if(data && (Array.isArray(data.notes) || data.notesVersion!=null)){
      bkNotesState={tourId:tourId, notes:data.notes||[], version:data.notesVersion||null, requiresAck:!!data.requiresAcknowledgement};
      renderBkNotes();
    } else if(tourId!==bkNotesState.tourId){
      bkNotesState={tourId:tourId, notes:[], version:null, requiresAck:false}; renderBkNotes();
    }
    if(r&&r.ok&&typeof data.amountCents==='number'){
      bkPricing.applied={tourId:tourId, guests:guests, gross:data.grossAmountCents, discount:data.discountCents, amount:data.amountCents, label:data.discountLabel, date:bdt, deposit:(data.deposit&&typeof data.deposit==='object')?data.deposit:null};
    } else { bkPricing.applied=null; }
    updateBkSummary();
  }).catch(function(){ if(mySeq!==bkPricing.seq) return; bkPricing.pending=false; bkPricing.applied=null; updateBkSummary(); });
}
function openBooking(opts){
  /* /saldo (pago del saldo) usa los mismos Stripe Elements: el checkout nunca debe abrirse ahí. */
  if(NOCHECKOUT_PAGES.indexOf(document.body.dataset.page)>=0) return;
  /* HOTFIX contención: no abrir checkout de paquetes mientras el precio se estabiliza. */
  if(PKG_CHECKOUT_PAUSED && isPackageTour(opts&&opts.tourId)){
    if(window.GHA&&GHA.toast) GHA.toast(L==='es'?'Precio temporalmente no disponible. Contáctenos para completar su reserva.':'Price temporarily unavailable. Contact us to complete your reservation.');
    return;
  }
  buildBookingModal();
  const general=!opts.name;
  bkSubmitting=false; bkResetRequestId(); bkRecapDep=null; if(window.GHADeposit) GHADeposit.reset();
  { const oc=document.getElementById('bkOptin'); if(oc) oc.checked=false; }   // la casilla siempre empieza sin marcar
  if(window.GHAPayments) GHAPayments.unmount();   // re-montaje limpio en cada apertura (sin duplicados)
  bkPricing.applied=null; bkPricing.pending=false; bkPricing.codeInvalid=false; bkPricing.quoteDiscount=null;
  clearTimeout(bkPromoDebounce);
  const promoReset=document.getElementById('bkPromoInput'); if(promoReset) promoReset.value='';
  bkNotesState={tourId:null, notes:[], version:null, requiresAck:false}; renderBkNotes();
  bkState={tourId:opts.tourId||'', name:opts.name||'', price:+opts.price||0, unit:opts.unit||'person', min:+opts.min||1, requiresQuote:!(+opts.price>0)};
  document.getElementById('bkSuccess').classList.remove('show');
  document.getElementById('bkGrid').style.display='';
  const selWrap=document.getElementById('bkSelectWrap'), sel=document.getElementById('bkSelect');
  if(general){
    const items=bookables();
    let html='', lastG=null;
    items.forEach((it)=>{ if(it.group!==lastG){ if(lastG!==null)html+='</optgroup>'; html+='<optgroup label="'+it.group+'">'; lastG=it.group; } html+='<option value="'+esc(it.tourId)+'" data-tour-id="'+esc(it.tourId)+'" data-price="'+it.price+'" data-unit="'+it.unit+'" data-min="'+(it.min||1)+'">'+it.label+' — '+money2(it.price)+'</option>'; });
    if(lastG!==null)html+='</optgroup>';
    sel.innerHTML=html; selWrap.style.display='';
    const first=items[0];
    if(first) bkState={tourId:first.tourId, name:first.label, price:first.price, unit:first.unit, min:first.min||1, requiresQuote:false};
    sel.onchange=()=>{ const o=sel.selectedOptions[0]; bkState={tourId:o.dataset.tourId, name:o.textContent.split(' — ')[0], price:+o.dataset.price, unit:o.dataset.unit, min:+o.dataset.min||1, requiresQuote:!(+o.dataset.price>0)}; bkPricing.applied=null; bkPricing.codeInvalid=false; bkPricing.quoteDiscount=null; bkResetRequestId(); syncGuestsMin(); updateBkSummary(); setupPaymentFields(); refreshPricing(); };
  } else { selWrap.style.display='none'; }
  const dt=document.getElementById('bkDate'); dt.min=new Date().toISOString().slice(0,10); dt.value='';
  syncGuestsMin();
  document.getElementById('bkForm').reset(); dt.value=''; syncGuestsMin();
  applyBookingLang(); updateBkSummary(); setupPaymentFields(); refreshPricing();
  modalOpen(document.getElementById('bkDrop'));
  setTimeout(()=>{ const f=document.getElementById('bkTravName'); f&&f.focus(); },200);
}
/* Monta los Stripe Elements solo para experiencias pagables; los desmonta en cotizaciones. */
function setupPaymentFields(){
  const P=window.GHAPayments; if(!P) return;
  if(bkState.requiresQuote){ P.unmount(); return; }
  if(P.ready()) return;
  P.mount({number:'bkCardNumber', expiry:'bkCardExpiry', cvc:'bkCardCvc'}).catch(function(){ /* sin exponer detalles */ });
}
function closeBooking(){ modalClose(document.getElementById('bkDrop')); bkSubmitting=false; if(window.GHADeposit) GHADeposit.reset(); if(window.GHAPayments) GHAPayments.unmount(); }
function syncGuestsMin(){
  const g=document.getElementById('bkGuests'); if(!g) return;
  const min=bkState.min||1; g.min=min;
  let v=parseInt(g.value||'0',10); if(!v||v<min) v=Math.max(min,2); g.value=v;
}
/* Las reservas viven ÚNICAMENTE en Supabase y los correos los envía el
   servidor con Resend. Aquí ya no se guarda nada en localStorage ni se
   envían datos del cliente a servicios de terceros desde el navegador.
   (Las antiguas recordBooking/sendNotification —GHA_MESSAGES + Formspree—
   quedaron sin uso al conectar el backend y se retiraron.) */
/* ---- estado del botón PAY (procesando) ---- */
function setPayBusy(busy){
  const btn=document.getElementById('bkPayBtn'); if(!btn) return; const es=L==='es';
  if(busy){ if(!btn.dataset.idle) btn.dataset.idle=btn.textContent; btn.disabled=true;
    btn.textContent=bkState.requiresQuote?(es?'Enviando…':'Sending…'):(es?'Procesando el pago…':'Processing payment…'); }
  else{ btn.disabled=false; if(btn.dataset.idle){ btn.textContent=btn.dataset.idle; delete btn.dataset.idle; } }
}
function bkPost(url, payload){
  return fetch(url,{method:'POST',headers:{'Content-Type':'application/json',Accept:'application/json'},body:JSON.stringify(payload)})
    .then(function(res){ return res.json().catch(function(){return {};}).then(function(data){ return {ok:res.ok,status:res.status,data:data}; }); });
}
function bkErrorMessage(code, es){
  switch(code){
    case 'PAYMENT_ATTEMPT_CANCELED': return es?'Ese intento se canceló. Vuelve a intentarlo.':'That attempt was canceled. Please try again.';
    case 'PAYMENT_ATTEMPT_FAILED':   return es?'El intento anterior falló. Vuelve a intentarlo.':'The previous attempt failed. Please try again.';
    case 'REQUEST_ID_CONFLICT':      return es?'Los datos cambiaron. Vuelve a intentarlo.':'The details changed. Please try again.';
    case 'INVALID_PAYMENT_PLAN': case 'DEPOSIT_TERMS_REQUIRED': return es?'Revisa la forma de pago y las condiciones del depósito, e inténtalo de nuevo.':'Please review the payment option and deposit conditions, then try again.';
    case 'DEPOSIT_NOT_ELIGIBLE':          return es?'El depósito ya no está disponible para esa fecha. Elige pagar el 100 % ahora.':'The deposit is no longer available for that date. Please choose to pay 100% now.';
    case 'INVALID_EMAIL':            return es?'Revisa el correo.':'Please check the email.';
    case 'INVALID_DATE': case 'DATE_IN_PAST': return es?'Revisa la fecha del viaje.':'Please check the travel date.';
    case 'GUESTS_BELOW_MIN':         return es?'No alcanza el mínimo de viajeros.':'Below the minimum number of travelers.';
    case 'GUESTS_TOO_MANY':          return es?'Demasiados viajeros.':'Too many travelers.';
    case 'QUOTE_REQUIRED':           return es?'Esta experiencia es por cotización.':'This experience is quote-only.';
    case 'PAYMENT_REQUIRED':         return es?'Esta experiencia requiere pago.':'This experience requires payment.';
    case 'DISCOUNT_CODE_NOT_VALID': case 'INVALID_DISCOUNT_CODE': return es?'Código no válido para esta experiencia. Corrígelo o bórralo.':'That code is not valid for this experience. Fix it or clear it.';
    case 'INTERNAL_ERROR': case 'CONFIG_UNAVAILABLE': return normalizeStripeError({type:'api_error'}, es);
    default:                         return es?'No se pudo completar. Intenta de nuevo.':'Could not complete. Please try again.';
  }
}
function handleBkError(r, es){
  const code=r.data && r.data.error;
  if(code==='PAYMENT_ATTEMPT_FAILED'||code==='PAYMENT_ATTEMPT_CANCELED'||code==='REQUEST_ID_CONFLICT') bkResetRequestId();
  if(code==='INVALID_PAYMENT_PLAN'||code==='DEPOSIT_TERMS_REQUIRED'||code==='DEPOSIT_NOT_ELIGIBLE'){ bkResetRequestId(); if(window.GHADeposit) GHADeposit.reset(); refreshPricing(); updateBkSummary(); }
  GHA.toast(bkErrorMessage(code, es));
}
/* Normalización central de errores de Stripe → mensajes claros para el cliente.
   Nunca expone error.message, códigos internos, ids, claves ni detalles técnicos. */
function normalizeStripeError(err, es){
  const M={
    declined: es?'Tu tarjeta fue rechazada. Intenta con otra tarjeta.':'Your card was declined. Please try another card.',
    invalid:  es?'Revisa la información de tu tarjeta.':'Please review your card information.',
    funds:    es?'Tu tarjeta no tiene fondos suficientes. Intenta con otro método de pago.':'Your card has insufficient funds. Please try another payment method.',
    network:  es?'No pudimos conectarnos con el servicio de pago. Inténtalo nuevamente.':'We could not connect to the payment service. Please try again.',
    auth:     es?'No pudimos autenticar este pago. Inténtalo nuevamente.':'We could not authenticate this payment. Please try again.',
    config:   es?'El servicio de pago no está disponible temporalmente. Inténtalo nuevamente en unos momentos.':'The payment service is temporarily unavailable. Please try again shortly.',
    unknown:  es?'No pudimos procesar tu pago. Inténtalo nuevamente o utiliza otra tarjeta.':'We could not process your payment. Please try again or use another card.'
  };
  if(!err) return M.unknown;
  const type=err.type||'', code=err.code||'', decline=err.declineCode||err.decline_code||'';
  if(err.__network || type==='api_connection_error') return M.network;
  if(decline==='insufficient_funds') return M.funds;
  if(code==='card_declined') return M.declined;
  if(type==='validation_error' || /incomplete|invalid_number|invalid_expiry|invalid_cvc|incomplete_zip/.test(code)) return M.invalid;
  if(code==='payment_intent_authentication_failure' || /authentication/.test(code)) return M.auth;
  if(type==='api_error' || type==='invalid_request_error') return M.config;
  return M.unknown;
}
/* ---- pantallas de éxito (usan datos confirmados por el backend) ---- */
function bkShowSuccessShell(){ document.getElementById('bkGrid').style.display='none'; document.getElementById('bkSuccess').classList.add('show'); const m=document.querySelector('.bkmodal'); if(m) m.scrollTop=0; }
/* Cifras del depósito para el recibo. Normal: chargeCents de la respuesta. alreadyPaid no trae
   chargeCents → se derivan del último bloque `deposit` de pricing-preview. null = pago completo. */
function bkDepositFigures(data){
  const dep=bkRecapDep; const isDep=(data&&data.paymentPlan==='deposit')||!!dep; if(!isDep) return null;
  const total=(data&&typeof data.amountCents==='number')?data.amountCents:null;
  const charge=(data&&typeof data.chargeCents==='number')?data.chargeCents:(dep?dep.depositCents:null);
  if(charge==null) return null;
  const balance=(total!=null)?(total-charge):(dep?dep.balanceCents:null);
  return {total:total, charge:charge, balance:balance, due:dep?dep.balanceDueDate:null};
}
function bkRenderRecap(data, dt, guests, es, showAmount, amountLabel){
  const code=data&&data.bookingCode?data.bookingCode:''; const tourName=data&&data.tourName?data.tourName:bkState.name;
  let recap='<div><span>'+(es?'Código':'Code')+'</span><b>'+esc(code)+'</b></div>'
    +'<div><span>'+(es?'Experiencia':'Experience')+'</span><b>'+esc(tourName)+'</b></div>'
    +'<div><span>'+(es?'Fecha':'Date')+'</span><b>'+fmtDate(dt)+'</b></div>'
    +(bkState.unit==='person'?'<div><span>'+(es?'Viajeros':'Guests')+'</span><b>'+guests+'</b></div>':'');
  const fig=showAmount?bkDepositFigures(data):null;
  if(fig){
    const G=GHADeposit, lab=function(k){ return G.tx(S,k,L); };
    if(fig.total!=null) recap+='<div><span>'+lab('recapTotal')+'</span><b>'+G.money(fig.total)+'</b></div>';
    recap+='<div class="tot"><span>'+(amountLabel===(es?'Pagado':'Paid')?lab('recapDeposit'):amountLabel)+'</span><b>'+G.money(fig.charge)+'</b></div>';
    if(fig.balance!=null) recap+='<div><span>'+lab('recapBalance')+'</span><b>'+G.money(fig.balance)+'</b></div>';
    if(fig.due) recap+='<div><span>'+lab('recapDue')+'</span><b>'+G.date(fig.due,L)+'</b></div>';
  }
  else if(showAmount && data && typeof data.amountCents==='number') recap+='<div class="tot"><span>'+amountLabel+'</span><b>'+money2(Math.round(data.amountCents/100))+'</b></div>';
  document.getElementById('bkRecap').innerHTML=recap;
}
function showPaidSuccess(data, name, email, dt, guests, es){
  bkShowSuccessShell();
  document.getElementById('bkSucTitle').textContent= es?'¡Reserva confirmada!':'Booking confirmed!';
  document.getElementById('bkSucMsg').textContent= es?'Tu reserva está confirmada. Recibirás en breve un correo con tu código QR.':'Your booking is confirmed. A confirmation email with your QR code will arrive shortly.';
  const fig=bkDepositFigures(data);
  if(fig && fig.due && fig.balance!=null){   // reserva con depósito: recuerda el saldo y su fecha
    const G=GHADeposit;
    document.getElementById('bkSucTitle').textContent=G.tx(S,'sucTitle',L);
    document.getElementById('bkSucMsg').textContent=G.fill(G.tx(S,'sucMsg',L),{balance:G.money(fig.balance), due:G.date(fig.due,L)});
  }
  bkRenderRecap(data, dt, guests, es, true, es?'Pagado':'Paid');
}
function showProcessing(data, name, email, dt, guests, es){
  bkShowSuccessShell();
  document.getElementById('bkSucTitle').textContent= es?'Pago en procesamiento':'Payment processing';
  document.getElementById('bkSucMsg').textContent= es?'Tu pago se está procesando. Guarda tu código de reserva; confirmaremos tu reserva en breve.':'Your payment is processing. Save your booking code — we\'ll confirm your booking shortly.';
  bkRenderRecap(data, dt, guests, es, true, es?'Importe':'Amount');
}
function showQuoteSuccess(data, name, email, dt, guests, es){
  bkShowSuccessShell();
  document.getElementById('bkSucTitle').textContent= es?'¡Solicitud recibida!':'Request received!';
  const qd=data&&data.quoteDiscount&&data.quoteDiscount.code?data.quoteDiscount:null;
  document.getElementById('bkSucMsg').textContent= (es?'Recibimos tu solicitud. Recibirás un correo de confirmación en breve.':'We received your request. A confirmation email will arrive shortly.')
    +(qd?(es?(' Tu código '+qd.code+' ('+qd.percent+'% de descuento) quedó registrado y se aplicará en tu cotización.'):(' Your code '+qd.code+' ('+qd.percent+'% off) is saved and will be applied to your quote.')):'');
  bkRenderRecap(data, dt, guests, es, false, '');
}
async function submitBooking(){
  if(bkSubmitting) return;                       // evita doble clic / envíos concurrentes
  const es=L==='es';
  const name=document.getElementById('bkTravName').value.trim();
  const email=document.getElementById('bkTravEmail').value.trim();
  const dt=document.getElementById('bkDate').value;
  if(!name||!email||!dt){ GHA.toast(es?'Completa nombre, correo y fecha':'Please add name, email and date'); return; }
  const guests=Math.max(bkState.min||1, parseInt((document.getElementById('bkGuests').value||'1'),10));
  const notesEl=document.getElementById('bkMsg'); const notes=notesEl&&notesEl.value?notesEl.value.trim():'';
  /* Gate de notas: si exigen aceptación y no se marcó la casilla, no se envía. */
  if(bkNotesState.requiresAck){ const cb=document.getElementById('bkNotesAck'); if(!cb||!cb.checked){ GHA.toast(es?'Debes aceptar las notas importantes.':'Please accept the important notes.'); return; } }

  /* Depósito: si eligió el 30 % debe haber marcado la casilla de aceptación. */
  const plan=(!bkState.requiresQuote&&window.GHADeposit)?GHADeposit.plan():'full';
  if(plan==='deposit' && !GHADeposit.ack()){ GHA.toast(GHADeposit.tx(S,'ackRequired',L)); return; }

  // Solo tour_id / fecha / guests / datos de contacto van al backend. NUNCA amount/price/total ni datos de tarjeta.
  const payload={ request_id:bkEnsureRequestId(), tour_id:bkState.tourId, booking_date:dt, guests:guests, customer_name:name, customer_email:email };
  if(notes) payload.notes=notes;
  if(bkNotesState.requiresAck) payload.notes_ack={ acknowledged:true, version:bkNotesState.version };
  {
    const promoEl=document.getElementById('bkPromoInput'); const code=promoEl?promoEl.value.trim():'';
    if(code) payload.discount_code=code;              // pago y cotización (el servidor lo valida)
  }

  bkSubmitting=true; setPayBusy(true);

  /* ---------- COTIZACIÓN (private / expedition) ---------- */
  if(bkState.requiresQuote){
    try{
      const r=await bkPost('/api/quote-request', payload);
      if(!r.ok){ handleBkError(r, es); bkSubmitting=false; setPayBusy(false); return; }
      showQuoteSuccess(r.data, name, email, dt, guests, es); bkSubmitting=false;
    }catch(e){ GHA.toast(normalizeStripeError({__network:true}, es)); bkSubmitting=false; setPayBusy(false); }
    return;
  }

  /* ---------- PAGO (create-payment-intent + Stripe Elements) ---------- */
  if(!(window.GHAPayments && GHAPayments.ready())){
    GHA.toast(normalizeStripeError({type:'api_error'}, es)); bkSubmitting=false; setPayBusy(false); return;
  }
  /* Solo el plan y la aceptación van al servidor; los montos los calcula él. */
  payload.payment_plan=plan;
  if(plan==='deposit') payload.deposit_ack=GHADeposit.ack();
  { const oc=document.getElementById('bkOptin'); if(oc&&oc.checked) payload.marketing_optin={ accepted:true, version:MARKETING_OPTIN_VERSION }; }   // solo si la marcó
  bkRecapDep=(plan==='deposit')?bkCurrentDeposit(bkPricing.applied, dt):null;
  try{
    const r=await bkPost('/api/create-payment-intent', payload);
    if(!r.ok){ handleBkError(r, es); bkSubmitting=false; setPayBusy(false); return; }
    const data=r.data;
    if(data.alreadyPaid){ showPaidSuccess(data, name, email, dt, guests, es); bkSubmitting=false; return; }  // ya pagado → no recobrar
    if(!data.clientSecret){ GHA.toast(es?'Respuesta inválida del servidor.':'Invalid server response.'); bkSubmitting=false; setPayBusy(false); return; }
    const billing={ name:(document.getElementById('bkCardName').value||name).trim(), email:email, address:{ postal_code:(document.getElementById('bkZip').value||'').trim()||undefined } };
    const result=await GHAPayments.confirmCardPayment(data.clientSecret, billing);
    if(result.error){ GHA.toast(normalizeStripeError(result.error, es)); bkSubmitting=false; setPayBusy(false); return; } // tarjeta rechazada → mismo request_id, PAY reactivado
    const pi=result.paymentIntent;
    if(pi && pi.status==='succeeded'){ showPaidSuccess(data, name, email, dt, guests, es); bkSubmitting=false; return; }
    if(pi && pi.status==='processing'){ showProcessing(data, name, email, dt, guests, es); bkSubmitting=false; return; }
    GHA.toast(es?'El pago no se completó.':'Payment was not completed.'); bkSubmitting=false; setPayBusy(false);
  }catch(e){ GHA.toast(es?'Error de conexión. Intenta de nuevo.':'Connection error. Please try again.'); bkSubmitting=false; setPayBusy(false); }
}

/* ====================================================
   DETAIL MODAL  ("View details" / "More info")
   ==================================================== */
const FACT_ICONS = { duration:'clock', length:'calendar', group:'family', level:'gear', start:'pin', base:'pin', style:'star' };
const FACT_LABELS = {
  duration:{en:'Duration',es:'Duración'}, length:{en:'Length',es:'Duración'},
  group:{en:'Group size',es:'Tamaño del grupo'}, level:{en:'Difficulty',es:'Dificultad'},
  start:{en:'Start & finish',es:'Inicio y fin'}, base:{en:'Based in',es:'Con base en'}, style:{en:'Tour style',es:'Estilo'}
};
function buildDetailModal(){
  if(document.getElementById('dtDrop')) return;
  const d=document.createElement('div'); d.className='dtdrop'; d.id='dtDrop';
  d.innerHTML='<div class="dtmodal" role="dialog" aria-modal="true" aria-labelledby="dtTitle"><button class="bk-close" id="dtClose" aria-label="Close">&times;</button><div id="dtContent"></div></div>';
  document.body.appendChild(d);
  d.addEventListener('click',e=>{ if(e.target===d) closeDetail(); });
  d.querySelector('#dtClose').addEventListener('click',closeDetail);
  modalKeys(d, closeDetail);
}
function closeDetail(){ modalClose(document.getElementById('dtDrop')); }
function openDetail(type, id){
  const det=(window.GHA_DETAILS||{})[type==='package'?'packages':'tours'];
  const det1=det&&det[id]; if(!det1) return;
  const src= type==='package' ? S.packages.find(p=>p.id===id) : S.tours.find(tr=>tr.id===id);
  if(!src) return;
  buildDetailModal();
  const es=L==='es';
  const eyebrow= type==='package' ? (t(src.days)+' / '+t(src.nights)) : t(src.tag);
  const quote=!src.price;
  const priceHTML= (type==='package')
    ? '<div class="dt-tiers">'+pkgTiers(src).map(tr=>'<div class="dt-tier"><small>'+pkgTierLabel(tr)+'</small>'+pkgTierPriceHTML(tr)+'</div>').join('')+'<em>'+(es?'por persona · mín 2':'per person · min 2')+'</em></div>'
    : quote
    ? '<small>'+(es?'Precio':'Price')+'</small><b>'+(es?'Cotización a medida':'Custom quote')+'</b>'
    : '<small>'+(es?'Desde':'From')+'</small><b>'+money(src.price)+'</b><em>'+(type==='package'?(es?'/ persona · mín 2':'/ person · min 2'):'/ '+t(src.priceLabel))+'</em>';
  const gal=(det1.gallery||[src.img]);
  const galHTML='<div class="dt-gallery">'+gal.map((g,k)=>'<div class="dt-g'+(k===0?' lead':'')+'" style="background-image:url('+g+')"></div>').join('')+'</div>';
  const highHTML= (det1.highlights&&det1.highlights.length)?'<section class="dt-sec"><h3>'+(es?'Lo mejor de la experiencia':'Tour highlights')+'</h3><ul class="dt-checks">'+det1.highlights.map(h=>'<li>'+svg('check')+'<span>'+t(h)+'</span></li>').join('')+'</ul></section>':'';
  const itinHTML= (det1.agenda&&det1.agenda.length)?'<section class="dt-sec"><h3>'+(type==='package'?(es?'Itinerario día a día':'Day-by-day itinerary'):(es?'Cómo es tu día':'How your day flows'))+'</h3><div class="dt-timeline">'+det1.agenda.map(a=>'<div class="dt-step"><div class="dt-dot"></div><div class="dt-step-b"><b>'+t(a.title)+'</b><p>'+t(a.body)+'</p>'+(a.img?'<img class="dt-step-img" src="'+esc(a.img)+'" alt="'+esc(t(a.title))+'" loading="lazy">':'')+'</div></div>').join('')+'</div></section>':'';
  const inclHTML='<section class="dt-sec"><div class="dt-incl">'
    +'<div><h4>'+svg('check')+(es?'Qué incluye':'What\'s included')+'</h4><ul class="dt-checks">'+(det1.included||[]).map(i=>'<li>'+svg('check')+'<span>'+t(i)+'</span></li>').join('')+'</ul></div>'
    +'<div><h4 class="x">'+(es?'No incluye':'Not included')+'</h4><ul class="dt-x">'+(det1.notIncluded||[]).concat((type==='package'?S.pkgMealNote:S.mealNote)?[type==='package'?S.pkgMealNote:S.mealNote]:[]).map(i=>'<li><span>→</span>'+t(i)+'</li>').join('')+'</ul></div>'
    +'</div></section>';
  const polHTML = policyAccordion();
  /* Nota de cambio de tours en paquetes (2026-12-17): solo texto, sin cobro en checkout. */
  const sw=S.pkgTourSwap;
  const swapHTML=(type==='package' && sw && (sw.packages||[]).includes(src.id)) ? '<div class="dt-rosita dt-swap">'+svg('boat')+'<div><b>'+t(sw.title)+'</b><p>'+t(sw.body)+' <strong>'+t(sw.avail)+'</strong></p></div></div>' : '';
  /* Hoteles del paquete (2026-12-17): dos bloques separados, LUX / Premium y
     MEDIA, solo fotos de cuartos y entradas; sin nombres ni precios de hotel. */
  const ISLES={sc:{en:'San Cristóbal',es:'San Cristóbal'}, sz:{en:'Santa Cruz',es:'Santa Cruz'}, is:{en:'Isabela',es:'Isabela'}};
  const hotelsHTML = (type==='package' && det1.hotels) ? (
    '<section class="dt-sec dt-hotels"><h3>'+(es?'Hoteles del paquete':'Package hotels')+'</h3>'
    +'<p class="dt-hotels-lead">'+(es?'Elige el nivel al reservar. Fotos de cuartos y entradas.':'Choose your level when you book. Photos of rooms and entrances.')+'</p>'
    +['lux','media'].filter(k=>det1.hotels[k]&&det1.hotels[k].length).map(k=>
      '<div class="dt-hotel-block dt-hotel-'+k+'"><h4>'+t((S.pkgTiers&&S.pkgTiers[k])||{en:k,es:k})+'</h4>'
      +det1.hotels[k].map(g=>'<div class="dt-hotel-isle"><span>'+t(ISLES[g.island]||{en:g.island,es:g.island})+'</span><div class="dt-hotel-grid">'+g.imgs.map(src=>'<img src="'+esc(src)+'" alt="'+esc((es?'Hotel ':'Hotel ')+t((S.pkgTiers&&S.pkgTiers[k])||{en:k,es:k})+' · '+t(ISLES[g.island]||{en:g.island,es:g.island}))+'" loading="lazy">').join('')+'</div></div>').join('')
      +'</div>').join('')
    +'</section>'
  ) : '';
  let factsHTML='';
  if(det1.facts){ factsHTML='<ul class="dt-facts">'+Object.keys(det1.facts).map(k=>'<li>'+svg(FACT_ICONS[k]||'pin')+'<span><small>'+t(FACT_LABELS[k]||{en:k,es:k})+'</small><b>'+t(det1.facts[k])+'</b></span></li>').join('')+'</ul>'; }
  const waHref=waLink((es?'¡Hola! Quiero más información sobre "':'Hi! I\'d love more info about the "')+t(src.name)+'".');
  const bookLabel= quote?(es?'Pedir cotización':'Request a quote'):(es?'Reservar ahora':'Book now');
  const c=document.getElementById('dtContent');
  c.innerHTML='<div class="dt-banner"><p class="eyebrow">'+eyebrow+'</p><h2 id="dtTitle">'+t(src.name)+'</h2></div>'
    +galHTML
    +'<div class="dt-body"><div class="dt-main">'
      +'<p class="dt-intro">'+t(det1.intro||src.blurb)+'</p>'
      +(src.note?'<div class="dt-rosita dt-note">'+svg('boat')+'<div><b>'+t(src.note.title)+'</b><p>'+t(src.note.body)+'</p></div></div>':'')
      +hotelsHTML+highHTML+itinHTML+swapHTML+inclHTML+polHTML
    +'</div><aside class="dt-side"><div class="dt-card">'
      +'<div class="dt-price'+(quote?' quote':'')+'">'+priceHTML+'</div>'
      +factsHTML
      +(type==='package' ? pkgBookControl(src, false, true) : bookBtn(t(src.name), src.price, quote?'boat':'person', 'btn btn-gold btn-block', bookLabel, 1, src.id))
      +'<a class="btn btn-ghost btn-block" href="'+waHref+'" target="_blank" rel="noopener" style="margin-top:10px">'+svg('wa')+(es?'Preguntar por WhatsApp':'Ask on WhatsApp')+'</a>'
    +'</div></aside></div>';
  const drop=document.getElementById('dtDrop'), x=document.getElementById('dtClose');
  x.setAttribute('aria-label', es?'Cerrar':'Close');
  modalOpen(drop);
  drop.scrollTop=0;   // el que se desplaza es el fondo, no la ventana
  setTimeout(()=>x.focus({preventScroll:true}),60);
}

function renderTours(){
  const grid=document.getElementById('toursGrid'); if(!grid) return;
  const limit=parseInt(grid.dataset.limit||'0',10);
  let list=S.tours.slice();
  if(limit){ list.sort(()=>Math.random()-0.5); list=list.slice(0,limit); }
  /* Página de tours: agrupadas por isla en el orden de S.tourIslands
     (San Cristóbal, Santa Cruz, Isabela). El inicio (data-limit) sigue en rejilla. */
  if(grid.dataset.group==='island' && S.tourIslands){
    grid.innerHTML=S.tourIslands.map(function(isl){
      const cards=list.filter(function(tr){ return tr.island===isl.id; });
      if(!cards.length) return '';
      return '<section class="tisland" data-island="'+esc(isl.id)+'"><h2 class="tisland-h">'+t(isl)+'</h2>'
        +'<div class="grid grid-3">'+cards.map(tourCard).join('')+'</div></section>';
    }).join('')
    + (function(){ const rest=list.filter(function(tr){ return !S.tourIslands.some(function(i){ return i.id===tr.island; }); });
        return rest.length?'<section class="tisland"><div class="grid grid-3">'+rest.map(tourCard).join('')+'</div></section>':''; })();
  } else {
    grid.innerHTML=list.map(tourCard).join('');
  }
  // filters
  const fbar=document.getElementById('tourFilters');
  if(fbar){
    fbar.innerHTML=S.tourCats.map(c=>'<button data-f="'+c.id+'" class="'+(c.id==='all'?'active':'')+'">'+t(c)+'</button>').join('');
    fbar.querySelectorAll('button').forEach(b=>b.addEventListener('click',()=>{
      fbar.querySelectorAll('button').forEach(x=>x.classList.remove('active')); b.classList.add('active');
      const f=b.dataset.f;
      grid.querySelectorAll('.tcard').forEach(c=>{ c.style.display=(f==='all'||c.dataset.cat===f)?'':'none'; });
      grid.querySelectorAll('.tisland').forEach(sec=>{
        const any=[].some.call(sec.querySelectorAll('.tcard'), c=>c.style.display!=='none');
        sec.style.display=any?'':'none';
      });
    }));
  }
  observeReveals();
}

function policyAccordion(){
  if(!S.policies||!S.policies.items) return '';
  const es=L==='es';
  return '<details class="dt-policy"><summary>'+svg('info')+'<span>'+t(S.policies.title)+'</span>'+svg('arrow')+'</summary>'
    +'<ul class="dt-policy-list">'+S.policies.items.map(i=>'<li>'+t(i)+'</li>').join('')+'</ul></details>';
}

/* ===== PRECIOS DE PAQUETES EN VIVO =========================================
   Fuente de verdad = /api/pricing-preview (GET), que lee Supabase
   (public.package_prices). content.js conserva textos/itinerarios pero NO es
   autoridad del precio. Estados por tarjeta:
     · loading      → aún sin respuesta del endpoint
     · priced       → precio publicado por el servidor (se muestra y se reserva)
     · unavailable  → sin precio publicado o endpoint caído → NO se muestra un
                      fallback monetario y la reserva del paquete se desactiva.
   El precio del modal y el cobro siguen siendo server-authoritative
   (refreshPricing → pricing-preview → create-payment-intent). */
var livePkgPrices = null;     // {package_id: display_price_cents} tras responder
var livePkgLoaded = false;    // true una vez que el endpoint respondió (ok o error)
function pkgPriceState(id){
  if(!livePkgLoaded) return { state:'loading' };
  var cents = livePkgPrices && livePkgPrices[id];
  if(typeof cents==='number' && cents>0) return { state:'priced', price: cents/100, cents:cents };
  return { state:'unavailable' };
}
function loadLivePackagePrices(){
  return fetch('/api/pricing-preview',{headers:{Accept:'application/json'}})
    .then(function(res){ return res.ok?res.json().catch(function(){return null;}):null; })
    .then(function(data){
      var map={};
      if(data && Array.isArray(data.packages)){
        data.packages.forEach(function(p){ if(p&&p.package_id!=null&&typeof p.display_price_cents==='number'&&p.display_price_cents>0) map[p.package_id]=p.display_price_cents; });
      }
      livePkgPrices=map; livePkgLoaded=true;         // fallo/!ok → map vacío = unavailable (sin fallback monetario)
    })
    .catch(function(){ livePkgPrices={}; livePkgLoaded=true; })
    .then(function(){ renderPackages(); });          // repinta las tarjetas con el estado real
}
function pkgTierPriceHTML(tr){
  var ps=pkgPriceState(tr.id);
  if(ps.state==='priced') return '<b>'+money(ps.price)+'</b>';
  if(ps.state==='loading') return '<b>…</b>';
  return '<b class="na">'+(L==='es'?'Precio no disponible':'Price unavailable')+'</b>';
}
/* Precios LUX y MEDIA en grande, lado a lado, con el mismo peso que los días. */
function pkgPriceBlock(p){
  var tiers=pkgTiers(p);
  return '<div class="pkg-tiers">'+tiers.map(function(tr){
      return '<div class="pkg-tier pkg-tier-'+esc(tr.key)+'"><small>'+pkgTierLabel(tr)+'</small>'+pkgTierPriceHTML(tr)+'</div>';
    }).join('')
    +'<em class="pkg-tiers-unit">'+(L==='es'?'por persona · mín 2':'per person · min 2')+'</em></div>';
}
function pkgBookControl(p, onIndex, inModal){
  if(PKG_CHECKOUT_PAUSED) return '<a class="btn '+(p.popular?'btn-gold':'btn-ink')+' btn-block" href="contact.html">'+(L==='es'?'Contáctenos':'Contact us')+'</a>';
  var tiers=pkgTiers(p), multi=tiers.length>1;
  return (multi?'<div class="pkg-tier-btns">':'')+tiers.map(function(tr){
    var ps=pkgPriceState(tr.id);
    var cls='btn '+((inModal||(p.popular&&tr.key==='lux'))?'btn-gold':'btn-ink')+' btn-block';
    var label=multi?((L==='es'?'Reservar ':'Book ')+pkgTierShort(tr)):(L==='es'?'Reservar este viaje':'Book this trip');
    if(ps.state==='priced') return bookBtn(pkgTierName(p,tr), ps.price, 'person', cls, label, (p.minGuests||2), tr.id);
    if(ps.state==='loading') return '<button type="button" class="'+cls+'" disabled>'+(L==='es'?'Cargando…':'Loading…')+'</button>';
    return '<button type="button" class="btn btn-ink btn-block" disabled title="'+(L==='es'?'Precio no disponible':'Price unavailable')+'">'+(multi?pkgTierShort(tr)+' · ':'')+(L==='es'?'No disponible':'Unavailable')+'</button>';
  }).join('')+(multi?'</div>':'');
}
function pkgCard(p){
  const onIndex = document.body.dataset.page==='index';
  const hasDetail = !!(window.GHA_DETAILS && GHA_DETAILS.packages && GHA_DETAILS.packages[p.id]);
  return '<article class="pkg reveal'+(p.popular?' featured':'')+'">'
    +(p.popular?'<div class="pkg-flag" data-en="Most Popular" data-es="Más Popular">'+(L==='es'?'Más Popular':'Most Popular')+'</div>':'')
    +'<div class="pkg-media'+(hasDetail?' js-detail':'')+'"'+(hasDetail?' data-type="package" data-id="'+esc(p.id)+'"':'')+'><img src="'+p.img+'" alt="'+t(p.name)+'" loading="lazy"></div>'
    +'<div class="pkg-head"><span class="days">'+t(p.days)+'</span> <span class="nights">/ '+t(p.nights)+'</span>'
      +'<div style="font-family:var(--display);font-weight:700;font-size:19px;margin-top:8px">'+t(p.name)+'</div></div>'
    +pkgPriceBlock(p)
    +'<ul class="pkg-includes">'+(p.includes||[]).map(i=>'<li>'+svg('check')+'<span>'+t(i)+'</span></li>').join('')+'</ul>'
    +'<div class="pkg-foot">'
      +(hasDetail?detailBtn('package', p.id, 'btn btn-ghost btn-block', (L==='es'?'Ver itinerario':'View itinerary')):'')
      +pkgBookControl(p, onIndex)
    +'</div>'
  +'</article>';
}
function renderPackages(){
  const grid=document.getElementById('pkgGrid'); if(!grid) return;
  const onIndex = document.body.dataset.page==='index';
  let list=S.packages.slice();
  if(onIndex){ list.sort(()=>Math.random()-0.5); list=list.slice(0,3); }
  grid.innerHTML=list.map(pkgCard).join(''); observeReveals();
}

function renderFishing(){
  const f=S.fishing;
  const chips=document.getElementById('fishSpecies');
  if(chips) chips.innerHTML=f.species.map(s=>'<span class="chip">'+svg('fish')+'<b>'+t(s)+'</b></span>').join('');
  const reel=document.getElementById('fishReel');
  if(reel) reel.innerHTML=f.photos.map((p,k)=>'<div class="hero-slide'+(k===0?' on':'')+'" style="background-image:url('+p+')"></div>').join('');
  const trips=document.getElementById('fishTrips');
  if(trips) trips.innerHTML=f.trips.filter(tr=>!tr.ownSection).map(tr=>{
    const car=(tr.photos&&tr.photos.length)?tr.photos:((f.tripCarousel&&f.tripCarousel.length)?f.tripCarousel:[]);
    const carHTML=car.length?('<div class="trip-car" data-trip-car>'+car.map((src,k)=>'<div class="trip-car-slide'+(k===0?' on':'')+'" style="background-image:url('+src+')"></div>').join('')+'<div class="trip-car-dots">'+car.map((_,k)=>'<span class="'+(k===0?'on':'')+'"></span>').join('')+'</div></div>'):'';
    /* Pesca deportiva sigue siendo SOLO cotización en el checkout
       (requiresQuote en tour-catalog.js), pero cuando hay un precio de
       referencia se muestra como ancla "Desde/From" + "/ bote"; sin precio
       cae de vuelta a la etiqueta "Bajo cotización/On request". */
    const priceHTML = tr.price
      ? '<div class="pkg-price"><small style="color:var(--ink-soft)">'+(L==='es'?'Desde':'From')+'</small><b style="font-size:22px;color:var(--ink)">$'+tr.price.toLocaleString('en-US')+'</b><small style="color:var(--ink-soft)">'+(L==='es'?' / bote':' / boat')+'</small></div>'
      : '<div class="pkg-price quote"><small style="color:var(--ink-soft)">'+(L==='es'?'Precio':'Price')+'</small><b style="font-size:22px;color:var(--ink)">'+(L==='es'?'Bajo cotización':'On request')+'</b></div>';
    const btnLabel = tr.price ? (L==='es'?'RESERVAR AHORA':'BOOK NOW') : (L==='es'?'SOLICITAR COTIZACIÓN':'GET A QUOTE');
    /* scope = qué pesca entra en el charter (medio día sin Marlín, día
       completo con Marlín); va primero y resaltado, antes de lo que incluye. */
    const scopeHTML = tr.scope ? '<li class="pkg-scope">'+svg('fish')+'<span><b>'+t(tr.scope.title)+'.</b> '+t(tr.scope.text)+'</span></li>' : '';
    const incHTML = (tr.scope||tr.includes) ? '<ul class="pkg-includes">'+scopeHTML+(tr.includes?'<li>'+svg('check')+'<span>'+t(tr.includes)+'</span></li>':'')+'</ul>' : '';
    return '<article class="pkg reveal">'+carHTML+'<div class="pkg-head"><span class="days">'+t(tr.name)+'</span><div class="nights" style="margin-top:6px">'+t(tr.duration)+'</div></div>'
      +priceHTML
      +incHTML
      +'<div class="pkg-foot" style="padding-top:8px">'+bookBtn(t(tr.name), tr.price, 'boat', 'btn btn-gold btn-block', btnLabel, 1, tr.id)+'</div></article>';
  }).join('');
  /* La expedición de 8 días tiene su propia sección (sport-fishing.html); su
     botón abre la solicitud con el nombre en el idioma elegido. */
  const xpTrip=f.trips.find(tr=>tr.ownSection), xpBtn=document.querySelector('#expedition .js-book');
  if(xpTrip&&xpBtn) xpBtn.dataset.name=t(xpTrip.name);
  initTripCarousels();
  const cal=document.getElementById('fishCalendar');
  if(cal){
    cal.innerHTML=f.calendar.months.map((mo,k)=>{
      let cls=''; if(f.calendar.peak.includes(k))cls='peak'; else if(f.calendar.good.includes(k))cls='good';
      return '<div class="cal-m '+cls+'">'+mo+'</div>';
    }).join('');
  }
  observeReveals();
}

function renderGallery(){
  const el=document.getElementById('galleryReel'); if(!el) return;
  el.innerHTML=S.gallery.map(src=>'<a href="'+src+'" target="_blank" rel="noopener"><img src="'+src+'" alt="Galápagos" loading="lazy"></a>').join('');
}

function renderAbout(){
  const body=document.getElementById('aboutBody');
  if(body) body.innerHTML=t(S.about.body).split('\n\n').map(p=>'<p>'+p+'</p>').join('');
  const vals=document.getElementById('aboutValues');
  if(vals) vals.innerHTML=S.about.values.map(v=>'<div class="feature reveal"><div class="ic">'+svg(v.icon)+'</div><h4>'+t(v.title)+'</h4><p>'+t(v.text)+'</p></div>').join('');
  observeReveals();
}
function renderConservation(){
  const body=document.getElementById('consBody');
  if(body) body.innerHTML='<p>'+t(S.conservation.body)+'</p>'+(S.conservation.law?'<p>'+t(S.conservation.law)+'</p>':'');
  const pil=document.getElementById('consPillars');
  if(pil) pil.innerHTML=S.conservation.pillars.map((p,k)=>'<div class="feature reveal"><div class="ic">'+svg(['community','fish','shield','commitment'][k]||'shield')+'</div><h4>'+t(p.title)+'</h4><p>'+t(p.text)+'</p></div>').join('');
  observeReveals();
}

/* ---------------- MAP ---------------- */
function renderMap(){
  const wrap=document.getElementById('mapWrap'); if(!wrap) return;
  const spots=S.mapSpots;
  // stylized island silhouette (San Cristóbal-ish blob) + pins
  const island='M150 250 C120 200 130 150 200 130 C250 115 300 90 380 100 C470 110 560 130 640 150 C720 170 760 220 740 280 C720 340 660 360 580 365 C520 368 470 390 400 385 C320 380 250 360 200 340 C160 325 165 290 150 250 Z';
  let svgStr='<svg class="map-svg" viewBox="0 0 880 500" preserveAspectRatio="xMidYMid meet">'
    +'<defs><radialGradient id="sea" cx="50%" cy="40%" r="80%"><stop offset="0%" stop-color="#13403c"/><stop offset="100%" stop-color="#08201f"/></radialGradient>'
    +'<linearGradient id="land" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#3a4a36"/><stop offset="100%" stop-color="#26331f"/></linearGradient></defs>'
    +'<rect width="880" height="500" fill="url(#sea)"/>'
    // faint depth rings
    +'<g opacity="0.06" fill="none" stroke="#fff" stroke-width="1">'
      +'<ellipse cx="440" cy="250" rx="360" ry="200"/><ellipse cx="440" cy="250" rx="270" ry="150"/><ellipse cx="440" cy="250" rx="180" ry="100"/></g>'
    +'<path d="'+island+'" fill="url(#land)" stroke="#cf9f54" stroke-width="1.4" stroke-opacity="0.5"/>';
  spots.forEach(sp=>{
    const cx=(sp.x/100)*880, cy=(sp.y/100)*500;
    svgStr+='<g class="map-pin" data-id="'+sp.id+'" transform="translate('+cx+','+cy+')">'
      +'<circle class="pulse" r="6"/><circle class="dot" r="6"/></g>';
  });
  svgStr+='</svg>';
  wrap.innerHTML=svgStr+'<div class="map-tip" id="mapTip"></div>';
  const tip=wrap.querySelector('#mapTip');
  wrap.querySelectorAll('.map-pin').forEach(p=>{
    const sp=spots.find(s=>s.id===p.dataset.id);
    const move=(e)=>{ const r=wrap.getBoundingClientRect(); tip.style.left=Math.min(r.width-240,(e.clientX-r.left)+14)+'px'; tip.style.top=((e.clientY-r.top)+14)+'px'; };
    p.addEventListener('mouseenter',e=>{ tip.innerHTML='<b>'+t(sp.name)+'</b><span>'+t(sp.desc)+'</span>'; tip.classList.add('show'); move(e); });
    p.addEventListener('mousemove',move);
    p.addEventListener('mouseleave',()=>tip.classList.remove('show'));
    p.addEventListener('click',()=>{ tip.innerHTML='<b>'+t(sp.name)+'</b><span>'+t(sp.desc)+'</span>'; tip.classList.add('show'); });
  });
  const leg=document.getElementById('mapLegend');
  if(leg) leg.innerHTML=spots.map(sp=>'<button data-id="'+sp.id+'"><i></i>'+t(sp.name)+'</button>').join('');
  if(leg) leg.querySelectorAll('button').forEach(b=>b.addEventListener('click',()=>{
    leg.querySelectorAll('button').forEach(x=>x.classList.remove('active')); b.classList.add('active');
    const sp=spots.find(s=>s.id===b.dataset.id); tip.innerHTML='<b>'+t(sp.name)+'</b><span>'+t(sp.desc)+'</span>';
    const cx=(sp.x/100)*100, cy=(sp.y/100)*100; tip.style.left='calc('+cx+'% - 0px)'; tip.style.top='calc('+cy+'% + 14px)'; tip.classList.add('show');
  }));
}

/* ---------------- CONTACT FORM (pedido interno) ----------------
   El mensaje YA NO abre WhatsApp: se envía como "pedido interno" a
   /api/contact-message (se guarda + avisa al buzón + auto-confirma al
   cliente). WhatsApp queda como opción secundaria (enlace data-wa-secondary). */
function contactWaMessage(data){
  return (L==='es'?'¡Hola Galápagos Hook! Soy ':'Hi Galápagos Hook! I\'m ')+((data.name||'').trim()||(L==='es'?'(sin nombre)':'(no name)'))
    +(data.interest?(L==='es'?'. Me interesa: ':'. I\'m interested in: ')+data.interest:'')
    +(data.message?('. '+data.message.trim()):'');
}
function initForms(){
  document.querySelectorAll('form[data-contact]').forEach(form=>{
    const btn=form.querySelector('button[type=submit]');
    // Enlace secundario de WhatsApp: usa lo escrito en el formulario (o un saludo por defecto).
    const wa=form.querySelector('[data-wa-secondary]');
    if(wa){
      const setWa=()=>{ const d=Object.fromEntries(new FormData(form).entries()); wa.href=waLink(contactWaMessage(d)); };
      setWa(); form.addEventListener('input',setWa);
    }
    form.addEventListener('submit',async e=>{
      e.preventDefault();
      const data=Object.fromEntries(new FormData(form).entries());
      const name=(data.name||'').trim();
      const email=(data.email||'').trim();
      const phone=(data.phone||'').trim();
      if(!name){ toast(L==='es'?'Escribe tu nombre.':'Please add your name.'); const n=form.querySelector('[name=name]'); n&&n.focus(); return; }
      if(!email && !phone){ toast(L==='es'?'Déjanos tu correo o WhatsApp.':'Please add your email or WhatsApp.'); const em=form.querySelector('[name=email]'); em&&em.focus(); return; }
      const payload={
        name:name, email:email, phone:phone,
        interest:(data.interest||'').trim(), message:(data.message||'').trim(),
        company:(data.company||''),                 // honeypot
        source:'contact_form', source_page:location.pathname, lang:L
      };
      if(btn){ btn.disabled=true; }
      try{
        const r=await fetch('/api/contact-message',{method:'POST',headers:{'Content-Type':'application/json',Accept:'application/json'},body:JSON.stringify(payload),credentials:'same-origin'});
        if(r.ok){
          form.reset(); if(wa) wa.href=waLink(contactWaMessage({}));
          toast(L==='es'?'¡Gracias! Recibimos tu mensaje y te responderemos pronto.':'Thanks! We got your message and will reply soon.');
        }else if(r.status===429){
          toast(L==='es'?'Demasiados mensajes. Inténtalo en unos minutos.':'Too many messages. Please try again in a few minutes.');
        }else{
          toast(L==='es'?'No se pudo enviar. Escríbenos por WhatsApp o inténtalo de nuevo.':'Couldn\'t send. Try WhatsApp or try again.');
        }
      }catch(err){
        toast(L==='es'?'Error de conexión. Revisa tu internet e inténtalo de nuevo.':'Connection error. Check your internet and try again.');
      }finally{ if(btn){ btn.disabled=false; } }
    });
  });
}
let toastTimer;
function toast(msg){
  let el=document.querySelector('.toast');
  // Se monta directamente en document.body (hermano del modal) para no quedar atrapado en su stacking context.
  if(!el){ el=document.createElement('div'); el.className='toast'; el.setAttribute('role','alert'); el.setAttribute('aria-live','assertive'); document.body.appendChild(el); }
  el.textContent=msg; requestAnimationFrame(()=>el.classList.add('show'));
  clearTimeout(toastTimer); toastTimer=setTimeout(()=>el.classList.remove('show'),3200);
}
window.GHA.toast=toast;

/* ---------------- LANGUAGE ---------------- */
function applyStaticLang(){
  document.documentElement.lang=L;
  document.querySelectorAll('[data-en]').forEach(el=>{
    const val=(L==='es' && el.dataset.es!=null)? el.dataset.es : el.dataset.en;
    if(el.hasAttribute('data-html')) el.innerHTML=val; else el.textContent=val;
  });
  document.querySelectorAll('[data-en-attr]').forEach(el=>{
    // format: "placeholder|EN text||ES text"
  });
}
function setLang(lang){ if(lang===L) return; L=lang; localStorage.setItem(LKEY,lang); render(); }
window.GHA.setLang=setLang;

/* ---------------- MASTER RENDER ---------------- */
function render(){
  buildHeader(); buildFooter();
  applyStaticLang();
  renderHero();
  renderTrust(); renderPackages(); renderTours(); renderFishing();
  renderGallery(); renderAbout(); renderConservation(); renderMap();
  // hero text fields (data-hero attributes)
  document.querySelectorAll('[data-hero]').forEach(el=>{ el.innerHTML=t(S.hero[el.dataset.hero]); });
  // build wa float fresh (lang msg)
  const old=document.querySelector('.wa-float'); if(old) old.remove(); buildWhatsAppFloat();
  if(window.GHAPromo) GHAPromo.render(S.promo, L);   // barra Black Friday en el idioma actual
  observeReveals();
}

/* Barra de promo (Black Friday 2026): módulo aparte (promo-bf.js). Solo se
   descarga mientras la promo está vigente; al vencer, ni se carga. */
function loadPromo(){
  if(NOCHECKOUT_PAGES.indexOf(document.body.dataset.page)>=0) return;   // /saldo, /inscripcion, /baja: sin barra ni popup de promo
  if(!S.promo || document.getElementById('bfJs')) return;
  if(!(Date.parse(S.promo.endsAt)>Date.now())) return;
  const s=document.createElement('script'); s.id='bfJs'; s.src='/assets/js/promo-bf.js?v=xm1';
  s.onload=function(){ if(window.GHAPromo){ GHAPromo.render(S.promo, L); updateBkSummary(); } };
  document.head.appendChild(s);
}

/* ---------------- INIT ---------------- */
function init(){
  initReveal();
  render();
  loadPromo();
  /* Hidrata los precios de las tarjetas de paquetes desde el servidor
     (Supabase). Solo en páginas con grid; repinta al responder. */
  if(document.getElementById('pkgGrid')) loadLivePackagePrices();
  initHeaderScroll();
  initReels();
  initForms();
  // open the checkout from any Book button
  document.addEventListener('click',e=>{
    const b=e.target.closest('.js-book'); if(!b) return;
    e.preventDefault();
    closeDetail();
    openBooking({name:b.dataset.name, price:b.dataset.price, unit:b.dataset.unit, min:b.dataset.min, tourId:b.dataset.tourId});
  });
  // open the detail modal from any More-info button or card media
  document.addEventListener('click',e=>{
    const b=e.target.closest('.js-detail'); if(!b) return;
    e.preventDefault();
    openDetail(b.dataset.type, b.dataset.id);
  });
}
if(document.readyState!=='loading') init(); else document.addEventListener('DOMContentLoaded',init);

})();

/* ---------------- CONTADOR DE VISITAS (beacon anónimo) ----------------
   Registra la visita a esta página pública en /api/track. Sin datos personales:
   solo un id anónimo de primera parte (localStorage) para contar personas
   únicas aproximadas. El panel "Visitas" (solo owner) lee estos datos.
   Fail-silent: cualquier error se ignora y nunca afecta la página. */
(function(){
  try{
    var p = location.pathname || '/';
    if(p.indexOf('/admin')===0) return;                 // el panel nunca se cuenta
    var vid = '';
    try{
      vid = localStorage.getItem('gha_vid') || '';
      if(!/^[A-Za-z0-9_-]{1,64}$/.test(vid)){
        vid = (window.crypto && crypto.randomUUID) ? crypto.randomUUID()
              : (Date.now().toString(36) + Math.random().toString(36).slice(2, 12));
        localStorage.setItem('gha_vid', vid);
      }
    }catch(e){ vid = ''; }                               // incógnito: cuenta la visita igual
    var body = JSON.stringify({ path:p, vid:vid, ref:(document.referrer||'') });
    if(navigator.sendBeacon){
      navigator.sendBeacon('/api/track', new Blob([body], {type:'application/json'}));
    }else{
      fetch('/api/track', {method:'POST', headers:{'Content-Type':'application/json'}, body:body, keepalive:true, credentials:'same-origin'}).catch(function(){});
    }
  }catch(e){}
})();

/* ---------------- AVISO A VISITANTES RECURRENTES ("nudge") ----------------
   Solo para quien YA visitó el sitio antes (regresa): le ofrecemos ayuda y
   recogemos sus datos en la MISMA bandeja de mensajes (source='visit_nudge').
   Aparece UNA vez, es descartable y no vuelve a salir en ~14 días. Solo en
   páginas públicas de marketing (no admin/pasajeros/checkin/lock/tarjeta).
   Texto EN con ES entre paréntesis. Fail-silent: nunca rompe la página. */
(function(){
  var MIN=60000, DAY=86400000;
  var COOLDOWN=14*DAY;            // no repetir el aviso durante 14 días
  var RETURN_AFTER=20*MIN;       // 20 min desde la 1ª visita ⇒ ya "regresa" (no molesta en la 1ª sesión)
  var K_FIRST='gha_first', K_NUDGE='gha_nudge';
  function now(){ return Date.now(); }
  function lang(){ try{ return (window.GHA&&window.GHA.lang)==='es'?'es':'en'; }catch(e){ return 'en'; } }

  // Solo páginas públicas de marketing.
  var path=(location.pathname||'/').toLowerCase();
  var BLOCK=['/admin','/passengers','/checkin','/lock','/tarjeta','/saldo','/inscripcion','/baja'];
  for(var i=0;i<BLOCK.length;i++){ if(path.indexOf(BLOCK[i])===0) return; }
  try{ if(sessionStorage.getItem('gha_signup_pop')) return; }catch(e){}   // ya salió el popup de inscripción en esta visita

  var first=0, lastNudge=0;
  try{
    first=parseInt(localStorage.getItem(K_FIRST)||'0',10)||0;
    if(!first){ localStorage.setItem(K_FIRST, String(now())); return; }  // 1ª visita: registra y no molesta
    lastNudge=parseInt(localStorage.getItem(K_NUDGE)||'0',10)||0;
  }catch(e){ return; }   // incógnito / sin storage: no molestar
  if((now()-first) < RETURN_AFTER) return;                 // aún en la 1ª visita
  if(lastNudge && (now()-lastNudge) < COOLDOWN) return;    // ya se mostró hace poco

  var shown=false, timer=null;
  function onScroll(){
    var h=document.documentElement;
    var denom=(h.scrollHeight-h.clientHeight)||1;
    if(((h.scrollTop||document.body.scrollTop)/denom) > 0.45) trigger();
  }
  function disarm(){ if(timer){ clearTimeout(timer); timer=null; } window.removeEventListener('scroll', onScroll); }
  function arm(){ timer=setTimeout(trigger, 22000); window.addEventListener('scroll', onScroll, {passive:true}); }  // 22 s o 45 % de scroll
  function trigger(){
    if(shown) return;
    /* No en la misma visita en que salió el popup de inscripción (signup.js). */
    try{ if(sessionStorage.getItem('gha_signup_pop')){ disarm(); return; } }catch(e){}
    /* No encimarse con el popup de Black Friday: reintenta cuando se cierre. */
    if(document.getElementById('bfPop')){ disarm(); timer=setTimeout(trigger, 8000); return; }
    /* Ni tapar una ficha de viaje o una reserva abierta: reintenta después. */
    if(document.querySelector('#dtDrop.open, #bkDrop.open')){ disarm(); timer=setTimeout(trigger, 8000); return; }
    shown=true; disarm(); try{ localStorage.setItem(K_NUDGE, String(now())); }catch(e){} render();
  }

  function injectStyles(){
    if(document.getElementById('ghn-css')) return;
    var s=document.createElement('style'); s.id='ghn-css';
    s.textContent=
      '.ghn-back{position:fixed;inset:0;z-index:9998;background:rgba(17,48,47,.55);backdrop-filter:blur(2px);display:flex;align-items:center;justify-content:center;padding:18px;opacity:0;transition:opacity .25s ease}'
     +'.ghn-back.on{opacity:1}'
     +'.ghn-card{position:relative;z-index:9999;width:100%;max-width:440px;background:#fff;border-radius:16px;box-shadow:0 24px 60px rgba(17,48,47,.35);border:1px solid #e2ddd0;overflow:hidden;transform:translateY(14px);transition:transform .28s ease}'
     +'.ghn-back.on .ghn-card{transform:translateY(0)}'
     +'.ghn-head{background:#11302f;color:#fbf8f1;padding:20px 22px}'
     +'.ghn-head h3{margin:0;font-size:19px;line-height:1.25;font-weight:700}'
     +'.ghn-head p{margin:8px 0 0;font-size:13px;line-height:1.5;color:rgba(251,248,241,.82)}'
     +'.ghn-x{position:absolute;top:12px;right:12px;width:32px;height:32px;border:0;border-radius:50%;background:rgba(251,248,241,.14);color:#fbf8f1;font-size:19px;line-height:1;cursor:pointer}'
     +'.ghn-x:hover{background:rgba(251,248,241,.26)}'
     +'.ghn-body{padding:18px 22px 22px}'
     +'.ghn-f{margin:0 0 11px}'
     +'.ghn-f label{display:block;font-size:12px;font-weight:700;color:#3c534f;margin:0 0 4px}'
     +'.ghn-f input,.ghn-f select,.ghn-f textarea{width:100%;box-sizing:border-box;padding:10px 12px;border:1px solid #cfc8b8;border-radius:9px;font:inherit;font-size:14px;background:#fff;color:#11302f}'
     +'.ghn-f select{-webkit-appearance:none;appearance:none;background:#fff url("data:image/svg+xml;utf8,<svg xmlns=\'http://www.w3.org/2000/svg\' width=\'12\' height=\'8\'><path d=\'M1 1l5 5 5-5\' stroke=\'%2311302f\' stroke-width=\'2\' fill=\'none\'/></svg>") no-repeat right 12px center}'
     +'.ghn-f textarea{min-height:64px;resize:vertical}'
     +'.ghn-f input:focus,.ghn-f select:focus,.ghn-f textarea:focus{outline:none;border-color:#cf9f54;box-shadow:0 0 0 3px rgba(207,159,84,.18)}'
     +'.ghn-btn{width:100%;margin-top:6px;padding:13px;border:0;border-radius:10px;background:#cf9f54;color:#11302f;font-weight:800;font-size:15px;cursor:pointer}'
     +'.ghn-btn:hover{background:#c0902f}'
     +'.ghn-btn:disabled{opacity:.6;cursor:default}'
     +'.ghn-err{color:#b23b2e;font-size:12.5px;margin:2px 0 8px;min-height:1px}'
     +'.ghn-alt{display:block;text-align:center;margin-top:12px;color:#3c534f;font-size:12px}'
     +'.ghn-hp{position:absolute;left:-9999px;width:1px;height:1px;overflow:hidden}'
     +'.ghn-ok{padding:30px 22px;text-align:center}'
     +'.ghn-ok b{display:block;font-size:18px;color:#11302f;margin-bottom:6px}'
     +'.ghn-ok span{color:#3c534f;font-size:14px}';
    document.head.appendChild(s);
  }

  function render(){
    injectStyles();
    var es=lang()==='es';
    var back=document.createElement('div'); back.className='ghn-back';
    back.setAttribute('role','dialog'); back.setAttribute('aria-modal','true'); back.setAttribute('aria-label', es?'Te ayudamos':'We can help');
    function opt(en, esL){ return '<option value="'+en.replace(/"/g,'')+'">'+en+' ('+esL+')</option>'; }
    back.innerHTML=
      '<div class="ghn-card">'
       +'<button type="button" class="ghn-x" aria-label="'+(es?'Cerrar':'Close')+'">&times;</button>'
       +'<div class="ghn-head">'
         +'<h3>We noticed your interest in Galápagos 🐢<br><span style="font-weight:600;font-size:15px;opacity:.9">(Notamos tu interés en Galápagos)</span></h3>'
         +'<p>Can we help you plan it? Leave your details and a local from our family — not a call centre — will reach out.<br>'
           +'(¿Te ayudamos a planearlo? Déjanos tus datos y un local de nuestra familia — no un call center — te escribirá.)</p>'
       +'</div>'
       +'<form class="ghn-body" novalidate>'
         +'<div class="ghn-err" id="ghnErr"></div>'
         +'<div class="ghn-f"><label>Your name (Tu nombre)</label><input name="name" autocomplete="name" required></div>'
         +'<div class="ghn-f"><label>Email</label><input name="email" type="email" autocomplete="email" placeholder="you@email.com"></div>'
         +'<div class="ghn-f"><label>WhatsApp / phone (WhatsApp / teléfono)</label><input name="phone" type="tel" inputmode="tel" autocomplete="tel" placeholder="+593…"></div>'
         +'<div class="ghn-f"><label>I\'m interested in (Me interesa)</label><select name="interest">'
            +opt('All-inclusive package','Paquete todo incluido')
            +opt('Day tours','Tours de día')
            +opt('Sport fishing','Pesca deportiva')
            +opt('Diving','Buceo')
            +opt('Private / custom trip','Viaje privado')
            +opt('Not sure yet','Aún no sé')
          +'</select></div>'
         +'<div class="ghn-f"><label>Message (Mensaje) — optional</label><textarea name="message" placeholder="Dates, group size… (Fechas, tamaño del grupo…)"></textarea></div>'
         +'<div class="ghn-hp" aria-hidden="true"><label>Company<input name="company" tabindex="-1" autocomplete="off"></label></div>'
         +'<button type="submit" class="ghn-btn">We can help · Te ayudamos</button>'
         +'<a class="ghn-alt" href="#" data-dismiss>No thanks (No, gracias)</a>'
       +'</form>'
      +'</div>';
    document.body.appendChild(back);
    requestAnimationFrame(function(){ back.classList.add('on'); });

    function close(){ back.classList.remove('on'); setTimeout(function(){ if(back.parentNode) back.parentNode.removeChild(back); }, 260); document.removeEventListener('keydown', onKey); }
    function onKey(e){ if(e.key==='Escape') close(); }
    document.addEventListener('keydown', onKey);
    back.addEventListener('click', function(e){ if(e.target===back) close(); });
    back.querySelector('.ghn-x').addEventListener('click', close);
    var dismiss=back.querySelector('[data-dismiss]'); if(dismiss) dismiss.addEventListener('click', function(e){ e.preventDefault(); close(); });

    var form=back.querySelector('form'), errEl=back.querySelector('#ghnErr');
    var nameEl=form.querySelector('[name=name]'); if(nameEl){ try{ nameEl.focus(); }catch(e){} }
    form.addEventListener('submit', function(e){
      e.preventDefault();
      errEl.textContent='';
      var d=Object.fromEntries(new FormData(form).entries());
      var name=(d.name||'').trim(), email=(d.email||'').trim(), phone=(d.phone||'').trim();
      if(!name){ errEl.textContent=es?'Escribe tu nombre.':'Please add your name.'; nameEl&&nameEl.focus(); return; }
      if(!email && !phone){ errEl.textContent=es?'Déjanos tu correo o WhatsApp.':'Please add your email or WhatsApp.'; return; }
      var btn=form.querySelector('.ghn-btn'); btn.disabled=true;
      var payload={ name:name, email:email, phone:phone, interest:(d.interest||'').trim(), message:(d.message||'').trim(), company:(d.company||''), source:'visit_nudge', source_page:location.pathname, lang:es?'es':'en' };
      fetch('/api/contact-message',{method:'POST',headers:{'Content-Type':'application/json',Accept:'application/json'},body:JSON.stringify(payload),credentials:'same-origin'}).then(function(r){
        if(r.ok){
          var card=back.querySelector('.ghn-card');
          card.innerHTML='<div class="ghn-ok"><b>'+(es?'¡Gracias! 🌊':'Thank you! 🌊')+'</b><span>'+(es?'Recibimos tus datos y te contactaremos muy pronto.':'We got your details and will reach out very soon.')+'</span></div>';
          setTimeout(close, 2600);
        }else if(r.status===429){ errEl.textContent=es?'Demasiados envíos. Inténtalo en unos minutos.':'Too many submissions. Please try again in a few minutes.'; btn.disabled=false; }
        else{ errEl.textContent=es?'No se pudo enviar. Inténtalo de nuevo.':'Couldn\'t send. Please try again.'; btn.disabled=false; }
      }).catch(function(){ errEl.textContent=es?'Error de conexión. Revisa tu internet.':'Connection error. Check your internet.'; btn.disabled=false; });
    });
  }

  if(document.readyState==='complete' || document.readyState==='interactive') arm();
  else document.addEventListener('DOMContentLoaded', arm);
})();
