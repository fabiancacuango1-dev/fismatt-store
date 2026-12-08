/* FISMATT · SAI — la tienda: arma la cotización y el pedido.

   Todo ocurre en el navegador del visitante. No hay servidor: lo que escribe
   (nombre, institución) no se envía a ningún sitio hasta que él mismo pulsa
   «Enviar pedido por el chat» o «Enviar por correo».

   Planes (08/12/2026): Básico, Pro y Premium, anual o mensual, más módulos
   sueltos a $15 al año (solo anual, también con plan mensual). Los precios se leen de la propia página
   (data-precio = anual, data-precio-mes = mensual). Las otras herramientas
   FISMATT son siempre anuales. */
(function () {
    'use strict';

    var CLAVE = 'sai_cotizacion_v2';
    var CORREO = 'rectores_federal09@icloud.com';

    var raiz = document.getElementById('tienda');
    if (!raiz) return;

    // Lo que cada plan ya trae: esos módulos no se cobran aparte.
    var INCLUIDOS = {
        basico: [],
        pro: ['familia'],
        premium: ['familia', 'planificaciones']
    };
    var NOTAS = {
        basico: 'Incluye una computadora con Windows o Mac: estudiantes, asistencia, calificaciones, informes y actas.',
        pro: 'Incluye además el celular (Android o iPhone), SAI Familia y un módulo de autoridad a elegir: díganos cuál al enviar el pedido.',
        premium: 'Incluye además una segunda computadora, Planificaciones, la extensión SAI Notas y un módulo de autoridad a elegir.'
    };

    // ── Catálogo, leído del HTML ────────────────────────────────────────
    var planes = {};
    raiz.querySelectorAll('input[name="plan"]').forEach(function (r) {
        planes[r.value] = {
            nombre: r.dataset.nombre,
            anio: parseFloat(r.dataset.precio),
            mes: parseFloat(r.dataset.precioMes)
        };
    });
    var articulos = {};
    raiz.querySelectorAll('[data-item]').forEach(function (el) {
        articulos[el.dataset.item] = {
            nombre: el.dataset.nombre,
            anio: parseFloat(el.dataset.precio),
            mes: el.dataset.precioMes ? parseFloat(el.dataset.precioMes) : null,
            sigue: el.dataset.periodo === 'plan',   // módulo: se paga igual que el plan
            el: el
        };
    });

    // ── Estado ──────────────────────────────────────────────────────────
    var estado = { plan: 'pro', periodo: 'anio', docentes: 1, items: {}, pago: 'Transferencia bancaria' };
    try {
        var g = JSON.parse(localStorage.getItem(CLAVE) || 'null');
        if (g && typeof g === 'object') {
            if (planes[g.plan]) estado.plan = g.plan;
            if (g.periodo === 'mes' || g.periodo === 'anio') estado.periodo = g.periodo;
            if (g.docentes >= 0) estado.docentes = Math.min(999, g.docentes | 0);
            for (var k in (g.items || {})) if (articulos[k]) estado.items[k] = Math.min(999, g.items[k] | 0);
            if (g.pago) estado.pago = String(g.pago);
        }
    } catch (e) { /* estado por defecto */ }

    // Desde Precios: tienda.html?plan=pro&periodo=mes
    try {
        var q = new URLSearchParams(location.search);
        var pl = q.get('plan'), pe = q.get('periodo');
        if (pl && planes[pl]) { estado.plan = pl; if (estado.docentes < 1) estado.docentes = 1; }
        if (pe === 'mes' || pe === 'anio') estado.periodo = pe;
    } catch (e) { /* navegador sin URLSearchParams */ }

    function guardar() {
        try { localStorage.setItem(CLAVE, JSON.stringify(estado)); } catch (e) { /* modo privado */ }
    }

    // ── Dinero ──────────────────────────────────────────────────────────
    function usd(v) {
        var r = Math.round(v * 100) / 100;
        return '$' + (r % 1 === 0 ? String(r) : r.toFixed(2).replace('.', ','));
    }
    function sufijo(periodo) { return periodo === 'mes' ? ' al mes' : ' al año'; }
    function incluido(id) { return INCLUIDOS[estado.plan].indexOf(id) >= 0; }

    // ── Cálculo ─────────────────────────────────────────────────────────
    function lineas() {
        var out = [];
        if (estado.docentes > 0) {
            var p = planes[estado.plan];
            var u = estado.periodo === 'mes' ? p.mes : p.anio;
            out.push({ cant: estado.docentes, nombre: 'Sistema Académico SAI — ' + p.nombre,
                       unit: u, periodo: estado.periodo === 'mes' ? 'mes' : 'año', total: u * estado.docentes });
        }
        Object.keys(articulos).forEach(function (id) {
            var n = estado.items[id] | 0;
            if (n <= 0) return;
            var a = articulos[id];
            if (a.sigue && incluido(id)) return;
            var mensual = a.sigue && estado.periodo === 'mes' && a.mes != null;
            var u = mensual ? a.mes : a.anio;
            out.push({ cant: n, nombre: a.nombre, unit: u, periodo: mensual ? 'mes' : 'año', total: u * n });
        });
        return out;
    }
    function totales(ls) {
        var t = { hoy: 0, anual: 0, mensual: 0 };
        ls.forEach(function (l) {
            t.hoy += l.total;
            if (l.periodo === 'año') t.anual += l.total; else t.mensual += l.total;
        });
        return t;
    }

    // ── Texto del pedido ────────────────────────────────────────────────
    function cliente() {
        var v = function (id) { var e = document.getElementById(id); return e ? e.value.trim() : ''; };
        return { nombre: v('c-nombre'), institucion: v('c-institucion'), ciudad: v('c-ciudad') };
    }
    function textoPedido() {
        var ls = lineas(), t = totales(ls), c = cliente();
        var m = ['Hola, quiero hacer este pedido en FISMATT:', ''];
        ls.forEach(function (l) {
            m.push('• ' + l.cant + ' × ' + l.nombre + ': ' + usd(l.total) + sufijo(l.periodo));
        });
        m.push('', 'Total a pagar ahora: ' + usd(t.hoy) + ' USD', 'Forma de pago: ' + estado.pago);
        if (estado.plan !== 'basico') m.push('Módulo de autoridad incluido: (Inspección, Vicerrectorado, Rectorado, Secretaría o DECE)');
        if (c.nombre || c.institucion || c.ciudad) {
            m.push('');
            if (c.nombre) m.push('Nombre: ' + c.nombre);
            if (c.institucion) m.push('Institución: ' + c.institucion);
            if (c.ciudad) m.push('Ciudad: ' + c.ciudad);
        }
        return m.join('\n');
    }

    // ── Pintar ──────────────────────────────────────────────────────────
    var elLineas = document.getElementById('r-lineas');
    var elVacio = document.getElementById('r-vacio');
    var elTotal = document.getElementById('r-total');
    var elRenueva = document.getElementById('r-renueva');
    var elInst = document.getElementById('r-institucion');
    var elNota = document.getElementById('pl-nota');
    var btnChat = document.getElementById('b-chat');
    var btnCorreo = document.getElementById('b-correo');
    var btnPdf = document.getElementById('b-pdf');
    var insignia = document.querySelector('.btn-carrito .n');

    function pintar() {
        var mes = estado.periodo === 'mes';
        var base = raiz.querySelector('[data-base]');
        base.querySelector('output').textContent = estado.docentes;
        base.classList.toggle('en', estado.docentes > 0);
        raiz.querySelectorAll('input[name="plan"]').forEach(function (r) {
            r.checked = (r.value === estado.plan);
            var lab = r.closest('label');
            lab.querySelector('[data-pr-plan]').textContent = usd(mes ? planes[r.value].mes : planes[r.value].anio);
            lab.querySelector('[data-pr-per]').textContent = mes ? '/mes' : '/año';
        });
        raiz.querySelectorAll('input[name="periodo"]').forEach(function (r) { r.checked = (r.value === estado.periodo); });
        if (elNota) elNota.textContent = NOTAS[estado.plan];

        Object.keys(articulos).forEach(function (id) {
            var a = articulos[id], n = estado.items[id] | 0, inc = a.sigue && incluido(id);
            a.el.querySelector('output').textContent = n;
            a.el.classList.toggle('en', n > 0 && !inc);
            a.el.classList.toggle('incluido', inc);
            var badge = a.el.querySelector('.incl'), cant = a.el.querySelector('.cant'), ct = a.el.querySelector('.cant-t');
            if (badge) badge.hidden = !inc;
            if (cant) cant.hidden = inc;
            if (ct) ct.hidden = inc;
            var pr = a.el.querySelector('[data-pr-modulo]');
            if (pr) pr.innerHTML = usd(a.anio) + '<small>al año, c/u</small>';
        });
        document.querySelectorAll('input[name="pago"]').forEach(function (r) { r.checked = (r.value === estado.pago); });

        var ls = lineas(), t = totales(ls), vacio = ls.length === 0;
        elLineas.innerHTML = '';
        ls.forEach(function (l) {
            var li = document.createElement('li');
            var s = document.createElement('span');
            s.textContent = l.cant + ' × ' + l.nombre;
            var b = document.createElement('b');
            b.textContent = usd(l.total) + (l.periodo === 'mes' ? '/mes' : '/año');
            li.appendChild(s); li.appendChild(b);
            elLineas.appendChild(li);
        });
        elVacio.hidden = !vacio;
        elTotal.textContent = usd(t.hoy);
        var t2 = document.getElementById('r-total-2');
        if (t2) t2.textContent = usd(t.hoy);

        var ren = [];
        if (t.anual > 0) ren.push(usd(t.anual) + ' al año');
        if (t.mensual > 0) ren.push(usd(t.mensual) + ' al mes');
        elRenueva.textContent = ren.length ? 'Después se renueva: ' + ren.join(' y ') + '.' : '';
        elInst.hidden = estado.docentes < 5;

        btnCorreo.href = 'mailto:' + CORREO + '?subject=' + encodeURIComponent('Pedido FISMATT') + '&body=' + encodeURIComponent(textoPedido());
        [btnChat, btnCorreo, btnPdf].forEach(function (b) { b.setAttribute('aria-disabled', vacio ? 'true' : 'false'); });

        if (insignia) {
            var c = estado.docentes;
            for (var k in estado.items) c += estado.items[k] | 0;
            insignia.textContent = c > 0 ? c : '';
        }
        guardar();
    }

    // ── Eventos ─────────────────────────────────────────────────────────
    raiz.addEventListener('click', function (ev) {
        var b = ev.target.closest('button[data-paso]');
        if (!b) return;
        var paso = parseInt(b.dataset.paso, 10);
        var cont = b.closest('[data-base], [data-item]');
        if (cont.hasAttribute('data-base')) {
            estado.docentes = Math.max(0, Math.min(999, estado.docentes + paso));
        } else {
            var id = cont.dataset.item;
            estado.items[id] = Math.max(0, Math.min(999, (estado.items[id] | 0) + paso));
        }
        pintar();
    });
    raiz.addEventListener('change', function (ev) {
        if (ev.target.name === 'plan') { estado.plan = ev.target.value; if (estado.docentes === 0) estado.docentes = 1; pintar(); }
        if (ev.target.name === 'periodo') { estado.periodo = ev.target.value; pintar(); }
    });
    document.addEventListener('change', function (ev) {
        if (ev.target.name === 'pago') { estado.pago = ev.target.value; pintar(); }
    });
    ['c-nombre', 'c-institucion', 'c-ciudad'].forEach(function (id) {
        var e = document.getElementById(id);
        if (e) e.addEventListener('input', pintar);
    });

    // ── Enviar el pedido por el chat de la página ───────────────────────
    btnChat.addEventListener('click', function (ev) {
        ev.preventDefault();
        if (!lineas().length) return;
        if (window.FismattAbrirChat) window.FismattAbrirChat(textoPedido());
        else location.href = btnCorreo.href;
    });

    // ── Cotización para imprimir o guardar como PDF ─────────────────────
    btnPdf.addEventListener('click', function (ev) {
        ev.preventDefault();
        var ls = lineas();
        if (!ls.length) return;
        var t = totales(ls), c = cliente(), d = new Date();
        var dos = function (x) { return (x < 10 ? '0' : '') + x; };
        var num = 'COT-' + d.getFullYear() + dos(d.getMonth() + 1) + dos(d.getDate()) + '-' + dos(d.getHours()) + dos(d.getMinutes());
        var fecha = d.toLocaleDateString('es-EC', { day: 'numeric', month: 'long', year: 'numeric' });
        var esc = function (s) { var x = document.createElement('i'); x.textContent = s; return x.innerHTML; };

        var filas = ls.map(function (l) {
            return '<tr><td>' + l.cant + '</td><td>' + esc(l.nombre) + '</td><td class="der">' + usd(l.unit) +
                   esc(sufijo(l.periodo)) + '</td><td class="der">' + usd(l.total) + '</td></tr>';
        }).join('');
        var ren = [];
        if (t.anual > 0) ren.push(usd(t.anual) + ' al año');
        if (t.mensual > 0) ren.push(usd(t.mensual) + ' al mes');

        document.getElementById('cotizacion').innerHTML =
            '<div class="mem"><div><h1>FISMATT</h1><div class="ch">Sistemas Educativos · fis-matt.com<br>' + CORREO + '</div></div>' +
            '<div class="ch" style="text-align:right"><b>Cotización ' + num + '</b><br>' + esc(fecha) + '<br>Válida por 15 días</div></div>' +
            (c.nombre || c.institucion || c.ciudad
                ? '<p class="ch"><b>Para:</b> ' + esc([c.nombre, c.institucion, c.ciudad].filter(Boolean).join(' · ')) + '</p>' : '') +
            '<table><thead><tr><th>Cant.</th><th>Descripción</th><th class="der">Precio</th><th class="der">Importe</th></tr></thead><tbody>' +
            filas + '<tr class="tot"><td colspan="3">Total a pagar ahora (USD)</td><td class="der">' + usd(t.hoy) + '</td></tr></tbody></table>' +
            (ren.length ? '<p class="ch">Renovación posterior: ' + ren.join(' y ') + '.</p>' : '') +
            '<p class="ch">' + esc(NOTAS[estado.plan]) + '</p>' +
            '<p class="ch" style="margin-top:5mm"><b>Formas de pago:</b> transferencia bancaria, depósito o efectivo, tarjeta o PayPal. ' +
            'Al confirmar el pedido por el chat de fis-matt.com o por correo le enviamos los datos para pagar; con el comprobante recibe ' +
            'su clave de licencia y la guía de instalación.</p>' +
            '<p class="ch">Precios individuales, por docente. Para instituciones preparamos una propuesta según el número de docentes.</p>';
        window.print();
    });

    pintar();
})();
