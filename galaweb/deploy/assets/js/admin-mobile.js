/* =========================================================
   Panel admin "tipo app" para el celular (solo pantallas ≤ 760 px)
   ---------------------------------------------------------
   · Menú fijo abajo (Inicio · Reservas · Calendario · Mensajes · Más).
     El staff tiene sus 4 pantallas (Agenda · Calendario · Ventas · Pasajeros).
   · Inicio: resumen grande (salidas de hoy, reservas del mes, mensajes sin
     leer, saldo por cobrar, vendido en el mes, próximas salidas).
   · Reservas en tarjetas grandes con un solo estado en palabras claras.
   · Cabecera del detalle con botones grandes (WhatsApp y Correo).
   En la computadora nada de esto se ve (assets/css/admin-mobile.css).
   Todo texto de la base de datos sale escapado.
   ========================================================= */
(function (root) {
  'use strict';

  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function t(ES, es, en) { return ES ? es : en; }

  var ICON = {
    home: '<path d="M3 11l9-7 9 7v9a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z"/>',
    list: '<rect x="4" y="3" width="16" height="18" rx="2"/><path d="M8 8h8M8 12h8M8 16h5"/>',
    cal: '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/>',
    chat: '<path d="M4 5h16v11H8l-4 4z"/>',
    more: '<circle cx="5" cy="12" r="1.5"/><circle cx="12" cy="12" r="1.5"/><circle cx="19" cy="12" r="1.5"/>',
    cash: '<rect x="2" y="6" width="20" height="12" rx="2"/><circle cx="12" cy="12" r="2.5"/>',
    users: '<circle cx="9" cy="8" r="3.5"/><path d="M2 20c1-4 4-6 7-6s6 2 7 6M16 4a3.5 3.5 0 0 1 0 7M18 14c2 1 3.5 3 4 6"/>'
  };
  function svg(name) { return '<svg viewBox="0 0 24 24" aria-hidden="true">' + (ICON[name] || '') + '</svg>'; }

  function isMobile() { return !!(root.matchMedia && root.matchMedia('(max-width:760px)').matches); }

  /* Pestañas del menú de abajo según el rol. */
  function tabsFor(role, ES) {
    if (role === 'staff') {
      return [
        { id: 'schedule', label: t(ES, 'Agenda', 'Schedule'), icon: 'list' },
        { id: 'calendar', label: t(ES, 'Calendario', 'Calendar'), icon: 'cal' },
        { id: 'sales', label: t(ES, 'Ventas', 'Sales'), icon: 'cash' },
        { id: 'passengers', label: t(ES, 'Pasajeros', 'Passengers'), icon: 'users' }
      ];
    }
    return [
      { id: 'home', label: t(ES, 'Inicio', 'Home'), icon: 'home' },
      { id: 'bookings', label: t(ES, 'Reservas', 'Bookings'), icon: 'list' },
      { id: 'calendar', label: t(ES, 'Calendario', 'Calendar'), icon: 'cal' },
      { id: 'messages', label: t(ES, 'Mensajes', 'Messages'), icon: 'chat', badge: 'msgTabBadge' },
      { id: 'more', label: t(ES, 'Más', 'More'), icon: 'more' }
    ];
  }
  /* Lo que no cabe abajo va en "Más" (en el mismo orden del menú de siempre). */
  function moreItems(panels, tabs) {
    return (panels || []).filter(function (p) { return !tabs.some(function (x) { return x.id === p.id; }); });
  }

  function tabBarHtml(tabs, active) {
    return '<nav class="app-tabs" id="appTabs" aria-label="Menú">' + tabs.map(function (x) {
      return '<button type="button" class="app-tab' + (x.id === active ? ' on' : '') + '" data-tab="' + esc(x.id) + '">'
        + (x.badge ? '<span class="app-dot" id="' + esc(x.badge) + '" hidden></span>' : '')
        + svg(x.icon) + '<span>' + esc(x.label) + '</span></button>';
    }).join('') + '</nav>';
  }

  /* Un solo estado, en palabras claras, para la tarjeta. */
  function statusOf(b, ES) {
    b = b || {};
    if (b.booking_status === 'cancelled') return { text: t(ES, 'Cancelada', 'Cancelled'), kind: 'bad' };
    if (b.request_type === 'quote') return { text: t(ES, 'Cotización', 'Quote'), kind: 'info' };
    if (b.booking_status === 'completed') return { text: t(ES, 'Completada', 'Completed'), kind: 'muted' };
    switch (b.payment_status) {
      case 'paid': return { text: t(ES, 'Pagada', 'Paid'), kind: 'ok' };
      case 'deposit_paid': return { text: t(ES, 'Falta saldo', 'Balance due'), kind: 'warn' };
      case 'pending': case 'processing': return { text: t(ES, 'Pago pendiente', 'Payment pending'), kind: 'warn' };
      case 'failed': return { text: t(ES, 'Pago fallido', 'Payment failed'), kind: 'bad' };
      case 'refunded': return { text: t(ES, 'Reembolsada', 'Refunded'), kind: 'muted' };
      case 'not_required': return { text: t(ES, 'Sin pago', 'No payment'), kind: 'info' };
    }
    return { text: t(ES, 'Nueva', 'New'), kind: 'info' };
  }

  function money(cents) {
    var n = Number(cents) || 0;
    try { return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: n % 100 ? 2 : 0 }).format(n / 100); }
    catch (e) { return '$' + Math.round(n / 100); }
  }
  function parseYmd(s) { var p = String(s || '').split('-'); return new Date(+p[0], (+p[1] || 1) - 1, (+p[2] || 1)); }
  function ymd(d) { return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); }
  function dayMonth(s, ES) {
    if (!s) return { d: '—', m: '' };
    var d = parseYmd(s);
    var m = ''; try { m = d.toLocaleDateString(ES ? 'es-ES' : 'en-US', { month: 'short' }).replace('.', ''); } catch (e) { m = String(d.getMonth() + 1); }
    return { d: String(d.getDate()), m: m };
  }
  function pax(n, ES) { n = Number(n) || 0; return n + ' pax'; }

  function bookingCardHtml(b, ES) {
    b = b || {};
    var st = statusOf(b, ES), dm = dayMonth(b.booking_date, ES);
    var amount = b.request_type === 'quote' ? t(ES, 'Cotización', 'Quote') : money(b.amount_cents);
    return '<div class="app-bk-l1"><b class="app-bk-nm">' + esc(b.customer_name || '—') + (b.is_test ? ' <span class="app-test">TEST</span>' : '') + '</b>'
      + '<b class="app-bk-amt">' + esc(amount) + '</b></div>'
      + '<div class="app-bk-tr">' + esc(b.tour_name || '') + ' <i>· ' + esc(b.booking_code || '') + '</i></div>'
      + '<div class="app-bk-l3"><span>📅 ' + esc(dm.d + ' ' + dm.m) + ' · ' + esc(pax(b.guests, ES)) + '</span>'
      + '<span class="app-st app-' + st.kind + '">' + esc(st.text) + '</span></div>';
  }
  /* Tarjeta tocable (borrar una reserva se hace desde su detalle). */
  function bookingCard(b, ES, onOpen) {
    var c = document.createElement('div');
    c.className = 'app-bk';
    c.setAttribute('role', 'button'); c.tabIndex = 0;
    c.innerHTML = bookingCardHtml(b, ES);
    c.addEventListener('click', function () { onOpen(b); });
    c.addEventListener('keydown', function (e) { if (e.key === 'Enter') onOpen(b); });
    return c;
  }

  function waLink(phone) { var d = String(phone || '').replace(/\D/g, ''); return d ? 'https://wa.me/' + d : ''; }
  /* Cabecera del detalle (solo se ve en el celular). */
  function detailHeadHtml(b, ES) {
    b = b || {};
    var st = statusOf(b, ES), wa = waLink(b.customer_phone);
    var balance = (b.payment_status === 'deposit_paid' && b.balance_cents) ? ': ' + money(b.balance_cents) : '';
    return '<div class="app-only app-dt">'
      + '<h3 class="app-dt-nm">' + esc(b.customer_name || '—') + '</h3>'
      + '<div class="app-dt-code">' + esc(b.booking_code || '') + ' · ' + esc(b.tour_name || '') + '</div>'
      + '<span class="app-dt-badge app-' + st.kind + '">' + esc(st.text + balance) + '</span>'
      + '<div class="app-acts">'
      + (wa ? '<a class="app-act app-wa" href="' + esc(wa) + '" target="_blank" rel="noopener">WhatsApp</a>' : '')
      + (b.customer_email ? '<a class="app-act app-ml" href="mailto:' + esc(b.customer_email) + '">' + t(ES, 'Correo', 'Email') + '</a>' : '')
      + '</div></div>';
  }

  /* Filtros rápidos de Reservas: [clave, texto, pago, reserva]. */
  function chipDefs(ES) {
    return [
      ['all', t(ES, 'Todas', 'All'), '', ''],
      ['balance', t(ES, 'Falta saldo', 'Balance due'), 'deposit_paid', ''],
      ['pending', t(ES, 'Pago pendiente', 'Payment pending'), 'pending', ''],
      ['paid', t(ES, 'Pagadas', 'Paid'), 'paid', ''],
      ['cancelled', t(ES, 'Canceladas', 'Cancelled'), '', 'cancelled']
    ];
  }
  function chipsEl(ES, onPick) {
    var box = document.createElement('div');
    box.className = 'app-only app-chips';
    chipDefs(ES).forEach(function (c, i) {
      var b = document.createElement('button');
      b.type = 'button'; b.className = 'app-chip' + (i === 0 ? ' on' : ''); b.textContent = c[1];
      b.addEventListener('click', function () {
        Array.prototype.forEach.call(box.children, function (x) { x.classList.remove('on'); });
        b.classList.add('on'); onPick(c[2], c[3]);
      });
      box.appendChild(b);
    });
    return box;
  }

  /* ---------------- Inicio ---------------- */
  function homeHtml(d, ES) {
    d = d || {};
    function tile(id, n, label, alert) {
      return '<button type="button" class="app-tile' + (alert ? ' alert' : '') + '" data-go="' + id + '"><b>' + esc(n) + '</b><span>' + esc(label) + '</span></button>';
    }
    var up = (d.upcoming || []);
    return '<div class="app-home">'
      + '<div class="app-hero"><small>' + esc(d.dateLabel || '') + '</small><h3>' + esc(t(ES, 'Hola', 'Hi') + (d.name ? ', ' + d.name : '')) + ' 👋</h3></div>'
      + '<button type="button" class="app-today" data-go="calendar"><b>' + esc(d.todayCount == null ? '…' : d.todayCount) + '</b><span>'
      + esc(t(ES, 'salidas hoy', 'departures today') + (d.todayPax ? ' · ' + d.todayPax + t(ES, ' pasajeros', ' guests') : '')) + '</span></button>'
      + '<div class="app-tiles">'
      + tile('bookings', d.monthCount == null ? '…' : d.monthCount, t(ES, 'Reservas este mes', 'Bookings this month'))
      + tile('messages', d.unread == null ? '…' : d.unread, t(ES, 'Mensajes sin leer', 'Unread messages'), d.unread > 0)
      + tile('bookings', d.dueCents == null ? '…' : money(d.dueCents), t(ES, 'Saldo por cobrar', 'Balance to collect'))
      + tile('finance', d.soldCents == null ? '…' : money(d.soldCents), t(ES, 'Vendido este mes', 'Sold this month'))
      + '</div>'
      + '<div class="app-sec">' + t(ES, 'Próximas salidas', 'Upcoming departures') + '</div>'
      + (d.upcoming == null ? '<div class="dash-empty">' + t(ES, 'Cargando…', 'Loading…') + '</div>'
        : !up.length ? '<div class="dash-empty">' + t(ES, 'No hay salidas próximas.', 'No upcoming departures.') + '</div>'
          : up.map(function (b, i) {
            var dm = dayMonth(b.booking_date, ES);
            return '<button type="button" class="app-item" data-up="' + i + '"><span class="app-date"><b>' + esc(dm.d) + '</b><i>' + esc(dm.m) + '</i></span>'
              + '<span class="app-item-tx"><b>' + esc((b.customer_name || '—') + ' · ' + pax(b.guests, ES)) + '</b><span>' + esc(b.tour_name || '') + '</span></span></button>';
          }).join(''))
      + '</div>';
  }

  function qs(o) { return Object.keys(o).map(function (k) { return encodeURIComponent(k) + '=' + encodeURIComponent(o[k]); }).join('&'); }
  /* Junta los datos del Inicio con las mismas rutas que ya usa el Dashboard. */
  function loadHome(ctx) {
    var now = new Date(), today = ymd(now);
    var m0 = ymd(new Date(now.getFullYear(), now.getMonth(), 1)), m1 = ymd(new Date(now.getFullYear(), now.getMonth() + 1, 0));
    function bookings(p) {
      return ctx.apiGet('/api/admin-bookings?' + qs(Object.assign({ request_type: 'booking' }, p))).then(function (r) {
        if (r.status === 401 && ctx.onUnauthorized) ctx.onUnauthorized();
        return (r.ok && r.data) || {};
      }).catch(function () { return {}; });
    }
    function notCancelled(list) { return (list || []).filter(function (b) { return b.booking_status !== 'cancelled'; }); }
    return Promise.all([
      bookings({ date_from: today, date_to: today, limit: 100 }),
      bookings({ date_from: m0, date_to: m1, limit: 1 }),
      ctx.apiGet('/api/admin-contact-messages?status=new&limit=1').then(function (r) { return (r.ok && r.data && r.data.counts && r.data.counts.new) || 0; }).catch(function () { return 0; }),
      bookings({ payment_status: 'deposit_paid', limit: 100 }),
      ctx.apiGet('/api/admin-finance-summary?' + qs({ date_from: m0, date_to: m1 })).then(function (r) { return (r.ok && r.data && r.data.revenue && r.data.revenue.total) || 0; }).catch(function () { return 0; }),
      bookings({ date_from: today, sort: 'booking_date_asc', limit: 8 })
    ]).then(function (res) {
      var todayList = notCancelled(res[0].bookings);
      return {
        todayCount: todayList.length,
        todayPax: todayList.reduce(function (s, b) { return s + (Number(b.guests) || 0); }, 0),
        monthCount: (res[1].pagination && res[1].pagination.total) || 0,
        unread: res[2],
        dueCents: notCancelled(res[3].bookings).reduce(function (s, b) { return s + (Number(b.balance_cents) || 0); }, 0),
        soldCents: res[4],
        upcoming: notCancelled(res[5].bookings).slice(0, 5)
      };
    });
  }
  /* ctx: { ES, name, apiGet, onUnauthorized, go(id), openBooking(b) } */
  function buildHome(ctx) {
    var ES = ctx.ES, box = document.createElement('div');
    var dateLabel = ''; try { dateLabel = new Date().toLocaleDateString(ES ? 'es-ES' : 'en-US', { weekday: 'long', day: 'numeric', month: 'long' }); } catch (e) { }
    dateLabel = dateLabel.charAt(0).toUpperCase() + dateLabel.slice(1);
    var data = { dateLabel: dateLabel, name: String(ctx.name || '').split(' ')[0] };
    function paint() {
      box.innerHTML = homeHtml(data, ES);
      Array.prototype.forEach.call(box.querySelectorAll('[data-go]'), function (b) { b.addEventListener('click', function () { ctx.go(b.getAttribute('data-go')); }); });
      Array.prototype.forEach.call(box.querySelectorAll('[data-up]'), function (b) { b.addEventListener('click', function () { ctx.openBooking(data.upcoming[+b.getAttribute('data-up')]); }); });
    }
    paint();
    loadHome(ctx).then(function (d) { Object.assign(data, d); paint(); });
    return box;
  }

  /* "Más": lista de botones grandes con el resto de pantallas. */
  function buildMore(items, go, ES) {
    var box = document.createElement('div'); box.className = 'app-more';
    items.forEach(function (p) {
      var b = document.createElement('button');
      b.type = 'button'; b.className = 'app-more-it';
      b.innerHTML = '<span>' + esc(p.id === 'dashboard' ? t(ES, 'Resumen completo', 'Full dashboard') : p.label) + '</span><b>›</b>';
      b.addEventListener('click', function () { go(p.id); });
      box.appendChild(b);
    });
    return box;
  }

  root.GHAAdminApp = {
    esc: esc, isMobile: isMobile, tabsFor: tabsFor, moreItems: moreItems, tabBarHtml: tabBarHtml,
    statusOf: statusOf, money: money, bookingCardHtml: bookingCardHtml, bookingCard: bookingCard,
    detailHeadHtml: detailHeadHtml, chipDefs: chipDefs, chipsEl: chipsEl,
    homeHtml: homeHtml, loadHome: loadHome, buildHome: buildHome, buildMore: buildMore
  };
})(typeof window !== 'undefined' ? window : this);
