/* FISMATT · SAI — motor de las simulaciones de módulos y productos (22/12/2026).
   ────────────────────────────────────────────────────────────────────────
   En la página:  <figure class="esc" data-escena="estudiantes"></figure>
   En el guion:   Escenas.estudiantes = { html: '…', guion: async function (h) { … } }

   · Se mueve UNA sola a la vez: la más centrada en la pantalla.
   · Cada una tiene su botón de pausa. Con «reducir movimiento» no arranca
     ninguna y se ve directamente el resultado final.
   · El texto de la página no depende de esto: sin este archivo se lee igual. */
(function () {
    'use strict';
    var quieto = matchMedia('(prefers-reduced-motion: reduce)').matches;
    var CURVA = 'cubic-bezier(.3,.7,.2,1)', todas = [], actual = null;
    window.Escenas = window.Escenas || {};

    function centro(el, base) {
        var a = el.getBoundingClientRect(), b = base.getBoundingClientRect();
        return { x: a.left - b.left + a.width / 2, y: a.top - b.top + a.height / 2 };
    }
    function sinCorte(e) { if (e !== 'corte') throw e; }

    function Escena(fig, def) {
        var yo = this;
        this.fig = fig; this.def = def; this.vez = 0; this.activa = false; this.quiere = !quieto;
        this.op = def.opciones ? def.opciones[0][1] : null;
        fig.innerHTML = '<div class="esc-mesa" aria-hidden="true"><div class="esc-lienzo"></div><div class="esc-capa"></div>' +
            '<svg class="esc-cursor" viewBox="0 0 30 30"><path d="M6 3v20l5.4-4.8 3.5 8 3.7-1.6-3.5-7.8H22z"/></svg></div>' +
            '<figcaption><p class="esc-di"></p><div class="esc-ctl"></div></figcaption>';
        this.mesa = fig.querySelector('.esc-mesa'); this.lienzo = fig.querySelector('.esc-lienzo');
        this.capa = fig.querySelector('.esc-capa'); this.cursor = fig.querySelector('.esc-cursor'); this.texto = fig.querySelector('.esc-di');
        var ctl = fig.querySelector('.esc-ctl');
        (def.opciones || []).forEach(function (o) {
            var b = document.createElement('button'); b.type = 'button'; b.className = 'esc-op'; b.textContent = o[0];
            b.setAttribute('aria-pressed', String(o[1] === yo.op));
            b.addEventListener('click', function () {
                yo.op = o[1];
                [].forEach.call(ctl.querySelectorAll('.esc-op'), function (x) { x.setAttribute('aria-pressed', String(x === b)); });
                yo.parar(); if (quieto) return yo.final();
                yo.quiere = true; tomar(yo);
            });
            ctl.appendChild(b);
        });
        this.boton = document.createElement('button'); this.boton.type = 'button'; this.boton.className = 'esc-pausa'; ctl.appendChild(this.boton);
        this.boton.addEventListener('click', function () {
            if (yo.activa) { yo.quiere = false; yo.parar(); if (actual === yo) actual = null; } else { yo.quiere = true; tomar(yo); }
        });
        this.rotular(); this.poner();
        if (quieto) this.final();
    }
    Escena.prototype.rotular = function () {
        var que = this.activa ? 'Pausar' : 'Ver';
        this.boton.textContent = que;
        this.boton.setAttribute('aria-label', que + ' la simulación. ' + (this.fig.getAttribute('aria-label') || ''));
    };
    Escena.prototype.poner = function () {
        this.lienzo.innerHTML = typeof this.def.html === 'function' ? this.def.html(this.op) : this.def.html;
        this.capa.textContent = ''; this.donde = null; this.cursor.style.opacity = 0;
        this.texto.textContent = this.def.inicio || '';
    };
    // Lo que usa cada guion. Con «directo» no hay esperas: se llega al final de una.
    Escena.prototype.manos = function (directo) {
        var s = this, yo = ++s.vez, h = { op: s.op, directo: directo };
        function sigue() { if (yo !== s.vez) throw 'corte'; }
        function el(x) { return typeof x === 'string' ? s.lienzo.querySelector(x) : x; }
        h.$ = el;
        h.$$ = function (x) { return [].slice.call(s.lienzo.querySelectorAll(x)); };
        h.e = function (ms) { return directo ? Promise.resolve() : new Promise(function (r) { setTimeout(r, ms); }).then(sigue); };
        h.di = function (t) { s.texto.textContent = t; };
        h.pon = function (x, t) { el(x).textContent = t; };
        h.ya = async function (x, cada, clase) {
            var l = typeof x === 'string' ? h.$$(x) : [].concat(x);
            for (var i = 0; i < l.length; i++) { l[i].classList.add(clase || 'ya'); if (cada) await h.e(cada); }
        };
        h.late = function (x) {
            x = el(x);
            if (!directo && x.animate) x.animate([{ transform: 'scale(1)' }, { transform: 'scale(1.18)' }, { transform: 'scale(1)' }], { duration: 400, easing: 'ease-out' });
        };
        h.ir = async function (x) {
            if (directo) return;
            var p = centro(el(x), s.mesa), d = s.donde || { x: s.mesa.clientWidth * .6, y: s.mesa.clientHeight * .85 };
            var ms = Math.max(360, Math.min(850, Math.hypot(p.x - d.x, p.y - d.y) * 2.2));
            s.donde = p; s.cursor.style.opacity = 1;
            s.cursor.animate([{ transform: 'translate(' + d.x + 'px,' + d.y + 'px)' }, { transform: 'translate(' + p.x + 'px,' + p.y + 'px)' }], { duration: ms, easing: CURVA, fill: 'forwards' });
            await h.e(ms + 60);
        };
        h.clic = async function (x) {
            x = el(x); await h.ir(x); if (directo) return;
            var o = document.createElement('i'); o.className = 'esc-onda'; o.style.left = s.donde.x + 'px'; o.style.top = s.donde.y + 'px'; s.capa.appendChild(o);
            x.classList.add('hunde'); await h.e(150); x.classList.remove('hunde'); await h.e(90);
        };
        h.suelta = function () { s.cursor.style.opacity = 0; };
        h.teclea = async function (x, t, ms) {
            x = el(x); if (directo) { x.textContent = t; return; }
            x.classList.add('escribe');
            for (var i = 1; i <= t.length; i++) { x.textContent = t.slice(0, i); await h.e(ms || 55); }
            x.classList.remove('escribe');
        };
        // Una ficha vuela en arco de un sitio a otro.
        h.vuela = async function (de, a, t, clase, ms) {
            if (directo) return;
            var f = document.createElement('span'), p = centro(el(de), s.mesa), q = centro(el(a), s.mesa), alto = Math.min(56, Math.abs(q.x - p.x) * .16 + 14), c = [];
            ms = ms || 700; f.className = 'esc-vuela ' + (clase || ''); f.textContent = t; s.capa.appendChild(f);
            for (var i = 0; i <= 10; i++) {
                var k = i / 10;
                c.push({ opacity: 1, transform: 'translate(' + (p.x + (q.x - p.x) * k) + 'px,' + (p.y + (q.y - p.y) * k - Math.sin(Math.PI * k) * alto) + 'px) translate(-50%,-50%)' });
            }
            f.animate(c, { duration: ms, easing: 'cubic-bezier(.45,.05,.3,1)' });
            await h.e(ms - 20);
        };
        h.cuenta = async function (x, hasta, dec) {
            var n = directo ? 1 : 14; x = el(x);
            for (var i = 1; i <= n; i++) { x.textContent = (hasta * i / n).toFixed(dec || 0).replace('.', ','); await h.e(36); }
        };
        return h;
    };
    Escena.prototype.correr = function () {
        if (this.activa) return;
        var s = this; this.activa = true; this.rotular();
        var h = this.manos(false);
        (async function () {
            for (;;) { s.poner(); await h.e(350); await s.def.guion(h); await h.e(s.def.fin || 3200); }
        })().catch(sinCorte);
    };
    Escena.prototype.parar = function () { if (!this.activa) return; this.activa = false; this.vez++; this.cursor.style.opacity = 0; this.rotular(); };
    Escena.prototype.final = function () { this.poner(); this.def.guion(this.manos(true)).catch(sinCorte); };

    // ── Quién se mueve: la más centrada, y no cambia mientras siga a la vista ──
    function parte(s) {
        var r = s.mesa.getBoundingClientRect(); if (!r.height) return 0;
        return Math.max(0, Math.min(r.bottom, innerHeight) - Math.max(r.top, 60)) / Math.min(r.height, innerHeight - 60);
    }
    function soltar() { if (actual) { actual.parar(); actual = null; } }
    function tomar(s) { if (actual !== s) soltar(); actual = s; s.correr(); }
    function elegir() {
        if (document.hidden) return soltar();
        if (actual && actual.activa && parte(actual) >= .55) return;
        var mejor = null, d = 1e9;
        todas.forEach(function (s) {
            if (!s.quiere || parte(s) < .6) return;
            var r = s.mesa.getBoundingClientRect(), x = Math.abs((r.top + r.bottom) / 2 - innerHeight / 2);
            if (x < d) { d = x; mejor = s; }
        });
        if (mejor) tomar(mejor); else if (actual && parte(actual) < .3) soltar();
    }
    var pend = false;
    function pedir() { if (pend) return; pend = true; setTimeout(function () { pend = false; elegir(); }, 120); }

    // La llama cada archivo de escenas cuando ya las definió.
    window.EscenasListas = function () {
        [].forEach.call(document.querySelectorAll('.esc[data-escena]'), function (f) {
            var d = window.Escenas[f.dataset.escena]; if (d && !f.firstChild) todas.push(new Escena(f, d));
        });
        addEventListener('scroll', pedir, { passive: true }); addEventListener('resize', pedir);
        document.addEventListener('visibilitychange', elegir); pedir();
    };
})();
