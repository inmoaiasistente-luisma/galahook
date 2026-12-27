/* =========================================================
   GALÁPAGOS HOOK ADVENTURE — Admin
   Owner login + live content editor. Saves to localStorage
   (GHA_CONTENT) which every page reads on load.
   ========================================================= */
(function(){
"use strict";

const CKEY="GHA_CONTENT";              // editor de contenido LOCAL/legacy (solo este navegador, ver docs)
const shell=document.getElementById('shell');
const ES=(function(){ try{ return localStorage.getItem('GHA_LANG')==='es'; }catch(e){ return false; } })();

/* ---- API helpers (sesión por cookie HttpOnly; el navegador nunca accede a Supabase) ---- */
function apiGet(url){ return fetch(url,{headers:{Accept:'application/json'},credentials:'same-origin'}).then(handleRes); }
function apiPost(url, body){ return fetch(url,{method:'POST',headers:{'Content-Type':'application/json',Accept:'application/json'},credentials:'same-origin',body:JSON.stringify(body||{})}).then(handleRes); }
function handleRes(res){ return res.json().catch(function(){return {};}).then(function(data){ return {ok:res.ok,status:res.status,data:data}; }); }
function escapeHtml(s){ return String(s==null?'':s).replace(/[&<>"']/g,function(c){ return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]; }); }
let adminToastTimer;
function adminToast(msg){
  let t=document.querySelector('.toast');
  if(!t){ t=document.createElement('div'); t.className='toast'; t.setAttribute('role','alert'); t.setAttribute('aria-live','assertive'); document.body.appendChild(t); }
  t.textContent=msg; requestAnimationFrame(function(){ t.classList.add('show'); });
  clearTimeout(adminToastTimer); adminToastTimer=setTimeout(function(){ t.classList.remove('show'); },3200);
}
function onUnauthorized(){ adminToast(ES?'Tu sesión expiró. Inicia sesión nuevamente.':'Your session expired. Please sign in again.'); showLogin(); }

/* deep clone + merge (same shape as app.js) */
function clone(o){ return JSON.parse(JSON.stringify(o)); }
function deepMerge(base, over){
  if(Array.isArray(base)) return Array.isArray(over)?over:base;
  if(base && typeof base==='object'){ const out={...base}; if(over&&typeof over==='object'){for(const k in over) out[k]=(k in base)?deepMerge(base[k],over[k]):over[k];} return out; }
  return over!==undefined?over:base;
}
function loadWorking(){
  let stored=null; try{ stored=JSON.parse(localStorage.getItem(CKEY)||'null'); }catch(e){}
  return clone(stored?deepMerge(window.GHA_DEFAULT,stored):window.GHA_DEFAULT);
}
let W = loadWorking();
let dirty=false;

/* ---------- icons ---------- */
const I={
  save:'<svg viewBox="0 0 24 24" width="15" height="15"><path d="M5 3h12l4 4v14H5z" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/><path d="M8 3v6h7V3M8 21v-7h8v7" fill="none" stroke="currentColor" stroke-width="2"/></svg>',
  eye:'<svg viewBox="0 0 24 24" width="15" height="15"><path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12z" fill="none" stroke="currentColor" stroke-width="2"/><circle cx="12" cy="12" r="3" fill="none" stroke="currentColor" stroke-width="2"/></svg>',
  eyeOff:'<svg viewBox="0 0 24 24" width="15" height="15"><path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12z" fill="none" stroke="currentColor" stroke-width="2"/><circle cx="12" cy="12" r="3" fill="none" stroke="currentColor" stroke-width="2"/><line x1="3" y1="3" x2="21" y2="21" stroke="currentColor" stroke-width="2"/></svg>',
  out:'<svg viewBox="0 0 24 24" width="15" height="15"><path d="M14 4h5v16h-5M14 12H4M7 8l-3 4 3 4" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>',
};

/* ============ LOGIN ============ */
/* La cookie de sesión es HttpOnly: el navegador no puede verla. Esta marca solo
   dice si en este equipo quedó una sesión abierta, para elegir qué pintar
   mientras el servidor contesta. No da acceso a nada. */
const SEEN_KEY='gha_admin_seen';
let entered=false;                     // ya se mostró el panel en esta carga
function markSeen(on){ try{ if(on) localStorage.setItem(SEEN_KEY,'1'); else localStorage.removeItem(SEEN_KEY); }catch(e){} }
function wasSeen(){ try{ return localStorage.getItem(SEEN_KEY)==='1'; }catch(e){ return false; } }
function showLogin(){
  { const tb=document.getElementById('appTabs'); if(tb) tb.remove(); document.body.classList.remove('app-mode','app-home-on'); }
  markSeen(false);
  shell.innerHTML=
   '<div class="login"><form class="login-card" id="loginForm">'
   +'<img src="assets/img/logo-256.webp" alt="logo">'
   +'<h1>Owner Login</h1><p>Galápagos Hook Adventure · Admin</p>'
   +'<div class="err" id="loginErr"></div>'
   +'<div class="field"><label>Email</label><input type="email" id="aEmail" autocomplete="username" required></div>'
   +'<div class="field"><label>Password</label><div style="position:relative">'
     +'<input type="password" id="aPass" autocomplete="current-password" required style="padding-right:44px">'
     +'<button type="button" id="aPassToggle" aria-label="Show password" aria-pressed="false" style="position:absolute;right:4px;top:50%;transform:translateY(-50%);width:36px;height:36px;display:flex;align-items:center;justify-content:center;background:none;border:none;padding:0;cursor:pointer;color:var(--ink-soft)">'+I.eye+'</button>'
   +'</div></div>'
   +'<button type="submit" class="btn btn-gold btn-block" id="loginBtn" style="margin-top:8px">Log in</button>'
   +'<p style="margin:16px 0 0"><a href="/" style="color:var(--sea);font-weight:600;font-size:13px">← Back to site</a></p>'
   +'</form></div>';
  const btn=document.getElementById('loginBtn'), errEl=document.getElementById('loginErr');
  const passInput=document.getElementById('aPass'), passToggle=document.getElementById('aPassToggle');
  passToggle.addEventListener('click',function(){
    const show=passInput.type==='password';
    passInput.type=show?'text':'password';
    passToggle.innerHTML=show?I.eyeOff:I.eye;
    passToggle.setAttribute('aria-pressed',show?'true':'false');
    passToggle.setAttribute('aria-label',show?(ES?'Ocultar contraseña':'Hide password'):(ES?'Mostrar contraseña':'Show password'));
  });
  document.getElementById('loginForm').addEventListener('submit',function(e){
    e.preventDefault();
    const em=document.getElementById('aEmail').value.trim();
    const pw=document.getElementById('aPass').value;
    if(!em||!pw) return;
    errEl.classList.remove('show'); btn.disabled=true; const lbl=btn.textContent; btn.textContent=ES?'Ingresando…':'Signing in…';
    apiPost('/api/admin-login',{email:em,password:pw}).then(function(r){
      if(r.ok && r.data && r.data.authenticated){ showAdmin(r.data.user); return; }
      const code=r.data && r.data.error;
      errEl.textContent = (code==='NO_ACCESS')
        ? (ES?'No tienes acceso a este panel.':'You do not have access to this panel.')
        : (ES?'Correo o contraseña incorrectos.':'Invalid email or password.');
      errEl.classList.add('show'); btn.disabled=false; btn.textContent=lbl;
    }).catch(function(){
      errEl.textContent=ES?'No pudimos iniciar sesión. Inténtalo nuevamente.':'We could not sign you in. Please try again.'; errEl.classList.add('show');
      btn.disabled=false; btn.textContent=lbl;
    });
  });
}
/* Etiquetas de rol para la interfaz */
function roleLabel(role){
  if(role==='owner') return ES?'Administrador maestro':'Master administrator';
  if(role==='admin') return ES?'Administrador':'Administrator';
  if(role==='staff') return ES?'Personal operativo':'Staff';
  return '';
}

/* ============ Fase 9 — matriz de permisos en la interfaz ============
   La compuerta REAL vive en el servidor (requireWriter / requireSaleWriter).
   Aquí solo se ocultan los controles que el rol no puede usar, para no
   ofrecer botones que devolverían 403.

     owner → ve todo y modifica todo.
     admin → ve exactamente lo mismo, pero SOLO LECTURA.
     staff → operativo sin dinero; su única escritura es registrar ventas. */
let ROLE='';
function canWrite(){ return ROLE==='owner'; }
function canRecordSale(){ return ROLE==='owner' || ROLE==='staff'; }
/* Aviso visible para que el admin entienda por qué no hay botones. */
function readOnlyBanner(){
  if(canWrite()) return null;
  return el('<div class="ro-note">'+(ES
    ?'Solo lectura · tu rol puede consultar toda la información, pero no modificarla.'
    :'Read-only · your role can view everything, but cannot modify it.')+'</div>');
}

/* ============ helpers to build bound fields ============ */
function el(html){ const d=document.createElement('div'); d.innerHTML=html.trim(); return d.firstChild; }
/* Móvil (≤760px): las tablas .bk-table se muestran como TARJETAS y cada celda
   necesita su etiqueta. bkLabelTables() copia el texto de cada <th> al
   data-label de su <td> (solo texto: textContent, nunca HTML). Un observador
   lo repite cuando cualquier pantalla vuelve a pintar sus filas. */
function bkLabelTables(root){
  const tables=(root||document).querySelectorAll('table.bk-table');
  Array.prototype.forEach.call(tables,function(t){
    const ths=t.querySelectorAll('thead th'); if(!ths.length) return;
    const labels=Array.prototype.map.call(ths,function(th){ return (th.textContent||'').trim(); });
    Array.prototype.forEach.call(t.querySelectorAll('tbody tr'),function(tr){
      let i=0;
      Array.prototype.forEach.call(tr.children,function(td){
        if(td.tagName!=='TD') return;
        if(!td.hasAttribute('data-label')) td.setAttribute('data-label', labels[i]||'');
        i+=(+td.getAttribute('colspan')||1);
      });
    });
  });
}
(function(){
  if(typeof MutationObserver==='undefined') return;
  let queued=false;
  new MutationObserver(function(){
    if(queued) return; queued=true;
    (window.requestAnimationFrame||setTimeout)(function(){ queued=false; bkLabelTables(document); });
  }).observe(document.documentElement,{childList:true,subtree:true});
})();
function setDirty(){ dirty=true; const s=document.getElementById('saveState'); if(s){ s.textContent='Unsaved changes'; s.classList.add('show'); } }

function biField(label, obj, key, textarea){
  const wrap=el('<div class="ed-field"><label>'+label+'</label></div>');
  const row=el('<div class="ed-row"></div>');
  [['en','EN'],['es','ES']].forEach(([lng,tag])=>{
    if(typeof obj[key]!=='object'||obj[key]===null) obj[key]={en:obj[key]||'',es:obj[key]||''};
    const f=document.createElement(textarea?'textarea':'input');
    f.value=obj[key][lng]||'';
    f.placeholder=tag;
    f.addEventListener('input',()=>{ obj[key][lng]=f.value; setDirty(); });
    const c=el('<div></div>'); const lab=el('<label style="opacity:.6;font-size:10px">'+tag+'</label>'); c.appendChild(lab); c.appendChild(f);
    row.appendChild(c);
  });
  wrap.appendChild(row); return wrap;
}
function strField(label, obj, key){
  const wrap=el('<div class="ed-field"><label>'+label+'</label></div>');
  const f=document.createElement('input'); f.value=obj[key]||'';
  f.addEventListener('input',()=>{ obj[key]=f.value; setDirty(); });
  wrap.appendChild(f); return wrap;
}
function numField(label, obj, key){
  const wrap=el('<div class="ed-field"><label>'+label+'</label></div>');
  const box=el('<div class="price-in"><span>$</span></div>');
  const f=document.createElement('input'); f.type='number'; f.value=obj[key]||0; f.min=0;
  f.addEventListener('input',()=>{ obj[key]=parseInt(f.value||'0',10); setDirty(); });
  box.appendChild(f); wrap.appendChild(box); return wrap;
}
/* HOTFIX precios: el precio canónico lo administra el servidor (tour-catalog.js);
   la edición desde el panel (localStorage) ya no controla el precio público.
   Campo de precio de solo lectura con nota, hasta que exista la tabla de precios
   editable en Supabase (trabajo separado). No bloquea textos/imágenes/itinerarios. */
function readOnlyPriceField(label, obj, key){
  const wrap=el('<div class="ed-field"><label>'+label+'</label></div>');
  const box=el('<div class="price-in"><span>$</span></div>');
  const f=document.createElement('input'); f.type='number'; f.value=obj[key]||0; f.readOnly=true; f.disabled=true;
  box.appendChild(f); wrap.appendChild(box);
  wrap.appendChild(el('<div class="bk-sub-hint" style="margin-top:6px">'+(ES
    ? 'Precio administrado en el servidor. Los precios de PAQUETES se editan en la sección “Precios de paquetes”; este editor de contenido no cambia el precio.'
    : 'Price managed by the server. PACKAGE prices are edited in the “Package pricing” section; this content editor does not change the price.')+'</div>'));
  return wrap;
}
function imgField(label, obj, key){
  const wrap=el('<div class="ed-field"><label>'+label+'</label><div class="img-edit"></div></div>');
  const row=wrap.querySelector('.img-edit');
  const thumb=el('<div class="thumb"></div>'); thumb.style.backgroundImage='url('+obj[key]+')';
  const acts=el('<div class="img-actions"></div>');
  const path=document.createElement('input'); path.value=obj[key]||''; path.placeholder='image path or URL';
  path.addEventListener('input',()=>{ obj[key]=path.value; thumb.style.backgroundImage='url('+path.value+')'; setDirty(); });
  const up=el('<label class="mini-btn">⬆ Upload photo<input type="file" accept="image/*" hidden></label>');
  up.querySelector('input').addEventListener('change',ev=>{
    const file=ev.target.files[0]; if(!file) return;
    const rd=new FileReader();
    rd.onload=()=>{ obj[key]=rd.result; path.value='(uploaded image)'; thumb.style.backgroundImage='url('+rd.result+')'; setDirty(); };
    rd.readAsDataURL(file);
  });
  acts.appendChild(path); acts.appendChild(up);
  row.appendChild(thumb); row.appendChild(acts);
  return wrap;
}
function card(title, hintHTML){
  const c=el('<div class="ed-card"></div>');
  if(title) c.appendChild(el('<h3>'+title+'</h3>'));
  if(hintHTML) c.appendChild(el('<p class="hint">'+hintHTML+'</p>'));
  return c;
}
function includesEditor(arr){
  const box=el('<div class="ed-field"><label>What\'s included (EN · ES)</label></div>');
  function rowFor(item,idx){
    const r=el('<div class="inc-row"></div>');
    const a=document.createElement('input'); a.value=item.en||''; a.placeholder='EN';
    const b=document.createElement('input'); b.value=item.es||''; b.placeholder='ES';
    a.addEventListener('input',()=>{item.en=a.value;setDirty();});
    b.addEventListener('input',()=>{item.es=b.value;setDirty();});
    const del=el('<button class="mini-btn danger" type="button">✕</button>');
    del.addEventListener('click',()=>{ arr.splice(idx,1); rebuild(); setDirty(); });
    r.appendChild(a); r.appendChild(b); r.appendChild(del); return r;
  }
  function rebuild(){ [...box.querySelectorAll('.inc-row,.add-inc')].forEach(n=>n.remove());
    arr.forEach((it,i)=>box.appendChild(rowFor(it,i)));
    const add=el('<button class="mini-btn add-inc" type="button" style="margin-top:4px">+ Add line</button>');
    add.addEventListener('click',()=>{ arr.push({en:'',es:''}); rebuild(); setDirty(); });
    box.appendChild(add);
  }
  rebuild(); return box;
}

/* ============ PANELS ============ */
function panelSite(){
  const p=el('<div></div>');
  const m=W.meta;
  const c1=card('Brand & Contact','These appear in the header, footer and WhatsApp links across the site.');
  c1.appendChild(biField('Slogan',m,'slogan'));
  const r=el('<div class="ed-row"></div>');
  r.appendChild(strField('WhatsApp number',m,'whatsapp'));
  r.appendChild(strField('Phone',m,'phone'));
  r.appendChild(strField('Email',m,'email'));
  const r2=el('<div class="ed-row"></div>');
  r2.appendChild(strField('Instagram handle',m,'instagram'));
  r2.appendChild(strField('TikTok handle',m,'tiktok'));
  c1.appendChild(r); c1.appendChild(r2);
  c1.appendChild(biField('Address — Galápagos (HQ)',m,'address'));
  c1.appendChild(biField('Address — USA office (Florida)',m,'addressUs'));
  c1.appendChild(biField('Opening hours',m,'hours'));
  p.appendChild(c1);
  return p;
}
function panelHero(){
  const p=el('<div></div>'); const h=W.hero;
  const c=card('Hero headline','The big text on the home page.');
  c.appendChild(biField('Kicker (small label)',h,'kicker'));
  c.appendChild(biField('Title',h,'title'));
  c.appendChild(biField('Script line',h,'script'));
  c.appendChild(biField('Subtitle',h,'sub',true));
  p.appendChild(c);
  const ci=card('Hero slideshow images','These cross-fade behind the headline. Add, replace or remove.');
  function rebuild(){
    [...ci.querySelectorAll('.slide-row,.add-slide')].forEach(n=>n.remove());
    h.slides.forEach((src,i)=>{
      const row=el('<div class="slide-row" style="display:flex;gap:12px;align-items:center;margin-bottom:12px"></div>');
      const fakeObj={src:src};
      const f=imgField('Slide '+(i+1),fakeObj,'src');
      // bind back to array
      f.querySelectorAll('input').forEach(inp=>inp.addEventListener('input',()=>{h.slides[i]=fakeObj.src;}));
      f.querySelector('input[type=file]').addEventListener('change',()=>{ setTimeout(()=>{h.slides[i]=fakeObj.src;},60); });
      f.style.flex='1';
      const del=el('<button class="mini-btn danger" type="button">Remove</button>');
      del.addEventListener('click',()=>{ h.slides.splice(i,1); rebuild(); setDirty(); });
      row.appendChild(f); row.appendChild(del); ci.appendChild(row);
    });
    const add=el('<button class="add-btn add-slide" type="button">+ Add slide</button>');
    add.addEventListener('click',()=>{ h.slides.push('assets/img/kicker-day.jpg'); rebuild(); setDirty(); });
    ci.appendChild(add);
  }
  rebuild(); p.appendChild(ci);
  return p;
}
function listPanel(arr, opts){
  // opts: {title, hint, titleField(item), build(card,item,idx), template()}
  const p=el('<div></div>');
  function rebuild(){
    p.innerHTML='';
    arr.forEach((item,idx)=>{
      const c=card('','');
      const head=el('<div class="item-head"><h3 style="margin:0">'+opts.titleField(item)+'</h3></div>');
      const right=el('<div style="display:flex;gap:8px"></div>');
      const del=el('<button class="mini-btn danger" type="button">Delete</button>');
      del.addEventListener('click',()=>{ if(confirm('Delete this item?')){ arr.splice(idx,1); rebuild(); setDirty(); } });
      right.appendChild(del); head.appendChild(right);
      c.appendChild(head);
      const bodyWrap=el('<div style="margin-top:16px"></div>');
      opts.build(bodyWrap,item,idx, ()=>{ // onTitleChange
        head.querySelector('h3').textContent=opts.titleField(item);
      });
      c.appendChild(bodyWrap);
      p.appendChild(c);
    });
    const add=el('<button class="add-btn" type="button">+ '+opts.addLabel+'</button>');
    add.addEventListener('click',()=>{ arr.push(opts.template()); rebuild(); setDirty(); });
    p.appendChild(add);
  }
  rebuild(); return p;
}
function panelPackages(){
  return listPanel(W.packages,{
    addLabel:'Add package', titleField:it=>(it.name&&it.name.en?it.name.en:'Package')+' · '+(it.days&&it.days.en?it.days.en:''),
    template:()=>({id:'p'+Date.now(),img:'assets/img/lagoon.jpg',days:{en:'',es:''},nights:{en:'',es:''},price:0,popular:false,name:{en:'New package',es:''},blurb:{en:'',es:''},includes:[{en:'',es:''}]}),
    build:(c,it,idx,onTitle)=>{
      c.appendChild(imgField('Photo',it,'img'));
      const r=el('<div class="ed-row"></div>'); r.appendChild(biField('Days',it,'days')); r.appendChild(biField('Nights',it,'nights')); c.appendChild(r);
      const nm=biField('Name',it,'name'); nm.querySelectorAll('input').forEach(i=>i.addEventListener('input',onTitle)); c.appendChild(nm);
      c.appendChild(readOnlyPriceField('Price (per person)',it,'price'));
      const pop=el('<div class="ed-field"><label style="display:flex;align-items:center;gap:9px;text-transform:none;letter-spacing:0;font-size:14px;cursor:pointer"><input type="checkbox" style="width:auto"> Mark as “Most Popular”</label></div>');
      const cb=pop.querySelector('input'); cb.checked=!!it.popular; cb.addEventListener('change',()=>{ if(cb.checked) W.packages.forEach(x=>x.popular=false); it.popular=cb.checked; setDirty(); });
      c.appendChild(pop);
      c.appendChild(includesEditor(it.includes));
    }
  });
}
function panelTours(){
  return listPanel(W.tours,{
    addLabel:'Add tour', titleField:it=>it.name&&it.name.en?it.name.en:'Tour',
    template:()=>({id:'t'+Date.now(),cat:'adventure',img:'assets/img/kicker-day.jpg',name:{en:'New tour',es:''},duration:{en:'',es:''},tag:{en:'Adventure',es:'Aventura'},price:0,priceLabel:{en:'per person',es:'por persona'},blurb:{en:'',es:''}}),
    build:(c,it,idx,onTitle)=>{
      c.appendChild(imgField('Photo',it,'img'));
      const nm=biField('Name',it,'name'); nm.querySelectorAll('input').forEach(i=>i.addEventListener('input',onTitle)); c.appendChild(nm);
      const r=el('<div class="ed-row"></div>');
      const catWrap=el('<div class="ed-field"><label>Category</label></div>');
      const sel=document.createElement('select');
      ['snorkeling','adventure','diving','private'].forEach(cat=>{ const o=document.createElement('option'); o.value=cat; o.textContent=cat; if(it.cat===cat)o.selected=true; sel.appendChild(o); });
      sel.addEventListener('change',()=>{it.cat=sel.value;setDirty();}); catWrap.appendChild(sel);
      r.appendChild(catWrap); r.appendChild(biField('Duration',it,'duration')); c.appendChild(r);
      c.appendChild(biField('Tag (badge)',it,'tag'));
      const r2=el('<div class="ed-row"></div>'); r2.appendChild(readOnlyPriceField('Price (0 = custom quote)',it,'price')); r2.appendChild(biField('Price label',it,'priceLabel')); c.appendChild(r2);
      c.appendChild(biField('Description',it,'blurb',true));
    }
  });
}
function panelFishing(){
  const p=el('<div></div>'); const f=W.fishing;
  const c=card('Sport fishing intro','');
  c.appendChild(biField('Intro paragraph',f,'intro',true));
  c.appendChild(biField('Season note',f,'note',true));
  p.appendChild(c);
  const cs=card('Species','');
  cs.appendChild(includesEditor(f.species)); p.appendChild(cs);
  const ct=card('Charters & prices','Set price to 0 for “custom quote”.');
  const sub=listPanel(f.trips,{
    addLabel:'Add charter', titleField:it=>it.name&&it.name.en?it.name.en:'Charter',
    template:()=>({id:'f'+Date.now(),name:{en:'New charter',es:''},duration:{en:'',es:''},price:0}),
    build:(cc,it,idx,onTitle)=>{ const nm=biField('Name',it,'name'); nm.querySelectorAll('input').forEach(i=>i.addEventListener('input',onTitle)); cc.appendChild(nm); cc.appendChild(biField('Duration',it,'duration')); cc.appendChild(readOnlyPriceField('Price',it,'price')); }
  });
  ct.appendChild(sub); p.appendChild(ct);
  const ci=card('Fishing photos','Shown in the rotating reel on the Sport Fishing page.');
  f.photos.forEach((src,i)=>{ const o={src:src}; const fld=imgField('Photo '+(i+1),o,'src'); fld.querySelectorAll('input').forEach(inp=>inp.addEventListener('input',()=>{f.photos[i]=o.src;})); fld.querySelector('input[type=file]').addEventListener('change',()=>setTimeout(()=>{f.photos[i]=o.src;},60)); ci.appendChild(fld); });
  p.appendChild(ci);
  return p;
}
function panelStory(){
  const p=el('<div></div>');
  const a=card('About / Our Story','');
  a.appendChild(biField('Title',W.about,'title'));
  a.appendChild(biField('Story (use a blank line for new paragraph)',W.about,'body',true));
  a.appendChild(imgField('About image',W.about,'image'));
  p.appendChild(a);
  const av=card('Values (4 cards)','');
  W.about.values.forEach((v,i)=>{ const r=el('<div style="border-top:1px solid var(--line-on-dark);padding-top:14px;margin-top:14px"></div>'); r.appendChild(biField('Value '+(i+1)+' title',v,'title')); r.appendChild(biField('Text',v,'text')); av.appendChild(r); });
  p.appendChild(av);
  const cz=card('Conservation','');
  cz.appendChild(biField('Title',W.conservation,'title'));
  cz.appendChild(biField('Body',W.conservation,'body',true));
  W.conservation.pillars.forEach((v,i)=>{ const r=el('<div style="border-top:1px solid var(--line-on-dark);padding-top:14px;margin-top:14px"></div>'); r.appendChild(biField('Pillar '+(i+1)+' title',v,'title')); r.appendChild(biField('Text',v,'text')); cz.appendChild(r); });
  p.appendChild(cz);
  return p;
}

/* ============ RESERVAS · calendario + tabla + detalle ============
   Fuente de verdad: Supabase vía /api/admin-bookings.
   Los permisos los impone SIEMPRE el servidor; aquí solo se adapta la UI. */

/* ---- fechas (siempre en horario local, sin desfase de zona) ---- */
function bkPad(n){ return String(n).padStart(2,'0'); }
function bkYmd(d){ return d.getFullYear()+'-'+bkPad(d.getMonth()+1)+'-'+bkPad(d.getDate()); }
function bkParseYmd(s){ const p=String(s||'').split('-'); return new Date(+p[0],(+p[1]||1)-1,(+p[2]||1)); }
function bkToday(){ return bkYmd(new Date()); }
function bkMonthBounds(y,m){ return [bkYmd(new Date(y,m,1)), bkYmd(new Date(y,m+1,0))]; }
function bkMonthLabel(y,m){
  try{ return bkParseYmd(bkYmd(new Date(y,m,1))).toLocaleDateString(ES?'es-ES':'en-US',{month:'long',year:'numeric'}); }
  catch(e){ return (m+1)+'/'+y; }
}
function bkDayLabel(s){
  try{ return bkParseYmd(s).toLocaleDateString(ES?'es-ES':'en-US',{day:'numeric',month:'long'}); }
  catch(e){ return s; }
}
function bkFmtDate(s){ if(!s) return '—'; try{ return bkParseYmd(s).toLocaleDateString(ES?'es-ES':'en-US',{day:'2-digit',month:'short'}); }catch(e){ return escapeHtml(s); } }
function bkFmtDT(s){ if(!s) return '—'; try{ return new Date(s).toLocaleString(ES?'es-ES':'en-US'); }catch(e){ return escapeHtml(s); } }
function bkMoney(cents, cur){
  if(cents==null) return '—';
  try{ return new Intl.NumberFormat('en-US',{style:'currency',currency:String(cur||'usd').toUpperCase()}).format(cents/100); }
  catch(e){ return '$'+(cents/100); }
}

/* ---- badges compactos (color + texto siempre visible) ---- */
const BK_PAY_KIND ={paid:'ok',deposit_paid:'warn',pending:'warn',processing:'warn',failed:'bad',refunded:'muted',not_required:'info'};
/* Depósito del 30 %: la lógica de pintado vive en admin-deposit.js (se carga antes). */
const DEPOSIT=window.ghaAdminDeposit({ES:ES,escapeHtml:escapeHtml,money:bkMoney,fmtDate:bkFmtDate,fmtDT:bkFmtDT,canWrite:canWrite,apiPost:apiPost,adminToast:adminToast,onUnauthorized:onUnauthorized,confirm:function(m){return confirm(m);}});
function bkPayLabel(s){ return DEPOSIT.payLabel(s); }
const BK_BOOK_KIND={confirmed:'ok',pending_payment:'warn',new:'info',cancelled:'bad',completed:'muted',failed:'bad'};
function bkBadge(txt,kind){ return '<span class="bdg bdg-'+(kind||'muted')+'">'+escapeHtml(txt||'')+'</span>'; }

/* ---- campos de filtro ---- */
function bkSelectField(label, options){
  const wrap=el('<div class="ed-field"><label>'+label+'</label></div>');
  const s=document.createElement('select');
  options.forEach(function(o){ const opt=document.createElement('option'); opt.value=o[0]; opt.textContent=o[1]; s.appendChild(opt); });
  wrap.appendChild(s); return {wrap:wrap, select:s};
}
function bkDateField(label){
  const wrap=el('<div class="ed-field"><label>'+label+'</label></div>');
  const i=document.createElement('input'); i.type='date'; wrap.appendChild(i); return {wrap:wrap, input:i};
}

/* ---- consultas ---- */
function bkQS(o){
  const q=[];
  Object.keys(o).forEach(function(k){ const v=o[k]; if(v!==''&&v!=null) q.push(k+'='+encodeURIComponent(v)); });
  return q.join('&');
}
/* Descarga el rango completo (paginando) para agregar el calendario. */
function bkFetchAll(params, maxPages){
  const out=[]; const max=maxPages||6; let page=1;
  function step(){
    return apiGet('/api/admin-bookings?'+bkQS(Object.assign({},params,{page:page,limit:100}))).then(function(r){
      if(r.status===401){ onUnauthorized(); return null; }
      if(!r.ok) throw new Error('load');
      const list=(r.data&&r.data.bookings)||[]; const pg=(r.data&&r.data.pagination)||{};
      out.push.apply(out,list);
      if(page<(pg.totalPages||1) && page<max){ page++; return step(); }
      return {rows:out, truncated:(pg.totalPages||1)>max};
    });
  }
  return step();
}

/* ---- detalle (modal compacto) ---- */
function bkModal(){
  let m=document.getElementById('bkDetail');
  if(!m){
    m=el('<div class="bk-modal" id="bkDetail"><div class="bk-modal-card" role="dialog" aria-modal="true">'
      +'<button class="bk-modal-x" type="button" aria-label="Close">&times;</button>'
      +'<div class="bk-modal-body"></div></div></div>');
    document.body.appendChild(m);
    m.addEventListener('click',function(e){ if(e.target===m) bkCloseModal(); });
    m.querySelector('.bk-modal-x').addEventListener('click',bkCloseModal);
    document.addEventListener('keydown',function(e){ if(e.key==='Escape') bkCloseModal(); });
  }
  return m;
}
function bkCloseModal(){ const m=document.getElementById('bkDetail'); if(m) m.classList.remove('open'); }
function bkDl(label,val){ return '<div class="bk-dl"><span>'+label+'</span><b>'+val+'</b></div>'; }
function bkMailTo(v){ return v?('<a href="mailto:'+escapeHtml(v)+'">'+escapeHtml(v)+'</a>'):'—'; }
function bkTelTo(v){ return v?('<a href="tel:'+escapeHtml(v)+'">'+escapeHtml(v)+'</a>'):'—'; }

/* Detalle de STAFF: solo lectura, sin datos financieros y SIN controles. */
function bkStaffDetail(b){
  const m=bkModal(), body=m.querySelector('.bk-modal-body');
  body.innerHTML='<h3>'+escapeHtml(b.booking_code||'')+'</h3>'
    +'<div class="bk-dls">'
      +bkDl('Tour', escapeHtml(b.tour_name||'—'))
      +bkDl(ES?'Fecha':'Date', escapeHtml(b.booking_date||'—'))
      +bkDl(ES?'Viajeros':'Guests', escapeHtml(b.guests))
      +bkDl(ES?'Cliente':'Customer', escapeHtml(b.customer_name||'—'))
      +bkDl('Email', bkMailTo(b.customer_email))
      +bkDl(ES?'Teléfono':'Phone', bkTelTo(b.customer_phone))
      +(b.notes?bkDl(ES?'Notas':'Notes', escapeHtml(b.notes)):'')
    +'</div>';
  m.classList.add('open');
}
/* ---- QR operativo (owner/admin) ----
   El PNG llega en base64 desde el servidor al rotar; para el QR vigente se
   descarga bajo demanda. Nunca se guarda el token en el navegador. */
function bkQrPanel(b){
  const box=el('<div class="bk-sub"></div>');
  box.innerHTML='<h4>'+(ES?'Código QR':'QR code')+'</h4>'
    +'<p class="bk-sub-hint">'+(ES?'El cliente lo recibe por correo. Escanéalo el día del tour con la cámara del teléfono.'
                                  :'The customer receives it by email. Scan it on the tour day with the phone camera.')+'</p>';
  const imgWrap=el('<div class="bk-qr-img"></div>');
  const acts=el('<div class="bk-sub-acts"></div>');
  const rotateB=el('<button class="mini-btn" type="button">'+(ES?'Rotar QR':'Rotate QR')+'</button>');
  const revokeB=el('<button class="mini-btn danger" type="button">'+(ES?'Revocar QR':'Revoke QR')+'</button>');
  const dlB=el('<a class="mini-btn" style="display:none">'+(ES?'Descargar QR':'Download QR')+'</a>');
  const msg=el('<div class="bk-sub-msg"></div>');

  function showPng(base64, filename, url){
    imgWrap.innerHTML='<img alt="QR" src="data:image/png;base64,'+base64+'">'
      +'<div class="bk-qr-url">'+escapeHtml(url||'')+'</div>';
    dlB.href='data:image/png;base64,'+base64; dlB.download=filename||'qr.png'; dlB.style.display='';
  }
  rotateB.addEventListener('click',function(){
    if(!confirm(ES?'Al rotar, el QR que ya recibió el cliente dejará de funcionar de inmediato. ¿Continuar?'
                  :'Rotating will immediately invalidate the QR the customer already received. Continue?')) return;
    rotateB.disabled=true; const lbl=rotateB.textContent; rotateB.textContent=ES?'Rotando…':'Rotating…';
    apiPost('/api/admin-booking-qr-rotate',{booking_id:b.id}).then(function(r){
      rotateB.disabled=false; rotateB.textContent=lbl;
      if(r.status===401){ onUnauthorized(); return; }
      if(!r.ok||!r.data||!r.data.pngBase64){ msg.className='bk-sub-msg err'; msg.textContent=ES?'No se pudo rotar el QR.':'Could not rotate the QR.'; return; }
      showPng(r.data.pngBase64, r.data.filename, r.data.qrUrl);
      msg.className='bk-sub-msg warn';
      msg.textContent=ES?'QR rotado. El anterior quedó invalidado: descarga el nuevo y envíaselo al cliente.'
                        :'QR rotated. The previous one is now invalid: download the new one and send it to the customer.';
      adminToast(ES?'QR rotado':'QR rotated');
    }).catch(function(){ rotateB.disabled=false; rotateB.textContent=lbl; msg.className='bk-sub-msg err'; msg.textContent=ES?'Error de conexión.':'Connection error.'; });
  });
  revokeB.addEventListener('click',function(){
    if(!confirm(ES?'Revocar dejará el QR inservible para el check-in. ¿Continuar?':'Revoking will make the QR unusable for check-in. Continue?')) return;
    revokeB.disabled=true;
    apiPost('/api/admin-booking-qr-revoke',{booking_id:b.id}).then(function(r){
      revokeB.disabled=false;
      if(r.status===401){ onUnauthorized(); return; }
      if(!r.ok){ msg.className='bk-sub-msg err'; msg.textContent=ES?'No se pudo revocar.':'Could not revoke.'; return; }
      imgWrap.innerHTML=''; dlB.style.display='none';
      msg.className='bk-sub-msg err'; msg.textContent=ES?'QR revocado. Usa "Rotar QR" para emitir uno nuevo.':'QR revoked. Use "Rotate QR" to issue a new one.';
      adminToast(ES?'QR revocado':'QR revoked');
    }).catch(function(){ revokeB.disabled=false; });
  });
  acts.appendChild(rotateB); acts.appendChild(revokeB); acts.appendChild(dlB);
  box.appendChild(imgWrap); box.appendChild(acts); box.appendChild(msg);
  return box;
}

/* ---- estado de notificaciones (owner/admin) ---- */
const BK_NOTIF_KIND={sent:'ok',pending:'warn',sending:'warn',failed:'bad',skipped:'muted'};
function bkNotifPanel(b){
  const box=el('<div class="bk-sub"></div>');
  box.innerHTML='<h4>'+(ES?'Notificaciones':'Notifications')+'</h4>';
  const list=el('<div class="bk-notifs"></div>');
  box.appendChild(list);
  function load(){
    list.innerHTML='<div class="bk-sub-hint">'+(ES?'Cargando…':'Loading…')+'</div>';
    apiGet('/api/admin-booking-notifications?booking_id='+encodeURIComponent(b.id)).then(function(r){
      if(r.status===401){ onUnauthorized(); return; }
      if(!r.ok||!r.data){ list.innerHTML='<div class="bk-sub-msg err">'+(ES?'No se pudo cargar.':'Could not load.')+'</div>'; return; }
      const rows=r.data.notifications||[];
      if(!rows.length){ list.innerHTML='<div class="bk-sub-hint">'+(ES?'Sin correos registrados.':'No emails recorded.')+'</div>'; return; }
      list.innerHTML='';
      rows.forEach(function(n){
        const line=el('<div class="bk-notif"></div>');
        line.innerHTML='<div class="bk-notif-main"><b>'+escapeHtml(n.notification_type)+'</b>'
          +'<small>'+escapeHtml(n.recipient_email)+' · '+(ES?'intentos':'attempts')+' '+escapeHtml(n.attempts)+'</small></div>'
          +'<div>'+bkBadge(n.status, BK_NOTIF_KIND[n.status])+'</div>';
        if(n.status==='failed'){
          const rb=el('<button class="mini-btn" type="button">'+(ES?'Reintentar':'Retry')+'</button>');
          rb.addEventListener('click',function(){
            rb.disabled=true; rb.textContent=ES?'Enviando…':'Sending…';
            apiPost('/api/admin-email-retry',{notification_id:n.id}).then(function(rr){
              if(rr.status===401){ onUnauthorized(); return; }
              adminToast(rr.ok&&rr.data&&rr.data.status==='sent'
                ? (ES?'Correo enviado':'Email sent')
                : (ES?'No se pudo enviar':'Could not send'));
              load();
            }).catch(function(){ rb.disabled=false; rb.textContent=ES?'Reintentar':'Retry'; });
          });
          line.appendChild(rb);
        }
        list.appendChild(line);
      });
    }).catch(function(){ list.innerHTML='<div class="bk-sub-msg err">'+(ES?'No se pudo cargar.':'Could not load.')+'</div>'; });
  }
  load();
  return box;
}

/* Detalle de OWNER/ADMIN: información completa + cambio de booking_status. */
/* ---- Fase 9: secciones UNIFICADAS del detalle de reserva ----
   Pasajeros, logística, costos/utilidad y "Flights" viven DENTRO del detalle,
   para no obligar a ir a módulos separados. Todo con endpoints existentes. */
function bkPaxRow(px){
  const name=((px.legal_first_name||'')+' '+(px.legal_last_name||'')).trim()||('#'+(px.passenger_number||'?'));
  const bits=[];
  if(px.nationality) bits.push(escapeHtml(px.nationality));
  if(px.document_masked) bits.push(escapeHtml(px.document_masked)); else if(px.has_document) bits.push(ES?'doc. cargado':'doc on file');
  const flags=[];
  if(px.special_assistance) flags.push(ES?'asistencia':'assistance');
  if(px.dietary_requirements) flags.push(ES?'dieta':'dietary');
  if(px.accessibility_or_mobility_needs) flags.push(ES?'movilidad':'mobility');
  return '<div class="dash-row"><div class="who"><b>'+escapeHtml(name)+'</b><small>'+(bits.join(' · ')||'—')+(flags.length?(' · '+flags.join(', ')):'')+'</small></div></div>';
}
function bkLodgeRow(l){
  const dates=(l.check_in_date?bkFmtDate(l.check_in_date):'—')+' → '+(l.check_out_date?bkFmtDate(l.check_out_date):'—');
  const meta=[]; if(l.nights) meta.push(l.nights+'n'); if(l.rooms_required) meta.push(l.rooms_required+(ES?' hab':' rm')); if(l.guest_count) meta.push(l.guest_count+'p');
  return '<div class="dash-row"><div class="who"><b>'+escapeHtml(l.destination||'—')+'</b><small>'+dates+(meta.length?(' · '+meta.join(' · ')):'')+'</small></div>'+bkBadge(l.status||'—','muted')+'</div>';
}
/* Par etiqueta/valor; se omite si el valor está vacío. */
function bkKV(label,val){ if(val==null||val==='') return ''; return '<div class="bk-dl"><span>'+label+'</span><b>'+escapeHtml(val)+'</b></div>'; }
function bkBool(v){ return v===true?(ES?'Sí':'Yes'):(v===false?'No':null); }
/* Llegada a San Cristóbal + estadía en Quito/Guayaquil de un paquete (para recoger
   al cliente). Si la estadía está en "No" igual se ven los datos guardados. */
function bkPkgLogistics(f){
  if(!f||f.kind==='tour') return '';
  var h='<h5>'+(ES?'Llegada a San Cristóbal':'Arrival in San Cristóbal')+'</h5><div class="bk-dls">'
    +bkKV(ES?'Fecha':'Date', f.sc_arrival_date||(ES?'Por confirmar':'To be confirmed'))
    +bkKV(ES?'Hora':'Time', f.sc_arrival_time)
    +bkKV(ES?'Aerolínea y vuelo':'Airline & flight', f.sc_arrival_flight)
    +bkKV(ES?'Notas de llegada':'Arrival notes', f.connection_notes)
    +'</div>';
  h+='<h5>'+(ES?'Estadía en Quito/Guayaquil':'Stay in Quito/Guayaquil')+(f.mainland_stay_requested===false?(ES?' (no solicitada)':' (not requested)'):'')+'</h5><div class="bk-dls">'
    +bkKV(ES?'Pidió estadía':'Stay requested', bkBool(f.mainland_stay_requested))
    +bkKV(ES?'Ciudad':'City', f.preferred_connection_city)
    +bkKV(ES?'Llegada (fecha)':'Arrival (date)', f.ecuador_arrival_date)
    +bkKV(ES?'Llegada (hora)':'Arrival (time)', f.ecuador_arrival_time)
    +bkKV(ES?'Aerolínea y vuelo':'Airline & flight', f.mainland_arrival_flight)
    +bkKV(ES?'Aeropuerto de llegada':'Arrival airport', f.arrival_airport)
    +'</div>';
  return h;
}
function bkKindLabel(k){ return k==='tour'?'Tour':(k==='package'?(ES?'Paquete':'Package'):'—'); }
/* Resumen corto de la llegada de un paquete (lista y cabecera). */
function bkArrivalSummary(f){
  if(!f||f.kind==='tour') return '';
  var out=' · '+(ES?'Llegada a San Cristóbal ':'Arrival San Cristóbal ')+(f.sc_arrival_date||'—');
  if(f.mainland_stay_requested===true) out+=' · '+(ES?'Estadía ':'Stay ')+(f.preferred_connection_city||'—');
  return out;
}
/* Formulario COMPLETO del pasajero: TODAS las respuestas reales guardadas.
   Los campos que el rol no puede ver ni siquiera llegan del servidor. */
function bkFullPaxForm(d,b){
  const f=d.form||{}, pax=d.passengers||[], lodg=d.lodging||[];
  let h='<div class="bk-fullform">';
  h+='<div class="bk-sub-hint">'+(ES?'Datos tal como los completó el cliente.':'Answers as submitted by the customer.')+'</div>';
  /* Tipo de formulario: tour (solo nombres y alergias) o paquete. */
  h+='<div class="bk-dls">'+bkKV(ES?'Tipo':'Type', bkKindLabel(f.kind))+'</div>';
  /* Logística general del formulario (solo paquetes) */
  h+=bkPkgLogistics(f);
  /* Pasajeros */
  h+='<h5>'+(ES?'Pasajeros':'Passengers')+' ('+pax.length+')</h5>';
  if(!pax.length) h+='<div class="dash-empty">'+(ES?'Sin pasajeros cargados.':'No passengers on file.')+'</div>';
  pax.forEach(function(p){
    const name=([p.legal_first_name,p.legal_middle_name,p.legal_last_name].filter(Boolean).join(' ')).trim()||('#'+(p.passenger_number||'?'));
    h+='<div class="bk-pax-card"><div class="bk-pax-name">#'+escapeHtml(p.passenger_number||'?')+' · '+escapeHtml(name)+'</div><div class="bk-dls">'
      +bkKV(ES?'Nacionalidad':'Nationality', p.nationality)
      +bkKV(ES?'Fecha de nacimiento':'Date of birth', p.date_of_birth)
      +bkKV(ES?'Género':'Gender', p.gender)
      +bkKV(ES?'Tipo de documento':'Document type', p.document_type)
      +bkKV(ES?'Documento':'Document', p.document_masked || (p.has_document?(ES?'cargado':'on file'):null))
      +bkKV(ES?'Vence':'Expires', p.document_expiration_date)
      +bkKV(ES?'País emisor':'Issuing country', p.issuing_country)
      +bkKV(ES?'Dieta':'Dietary', p.dietary_requirements)
      +bkKV(ES?'Asistencia / movilidad':'Assistance / mobility', p.accessibility_or_mobility_needs)
      +bkKV(ES?'Asistencia especial':'Special assistance', bkBool(p.special_assistance))
      +bkKV(ES?'Notas de equipaje':'Baggage notes', p.baggage_notes)
      +'</div></div>';
  });
  /* Logística / hospedaje detallada */
  h+='<h5>'+(ES?'Logística y hospedaje':'Logistics & lodging')+'</h5>';
  if(!lodg.length) h+='<div class="dash-empty">'+(ES?'Sin requerimientos de hospedaje.':'No lodging requirements.')+'</div>';
  lodg.forEach(function(l){
    h+='<div class="bk-pax-card"><div class="bk-pax-name">'+escapeHtml(l.destination||'—')+' · '+bkBadge(l.status||'—','muted')+'</div><div class="bk-dls">'
      +bkKV(ES?'Requiere hospedaje':'Lodging required', bkBool(l.lodging_required))
      +bkKV('Check-in', l.check_in_date)+bkKV('Check-out', l.check_out_date)
      +bkKV(ES?'Noches':'Nights', l.nights)+bkKV(ES?'Huéspedes':'Guests', l.guest_count)
      +bkKV(ES?'Habitaciones':'Rooms', l.rooms_required)
      +bkKV(ES?'Preferencias':'Preferences', l.room_preferences)
      +bkKV(ES?'Accesibilidad':'Accessibility', l.accessibility_notes)
      +bkKV(ES?'Notas':'Notes', l.lodging_notes)
      +(l.approximate_budget_cents!=null?bkKV(ES?'Presupuesto aprox.':'Approx. budget', bkMoney(l.approximate_budget_cents,'usd')):'')
      +'</div></div>';
  });
  h+='</div>';
  return h;
}
function bkRenderPaxDetail(bodyEl,d,hit,b){
  const f=d.form||{}, pax=d.passengers||[], lodg=d.lodging||[];
  const stKind=(f.status==='complete'||f.status==='reviewed')?'ok':(f.status==='submitted'?'info':'warn');
  var html='<div style="margin-bottom:10px">'+(ES?'Formulario':'Form')+': '+bkBadge(f.status||hit.status||'—',stKind)
    +' · '+(ES?'pasajeros':'passengers')+' '+(hit.pax_completed!=null?hit.pax_completed:pax.length)+'/'+(hit.pax_expected||b.guests||'—');
  html+=' · '+escapeHtml(bkKindLabel(f.kind))+escapeHtml(bkArrivalSummary(f));
  html+='</div>';
  html+=pax.length?('<div class="dash-list" style="margin-bottom:10px">'+pax.map(bkPaxRow).join('')+'</div>'):('<div class="dash-empty">'+(ES?'Sin pasajeros cargados.':'No passengers on file.')+'</div>');
  html+='<div style="font-weight:700;color:var(--a-text);font-size:13px;margin:8px 0 2px">'+(ES?'Logística / hospedaje':'Logistics / lodging')+'</div>';
  html+=lodg.length?('<div class="dash-list">'+lodg.map(bkLodgeRow).join('')+'</div>'):('<div class="dash-empty">'+(ES?'Sin requerimientos de hospedaje.':'No lodging requirements.')+'</div>');
  if(f.connection_notes) html+='<div class="bk-sub-hint" style="margin-top:8px">'+(ES?'Notas de llegada':'Arrival notes')+': '+escapeHtml(f.connection_notes)+'</div>';
  bodyEl.innerHTML=html;
  /* Botón "Ver formulario completo": abre TODAS las respuestas reales. */
  const btn=el('<button class="mini-btn" type="button" style="margin-top:10px">'+(ES?'Ver formulario completo':'View full form')+'</button>');
  const full=el('<div style="display:none;margin-top:10px"></div>');
  let built=false;
  btn.addEventListener('click',function(){
    if(!built){ full.innerHTML=bkFullPaxForm(d,b); built=true; }
    const showing=full.style.display!=='none';
    full.style.display=showing?'none':'';
    btn.textContent=showing?(ES?'Ver formulario completo':'View full form'):(ES?'Ocultar formulario':'Hide form');
  });
  bodyEl.appendChild(btn); bodyEl.appendChild(full);
}
function bkPaxSection(b){
  const sec=el('<div class="bk-sub"><h4>'+(ES?'Pasajeros y logística':'Passengers & logistics')+'</h4><div class="bk-sub-hint" data-role="pax-body">'+(ES?'Cargando…':'Loading…')+'</div></div>');
  const bodyEl=sec.querySelector('[data-role="pax-body"]');
  // Resuelve el form_id por booking_code (endpoints existentes; sin UUID manual).
  function findForm(page){
    return apiGet('/api/admin-passenger-intakes?'+bkQS({page:page,limit:100})).then(function(r){
      if(r.status===401){ onUnauthorized(); return null; }
      if(!r.ok||!r.data) return null;
      const rows=r.data.intakes||[]; const hit=rows.filter(function(x){ return x.booking_code===b.booking_code; })[0];
      if(hit) return hit;
      const pg=r.data.pagination||{}; if(page<(pg.totalPages||1) && page<3) return findForm(page+1);
      return null;
    });
  }
  findForm(1).then(function(hit){
    if(!hit){ bodyEl.textContent=(ES?'Sin formulario de pasajeros para esta reserva todavía.':'No passenger form for this booking yet.'); return; }
    return apiGet('/api/admin-passenger-intake-detail?'+bkQS({form_id:hit.form_id})).then(function(r){
      if(r.status===401){ onUnauthorized(); return; }
      if(!r.ok||!r.data){ bodyEl.textContent=(ES?'No se pudo cargar el detalle de pasajeros.':'Could not load passenger detail.'); return; }
      bkRenderPaxDetail(bodyEl,r.data,hit,b);
    });
  }).catch(function(){ bodyEl.textContent=(ES?'No se pudo cargar.':'Could not load.'); });
  return sec;
}
// Finanzas REALES de la reserva (líneas de costo + confirmación). Todos los
// cálculos son del servidor (admin-booking-finance); aquí solo se muestran.
const BK_COST_CAT = [
  ['flight', ES ? 'Vuelo' : 'Flight'], ['hotel_mainland', ES ? 'Hotel continental' : 'Mainland hotel'],
  ['hotel_galapagos', ES ? 'Hotel Galápagos' : 'Galápagos hotel'], ['operator', ES ? 'Operador/tour' : 'Operator/tour'],
  ['transport', ES ? 'Transporte' : 'Transport'], ['interisland_boat', ES ? 'Lancha interislas' : 'Inter-island boat'],
  ['food', ES ? 'Alimentación' : 'Food'], ['fuel', ES ? 'Combustible' : 'Fuel'], ['captain', ES ? 'Capitán' : 'Captain'],
  ['crew', ES ? 'Tripulación' : 'Crew'], ['bait_ice', ES ? 'Carnada/hielo' : 'Bait/ice'], ['guide', ES ? 'Guía' : 'Guide'],
  ['entrance_fees', ES ? 'Entradas' : 'Entrance fees'], ['commission', ES ? 'Comisión' : 'Commission'],
  ['taxes', ES ? 'Impuestos' : 'Taxes'], ['other', ES ? 'Otros' : 'Other']
];
function bkCatLabel(c) { const x = BK_COST_CAT.filter(function (o) { return o[0] === c; })[0]; return x ? x[1] : c; }
function bkFinStatusBadge(st) {
  if (st === 'confirmed') return bkBadge(ES ? 'confirmado' : 'confirmed', 'ok');
  if (st === 'estimated') return bkBadge(ES ? 'estimado' : 'estimated', 'warn');
  return bkBadge(ES ? 'sin configurar' : 'unset', 'muted');
}
function bkFinanceSection(b) {
  const sec = el('<div class="bk-sub"><h4>' + (ES ? 'Finanzas de esta reserva' : 'Finances for this booking') + '</h4><div data-role="fin"><div class="bk-sub-hint">' + (ES ? 'Cargando…' : 'Loading…') + '</div></div></div>');
  const host = sec.querySelector('[data-role="fin"]');
  function render(d) {
    host.innerHTML = '';
    // Resumen financiero ARRIBA (Total cobrado, costo, utilidad, margen, estado).
    const sum = el('<div class="bk-dls" style="margin-bottom:10px"></div>');
    sum.innerHTML = bkDl(ES ? 'Total cobrado' : 'Total charged', bkMoney(d.amount_cents, d.currency))
      + bkDl(ES ? 'Costo total' : 'Total cost', bkMoney(d.cost_total_cents, d.currency))
      + bkDl(ES ? 'Utilidad' : 'Profit', (d.profit_cents == null) ? '—' : ('<b style="color:' + ((d.profit_cents >= 0) ? 'var(--a-ok-tx)' : 'var(--a-bad-tx)') + '">' + bkMoney(d.profit_cents, d.currency) + '</b>'))
      + bkDl(ES ? 'Margen' : 'Margin', (d.margin_percent == null) ? '—' : (d.margin_percent + '%'))
      + bkDl(ES ? 'Estado' : 'Status', bkFinStatusBadge(d.cost_status));
    host.appendChild(sum);
    // Líneas de costo DEBAJO.
    const lines = d.lines || [];
    if (lines.length) {
      const lt = el('<div class="dash-list" style="margin-bottom:8px"></div>');
      lines.forEach(function (l) {
        const row = el('<div class="dash-row"><div class="who"><b>' + escapeHtml(bkCatLabel(l.category)) + (l.description ? (' · ' + escapeHtml(l.description)) : '') + '</b><small>' + l.quantity + ' × ' + escapeHtml(bkMoney(l.unit_cost_cents, d.currency)) + ' = ' + escapeHtml(bkMoney(l.total_cents, d.currency)) + (l.vendor ? (' · ' + escapeHtml(l.vendor)) : '') + '</small></div></div>');
        const del = el('<button class="mini-btn danger" type="button">' + (ES ? 'Quitar' : 'Remove') + '</button>');
        del.addEventListener('click', function () {
          del.disabled = true;
          apiPost('/api/admin-booking-cost-line-delete', { line_id: l.id }).then(function (r) {
            if (r.status === 401) { onUnauthorized(); return; }
            if (r.ok && r.data && r.data.deleted) { adminToast(ES ? 'Línea eliminada' : 'Line removed'); load(); }
            else { del.disabled = false; adminToast(ES ? 'No se pudo eliminar.' : 'Could not remove.'); }
          }).catch(function () { del.disabled = false; });
        });
        row.appendChild(del); lt.appendChild(row);
      });
      host.appendChild(lt);
    } else host.appendChild(el('<div class="dash-empty">' + (ES ? 'Sin líneas de costo aún.' : 'No cost lines yet.') + '</div>'));
    // Botón "Agregar costo" (formulario colapsable).
    const addWrap = el('<details style="margin-top:6px"><summary style="cursor:pointer;font-weight:700;color:var(--a-gold-deep)">' + (ES ? 'Agregar costo' : 'Add cost') + '</summary></details>');
    const catSel = el('<div class="ed-field"><label>' + (ES ? 'Categoría' : 'Category') + '</label><select></select></div>');
    const cs = catSel.querySelector('select'); BK_COST_CAT.forEach(function (o) { const op = document.createElement('option'); op.value = o[0]; op.textContent = o[1]; cs.appendChild(op); });
    const desc = el('<div class="ed-field"><label>' + (ES ? 'Descripción' : 'Description') + '</label><input type="text" maxlength="300"></div>');
    const qty = el('<div class="ed-field"><label>' + (ES ? 'Cantidad' : 'Quantity') + '</label><input type="number" min="0.001" step="0.001" value="1"></div>');
    const unit = el('<div class="ed-field"><label>' + (ES ? 'Costo unitario (USD)' : 'Unit cost (USD)') + '</label><input type="number" min="0" step="0.01" value="0"></div>');
    const vendor = el('<div class="ed-field"><label>' + (ES ? 'Proveedor (opcional)' : 'Vendor (optional)') + '</label><input type="text" maxlength="160"></div>');
    const notes = el('<div class="ed-field"><label>' + (ES ? 'Notas (opcional)' : 'Notes (optional)') + '</label><input type="text" maxlength="500"></div>');
    const r1 = el('<div class="ed-row"></div>'); r1.appendChild(catSel); r1.appendChild(desc);
    const r2 = el('<div class="ed-row"></div>'); r2.appendChild(qty); r2.appendChild(unit);
    const r3 = el('<div class="ed-row"></div>'); r3.appendChild(vendor); r3.appendChild(notes);
    const addBtn = el('<button class="btn btn-gold btn-sm" type="button" style="margin-top:6px">' + (ES ? 'Agregar' : 'Add') + '</button>');
    addBtn.addEventListener('click', function () {
      const uc = Math.round((parseFloat(unit.querySelector('input').value || '0') || 0) * 100);
      const qv = parseFloat(qty.querySelector('input').value || '1') || 1;
      const payload = { booking_id: b.id, category: cs.value, quantity: qv, unit_cost_cents: uc };
      const dv = (desc.querySelector('input').value || '').trim(); if (dv) payload.description = dv;
      const vv = (vendor.querySelector('input').value || '').trim(); if (vv) payload.vendor = vv;
      const nv = (notes.querySelector('input').value || '').trim(); if (nv) payload.notes = nv;
      addBtn.disabled = true;
      apiPost('/api/admin-booking-cost-line-add', payload).then(function (r) {
        addBtn.disabled = false;
        if (r.status === 401) { onUnauthorized(); return; }
        if (r.ok && r.data && r.data.added) { adminToast(ES ? 'Costo agregado' : 'Cost added'); load(); }
        else { const code = (r.data && r.data.error) || ''; adminToast(code || (ES ? 'No se pudo agregar.' : 'Could not add.')); }
      }).catch(function () { addBtn.disabled = false; });
    });
    addWrap.appendChild(r1); addWrap.appendChild(r2); addWrap.appendChild(r3); addWrap.appendChild(addBtn);
    host.appendChild(addWrap);
    // Botón "Confirmar costos" (fija el costo oficial de la reserva).
    const confBtn = el('<button class="btn btn-gold btn-sm" type="button" style="margin-top:8px">' + (d.cost_status === 'confirmed' ? (ES ? 'Reconfirmar costos' : 'Reconfirm costs') : (ES ? 'Confirmar costos' : 'Confirm costs')) + '</button>');
    confBtn.addEventListener('click', function () {
      if (!confirm(ES ? '¿Confirmar los costos de esta reserva? El costo total pasará a ser el OFICIAL (utilidad confirmada).' : 'Confirm this booking\'s costs? The total becomes the OFFICIAL cost (confirmed profit).')) return;
      confBtn.disabled = true;
      apiPost('/api/admin-booking-costs-confirm', { booking_id: b.id }).then(function (r) {
        confBtn.disabled = false;
        if (r.status === 401) { onUnauthorized(); return; }
        if (r.ok && r.data && r.data.confirmed) { adminToast(ES ? 'Costos confirmados' : 'Costs confirmed'); load(); }
        else adminToast(ES ? 'No se pudo confirmar.' : 'Could not confirm.');
      }).catch(function () { confBtn.disabled = false; });
    });
    host.appendChild(confBtn);
  }
  function load() {
    apiGet('/api/admin-booking-finance?booking_id=' + encodeURIComponent(b.id)).then(function (r) {
      if (r.status === 401) { onUnauthorized(); return; }
      if (r.status === 403) { host.innerHTML = '<div class="bk-sub-hint">' + (ES ? 'Solo owner/admin.' : 'Owner/admin only.') + '</div>'; return; }
      if (!(r.ok && r.data)) { host.innerHTML = '<div class="bk-sub-hint">' + (ES ? 'No se pudo cargar.' : 'Could not load.') + '</div>'; return; }
      render(r.data);
    }).catch(function () { host.innerHTML = '<div class="bk-sub-hint">' + (ES ? 'Error de red.' : 'Network error.') + '</div>'; });
  }
  load();
  return sec;
}
function bkFlightsPlaceholder(){
  // Placeholder DESACTIVADO para la futura integración Duffel. No expone Milu/Web Research.
  return el('<div class="bk-sub" style="opacity:.62"><h4>'+(ES?'Vuelos':'Flights')+'</h4>'
    +'<div class="bk-sub-hint"><span class="notif-badge notif-skipped">'+(ES?'próximamente':'coming soon')+'</span> '
    +(ES?'Integración de vuelos por proveedor API (Duffel) — no disponible aún.':'Flight integration via API provider (Duffel) — not available yet.')+'</div></div>');
}

/* ---- Comunicaciones, documentos y recordatorios (Fase 9) ----
   Todo lo que se le envía al pasajero, desde la propia reserva: reenviar QR
   o confirmación, mandar tickets, vouchers, itinerarios, instrucciones o un
   aviso de cambio; adjuntar documentos por enlace; y ver/pausar la cadencia
   de recordatorios. Cada envío deja constancia de a quién, cuándo, qué,
   con qué archivo y quién lo hizo. */
const BK_MSG_TYPES=[
  ['qr_resend', ES?'Reenviar QR':'Resend QR'],
  ['confirmation_resend', ES?'Reenviar confirmación':'Resend confirmation'],
  ['hotel_voucher', ES?'Voucher de hotel':'Hotel voucher'],
  ['itinerary', ES?'Itinerario':'Itinerary'],
  ['instructions', ES?'Instrucciones':'Instructions'],
  ['change_notice', ES?'Aviso de cambio':'Change notice'],
  ['other', ES?'Otro mensaje':'Other message']
];
const BK_DOC_TYPES=[
  ['hotel_voucher', ES?'Voucher de hotel':'Hotel voucher'],
  ['itinerary', ES?'Itinerario':'Itinerary'],
  ['instructions', ES?'Instrucciones':'Instructions'],
  ['insurance', ES?'Seguro':'Insurance'],
  ['receipt', ES?'Recibo':'Receipt'],
  ['other', ES?'Otro':'Other']
];
/* Tipos que ya no se ofrecen (Hook Adventure no compra boletos aéreos) pero que
   pueden existir en envíos o documentos viejos: se siguen nombrando bien. */
const BK_OLD_TYPES={ air_ticket: ES?'Ticket aéreo':'Air ticket' };
function bkLabelOf(list,v){ const x=list.filter(function(o){return o[0]===v;})[0]; return x?x[1]:(BK_OLD_TYPES[v]||v); }
/* Tamaño legible (KB/MB) a partir de bytes. */
function bkFileSize(bytes){ const n=Number(bytes)||0; if(n<1024) return n+' B'; if(n<1048576) return (n/1024).toFixed(0)+' KB'; return (n/1048576).toFixed(1)+' MB'; }
/* Extensiones permitidas — espejo de server/lib/booking-documents.js. */
var BK_UP_EXT=['jpg','jpeg','png','webp','pdf','doc','docx'];
function bkExtOk(name){ const s=String(name||''); const d=s.lastIndexOf('.'); const e=d>0?s.slice(d+1).toLowerCase():''; return BK_UP_EXT.indexOf(e)!==-1; }
function bkUploadErr(code){
  const m={BAD_EXTENSION:ES?'Extensión no permitida.':'Extension not allowed.',
    BAD_MIME:ES?'Tipo de archivo no permitido.':'File type not allowed.',
    BAD_SIZE:ES?'Tamaño de archivo inválido.':'Invalid file size.',
    FILE_TOO_LARGE:ES?'El archivo supera el límite permitido.':'The file exceeds the size limit.',
    STORAGE_NOT_READY:ES?'El almacenamiento aún no está disponible.':'Storage is not available yet.'};
  return m[code]||(ES?'No se pudo subir el archivo.':'Could not upload the file.');
}

function bkCommsSection(b){
  const wrap=el('<div class="bk-sub"><h4>'+(ES?'Comunicaciones y documentos':'Communications & documents')+'</h4></div>');
  const box=el('<div></div>'); wrap.appendChild(box);
  box.innerHTML='<div class="bk-sub-hint">'+(ES?'Cargando…':'Loading…')+'</div>';

  function render(d){
    box.innerHTML='';
    if(d.storage_ready===false){
      box.appendChild(el('<div class="ro-note">'+(ES
        ?'La migración 0019 todavía no está aplicada: aún no se pueden guardar documentos ni la bitácora de envíos.'
        :'Migration 0019 is not applied yet: documents and the send log cannot be stored yet.')+'</div>'));
    }

    /* --- recordatorios --- */
    const rem=d.reminders||{};
    const remBox=el('<div class="bk-block"></div>');
    const sent=(rem.sent||[]).filter(function(x){ return x.status==='sent'; }).length;
    remBox.appendChild(el('<div class="bk-block-head"><b>'+(ES?'Recordatorios pre-viaje':'Pre-trip reminders')+'</b>'
      +'<span>'+(rem.paused?('<span class="notif-badge notif-skipped">'+(ES?'pausados':'paused')+'</span>')
                          :('<span class="notif-badge notif-sent">'+(ES?'activos':'active')+'</span>'))
      +' · '+sent+'/5 '+(ES?'enviados':'sent')+'</span></div>'));
    remBox.appendChild(el('<div class="bk-sub-hint">'+(ES
      ?'7, 5, 3 y 1 día antes, y el mismo día del viaje.'
      :'7, 5, 3 and 1 day before, plus the day of the trip.')+'</div>'));
    if(canWrite()){
      const tg=el('<button class="mini-btn" type="button">'+(rem.paused?(ES?'Reanudar':'Resume'):(ES?'Pausar':'Pause'))+'</button>');
      tg.addEventListener('click',function(){
        tg.disabled=true;
        apiPost('/api/admin-reminders-toggle',{booking_id:b.id,paused:!rem.paused}).then(function(r){
          if(r.status===401){ onUnauthorized(); return; }
          if(!r.ok){ tg.disabled=false; adminToast(ES?'No se pudo cambiar.':'Could not update.'); return; }
          adminToast(rem.paused?(ES?'Recordatorios reanudados':'Reminders resumed'):(ES?'Recordatorios pausados':'Reminders paused'));
          load();
        }).catch(function(){ tg.disabled=false; adminToast(ES?'No se pudo cambiar.':'Could not update.'); });
      });
      remBox.appendChild(tg);
    }
    box.appendChild(remBox);

    /* --- documentos --- */
    const docBox=el('<div class="bk-block"></div>');
    docBox.appendChild(el('<div class="bk-block-head"><b>'+(ES?'Documentos':'Documents')+'</b></div>'));
    const docs=d.documents||[];
    if(!docs.length) docBox.appendChild(el('<div class="bk-sub-hint">'+(ES?'Sin documentos todavía.':'No documents yet.')+'</div>'));
    docs.forEach(function(doc){
      const row=el('<div class="bk-doc-row"></div>');
      row.appendChild(el('<span class="bdg bdg-muted">'+escapeHtml(bkLabelOf(BK_DOC_TYPES,doc.doc_type))+'</span>'));
      row.appendChild(el('<b class="bk-doc-name">'+escapeHtml(doc.label)+'</b>'));
      // Metadatos: tipo/tamaño/fecha/quién (lo que exista).
      const meta=[];
      if(doc.source==='upload'){
        if(doc.original_filename) meta.push(escapeHtml(doc.original_filename));
        if(doc.file_size) meta.push(bkFileSize(doc.file_size));
      }else meta.push(ES?'enlace externo':'external link');
      if(doc.uploaded_by_name) meta.push(escapeHtml(doc.uploaded_by_name));
      if(doc.sent_to_passenger_at) meta.push((ES?'enviado ':'sent ')+bkFmtDate((doc.uploaded_at||doc.created_at||'').slice(0,10)));
      if(meta.length) row.appendChild(el('<span class="bk-doc-meta">'+meta.join(' · ')+'</span>'));

      /* Ver/Descargar: para SUBIDAS se pide una URL firmada temporal; para
         ENLACES se abre el enlace directamente. Nunca se expone la ruta. */
      const viewB=el('<button class="mini-btn" type="button">'+(ES?'Ver':'View')+'</button>');
      viewB.addEventListener('click',function(){
        if(doc.source!=='upload' && doc.url){ window.open(doc.url,'_blank','noopener'); return; }
        viewB.disabled=true;
        apiGet('/api/admin-booking-document-download-url?'+bkQS({document_id:doc.id})).then(function(r){
          viewB.disabled=false;
          if(r.status===401){ onUnauthorized(); return; }
          if(!r.ok||!r.data||!r.data.url){ adminToast(ES?'No se pudo abrir el documento.':'Could not open the document.'); return; }
          window.open(r.data.url,'_blank','noopener');
        }).catch(function(){ viewB.disabled=false; adminToast(ES?'No se pudo abrir.':'Could not open.'); });
      });
      row.appendChild(viewB);

      if(canWrite()){
        const rm=el('<button class="mini-btn" type="button">'+(ES?'Eliminar':'Delete')+'</button>');
        rm.addEventListener('click',function(){
          if(!confirm(ES?'¿Retirar este documento de la reserva?':'Remove this document from the booking?')) return;
          rm.disabled=true;
          apiPost('/api/admin-booking-document-save',{booking_id:b.id,action:'remove',document_id:doc.id}).then(function(r){
            if(r.status===401){ onUnauthorized(); return; }
            if(!r.ok){ rm.disabled=false; adminToast(ES?'No se pudo quitar.':'Could not remove.'); return; }
            load();
          }).catch(function(){ rm.disabled=false; });
        });
        row.appendChild(rm);
      }
      docBox.appendChild(row);
    });

    if(canWrite()){
      /* --- SUBIR ARCHIVO (flujo principal) --- */
      const up=el('<details class="bk-add" open><summary>'+(ES?'Subir archivo':'Upload file')+'</summary></details>');
      const uf=el('<div class="ed-row"></div>');
      const uType=document.createElement('select');
      BK_DOC_TYPES.forEach(function(o){ const op=document.createElement('option'); op.value=o[0]; op.textContent=o[1]; uType.appendChild(op); });
      const uLabel=document.createElement('input'); uLabel.type='text'; uLabel.maxLength=160; uLabel.placeholder=ES?'Etiqueta (p. ej. Ticket AV1630)':'Label (e.g. Ticket AV1630)';
      const uFile=document.createElement('input'); uFile.type='file';
      uFile.accept='.jpg,.jpeg,.png,.webp,.pdf,.doc,.docx,image/jpeg,image/png,image/webp,application/pdf,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document';
      [uType,uLabel,uFile].forEach(function(x){ const w=el('<div class="ed-field"></div>'); w.appendChild(x); uf.appendChild(w); });
      const bar=el('<div class="up-progress" style="display:none"><i></i></div>');
      const uBtn=el('<button class="btn btn-gold btn-sm" type="button">'+(ES?'Subir archivo':'Upload file')+'</button>');
      const uMsg=el('<div class="bk-sub-hint"></div>');
      up.appendChild(el('<div class="bk-sub-hint">'+(ES?'JPG, PNG, WEBP, PDF, DOC o DOCX. Se guarda en almacenamiento privado y se envía con enlace firmado.':'JPG, PNG, WEBP, PDF, DOC or DOCX. Stored privately and sent via a signed link.')+'</div>'));
      up.appendChild(uf); up.appendChild(bar); up.appendChild(uBtn); up.appendChild(uMsg);

      uBtn.addEventListener('click',function(){
        const file=uFile.files&&uFile.files[0];
        if(!uLabel.value.trim()){ adminToast(ES?'La etiqueta es obligatoria.':'The label is required.'); return; }
        if(!file){ adminToast(ES?'Elige un archivo.':'Choose a file.'); return; }
        if(!bkExtOk(file.name)){ adminToast(ES?'Tipo de archivo no permitido.':'File type not allowed.'); return; }
        uBtn.disabled=true; uMsg.textContent=ES?'Preparando…':'Preparing…'; bar.style.display=''; bar.firstChild.style.width='2%';
        apiPost('/api/admin-booking-document-upload-url',{
          booking_id:b.id, doc_type:uType.value, label:uLabel.value.trim(),
          filename:file.name, mime_type:file.type||'application/octet-stream', file_size:file.size
        }).then(function(r){
          if(r.status===401){ onUnauthorized(); return; }
          if(r.status===503){ uBtn.disabled=false; bar.style.display='none'; uMsg.textContent=ES?'El almacenamiento aún no está disponible (falta aplicar 0020).':'Storage is not available yet (0020 not applied).'; return; }
          if(!r.ok||!r.data||!r.data.signed_url){ uBtn.disabled=false; bar.style.display='none'; uMsg.textContent=(r.data&&r.data.error)?bkUploadErr(r.data.error):(ES?'No se pudo iniciar la subida.':'Could not start the upload.'); return; }
          const info=r.data; uMsg.textContent=ES?'Subiendo…':'Uploading…';
          const xhr=new XMLHttpRequest();
          xhr.open('PUT', info.signed_url, true);
          /* Cabeceras que espera la subida firmada de Supabase Storage (mismas
             que usa el SDK en uploadToSignedUrl): x-upsert + content-type. */
          xhr.setRequestHeader('x-upsert','false');
          xhr.setRequestHeader('cache-control','max-age=3600');
          xhr.setRequestHeader('content-type', file.type||'application/octet-stream');
          xhr.upload.onprogress=function(e){ if(e.lengthComputable){ bar.firstChild.style.width=Math.max(2,Math.round(e.loaded/e.total*100))+'%'; } };
          xhr.onload=function(){
            if(xhr.status>=200 && xhr.status<300){
              uMsg.textContent=ES?'Confirmando…':'Confirming…'; bar.firstChild.style.width='100%';
              apiPost('/api/admin-booking-document-confirm',{document_id:info.document_id}).then(function(cr){
                uBtn.disabled=false; bar.style.display='none'; bar.firstChild.style.width='0%';
                if(cr.status===401){ onUnauthorized(); return; }
                if(!cr.ok){ uMsg.textContent=ES?'El archivo subió pero no se pudo confirmar.':'The file uploaded but could not be confirmed.'; return; }
                uLabel.value=''; uFile.value=''; uMsg.textContent=''; adminToast(ES?'Documento subido':'Document uploaded'); load();
              }).catch(function(){ uBtn.disabled=false; bar.style.display='none'; uMsg.textContent=ES?'No se pudo confirmar.':'Could not confirm.'; });
            }else{ uBtn.disabled=false; bar.style.display='none'; uMsg.textContent=ES?'La subida falló.':'The upload failed.'; }
          };
          xhr.onerror=function(){ uBtn.disabled=false; bar.style.display='none'; uMsg.textContent=ES?'Error de red durante la subida.':'Network error during upload.'; };
          xhr.send(file);
        }).catch(function(){ uBtn.disabled=false; bar.style.display='none'; uMsg.textContent=ES?'No se pudo iniciar la subida.':'Could not start the upload.'; });
      });
      docBox.appendChild(up);

      /* --- ENLACE EXTERNO (alternativa secundaria) --- */
      const add=el('<details class="bk-add"><summary>'+(ES?'…o pegar un enlace externo':'…or paste an external link')+'</summary></details>');
      const f=el('<div class="ed-row"></div>');
      const tSel=document.createElement('select');
      BK_DOC_TYPES.forEach(function(o){ const op=document.createElement('option'); op.value=o[0]; op.textContent=o[1]; tSel.appendChild(op); });
      const lab=document.createElement('input'); lab.type='text'; lab.maxLength=160; lab.placeholder=ES?'Etiqueta':'Label';
      const url=document.createElement('input'); url.type='url'; url.maxLength=2000; url.placeholder='https://…';
      [tSel,lab,url].forEach(function(x){ const w=el('<div class="ed-field"></div>'); w.appendChild(x); f.appendChild(w); });
      const save=el('<button class="mini-btn" type="button">'+(ES?'Guardar enlace':'Save link')+'</button>');
      save.addEventListener('click',function(){
        if(!lab.value.trim()||!/^https:\/\//i.test(url.value.trim())){
          adminToast(ES?'Etiqueta y enlace https son obligatorios.':'Label and an https link are required.'); return;
        }
        save.disabled=true;
        apiPost('/api/admin-booking-document-save',{booking_id:b.id,action:'add',doc_type:tSel.value,label:lab.value.trim(),url:url.value.trim()})
          .then(function(r){
            save.disabled=false;
            if(r.status===401){ onUnauthorized(); return; }
            if(!r.ok){ adminToast(ES?'No se pudo guardar el documento.':'Could not save the document.'); return; }
            lab.value=''; url.value=''; load();
          }).catch(function(){ save.disabled=false; });
      });
      add.appendChild(f); add.appendChild(save); docBox.appendChild(add);
    }
    box.appendChild(docBox);

    /* --- enviar --- */
    if(canWrite()){
      const sendBox=el('<div class="bk-block"></div>');
      sendBox.appendChild(el('<div class="bk-block-head"><b>'+(ES?'Enviar al pasajero':'Send to passenger')+'</b></div>'));
      const row=el('<div class="ed-row"></div>');
      const mSel=document.createElement('select');
      BK_MSG_TYPES.forEach(function(o){ const op=document.createElement('option'); op.value=o[0]; op.textContent=o[1]; mSel.appendChild(op); });
      const dSel=document.createElement('select');
      const none=document.createElement('option'); none.value=''; none.textContent=ES?'Sin documento':'No document'; dSel.appendChild(none);
      docs.forEach(function(doc){ const op=document.createElement('option'); op.value=doc.id; op.textContent=doc.label; dSel.appendChild(op); });
      const note=document.createElement('textarea'); note.rows=2; note.maxLength=2000;
      note.placeholder=ES?'Mensaje opcional para el pasajero':'Optional message for the passenger';
      [mSel,dSel].forEach(function(x){ const w=el('<div class="ed-field"></div>'); w.appendChild(x); row.appendChild(w); });
      sendBox.appendChild(row);
      const nw=el('<div class="ed-field"></div>'); nw.appendChild(note); sendBox.appendChild(nw);
      const sendB=el('<button class="btn btn-gold btn-sm" type="button">'+(ES?'Enviar':'Send')+'</button>');
      sendB.addEventListener('click',function(){
        if(!b.customer_email){ adminToast(ES?'Esta reserva no tiene correo del cliente.':'This booking has no customer email.'); return; }
        sendB.disabled=true; const lbl=sendB.textContent; sendB.textContent=ES?'Enviando…':'Sending…';
        const payload={booking_id:b.id,message_type:mSel.value};
        if(note.value.trim()) payload.note=note.value.trim();
        if(dSel.value) payload.document_id=dSel.value;
        apiPost('/api/admin-booking-communication-send',payload).then(function(r){
          sendB.disabled=false; sendB.textContent=lbl;
          if(r.status===401){ onUnauthorized(); return; }
          if(!r.ok){ adminToast(ES?'No se pudo enviar el mensaje.':'The message could not be sent.'); return; }
          adminToast((r.data&&r.data.logged===false)
            ? (ES?'Enviado, pero no se pudo registrar en la bitácora.':'Sent, but it could not be logged.')
            : (ES?'Mensaje enviado':'Message sent'));
          note.value=''; load();
        }).catch(function(){ sendB.disabled=false; sendB.textContent=lbl; adminToast(ES?'No se pudo enviar.':'Could not send.'); });
      });
      sendBox.appendChild(sendB);
      box.appendChild(sendBox);
    }

    /* --- historial (clickeable): envíos manuales + correos automáticos y
       recordatorios. Al pulsar una fila se abre el mensaje completo. --- */
    const logBox=el('<div class="bk-block"></div>');
    logBox.appendChild(el('<div class="bk-block-head"><b>'+(ES?'Historial de comunicaciones':'Communications history')+'</b></div>'));
    const viewer=el('<div class="bk-msg-viewer" style="display:none"></div>');
    logBox.appendChild(viewer);

    function openMsg(kind,id){
      viewer.style.display=''; viewer.innerHTML='<div class="bk-sub-hint">'+(ES?'Cargando…':'Loading…')+'</div>';
      apiGet('/api/admin-booking-communication-detail?'+bkQS({kind:kind,id:id,booking_id:b.id})).then(function(r){
        if(r.status===401){ onUnauthorized(); return; }
        if(!r.ok||!r.data||!r.data.message){ viewer.innerHTML='<div class="bk-sub-hint">'+(ES?'No se pudo abrir el mensaje.':'Could not open the message.')+'</div>'; return; }
        const m=r.data.message;
        let h='<button class="mini-btn" type="button" data-close="1" style="float:right">'+(ES?'Cerrar':'Close')+'</button>';
        h+='<div class="bk-dls" style="margin-bottom:10px">'
          +bkKV(ES?'Tipo':'Type', bkLabelOf(BK_MSG_TYPES,m.message_type)||m.message_type)
          +bkKV(ES?'Destinatario':'Recipient', m.recipient)
          +bkKV(ES?'Asunto':'Subject', m.subject)
          +bkKV(ES?'Estado':'Status', m.status)
          +bkKV(ES?'Fecha':'Date', bkFmtDT(m.created_at))
          +(m.sent_by_name?bkKV(ES?'Enviado por':'Sent by', m.sent_by_name):'')
          +(m.document_label?bkKV(ES?'Adjunto':'Attachment', m.document_label):'')
          +(m.error_message?bkKV('Error', m.error_message):'')
          +'</div>';
        // El cuerpo HTML del correo NO se inyecta en el DOM del panel: se
        // renderiza dentro de un iframe AISLADO (sandbox sin allow-scripts), así
        // ningún script del contenido puede ejecutarse en la sesión del owner.
        if(m.body_html){ h+='<div class="bk-msg-body" data-msg-html="1"></div>'; }
        else if(m.body_text){ h+='<pre class="bk-msg-body">'+escapeHtml(m.body_text)+'</pre>'; }
        else if(m.body_restricted){ h+='<div class="bk-sub-hint">'+(ES?'Contenido restringido para tu rol.':'Content restricted for your role.')+'</div>'; }
        else { h+='<div class="bk-sub-hint">'+(ES?'El cuerpo de este mensaje no se guardó (requiere migración 0021 aplicada).':'This message body was not stored (requires migration 0021).')+'</div>'; }
        viewer.innerHTML=h;
        if(m.body_html){
          const host=viewer.querySelector('[data-msg-html]');
          if(host){
            const f=document.createElement('iframe');
            f.setAttribute('sandbox','allow-same-origin');   // sin allow-scripts → los scripts del cuerpo NO se ejecutan
            f.setAttribute('referrerpolicy','no-referrer');
            f.style.cssText='width:100%;border:0;background:#fff;border-radius:8px;min-height:120px';
            f.srcdoc=m.body_html;
            f.addEventListener('load',function(){ try{ f.style.height=(f.contentDocument.body.scrollHeight+24)+'px'; }catch(e){} });
            host.appendChild(f);
          }
        }
        const cb=viewer.querySelector('[data-close]'); if(cb) cb.addEventListener('click',function(){ viewer.style.display='none'; });
      }).catch(function(){ viewer.innerHTML='<div class="bk-sub-hint">'+(ES?'No se pudo abrir.':'Could not open.')+'</div>'; });
    }

    const manual=d.communications||[];
    const emails=d.emails||[];
    if(!manual.length && !emails.length){
      logBox.appendChild(el('<div class="bk-sub-hint">'+(ES?'Aún no hay comunicaciones.':'No communications yet.')+'</div>'));
    }
    manual.forEach(function(c){
      const row=el('<div class="bk-log-row bk-log-click">'
        +'<span class="notif-badge notif-'+(c.status==='sent'?'sent':'failed')+'">'+escapeHtml(c.status)+'</span> '
        +'<b>'+escapeHtml(bkLabelOf(BK_MSG_TYPES,c.message_type))+'</b> · '+escapeHtml(c.recipient||'')
        +(c.document_label?(' · '+escapeHtml(c.document_label)):'')
        +' · '+bkFmtDT(c.created_at)
        +(c.sent_by_name?(' · '+escapeHtml(c.sent_by_name)):'')+'</div>');
      row.addEventListener('click',function(){ openMsg('comm', c.id); });
      logBox.appendChild(row);
    });
    emails.forEach(function(e){
      const st=e.status==='sent'?'sent':(e.status==='failed'?'failed':'skipped');
      const row=el('<div class="bk-log-row bk-log-click">'
        +'<span class="notif-badge notif-'+st+'">'+escapeHtml(e.status)+'</span> '
        +'<b>'+escapeHtml(e.notification_type||'')+'</b> · '+escapeHtml(e.recipient_email||'')
        +' · '+bkFmtDT(e.sent_at||e.created_at)
        +' · <i>'+(ES?'automático':'automatic')+'</i></div>');
      row.addEventListener('click',function(){ openMsg('email', e.id); });
      logBox.appendChild(row);
    });
    box.appendChild(logBox);
  }

  function load(){
    apiGet('/api/admin-booking-comms?'+bkQS({booking_id:b.id})).then(function(r){
      if(r.status===401){ onUnauthorized(); return; }
      if(!r.ok||!r.data){ box.innerHTML='<div class="bk-sub-hint">'+(ES?'No se pudo cargar esta sección.':'This section could not be loaded.')+'</div>'; return; }
      render(r.data);
    }).catch(function(){ box.innerHTML='<div class="bk-sub-hint">'+(ES?'No se pudo cargar esta sección.':'This section could not be loaded.')+'</div>'; });
  }
  load();
  return wrap;
}

function bkAdminDetail(b, onUpdated){
  const m=bkModal(), body=m.querySelector('.bk-modal-body');
  const isQuote=b.request_type==='quote';
  body.innerHTML=(window.GHAAdminApp?window.GHAAdminApp.detailHeadHtml(b,ES):'')
    +'<h3>'+escapeHtml(b.booking_code||'')+'</h3>'
    +'<div class="bk-dls">'
      +bkDl('Tour', escapeHtml(b.tour_name||'—'))
      +bkDl(ES?'Tipo':'Type', isQuote?(ES?'Cotización':'Quote request'):(ES?'Reserva':'Booking'))
      +bkDl(ES?'Fecha':'Date', escapeHtml(b.booking_date||'—'))
      +bkDl(ES?'Viajeros':'Guests', escapeHtml(b.guests))
      +bkDl(ES?'Cliente':'Customer', escapeHtml(b.customer_name||'—'))
      +bkDl('Email', bkMailTo(b.customer_email))
      +bkDl(ES?'Teléfono':'Phone', bkTelTo(b.customer_phone))
      +bkDl(ES?'Importe':'Amount', isQuote?(ES?'Cotización':'Quote'):bkMoney(b.amount_cents,b.currency))
      +bkDl(ES?'Pago':'Payment', bkBadge(bkPayLabel(b.payment_status), BK_PAY_KIND[b.payment_status]))
      +bkDl(ES?'Reserva':'Booking', bkBadge(b.booking_status, BK_BOOK_KIND[b.booking_status]))
      +bkDl(ES?'Canal':'Channel', b.sales_channel==='agency'?(ES?'Agencia (venta directa)':'Agency (direct sale)'):'Web (Stripe)')
      +(b.payment_method?bkDl(ES?'Método de pago':'Payment method', escapeHtml(b.payment_method)):'')
      +(b.created_by_name?bkDl(ES?'Registró':'Recorded by', escapeHtml(b.created_by_name)):'')
      +(b.sold_at?bkDl(ES?'Fecha de venta':'Sold at', bkFmtDT(b.sold_at)):'')
      +bkDl(ES?'Pagada':'Paid at', bkFmtDT(b.paid_at))
      +bkDl(ES?'Creada':'Created', bkFmtDT(b.created_at))
      +(b.notes?bkDl(ES?'Notas':'Notes', escapeHtml(b.notes)):'')
    +'</div>'
    +DEPOSIT.detailHtml(b);   // alerta roja + bloque del depósito 30 %
  /* "Marcar como revisado" dentro de la alerta roja (solo owner). */
  DEPOSIT.bindReviewClear(body,b,function(){ bkCloseModal(); if(onUpdated) onUpdated(b); });
  /* QR y notificaciones: solo para reservas pagadas y confirmadas/completadas.
     Ambos bloques son exclusivos de owner/admin (este detalle no se usa en staff). */
  if(b.payment_status==='paid' && (b.booking_status==='confirmed'||b.booking_status==='completed')){
    body.appendChild(bkQrPanel(b));
    body.appendChild(bkNotifPanel(b));
  }
  // UNIFICADO (Fase 9): pasajeros, logística, costos/utilidad y "Flights" en el mismo detalle.
  if(!isQuote){
    body.appendChild(bkPaxSection(b));
    body.appendChild(bkCommsSection(b));
    body.appendChild(bkFinanceSection(b));
    body.appendChild(bkFlightsPlaceholder());
  }

  const ctrl=el('<div class="bk-modal-actions"></div>');
  const sel=document.createElement('select');
  ['new','pending_payment','confirmed','cancelled','completed','failed'].forEach(function(s){
    const o=document.createElement('option'); o.value=s; o.textContent=s; if(b.booking_status===s)o.selected=true; sel.appendChild(o);
  });
  const btn=el('<button class="btn btn-gold btn-sm" type="button">'+(ES?'Actualizar estado':'Update status')+'</button>');
  btn.addEventListener('click',function(){
    const ns=sel.value; if(ns===b.booking_status){ bkCloseModal(); return; }
    if(b.payment_status==='paid' && ns==='cancelled'){
      if(!confirm(ES?'Cancelar esta reserva no reembolsará el pago de Stripe. ¿Deseas continuar?':'Canceling this booking will not refund the Stripe payment. Continue?')){ sel.value=b.booking_status; return; }
    }
    btn.disabled=true; const lbl=btn.textContent; btn.textContent=ES?'Guardando…':'Saving…';
    apiPost('/api/admin-booking-update',{booking_id:b.id,booking_status:ns}).then(function(r){
      if(r.status===401){ onUnauthorized(); return; }
      if(!r.ok || !r.data || !r.data.booking){ btn.disabled=false; btn.textContent=lbl; adminToast(ES?'No se pudo actualizar. Inténtalo nuevamente.':'Could not update. Please try again.'); return; }
      adminToast(ES?'Reserva actualizada':'Booking updated');
      bkCloseModal(); if(onUpdated) onUpdated(r.data.booking);
    }).catch(function(){ btn.disabled=false; btn.textContent=lbl; adminToast(ES?'No se pudo actualizar. Inténtalo nuevamente.':'Could not update. Please try again.'); });
  });
  /* Cambiar el estado es una escritura: el admin lo ve todo, pero no lo toca. */
  if(canWrite()){
    ctrl.appendChild(sel); ctrl.appendChild(btn);
    /* Eliminar la reserva desde el detalle (owner). Baja lógica; no toca pago. */
    const delB=el('<button class="mini-btn bk-del" type="button" style="margin-left:auto">'+(ES?'Eliminar reserva':'Delete booking')+'</button>');
    delB.addEventListener('click',function(){ bkDeleteBooking(b, function(){ bkCloseModal(); if(onUpdated) onUpdated(b); }); });
    ctrl.appendChild(delB);
    body.appendChild(ctrl);
  }
  else { const ro=readOnlyBanner(); if(ro) body.appendChild(ro); }
  /* Saldo pagado por otro medio (solo owner, depósito pagado y no cancelada). */
  if(DEPOSIT.canOffline(b)){
    const offHost=el('<div class="dep-offline"></div>');
    const offBtn=el('<button class="btn btn-gold btn-sm" type="button" style="margin-top:14px">'+escapeHtml(DEPOSIT.buttonLabel())+'</button>');
    offBtn.addEventListener('click',function(){
      offBtn.style.display='none';
      DEPOSIT.renderOfflineForm(offHost,b,function(res){
        if(res&&res.kind==='cancel'){ offBtn.style.display=''; return; }
        bkCloseModal(); if(onUpdated) onUpdated(b);   // refresca la lista con el estado nuevo
      });
    });
    body.appendChild(offBtn); body.appendChild(offHost);
  }
  m.classList.add('open');
}

/* ---- venta directa (agencia / teléfono / presencial) ----
   Disponible para owner, admin y staff. El servidor fija vendedor,
   fecha contable, canal y estados: aquí solo se capturan los datos. */
const BK_METHODS=[['cash',ES?'Efectivo':'Cash'],['card',ES?'Tarjeta':'Card'],['bank_transfer',ES?'Transferencia':'Bank transfer'],['zelle','Zelle'],['other',ES?'Otro':'Other']];
function bkAgencyForm(onCreated){
  const m=bkModal(), body=m.querySelector('.bk-modal-body');
  const rid=(window.crypto&&crypto.randomUUID)?crypto.randomUUID():String(Date.now())+'-'+Math.random().toString(16).slice(2);
  function fld(label,input){ const w=el('<div class="ed-field"><label>'+label+'</label></div>'); w.appendChild(input); return w; }
  function inp(type,attrs){ const i=document.createElement('input'); i.type=type||'text'; Object.keys(attrs||{}).forEach(function(k){ i[k]=attrs[k]; }); return i; }

  body.innerHTML='<h3>'+(ES?'Añadir venta directa':'Add agency booking')+'</h3>';
  const name=inp('text',{maxLength:120}), phone=inp('tel',{maxLength:40}), mail=inp('email',{maxLength:254});
  const tourSel=document.createElement('select');
  const optCustom=document.createElement('option'); optCustom.value='custom'; optCustom.textContent=ES?'Otro destino (escribir)':'Other destination (type it)';
  tourSel.appendChild(optCustom);
  /* Paquetes con niveles de hotel (LUX / MEDIA): una opción por nivel, cada una con su id. */
  const pkgOpts=[]; ((window.GHA_DEFAULT&&GHA_DEFAULT.packages)||[]).forEach(function(p){
    if(p&&Array.isArray(p.tiers)&&p.tiers.length) p.tiers.forEach(function(tr){ pkgOpts.push({ id:tr.id, name:{ en:((p.name&&(p.name.en||p.name.es))||p.id)+' — '+String(tr.key||'').toUpperCase() } }); });
    else pkgOpts.push(p);
  });
  (window.GHA_DEFAULT?[].concat(pkgOpts,GHA_DEFAULT.tours||[],(GHA_DEFAULT.fishing&&GHA_DEFAULT.fishing.trips)||[]):[]).forEach(function(t){
    if(!t||!t.id) return; const o=document.createElement('option'); o.value=t.id;
    o.textContent=(t.name&&(t.name.en||t.name.es))||t.id; tourSel.appendChild(o);
  });
  const tourFree=inp('text',{maxLength:160, placeholder:ES?'Destino personalizado':'Custom destination'});
  const date=inp('date'), guests=inp('number',{min:1,max:50,value:2});
  const amount=inp('number',{min:0,step:'0.01',placeholder:'0.00'});
  const method=document.createElement('select');
  BK_METHODS.forEach(function(x){ const o=document.createElement('option'); o.value=x[0]; o.textContent=x[1]; method.appendChild(o); });
  // Canal fino de la venta manual (sale_source). 'web' no aplica (web = Stripe).
  const BK_SALE_SRC=[['agency',ES?'Agencia':'Agency'],['phone',ES?'Teléfono':'Phone'],['in_person',ES?'Presencial':'In person'],['partner','Partner'],['other',ES?'Otro':'Other']];
  const saleSrc=document.createElement('select');
  BK_SALE_SRC.forEach(function(x){ const o=document.createElement('option'); o.value=x[0]; o.textContent=x[1]; saleSrc.appendChild(o); });
  const notes=document.createElement('textarea'); notes.maxLength=1000; notes.style.minHeight='64px';

  const g=el('<div class="bk-dls"></div>');
  g.appendChild(fld((ES?'Cliente':'Customer')+' *',name));
  g.appendChild(fld((ES?'Teléfono':'Phone')+' *',phone));
  g.appendChild(fld('Email ('+(ES?'opcional':'optional')+')',mail));
  g.appendChild(fld((ES?'Tour / destino':'Tour / destination')+' *',tourSel));
  g.appendChild(fld(ES?'Destino personalizado':'Custom destination',tourFree));
  g.appendChild(fld((ES?'Fecha del tour':'Tour date')+' *',date));
  g.appendChild(fld((ES?'Viajeros':'Guests')+' *',guests));
  g.appendChild(fld((ES?'Importe cobrado (USD)':'Amount received (USD)')+' *',amount));
  g.appendChild(fld((ES?'Método de pago':'Payment method')+' *',method));
  g.appendChild(fld(ES?'Canal de venta':'Sale channel',saleSrc));
  body.appendChild(g);
  const nw=fld(ES?'Notas':'Notes',notes); nw.style.marginTop='10px'; body.appendChild(nw);

  function syncTour(){ tourFree.parentNode.style.display = (tourSel.value==='custom')?'':'none'; }
  tourSel.addEventListener('change',syncTour); syncTour();

  const acts=el('<div class="bk-modal-actions"></div>');
  const err=el('<span class="bk-form-err"></span>');
  const save=el('<button class="btn btn-gold btn-sm" type="button">'+(ES?'Registrar venta':'Record booking')+'</button>');
  save.addEventListener('click',function(){
    err.textContent='';
    const cents=Math.round(parseFloat(amount.value||'0')*100);
    if(!name.value.trim()||name.value.trim().length<2){ err.textContent=ES?'Indica el nombre del cliente.':'Customer name is required.'; return; }
    if(!phone.value.trim()||phone.value.trim().length<5){ err.textContent=ES?'Indica el teléfono.':'Phone is required.'; return; }
    if(tourSel.value==='custom' && tourFree.value.trim().length<2){ err.textContent=ES?'Indica el destino.':'Destination is required.'; return; }
    if(!date.value){ err.textContent=ES?'Indica la fecha del tour.':'Tour date is required.'; return; }
    const gN=parseInt(guests.value||'0',10);
    if(!(gN>=1&&gN<=50)){ err.textContent=ES?'Viajeros entre 1 y 50.':'Guests must be between 1 and 50.'; return; }
    if(!(cents>=1&&cents<=100000000)){ err.textContent=ES?'Importe inválido.':'Invalid amount.'; return; }

    // Solo campos autorizados: los estados, el vendedor y la fecha contable los pone el servidor.
    const payload={ request_id:rid, customer_name:name.value.trim(), customer_phone:phone.value.trim(),
      booking_date:date.value, guests:gN, amount_cents:cents, payment_method:method.value };
    if(saleSrc.value) payload.sale_source=saleSrc.value;
    if(mail.value.trim()) payload.customer_email=mail.value.trim();
    if(notes.value.trim()) payload.notes=notes.value.trim();
    if(tourSel.value==='custom'){ payload.tour_id='custom'; payload.tour_name=tourFree.value.trim(); }
    else { payload.tour_id=tourSel.value; }

    save.disabled=true; const lbl=save.textContent; save.textContent=ES?'Guardando…':'Saving…';
    apiPost('/api/admin-agency-booking-create',payload).then(function(r){
      if(r.status===401){ onUnauthorized(); return; }
      if(!r.ok||!r.data||!r.data.booking){
        save.disabled=false; save.textContent=lbl;
        err.textContent=ES?'No se pudo registrar la venta. Revisa los datos.':'Could not record the booking. Please check the details.';
        return;
      }
      const code=r.data.booking.booking_code||'';
      adminToast((ES?'Venta registrada correctamente. Código de reserva: ':'Agency booking recorded successfully. Booking code: ')+code);
      bkCloseModal(); if(onCreated) onCreated();
    }).catch(function(){
      save.disabled=false; save.textContent=lbl;
      err.textContent=ES?'Error de conexión. Inténtalo nuevamente.':'Connection error. Please try again.';
    });
  });
  acts.appendChild(save); acts.appendChild(err); body.appendChild(acts);
  m.classList.add('open');
  setTimeout(function(){ name.focus(); },80);
}

/* ---- filas de la tabla (una fila por reserva, sin tarjetas) ---- */
/* Eliminación de reserva (baja lógica). SOLO owner. El servidor rellena la
   razón; el owner no escribe nada, solo confirma. No toca Stripe ni pagos. */
function bkDeleteBooking(b, onDone){
  if(!canWrite()) return;
  const code=b.booking_code||'';
  if(!confirm((ES?'¿Eliminar la reserva ':'Delete booking ')+code
      +(ES?'?\n\nSe archiva (baja lógica). No se cobra ni se reembolsa nada, y se conservan pago, QR y correos ya enviados.'
          :'?\n\nIt is archived (soft-delete). Nothing is charged or refunded; payment, QR and sent emails are kept.'))) return;
  apiPost('/api/admin-booking-delete',{booking_id:b.id}).then(function(r){
    if(r.status===401){ onUnauthorized(); return; }
    if(!r.ok){ adminToast(ES?'No se pudo eliminar.':'Could not delete.'); return; }
    adminToast(ES?'Reserva eliminada':'Booking deleted');
    if(onDone) onDone();
  }).catch(function(){ adminToast(ES?'No se pudo eliminar.':'Could not delete.'); });
}
/* Insignia TEST para reservas de prueba (se administran desde Reservas). */
function bkTestBadge(b){ return b && b.is_test ? ' <span class="bdg bdg-warn bk-test">TEST</span>' : ''; }

/* Fila de Reservas (owner/admin). Diseño limpio: 8 columnas, toda la fila
   clickeable (un clic o doble clic) abre el MISMO detalle unificado. El icono
   de eliminar (al extremo derecho) solo lo ve el owner. */
function bkAdminRow(b, open, opts){
  opts=opts||{};
  const tr=document.createElement('tr'); tr.className='bk-rowclick';
  const isQuote=b.request_type==='quote';
  tr.innerHTML='<td class="mono">'+escapeHtml(b.booking_code||'')+bkTestBadge(b)+DEPOSIT.reviewMarker(b)+'</td>'
    +'<td class="ell" title="'+escapeHtml(b.customer_name||'')+'">'+escapeHtml(b.customer_name||'')+'</td>'
    +'<td class="ell" title="'+escapeHtml(b.tour_name||'')+'">'+escapeHtml(b.tour_name||'')+'</td>'
    +'<td>'+bkFmtDate(b.booking_date)+'</td>'
    +'<td class="num">'+escapeHtml(b.guests)+'</td>'
    +'<td class="num">'+(isQuote?(ES?'Cotización':'Quote'):bkMoney(b.amount_cents,b.currency))+'</td>'
    +'<td>'+bkBadge(b.booking_status, BK_BOOK_KIND[b.booking_status])+'</td>'
    +'<td>'+bkBadge(bkPayLabel(b.payment_status), BK_PAY_KIND[b.payment_status])+DEPOSIT.tableLine(b)+'</td>';
  if(canWrite()){
    const td=document.createElement('td'); td.className='bk-del-cell';
    const del=el('<button class="bk-del-icon" type="button" title="'+(ES?'Eliminar':'Delete')+'" aria-label="'+(ES?'Eliminar':'Delete')+'">🗑</button>');
    del.addEventListener('click',function(e){ e.stopPropagation(); bkDeleteBooking(b, opts.onChange); });
    td.appendChild(del); tr.appendChild(td);
  }
  tr.addEventListener('click',function(){ open(b); });
  tr.addEventListener('dblclick',function(){ open(b); });
  return tr;
}
/* Fila de STAFF: operativa, sin dinero, sin botones. Fila clickeable. */
function bkStaffRow(b, open){
  const tr=document.createElement('tr'); tr.className='bk-rowclick';
  tr.innerHTML='<td>'+bkFmtDate(b.booking_date)+'</td>'
    +'<td class="mono">'+escapeHtml(b.booking_code||'')+'</td>'
    +'<td class="ell" title="'+escapeHtml(b.tour_name||'')+'">'+escapeHtml(b.tour_name||'')+'</td>'
    +'<td class="ell" title="'+escapeHtml(b.customer_name||'')+'">'+escapeHtml(b.customer_name||'')+'</td>'
    +'<td class="num">'+escapeHtml(b.guests)+'</td>'
    +'<td class="ell" title="'+escapeHtml(b.notes||'')+'">'+escapeHtml(b.notes||'')+'</td>';
  tr.addEventListener('click',function(){ open(b); });
  tr.addEventListener('dblclick',function(){ open(b); });
  return tr;
}

/* ---- pantalla completa: resumen + calendario + filtros + tabla ---- */
/* ============ RESERVAS / CALENDARIO (Fase 9: pantallas separadas) =========
   Un mismo motor de datos, dos pantallas distintas:

     mode 'table' → Reservas: el centro operativo. Búsqueda simple, filtros
                    compactos y tabla completa. Sin calendario.
     mode 'cal'   → Calendario: solo fechas, salidas y ocupación. Sin el
                    bloque grande de filtros.

   Las dos abren EL MISMO detalle unificado de reserva. */
function bkScreen(o){
  const isStaff=!!o.isStaff;
  const mode = o.mode || 'table';
  const isCal = mode==='cal';
  const p=el('<div class="bk-screen"></div>');
  const now=new Date();
  const state={ y:now.getFullYear(), m:now.getMonth(), selected:null, page:1, limit:25, monthRows:[], busyCal:false, busyTbl:false };
  const weekStart=ES?1:0;
  const DOW=ES?['Do','Lu','Ma','Mi','Ju','Vi','Sá']:['Sun','Mon','Tue','Wed','Thu','Fri','Sat'];

  /* --- resumen del mes --- */
  const summary=el('<div class="bk-sum"></div>');
  const finance=el('<div class="bk-sum bk-fin"></div>');   // vacío para staff: nunca se rellena
  function chip(label,val){ return '<span class="bk-chip"><i>'+label+'</i><b>'+val+'</b></span>'; }

  /* --- calendario --- */
  const monthTitle=el('<b class="bk-cal-title"></b>');
  const prevB=el('<button class="mini-btn" type="button" aria-label="'+(ES?'Mes anterior':'Previous month')+'">‹</button>');
  const todayB=el('<button class="mini-btn" type="button">'+(ES?'Hoy':'Today')+'</button>');
  const nextB=el('<button class="mini-btn" type="button" aria-label="'+(ES?'Mes siguiente':'Next month')+'">›</button>');
  const calHead=el('<div class="bk-cal-head"></div>');
  const navL=el('<div class="bk-cal-nav"></div>'); navL.appendChild(prevB); navL.appendChild(todayB); navL.appendChild(nextB);
  calHead.appendChild(monthTitle); calHead.appendChild(navL);
  const calDow=el('<div class="bk-cal-dow"></div>');
  for(let i=0;i<7;i++) calDow.appendChild(el('<span>'+DOW[(weekStart+i)%7]+'</span>'));
  const calGrid=el('<div class="bk-cal-grid"></div>');
  const cal=el('<div class="bk-cal"></div>'); cal.appendChild(calHead); cal.appendChild(calDow); cal.appendChild(calGrid);
  /* El resumen del mes y el calendario son de la pantalla Calendario. En
     Reservas estorban: ahí manda la tabla. Los importes del período viven
     ahora en Finanzas, no aquí. */
  if(isCal){ p.appendChild(summary); p.appendChild(cal); }

  /* --- filtros --- */
  const fcard=el('<div class="bk-filters"></div>');
  const searchWrap=el('<div class="ed-field"><label>'+(ES?'Buscar':'Search')+'</label></div>');
  const searchInput=document.createElement('input'); searchInput.maxLength=100;
  searchInput.placeholder=ES?'Código, cliente o tour':'Code, customer or tour'; searchWrap.appendChild(searchInput);
  const fromF=bkDateField(ES?'Desde':'From'), toF=bkDateField(ES?'Hasta':'To');
  let typeF=null, payF=null, bookF=null, sortF=null, chanF=null, methF=null;
  const row1=el('<div class="bk-frow"></div>'); row1.appendChild(searchWrap); row1.appendChild(fromF.wrap); row1.appendChild(toF.wrap);
  fcard.appendChild(row1);
  /* Filtros compactos: en el calendario NO se muestran (la fecha se elige en
     la propia cuadrícula); en Reservas se pliegan detrás de "Más filtros". */
  if(!isStaff && !isCal){
    typeF=bkSelectField(ES?'Tipo':'Type',[['',ES?'Todos':'All'],['booking',ES?'Reserva':'Booking'],['quote',ES?'Cotización':'Quote']]);
    payF =bkSelectField(ES?'Estado de pago':'Payment status',[['',ES?'Todos':'All'],['not_required','not_required'],['pending','pending'],['processing','processing'],['paid','paid'],['deposit_paid',ES?'Depósito pagado':'Deposit paid'],['failed','failed'],['refunded','refunded']]);
    bookF=bkSelectField(ES?'Estado de reserva':'Booking status',[['',ES?'Todos':'All'],['new','new'],['pending_payment','pending_payment'],['confirmed','confirmed'],['cancelled','cancelled'],['completed','completed'],['failed','failed']]);
    sortF=bkSelectField(ES?'Orden':'Sort',[['newest',ES?'Más recientes':'Newest'],['oldest',ES?'Más antiguas':'Oldest'],['booking_date_asc',ES?'Fecha viaje ↑':'Travel date ↑'],['booking_date_desc',ES?'Fecha viaje ↓':'Travel date ↓']]);
    chanF=bkSelectField(ES?'Canal':'Channel',[['',ES?'Todos':'All'],['web','web'],['agency',ES?'agencia':'agency']]);
    methF=bkSelectField(ES?'Método de pago':'Payment method',[['',ES?'Todos':'All'],['stripe','stripe'],['cash','cash'],['card','card'],['bank_transfer','bank_transfer'],['zelle','zelle'],['other','other']]);
    /* Filtros avanzados plegados: la barra queda compacta (búsqueda + fechas)
       y la tabla es la protagonista. Se abren con "Más filtros". */
    const more=el('<details class="bk-more-filters"><summary>'+(ES?'Más filtros':'More filters')+'</summary></details>');
    const row2=el('<div class="bk-frow"></div>');
    row2.appendChild(typeF.wrap); row2.appendChild(payF.wrap); row2.appendChild(bookF.wrap); row2.appendChild(sortF.wrap);
    const row3=el('<div class="bk-frow"></div>');
    row3.appendChild(chanF.wrap); row3.appendChild(methF.wrap);
    more.appendChild(row2); more.appendChild(row3);
    fcard.appendChild(more);
  }
  const btns=el('<div class="bk-fbtns"></div>');
  const applyB=el('<button class="btn btn-gold btn-sm" type="button">'+(ES?'Aplicar':'Apply')+'</button>');
  const dayB  =el('<button class="mini-btn" type="button">'+(ES?'Hoy':'Today')+'</button>');
  const monthB=el('<button class="mini-btn" type="button">'+(ES?'Este mes':'This month')+'</button>');
  const allB  =el('<button class="mini-btn" type="button">'+(ES?'Ver todo':'View all')+'</button>');
  btns.appendChild(applyB); btns.appendChild(dayB); btns.appendChild(monthB); btns.appendChild(allB);
  fcard.appendChild(btns);
  /* Registrar una venta ya no vive aquí: tiene su propia pantalla (Ventas). */
  if(!isCal) p.appendChild(fcard);

  /* --- tabla ---
     Diseño limpio (petición del owner): pocas columnas, aireada, la tabla es
     la protagonista. Teléfono y canal se ven en el detalle, no aquí.
       Código · Cliente · Tour · Fecha · Pax · Total · Reserva · Pago
     El icono de eliminar (columna final, estrecha) es EXCLUSIVO del owner. */
  const rowOwner = !isStaff && canWrite();
  const tblTitle=el('<div class="bk-tbl-title"></div>');
  const COLS = isStaff
    ? [ES?'Fecha':'Date', ES?'Código':'Code', 'Tour', ES?'Cliente':'Customer', ES?'Viajeros':'Guests', ES?'Notas':'Notes']
    : [ES?'Código':'Code', ES?'Cliente':'Customer', 'Tour', ES?'Fecha':'Date', 'Pax', 'Total', ES?'Reserva':'Booking', ES?'Pago':'Payment'].concat(rowOwner?['']:[]);
  /* Anchos: código/fecha/pax/total/badges FIJOS; cliente y tour FLEXIBLES.
     table-layout:fixed → 100% del ancho, sin scroll horizontal en desktop. */
  const COLW = isStaff
    ? ['11%','14%','28%','25%','9%','13%']
    : (rowOwner
        ? ['12%','18%','20%','9%','5%','9%','13%','10%','4%']
        : ['12%','19%','20%','9%','5%','10%','13%','12%']);
  const wrap=el('<div class="bk-table-wrap'+(isStaff?'':' bk-main-wrap')+'"></div>');
  const colg='<colgroup>'+COLW.map(function(w){return '<col style="width:'+w+'">';}).join('')+'</colgroup>';
  const table=el('<table class="bk-table'+(isStaff?'':' bk-main')+'">'+colg+'<thead><tr>'+COLS.map(function(c){return '<th>'+c+'</th>';}).join('')+'</tr></thead><tbody></tbody></table>');
  const tbody=table.querySelector('tbody');
  wrap.appendChild(table);
  p.appendChild(tblTitle); p.appendChild(wrap);
  /* Celular (diseño tipo app): tarjetas grandes en vez de la tabla y filtros rápidos. */
  const APPX=window.GHAAdminApp;
  const cardsBox=(APPX&&!isStaff)?el('<div class="app-cards"></div>'):null;
  if(cardsBox) p.appendChild(cardsBox);
  function cardsMsg(txt){ if(cardsBox) cardsBox.innerHTML='<div class="dash-empty">'+txt+'</div>'; }
  if(APPX&&!isStaff&&!isCal&&payF&&bookF){
    p.insertBefore(APPX.chipsEl(ES,function(pay,book){ payF.select.value=pay; bookF.select.value=book; state.selected=null; state.page=1; loadTable(); }), tblTitle);
  }

  const pager=el('<div class="bk-pager"></div>');
  const prevP=el('<button class="mini-btn" type="button">'+(ES?'‹ Anterior':'‹ Prev')+'</button>');
  const nextP=el('<button class="mini-btn" type="button">'+(ES?'Siguiente ›':'Next ›')+'</button>');
  const pageInfo=el('<span></span>');
  pager.appendChild(prevP); pager.appendChild(pageInfo); pager.appendChild(nextP);
  p.appendChild(pager);

  /* --- estado → parámetros --- */
  /* Los filtros avanzados solo existen en la pantalla Reservas: se comprueba
     el propio control, no el rol, para que el calendario no se rompa. */
  function baseParams(){
    const q={};
    const s=searchInput.value.trim().slice(0,100); if(s) q.search=s;
    if(typeF && typeF.select.value) q.request_type=typeF.select.value;
    if(payF  && payF.select.value)  q.payment_status=payF.select.value;
    if(bookF && bookF.select.value) q.booking_status=bookF.select.value;
    if(chanF && chanF.select.value) q.sales_channel=chanF.select.value;
    if(methF && methF.select.value) q.payment_method=methF.select.value;
    if(o.params) Object.keys(o.params).forEach(function(k){ q[k]=o.params[k]; });
    return q;
  }
  function tableParams(){
    const q=baseParams();
    q.page=state.page; q.limit=state.limit;
    q.sort = sortF ? (sortF.select.value||'newest') : 'booking_date_asc';
    if(state.selected){ q.date_from=state.selected; q.date_to=state.selected; }
    else { if(fromF.input.value) q.date_from=fromF.input.value; if(toF.input.value) q.date_to=toF.input.value; }
    return q;
  }

  /* --- render del calendario + resumen --- */
  function renderCal(){
    monthTitle.textContent=bkMonthLabel(state.y,state.m);
    const agg={};
    state.monthRows.forEach(function(b){
      const k=b.booking_date; if(!k) return;
      const a=agg[k]||(agg[k]={n:0,g:0,q:0});
      if(b.request_type==='quote') a.q++; else { a.n++; a.g+=(+b.guests||0); }
    });
    const first=new Date(state.y,state.m,1);
    const offset=(first.getDay()-weekStart+7)%7;
    const start=new Date(state.y,state.m,1-offset);
    const today=bkToday();
    calGrid.innerHTML='';
    for(let i=0;i<42;i++){
      const d=new Date(start.getFullYear(),start.getMonth(),start.getDate()+i);
      const key=bkYmd(d), out=d.getMonth()!==state.m, a=agg[key];
      const cell=el('<button type="button" class="bk-cal-day'+(out?' out':'')+(key===today?' today':'')+(state.selected===key?' sel':'')+'"></button>');
      let h='<span class="d">'+d.getDate()+'</span>';
      if(a&&a.n){ h+='<span class="c">'+a.n+' '+(ES?(a.n===1?'reserva':'reservas'):(a.n===1?'booking':'bookings'))+'</span>'
                   +'<span class="c">'+a.g+' '+(ES?'personas':'guests')+'</span>'; }
      if(!isStaff&&a&&a.q) h+='<span class="c q">'+a.q+' '+(ES?'cotiz.':'quotes')+'</span>';
      cell.innerHTML=h;
      cell.addEventListener('click',function(){ toggleDay(key); });
      calGrid.appendChild(cell);
    }
    renderSummary();
  }
  function renderSummary(){
    const rows=state.monthRows;
    if(isStaff){
      const g=rows.reduce(function(s,b){ return s+(+b.guests||0); },0);
      summary.innerHTML=chip(ES?'Reservas confirmadas':'Confirmed bookings',rows.length)+chip(ES?'Personas':'Guests',g);
      return;
    }
    // Conteos operativos (no financieros) del mes visible.
    const books=rows.filter(function(b){ return b.request_type!=='quote'; });
    const quotes=rows.length-books.length;
    const conf=books.filter(function(b){ return b.booking_status==='confirmed'; }).length;
    const pend=books.filter(function(b){ return b.payment_status==='pending'||b.payment_status==='processing'; }).length;
    summary.innerHTML=chip(ES?'Reservas':'Bookings',books.length)+chip(ES?'Confirmadas':'Confirmed',conf)
      +chip(ES?'Pendientes':'Pending',pend)+chip(ES?'Cotizaciones':'Quotes',quotes);
  }
  /* Importes SIEMPRE del servidor (/api/admin-finance-summary), agregados por
     sold_at = fecha de caja. El navegador nunca suma reservas. */
  function loadFinance(){
    if(isStaff) return;                       // staff no accede a información financiera
    /* Fase 9: los importes del período viven en Finanzas. Si el bloque no
       está montado en esta pantalla, no se pide nada al servidor. */
    /* isConnected (no parentNode): el() devuelve un nodo cuyo parentNode es un
       <div> envoltorio temporal, así que finance.parentNode NUNCA era null y la
       guarda no cortaba. isConnected sí es true solo cuando está en el documento. */
    if(!finance.isConnected) return;
    const b=bkMonthBounds(state.y,state.m);
    const q={ date_from: fromF.input.value || b[0], date_to: toF.input.value || b[1] };
    /* chanF/methF NO existen en el calendario (filtros solo en Reservas). Se
       comprueba null como en baseParams: doble seguro contra el bug. */
    if(chanF && chanF.select.value) q.channel=chanF.select.value;
    if(methF && methF.select.value) q.payment_method=methF.select.value;
    apiGet('/api/admin-finance-summary?'+bkQS(q)).then(function(r){
      if(r.status===401){ onUnauthorized(); return; }
      if(!r.ok||!r.data||!r.data.revenue){ finance.innerHTML=''; return; }
      const d=r.data, m=d.by_method||{};
      function meth(k,label){ const v=m[k]||{amount_cents:0,count:0}; return v.count?chip(label,bkMoney(v.amount_cents,'usd')):''; }
      finance.innerHTML='<span class="bk-fin-lab">'+(ES?'Caja del período (por fecha de venta)':'Period revenue (by sale date)')+'</span>'
        +chip(ES?'Web':'Web',bkMoney(d.revenue.web,'usd'))
        +chip(ES?'Agencia':'Agency',bkMoney(d.revenue.agency,'usd'))
        +chip(ES?'Total':'Total',bkMoney(d.revenue.total,'usd'))
        +chip(ES?'Ventas':'Sales',d.counts.total)
        +DEPOSIT.financeTilesHtml(d,function(l,v){ return chip(l,v); },function(c){ return bkMoney(c,'usd'); })
        +'<span class="bk-fin-lab">'+DEPOSIT.methodLabel()+'</span>'
        +meth('cash',ES?'Efectivo':'Cash')+meth('card',ES?'Tarjeta':'Card')
        +meth('bank_transfer',ES?'Transferencia':'Transfer')+meth('zelle','Zelle')+meth('other',ES?'Otro':'Other');
    }).catch(function(){ finance.innerHTML=''; });
  }

  /* --- carga --- */
  function loadCal(){
    if(!isCal) return;                        // el calendario solo existe en la pantalla Calendario
    if(state.busyCal) return; state.busyCal=true;
    const b=bkMonthBounds(state.y,state.m);
    const q=baseParams(); q.date_from=b[0]; q.date_to=b[1]; q.sort='booking_date_asc';
    bkFetchAll(q,6).then(function(res){
      state.busyCal=false; if(!res) return;
      state.monthRows=res.rows; renderCal();
    }).catch(function(){ state.busyCal=false; state.monthRows=[]; renderCal(); });
  }
  function openDetail(b){ if(isStaff) bkStaffDetail(b); else bkAdminDetail(b,function(){ loadTable(); loadCal(); }); }
  function loadTable(){
    if(state.busyTbl) return; state.busyTbl=true;
    applyB.disabled=true; prevP.disabled=true; nextP.disabled=true;
    tblTitle.textContent = state.selected
      ? (ES?('Reservas del '+bkDayLabel(state.selected)):('Bookings for '+bkDayLabel(state.selected)))
      : (ES?'Todas las reservas':'All bookings');
    tbody.innerHTML='<tr><td class="bk-empty" colspan="'+COLS.length+'">'+(ES?'Cargando…':'Loading…')+'</td></tr>';
    cardsMsg(ES?'Cargando…':'Loading…');
    apiGet('/api/admin-bookings?'+bkQS(tableParams())).then(function(r){
      state.busyTbl=false; applyB.disabled=false;
      if(r.status===401){ onUnauthorized(); return; }
      if(!r.ok){ tbody.innerHTML='<tr><td class="bk-empty err" colspan="'+COLS.length+'">'+(ES?'No pudimos cargar las reservas. Inténtalo nuevamente.':'We could not load the bookings. Please try again.')+'</td></tr>'; cardsMsg(ES?'No pudimos cargar las reservas. Inténtalo nuevamente.':'We could not load the bookings. Please try again.'); return; }
      const list=(r.data&&r.data.bookings)||[]; const pg=(r.data&&r.data.pagination)||{page:1,totalPages:1,total:0};
      tbody.innerHTML='';
      if(!list.length){ tbody.innerHTML='<tr><td class="bk-empty" colspan="'+COLS.length+'">'+(ES?'Sin reservas para estos filtros.':'No bookings for these filters.')+'</td></tr>'; }
      else list.forEach(function(b){ tbody.appendChild(isStaff?bkStaffRow(b,openDetail):bkAdminRow(b,openDetail,{onChange:function(){ loadTable(); loadCal(); }})); });
      if(cardsBox){ if(!list.length) cardsMsg(ES?'Sin reservas para estos filtros.':'No bookings for these filters.'); else { cardsBox.innerHTML=''; list.forEach(function(b){ cardsBox.appendChild(APPX.bookingCard(b,ES,openDetail)); }); } }
      state.page=pg.page||1;
      pageInfo.textContent=(ES?'Página ':'Page ')+(pg.page||1)+' / '+(pg.totalPages||1)+' · '+(pg.total||0)+(ES?' registros':' records');
      prevP.disabled=(pg.page||1)<=1; nextP.disabled=(pg.page||1)>=(pg.totalPages||1);
    }).catch(function(){
      state.busyTbl=false; applyB.disabled=false;
      tbody.innerHTML='<tr><td class="bk-empty err" colspan="'+COLS.length+'">'+(ES?'No pudimos cargar las reservas. Inténtalo nuevamente.':'We could not load the bookings. Please try again.')+'</td></tr>';
      cardsMsg(ES?'No pudimos cargar las reservas. Inténtalo nuevamente.':'We could not load the bookings. Please try again.');
    });
  }

  /* --- interacción --- */
  function toggleDay(key){
    state.selected = (state.selected===key) ? null : key;   // segundo clic quita el filtro
    if(state.selected){ fromF.input.value=state.selected; toF.input.value=state.selected; }
    else { const b=bkMonthBounds(state.y,state.m); fromF.input.value=b[0]; toF.input.value=b[1]; }
    state.page=1; renderCal(); loadTable();
  }
  function goMonth(y,m){
    state.y=y; state.m=m; state.selected=null; state.page=1;
    const b=bkMonthBounds(y,m); fromF.input.value=b[0]; toF.input.value=b[1];
    loadCal(); loadTable(); loadFinance();
  }
  prevB.addEventListener('click',function(){ const d=new Date(state.y,state.m-1,1); goMonth(d.getFullYear(),d.getMonth()); });
  nextB.addEventListener('click',function(){ const d=new Date(state.y,state.m+1,1); goMonth(d.getFullYear(),d.getMonth()); });
  todayB.addEventListener('click',function(){ const d=new Date(); goMonth(d.getFullYear(),d.getMonth()); });
  monthB.addEventListener('click',function(){ const d=new Date(); goMonth(d.getFullYear(),d.getMonth()); });
  dayB.addEventListener('click',function(){
    const d=new Date(); state.y=d.getFullYear(); state.m=d.getMonth(); state.selected=bkToday();
    fromF.input.value=state.selected; toF.input.value=state.selected; state.page=1;
    loadCal(); loadTable(); loadFinance();
  });
  allB.addEventListener('click',function(){
    state.selected=null; fromF.input.value=''; toF.input.value=''; state.page=1;
    renderCal(); loadTable(); loadFinance();
  });
  applyB.addEventListener('click',function(){ state.selected=null; state.page=1; loadCal(); loadTable(); loadFinance(); });
  searchInput.addEventListener('keydown',function(e){ if(e.key==='Enter'){ state.selected=null; state.page=1; loadCal(); loadTable(); loadFinance(); } });
  [fromF.input,toF.input].forEach(function(i){ i.addEventListener('change',function(){ state.selected=null; state.page=1; loadTable(); loadFinance(); }); });
  prevP.addEventListener('click',function(){ if(state.page>1){ state.page--; loadTable(); } });
  nextP.addEventListener('click',function(){ state.page++; loadTable(); });

  /* --- arranque ---
     Calendario: mes actual, navegable con ‹ ›.
     Reservas: TODAS por defecto (from/to VACÍOS). Los filtros son opcionales
     y solo se aplican al pulsar "Aplicar". Este era el bug: la tabla arrancaba
     prefiltrada al mes actual y mostraba 0 si los datos estaban en otro mes. */
  if(isCal){
    const b=bkMonthBounds(state.y,state.m); fromF.input.value=b[0]; toF.input.value=b[1];
    renderCal();          // dibuja la rejilla de inmediato (no depende del fetch)
    loadCal(); loadTable();
  }else{
    fromF.input.value=''; toF.input.value='';
    loadTable();
  }
  loadFinance();
  return p;
}

/* Reservas: tabla completa tipo hoja de cálculo. El centro operativo.
   Segunda pestaña: la COLA de formularios de pasajeros. Los datos de
   pasajeros y logística de UNA reserva se ven dentro de su detalle, pero la
   cola (quién falta por completar, qué hay que revisar) necesita una vista
   transversal — y el Dashboard la enlaza con la alerta de formularios. */
function panelBookings(role){
  return tabbedPanel([
    {id:'lista', label:(ES?'Todas las reservas':'All bookings'), build:function(){ return bkScreen({isStaff:false, mode:'table'}); }},
    {id:'pax',   label:(ES?'Formularios de pasajeros':'Passenger forms'), build:function(){ return panelPassengers(role); }}
  ],'lista');
}
/* Calendario: fechas, salidas y ocupación. Al pulsar un día se listan sus
   reservas debajo y cada una abre el MISMO detalle unificado. */
function panelCalendar(role){ return bkScreen({isStaff:role==='staff', mode:'cal'}); }
function panelStaffSchedule(){ return bkScreen({isStaff:true, mode:'table'}); }

/* ============ VENTAS (Fase 9: pantalla propia) ============
   Registrar y revisar ventas: directas, de agencia, por teléfono,
   presenciales, de partners, tours del día, pesca, transporte, comisiones
   y otros servicios. El staff PUEDE registrar; los importes ajenos y los
   costos siguen fuera de su alcance (el servidor no se los envía). */
function panelSales(role){
  const p=el('<div class="bk-screen"></div>');

  const head=el('<div class="ed-card sales-head"></div>');
  head.appendChild(el('<h3>'+(ES?'Ventas':'Sales')+'</h3>'));
  head.appendChild(el('<div class="hint">'+(ES
    ?'Registra aquí cualquier venta que no venga del sitio web: agencia, teléfono, presencial, partner, tours del día, pesca, transporte, comisiones u otros servicios. Los costos reales de cada venta se agregan después, dentro del detalle de la reserva.'
    :'Record any sale that does not come from the website: agency, phone, in person, partner, day tours, fishing, transport, commissions or other services. Real costs are added later, inside the booking detail.')+'</div>'));

  if(canRecordSale()){
    const btn=el('<button class="btn btn-gold btn-sm" type="button">+ '+(ES?'Registrar venta':'Record sale')+'</button>');
    btn.addEventListener('click',function(){
      bkAgencyForm(function(){
        adminToast(ES?'Venta registrada.':'Sale recorded.');
        if(table && table.parentNode) { p.replaceChild(rebuildTable(), table); }
      });
    });
    head.appendChild(btn);
  }else{
    const ro=readOnlyBanner(); if(ro) head.appendChild(ro);
  }
  p.appendChild(head);

  /* La lista de ventas reutiliza el motor de la tabla de reservas. */
  let table=null;
  function rebuildTable(){
    const t=bkScreen({isStaff:role==='staff', mode:'table', params:{request_type:'booking'}});
    table=t; return t;
  }
  p.appendChild(rebuildTable());
  return p;
}

/* ============ DASHBOARD (owner/admin) — Fase 9 ============
   Pantalla inicial con SOLO datos reales del sistema (admin-bookings +
   admin-finance-summary + admin-passenger-intakes). No inventa métricas:
   la serie de ingresos por mes se arma llamando finance-summary por mes
   (no existe un endpoint de serie temporal). El navegador nunca suma dinero
   por su cuenta: los ingresos siempre vienen de finance-summary (por fecha
   de venta). */
const DASH_BOOK_LBL={ confirmed:['confirmada','confirmed'], pending_payment:['pend. pago','pending'],
  new:['nueva','new'], cancelled:['cancelada','cancelled'], completed:['completada','completed'], failed:['fallida','failed'] };
function dashBookLabel(s){ const l=DASH_BOOK_LBL[s]; return l?(ES?l[0]:l[1]):(s||'—'); }
function dashMoShort(y,m){ try{ return new Date(y,m,1).toLocaleDateString(ES?'es-ES':'en-US',{month:'short'}); }catch(e){ return String(m+1); } }
function panelDashboard(role){
  const p=el('<div class="bk-screen"></div>');
  p.appendChild(el('<p class="sub" style="margin-top:-2px">'+(ES
    ?'Resumen operativo con datos reales del sistema.'
    :'Operations overview from live system data.')+'</p>'));
  const kpis=el('<div class="fin-tiles"></div>'); p.appendChild(kpis);
  const cols=el('<div class="dash-cols"></div>');
  const upCard=el('<div class="dash-card"><h3>'+(ES?'Próximas reservas':'Upcoming bookings')+'</h3><div class="dash-list" id="dashUp"><div class="dash-empty">'+(ES?'Cargando…':'Loading…')+'</div></div></div>');
  const revCard=el('<div class="dash-card"><h3>'+(ES?'Ingresos últimos 6 meses':'Revenue — last 6 months')+'</h3><div class="dash-bars" id="dashBars"></div></div>');
  cols.appendChild(upCard); cols.appendChild(revCard); p.appendChild(cols);
  const alertCard=el('<div class="dash-card" style="margin-top:16px"><h3>'+(ES?'Alertas operativas':'Operational alerts')+'</h3><div id="dashAlerts"><div class="dash-empty">'+(ES?'Cargando…':'Loading…')+'</div></div></div>');
  p.appendChild(alertCard);

  function tile(label,val,strong){ return '<div class="fin-tile'+(strong?' strong':'')+'"><span>'+label+'</span><b>'+val+'</b></div>'; }
  function countBookings(params){ return apiGet('/api/admin-bookings?'+bkQS(Object.assign({request_type:'booking',limit:1},params))).then(function(r){ if(r.status===401){onUnauthorized();return 0;} return (r.ok&&r.data&&r.data.pagination&&r.data.pagination.total)||0; }).catch(function(){ return 0; }); }
  function listBookings(params){ return apiGet('/api/admin-bookings?'+bkQS(Object.assign({request_type:'booking'},params))).then(function(r){ return (r.ok&&r.data&&r.data.bookings)||[]; }).catch(function(){ return []; }); }
  function finance(from,to){ return apiGet('/api/admin-finance-summary?'+bkQS({date_from:from,date_to:to})).then(function(r){ return (r.ok&&r.data)||null; }).catch(function(){ return null; }); }

  const now=new Date(); const y=now.getFullYear(), mo=now.getMonth();
  const mB=bkMonthBounds(y,mo); const todayStr=bkToday();
  const in7=bkYmd(new Date(y,mo,now.getDate()+7));
  // Serie real de 6 meses (finance-summary por mes; el actual reutiliza para KPIs).
  const months=[]; for(var i=5;i>=0;i--){ const d=new Date(y,mo-i,1); months.push({y:d.getFullYear(),m:d.getMonth()}); }
  const monthCalls=months.map(function(mm){ const b=bkMonthBounds(mm.y,mm.m); return finance(b[0],b[1]); });

  Promise.all([
    countBookings({date_from:mB[0],date_to:mB[1]}),                                    // 0 reservas del mes
    countBookings({booking_status:'confirmed',date_from:todayStr,date_to:in7}),        // 1 próximas salidas 7d
    countBookings({payment_status:'pending'}),                                          // 2 pendientes de completar
    listBookings({date_from:todayStr,sort:'booking_date_asc',limit:6}),                // 3 próximas reservas
    apiGet('/api/admin-passenger-intakes?limit=100').then(function(r){ return (r.ok&&r.data&&r.data.intakes)||[]; }).catch(function(){ return []; }), // 4 intakes
    countBookings({payment_status:'pending',date_from:todayStr,date_to:in7}),          // 5 próximas 7d sin pagar
    Promise.all(monthCalls),                                                           // 6 serie mensual
    finance(todayStr,todayStr)                                                         // 7 hoy (ventas del día)
  ]).then(function(res){
    const reservasMes=res[0], salidas7=res[1], pendientes=res[2], upcoming=res[3], intakes=res[4]||[], pend7=res[5], series=res[6]||[], dayFin=res[7]||{};
    const curFin=series[series.length-1]||{};
    const ingresosMes=(curFin.revenue&&curFin.revenue.total)||0;
    // Costos/utilidad OFICIALES = solo confirmados (finance-summary Fase 9-3).
    const costosMes=curFin.known_costs_cents||0;
    const utilMes=curFin.gross_profit_cents||0;
    const margenMes=(curFin.margin_percent!=null)?curFin.margin_percent:null;
    const ventasDia=(dayFin.counts&&dayFin.counts.total)||0;
    const manualMes=(curFin.manual_sales!=null)?curFin.manual_sales:((curFin.counts&&curFin.counts.agency)||0);
    const sinCostos=(curFin.bookings_without_confirmed_costs!=null)?curFin.bookings_without_confirmed_costs:(curFin.missing_cost_sales_count||0);
    const formsPend=intakes.filter(function(x){ return x.status==='pending'||x.status==='in_progress'; }).length;
    const intakeAlerts=intakes.filter(function(x){ return (x.alerts||[]).length>0; }).length;

    kpis.innerHTML=
      tile(ES?'Ingresos del mes':'Revenue this month',bkMoney(ingresosMes,'usd'),true)
      +tile(ES?'Costos del mes':'Costs this month',bkMoney(costosMes,'usd'))
      +tile(ES?'Utilidad del mes':'Profit this month',bkMoney(utilMes,'usd'),true)
      +tile(ES?'Margen':'Margin',(margenMes==null)?'—':(margenMes+'%'))
      +tile(ES?'Ventas del día':'Sales today',ventasDia)
      +tile(ES?'Ventas manuales (mes)':'Manual sales (month)',manualMes)
      +tile(ES?'Reservas del mes':'Bookings this month',reservasMes)
      +tile(ES?'Próximas salidas (7 días)':'Departures (7 days)',salidas7)
      +tile(ES?'Reservas pendientes':'Pending bookings',pendientes)
      +tile(ES?'Formularios pendientes':'Pending forms',formsPend);

    const up=document.getElementById('dashUp'); up.innerHTML='';
    if(!upcoming.length) up.appendChild(el('<div class="dash-empty">'+(ES?'Sin reservas próximas.':'No upcoming bookings.')+'</div>'));
    else upcoming.forEach(function(b){
      up.appendChild(el('<div class="dash-row"><div class="who"><b>'+escapeHtml(b.customer_name||'—')+'</b>'
        +'<small>'+escapeHtml(b.tour_name||'')+' · '+bkFmtDate(b.booking_date)+' · '+(b.guests||0)+'p</small></div>'
        +bkBadge(dashBookLabel(b.booking_status),BK_BOOK_KIND[b.booking_status]||'muted')+'</div>'));
    });

    const bars=document.getElementById('dashBars'); bars.innerHTML='';
    const vals=series.map(function(f){ return (f&&f.revenue&&f.revenue.total)||0; });
    const maxV=Math.max.apply(null,vals.concat([1]));
    months.forEach(function(mm,idx){
      const v=vals[idx]; const h=Math.max(3,Math.round((v/maxV)*130));
      const cur=(idx===months.length-1)?' cur':'';
      bars.appendChild(el('<div class="dash-bar"><div class="amt">'+bkMoney(v,'usd')+'</div>'
        +'<div class="bar'+cur+'" style="height:'+h+'px"></div><div class="mo">'+escapeHtml(dashMoShort(mm.y,mm.m))+'</div></div>'));
    });

    const al=document.getElementById('dashAlerts'); al.innerHTML='';
    const alerts=[];
    if(sinCostos>0) alerts.push(ES?(sinCostos+' venta(s) del mes sin costos confirmados'):(sinCostos+' sale(s) this month without confirmed costs'));
    if(formsPend>0) alerts.push(ES?(formsPend+' formulario(s) de pasajeros pendiente(s)'):(formsPend+' passenger form(s) pending'));
    if(intakeAlerts>0) alerts.push(ES?(intakeAlerts+' reserva(s) con datos de intake incompletos'):(intakeAlerts+' booking(s) with incomplete intake data'));
    if(pend7>0) alerts.push(ES?(pend7+' reserva(s) próxima(s) (7d) pendiente(s) de pago'):(pend7+' upcoming booking(s) (7d) pending payment'));
    if(!alerts.length) al.appendChild(el('<div class="dash-alert ok">'+(ES?'✓ Sin alertas operativas. Todo al día.':'✓ No operational alerts. All clear.')+'</div>'));
    else alerts.forEach(function(t){ al.appendChild(el('<div class="dash-alert">'+escapeHtml(t)+'</div>')); });
  });

  return p;
}

/* ============ FINANZAS (owner/admin) ============
   owner puede gestionar costos y descuentos; admin solo consulta. El
   servidor es la autoridad: aquí solo se muestran totales y se envían
   configuraciones (nunca se recalcula dinero en el navegador). */
function fin$(c){ return bkMoney(c,'usd'); }
/* ============ FINANZAS — hub de 5 pestañas (Fase 9-3) ============
   Reorganiza las funciones existentes en pestañas; no elimina nada. */
/* DORMIDA desde la navegación final: registrar una venta vive ahora en la
   pantalla Ventas (panelSales). Se conserva íntegra por si se quiere volver
   a montar como pestaña suelta. */
function panelRecordSale(role){
  const p=el('<div class="bk-screen"></div>');
  const card=el('<div class="ed-card"><h3>'+(ES?'Registrar venta manual':'Record manual sale')+'</h3>'
    +'<div class="hint">'+(ES?'Venta directa (agencia, teléfono, presencial, partner…). No pasa por Stripe. Al crearla eliges el canal (sale_source); después agrega sus costos en el detalle de la reserva.':'Direct sale (agency, phone, in person, partner…). Not via Stripe. Pick the channel (sale_source) on creation; then add its costs in the booking detail.')+'</div></div>');
  const btn=el('<button class="btn btn-gold btn-sm" type="button">'+(ES?'Nueva venta manual':'New manual sale')+'</button>');
  btn.addEventListener('click',function(){ bkAgencyForm(function(){ adminToast(ES?'Venta registrada. Agrega sus costos en el detalle de la reserva.':'Sale recorded. Add its costs in the booking detail.'); }); });
  card.appendChild(btn); p.appendChild(card);
  return p;
}
/* ============ FINANZAS (Fase 9 final) ============
   Solo números, reportes y alertas. Lo que se fue de aquí:
     · "Ventas y reservas" — era un duplicado de Reservas/Ventas, que ahora
       tienen pantalla propia.
     · "Registrar venta" — vive en Ventas.
     · "Plantillas de costos" y "Reglas de descuento" — son configuración,
       no operación diaria: están en Configuración.
   Los costos REALES se registran dentro de cada reserva. La utilidad
   oficial solo cuenta cuando cost_status = 'confirmed'. */
/* ============ Contenedor de pestañas reutilizable (Fase 9) ============
   Mismo patrón visual que Finanzas: una barra dorada y un cuerpo. Sirve
   para agrupar módulos que antes ocupaban una entrada cada uno en el menú. */
function tabbedPanel(tabs, firstId){
  const p=el('<div class="bk-screen"></div>');
  const bar=el('<div class="fin-tabs"></div>'); p.appendChild(bar);
  const body=el('<div></div>'); p.appendChild(body);
  function open(id){
    [].forEach.call(bar.children,function(btn){ btn.classList.toggle('on', btn.getAttribute('data-id')===id); });
    body.innerHTML='';
    const t=tabs.filter(function(x){ return x.id===id; })[0];
    if(t) body.appendChild(t.build());
    body.scrollTop=0;
  }
  tabs.forEach(function(t){
    const b=el('<button type="button" class="fin-tab" data-id="'+t.id+'">'+escapeHtml(t.label)+'</button>');
    b.addEventListener('click',function(){ open(t.id); });
    bar.appendChild(b);
  });
  open(firstId || (tabs[0] && tabs[0].id));
  return p;
}

/* ============ CONTENIDO DEL SITIO (Fase 9: un solo módulo) ============
   Antes eran seis entradas de menú más "Precios de paquetes" y "Notas de
   paquetes" por separado. Ahora es UN módulo con pestañas, y Paquetes
   reúne en una sola pantalla el contenido, el precio en vivo y las notas:
   los tres editaban lo mismo desde sitios distintos. */
function panelContent(role){
  return tabbedPanel([
    {id:'portada',  label:(ES?'Portada':'Home hero'),        build:panelHero},
    {id:'paquetes', label:(ES?'Paquetes':'Packages'),        build:function(){ return panelPackagesUnified(role); }},
    {id:'tours',    label:'Tours',                            build:panelTours},
    {id:'pesca',    label:'Sport Fishing',                    build:panelFishing},
    {id:'nosotros', label:(ES?'Nosotros y conservación':'About & Conservation'), build:panelStory},
    {id:'sitio',    label:(ES?'Sitio y contacto':'Site & Contact'), build:panelSite}
  ],'portada');
}

/* Paquetes unificado: contenido público + precio en vivo + notas del tour.
   Cada bloque conserva su editor real; lo que se elimina es tener que
   buscarlos en tres pantallas distintas para el mismo paquete. */
function panelPackagesUnified(role){
  const p=el('<div></div>');
  p.appendChild(el('<div class="hint">'+(ES
    ?'Todo lo del paquete en una pantalla: contenido de la web, precio publicado y notas internas. El precio es el que cobra el checkout; las notas viajan en los correos del cliente.'
    :'Everything about the package in one screen: website content, published price and internal notes. The price is what checkout charges; the notes travel in customer emails.')+'</div>'));
  p.appendChild(card(ES?'Contenido del paquete':'Package content',''));
  p.appendChild(panelPackages());
  p.appendChild(card(ES?'Precio publicado':'Published price',''));
  p.appendChild(panelPackagePricing(role));
  p.appendChild(card(ES?'Notas del paquete':'Package notes',''));
  p.appendChild(panelPackageNotes(role));
  return p;
}

/* ============ CONFIGURACIÓN (Fase 9) ============
   Lo técnico y lo que se toca de vez en cuando, fuera de la operación
   diaria: registro de correos, plantillas de costos, reglas de descuento,
   recordatorios y datos de prueba. Nada se ha borrado: se ha movido. */
function panelSettings(role){
  /* Configuración simple. FUERA de la UI diaria (código dormido, NO borrado):
       · Notificaciones (panelNotifications): confuso y sin flujo claro; las
         comunicaciones se manejan desde el detalle de la reserva.
       · Datos de prueba (panelTestData): las reservas de prueba se identifican
         con la insignia TEST y se eliminan desde Reservas (owner). */
  const tabs=[
    {id:'record',     label:(ES?'Recordatorios':'Reminders'), build:function(){ return panelRemindersSettings(role); }},
    {id:'descuentos', label:(ES?'Reglas de descuento':'Discount rules'), build:function(){ return panelFinance(role,['discounts']); }},
    {id:'plantillas', label:(ES?'Ajustes avanzados: plantillas de costos':'Advanced: cost templates'), build:function(){ return panelFinance(role,['templates']); }}
  ];
  return tabbedPanel(tabs,'record');
}

/* Recordatorios: explica la cadencia y deja lanzar el barrido a mano.
   Pausar o reanudar una reserva concreta se hace en su propio detalle. */
function panelRemindersSettings(role){
  const p=el('<div></div>');
  const c=el('<div class="ed-card"></div>');
  c.appendChild(el('<h3>'+(ES?'Recordatorios automáticos pre-viaje':'Automatic pre-trip reminders')+'</h3>'));
  c.appendChild(el('<div class="hint">'+(ES
    ?'Empiezan 7 días antes de la fecha de inicio y se repiten cada 2 días: 7, 5, 3, 1 y el mismo día del viaje. Cada mensaje dice cuántos días faltan e incluye el QR y lo que ya esté cargado del viaje. Cada etapa se envía una sola vez por reserva.'
    :'They start 7 days before the trip and repeat every 2 days: 7, 5, 3, 1 and day 0. Each message states how many days are left and includes the QR and whatever trip data already exists. Each stage is sent only once per booking.')+'</div>'));
  const list=el('<div class="rem-stages"></div>');
  [[7,'Faltan 7 días para tu aventura en Galápagos.'],
   [5,'Faltan 5 días para tu aventura en Galápagos.'],
   [3,'Faltan 3 días para tu aventura en Galápagos.'],
   [1,'Falta 1 día para tu aventura en Galápagos.'],
   [0,'Tu aventura en Galápagos empieza hoy.']]
    .forEach(function(s){
      list.appendChild(el('<div class="rem-stage"><b>'+(s[0]===0?(ES?'Día 0':'Day 0'):('-'+s[0]+'d'))+'</b><span>'+escapeHtml(s[1])+'</span></div>'));
    });
  c.appendChild(list);

  if(canWrite()){
    const runB=el('<button class="btn btn-gold btn-sm" type="button">'+(ES?'Ejecutar barrido ahora':'Run sweep now')+'</button>');
    const out=el('<div class="bk-sub-hint"></div>');
    runB.addEventListener('click',function(){
      runB.disabled=true; out.textContent=ES?'Ejecutando…':'Running…';
      apiPost('/api/admin-reminders-run',{}).then(function(r){
        runB.disabled=false;
        if(r.status===401){ onUnauthorized(); return; }
        if(!r.ok){ out.textContent=ES?'No se pudo ejecutar el barrido.':'The sweep could not run.'; return; }
        const d=r.data||{};
        out.textContent=(ES?'Revisadas ':'Scanned ')+(d.scanned||0)+(ES?' · corresponden ':' · due ')+(d.due||0)
          +(ES?' · enviados ':' · sent ')+(d.sent||0)+(d.duplicate?(ES?' · ya enviados antes ':' · already sent ')+d.duplicate:'')
          +(d.failed?(ES?' · fallidos ':' · failed ')+d.failed:'');
      }).catch(function(){ runB.disabled=false; out.textContent=ES?'No se pudo ejecutar el barrido.':'The sweep could not run.'; });
    });
    c.appendChild(runB); c.appendChild(out);
    c.appendChild(el('<div class="bk-sub-hint" style="font-weight:600">'+escapeHtml(DEPOSIT.reminderWarning())+'</div>'));
    c.appendChild(el('<div class="bk-sub-hint">'+(ES
      ?'En Producción el barrido lo dispara el cron todos los días. Este botón sirve para probarlo o para ponerse al día.'
      :'In Production the sweep runs daily via cron. This button is for testing or catching up.')+'</div>'));
  }else{
    const ro=readOnlyBanner(); if(ro) c.appendChild(ro);
  }
  p.appendChild(c);
  return p;
}

function panelFinanceHub(role){
  const p=el('<div class="bk-screen"></div>');
  const bar=el('<div class="fin-tabs"></div>'); p.appendChild(bar);
  const body=el('<div></div>'); p.appendChild(body);
  const TABS=[
    {id:'resumen', label:(ES?'Resumen':'Summary'), build:function(){ return panelFinance(role,['summary']); }},
    {id:'reportes', label:(ES?'Reportes':'Reports'), build:function(){ return panelFinance(role,['reports']); }}
  ];
  function open(id){
    [].forEach.call(bar.children,function(btn){ btn.classList.toggle('on', btn.getAttribute('data-id')===id); });
    body.innerHTML=''; const t=TABS.filter(function(x){ return x.id===id; })[0]; if(t) body.appendChild(t.build());
  }
  TABS.forEach(function(t){ const b=el('<button type="button" class="fin-tab" data-id="'+t.id+'">'+escapeHtml(t.label)+'</button>'); b.addEventListener('click',function(){ open(t.id); }); bar.appendChild(b); });
  open('resumen');
  return p;
}
function panelFinance(role, only){
  const canEdit = canWrite();          // Fase 9: escritura = SOLO owner
  // `only` (opcional) limita qué secciones renderiza, para montarlas en pestañas
  // (Fase 9-3). Sin `only` → todas (compatibilidad).
  const show=function(s){ return !only || only.indexOf(s)!==-1; };
  const wrap=el('<div class="fin-wrap"></div>');

  /* ---- filtros ---- */
  const filters=el('<div class="ed-row fin-filters"></div>');
  const fromF=bkDateField(ES?'Desde (venta)':'From (sale)');
  const toF=bkDateField(ES?'Hasta (venta)':'To (sale)');
  const tourF=bkSelectField('Tour',[['',ES?'Todos':'All']]);
  const chanF=bkSelectField(ES?'Canal':'Channel',[['',ES?'Todos':'All'],['web','web'],['agency',ES?'Agencia':'Agency']]);
  const methF=bkSelectField(ES?'Método':'Method',[['',ES?'Todos':'All'],['stripe','stripe'],['cash','cash'],['card','card'],['bank_transfer','bank_transfer'],['zelle','zelle'],['other','other']]);
  [fromF,toF,tourF,chanF,methF].forEach(function(f){ filters.appendChild(f.wrap); });
  if(show('summary')||show('reports')) wrap.appendChild(filters);

  /* ---- KPIs + tabla por tour ---- */
  const tiles=el('<div class="fin-tiles"></div>');
  const partial=el('<div class="fin-partial" style="display:none"></div>');
  const tourWrap=el('<div class="bk-table-wrap fin-tourtable"></div>');
  if(show('summary')){ wrap.appendChild(tiles); wrap.appendChild(partial); }
  if(show('reports')) wrap.appendChild(tourWrap);

  function tile(lab,val,cls){ return '<div class="fin-tile'+(cls?' '+cls:'')+'"><span>'+lab+'</span><b>'+val+'</b></div>'; }
  function loadSummary(){
    const q={};
    if(fromF.input.value) q.date_from=fromF.input.value;
    if(toF.input.value) q.date_to=toF.input.value;
    if(tourF.select.value) q.tour_id=tourF.select.value;
    if(chanF.select.value) q.channel=chanF.select.value;
    if(methF.select.value) q.payment_method=methF.select.value;
    tiles.innerHTML='<div class="bk-sub-hint">'+(ES?'Cargando…':'Loading…')+'</div>';
    apiGet('/api/admin-finance-summary?'+bkQS(q)).then(function(r){
      if(r.status===401){ onUnauthorized(); return; }
      if(r.status===403){ tiles.innerHTML='<div class="bk-sub-hint">'+(ES?'Sin acceso.':'No access.')+'</div>'; return; }
      if(!r.ok||!r.data){ tiles.innerHTML=''; return; }
      const d=r.data;
      tiles.innerHTML=
        tile(ES?'Ingresos brutos':'Gross revenue', fin$(d.gross_revenue_cents))
       +tile(ES?'Descuentos':'Discounts', '−'+fin$(d.discounts_cents))
       +tile(ES?'Ingresos netos':'Net revenue', fin$(d.net_revenue_cents),'strong')
       +tile(ES?'Costos confirmados':'Confirmed costs', fin$(d.known_costs_cents))
       +tile(ES?'Utilidad confirmada':'Confirmed profit', fin$(d.gross_profit_cents),'strong')
       +tile(ES?'Margen':'Margin', (d.margin_percent!=null?d.margin_percent+'%':'—'))
       +tile(ES?'Ventas web':'Web sales', (d.web_sales!=null?d.web_sales:'—'))
       +tile(ES?'Ventas manuales':'Manual sales', (d.manual_sales!=null?d.manual_sales:'—'))
       +tile(ES?'Ventas':'Sales', d.total_sales)
       +tile('Pax', d.total_pax)
       +tile(ES?'Ingreso por pax':'Revenue / pax', fin$(d.revenue_per_pax_cents))
       +tile(ES?'Costo por pax':'Cost / pax', fin$(d.known_cost_per_pax_cents))
       +tile(ES?'Utilidad por pax':'Profit / pax', fin$(d.known_profit_per_pax_cents))
       +tile(ES?'Ventas sin costo confirmado':'Sales without confirmed cost', d.missing_cost_sales_count, d.missing_cost_sales_count>0?'warn':'')
       +DEPOSIT.financeTilesHtml(d,tile,fin$);
      partial.style.display=d.profit_is_partial?'':'none';
      partial.textContent=d.profit_is_partial
        ? (ES?'Utilidad PARCIAL: '+d.missing_cost_sales_count+' venta(s) sin costo configurado no se descuentan.'
             :'Profit is PARTIAL: '+d.missing_cost_sales_count+' sale(s) without a configured cost are not deducted.')
        : '';
      /* tabla por tour */
      const rows=(d.by_tour||[]).map(function(t){
        return '<tr><td>'+escapeHtml(t.tour_name)+'</td><td class="num">'+t.sales+'</td><td class="num">'+t.pax+'</td>'
          +'<td class="num">'+fin$(t.gross_revenue_cents)+'</td><td class="num">−'+fin$(t.discounts_cents)+'</td>'
          +'<td class="num">'+fin$(t.net_revenue_cents)+'</td><td class="num">'+fin$(t.known_costs_cents)+'</td>'
          +'<td class="num">'+fin$(t.known_profit_cents)+'</td>'
          +'<td class="num">'+(t.missing_cost_sales_count>0?('<span class="bdg bdg-warn">'+t.missing_cost_sales_count+'</span>'):'0')+'</td></tr>';
      }).join('');
      tourWrap.innerHTML='<table class="bk-table"><thead><tr>'
        +'<th>Tour</th><th>'+(ES?'Ventas':'Sales')+'</th><th>Pax</th><th>'+(ES?'Bruto':'Gross')+'</th><th>'+(ES?'Desc.':'Disc.')+'</th>'
        +'<th>'+(ES?'Neto':'Net')+'</th><th>'+(ES?'Costo':'Cost')+'</th><th>'+(ES?'Utilidad':'Profit')+'</th><th>'+(ES?'Sin costo':'No cost')+'</th></tr></thead>'
        +'<tbody>'+(rows||'<tr><td colspan="9" class="bk-sub-hint">'+(ES?'Sin ventas en el período.':'No sales in range.')+'</td></tr>')+'</tbody></table>';
    }).catch(function(){ tiles.innerHTML=''; });
  }
  [fromF.input,toF.input].forEach(function(i){ i.addEventListener('change',loadSummary); });
  [tourF.select,chanF.select,methF.select].forEach(function(s){ s.addEventListener('change',loadSummary); });

  /* ---- COSTOS por tour ---- */
  const costSec=el('<div class="fin-sec"><h3>'+(ES?'Costos por tour':'Costs per tour')+'</h3>'
    +'<p class="bk-sub-hint">'+(canEdit?(ES?'Cambiar un costo NO altera reservas ya creadas; solo afecta a las nuevas.':'Changing a cost does NOT alter existing bookings; only new ones.')
                                        :(ES?'Solo lectura.':'Read-only.'))+'</p></div>');
  const costWrap=el('<div class="bk-table-wrap"></div>'); costSec.appendChild(costWrap);
  if(show('templates')) wrap.appendChild(costSec);

  function loadTours(){
    apiGet('/api/admin-finance-settings').then(function(r){
      if(r.status===401){ onUnauthorized(); return; }
      if(!r.ok||!r.data){ costWrap.innerHTML=''; return; }
      const list=r.data.settings||[];
      /* filtro y select de descuentos usan estos tours */
      const opts=list.map(function(t){ return [t.tour_id, (t.tour_name&&(t.tour_name.en||t.tour_name.es||t.tour_name))||t.tour_id]; });
      const cur=tourF.select.value;
      tourF.select.innerHTML=''; [['',ES?'Todos':'All']].concat(opts).forEach(function(o){ const op=document.createElement('option'); op.value=o[0]; op.textContent=o[1]; tourF.select.appendChild(op); });
      tourF.select.value=cur;
      if(discTourSel){ const dc=discTourSel.value; discTourSel.innerHTML=''; [['',ES?'Todos los tours':'All tours']].concat(opts).forEach(function(o){ const op=document.createElement('option'); op.value=o[0]; op.textContent=o[1]; discTourSel.appendChild(op); }); discTourSel.value=dc; }
      const head='<table class="bk-table"><thead><tr><th>Tour</th><th>'+(ES?'Costo fijo':'Fixed cost')+'</th><th>'+(ES?'Costo/pax':'Cost/pax')+'</th><th>'+(ES?'Activo':'Active')+'</th>'+(canEdit?'<th></th>':'')+'</tr></thead><tbody></tbody></table>';
      costWrap.innerHTML=head;
      const tbody=costWrap.querySelector('tbody');
      list.forEach(function(t){
        const name=(t.tour_name&&(t.tour_name.en||t.tour_name.es||t.tour_name))||t.tour_id;
        const tr=document.createElement('tr');
        if(canEdit){
          const fixed=el('<input type="number" min="0" step="1" style="width:110px" value="'+(t.fixed_cost_cents/100)+'">');
          const perp=el('<input type="number" min="0" step="1" style="width:110px" value="'+(t.cost_per_pax_cents/100)+'">');
          const act=el('<input type="checkbox" '+(t.active?'checked':'')+'>');
          const save=el('<button class="mini-btn" type="button">'+(ES?'Guardar':'Save')+'</button>');
          save.addEventListener('click',function(){
            save.disabled=true;
            apiPost('/api/admin-finance-settings-save',{tour_id:t.tour_id, fixed_cost_cents:Math.round((parseFloat(fixed.value)||0)*100), cost_per_pax_cents:Math.round((parseFloat(perp.value)||0)*100), active:act.checked}).then(function(rr){
              save.disabled=false;
              if(rr.status===401){ onUnauthorized(); return; }
              if(!rr.ok){ adminToast(ES?'No se pudo guardar.':'Could not save.'); return; }
              adminToast(ES?'Costo guardado':'Cost saved'); loadSummary();
            }).catch(function(){ save.disabled=false; adminToast(ES?'Error de conexión.':'Connection error.'); });
          });
          const td1=document.createElement('td'); td1.textContent=name;
          const td2=document.createElement('td'); td2.appendChild(fixed);
          const td3=document.createElement('td'); td3.appendChild(perp);
          const td4=document.createElement('td'); td4.appendChild(act);
          const td5=document.createElement('td'); td5.appendChild(save);
          tr.appendChild(td1); tr.appendChild(td2); tr.appendChild(td3); tr.appendChild(td4); tr.appendChild(td5);
        } else {
          tr.innerHTML='<td>'+escapeHtml(name)+'</td><td>'+fin$(t.fixed_cost_cents)+'</td><td>'+fin$(t.cost_per_pax_cents)+'</td><td>'+(t.active?(ES?'Sí':'Yes'):'—')+'</td>';
        }
        tbody.appendChild(tr);
      });
    }).catch(function(){ costWrap.innerHTML=''; });
  }

  /* ---- DESCUENTOS ---- */
  let discTourSel=null;
  const discSec=el('<div class="fin-sec"><h3>'+(ES?'Reglas de descuento':'Discount rules')+'</h3>'
    +'<p class="bk-sub-hint">'+(ES?'El servidor aplica UNA regla por reserva (nunca acumula). No se borran: se activan o desactivan. Sin código = se aplica sola a quien reserve ese tour. Con código = solo aplica si el cliente lo escribe en el checkout (ej. para promos de redes/ManyChat).'
                                  :'The server applies ONE rule per booking (never stacked). Rules are not deleted: toggle active. No code = applies automatically to anyone booking that tour. With a code = only applies if the customer types it at checkout (e.g. social/ManyChat promos).')+'</p></div>');
  const discList=el('<div class="bk-table-wrap"></div>'); discSec.appendChild(discList);
  if(show('templates')||show('discounts')) wrap.appendChild(discSec);

  function loadDiscounts(){
    apiGet('/api/admin-discount-rules').then(function(r){
      if(r.status===401){ onUnauthorized(); return; }
      if(!r.ok||!r.data){ discList.innerHTML=''; return; }
      const rules=r.data.rules||[];
      const head='<table class="bk-table"><thead><tr><th>'+(ES?'Nombre':'Name')+'</th><th>Tour</th><th>'+(ES?'Código':'Code')+'</th><th>'+(ES?'Tipo':'Type')+'</th><th>'+(ES?'Valor':'Value')+'</th><th>Pax</th><th>'+(ES?'Prio':'Prio')+'</th><th>'+(ES?'Activa':'Active')+'</th>'+(canEdit?'<th></th>':'')+'</tr></thead><tbody></tbody></table>';
      discList.innerHTML=head;
      const tbody=discList.querySelector('tbody');
      if(!rules.length){ tbody.innerHTML='<tr><td colspan="'+(canEdit?9:8)+'" class="bk-sub-hint">'+(ES?'Sin reglas. '+(canEdit?'Crea una abajo.':''):'No rules. '+(canEdit?'Create one below.':''))+'</td></tr>'; return; }
      rules.forEach(function(rule){
        const val= rule.discount_type==='percentage' ? (rule.percentage_bps/100)+'%' : fin$(rule.amount_cents)+(rule.discount_type==='fixed_per_pax'?'/pax':'');
        const pax= rule.min_guests+(rule.max_guests?('–'+rule.max_guests):'+');
        const tr=document.createElement('tr');
        tr.innerHTML='<td>'+escapeHtml(rule.name)+'</td><td>'+escapeHtml(rule.tour_id||(ES?'Todos':'All'))+'</td><td>'+(rule.code?'<code>'+escapeHtml(rule.code)+'</code>':'<span class="bk-sub-hint">'+(ES?'Automática':'Automatic')+'</span>')+'</td><td>'+rule.discount_type+'</td><td>'+val+'</td><td>'+pax+'</td><td class="num">'+rule.priority+'</td>'
          +'<td>'+(rule.active?'<span class="bdg bdg-ok">'+(ES?'Sí':'Yes')+'</span>':'<span class="bdg bdg-muted">'+(ES?'No':'No')+'</span>')+'</td>';
        if(canEdit){
          const td=document.createElement('td');
          const tg=el('<button class="mini-btn" type="button">'+(rule.active?(ES?'Desactivar':'Disable'):(ES?'Activar':'Enable'))+'</button>');
          tg.addEventListener('click',function(){
            tg.disabled=true;
            apiPost('/api/admin-discount-rule-toggle',{id:rule.id, active:!rule.active}).then(function(rr){
              tg.disabled=false;
              if(rr.status===401){ onUnauthorized(); return; }
              if(!rr.ok){ adminToast(ES?'No se pudo cambiar.':'Could not change.'); return; }
              adminToast(ES?'Regla actualizada':'Rule updated'); loadDiscounts(); loadSummary();
            }).catch(function(){ tg.disabled=false; });
          });
          td.appendChild(tg); tr.appendChild(td);
        }
        tbody.appendChild(tr);
      });
    }).catch(function(){ discList.innerHTML=''; });
  }

  /* owner: formulario de nueva regla + probar precio */
  if(canEdit){
    const form=el('<div class="fin-sec fin-discform"><h4>'+(ES?'Nueva regla':'New rule')+'</h4></div>');
    const row1=el('<div class="ed-row"></div>');
    const nameF=el('<div class="ed-field"><label>'+(ES?'Nombre':'Name')+'</label><input type="text" maxlength="120"></div>');
    const dsel=bkSelectField('Tour',[['',ES?'Todos los tours':'All tours']]); discTourSel=dsel.select;
    const typeF=bkSelectField(ES?'Tipo':'Type',[['percentage',ES?'Porcentaje':'Percentage'],['fixed_total',ES?'Monto fijo total':'Fixed total'],['fixed_per_pax',ES?'Monto fijo por pax':'Fixed per pax']]);
    const codeF=el('<div class="ed-field"><label>'+(ES?'Código (opcional)':'Code (optional)')+'</label><input type="text" maxlength="30" style="text-transform:uppercase" placeholder="'+(ES?'Vacío = automática':'Blank = automatic')+'"></div>');
    row1.appendChild(nameF); row1.appendChild(dsel.wrap); row1.appendChild(typeF.wrap); row1.appendChild(codeF);
    const row2=el('<div class="ed-row"></div>');
    const valF=el('<div class="ed-field"><label>'+(ES?'Valor (% o $)':'Value (% or $)')+'</label><input type="number" min="0" step="0.01"></div>');
    const minF=el('<div class="ed-field"><label>'+(ES?'Pax mín':'Min pax')+'</label><input type="number" min="1" value="1"></div>');
    const maxF=el('<div class="ed-field"><label>'+(ES?'Pax máx (opcional)':'Max pax (optional)')+'</label><input type="number" min="1"></div>');
    row2.appendChild(valF); row2.appendChild(minF); row2.appendChild(maxF);
    const row3=el('<div class="ed-row"></div>');
    const startF=bkDateField(ES?'Inicio (opcional)':'Start (optional)');
    const endF=bkDateField(ES?'Fin (opcional)':'End (optional)');
    const prioF=el('<div class="ed-field"><label>'+(ES?'Prioridad':'Priority')+'</label><input type="number" min="0" value="0"></div>');
    row3.appendChild(startF.wrap); row3.appendChild(endF.wrap); row3.appendChild(prioF);
    const saveBtn=el('<button class="btn btn-gold btn-sm" type="button">'+(ES?'Crear regla':'Create rule')+'</button>');
    saveBtn.addEventListener('click',function(){
      const type=typeF.select.value; const raw=parseFloat(valF.querySelector('input').value)||0;
      const payload={ name:(nameF.querySelector('input').value||'').trim(), tour_id:discTourSel.value||null, discount_type:type,
        min_guests:parseInt(minF.querySelector('input').value||'1',10), active:true, priority:parseInt(prioF.querySelector('input').value||'0',10) };
      if(type==='percentage'){ payload.percentage_bps=Math.round(raw*100); } else { payload.amount_cents=Math.round(raw*100); }
      const mx=maxF.querySelector('input').value; if(mx) payload.max_guests=parseInt(mx,10);
      const cd=(codeF.querySelector('input').value||'').trim(); if(cd) payload.code=cd;
      if(startF.input.value) payload.starts_at=new Date(startF.input.value+'T00:00:00Z').toISOString();
      if(endF.input.value) payload.ends_at=new Date(endF.input.value+'T00:00:00Z').toISOString();
      saveBtn.disabled=true;
      apiPost('/api/admin-discount-rule-save',payload).then(function(rr){
        saveBtn.disabled=false;
        if(rr.status===401){ onUnauthorized(); return; }
        if(!rr.ok){ adminToast(ES?'Revisa los campos de la regla.':'Check the rule fields.'); return; }
        adminToast(ES?'Regla creada':'Rule created'); nameF.querySelector('input').value=''; valF.querySelector('input').value=''; codeF.querySelector('input').value=''; loadDiscounts(); loadSummary();
      }).catch(function(){ saveBtn.disabled=false; });
    });
    form.appendChild(row1); form.appendChild(row2); form.appendChild(row3); form.appendChild(saveBtn);

    /* probar precio (usa el motor del servidor: refleja las reglas activas) */
    const test=el('<div class="fin-sec"><h4>'+(ES?'Probar precio':'Test price')+'</h4></div>');
    const trow=el('<div class="ed-row"></div>');
    const tSel=bkSelectField('Tour',[]); const tG=el('<div class="ed-field"><label>Pax</label><input type="number" min="1" value="4"></div>');
    const tBtn=el('<button class="mini-btn" type="button">'+(ES?'Calcular':'Calculate')+'</button>');
    const tOut=el('<div class="bk-sub-hint" style="align-self:center"></div>');
    trow.appendChild(tSel.wrap); trow.appendChild(tG); const tbw=el('<div class="ed-field"><label>&nbsp;</label></div>'); tbw.appendChild(tBtn); trow.appendChild(tbw); trow.appendChild(tOut);
    tBtn.addEventListener('click',function(){
      const g=parseInt(tG.querySelector('input').value||'1',10);
      apiPost('/api/pricing-preview',{tour_id:tSel.select.value, guests:g}).then(function(rr){
        if(rr.ok&&rr.data){ tOut.innerHTML=(ES?'Bruto ':'Gross ')+fin$(rr.data.grossAmountCents)+' · '+(ES?'Desc ':'Disc ')+'−'+fin$(rr.data.discountCents)+' · '+(ES?'Final ':'Final ')+'<b>'+fin$(rr.data.amountCents)+'</b>'+(rr.data.discountLabel?(' ('+escapeHtml(rr.data.discountLabel)+')'):''); }
        else { tOut.textContent=ES?'No se pudo calcular.':'Could not calculate.'; }
      }).catch(function(){ tOut.textContent=ES?'Error.':'Error.'; });
    });
    test.appendChild(trow);
    /* poblar el select de "probar" con los tours pagables al cargar */
    const origLoadTours=loadTours;
    loadTours=function(){ origLoadTours(); apiGet('/api/admin-finance-settings').then(function(r){ if(r.ok&&r.data){ tSel.select.innerHTML=''; (r.data.settings||[]).forEach(function(t){ const op=document.createElement('option'); op.value=t.tour_id; op.textContent=(t.tour_name&&(t.tour_name.en||t.tour_name.es||t.tour_name))||t.tour_id; tSel.select.appendChild(op); }); } }); };
    discSec.appendChild(form); discSec.appendChild(test);
  }

  if(show('summary')||show('reports')) loadSummary();
  if(show('templates')) loadTours();
  if(show('templates')||show('discounts')) loadDiscounts();
  return wrap;
}

/* Los paneles se CONSTRUYEN según el rol: para staff el array contiene una sola
   entrada, así los paneles de contenido nunca se invocan ni entran al DOM. */
/* ============ NOTIFICACIONES (owner + admin) ============ */
function notifBadge(st){ return '<span class="notif-badge notif-'+escapeHtml(st)+'">'+escapeHtml(st)+'</span>'; }
function panelNotifications(role){
  const p=el('<div class="bk-screen"></div>');
  const state={ page:1, limit:25, rows:[], totalPages:1 };

  const intro=el('<p class="td-hint"></p>');
  intro.textContent=ES?'Estado de los correos automáticos. Reintenta los que quedaron en fallido.':'Status of automated emails. Retry the ones that failed.';
  p.appendChild(intro);

  const fcard=el('<div class="bk-filters"></div>');
  const searchWrap=el('<div class="ed-field"><label>'+(ES?'Buscar':'Search')+'</label></div>');
  const searchInput=document.createElement('input'); searchInput.maxLength=100; searchInput.placeholder=ES?'Código o email':'Code or email'; searchWrap.appendChild(searchInput);
  const fromF=bkDateField(ES?'Desde':'From'), toF=bkDateField(ES?'Hasta':'To');
  const statusF=bkSelectField(ES?'Estado':'Status',[['',ES?'Todos':'All'],['sent','sent'],['failed','failed'],['pending','pending'],['sending','sending'],['skipped','skipped']]);
  const typeF=bkSelectField(ES?'Tipo':'Type',[['',ES?'Todos':'All'],['customer_booking_confirmation','customer_booking_confirmation'],['owner_booking_notification','owner_booking_notification'],['customer_quote_acknowledgement','customer_quote_acknowledgement'],['owner_quote_notification','owner_quote_notification'],['customer_agency_confirmation','customer_agency_confirmation'],['owner_agency_notification','owner_agency_notification']]);
  const row1=el('<div class="bk-frow"></div>'); row1.appendChild(searchWrap); row1.appendChild(fromF.wrap); row1.appendChild(toF.wrap);
  const row2=el('<div class="bk-frow"></div>'); row2.appendChild(statusF.wrap); row2.appendChild(typeF.wrap);
  fcard.appendChild(row1); fcard.appendChild(row2);
  const btns=el('<div class="bk-fbtns"></div>');
  const applyB=el('<button class="btn btn-gold btn-sm" type="button">'+(ES?'Aplicar':'Apply')+'</button>');
  const retryB=el('<button class="btn btn-ink btn-sm" type="button">'+(ES?'Reintentar fallidos seleccionados':'Retry selected failed')+'</button>'); retryB.style.marginLeft='auto';
  btns.appendChild(applyB); btns.appendChild(retryB); fcard.appendChild(btns);
  p.appendChild(fcard);

  const COLS=['', ES?'Código':'Code', ES?'Tipo':'Type', ES?'Destinatario':'Recipient', ES?'Estado':'Status', ES?'Intentos':'Attempts', ES?'Fecha':'Date', 'Error', ES?'Acciones':'Actions'];
  const wrap=el('<div class="bk-table-wrap"></div>');
  const table=el('<table class="bk-table"><thead><tr>'+COLS.map(function(c){return '<th>'+escapeHtml(c)+'</th>';}).join('')+'</tr></thead><tbody></tbody></table>');
  const tbody=table.querySelector('tbody'); wrap.appendChild(table); p.appendChild(wrap);
  const pager=el('<div class="bk-pager"></div>');
  const prevP=el('<button class="mini-btn" type="button">'+(ES?'‹ Anterior':'‹ Prev')+'</button>');
  const nextP=el('<button class="mini-btn" type="button">'+(ES?'Siguiente ›':'Next ›')+'</button>');
  const pageInfo=el('<span></span>'); pager.appendChild(prevP); pager.appendChild(pageInfo); pager.appendChild(nextP); p.appendChild(pager);

  function params(){ const q={page:state.page,limit:state.limit}; const s=searchInput.value.trim(); if(s)q.search=s; if(fromF.input.value)q.date_from=fromF.input.value; if(toF.input.value)q.date_to=toF.input.value; if(statusF.select.value)q.status=statusF.select.value; if(typeF.select.value)q.notification_type=typeF.select.value; return q; }
  function load(){
    tbody.innerHTML='<tr><td colspan="9" class="bk-empty">'+(ES?'Cargando…':'Loading…')+'</td></tr>';
    apiGet('/api/admin-notifications?'+bkQS(params())).then(function(r){
      if(r.status===401){ onUnauthorized(); return; }
      if(!r.ok){ tbody.innerHTML='<tr><td colspan="9" class="bk-empty">'+(ES?'Error al cargar':'Failed to load')+'</td></tr>'; return; }
      state.rows=(r.data&&r.data.rows)||[]; const pg=(r.data&&r.data.pagination)||{}; state.totalPages=pg.totalPages||1;
      render(); pageInfo.textContent=(ES?'Página ':'Page ')+(pg.page||1)+' / '+state.totalPages+' · '+(pg.total||0);
      prevP.disabled=(state.page<=1); nextP.disabled=(state.page>=state.totalPages);
    });
  }
  function render(){
    if(!state.rows.length){ tbody.innerHTML='<tr><td colspan="9" class="bk-empty">'+(ES?'Sin notificaciones':'No notifications')+'</td></tr>'; return; }
    tbody.innerHTML='';
    state.rows.forEach(function(n){
      const canRetry=(n.status==='failed');
      const tr=el('<tr></tr>');
      tr.innerHTML=
        '<td>'+(canRetry?'<input type="checkbox" class="nf-ck" data-id="'+escapeHtml(n.id)+'">':'')+'</td>'
        +'<td class="mono">'+escapeHtml(n.booking_code||'—')+'</td>'
        +'<td class="ell">'+escapeHtml(n.notification_type||'')+'</td>'
        +'<td class="ell">'+escapeHtml(n.recipient_email||'—')+'</td>'
        +'<td>'+notifBadge(n.status)+'</td>'
        +'<td class="num">'+escapeHtml(n.attempts)+'</td>'
        +'<td>'+bkFmtDT(n.created_at)+'</td>'
        +'<td class="ell">'+(n.last_error?escapeHtml(n.last_error):'—')+'</td>'
        +'<td class="nf-actions"></td>';
      const actions=tr.querySelector('.nf-actions');
      if(canRetry){ const rb=el('<button class="mini-btn" type="button">'+(ES?'Reintentar':'Retry')+'</button>'); rb.addEventListener('click',function(){ retryOne(n.id, rb); }); actions.appendChild(rb); }
      if(n.booking_code){ const ob=el('<button class="mini-btn" type="button">'+(ES?'Abrir':'Open')+'</button>'); ob.addEventListener('click',function(){ openBooking(n.booking_code); }); actions.appendChild(ob); }
      tbody.appendChild(tr);
    });
  }
  function retryOne(id, btn){
    if(btn){ btn.disabled=true; btn.textContent=ES?'Enviando…':'Sending…'; }
    apiPost('/api/admin-notifications-retry',{notification_id:id}).then(function(r){
      if(r.status===401){ onUnauthorized(); return; }
      const st=r.data&&r.data.status;
      adminToast(r.ok&&st==='sent'?(ES?'Correo reenviado':'Email resent'):(ES?'No se pudo reenviar':'Could not resend'));
      load();
    });
  }
  function retryBatch(){
    const ids=Array.prototype.map.call(tbody.querySelectorAll('.nf-ck:checked'),function(c){return c.getAttribute('data-id');});
    if(!ids.length){ adminToast(ES?'Selecciona correos fallidos':'Select failed emails'); return; }
    if(!confirm((ES?'¿Reintentar ':'Retry ')+ids.length+(ES?' correo(s) fallido(s)?':' failed email(s)?'))) return;
    retryB.disabled=true;
    apiPost('/api/admin-notifications-retry-batch',{notification_ids:ids, confirmation:'RETRY FAILED EMAILS'}).then(function(r){
      retryB.disabled=false;
      if(r.status===401){ onUnauthorized(); return; }
      if(!r.ok){ adminToast(ES?'No se pudo procesar':'Could not process'); return; }
      const s=(r.data&&r.data.summary)||{};
      adminToast((ES?'Enviados ':'Sent ')+(s.sent||0)+' · '+(ES?'fallidos ':'failed ')+(s.failed||0)+' · '+(ES?'omitidos ':'skipped ')+(s.skipped||0));
      load();
    });
  }
  function openBooking(code){
    apiGet('/api/admin-bookings?'+bkQS({search:code,limit:5})).then(function(r){
      if(r.status===401){ onUnauthorized(); return; }
      const list=(r.data&&r.data.bookings)||[];
      const b=list.filter(function(x){return x.booking_code===code;})[0]||list[0];
      if(b) bkAdminDetail(b,function(){}); else adminToast(ES?'Reserva no encontrada':'Booking not found');
    });
  }
  applyB.addEventListener('click',function(){ state.page=1; load(); });
  retryB.addEventListener('click',retryBatch);
  prevP.addEventListener('click',function(){ if(state.page>1){ state.page--; load(); } });
  nextP.addEventListener('click',function(){ if(state.page<state.totalPages){ state.page++; load(); } });
  load();
  return p;
}

/* ============ DATOS DE PRUEBA (SOLO owner) ============ */
function tdMoney(c){ return (c==null)?'—':('$'+(Number(c)/100).toFixed(2)); }
function panelTestData(role){
  const p=el('<div class="bk-screen"></div>');
  const state={ page:1, limit:25, rows:[], totalPages:1 };

  const warn=el('<div class="fin-partial td-warn"></div>');
  warn.innerHTML=ES
    ? '⚠️ Solo el owner puede marcar o retirar datos de prueba. <b>Archivar</b> es un borrado lógico con auditoría: no borra pagos, correos ni QR y <b>no realiza reembolsos en Stripe</b>.'
    : '⚠️ Only the owner can mark or remove test data. <b>Archiving</b> is a logged soft-delete: it does not delete payments, emails or QR and <b>does not refund in Stripe</b>.';
  p.appendChild(warn);

  const fcard=el('<div class="bk-filters"></div>');
  const searchWrap=el('<div class="ed-field"><label>'+(ES?'Buscar':'Search')+'</label></div>');
  const searchInput=document.createElement('input'); searchInput.maxLength=100; searchInput.placeholder=ES?'Código, cliente, email o tour':'Code, customer, email or tour'; searchWrap.appendChild(searchInput);
  const fromF=bkDateField(ES?'Desde':'From'), toF=bkDateField(ES?'Hasta':'To');
  const typeF=bkSelectField(ES?'Tipo':'Type',[['',ES?'Todos':'All'],['booking',ES?'Reserva':'Booking'],['quote',ES?'Cotización':'Quote']]);
  const payF=bkSelectField(ES?'Estado de pago':'Payment status',[['',ES?'Todos':'All'],['not_required','not_required'],['pending','pending'],['processing','processing'],['paid','paid'],['deposit_paid',ES?'Depósito pagado':'Deposit paid'],['failed','failed'],['refunded','refunded']]);
  const chanF=bkSelectField(ES?'Canal':'Channel',[['',ES?'Todos':'All'],['web','web'],['agency',ES?'agencia':'agency']]);
  const testF=bkSelectField(ES?'Marca TEST':'TEST flag',[['',ES?'Todas':'All'],['true',ES?'Solo prueba':'Test only'],['false',ES?'Solo reales':'Real only']]);
  const viewF=bkSelectField(ES?'Vista':'View',[['active',ES?'Activas':'Active'],['all',ES?'Todas':'All'],['only',ES?'Archivadas':'Archived']]);
  const row1=el('<div class="bk-frow"></div>'); row1.appendChild(searchWrap); row1.appendChild(fromF.wrap); row1.appendChild(toF.wrap);
  const row2=el('<div class="bk-frow"></div>'); row2.appendChild(typeF.wrap); row2.appendChild(payF.wrap); row2.appendChild(chanF.wrap);
  const row3=el('<div class="bk-frow"></div>'); row3.appendChild(testF.wrap); row3.appendChild(viewF.wrap);
  fcard.appendChild(row1); fcard.appendChild(row2); fcard.appendChild(row3);
  const btns=el('<div class="bk-fbtns"></div>');
  const applyB=el('<button class="btn btn-gold btn-sm" type="button">'+(ES?'Aplicar':'Apply')+'</button>');
  const markB=el('<button class="btn btn-ink btn-sm" type="button">'+(ES?'Marcar como TEST':'Mark as test')+'</button>');
  const archB=el('<button class="btn btn-ink btn-sm td-danger" type="button">'+(ES?'Archivar pruebas':'Archive test')+'</button>'); archB.style.marginLeft='auto';
  btns.appendChild(applyB); btns.appendChild(markB); btns.appendChild(archB); fcard.appendChild(btns);
  p.appendChild(fcard);

  const COLS=['<input type="checkbox" class="td-all">', ES?'Código':'Code', ES?'Cliente':'Customer', 'Email', 'Tour', ES?'Tipo':'Type', ES?'Fecha':'Date', ES?'Canal':'Channel', ES?'Pago':'Payment', 'Total', 'TEST', ES?'Archivada':'Archived'];
  const wrap=el('<div class="bk-table-wrap"></div>');
  const table=el('<table class="bk-table"><thead><tr>'+COLS.map(function(c){return '<th>'+c+'</th>';}).join('')+'</tr></thead><tbody></tbody></table>');
  const tbody=table.querySelector('tbody'); wrap.appendChild(table); p.appendChild(wrap);
  const selAll=table.querySelector('.td-all');
  const pager=el('<div class="bk-pager"></div>');
  const prevP=el('<button class="mini-btn" type="button">'+(ES?'‹ Anterior':'‹ Prev')+'</button>');
  const nextP=el('<button class="mini-btn" type="button">'+(ES?'Siguiente ›':'Next ›')+'</button>');
  const pageInfo=el('<span></span>'); pager.appendChild(prevP); pager.appendChild(pageInfo); pager.appendChild(nextP); p.appendChild(pager);

  function params(){ const q={page:state.page,limit:state.limit}; const s=searchInput.value.trim(); if(s)q.search=s;
    if(fromF.input.value)q.date_from=fromF.input.value; if(toF.input.value)q.date_to=toF.input.value;
    if(typeF.select.value)q.request_type=typeF.select.value; if(payF.select.value)q.payment_status=payF.select.value;
    if(chanF.select.value)q.sales_channel=chanF.select.value; if(testF.select.value)q.is_test=testF.select.value;
    const v=viewF.select.value; if(v==='all')q.include_archived='true'; else if(v==='only')q.include_archived='only';
    return q; }
  function load(){
    if(selAll) selAll.checked=false;
    tbody.innerHTML='<tr><td colspan="12" class="bk-empty">'+(ES?'Cargando…':'Loading…')+'</td></tr>';
    apiGet('/api/admin-test-data-list?'+bkQS(params())).then(function(r){
      if(r.status===401){ onUnauthorized(); return; }
      if(!r.ok){ tbody.innerHTML='<tr><td colspan="12" class="bk-empty">'+(r.status===403?(ES?'Solo el owner':'Owner only'):(ES?'Error al cargar':'Failed to load'))+'</td></tr>'; return; }
      state.rows=(r.data&&r.data.rows)||[]; const pg=(r.data&&r.data.pagination)||{}; state.totalPages=pg.totalPages||1;
      render(); pageInfo.textContent=(ES?'Página ':'Page ')+(pg.page||1)+' / '+state.totalPages+' · '+(pg.total||0);
      prevP.disabled=(state.page<=1); nextP.disabled=(state.page>=state.totalPages);
    });
  }
  function render(){
    if(!state.rows.length){ tbody.innerHTML='<tr><td colspan="12" class="bk-empty">'+(ES?'Sin registros':'No records')+'</td></tr>'; return; }
    tbody.innerHTML='';
    state.rows.forEach(function(b){
      const archived=!!b.deleted_at;
      const tr=el('<tr'+(archived?' class="td-arch"':'')+'></tr>');
      tr.innerHTML=
        '<td>'+(archived?'':'<input type="checkbox" class="td-ck" data-id="'+escapeHtml(b.id)+'" data-test="'+(b.is_test?'1':'0')+'">')+'</td>'
        +'<td class="mono">'+escapeHtml(b.booking_code||'')+'</td>'
        +'<td class="ell">'+escapeHtml(b.customer_name||'')+'</td>'
        +'<td class="ell">'+escapeHtml(b.customer_email||'—')+'</td>'
        +'<td class="ell">'+escapeHtml(b.tour_name||'')+'</td>'
        +'<td>'+escapeHtml(b.request_type||'')+'</td>'
        +'<td>'+escapeHtml(b.booking_date||'—')+'</td>'
        +'<td>'+escapeHtml(b.sales_channel||'—')+'</td>'
        +'<td>'+escapeHtml(bkPayLabel(b.payment_status)||'—')+'</td>'
        +'<td class="num">'+tdMoney(b.amount_cents)+'</td>'
        +'<td>'+(b.is_test?'<span class="notif-badge notif-test">TEST</span>':'—')+'</td>'
        +'<td>'+(archived?'<span class="notif-badge notif-archived">'+(ES?'archivada':'archived')+'</span>':'—')+'</td>';
      tbody.appendChild(tr);
    });
  }
  function checkedRows(){ return Array.prototype.slice.call(tbody.querySelectorAll('.td-ck:checked')); }
  function doMark(){
    const rows=checkedRows(); if(!rows.length){ adminToast(ES?'Selecciona registros':'Select records'); return; }
    const ids=rows.map(function(c){return c.getAttribute('data-id');});
    if(!confirm(ES?'Revisa cuidadosamente los registros seleccionados. Marcarlos como prueba permitirá retirarlos posteriormente.':'Review the selected records carefully. Marking them as test will allow them to be archived later.')) return;
    markB.disabled=true;
    apiPost('/api/admin-test-data-mark',{booking_ids:ids, confirmation:'MARK AS TEST'}).then(function(r){
      markB.disabled=false;
      if(r.status===401){ onUnauthorized(); return; }
      if(!r.ok){ adminToast(ES?'No se pudo marcar':'Could not mark'); return; }
      adminToast((ES?'Marcadas ':'Marked ')+((r.data&&r.data.marked)||0)); load();
    });
  }
  function doArchive(){
    const rows=checkedRows(); if(!rows.length){ adminToast(ES?'Selecciona registros':'Select records'); return; }
    if(rows.some(function(c){return c.getAttribute('data-test')!=='1';})){ adminToast(ES?'Solo se archivan registros marcados como TEST':'Only records marked as TEST can be archived'); return; }
    const ids=rows.map(function(c){return c.getAttribute('data-id');});
    const reason=prompt(ES?'Motivo del archivado (mínimo 5 caracteres):':'Reason for archiving (min 5 characters):');
    if(reason==null) return;
    if(reason.trim().length<5){ adminToast(ES?'Motivo demasiado corto':'Reason too short'); return; }
    const typed=prompt(ES?'Escribe exactamente:  ARCHIVE TEST DATA':'Type exactly:  ARCHIVE TEST DATA');
    if(typed!=='ARCHIVE TEST DATA'){ adminToast(ES?'Confirmación incorrecta':'Confirmation does not match'); return; }
    if(!confirm(ES?'Esta acción los retirará del calendario, agenda y finanzas. No realiza reembolsos en Stripe. ¿Continuar?':'This will remove them from the calendar, schedule and finance. It does not refund in Stripe. Continue?')) return;
    archB.disabled=true;
    apiPost('/api/admin-test-data-archive',{booking_ids:ids, reason:reason.trim(), confirmation:'ARCHIVE TEST DATA'}).then(function(r){
      archB.disabled=false;
      if(r.status===401){ onUnauthorized(); return; }
      if(!r.ok){ adminToast(ES?'No se pudo archivar':'Could not archive'); return; }
      adminToast((ES?'Archivadas ':'Archived ')+((r.data&&r.data.archived)||0)); load();
    });
  }
  if(selAll) selAll.addEventListener('change',function(){ tbody.querySelectorAll('.td-ck').forEach(function(c){ c.checked=selAll.checked; }); });
  applyB.addEventListener('click',function(){ state.page=1; load(); });
  markB.addEventListener('click',doMark);
  archB.addEventListener('click',doArchive);
  prevP.addEventListener('click',function(){ if(state.page>1){ state.page--; load(); } });
  nextP.addEventListener('click',function(){ if(state.page<state.totalPages){ state.page++; load(); } });
  load();
  return p;
}

/* ============ ETAPA 8 — NOTAS DE PAQUETES (owner + admin) ============ */
function panelPackageNotes(role){
  const p=el('<div class="bk-screen"></div>');
  p.appendChild(el('<p class="bk-sub-hint">'+(ES?'Notas que verá el cliente en el paquete, el checkout, la confirmación y el correo. Si marcas “requiere aceptación”, el cliente debe aceptarlas antes de pagar o cotizar. Cambiarlas no afecta reservas anteriores.':'Notes shown to the customer on the package, checkout, confirmation and email. If you mark “requires acknowledgement”, the customer must accept them before paying or requesting a quote. Editing them does not affect past bookings.')+'</p>'));

  const tourRow=el('<div class="ed-row"></div>');
  const tourIn=el('<div class="ed-field"><label>Tour ID</label><input placeholder="p4, p4m, kicker, t360, private, half, full, expedition…"></div>');
  const loadBtn=el('<button class="mini-btn" type="button">'+(ES?'Cargar notas':'Load notes')+'</button>');
  const lbw=el('<div class="ed-field"><label>&nbsp;</label></div>'); lbw.appendChild(loadBtn);
  tourRow.appendChild(tourIn); tourRow.appendChild(lbw); p.appendChild(tourRow);
  const list=el('<div style="margin:8px 0 14px"></div>'); p.appendChild(list);

  const form=el('<div class="fin-sec"><h4>'+(ES?'Nueva / editar nota':'New / edit note')+'</h4></div>');
  const cur={id:null};
  const tEn=el('<div class="ed-field"><label>Title (EN)</label><input></div>');
  const tEs=el('<div class="ed-field"><label>Título (ES)</label><input></div>');
  const cEn=el('<div class="ed-field"><label>Content (EN)</label><textarea style="min-height:64px"></textarea></div>');
  const cEs=el('<div class="ed-field"><label>Contenido (ES)</label><textarea style="min-height:64px"></textarea></div>');
  const ord=el('<div class="ed-field"><label>'+(ES?'Orden':'Order')+'</label><input type="number" value="0" style="max-width:120px"></div>');
  const ack=el('<label style="display:flex;gap:8px;align-items:center;color:var(--ink);font-weight:600;margin:6px 0"><input type="checkbox"> '+(ES?'Requiere aceptación':'Requires acknowledgement')+'</label>');
  const act=el('<label style="display:flex;gap:8px;align-items:center;color:var(--ink);font-weight:600;margin:6px 0"><input type="checkbox" checked> '+(ES?'Activa':'Active')+'</label>');
  const saveBtn=el('<button class="btn btn-gold btn-sm" type="button" style="margin-top:6px">'+(ES?'Guardar nota':'Save note')+'</button>');
  const newBtn=el('<button class="mini-btn" type="button" style="margin-left:8px">'+(ES?'Nueva':'New')+'</button>');
  const r1=el('<div class="ed-row"></div>'); r1.appendChild(tEn); r1.appendChild(tEs);
  form.appendChild(r1); form.appendChild(cEn); form.appendChild(cEs);
  const r2=el('<div class="ed-row"></div>'); r2.appendChild(ord); form.appendChild(r2);
  form.appendChild(ack); form.appendChild(act);
  const bw=el('<div></div>'); bw.appendChild(saveBtn); bw.appendChild(newBtn); form.appendChild(bw);
  p.appendChild(form);

  function tourId(){ return tourIn.querySelector('input').value.trim(); }
  function fillForm(n){
    cur.id=n?n.id:null;
    tEn.querySelector('input').value=n?(n.title_en||''):'';
    tEs.querySelector('input').value=n?(n.title_es||''):'';
    cEn.querySelector('textarea').value=n?(n.content_en||''):'';
    cEs.querySelector('textarea').value=n?(n.content_es||''):'';
    ord.querySelector('input').value=n?(n.display_order||0):0;
    ack.querySelector('input').checked=n?!!n.requires_acknowledgement:false;
    act.querySelector('input').checked=n?!!n.active:true;
  }
  function render(notes){
    list.innerHTML='';
    if(!notes.length){ list.appendChild(el('<p class="bk-sub-hint">'+(ES?'Sin notas para este tour.':'No notes for this tour.')+'</p>')); return; }
    notes.forEach(function(n){
      const c=el('<div class="fin-sec" style="margin-bottom:8px"></div>');
      c.appendChild(el('<div><b>'+escapeHtml(n.title_es||n.title_en||'—')+'</b> '+(n.active?'<span class="notif-badge notif-sent">'+(ES?'activa':'active')+'</span>':'<span class="notif-badge">'+(ES?'inactiva':'inactive')+'</span>')+(n.requires_acknowledgement?' <span class="notif-badge notif-sending">'+(ES?'aceptación':'ack')+'</span>':'')+'</div>'));
      c.appendChild(el('<div class="bk-sub-hint">'+escapeHtml(String(n.content_es||n.content_en||'').slice(0,160))+'</div>'));
      const eb=el('<button class="mini-btn" type="button">'+(ES?'Editar':'Edit')+'</button>');
      eb.addEventListener('click',function(){ fillForm(n); try{form.scrollIntoView({behavior:'smooth'});}catch(e){} });
      c.appendChild(eb); list.appendChild(c);
    });
  }
  function load(){
    const tid=tourId(); if(!tid){ list.innerHTML=''; return; }
    apiGet('/api/admin-tour-notes?tour_id='+encodeURIComponent(tid)).then(function(r){
      if(r.status===401){ onUnauthorized(); return; }
      if(r.ok&&r.data) render(r.data.notes||[]); else list.textContent=(ES?'No se pudo cargar.':'Could not load.');
    });
  }
  loadBtn.addEventListener('click',load);
  newBtn.addEventListener('click',function(){ fillForm(null); });
  saveBtn.addEventListener('click',function(){
    const tid=tourId(); if(!tid){ adminToast(ES?'Escribe el Tour ID.':'Enter the Tour ID.'); return; }
    const body={ id:cur.id||undefined, tour_id:tid,
      title_en:tEn.querySelector('input').value, title_es:tEs.querySelector('input').value,
      content_en:cEn.querySelector('textarea').value, content_es:cEs.querySelector('textarea').value,
      active:act.querySelector('input').checked, requires_acknowledgement:ack.querySelector('input').checked,
      display_order:parseInt(ord.querySelector('input').value||'0',10)||0 };
    saveBtn.disabled=true;
    apiPost('/api/admin-tour-notes-save',body).then(function(r){
      saveBtn.disabled=false;
      if(r.status===401){ onUnauthorized(); return; }
      if(r.ok&&r.data&&r.data.saved){ adminToast(ES?'Nota guardada':'Note saved'); fillForm(null); load(); }
      else adminToast(ES?'Revisa los campos de la nota.':'Check the note fields.');
    }).catch(function(){ saveBtn.disabled=false; });
  });
  return p;
}

/* ============ ETAPA 8 — HOTELES PREFERIDOS (owner + admin) ============ */
function panelHotelPreferences(role){
  const p=el('<div class="bk-screen"></div>');
  p.appendChild(el('<p class="bk-sub-hint">'+(ES?'Hoteles preferidos por destino. El conector de búsqueda intentará primero los de mayor prioridad; si no cumplen, buscará alternativas comparables.':'Preferred hotels by destination. The search connector tries the highest priority first; if they do not fit, it looks for comparable alternatives.')+'</p>'));
  const list=el('<div style="margin:8px 0 14px"></div>'); p.appendChild(list);

  const DESTS=[['quito','Quito'],['guayaquil','Guayaquil'],['san_cristobal','San Cristóbal'],['santa_cruz','Santa Cruz'],['isabela','Isabela']];
  const form=el('<div class="fin-sec"><h4>'+(ES?'Nuevo / editar hotel':'New / edit hotel')+'</h4></div>');
  const cur={id:null};
  const dSel=el('<div class="ed-field"><label>'+(ES?'Destino':'Destination')+'</label><select>'+DESTS.map(function(d){return '<option value="'+d[0]+'">'+d[1]+'</option>';}).join('')+'</select></div>');
  const nm=el('<div class="ed-field"><label>'+(ES?'Nombre del hotel':'Hotel name')+'</label><input></div>');
  const pr=el('<div class="ed-field"><label>'+(ES?'Prioridad':'Priority')+'</label><input type="number" value="1" style="max-width:120px"></div>');
  const nt=el('<div class="ed-field"><label>'+(ES?'Notas':'Notes')+'</label><input></div>');
  const ac=el('<label style="display:flex;gap:8px;align-items:center;color:var(--ink);font-weight:600;margin:6px 0"><input type="checkbox" checked> '+(ES?'Activo':'Active')+'</label>');
  const sb=el('<button class="btn btn-gold btn-sm" type="button" style="margin-top:6px">'+(ES?'Guardar':'Save')+'</button>');
  const nb=el('<button class="mini-btn" type="button" style="margin-left:8px">'+(ES?'Nuevo':'New')+'</button>');
  const r1=el('<div class="ed-row"></div>'); r1.appendChild(dSel); r1.appendChild(pr); form.appendChild(r1);
  form.appendChild(nm); form.appendChild(nt); form.appendChild(ac);
  const bw=el('<div></div>'); bw.appendChild(sb); bw.appendChild(nb); form.appendChild(bw); p.appendChild(form);

  function fill(h){ cur.id=h?h.id:null; dSel.querySelector('select').value=h?h.destination:'quito'; nm.querySelector('input').value=h?h.hotel_name:''; pr.querySelector('input').value=h?(h.priority||1):1; nt.querySelector('input').value=h?(h.preference_notes||''):''; ac.querySelector('input').checked=h?!!h.active:true; }
  function render(rows){
    list.innerHTML='';
    if(!rows.length){ list.appendChild(el('<p class="bk-sub-hint">'+(ES?'Sin hoteles configurados.':'No hotels configured.')+'</p>')); return; }
    rows.forEach(function(h){
      const label=(DESTS.find(function(d){return d[0]===h.destination;})||[])[1]||h.destination;
      const c=el('<div class="fin-sec" style="margin-bottom:8px"></div>');
      c.appendChild(el('<div><b>'+escapeHtml(label)+'</b> · '+escapeHtml(h.hotel_name)+' <span class="notif-badge">#'+escapeHtml(h.priority)+'</span> '+(h.active?'':'<span class="notif-badge">'+(ES?'inactivo':'inactive')+'</span>')+'</div>'));
      if(h.preference_notes) c.appendChild(el('<div class="bk-sub-hint">'+escapeHtml(h.preference_notes)+'</div>'));
      const eb=el('<button class="mini-btn" type="button">'+(ES?'Editar':'Edit')+'</button>'); eb.addEventListener('click',function(){ fill(h); try{form.scrollIntoView({behavior:'smooth'});}catch(e){} });
      c.appendChild(eb); list.appendChild(c);
    });
  }
  function load(){ apiGet('/api/admin-hotel-preferences').then(function(r){ if(r.status===401){ onUnauthorized(); return; } if(r.ok&&r.data) render(r.data.preferences||[]); }); }
  nb.addEventListener('click',function(){ fill(null); });
  sb.addEventListener('click',function(){
    const body={ id:cur.id||undefined, destination:dSel.querySelector('select').value, hotel_name:nm.querySelector('input').value,
      priority:parseInt(pr.querySelector('input').value||'1',10)||1, active:ac.querySelector('input').checked,
      preference_notes:nt.querySelector('input').value||null };
    sb.disabled=true;
    apiPost('/api/admin-hotel-preferences-save',body).then(function(r){ sb.disabled=false;
      if(r.status===401){ onUnauthorized(); return; }
      if(r.ok&&r.data&&r.data.saved){ adminToast(ES?'Hotel guardado':'Hotel saved'); fill(null); load(); }
      else adminToast(ES?'Revisa los campos.':'Check the fields.');
    }).catch(function(){ sb.disabled=false; });
  });
  load();
  return p;
}

/* ============ ETAPA 8 — PASAJEROS Y LOGÍSTICA ============ */
function panelPassengers(role){
  const isStaff=role==='staff';
  const p=el('<div class="bk-screen"></div>');
  const listWrap=el('<div></div>'); p.appendChild(listWrap);

  function backToList(){ p.innerHTML=''; p.appendChild(listWrap); loadList(); }

  function loadList(){
    listWrap.innerHTML='<p class="bk-sub-hint">'+(ES?'Cargando…':'Loading…')+'</p>';
    apiGet('/api/admin-passenger-intakes').then(function(r){
      if(r.status===401){ onUnauthorized(); return; }
      if(!r.ok||!r.data){ listWrap.innerHTML='<p class="bk-sub-hint">'+(ES?'No se pudo cargar.':'Could not load.')+'</p>'; return; }
      renderList(r.data.intakes||[]);
    });
  }
  function alertText(a){ const m={ missing_passengers:(ES?'faltan pasajeros':'missing passengers'), connection_tbd_unresolved:(ES?'ciudad por definir':'city to resolve'), missing_arrival:(ES?'falta llegada a San Cristóbal':'missing San Cristóbal arrival') }; return m[a]||a; }
  function renderList(rows){
    listWrap.innerHTML='';
    if(!rows.length){ listWrap.appendChild(el('<p class="bk-sub-hint">'+(ES?'Aún no hay formularios de pasajeros.':'No passenger forms yet.')+'</p>')); return; }
    rows.forEach(function(it){
      const c=el('<div class="fin-sec" style="margin-bottom:8px;cursor:pointer"></div>');
      const alerts=(it.alerts||[]).map(function(a){ return '<span class="notif-badge notif-failed">'+escapeHtml(alertText(a))+'</span>'; }).join(' ');
      c.appendChild(el('<div><b>'+escapeHtml(it.booking_code||'—')+'</b> · '+escapeHtml(it.customer_name||'')+' <span class="notif-badge">'+escapeHtml(it.status)+'</span></div>'));
      c.appendChild(el('<div class="bk-sub-hint">'+escapeHtml(it.tour_name||'')+' · '+escapeHtml(it.booking_date||'')+' · '+(ES?'Pax ':'Pax ')+it.pax_completed+'/'+it.pax_expected+' · '+escapeHtml(bkKindLabel(it.kind))+escapeHtml(bkArrivalSummary(it))+' '+alerts+'</div>'));
      c.addEventListener('click',function(){ openDetail(it.form_id); });
      listWrap.appendChild(c);
    });
  }

  function openDetail(formId){
    apiGet('/api/admin-passenger-intake-detail?form_id='+encodeURIComponent(formId)).then(function(r){
      if(r.status===401){ onUnauthorized(); return; }
      if(!r.ok||!r.data){ adminToast(ES?'No se pudo abrir.':'Could not open.'); return; }
      renderDetail(r.data);
    });
  }
  function renderDetail(d){
    p.innerHTML='';
    const back=el('<button class="mini-btn" type="button">‹ '+(ES?'Volver':'Back')+'</button>'); back.addEventListener('click',backToList); p.appendChild(back);
    const f=d.form||{}, b=d.booking||{};
    const head=el('<div class="fin-sec"></div>');
    head.appendChild(el('<div><b>'+escapeHtml(b.booking_code||'')+'</b> · '+escapeHtml(b.customer_name||'')+' <span class="notif-badge">'+escapeHtml(f.status||'')+'</span></div>'));
    head.appendChild(el('<div class="bk-sub-hint">'+escapeHtml(b.tour_name||'')+' · '+escapeHtml(b.booking_date||'')+' · Pax '+escapeHtml(b.guests||'')+' · '+escapeHtml(bkKindLabel(f.kind))+escapeHtml(bkArrivalSummary(f))+'</div>'));
    if(f.kind!=='tour') head.appendChild(el('<div class="bk-fullform">'+bkPkgLogistics(f)+'</div>'));
    p.appendChild(head);

    // pasajeros
    (d.passengers||[]).forEach(function(pax){
      const c=el('<div class="fin-sec" style="margin-bottom:8px"></div>');
      c.appendChild(el('<div><b>'+(ES?'Pasajero ':'Passenger ')+escapeHtml(pax.passenger_number)+'</b> · '+escapeHtml([pax.legal_first_name,pax.legal_last_name].filter(Boolean).join(' ')||'—')+'</div>'));
      const bits=[];
      if(pax.nationality) bits.push((ES?'Nac.: ':'Nat.: ')+escapeHtml(pax.nationality));
      if(pax.document_type) bits.push((ES?'Doc: ':'Doc: ')+escapeHtml(pax.document_type)+(pax.document_masked?(' '+escapeHtml(pax.document_masked)):''));
      if(pax.dietary_requirements) bits.push((ES?'Dieta: ':'Diet: ')+escapeHtml(pax.dietary_requirements));
      if(pax.special_assistance) bits.push((ES?'Asist.: ':'Assist.: ')+escapeHtml(pax.special_assistance));
      if(pax.accessibility_or_mobility_needs) bits.push((ES?'Movilidad: ':'Mobility: ')+escapeHtml(pax.accessibility_or_mobility_needs));
      c.appendChild(el('<div class="bk-sub-hint">'+bits.join(' · ')+'</div>'));
      if(!isStaff && pax.has_document && pax.passenger_id){
        const rv=el('<button class="mini-btn" type="button">'+(ES?'Ver documento':'Reveal document')+'</button>');
        rv.addEventListener('click',function(){ revealDoc(pax.passenger_id, rv); });
        c.appendChild(rv);
      }
      p.appendChild(c);
    });

    // lodging
    if((d.lodging||[]).length){
      const lh=el('<div class="fin-sec"><h4>'+(ES?'Alojamiento':'Lodging')+'</h4></div>');
      (d.lodging||[]).forEach(function(l){
        lh.appendChild(el('<div class="bk-sub-hint"><b>'+escapeHtml(l.destination)+'</b> · '+escapeHtml(l.status)+' · '+(l.lodging_required?(ES?'requiere':'required'):(ES?'no requiere':'not required'))+(l.nights?(' · '+l.nights+(ES?' noches':' nights')):'')+(l.rooms_required?(' · '+l.rooms_required+(ES?' hab':' rooms')):'')+' · '+escapeHtml(l.source)+'</div>'));
      });
      p.appendChild(lh);
    }

    if(!isStaff) renderActions(d, f, b);
  }

  function revealDoc(passengerId, btn){
    const reason=window.prompt(ES?'Motivo para ver el documento (obligatorio):':'Reason to reveal the document (required):');
    if(!reason||!reason.trim()) return;
    btn.disabled=true;
    apiPost('/api/admin-passenger-document-reveal',{passenger_id:passengerId, reason:reason.trim()}).then(function(r){
      btn.disabled=false;
      if(r.status===401){ onUnauthorized(); return; }
      if(r.ok&&r.data&&r.data.document_number){ adminToast((ES?'Documento: ':'Document: ')+r.data.document_number); }
      else if(r.ok&&r.data&&r.data.has_document===false){ adminToast(ES?'Sin documento guardado.':'No document saved.'); }
      else adminToast(ES?'No se pudo revelar.':'Could not reveal.');
    }).catch(function(){ btn.disabled=false; });
  }

  function renderActions(d, f, b){
    const box=el('<div class="fin-sec"><h4>'+(ES?'Acciones':'Actions')+'</h4></div>');
    const noteIn=el('<div class="ed-field"><label>'+(ES?'Nota de cambios (para el cliente)':'Changes note (to the customer)')+'</label><input></div>'); box.appendChild(noteIn);
    const row=el('<div style="display:flex;gap:8px;flex-wrap:wrap"></div>');
    const rc=el('<button class="mini-btn" type="button">'+(ES?'Solicitar cambios':'Request changes')+'</button>');
    const rv=el('<button class="mini-btn" type="button">'+(ES?'Marcar revisado':'Mark reviewed')+'</button>');
    const cp=el('<button class="mini-btn" type="button">'+(ES?'Marcar completo':'Mark complete')+'</button>');
    const rn=el('<button class="mini-btn" type="button">'+(ES?'Renovar enlace':'Renew link')+'</button>');
    row.appendChild(rc); row.appendChild(rv); row.appendChild(cp); row.appendChild(rn); box.appendChild(row);
    p.appendChild(box);
    function act(url, body, okMsg){ apiPost(url, body).then(function(r){ if(r.status===401){ onUnauthorized(); return; } if(r.ok&&r.data&&(r.data.saved||r.data.renewed)){ adminToast(okMsg); if(r.data.form_url) window.prompt(ES?'Nuevo enlace del formulario:':'New form link:', r.data.form_url); openDetail(f.form_id); } else adminToast(ES?'No se pudo aplicar.':'Could not apply.'); }); }
    rc.addEventListener('click',function(){ act('/api/admin-passenger-intake-request-changes',{form_id:f.form_id, note:noteIn.querySelector('input').value||''}, ES?'Cambios solicitados':'Changes requested'); });
    rv.addEventListener('click',function(){ act('/api/admin-passenger-intake-review',{form_id:f.form_id, action:'reviewed'}, ES?'Marcado revisado':'Marked reviewed'); });
    cp.addEventListener('click',function(){ act('/api/admin-passenger-intake-review',{form_id:f.form_id, action:'complete'}, ES?'Marcado completo':'Marked complete'); });
    rn.addEventListener('click',function(){ act('/api/admin-passenger-intake-renew',{form_id:f.form_id}, ES?'Enlace renovado':'Link renewed'); });
  }

  loadList();
  return p;
}

/* ============ PRECIOS DE PAQUETES EN VIVO (rediseño owner = un clic) ============
   Lista de tarjetas responsive (sin scroll horizontal). El owner escribe un
   precio y pulsa "Update live price" → se publica al instante (RPC atómico).
   Sin campo de razón (el backend pone 'owner_direct_update'), sin flujo
   draft/publicar en dos pasos. Errores reales y claros. admin/staff: lectura.
   Mantiene fuente de verdad (package_prices), versionado e historial. */
function panelPackagePricing(role){
  const canUpdate = role==='owner';   // cambiar el precio live: SOLO owner
  const wrap=el('<div class="pp-wrap" style="max-width:900px"></div>');
  wrap.appendChild(el('<p class="bk-sub-hint" style="margin:0 0 12px;font-size:13px">'+(ES
    ? 'Cambia el precio de cada paquete en vivo. Se aplica al instante tras actualizar y NO afecta reservas ya creadas.'
    : 'Change each package price live. It applies instantly after updating and does NOT affect existing bookings.')+'</p>'));

  const bar=el('<div style="display:flex;align-items:center;gap:10px;margin-bottom:14px;flex-wrap:wrap"></div>');
  const refreshBtn=el('<button class="mini-btn" type="button">'+(ES?'Actualizar':'Refresh')+'</button>');
  bar.appendChild(refreshBtn);
  if(!canUpdate) bar.appendChild(el('<span class="bk-sub-hint">'+(ES?'Solo lectura para tu rol.':'Read-only for your role.')+'</span>'));
  wrap.appendChild(bar);

  const notMig=el('<div class="bk-sub-hint" style="display:none;margin-bottom:12px;color:#b45309"></div>'); wrap.appendChild(notMig);
  const list=el('<div style="display:flex;flex-direction:column;gap:12px"></div>'); wrap.appendChild(list);

  function money(c){ return fin$(c); }
  function fmtDate(iso){ if(!iso) return '—'; try{ return new Date(iso).toISOString().slice(0,10); }catch(e){ return '—'; } }

  function loadHistory(pkgId, box){
    box.innerHTML='<div class="bk-sub-hint">'+(ES?'Cargando…':'Loading…')+'</div>';
    apiGet('/api/admin-package-price-history?package_id='+encodeURIComponent(pkgId)).then(function(r){
      if(r.status===401){ onUnauthorized(); return; }
      if(!r.ok||!r.data){ box.innerHTML=''; return; }
      const rows=(r.data.history||[]).map(function(h){
        const chg=(h.old_price_cents!=null?money(h.old_price_cents):'—')+' → '+(h.new_price_cents!=null?money(h.new_price_cents):'—');
        return '<tr><td>'+fmtDate(h.created_at)+'</td><td>'+escapeHtml(h.action)+'</td><td class="num">'+chg+'</td><td class="num">v'+(h.new_version!=null?h.new_version:'—')+'</td></tr>';
      }).join('');
      box.innerHTML='<div style="overflow-x:auto"><table class="bk-table" style="width:100%"><thead><tr><th>'+(ES?'Fecha':'Date')+'</th><th>'+(ES?'Acción':'Action')+'</th><th>'+(ES?'Cambio':'Change')+'</th><th>Ver.</th></tr></thead><tbody>'
        +(rows||'<tr><td colspan="4" class="bk-sub-hint">'+(ES?'Sin historial.':'No history.')+'</td></tr>')+'</tbody></table></div>';
    }).catch(function(){ box.innerHTML=''; });
  }

  function card(pk){
    const pub=pk.published, curCents=pub?pub.base_price_cents:null;
    const c=el('<div style="border:1px solid rgba(0,0,0,.12);border-radius:12px;padding:14px 16px;background:#fff;box-shadow:0 1px 2px rgba(0,0,0,.04)"></div>');
    const head=el('<div style="display:flex;justify-content:space-between;align-items:flex-start;gap:14px;flex-wrap:wrap"></div>');
    head.appendChild(el('<div><div style="font-weight:700;font-size:15px">'+escapeHtml(pk.name)+'</div><div class="bk-sub-hint" style="text-transform:uppercase;letter-spacing:.04em">'+escapeHtml(pk.package_id)+'</div></div>'));
    head.appendChild(el('<div style="text-align:right"><div style="font-weight:700;font-size:20px">'+(pub?money(curCents):(ES?'— sin precio':'— no price'))+'</div><div class="bk-sub-hint">'+(pub?('v'+pub.pricing_version+' · '+fmtDate(pub.published_at)):(ES?'sin publicar':'unpublished'))+'</div></div>'));
    c.appendChild(head);

    const editRow=el('<div style="display:flex;align-items:center;gap:12px;margin-top:14px;flex-wrap:wrap"></div>');
    const inWrap=el('<div style="display:inline-flex;align-items:center;gap:6px;border:1px solid rgba(0,0,0,.18);border-radius:9px;padding:2px 10px;background:#fafafa"><span style="color:#555;font-weight:600">$</span></div>');
    const input=el('<input type="number" min="1" step="1" inputmode="numeric" style="width:120px;border:none;outline:none;background:transparent;font-size:16px;padding:8px 0" value="'+(curCents!=null?Math.round(curCents/100):'')+'"'+(canUpdate?'':' disabled')+'>');
    inWrap.appendChild(input);
    const delta=el('<span class="bk-sub-hint" style="min-width:84px;font-weight:600"></span>');
    editRow.appendChild(inWrap); editRow.appendChild(delta);
    let btn=null;
    if(canUpdate){ btn=el('<button class="btn btn-gold btn-sm" type="button" style="margin-left:auto">'+(ES?'Actualizar precio en vivo':'Update live price')+'</button>'); editRow.appendChild(btn); }
    c.appendChild(editRow);
    const msg=el('<div class="bk-sub-hint" style="margin-top:8px;min-height:0"></div>'); c.appendChild(msg);

    function newCents(){ var v=parseFloat(input.value); return (isFinite(v)&&v>0)?Math.round(v*100):0; }
    function sync(){
      const nc=newCents();
      if(nc<=0){ delta.textContent=''; if(btn) btn.disabled=true; return; }
      if(curCents!=null){ const d=nc-curCents; delta.textContent = d===0?(ES?'sin cambios':'no change'):((d>0?'+':'−')+money(Math.abs(d))); }
      else delta.textContent='';
      if(btn) btn.disabled = (nc<=0)||(nc===curCents);
    }
    input.addEventListener('input',sync); sync();

    if(btn) btn.addEventListener('click',function(){
      const nc=newCents();
      if(nc<=0){ msg.textContent=ES?'Escribe un precio válido.':'Enter a valid price.'; return; }
      if(nc===curCents){ msg.textContent=ES?'No hay cambios.':'No changes.'; return; }
      btn.disabled=true; msg.textContent=ES?'Actualizando…':'Updating…';
      apiPost('/api/admin-package-price-update',{package_id:pk.package_id, base_price_cents:nc}).then(function(r){
        if(r.status===401){ onUnauthorized(); return; }
        if(!r.ok){
          const code=(r.data&&r.data.error)||''; const bmsg=(r.data&&r.data.message)||'';
          const text = code==='NO_CHANGE'?(ES?'Ese precio ya está en vivo.':'That price is already live.')
            : code==='INVALID_PRICE'?(ES?'Precio inválido (debe ser mayor que 0).':'Invalid price (must be greater than 0).')
            : code==='INVALID_PACKAGE'?(ES?'Paquete no reconocido.':'Unknown package.')
            : code==='NOT_MIGRATED'?(ES?'Falta aplicar la migración 0013 en Supabase para activar la actualización en vivo.':'Apply migration 0013 in Supabase to enable live updates.')
            : code==='FORBIDDEN'?(ES?'No tienes permiso para cambiar precios.':'You are not allowed to change prices.')
            : (bmsg||code||(ES?'No se pudo actualizar el precio.':'Could not update the price.'));
          btn.disabled=false; msg.textContent=text; adminToast(text); return;
        }
        adminToast(ES?'Precio actualizado en vivo':'Live price updated'); load();
      }).catch(function(){ btn.disabled=false; msg.textContent=ES?'Error de conexión.':'Connection error.'; adminToast(msg.textContent); });
    });

    const histBtn=el('<button class="mini-btn" type="button" style="margin-top:10px">'+(ES?'Ver historial':'View history')+'</button>');
    const histBox=el('<div style="display:none;margin-top:8px"></div>');
    histBtn.addEventListener('click',function(){ if(histBox.style.display==='none'){ loadHistory(pk.package_id,histBox); histBox.style.display=''; histBtn.textContent=ES?'Ocultar historial':'Hide history'; } else { histBox.style.display='none'; histBtn.textContent=ES?'Ver historial':'View history'; } });
    c.appendChild(histBtn); c.appendChild(histBox);
    return c;
  }

  function load(){
    list.innerHTML='<div class="bk-sub-hint">'+(ES?'Cargando…':'Loading…')+'</div>'; notMig.style.display='none';
    apiGet('/api/admin-package-prices-list').then(function(r){
      if(r.status===401){ onUnauthorized(); return; }
      if(r.status===403){ list.innerHTML='<div class="bk-sub-hint">'+(ES?'Sin acceso.':'No access.')+'</div>'; return; }
      if(!r.ok||!r.data){ list.innerHTML=''; return; }
      if(r.data.migrated===false){
        list.innerHTML=''; notMig.style.display='';
        notMig.textContent=ES?'La migración de precios aún no está aplicada en Supabase.':'The pricing migration is not applied in Supabase yet.';
        return;
      }
      list.innerHTML='';
      (r.data.packages||[]).forEach(function(pk){ list.appendChild(card(pk)); });
    }).catch(function(){ list.innerHTML=''; });
  }

  refreshBtn.addEventListener('click',load);
  load();
  return wrap;
}

/* ============ ETAPA 8C — MILU TURISMO ============ */
function panelMiluTourism(role){
  const p=el('<div class="bk-screen"></div>');
  p.appendChild(el('<p class="bk-sub-hint">'+(ES
    ?'Milu Turismo investiga vuelos y hoteles en páginas públicas autorizadas (Haiku), extrae precios y prepara opciones SOLO para owner/admin. Todo hallazgo nace SIN VERIFICAR y requiere revisión humana. La fuente del precio es la página externa. La compra/reserva es siempre interna; nada se envía al cliente.'
    :'Milu Tourism researches flights and hotels on authorized public pages (Haiku), extracts prices and prepares options for owner/admin ONLY. Every finding starts UNVERIFIED and requires human review. The price source is the external page. Buying/booking is always internal; nothing is sent to the client.')+'</p>'));

  const state=el('<div class="fin-sec"><h4>'+(ES?'Estado del módulo':'Module status')+'</h4></div>');
  p.appendChild(state);
  const box=el('<div style="margin:8px 0 14px"></div>'); p.appendChild(box);

  // Configuración (rango objetivo + límites de costo + proveedor + web research). Solo owner edita.
  const cfg=el('<div class="fin-sec"><h4>'+(ES?'Configuración':'Settings')+'</h4></div>');
  const rangeMin=el('<div class="ed-field"><label>'+(ES?'Rango objetivo mín (USD pp/noche)':'Target min (USD pp/night)')+'</label><input type="number" min="1" style="max-width:160px"></div>');
  const rangeMax=el('<div class="ed-field"><label>'+(ES?'Rango objetivo máx (USD pp/noche)':'Target max (USD pp/night)')+'</label><input type="number" min="1" style="max-width:160px"></div>');
  const provSel=el('<div class="ed-field"><label>'+(ES?'Proveedor hotelero':'Hotel provider')+'</label><select><option value="manual">manual</option><option value="duffel_stays">duffel_stays</option><option value="hotelbeds">hotelbeds</option><option value="expedia_rapid">expedia_rapid</option></select></div>');
  const rr=el('<div class="ed-row"></div>'); rr.appendChild(rangeMin); rr.appendChild(rangeMax); cfg.appendChild(rr); cfg.appendChild(provSel);
  cfg.appendChild(el('<div class="bk-sub-hint" style="margin-top:6px"><b>'+(ES?'Web research (8D)':'Web research (8D)')+'</b> — '+(ES?'compuerta doble: requiere ENV y DB en true (ambas false por defecto).':'double gate: needs ENV and DB true (both false by default).')+'</div>'));
  const wrEnabled=el('<div class="ed-field"><label>'+(ES?'Web research (DB)':'Web research (DB)')+'</label><select><option value="false">'+(ES?'desactivado':'disabled')+'</option><option value="true">'+(ES?'activado':'enabled')+'</option></select></div>');
  const wrSearch=el('<div class="ed-field"><label>'+(ES?'Máx búsquedas/propuesta':'Max searches/proposal')+'</label><input type="number" min="1" max="20" style="max-width:120px"></div>');
  const wrFetch=el('<div class="ed-field"><label>'+(ES?'Máx fetches/propuesta':'Max fetches/proposal')+'</label><input type="number" min="0" max="10" style="max-width:120px"></div>');
  const wrTokens=el('<div class="ed-field"><label>'+(ES?'Máx tokens/fetch':'Max tokens/fetch')+'</label><input type="number" min="1" style="max-width:120px"></div>');
  const wrCost=el('<div class="ed-field"><label>'+(ES?'Presupuesto/propuesta (USD)':'Budget/proposal (USD)')+'</label><input type="number" min="0.01" step="0.01" style="max-width:120px"></div>');
  const wrRow=el('<div class="ed-row"></div>'); [wrEnabled,wrSearch,wrFetch,wrTokens,wrCost].forEach(function(f){ wrRow.appendChild(f); }); cfg.appendChild(wrRow);
  const saveBtn=el('<button class="btn btn-gold btn-sm" type="button" style="margin-top:6px">'+(ES?'Guardar configuración':'Save settings')+'</button>');
  cfg.appendChild(saveBtn);   // cfg (config técnica) se anexa dentro de "Ajustes avanzados" más abajo

  // Investigación web (visor de hallazgos, owner/admin).
  const rsec=el('<div class="fin-sec"><h4>'+(ES?'Investigación web (owner/admin)':'Web research (owner/admin)')+'</h4></div>');
  const bkInput=el('<div class="ed-field"><label>booking_id</label><input type="text" placeholder="uuid" style="max-width:340px"></div>');
  const brow=el('<div class="ed-row"></div>'); brow.appendChild(bkInput); rsec.appendChild(brow);

  // PRIMARIO visible: tipo de pasajero + ciudad de conexión.
  const ptSel=el('<div class="ed-field"><label>'+(ES?'Tipo de pasajero (auto)':'Passenger type (auto)')+'</label><select><option value="">'+(ES?'(auto)':'(auto)')+'</option><option value="international">'+(ES?'internacional':'international')+'</option><option value="domestic">'+(ES?'ya en Ecuador':'already in Ecuador')+'</option></select></div>');
  const ccSel=el('<div class="ed-field"><label>'+(ES?'Cambiar ciudad de conexión (override)':'Change connection city (override)')+'</label><select><option value="">'+(ES?'(auto desde intake)':'(auto from intake)')+'</option><option value="quito">Quito (UIO)</option><option value="guayaquil">Guayaquil (GYE)</option></select></div>');
  const itWrap=el('<div class="ed-row" style="margin-top:8px"></div>'); itWrap.appendChild(ptSel); itWrap.appendChild(ccSel); rsec.appendChild(itWrap);
  // Fuente de verdad de la conexión (autocompletada desde el intake; el selector es override).
  const connInfo=el('<div style="margin:4px 0" class="bk-sub-hint"></div>'); rsec.appendChild(connInfo);

  // Resumen del itinerario (se calcula solo al elegir tipo/ciudad; no requiere botón).
  const itInfo=el('<div style="margin:8px 0" class="bk-sub-hint"></div>'); rsec.appendChild(itInfo);

  // Acción principal + "Search Again" (VISIBLE solo con un job en partial/failed/completed).
  const startBtn=el('<button class="btn btn-gold btn-sm" type="button" style="margin-top:6px">'+(ES?'Iniciar investigación de viaje':'Start travel research')+'</button>');
  const rerunBtn=el('<button class="btn btn-gold btn-sm" type="button" style="margin:6px 0 0 8px;display:none">'+(ES?'Buscar nuevamente':'Search Again')+'</button>');
  rsec.appendChild(startBtn); rsec.appendChild(rerunBtn);
  const startMsg=el('<div style="margin:8px 0" class="bk-sub-hint"></div>'); rsec.appendChild(startMsg);
  const jobLine=el('<div style="margin:8px 0" class="bk-sub-hint"></div>'); rsec.appendChild(jobLine);   // estado del job (status/rerun/búsquedas/fetches/costo)
  const rInfo=el('<div style="margin:8px 0" class="bk-sub-hint"></div>'); const rTable=el('<div style="margin:8px 0"></div>');
  rsec.appendChild(rInfo); rsec.appendChild(rTable);

  // ── Ajustes avanzados (colapsado): overrides finos + hallazgos + configuración técnica ──
  const adv=el('<details class="fin-sec" style="margin:12px 0"><summary style="cursor:pointer;font-weight:600">'+(ES?'Ajustes avanzados':'Advanced settings')+'</summary></details>');
  // La fecha se calcula sola desde la reserva; el campo manual solo vive aquí (override opcional).
  const pnSel=el('<div class="ed-field"><label>'+(ES?'Noche continental previa':'Mainland pre-night')+'</label><select><option value="">'+(ES?'(auto por tipo)':'(auto by type)')+'</option><option value="true">'+(ES?'incluir':'include')+'</option><option value="false">'+(ES?'quitar':'remove')+'</option></select></div>');
  const gsInput=el('<div class="ed-field"><label>'+(ES?'Inicio programa (manual, opcional)':'Program start (manual, optional)')+'</label><input type="date" style="max-width:170px"></div>');
  const advRow=el('<div class="ed-row" style="margin-top:8px"></div>'); advRow.appendChild(pnSel); advRow.appendChild(gsInput); adv.appendChild(advRow);
  const previewBtn=el('<button class="btn btn-sm" type="button" style="margin-top:6px">'+(ES?'Recalcular itinerario':'Recompute itinerary')+'</button>');
  const loadBtn=el('<button class="btn btn-sm" type="button" style="margin:6px 0 0 8px">'+(ES?'Cargar hallazgos':'Load findings')+'</button>');
  adv.appendChild(previewBtn); adv.appendChild(loadBtn);
  adv.appendChild(cfg);   // configuración técnica (rango objetivo, proveedor, web research)
  rsec.appendChild(adv);

  p.appendChild(rsec);

  var currentJobId=null, currentBooking=null, currentJobStatus=null;
  const TERMINAL_JOB=['partial','failed','completed'];   // estados en los que se puede "Buscar nuevamente"
  const bkI=bkInput.querySelector('input');
  // UUID válido = suficiente para iniciar (no exige una reserva "cargada").
  const UUID_RE=/^[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12}$/;
  function validUuid(){ return UUID_RE.test((bkI.value||'').trim()); }
  // Search Again visible SOLO con job en partial/failed/completed (owner/admin ya autenticado).
  function refreshRerunVisibility(){ const show=!!currentJobId && TERMINAL_JOB.indexOf(currentJobStatus)!==-1; rerunBtn.style.display=show?'':'none'; rerunBtn.disabled=!show; }
  // Start/Preview: con UUID válido. Load findings: con un job existente.
  function refreshButtons(){ const uok=validUuid(); startBtn.disabled=!uok; previewBtn.disabled=!uok; loadBtn.disabled=!currentJobId; refreshRerunVisibility(); }
  function setJob(id,status){ currentJobId=id||null; if(status!==undefined) currentJobStatus=status||null; refreshButtons(); }
  function renderJobLine(wr){
    if(!currentJobId){ jobLine.innerHTML=''; return; }
    wr=wr||{};
    jobLine.innerHTML='<b>Job</b> '+escapeHtml(String(currentJobId).slice(0,8))+' · <b>'+(ES?'estado':'status')+'</b> '+escapeHtml(currentJobStatus||'?')
      +' · '+(ES?'búsquedas':'searches')+' '+(wr.searches_used!=null?wr.searches_used:0)+'/'+(wr.searches_max!=null?wr.searches_max:6)
      +' · fetches '+(wr.fetches_used!=null?wr.fetches_used:0)+'/'+(wr.fetches_max!=null?wr.fetches_max:2)
      +' · '+(ES?'costo':'cost')+' $'+Number(wr.research_cost_usd||0).toFixed(4)
      +' · rerun '+(wr.rerun_count!=null?wr.rerun_count:0);
  }
  // Auto-descubre el job existente de la reserva (status + contadores) → muestra Search Again.
  function refreshJobState(){
    const bid=(bkI.value||'').trim();
    if(!UUID_RE.test(bid)) return;
    apiGet('/api/admin-milu-search-status?booking_id='+encodeURIComponent(bid)).then(function(r){
      if(r.status===401){ onUnauthorized(); return; }
      if(r.ok&&r.data&&r.data.job){ currentJobId=r.data.job.id; currentJobStatus=r.data.job.status||null; renderJobLine(r.data.web_research||{}); }
      else { currentJobId=null; currentJobStatus=null; jobLine.innerHTML=''; }
      refreshButtons();
    }).catch(function(){});
  }
  var autoLoadTimer=null;
  bkI.addEventListener('input',function(){
    currentBooking=(bkI.value||'').trim()||null; currentJobId=null; currentJobStatus=null;
    startMsg.textContent=''; jobLine.innerHTML=''; rTable.innerHTML=''; rInfo.innerHTML=''; connInfo.innerHTML='';
    // Reinicia los selectores para autocompletar frescos desde el intake de la nueva reserva (Corrección 1).
    ptSel.querySelector('select').value=''; ccSel.querySelector('select').value=''; refreshButtons();
    // A1: al ingresar/pegar un booking válido, autocarga itinerario (autocompleta conexión) + hallazgos.
    if(autoLoadTimer) clearTimeout(autoLoadTimer);
    if(validUuid()) autoLoadTimer=setTimeout(function(){ if(validUuid()){ runPreview(true); loadResearch(); } },500);
  });

  // Overrides del itinerario desde los controles (solo valores elegidos).
  function itOverrides(){
    const o={};
    const pt=ptSel.querySelector('select').value; if(pt) o.passenger_type=pt;
    const cc=ccSel.querySelector('select').value; if(cc) o.connection_city=cc;
    const pn=pnSel.querySelector('select').value; if(pn==='true') o.include_mainland_pre_night=true; else if(pn==='false') o.include_mainland_pre_night=false;
    const gs=(gsInput.querySelector('input').value||'').trim(); if(/^\d{4}-\d{2}-\d{2}$/.test(gs)) o.galapagos_start_date=gs;
    return o;
  }
  function yn(b){ return b?'✓':'—'; }
  function renderItinerary(pv){
    const it=(pv&&pv.itinerary)||{};
    const comp=it.included_components||{};
    const lines=[
      '<b>'+(ES?'Rango total del viaje':'Full trip range')+':</b> '+escapeHtml(it.full_itinerary_start_date||'—')+' → '+escapeHtml(it.full_itinerary_end_date||'—'),
      '<b>'+(ES?'Programa en Galápagos':'Galápagos program')+':</b> '+escapeHtml(it.galapagos_start_date||'—')+' → '+escapeHtml(it.galapagos_end_date||'—')+' ('+(it.galapagos_days||'—')+'d / '+(it.galapagos_nights==null?'—':it.galapagos_nights)+'n)',
      '<b>'+(ES?'Tipo':'Type')+':</b> '+escapeHtml(it.passenger_type||'—')+' · <b>'+(ES?'Conexión':'Connection')+':</b> '+escapeHtml(it.connection_city||'—')+' ('+escapeHtml(it.origin_airport||'—')+')',
      '<b>'+(ES?'Noche continental previa':'Mainland pre-night')+':</b> '+(it.requires_mainland_pre_night?(ES?'sí':'yes'):(ES?'no':'no'))+' ('+(it.mainland_pre_nights||0)+') · '+(ES?'llegada continental':'mainland arrival')+' '+escapeHtml(it.mainland_arrival_date||'—'),
      '<b>'+(ES?'Incluye':'Includes')+':</b> '+(ES?'hotel continental':'mainland hotel')+' '+yn(comp.mainland_hotel)+' · '+(ES?'vuelo continente↔Galápagos':'mainland↔Galápagos flight')+' '+yn(comp.mainland_to_galapagos_flight)+' · '+(ES?'hoteles Galápagos':'Galápagos hotels')+' '+yn(comp.galapagos_hotels)+' · '+(ES?'lancha interislas':'inter-island boat')+' '+yn(comp.inter_island_boat)+' · '+(ES?'upgrade vuelo interislas (opc.)':'inter-island flight upgrade (opt.)')+' '+yn(comp.optional_inter_island_flight_upgrade)
    ];
    var html=lines.join('<br>');
    if(pv&&pv.missing&&pv.missing.length){ html+='<br><span class="notif-badge notif-failed">'+(ES?'faltan':'missing')+': '+escapeHtml(pv.missing.join(', '))+'</span>'; }
    if(pv&&pv.form_ready===false){ html+=' <span class="notif-badge notif-failed">'+(ES?'formulario no listo':'form not ready')+'</span>'; }
    itInfo.innerHTML=html;
    // Corrección 1: autocompleta tipo/ciudad desde la fuente de verdad (intake) SIN pisar
    // un override que el owner ya haya elegido en el selector.
    const src=it.connection_source||null;
    const ptEl=ptSel.querySelector('select'), ccEl=ccSel.querySelector('select');
    if(it.passenger_type && !ptEl.value) ptEl.value=it.passenger_type;
    if(it.connection_city && !ccEl.value) ccEl.value=it.connection_city;
    const srcLabel={intake:(ES?'del intake confirmado':'from confirmed intake'),intake_airport:(ES?'inferida del aeropuerto de llegada':'inferred from arrival airport'),override:(ES?'override del owner':'owner override'),either:(ES?'sin preferencia (elige)':'no preference (choose)'),none:(ES?'sin dato (elige)':'no data (choose)')}[src]||'';
    if(it.connection_city){ connInfo.innerHTML=(ES?'Conexión':'Connection')+': <b>'+escapeHtml(it.connection_city)+'</b> ('+escapeHtml(it.origin_airport||'—')+')'+(srcLabel?(' · '+escapeHtml(srcLabel)):'')+' — '+(ES?'usa el selector para cambiarla (override)':'use the selector to change it (override)'); }
    else { connInfo.innerHTML='<span class="notif-badge notif-pending">'+(ES?'elige la ciudad de conexión':'choose the connection city')+'</span>'+(srcLabel?(' · '+escapeHtml(srcLabel)):''); }
  }
  // Preview del itinerario. `silent` = disparo automático (no muestra toast si falta el UUID).
  function runPreview(silent){
    const bid=(bkI.value||'').trim();
    if(!UUID_RE.test(bid)){ if(!silent) adminToast(ES?'Ingresa un booking_id (UUID) válido':'Enter a valid booking_id (UUID)'); return; }
    itInfo.textContent=(ES?'Calculando…':'Computing…');
    apiPost('/api/admin-milu-itinerary-preview',Object.assign({booking_id:bid},itOverrides())).then(function(r){
      if(r.status===401){ onUnauthorized(); return; }
      if(r.status===403){ itInfo.textContent=(ES?'No autorizado.':'Not authorized.'); return; }
      if(r.ok&&r.data){ renderItinerary(r.data); }
      else { const code=(r.data&&r.data.error)||''; itInfo.textContent=(code==='BOOKING_NOT_FOUND')?(ES?'Reserva no encontrada o de otro tenant.':'Booking not found or from another tenant.'):(ES?'No se pudo previsualizar.':'Could not preview.'); }
    }).catch(function(){ itInfo.textContent=(ES?'Error de red.':'Network error.'); });
  }
  previewBtn.addEventListener('click',function(){ runPreview(false); });
  // Auto-preview: el resumen aparece solo al elegir tipo/ciudad/overrides o al cambiar la reserva.
  [ptSel,ccSel,pnSel,gsInput].forEach(function(f){ f.querySelector('select,input').addEventListener('change',function(){ if(validUuid()) runPreview(true); }); });
  bkI.addEventListener('change',function(){ if(validUuid()){ runPreview(true); refreshJobState(); } });

  function providerLabel(s){ return s==='live'?(ES?'conectado (live)':'connected (live)'):(s==='sandbox'?'sandbox':(ES?'no conectado':'not connected')); }
  function money(cents,c){ return (cents==null)?'—':('$'+(Number(cents)/100).toFixed(2)+' '+escapeHtml(c||'USD')); }
  function reviewBadge(st){
    if(st==='verified') return '<span class="notif-badge notif-sent">'+(ES?'verificado':'verified')+'</span>';
    if(st==='rejected') return '<span class="notif-badge notif-failed">'+(ES?'rechazado':'rejected')+'</span>';
    return '<span class="notif-badge">'+(ES?'sin verificar':'unverified')+'</span>';
  }

  function render(d){
    box.innerHTML='';
    const m=(d&&d.model)||{}; const pr=(d&&d.providers)||{}; const wr=(d&&d.web_research)||{};
    box.appendChild(el('<div><b>'+(ES?'Modelo de IA':'AI model')+':</b> '+escapeHtml((m.label||'Haiku'))+' '+(m.configured?'':'<span class="notif-badge notif-failed">'+(ES?'no configurado':'not configured')+'</span>')+'</div>'));
    box.appendChild(el('<div class="bk-sub-hint">'+(ES?'Proveedor de vuelos':'Flights provider')+': '+escapeHtml(providerLabel(pr.flights||'not_connected'))+' · '+(ES?'Proveedor hotelero':'Hotel provider')+': '+escapeHtml(providerLabel(pr.hotels||'not_connected'))+'</div>'));
    box.appendChild(el('<div class="bk-sub-hint">'+(ES?'Web research':'Web research')+': ENV '+(wr.env_enabled?'on':'off')+' · DB '+(wr.db_enabled?'on':'off')+' · '+(ES?'efectivo':'effective')+': <b>'+(wr.effective?(ES?'activo':'active'):(ES?'inactivo':'inactive'))+'</b></div>'));
    if(!wr.effective){
      box.appendChild(el('<p class="bk-sub-hint" style="margin-top:8px"><b>'+(ES?'Investigación web todavía no activa.':'Web research is not active yet.')+'</b> '+(ES?'Requiere las dos mitades de la compuerta (ENV + DB).':'Requires both gate halves (ENV + DB).')+'</p>'));
    }
    const s=(d&&d.settings)||{};
    rangeMin.querySelector('input').value=Math.round((s.hotel_target_min_cents||5000)/100);
    rangeMax.querySelector('input').value=Math.round((s.hotel_target_max_cents||20000)/100);
    provSel.querySelector('select').value=s.primary_hotel_provider||'manual';
    wrEnabled.querySelector('select').value=(wr.db_enabled?'true':'false');
    wrSearch.querySelector('input').value=(wr.max_searches!=null?wr.max_searches:6);
    wrFetch.querySelector('input').value=(wr.max_fetches!=null?wr.max_fetches:2);
    wrTokens.querySelector('input').value=(wr.max_content_tokens_per_fetch!=null?wr.max_content_tokens_per_fetch:4000);
    wrCost.querySelector('input').value=(wr.max_cost_per_job_usd!=null?wr.max_cost_per_job_usd:0.30);
    const canEdit=!!(d&&d.canEditLimits);
    [rangeMin,rangeMax,provSel,wrEnabled,wrSearch,wrFetch,wrTokens,wrCost].forEach(function(f){ f.querySelector('input,select').disabled=!canEdit; });
    saveBtn.style.display=canEdit?'':'none';
  }
  function load(){ apiGet('/api/admin-milu-settings').then(function(r){ if(r.status===401){ onUnauthorized(); return; } if(r.ok&&r.data) render(r.data); else box.innerHTML='<p class="bk-sub-hint">'+(ES?'No se pudo cargar.':'Could not load.')+'</p>'; }); }

  saveBtn.addEventListener('click',function(){
    var mf=parseInt(wrFetch.querySelector('input').value,10); if(isNaN(mf)) mf=2;
    var ms=parseInt(wrSearch.querySelector('input').value,10); if(isNaN(ms)) ms=6;
    var mt=parseInt(wrTokens.querySelector('input').value,10); if(isNaN(mt)) mt=4000;
    var mc=parseFloat(wrCost.querySelector('input').value); if(isNaN(mc)||mc<=0) mc=0.30;
    const body={ hotel_target_min_cents:(parseInt(rangeMin.querySelector('input').value||'50',10)||50)*100,
      hotel_target_max_cents:(parseInt(rangeMax.querySelector('input').value||'200',10)||200)*100,
      primary_hotel_provider:provSel.querySelector('select').value,
      web_research_enabled:(wrEnabled.querySelector('select').value==='true'),
      web_research_max_searches:ms, web_research_max_fetches:mf,
      web_research_max_content_tokens_per_fetch:mt, web_research_max_cost_per_job_usd:mc };
    saveBtn.disabled=true;
    apiPost('/api/admin-milu-settings-save',body).then(function(r){ saveBtn.disabled=false;
      if(r.status===401){ onUnauthorized(); return; }
      if(r.ok&&r.data&&r.data.saved){ adminToast(ES?'Configuración guardada':'Settings saved'); load(); }
      else adminToast(ES?'Revisa los campos.':'Check the fields.');
    }).catch(function(){ saveBtn.disabled=false; });
  });

  // ---- visor de hallazgos ----
  function fmtDateTime(iso){ if(!iso) return '—'; try{ return new Date(iso).toISOString().slice(0,16).replace('T',' ')+' UTC'; }catch(e){ return String(iso); } }
  function rss(o){ return (o&&o.raw_snapshot_sanitized)||{}; }
  function verifiedForRequest(o){ return rss(o).price_verified_for_request===true; }
  // Etiqueta legible de la clasificación (Corrección 4).
  function clsLabel(c){
    switch(c){
      case 'verified': return ES?'verificado para la solicitud':'verified for request';
      case 'route_mismatch': return ES?'ruta distinta':'route mismatch';
      case 'date_mismatch': return ES?'fecha distinta':'date mismatch';
      case 'date_not_observable': return ES?'fecha no comprobable':'date not observable';
      case 'generic_fare': return ES?'tarifa genérica':'generic fare';
      case 'dynamic_page_unverified': return ES?'página dinámica no verificada':'dynamic page unverified';
      case 'no_price': return ES?'sin precio':'no price';
      default: return c||'—';
    }
  }
  // Línea "Requested / Found" con ruta y fecha (Corrección 5).
  function reqFoundLines(kind,o){
    const s=rss(o); const out=[];
    if(kind==='flight'){
      out.push((ES?'Solicitado':'Requested')+': <b>'+escapeHtml(s.requested_origin||o.origin||'—')+' → '+escapeHtml(s.requested_destination||o.destination||'—')+'</b>, '+escapeHtml(s.requested_departure_date||'—'));
      out.push((ES?'Encontrado':'Found')+': '+escapeHtml(s.observed_origin||'—')+' → '+escapeHtml(s.observed_destination||'—')+', '+escapeHtml(s.observed_departure_date||(ES?'(sin fecha observable)':'(no observable date)')));
    } else {
      out.push((ES?'Solicitado':'Requested')+': <b>'+escapeHtml(s.requested_destination||o.destination||'—')+'</b>, '+escapeHtml(s.requested_check_in_date||o.check_in_date||'—'));
      out.push((ES?'Encontrado':'Found')+': '+escapeHtml(s.observed_destination||'—')+', '+escapeHtml(s.observed_check_in_date||(ES?'(sin fecha observable)':'(no observable date)')));
    }
    return out;
  }
  function optRow(kind, o){
    const row=el('<div style="border:1px solid rgba(0,0,0,.12);border-radius:8px;padding:8px;margin:6px 0"></div>');
    const s=rss(o); const verified=verifiedForRequest(o);
    const typeTag='<span class="notif-badge notif-skipped">'+(kind==='flight'?(ES?'vuelo':'flight'):(ES?'hotel':'hotel'))+'</span> ';
    const title=(kind==='flight')?((escapeHtml(o.airline||''))+' '+escapeHtml(o.origin||'')+'→'+escapeHtml(o.destination||'')):(escapeHtml(o.hotel_name||'')+' · '+escapeHtml(o.destination||''));
    const clsBadge=' <span class="notif-badge '+(verified?'notif-sent':'notif-pending')+'">'+escapeHtml(clsLabel(s.classification||(verified?'verified':'')))+'</span>';
    row.appendChild(el('<div>'+typeTag+'<b>'+(title||(kind==='flight'?'Vuelo':'Hotel'))+'</b> '+reviewBadge(o.research_review_status)+clsBadge+'</div>'));
    // Requested / Found (ruta + fecha) — evidencia de por qué (no) valida.
    reqFoundLines(kind,o).forEach(function(t){ row.appendChild(el('<div class="bk-sub-hint">'+t+'</div>')); });
    // Precio: solo tarifa válida si price_verified_for_request; si no, "Price not verified…".
    if(verified){
      row.appendChild(el('<div class="bk-sub-hint">'+(ES?'Precio':'Price')+': <b>'+escapeHtml(money(o.total_price_cents,o.currency))+'</b> · '+(ES?'Consulta':'Retrieved')+': '+escapeHtml(fmtDateTime(o.checked_at))+'</div>'));
    } else {
      const obs=(s.observed_price_cents!=null)?(' · '+(ES?'precio visto (referencia)':'observed (reference)')+': '+escapeHtml(money(s.observed_price_cents,o.currency))):'';
      row.appendChild(el('<div class="bk-sub-hint"><b>'+(ES?'Precio no verificado para la fecha solicitada':'Price not verified for requested date')+'</b>'+obs+' · '+(ES?'Consulta':'Retrieved')+': '+escapeHtml(fmtDateTime(o.checked_at))+'</div>'));
    }
    if(o.research_source_url){ row.appendChild(el('<div class="bk-sub-hint">'+(ES?'Fuente (referencia interna)':'Source (internal reference)')+': <a href="'+escapeHtml(o.research_source_url)+'" target="_blank" rel="noopener noreferrer">'+escapeHtml(o.research_source_url)+'</a></div>')); }
    // Aprobar / Rechazar. Un hallazgo NO verificado exige confirmación manual explícita (#9).
    const okLbl=verified?(ES?'Aprobar':'Approve'):(ES?'Aprobar (verificación manual)':'Approve (manual verification)');
    const ok=el('<button class="btn btn-sm" type="button">'+okLbl+'</button>');
    const no=el('<button class="btn btn-sm" type="button" style="margin-left:8px">'+(ES?'Rechazar':'Reject')+'</button>');
    if(o.research_review_status==='verified') ok.disabled=true;
    if(o.research_review_status==='rejected') no.disabled=true;
    function review(dec,btn,manual){
      btn.disabled=true;
      const payload={option_kind:kind,option_id:o.id,decision:dec}; if(manual) payload.confirm_manual=true;
      apiPost('/api/admin-milu-research-approve',payload).then(function(r){ btn.disabled=false;
        if(r.status===401){onUnauthorized();return;}
        if(r.ok&&r.data&&r.data.reviewed){ adminToast(ES?'Revisión guardada':'Review saved'); loadResearch(); return; }
        const code=(r.data&&r.data.error)||'';
        if(code==='MANUAL_VERIFICATION_REQUIRED') adminToast(ES?'Requiere verificación manual.':'Manual verification required.');
        else adminToast(ES?'No se pudo revisar.':'Could not review.');
      }).catch(function(){ btn.disabled=false; });
    }
    ok.addEventListener('click',function(){
      if(!verified){
        const msg=(ES?'Este hallazgo NO está verificado para la ruta/fecha solicitada. Aprobarlo requiere verificación/cotización manual. ¿Confirmar como verificado manualmente?'
                     :'This finding is NOT verified for the requested route/date. Approving requires manual verification/quote. Confirm as manually verified?');
        if(!window.confirm(msg)) return;
        review('verified',ok,true);
      } else review('verified',ok,false);
    });
    no.addEventListener('click',function(){ review('rejected',no,false); });
    const ab=el('<div style="margin-top:6px"></div>'); ab.appendChild(ok); ab.appendChild(no); row.appendChild(ab);
    return row;
  }
  // A6: fase web (vuelos/hoteles) + estado del job, visible aunque queden proveedores
  // legacy desconectados en partial (no degradan un job web-only ya completado).
  function webPhaseLine(status){
    const subs=(status&&status.subtasks)||[];
    function stOf(k){ const s=subs.filter(function(x){return x.kind===k;})[0]; return s?s.status:'—'; }
    function cls(st){ return (st==='completed')?'notif-sent':(st==='partial'?'notif-pending':(st==='failed'?'notif-failed':'notif-skipped')); }
    function b(lbl,st){ return escapeHtml(lbl)+' <span class="notif-badge '+cls(st)+'">'+escapeHtml(st)+'</span>'; }
    const fS=stOf('web_research_flights'), lS=stOf('web_research_lodging');
    const jobSt=(status&&status.job&&status.job.status)||'—';
    var html=(ES?'Investigación web':'Web research')+': '+b(ES?'vuelos':'flights',fS)+' · '+b(ES?'hoteles':'hotels',lS);
    if(fS==='completed'&&lS==='completed') html+=' · <span class="notif-badge notif-sent">'+(ES?'fase web completada':'web phase complete')+'</span>';
    html+=' · '+(ES?'job':'job')+' <span class="notif-badge '+cls(jobSt)+'">'+escapeHtml(jobSt)+'</span>';
    return el('<div style="margin:6px 0" class="bk-sub-hint">'+html+'</div>');
  }
  // Subsección Vuelos/Hoteles dentro de un grupo de verificación.
  function typeBlock(labelFlights,flights,labelHotels,hotels){
    const box=el('<div></div>');
    const fH=el('<div style="margin-top:6px"><b>'+escapeHtml(labelFlights)+'</b> ('+flights.length+')</div>'); box.appendChild(fH);
    if(!flights.length) box.appendChild(el('<p class="bk-sub-hint">'+(ES?'—':'—')+'</p>'));
    else flights.forEach(function(o){ box.appendChild(optRow('flight',o)); });
    const hH=el('<div style="margin-top:8px"><b>'+escapeHtml(labelHotels)+'</b> ('+hotels.length+')</div>'); box.appendChild(hH);
    if(!hotels.length) box.appendChild(el('<p class="bk-sub-hint">'+(ES?'—':'—')+'</p>'));
    else hotels.forEach(function(o){ box.appendChild(optRow('hotel',o)); });
    return box;
  }
  function renderFindings(status, opts){
    rTable.innerHTML=''; rInfo.innerHTML='';
    const wr=(status&&status.web_research)||{};
    rInfo.innerHTML=(ES?'Búsquedas':'Searches')+': '+(wr.searches_used||0)+'/'+(wr.searches_max||6)+' ('+(ES?'restan':'left')+' '+(wr.searches_remaining||0)+') · '+(ES?'Fetches':'Fetches')+': '+(wr.fetches_used||0)+'/'+(wr.fetches_max||2)+' · '+(ES?'Costo':'Cost')+': $'+Number(wr.research_cost_usd||0).toFixed(4)+' / $'+Number(wr.budget_max_usd||0.30).toFixed(2)+' · rerun '+(wr.rerun_count||0);
    rTable.appendChild(webPhaseLine(status));
    const flights=((opts&&opts.flights)||[]).filter(function(o){ return o.provider==='web_research'; });
    const hotels=((opts&&opts.hotels)||[]).filter(function(o){ return o.provider==='web_research'; });
    // Corrección 5: separar por verificación. Verificado = ruta + fecha + precio comprobables.
    const vFlights=flights.filter(verifiedForRequest), nFlights=flights.filter(function(o){return !verifiedForRequest(o);});
    const vHotels=hotels.filter(verifiedForRequest), nHotels=hotels.filter(function(o){return !verifiedForRequest(o);});
    const lblF=ES?'Vuelos':'Flights', lblH=ES?'Hoteles':'Hotels';
    // Grupo 1: Verified for requested itinerary.
    const g1=el('<div class="fin-sec" style="margin-top:8px"><h4>'+(ES?'Verificado para el itinerario solicitado':'Verified for requested itinerary')+' ('+(vFlights.length+vHotels.length)+')</h4></div>');
    if(!(vFlights.length+vHotels.length)) g1.appendChild(el('<p class="bk-sub-hint">'+(ES?'Aún no hay resultados verificados para la ruta y fecha solicitadas.':'No results yet verified for the requested route and date.')+'</p>'));
    else g1.appendChild(typeBlock(lblF,vFlights,lblH,vHotels));
    rTable.appendChild(g1);
    // Grupo 2: Needs manual verification.
    const g2=el('<div class="fin-sec" style="margin-top:8px"><h4>'+(ES?'Requiere verificación manual':'Needs manual verification')+' ('+(nFlights.length+nHotels.length)+')</h4></div>');
    if(!(nFlights.length+nHotels.length)) g2.appendChild(el('<p class="bk-sub-hint">'+(ES?'—':'—')+'</p>'));
    else g2.appendChild(typeBlock(lblF,nFlights,lblH,nHotels));
    rTable.appendChild(g2);
  }
  function loadResearch(){
    const bid=(bkInput.querySelector('input').value||'').trim();
    if(!bid){ adminToast(ES?'Ingresa un booking_id':'Enter a booking_id'); return; }
    currentBooking=bid;
    apiGet('/api/admin-milu-search-status?booking_id='+encodeURIComponent(bid)).then(function(sr){
      if(sr.status===401){ onUnauthorized(); return; }
      if(!(sr.ok&&sr.data)){ rInfo.textContent=(ES?'No se pudo cargar el estado.':'Could not load status.'); return; }
      const status=sr.data; setJob((status.job&&status.job.id)||null, (status.job&&status.job.status)||null);
      if(currentJobId) renderJobLine(status.web_research||{});
      if(!currentJobId){ rTable.innerHTML=''; rInfo.textContent=(ES?'Sin job para esta reserva. Usa «Iniciar investigación de viaje».':'No job for this booking. Use "Start travel research".'); return; }
      apiGet('/api/admin-milu-options-list?job_id='+encodeURIComponent(currentJobId)).then(function(orr){
        if(orr.status===401){ onUnauthorized(); return; }
        renderFindings(status,(orr.ok&&orr.data)||{});
      });
    });
  }
  // ---- iniciar investigación (crea el primer job) ----
  startBtn.addEventListener('click',function(){
    const bid=(bkI.value||'').trim();
    if(!UUID_RE.test(bid)){ adminToast(ES?'Ingresa un booking_id (UUID) válido':'Enter a valid booking_id (UUID)'); return; }
    currentBooking=bid;
    startBtn.disabled=true; startMsg.textContent=(ES?'Iniciando…':'Starting…');   // bloquea doble clic
    apiPost('/api/admin-milu-search-start',Object.assign({booking_id:bid,search_type:'complete_trip'},itOverrides())).then(function(r){
      refreshButtons();
      if(r.status===401){ onUnauthorized(); return; }
      if(r.status===403){ startMsg.textContent=(ES?'No autorizado (solo owner/admin).':'Not authorized (owner/admin only).'); adminToast(ES?'No autorizado':'Not authorized'); return; }
      if(r.ok&&r.data&&r.data.job){
        const jb=r.data.job; setJob(jb.id, jb.status||'queued');
        startMsg.innerHTML=(r.data.created?(ES?'Job creado':'Job created'):(ES?'Job existente':'Existing job'))+': <b>'+escapeHtml(jb.id)+'</b> · '+(ES?'estado':'status')+' <b>'+escapeHtml(jb.status||'queued')+'</b>';
        if(r.data.itinerary) renderItinerary({itinerary:r.data.itinerary});
        adminToast(r.data.created?(ES?'Búsqueda iniciada (encolada)':'Search started (queued)'):(ES?'Ya existía un job; cargado':'Job already existed; loaded'));
        loadResearch();
        return;
      }
      const code=(r.data&&r.data.error)||'';
      var msg=(ES?'No se pudo iniciar.':'Could not start.');
      if(r.status===404||code==='BOOKING_NOT_FOUND') msg=(ES?'Reserva no encontrada o de otro tenant.':'Booking not found or from another tenant.');
      else if(code==='FORM_NOT_READY') msg=(ES?'El formulario de pasajeros no está listo para esta reserva.':'Passenger form is not ready for this booking.');
      else if(code==='CONNECTION_TBD_UNRESOLVED') msg=(ES?'Resuelve primero la ciudad de conexión.':'Resolve the connection city first.');
      else if(code==='DESTINATION_DATES_MISSING') msg=(ES?'Faltan las fechas de destino.':'Destination dates are missing.');
      else if(code==='PASSENGER_TYPE_REQUIRED') msg=(ES?'Elige el tipo de pasajero.':'Choose the passenger type.');
      else if(code==='CONNECTION_CITY_REQUIRED') msg=(ES?'Elige la ciudad de conexión (pasajero internacional).':'Choose the connection city (international passenger).');
      else if(code==='ORIGIN_REQUIRED') msg=(ES?'Falta la ciudad/aeropuerto de origen.':'Origin city/airport is required.');
      else if(code==='GALAPAGOS_START_REQUIRED') msg=(ES?'Falta la fecha de inicio del programa.':'Program start date is required.');
      else if(code==='PACKAGE_DURATION_REQUIRED') msg=(ES?'Falta la duración del paquete.':'Package duration is required.');
      else if(r.status===400||code==='INVALID_BOOKING') msg=(ES?'booking_id inválido.':'Invalid booking_id.');
      startMsg.textContent=msg; adminToast(msg);
    }).catch(function(){ refreshButtons(); startMsg.textContent=(ES?'Error de red.':'Network error.'); });
  });

  loadBtn.addEventListener('click',loadResearch);
  // ---- Buscar nuevamente (rerun limpio: contadores a 0, +1 rerun, job → queued) ----
  rerunBtn.addEventListener('click',function(){
    if(!currentBooking||!currentJobId){ adminToast(ES?'No hay job para re-buscar':'No job to re-search'); return; }
    rerunBtn.disabled=true; startMsg.textContent=(ES?'Re-encolando…':'Re-queuing…');   // bloquea doble clic
    apiPost('/api/admin-milu-research-rerun',{booking_id:currentBooking,job_id:currentJobId}).then(function(r){
      if(r.status===401){ onUnauthorized(); return; }
      if(r.status===403){ startMsg.textContent=(ES?'No autorizado.':'Not authorized.'); adminToast(ES?'No autorizado':'Not authorized'); refreshRerunVisibility(); return; }
      if(r.ok&&r.data&&r.data.rerun){
        // Estado reseteado, mostrado de inmediato (#5). status queued → Search Again se oculta.
        currentJobStatus=r.data.status||'queued';
        renderJobLine({ searches_used:r.data.web_search_count||0, searches_max:6, fetches_used:r.data.web_fetch_count||0, fetches_max:2, research_cost_usd:r.data.research_cost_usd||0, rerun_count:r.data.rerun_count });
        startMsg.innerHTML='<span class="notif-badge notif-sent">'+(ES?'Re-encolado':'Re-queued')+'</span> '+(ES?'estado':'status')+' <b>queued</b> · rerun '+r.data.rerun_count+' · '+(ES?'contadores en 0':'counters reset to 0');
        adminToast((ES?'Re-encolado. Reruns: ':'Re-queued. Reruns: ')+r.data.rerun_count);
        refreshRerunVisibility();   // queued → oculta el botón
        loadResearch();
        return;
      }
      const code=(r.data&&r.data.error)||'';
      var msg=(ES?'No se pudo re-buscar.':'Could not re-search.');
      if(code==='WEB_RESEARCH_DISABLED') msg=(ES?'Compuerta doble inactiva (ENV + DB).':'Double gate is off (ENV + DB).');
      else if(code==='RERUN_LIMIT_REACHED') msg=(ES?'Límite de reruns alcanzado.':'Rerun limit reached.');
      else if(code==='JOB_NOT_FOUND') msg=(ES?'Job no encontrado.':'Job not found.');
      else if(code==='JOB_INACTIVE') msg=(ES?'El job no está activo.':'Job is not active.');
      startMsg.textContent=msg; adminToast(msg); refreshRerunVisibility();
    }).catch(function(){ startMsg.textContent=(ES?'Error de red.':'Network error.'); refreshRerunVisibility(); });
  });

  load();
  refreshButtons();   // Start requiere UUID; Search Again solo con job en partial/failed/completed
  return p;
}

/* ============ VISITAS (solo owner) ============
   Analítica del sitio público leída de /api/admin-page-views. Sin datos
   personales: país aproximado + id anónimo para personas únicas. */
function panelVisits(role){
  const p=el('<div class="bk-screen"></div>');
  p.appendChild(el('<p class="sub" style="margin-top:-2px">'+(ES
    ?'Visitas al sitio público. Sin datos personales: solo país aproximado y un identificador anónimo para agrupar las visitas de un mismo navegador.'
    :'Public site visits. No personal data: only approximate country and an anonymous id to group visits from the same browser.')+'</p>'));
  const tiles=el('<div class="fin-tiles"></div>'); p.appendChild(tiles);
  tiles.appendChild(el('<div class="fin-tile"><span>'+(ES?'Cargando…':'Loading…')+'</span><b>—</b></div>'));

  /* Fase C — Visitantes (personas únicas): 1 fila por cliente con "N×".
     Responde a la duda "¿son varios clientes o el mismo que vuelve?". */
  const peopleCard=el('<div class="dash-card" style="margin-top:16px"><h3>'+(ES?'Visitantes (personas únicas)':'Visitors (unique people)')
    +'</h3><p class="sub" style="margin:-2px 0 10px">'+(ES
      ?'Cada navegador cuenta una sola vez; "N×" es cuántas veces ha entrado. Toca una columna para ordenar.'
      :'Each browser counts once; "N×" is how many times they visited. Tap a column to sort.')
    +'</p><div id="visPeopleWrap"><div class="dash-empty">'+(ES?'Cargando…':'Loading…')+'</div></div></div>');
  p.appendChild(peopleCard);

  const card=el('<div class="dash-card" style="margin-top:16px"><h3>'+(ES?'Actividad detallada (cada visita)':'Detailed activity (each visit)')
    +'</h3><div id="visTableWrap"><div class="dash-empty">'+(ES?'Cargando…':'Loading…')+'</div></div></div>');
  p.appendChild(card);

  function num(n){ return Number(n||0).toLocaleString(ES?'es-EC':'en-US'); }
  function tile(label,val,strong){ return '<div class="fin-tile'+(strong?' strong':'')+'"><span>'+label+'</span><b>'+val+'</b></div>'; }
  function fmtWhen(iso){
    try{ return new Date(iso).toLocaleString(ES?'es-EC':'en-US',
      {timeZone:'Pacific/Galapagos', day:'2-digit', month:'short', hour:'2-digit', minute:'2-digit'}); }
    catch(e){ return String(iso||''); }
  }
  function devLabel(d){ return d==='mobile'?(ES?'Móvil':'Mobile'):d==='tablet'?'Tablet':d==='desktop'?(ES?'Escritorio':'Desktop'):'—'; }
  function flag(cc){
    if(typeof cc!=='string'||!/^[A-Z]{2}$/.test(cc)) return '';
    try{ return cc.replace(/./g,function(c){ return String.fromCodePoint(127397+c.charCodeAt(0)); })+' '; }catch(e){ return ''; }
  }
  function personLabel(v){ return v.anon?(ES?'Sin identificar':'Unidentified'):('#'+(v.code||'—')); }

  apiGet('/api/admin-page-views?limit=200').then(function(r){
    if(r.status===401){ onUnauthorized(); return; }
    const wrap=document.getElementById('visTableWrap');
    const pwrap=document.getElementById('visPeopleWrap');
    if(!r.ok||!r.data){ tiles.innerHTML=tile(ES?'Error al cargar':'Load error','—'); if(wrap) wrap.innerHTML=''; if(pwrap) pwrap.innerHTML=''; return; }
    const d=r.data, s=d.stats||{};
    if(d.ready===false){
      tiles.innerHTML=tile(ES?'Personas únicas':'Unique people','0',true)+tile(ES?'Visitas totales':'Total visits','0');
      const note='<div class="ro-note">'+(ES
        ?'El contador aún no está activado. Aplica la migración 0022 en Supabase y las visitas empezarán a registrarse.'
        :'The counter is not active yet. Apply migration 0022 in Supabase and visits will start recording.')+'</div>';
      if(pwrap) pwrap.innerHTML=note; if(wrap) wrap.innerHTML='';
      return;
    }
    // Personas únicas PRIMERO (el owner piensa en personas, no en golpes de página).
    tiles.innerHTML=
      tile(ES?'Personas únicas':'Unique people', num(s.unique_visitors), true)
      +tile(ES?'Únicas hoy':'Unique today', num(s.today_unique), true)
      +tile(ES?'Únicas (7 días)':'Unique (7 days)', num(s.week_unique), true)
      +tile(ES?'Visitas totales':'Total visits', num(s.total_visits))
      +tile(ES?'Hoy':'Today', num(s.today_visits))
      +tile(ES?'Últimos 7 días':'Last 7 days', num(s.week_visits));

    // Tabla de visitantes (1 fila por cliente con "N×"). Encabezados ORDENABLES:
    // tocar una columna ordena por ella; volver a tocar invierte (flecha ▲▼).
    const people=d.visitors||[];
    let sortKey='visits', sortDir='desc';   // por defecto: más visitas primero
    const COLS=[
      {k:'code',    label:(ES?'Visitante':'Visitor')},
      {k:'visits',  label:(ES?'Visitas':'Visits')},
      {k:'last',    label:(ES?'Última vez':'Last seen')},
      {k:'country', label:(ES?'País':'Country')},
      {k:'device',  label:(ES?'Dispositivo':'Device')},
      {k:'pages',   label:(ES?'Páginas':'Pages')}
    ];
    function cmpBy(a,b,k){
      if(k==='visits'||k==='pages') return (a[k]||0)-(b[k]||0);
      const av=String((k==='last'?a.last:a[k])||''), bv=String((k==='last'?b.last:b[k])||'');
      return av<bv?-1:av>bv?1:0;
    }
    // Paginado: 25 visitantes por hoja (owner lo pidió; en móvil la lista se
    // hacía una columna larguísima). El movimiento entre hojas es en la misma
    // pantalla (no recarga ni cambia de vista).
    const PEOPLE_PER_PAGE=25;
    let peoplePage=0;
    function renderPeople(){
      if(!pwrap) return;
      if(!people.length){ pwrap.innerHTML='<div class="dash-empty">'+(ES?'Aún no hay visitantes registrados.':'No visitors recorded yet.')+'</div>'; return; }
      const sorted=people.slice().sort(function(a,b){ const r=cmpBy(a,b,sortKey); return sortDir==='asc'?r:-r; });
      const total=sorted.length;
      const pages=Math.max(1,Math.ceil(total/PEOPLE_PER_PAGE));
      if(peoplePage>pages-1) peoplePage=pages-1;
      if(peoplePage<0) peoplePage=0;
      const start=peoplePage*PEOPLE_PER_PAGE;
      const pageRows=sorted.slice(start,start+PEOPLE_PER_PAGE);
      let ph='<div class="bk-table-wrap"><table class="bk-table vis-table"><thead><tr>';
      COLS.forEach(function(c){
        const arrow=c.k===sortKey?(sortDir==='asc'?' ▲':' ▼'):'';
        ph+='<th class="vis-sort" data-sk="'+c.k+'" title="'+(ES?'Ordenar':'Sort')+'" style="cursor:pointer;user-select:none;white-space:nowrap">'+escapeHtml(c.label)+arrow+'</th>';
      });
      ph+='</tr></thead><tbody>';
      pageRows.forEach(function(v){
        ph+='<tr><td class="mono">'+escapeHtml(personLabel(v))+'</td>'
          +'<td><b>'+num(v.visits)+'×</b></td>'
          +'<td>'+escapeHtml(fmtWhen(v.last))+'</td>'
          +'<td>'+flag(v.country)+escapeHtml(v.country||'—')+'</td>'
          +'<td>'+escapeHtml(devLabel(v.device))+'</td>'
          +'<td>'+num(v.pages)+'</td></tr>';
      });
      ph+='</tbody></table></div>';
      // Paginador — solo si hay más de una hoja. Botones grandes (táctiles) y
      // se quedan a la vista para poder pasar hoja tras hoja sin salir.
      if(pages>1){
        const from=start+1, to=Math.min(start+PEOPLE_PER_PAGE,total);
        ph+='<div class="vis-pager">'
          +'<button type="button" class="vis-pg-btn" data-pg="prev"'+(peoplePage===0?' disabled':'')+'>‹ '+(ES?'Anterior':'Prev')+'</button>'
          +'<span class="vis-pg-info">'+(ES?'Hoja ':'Page ')+(peoplePage+1)+(ES?' de ':' of ')+pages
            +' · '+from+'–'+to+' '+(ES?'de':'of')+' '+num(total)+'</span>'
          +'<button type="button" class="vis-pg-btn" data-pg="next"'+(peoplePage>=pages-1?' disabled':'')+'>'+(ES?'Siguiente':'Next')+' ›</button>'
          +'</div>';
      }
      pwrap.innerHTML=ph;
      pwrap.querySelectorAll('th.vis-sort').forEach(function(th){
        th.addEventListener('click',function(){
          const k=th.getAttribute('data-sk');
          if(k===sortKey){ sortDir=(sortDir==='asc'?'desc':'asc'); }
          else { sortKey=k; sortDir=(k==='code'||k==='country'||k==='device')?'asc':'desc'; }  // texto: A→Z; números/fecha: mayor→menor
          peoplePage=0;   // al reordenar, vuelve a la primera hoja
          renderPeople();
        });
      });
      pwrap.querySelectorAll('.vis-pg-btn').forEach(function(b){
        b.addEventListener('click',function(){
          if(b.disabled) return;
          peoplePage+=(b.getAttribute('data-pg')==='next'?1:-1);
          renderPeople();
        });
      });
    }
    renderPeople();

    // Registro detallado (cada visita) — se conserva como bitácora. También
    // paginado a 25 por hoja, navegable en la misma pantalla.
    const rows=d.recent||[];
    if(!wrap) return;
    if(!rows.length){ wrap.innerHTML='<div class="dash-empty">'+(ES?'Aún no hay visitas registradas.':'No visits recorded yet.')+'</div>'; return; }
    const RECENT_PER_PAGE=25;
    let recentPage=0;
    function renderRecent(){
      const total=rows.length;
      const pages=Math.max(1,Math.ceil(total/RECENT_PER_PAGE));
      if(recentPage>pages-1) recentPage=pages-1;
      if(recentPage<0) recentPage=0;
      const start=recentPage*RECENT_PER_PAGE;
      const pageRows=rows.slice(start,start+RECENT_PER_PAGE);
      let html='<div class="bk-table-wrap"><table class="bk-table vis-table"><thead><tr>'
        +'<th>'+(ES?'Hora de ingreso':'Entry time')+'</th><th>'+(ES?'Página':'Page')+'</th>'
        +'<th>'+(ES?'País':'Country')+'</th><th>'+(ES?'Dispositivo':'Device')+'</th></tr></thead><tbody>';
      pageRows.forEach(function(v){
        html+='<tr><td>'+escapeHtml(fmtWhen(v.created_at))+'</td>'
          +'<td class="mono" title="'+escapeHtml(v.path||'')+'">'+escapeHtml(v.path||'')+'</td>'
          +'<td>'+flag(v.country)+escapeHtml(v.country||'—')+'</td>'
          +'<td>'+escapeHtml(devLabel(v.device))+'</td></tr>';
      });
      html+='</tbody></table></div>';
      if(pages>1){
        const from=start+1, to=Math.min(start+RECENT_PER_PAGE,total);
        html+='<div class="vis-pager">'
          +'<button type="button" class="vis-pg-btn" data-pg="prev"'+(recentPage===0?' disabled':'')+'>‹ '+(ES?'Anterior':'Prev')+'</button>'
          +'<span class="vis-pg-info">'+(ES?'Hoja ':'Page ')+(recentPage+1)+(ES?' de ':' of ')+pages
            +' · '+from+'–'+to+' '+(ES?'de':'of')+' '+num(total)+'</span>'
          +'<button type="button" class="vis-pg-btn" data-pg="next"'+(recentPage>=pages-1?' disabled':'')+'>'+(ES?'Siguiente':'Next')+' ›</button>'
          +'</div>';
      }
      wrap.innerHTML=html;
      wrap.querySelectorAll('.vis-pg-btn').forEach(function(b){
        b.addEventListener('click',function(){
          if(b.disabled) return;
          recentPage+=(b.getAttribute('data-pg')==='next'?1:-1);
          renderRecent();
        });
      });
    }
    renderRecent();
  }).catch(function(){ tiles.innerHTML=tile(ES?'Error al cargar':'Load error','—'); });

  return p;
}

/* ============ MENSAJES (bandeja de contacto / pedido interno) ============
   Owner Y admin: ambos ven y responden. Lista los mensajes que la gente
   envía desde el sitio (formulario de contacto + aviso de visitante
   recurrente). Responder = mailto (abre el correo propio prellenado) o
   WhatsApp. El cambio de estado se guarda en el servidor y actualiza la
   insignia de no leídos del menú. */
const MSG_STATUSES=['new','read','replied','archived'];
function msgStatusLabel(s){
  if(s==='new') return ES?'Nuevo':'New';
  if(s==='read') return ES?'Leído':'Read';
  if(s==='replied') return ES?'Respondido':'Replied';
  if(s==='archived') return ES?'Archivado':'Archived';
  return s;
}
function msgStatusColor(s){
  if(s==='new') return '#cf9f54';       // dorado
  if(s==='read') return '#3c7d78';      // verdemar
  if(s==='replied') return '#2f8f4e';   // verde
  return '#8a8577';                     // archivado / desconocido: apagado
}
function msgSourceLabel(s){ return s==='visit_nudge'?(ES?'Visitante recurrente':'Returning visitor'):(ES?'Formulario':'Contact form'); }

/* Actualiza la insignia de no leídos del menú (owner y admin). No-op si no existe. */
function refreshMessagesBadge(){
  const badge=document.getElementById('msgBadge');
  if(!badge) return;
  apiGet('/api/admin-contact-messages?status=new&limit=1').then(function(r){
    if(!r.ok||!r.data) return;
    const n=(r.data.counts&&r.data.counts.new)||0;
    if(n>0){ badge.textContent=n>99?'99+':String(n); badge.hidden=false; }
    else { badge.textContent=''; badge.hidden=true; }
    const tb=document.getElementById('msgTabBadge');   // menú de abajo (celular)
    if(tb){ tb.textContent=n>99?'99+':(n?String(n):''); tb.hidden=!n; }
  }).catch(function(){});
}

/* Insignia de reseñas por revisar en el menú. No-op si no existe. */
function refreshReviewsBadge(){
  const badge=document.getElementById('rvBadge');
  if(!badge) return;
  apiGet('/api/admin-reviews?status=pending&limit=1').then(function(r){
    if(!r.ok||!r.data||!r.data.counts) return;
    const n=r.data.counts.pending||0;
    badge.textContent=n>99?'99+':(n?String(n):'');
    badge.hidden=!n;
  }).catch(function(){});
}

function panelMessages(role){
  const p=el('<div class="bk-screen"></div>');
  p.appendChild(el('<p class="sub" style="margin-top:-2px">'+(ES
    ?'Mensajes enviados desde el sitio (formulario de contacto y avisos de visitantes). Responde por correo o WhatsApp; el estado se guarda para ti y para el equipo.'
    :'Messages sent from the site (contact form and visitor nudges). Reply by email or WhatsApp; the status is saved for you and the team.')+'</p>'));

  const bar=el('<div style="display:flex;flex-wrap:wrap;gap:8px;margin:6px 0 14px"></div>');
  p.appendChild(bar);
  const listWrap=el('<div id="msgListWrap"><div class="dash-empty">'+(ES?'Cargando…':'Loading…')+'</div></div>');
  p.appendChild(listWrap);

  let current='';   // '' = todos
  const filters=[['',(ES?'Todos':'All')],['new',msgStatusLabel('new')],['read',msgStatusLabel('read')],['replied',msgStatusLabel('replied')],['archived',msgStatusLabel('archived')]];
  filters.forEach(function(f){
    const b=el('<button type="button" class="mini-btn'+(f[0]===current?' active':'')+'" data-st="'+f[0]+'">'+escapeHtml(f[1])+'</button>');
    b.addEventListener('click',function(){ current=f[0]; bar.querySelectorAll('button').forEach(function(x){ x.classList.toggle('active',x.dataset.st===current); }); load(); });
    bar.appendChild(b);
  });

  function fmtWhen(iso){ try{ return new Date(iso).toLocaleString(ES?'es-EC':'en-US',{timeZone:'Pacific/Galapagos',day:'2-digit',month:'short',hour:'2-digit',minute:'2-digit'}); }catch(e){ return String(iso||''); } }
  function pill(s){ return '<span style="display:inline-block;padding:2px 9px;border-radius:999px;font-size:11px;font-weight:700;color:#fff;background:'+msgStatusColor(s)+'">'+escapeHtml(msgStatusLabel(s))+'</span>'; }
  function waHref(phone){ return 'https://wa.me/'+String(phone||'').replace(/\D/g,''); }
  function replyMailto(m){
    const subj=ES?'Tu mensaje a Galápagos Hook Adventure':'Your message to Galápagos Hook Adventure';
    const body=(ES?'Hola ':'Hi ')+(m.name||'')+(ES?',\n\nGracias por escribirnos. ':',\n\nThanks for reaching out. ');
    return 'mailto:'+encodeURIComponent(m.email)+'?subject='+encodeURIComponent(subj)+'&body='+encodeURIComponent(body);
  }

  function card(m){
    const c=el('<div class="dash-card" style="margin:0 0 12px"></div>');
    const head=el('<div style="display:flex;justify-content:space-between;align-items:flex-start;gap:10px;flex-wrap:wrap"></div>');
    head.appendChild(el('<div><b style="font-size:15px">'+escapeHtml(m.name||'—')+'</b>'
      +' <span style="color:#8a8577;font-size:12px">· '+escapeHtml(msgSourceLabel(m.source))+'</span>'
      +'<div style="color:#8a8577;font-size:12px;margin-top:2px">'+escapeHtml(fmtWhen(m.created_at))+(m.country?(' · '+escapeHtml(m.country)):'')+'</div></div>'));
    head.appendChild(el('<div>'+pill(m.status)+'</div>'));
    c.appendChild(head);

    const contact=el('<div style="margin:8px 0 0;font-size:13.5px"></div>');
    const cbits=[];
    if(m.email) cbits.push('<a href="mailto:'+escapeHtml(m.email)+'">'+escapeHtml(m.email)+'</a>');
    if(m.phone) cbits.push('WhatsApp: <a href="'+waHref(m.phone)+'" target="_blank" rel="noopener">'+escapeHtml(m.phone)+'</a>');
    contact.innerHTML=cbits.join(' · ')||'—';
    c.appendChild(contact);

    if(m.interest) c.appendChild(el('<div style="margin-top:4px;font-size:13px;color:#3c534f"><b>'+(ES?'Interés':'Interest')+':</b> '+escapeHtml(m.interest)+'</div>'));
    if(m.message) c.appendChild(el('<div style="margin-top:8px;padding:10px 12px;background:#faf8f3;border:1px solid #e2ddd0;border-radius:8px;white-space:pre-wrap;font-size:13.5px;color:#11302f">'+escapeHtml(m.message)+'</div>'));
    if(m.handled_by) c.appendChild(el('<div style="margin-top:6px;font-size:11.5px;color:#8a8577">'+(ES?'Atendido por ':'Handled by ')+escapeHtml(m.handled_by)+'</div>'));

    const act=el('<div style="display:flex;flex-wrap:wrap;gap:8px;margin-top:12px;align-items:center"></div>');
    if(m.email) act.appendChild(el('<a class="btn btn-gold btn-sm" href="'+replyMailto(m)+'">'+(ES?'Responder por correo':'Reply by email')+'</a>'));
    if(m.phone) act.appendChild(el('<a class="mini-btn" href="'+waHref(m.phone)+'" target="_blank" rel="noopener">WhatsApp</a>'));

    const stWrap=el('<div style="display:flex;gap:6px;margin-left:auto;flex-wrap:wrap"></div>');
    MSG_STATUSES.forEach(function(s){
      if(s===m.status) return;
      const lbl = s==='new'?(ES?'Reabrir':'Reopen'):s==='archived'?(ES?'Archivar':'Archive'):msgStatusLabel(s);
      const b=el('<button type="button" class="mini-btn" data-st="'+s+'">'+escapeHtml(lbl)+'</button>');
      b.addEventListener('click',function(){
        b.disabled=true;
        apiPost('/api/admin-contact-message-update',{id:m.id,status:s}).then(function(r){
          if(r.status===401){ onUnauthorized(); return; }
          if(!r.ok){ adminToast(ES?'No se pudo actualizar.':'Could not update.'); b.disabled=false; return; }
          adminToast(ES?'Estado actualizado.':'Status updated.'); refreshMessagesBadge(); load();
        }).catch(function(){ adminToast(ES?'Error de conexión.':'Connection error.'); b.disabled=false; });
      });
      stWrap.appendChild(b);
    });
    /* Borrar para siempre: SOLO el owner (el admin solo archiva). Pide confirmación. */
    if(role==='owner'){
      const del=el('<button type="button" class="mini-btn" style="color:#b3261e;border-color:#e6b8b3">'+(ES?'Borrar':'Delete')+'</button>');
      del.addEventListener('click',function(){
        if(!confirm(ES?'¿Borrar este mensaje para siempre? No se puede deshacer.':'Delete this message forever? This cannot be undone.')) return;
        del.disabled=true;
        apiPost('/api/admin-contact-message-delete',{id:m.id}).then(function(r){
          if(r.status===401){ onUnauthorized(); return; }
          if(!r.ok){ adminToast(ES?'No se pudo borrar.':'Could not delete.'); del.disabled=false; return; }
          adminToast(ES?'Mensaje borrado.':'Message deleted.'); refreshMessagesBadge(); load();
        }).catch(function(){ adminToast(ES?'Error de conexión.':'Connection error.'); del.disabled=false; });
      });
      stWrap.appendChild(del);
    }
    act.appendChild(stWrap);
    c.appendChild(act);
    return c;
  }

  function load(){
    listWrap.innerHTML='<div class="dash-empty">'+(ES?'Cargando…':'Loading…')+'</div>';
    apiGet('/api/admin-contact-messages'+(current?('?status='+current):'')).then(function(r){
      if(r.status===401){ onUnauthorized(); return; }
      if(!r.ok||!r.data){ listWrap.innerHTML='<div class="ro-note">'+(ES?'Error al cargar los mensajes.':'Could not load messages.')+'</div>'; return; }
      const d=r.data;
      if(d.ready===false){ listWrap.innerHTML='<div class="ro-note">'+(ES
        ?'La bandeja aún no está activada. Aplica la migración 0023 en Supabase y los mensajes empezarán a llegar aquí.'
        :'The inbox is not active yet. Apply migration 0023 in Supabase and messages will start arriving here.')+'</div>'; return; }
      const rows=d.rows||[];
      if(!rows.length){ listWrap.innerHTML='<div class="dash-empty">'+(current
        ?(ES?'No hay mensajes con ese estado.':'No messages with that status.')
        :(ES?'Aún no hay mensajes.':'No messages yet.'))+'</div>'; return; }
      listWrap.innerHTML='';
      rows.forEach(function(m){ listWrap.appendChild(card(m)); });
    }).catch(function(){ listWrap.innerHTML='<div class="ro-note">'+(ES?'Error de conexión.':'Connection error.')+'</div>'; });
  }

  load();
  return p;
}

function panelsFor(role){
  if(role==='staff'){
    /* El staff ve su agenda, el calendario, los pasajeros y puede registrar
       ventas. Nunca ve finanzas, costos ni contenido del sitio. */
    return [
      {id:'schedule', label:(ES?'Agenda de reservas':'Booking schedule'), build:panelStaffSchedule},
      {id:'calendar', label:(ES?'Calendario':'Calendar'), build:function(){ return panelCalendar('staff'); }},
      {id:'sales', label:(ES?'Ventas':'Sales'), build:function(){ return panelSales('staff'); }},
      {id:'passengers', label:(ES?'Pasajeros':'Passengers'), build:function(){ return panelPassengers('staff'); }}
    ];
  }
  /* ---------------- FASE 9 — NAVEGACIÓN FINAL ----------------
     Siete entradas, sin encabezados de grupo: la lista es lo bastante corta
     para leerse de un vistazo.

         Dashboard · Reservas · Calendario · Ventas · Finanzas ·
         Contenido del sitio · Configuración

     QUÉ SE OCULTÓ del menú (y por qué), SIN borrar una sola línea de código,
     tabla, endpoint, migración ni prueba:
       · Milu Turismo y Web Research → congelados desde la Fase 8.
       · Hoteles preferidos → dejó de usarse en la operación diaria.
       · Precios de paquetes y Notas de paquetes → estaban duplicando lo que
         ya se edita en Contenido del sitio → Paquetes, que ahora los reúne.
       · Plantillas de costos → es configuración, no una pantalla operativa;
         vive en Configuración junto a las reglas de descuento.
       · Notificaciones y Datos de prueba → pasaron a Configuración.
     Para reactivar cualquiera de ellos basta con volver a añadir su entrada
     aquí: las funciones (panelHotelPreferences, panelMiluTourism, panelSite,
     panelPackages…) siguen intactas. */
  const panels=[
    {id:'dashboard', label:'Dashboard', build:function(){ return panelDashboard(role); }},
    {id:'bookings',  label:(ES?'Reservas':'Bookings'), build:function(){ return panelBookings(role); }},
    /* Bandeja de mensajes de contacto (pedido interno). Owner Y admin: ambos
       pueden responder. La insignia muestra los no leídos. */
    {id:'messages',  label:(ES?'Mensajes':'Messages'),
      navLabel:(ES?'Mensajes':'Messages')+'<span id="msgBadge" hidden style="margin-left:8px;padding:1px 7px;border-radius:999px;background:#cf9f54;color:#11302f;font-size:11px;font-weight:800;vertical-align:middle"></span>',
      build:function(){ return panelMessages(role); }},
    /* Reseñas por QR. Owner y admin la ven; solo el owner publica (assets/js/admin-reviews.js). */
    {id:'reviews',   label:(ES?'Reseñas':'Reviews'),
      navLabel:(ES?'Reseñas':'Reviews')+'<span id="rvBadge" hidden style="margin-left:8px;padding:1px 7px;border-radius:999px;background:#cf9f54;color:#11302f;font-size:11px;font-weight:800;vertical-align:middle"></span>',
      build:function(){ return window.ghaPanelReviews({ES:ES,apiGet:apiGet,apiPost:apiPost,adminToast:adminToast,onUnauthorized:onUnauthorized,canWrite:canWrite,refreshBadge:refreshReviewsBadge}); }},
    {id:'calendar',  label:(ES?'Calendario':'Calendar'), build:function(){ return panelCalendar(role); }},
    {id:'sales',     label:(ES?'Ventas':'Sales'), build:function(){ return panelSales(role); }},
    {id:'finance',   label:(ES?'Finanzas':'Finance'), build:function(){ return panelFinanceHub(role); }},
    {id:'content',   label:(ES?'Contenido del sitio':'Site content'), build:function(){ return panelContent(role); }},
    {id:'settings',  label:(ES?'Configuración':'Settings'), build:function(){ return panelSettings(role); }}
  ];
  /* Visitas: analítica del sitio público. SOLO owner (admin no la ve). */
  if(role==='owner'){
    panels.push({id:'visits', label:(ES?'Visitas':'Visits'), build:function(){ return window.GHAAdminSubscribers ? window.GHAAdminSubscribers.wrap(panelVisits(role),{ES:ES,apiGet:apiGet,apiPost:apiPost,adminToast:adminToast,onUnauthorized:onUnauthorized}) : panelVisits(role); }});
  }
  return panels;
}

/* ============ ADMIN SHELL ============ */
function showAdmin(user){
  user=user||{};
  entered=true; markSeen(true);
  ROLE = user.role||'';                 // Fase 9: matriz de permisos de la interfaz
  const isStaff = user.role==='staff';
  const canEditContent = canWrite();    // guardar/restablecer contenido: SOLO owner
  const PANELS = panelsFor(user.role);
  /* Celular: diseño tipo app con menú fijo abajo (assets/js/admin-mobile.js). */
  const APP=window.GHAAdminApp;
  const TABS=APP?APP.tabsFor(user.role,ES):[];
  const VIRTUAL={};   // pantallas solo del celular: Inicio y Más
  const who = escapeHtml(user.full_name||'') + (user.role?(' · '+roleLabel(user.role)):'');
  shell.innerHTML=
   '<div class="admin-top">'
     +'<div class="brand-mini"><img src="assets/img/logo-256.webp" alt=""><b>Hook Admin</b></div>'
     +'<div class="actions">'
       +'<span class="top-who" style="color:rgba(255,255,255,.72);font-size:12.5px;font-weight:600">'+who+'</span>'
       +'<div class="lang-mini" id="langToggle" title="'+(ES?'Idioma':'Language')+'">'
          +'<button type="button" data-lang="en" class="'+(ES?'':'on')+'">EN</button>'
          +'<button type="button" data-lang="es" class="'+(ES?'on':'')+'">ES</button>'
        +'</div>'
       // Los controles que ESCRIBEN contenido solo se generan para el owner:
       // el admin es de lectura y el staff no toca el sitio.
       +(canEditContent?'<span class="save-state" id="saveState"></span>':'')
       +'<a class="mini-btn top-view" href="/" target="_blank">'+I.eye+' View site</a>'
       +(canEditContent?'<button class="mini-btn" id="resetBtn">Reset all</button>':'')
       +'<button class="mini-btn" id="logoutBtn">'+I.out+' Log out</button>'
       +(canEditContent?'<button class="btn btn-gold btn-sm" id="saveBtn">'+I.save+' Save changes</button>':'')
     +'</div>'
   +'</div>'
   +'<div class="admin-body">'
     +'<nav class="admin-nav" id="adminNav"></nav>'
     +'<main class="admin-main" id="adminMain"></main>'
   +'</div>';

  const nav=document.getElementById('adminNav');
  const main=document.getElementById('adminMain');
  const adminBody=function(){ return document.querySelector('.admin-body'); };
  /* Móvil: volver de un panel a la lista de secciones. En escritorio no aplica. */
  function backToList(){ const b=adminBody(); if(b) b.classList.remove('panel-open'); window.scrollTo(0,0); }
  function open(id){
    nav.querySelectorAll('button').forEach(b=>b.classList.toggle('active',b.dataset.id===id));
    main.innerHTML='';
    const def=PANELS.find(x=>x.id===id)||VIRTUAL[id];
    if(!def) return;
    const tabOn=TABS.some(function(t){ return t.id===id; })?id:(VIRTUAL.more?'more':'');
    document.querySelectorAll('#appTabs [data-tab]').forEach(function(b){ b.classList.toggle('on',b.dataset.tab===tabOn); });
    document.body.classList.toggle('app-home-on',id==='home');
    const head=el('<div class="main-head"></div>');
    const back=el('<button type="button" class="adm-back">'+(ES?'← Menú':'← Menu')+'</button>');
    back.addEventListener('click',backToList);
    head.appendChild(back);
    head.appendChild(el('<h2>'+def.label+'</h2>'));
    main.appendChild(head);
    const panel=el('<div class="panel active"></div>');
    panel.appendChild(def.build());
    main.appendChild(panel);
    const b=adminBody(); if(b) b.classList.add('panel-open');   // móvil: panel a pantalla completa (oculta la lista)
    main.scrollTo&&main.scrollTo(0,0); window.scrollTo(0,0);
  }
  // Encabezado de grupo cuando cambia la sección (Fase 9: sidebar agrupado).
  let lastGroup=null;
  PANELS.forEach(def=>{
    if(def.group && def.group!==lastGroup){ lastGroup=def.group; nav.appendChild(el('<div class="nav-group">'+def.group+'</div>')); }
    const b=el('<button data-id="'+def.id+'" style="display:flex;align-items:center">'+(def.navLabel||def.label)+'</button>');
    b.addEventListener('click',()=>open(def.id)); nav.appendChild(b);
  });
  if(APP){
    if(user.role!=='staff'){
      VIRTUAL.home={id:'home',label:(ES?'Inicio':'Home'),build:function(){ return APP.buildHome({ES:ES,name:user.full_name,apiGet:apiGet,onUnauthorized:onUnauthorized,go:open,openBooking:function(b){ bkAdminDetail(b); }}); }};
      VIRTUAL.more={id:'more',label:(ES?'Más':'More'),build:function(){ return APP.buildMore(APP.moreItems(PANELS,TABS),open,ES); }};
    }
    document.body.classList.add('app-mode');
    const oldBar=document.getElementById('appTabs'); if(oldBar) oldBar.remove();
    const bar=el(APP.tabBarHtml(TABS,'')); document.body.appendChild(bar);
    bar.querySelectorAll('[data-tab]').forEach(function(b){ b.addEventListener('click',function(){ open(b.dataset.tab); }); });
  }
  refreshMessagesBadge();   // insignia de mensajes no leídos (owner y admin; no-op para staff)
  refreshReviewsBadge();    // insignia de reseñas por revisar (owner y admin; no-op para staff)
  /* Escritorio: abre el primer panel (sidebar + contenido, como siempre).
     Móvil/PWA: arranca en la LISTA de secciones; el panel se abre al tocar una. */
  const mobileNav = !!(window.matchMedia && window.matchMedia('(max-width:760px)').matches);
  if(mobileNav && APP){ open(TABS[0].id); }   // celular: arranca en Inicio (o la Agenda del staff)
  else if(mobileNav){ const b=adminBody(); if(b) b.classList.remove('panel-open'); }
  else { open(PANELS[0].id); }

  if(canEditContent){
    document.getElementById('saveBtn').addEventListener('click',()=>{
      try{ localStorage.setItem(CKEY, JSON.stringify(W)); }
      catch(e){ alert('Could not save — uploaded photos may be too large for browser storage. Try using image paths/URLs instead of uploads, or fewer uploads.'); return; }
      dirty=false; const s=document.getElementById('saveState'); s.textContent='✓ Saved'; s.classList.add('show');
      setTimeout(()=>s.classList.remove('show'),2600);
    });
    document.getElementById('resetBtn').addEventListener('click',()=>{
      if(confirm('Reset ALL content back to the original defaults? This cannot be undone.')){
        localStorage.removeItem(CKEY); W=loadWorking(); open('content');
        const s=document.getElementById('saveState'); s.textContent='Reset to defaults'; s.classList.add('show'); setTimeout(()=>s.classList.remove('show'),2600);
      }
    });
  }
  const langTog=document.getElementById('langToggle');
  if(langTog){
    langTog.querySelectorAll('button[data-lang]').forEach(function(b){
      b.addEventListener('click',function(){
        const want=b.dataset.lang;                 // 'en' | 'es'
        if((want==='es')===ES) return;             // ya está en ese idioma
        if(dirty && !confirm(ES?'Tienes cambios sin guardar. ¿Cambiar de idioma de todos modos?':'You have unsaved changes. Switch language anyway?')) return;
        try{ localStorage.setItem('GHA_LANG', want); }catch(e){}
        dirty=false;                               // evita el aviso beforeunload al recargar
        location.reload();
      });
    });
  }
  document.getElementById('logoutBtn').addEventListener('click',()=>{
    if(dirty && !confirm('You have unsaved changes. Log out anyway?')) return;
    apiPost('/api/admin-logout',{}).then(function(){ showLogin(); }).catch(function(){ showLogin(); });
  });
  window.addEventListener('beforeunload',e=>{ if(dirty){ e.preventDefault(); e.returnValue=''; } });
}

/* ============ boot ============
   Nunca se espera al servidor con la pantalla vacía: sin sesión previa el login
   sale de una vez; con sesión previa queda la carga de admin.html y, si el
   servidor tarda más de 4 s, sale el login. Una respuesta tardía con sesión
   válida igual entra; una sin sesión no borra lo que ya se escribió. */
function loginIfWaiting(){ if(document.getElementById('adminBoot')) showLogin(); }
if(wasSeen()) setTimeout(loginIfWaiting,4000); else showLogin();
apiGet('/api/admin-session').then(function(r){
  if(entered) return;
  if(r.ok && r.data && r.data.authenticated) showAdmin(r.data.user);
  else loginIfWaiting();
}).catch(loginIfWaiting);
})();
