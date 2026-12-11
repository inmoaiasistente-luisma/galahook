/* Admin móvil legible: letra grande y tablas → tarjetas (solo ≤760px). */
'use strict';
const fs=require('fs'), path=require('path');
const R=function(p){ return fs.readFileSync(path.join(__dirname,'..',p),'utf8'); };
let pass=0, fail=0;
function ok(name,cond){ if(cond){pass++;console.log('PASS '+name);} else {fail++;console.log('FAIL '+name);} }
const html=R('admin.html'), js=R('assets/js/admin.js');

// 1. Bloque CSS móvil
const i=html.indexOf('LECTURA CÓMODA'); const blk=i<0?'':html.slice(i, html.indexOf('</style>',i));
ok('1.1 bloque móvil existe y es solo ≤760px', i>0 && /@media\(max-width:760px\)/.test(blk));
ok('1.2 letra base 16px en el panel', /\.admin-main\{font-size:16px/.test(blk));
ok('1.3 tablas como tarjetas (thead oculto, filas en bloque)', /table\.bk-table colgroup,table\.bk-table thead\{display:none/.test(blk) && /tbody tr\{display:block/.test(blk));
ok('1.4 etiqueta de celda desde data-label', /content:attr\(data-label\)/.test(blk));
ok('1.5 Reservas: tarjeta en rejilla con nombre grande', /bk-main tbody tr\{display:grid/.test(blk) && /nth-child\(2\)\{grid-row:2;font-size:19px/.test(blk));
ok('1.6 botones de al menos 46px de alto', /\.mini-btn\{font-size:15px;[^}]*min-height:46px/.test(blk));
ok('1.7 campos a 16px (iPhone no hace zoom)', /\.ed-field input,\.ed-field textarea,\.ed-field select\{font-size:16px/.test(blk));
const sizes=(blk.match(/font-size:([0-9.]+)px/g)||[]).map(function(s){ return +s.replace(/\D+([0-9.]+)px/,'$1'); });
ok('1.8 nada más chico que 13px en el bloque móvil', sizes.length>20 && Math.min.apply(null,sizes)>=13);
ok('1.9 el bloque va después del @media antiguo (gana la cascada)', html.indexOf('LECTURA CÓMODA') > html.indexOf('Admin móvil / PWA (Diseño 3)'));
ok('1.10 cache-buster admin.js?v=app1', /assets\/js\/admin\.js\?v=app1/.test(html));

// 2. Etiquetas por celda (funcional, DOM falso)
ok('2.1 tabla de Reservas lleva bk-main (no staff)', js.indexOf("'<table class=\"bk-table'+(isStaff?'':' bk-main')+'\">'+colg+")>0);
const m=js.match(/function bkLabelTables\(root\)\{[\s\S]*?\n\}\r?\n/);
ok('2.2 bkLabelTables existe', !!m);
function td(attrs){ const a=Object.assign({},attrs||{}); return {tagName:'TD',
  hasAttribute:function(k){return k in a;}, getAttribute:function(k){return k in a?a[k]:null;}, setAttribute:function(k,v){a[k]=String(v);}, _a:a}; }
function table(heads, rows){
  const ths=heads.map(function(h){ return {textContent:h}; });
  const trs=rows.map(function(cells){ return {children:cells}; });
  return {querySelectorAll:function(q){ return q==='thead th'?ths:q==='tbody tr'?trs:[]; }};
}
if(m){
  const bkLabelTables=new Function(m[0]+'; return bkLabelTables;')();
  const c1=[td(),td(),td()], c2=[td({colspan:'2'}),td()], c3=[td({'data-label':'ya'}),td(),td()];
  const t=table([' Código ','Cliente','<b>Tour</b>'],[c1,c2,c3]);
  bkLabelTables({querySelectorAll:function(){ return [t]; }});
  ok('2.3 cada celda recibe el texto de su cabecera (recortado)', c1[0]._a['data-label']==='Código' && c1[1]._a['data-label']==='Cliente');
  ok('2.4 la cabecera se copia como texto, no como HTML interpretado', c1[2]._a['data-label']==='<b>Tour</b>');
  ok('2.5 colspan desplaza la etiqueta siguiente', c2[1]._a['data-label']==='<b>Tour</b>');
  ok('2.6 no pisa una etiqueta ya puesta', c3[0]._a['data-label']==='ya');
  const empty=[td()]; const t2=table([],[empty]);
  bkLabelTables({querySelectorAll:function(){ return [t2]; }});
  ok('2.7 tabla sin cabeceras: no toca nada', !('data-label' in empty[0]._a));
  const ex=[td(),td()]; const t3=table(['A'],[ex]);
  bkLabelTables({querySelectorAll:function(){ return [t3]; }});
  ok('2.8 más celdas que cabeceras: etiqueta vacía (se oculta)', ex[1]._a['data-label']==='');
}
ok('2.9 un observador repite el etiquetado al repintar', /new MutationObserver\([\s\S]{0,200}bkLabelTables\(document\)/.test(js));
ok('2.10 usa textContent (nunca innerHTML) para la etiqueta', m && /th\.textContent/.test(m[0]) && !/innerHTML/.test(m[0]));

console.log('\n'+pass+' PASS / '+fail+' FAIL'); if(fail) process.exit(1);
