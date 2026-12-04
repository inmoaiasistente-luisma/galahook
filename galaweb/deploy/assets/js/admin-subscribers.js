/* =========================================================
   Pestaña "Inscritos" dentro de Visitas (SOLO owner).
   Lista de personas inscritas a promociones: totales por estado, filtros,
   tabla ordenable, dar de baja / borrar y descarga CSV (solo confirmados).
   El servidor decide quién entra (requireWriter, solo owner); ocultar esto no es la
   protección. Todo valor que viene de la base se escapa antes de pintarlo.
   Expone window.GHAAdminSubscribers. admin.js solo llama a wrap().
   ========================================================= */
(function(){
'use strict';

var INTERESTS=[
  ['packages','Paquetes','Packages'],
  ['day_tours','Tours de día','Day tours'],
  ['sport_fishing','Pesca deportiva','Sport fishing'],
  ['fishing_expedition','Expedición de pesca','Fishing expedition'],
  ['diving','Buceo','Diving'],
  ['other','Otro','Other']
];
var STATUSES=[['confirmed','Confirmado','Confirmed'],['pending','Pendiente','Pending'],['unsubscribed','De baja','Unsubscribed']];
var COLS=[
  ['created_at','Fecha','Date'],['name','Nombre','Name'],['email','Correo','Email'],['phone','Teléfono','Phone'],
  ['country','País','Country'],['interests','Intereses','Interests'],['whatsapp','WhatsApp','WhatsApp'],['status','Estado','Status']
];
var REMINDER='Incluye el enlace de baja de cada persona en cada promoción; si alguien te pide la baja por otro medio, márcala aquí.';
var REMINDER_EN='Include each person\'s unsubscribe link in every promotion; if someone asks to be removed another way, mark it here.';

function esc(s){ return String(s==null?'':s).replace(/[&<>"']/g,function(c){ return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]; }); }
function tr(ES,es,en){ return ES?es:en; }
function lab(list,key,ES){ for(var i=0;i<list.length;i++){ if(list[i][0]===key) return ES?list[i][1]:list[i][2]; } return key; }
function fmtDate(iso,ES){
  if(!iso) return '—';
  try{ return new Date(iso).toLocaleDateString(ES?'es-EC':'en-US',{timeZone:'Pacific/Galapagos',day:'2-digit',month:'short',year:'numeric'}); }
  catch(e){ return String(iso).slice(0,10); }
}
function interestsText(r,ES){
  return (Array.isArray(r.interests)?r.interests:[]).map(function(c){ return lab(INTERESTS,c,ES); }).join(', ');
}
function sortValue(r,k,ES){
  if(k==='whatsapp') return r.consent_whatsapp_at?1:0;
  if(k==='interests') return interestsText(r,ES).toLowerCase();
  if(k==='created_at') return String(r.confirmed_at||r.created_at||'');   // el mismo valor que se muestra en la columna
  return String(r[k]||'').toLowerCase();
}
function sortRows(rows,key,dir,ES){
  var out=rows.slice();
  out.sort(function(a,b){
    var x=sortValue(a,key,ES), y=sortValue(b,key,ES);
    var c=x<y?-1:x>y?1:0;
    return dir==='asc'?c:-c;
  });
  return out;
}

/* Tabla (solo texto escapado). Pura: la usan la interfaz y las pruebas. */
function tableHtml(rows,o){
  o=o||{}; var ES=!!o.ES, key=o.sortKey||'created_at', dir=o.sortDir||'desc';
  if(!rows||!rows.length) return '<div class="dash-empty">'+esc(tr(ES,'No hay personas con estos filtros.','No people match these filters.'))+'</div>';
  var h='<div class="bk-table-wrap sub-scroll"><table class="bk-table vis-table sub-table"><thead><tr>';
  COLS.forEach(function(c){
    var arrow=c[0]===key?(dir==='asc'?' ▲':' ▼'):'';
    h+='<th class="vis-sort" data-sk="'+esc(c[0])+'" style="cursor:pointer;user-select:none;white-space:nowrap">'+esc(ES?c[1]:c[2])+arrow+'</th>';
  });
  h+='<th></th></tr></thead><tbody>';
  sortRows(rows,key,dir,ES).forEach(function(r){
    var st=r.status;
    h+='<tr>'
      +'<td style="white-space:nowrap">'+esc(fmtDate(r.confirmed_at||r.created_at,ES))+'</td>'
      +'<td>'+esc(r.name||'—')+'</td>'
      +'<td>'+esc(r.email||'—')+'</td>'
      +'<td style="white-space:nowrap">'+esc(r.phone||'—')+'</td>'
      +'<td>'+esc(r.country||'—')+'</td>'
      +'<td>'+esc(interestsText(r,ES)||'—')+'</td>'
      +'<td>'+esc(r.consent_whatsapp_at?tr(ES,'Sí','Yes'):tr(ES,'No','No'))+'</td>'
      +'<td><span class="sub-badge sub-'+esc(st)+'">'+esc(lab(STATUSES,st,ES))+'</span></td>'
      +'<td style="white-space:nowrap">'
      +(st!=='unsubscribed'?'<button type="button" class="mini-btn" data-act="unsubscribe" data-id="'+esc(r.id)+'">'+esc(tr(ES,'Dar de baja','Unsubscribe'))+'</button> ':'')
      +'<button type="button" class="mini-btn danger" data-act="delete" data-id="'+esc(r.id)+'">'+esc(tr(ES,'Borrar','Delete'))+'</button>'
      +'</td></tr>';
  });
  return h+'</tbody></table></div>';
}

function injectStyles(){
  if(document.getElementById('subStyles')) return;
  var s=document.createElement('style'); s.id='subStyles';
  s.textContent=
    '.sub-tabs{display:flex;gap:8px;margin:0 0 16px;flex-wrap:wrap}'
    +'.sub-tab{appearance:none;border:1px solid var(--a-border,#c9c2b1);background:var(--a-card-2,#fff);color:var(--a-text,#11302f);font:inherit;font-size:14px;font-weight:700;padding:10px 18px;border-radius:12px;cursor:pointer;min-height:44px}'
    +'.sub-tab.on{background:var(--a-text,#11302f);color:#fff;border-color:var(--a-text,#11302f)}'
    +'.sub-filters{display:flex;gap:10px;flex-wrap:wrap;margin:0 0 12px}'
    +'.sub-filters label{display:flex;flex-direction:column;gap:4px;font-size:11.5px;font-weight:700;letter-spacing:.06em;text-transform:uppercase;color:var(--a-text-soft,#3c534f);flex:1 1 140px;min-width:0}'
    +'.sub-filters select{padding:10px 12px;border:1.5px solid var(--a-border,#c9c2b1);border-radius:8px;background-color:var(--a-card-2,#fff);background-image:none;color:var(--a-text,#11302f);font:inherit;font-size:14.5px;min-height:44px;width:100%}'
    +'.sub-filters select option{background-color:var(--a-card-2,#fff);color:var(--a-text,#11302f)}'
    +'.sub-root{min-width:0;max-width:100%}'
    +'.sub-scroll{width:0;min-width:100%;max-width:100%;overflow-x:auto;-webkit-overflow-scrolling:touch}'
    +'.sub-table td{color:var(--a-text,#11302f);vertical-align:middle}'
    +'.sub-badge{display:inline-block;padding:2px 9px;border-radius:999px;font-size:12px;font-weight:800;border:1px solid var(--a-border,#c9c2b1);color:var(--a-text,#11302f);background:var(--a-card-2,#fff)}'
    +'.sub-confirmed{background:#dcefe2;border-color:#2f8f4e}.sub-pending{background:#f6e9c9;border-color:#cf9f54}.sub-unsubscribed{background:#e6e3da;border-color:#8a8577}'
    +'.sub-note{color:var(--a-text,#11302f);font-size:14px;margin:10px 0 0}'
    +'.sub-dl{margin-top:12px}';
  document.head.appendChild(s);
}

function panel(ctx){
  injectStyles();
  var ES=!!ctx.ES;
  var root=document.createElement('div'); root.className='bk-screen sub-root';
  var state={rows:[],sortKey:'created_at',sortDir:'desc',status:'',interest:'',country:'',countries:[]};

  var tiles=document.createElement('div'); tiles.className='fin-tiles'; root.appendChild(tiles);
  var filters=document.createElement('div'); filters.className='sub-filters'; root.appendChild(filters);
  var card=document.createElement('div'); card.className='dash-card'; card.style.marginTop='8px'; root.appendChild(card);
  var wrap=document.createElement('div'); card.appendChild(wrap);
  var dl=document.createElement('div'); dl.className='sub-dl'; root.appendChild(dl);

  function tile(label,val,strong){ return '<div class="fin-tile'+(strong?' strong':'')+'"><span>'+esc(label)+'</span><b>'+esc(val)+'</b></div>'; }
  function opts(list,sel,allLabel){
    return '<option value="">'+esc(allLabel)+'</option>'+list.map(function(o){ return '<option value="'+esc(o[0])+'"'+(o[0]===sel?' selected':'')+'>'+esc(o[1])+'</option>'; }).join('');
  }
  function drawFilters(){
    filters.innerHTML=
      '<label>'+esc(tr(ES,'Estado','Status'))+'<select data-f="status">'+opts(STATUSES.map(function(s){ return [s[0],ES?s[1]:s[2]]; }),state.status,tr(ES,'Todos','All'))+'</select></label>'
      +'<label>'+esc(tr(ES,'Interés','Interest'))+'<select data-f="interest">'+opts(INTERESTS.map(function(s){ return [s[0],ES?s[1]:s[2]]; }),state.interest,tr(ES,'Todos','All'))+'</select></label>'
      +'<label>'+esc(tr(ES,'País','Country'))+'<select data-f="country">'+opts(state.countries.map(function(c){ return [c,c]; }),state.country,tr(ES,'Todos','All'))+'</select></label>';
    filters.querySelectorAll('select').forEach(function(sel){
      sel.addEventListener('change',function(){ state[sel.getAttribute('data-f')]=sel.value; load(); });
    });
  }
  function drawTable(){
    wrap.innerHTML=tableHtml(state.rows,{ES:ES,sortKey:state.sortKey,sortDir:state.sortDir});
    wrap.querySelectorAll('th.vis-sort').forEach(function(th){
      th.addEventListener('click',function(){
        var k=th.getAttribute('data-sk');
        if(k===state.sortKey){ state.sortDir=state.sortDir==='asc'?'desc':'asc'; }
        else { state.sortKey=k; state.sortDir=(k==='created_at'||k==='whatsapp')?'desc':'asc'; }
        drawTable();
      });
    });
    wrap.querySelectorAll('button[data-act]').forEach(function(b){
      b.addEventListener('click',function(){ act(b.getAttribute('data-act'),b.getAttribute('data-id')); });
    });
  }
  function act(action,id){
    var msg=action==='delete'
      ?tr(ES,'¿Borrar a esta persona de la lista? Se elimina todo su registro y no se puede deshacer.','Delete this person from the list? Their whole record is removed and this cannot be undone.')
      :tr(ES,'¿Dar de baja a esta persona? Se borran sus datos y no recibirá más promociones.','Unsubscribe this person? Their details are erased and they will get no more promotions.');
    if(!window.confirm(msg)) return;
    ctx.apiPost('/api/admin-subscriber-update',{id:id,action:action}).then(function(r){
      if(r.status===401){ ctx.onUnauthorized(); return; }
      if(!r.ok){ ctx.adminToast(tr(ES,'No se pudo guardar el cambio.','Could not save the change.')); return; }
      ctx.adminToast(action==='delete'?tr(ES,'Persona borrada.','Person deleted.'):tr(ES,'Persona dada de baja.','Person unsubscribed.'));
      load();
    }).catch(function(){ ctx.adminToast(tr(ES,'No se pudo guardar el cambio.','Could not save the change.')); });
  }
  function download(btn){
    btn.disabled=true;
    fetch('/api/admin-subscribers-export',{credentials:'same-origin'}).then(function(res){
      if(res.status===401){ ctx.onUnauthorized(); return null; }
      if(!res.ok) throw new Error('export');
      var cd=res.headers.get('Content-Disposition')||'';
      var m=/filename="([^"]+)"/.exec(cd);
      return res.blob().then(function(blob){ return {blob:blob,name:m?m[1]:'inscritos.csv'}; });
    }).then(function(f){
      if(!f) return;
      var url=URL.createObjectURL(f.blob), a=document.createElement('a');
      a.href=url; a.download=f.name; document.body.appendChild(a); a.click(); a.remove();
      setTimeout(function(){ URL.revokeObjectURL(url); },4000);
    }).catch(function(){ ctx.adminToast(tr(ES,'No se pudo descargar el archivo.','Could not download the file.')); })
      .then(function(){ btn.disabled=false; });
  }
  function drawDownload(){
    dl.innerHTML='<button type="button" class="mini-btn" data-dl="1">'+esc(tr(ES,'Descargar Excel (CSV)','Download Excel (CSV)'))+'</button>'
      +'<p class="sub-note">'+esc(ES?REMINDER:REMINDER_EN)+'</p>';
    dl.querySelector('[data-dl]').addEventListener('click',function(e){ download(e.currentTarget); });
  }

  function load(){
    var qs=[];
    ['status','interest','country'].forEach(function(k){ if(state[k]) qs.push(k+'='+encodeURIComponent(state[k])); });
    ctx.apiGet('/api/admin-subscribers'+(qs.length?'?'+qs.join('&'):'')).then(function(r){
      if(r.status===401){ ctx.onUnauthorized(); return; }
      if(!r.ok||!r.data){ tiles.innerHTML=tile(tr(ES,'Error al cargar','Load error'),'—'); wrap.innerHTML=''; return; }
      var d=r.data, t=d.totals||{};
      tiles.innerHTML=tile(tr(ES,'Confirmados','Confirmed'),t.confirmed||0,true)+tile(tr(ES,'Pendientes','Pending'),t.pending||0)+tile(tr(ES,'De baja','Unsubscribed'),t.unsubscribed||0);
      if(d.ready===false){
        wrap.innerHTML='<div class="ro-note">'+esc(tr(ES,'La lista aún no está activada. Aplica la migración 0029 en Supabase.','The list is not active yet. Apply migration 0029 in Supabase.'))+'</div>';
        return;
      }
      state.rows=d.rows||[];
      if(Array.isArray(d.countries)) state.countries=d.countries;
      drawFilters(); drawTable();
    }).catch(function(){ tiles.innerHTML=tile(tr(ES,'Error al cargar','Load error'),'—'); });
  }

  tiles.innerHTML=tile(tr(ES,'Cargando…','Loading…'),'—');
  drawFilters(); drawDownload(); load();
  return root;
}

/* Gancho único de admin.js: envuelve el panel de Visitas con las pestañas
   "Visitas" | "Inscritos". La pestaña Inscritos se crea al abrirla por primera vez. */
function wrap(visitsEl,ctx){
  injectStyles();
  var ES=!!ctx.ES;
  var box=document.createElement('div');
  var bar=document.createElement('div'); bar.className='sub-tabs'; bar.setAttribute('role','tablist');
  var bV=document.createElement('button'), bS=document.createElement('button');
  [bV,bS].forEach(function(b){ b.type='button'; b.className='sub-tab'; b.setAttribute('role','tab'); });
  bV.textContent=tr(ES,'Visitas','Visits'); bS.textContent=tr(ES,'Inscritos','Subscribers');
  bar.appendChild(bV); bar.appendChild(bS);
  var subEl=null;
  box.appendChild(bar); box.appendChild(visitsEl);
  function show(which){
    var subs=which==='subs';
    bV.classList.toggle('on',!subs); bS.classList.toggle('on',subs);
    bV.setAttribute('aria-selected',String(!subs)); bS.setAttribute('aria-selected',String(subs));
    visitsEl.style.display=subs?'none':'';
    if(subs&&!subEl){ subEl=panel(ctx); box.appendChild(subEl); }
    if(subEl) subEl.style.display=subs?'':'none';
  }
  bV.addEventListener('click',function(){ show('visits'); });
  bS.addEventListener('click',function(){ show('subs'); });
  show('visits');
  return box;
}

window.GHAAdminSubscribers={wrap:wrap,panel:panel,tableHtml:tableHtml,esc:esc};
})();
