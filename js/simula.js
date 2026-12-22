/* FISMATT · SAI — las simulaciones de la portada (22/12/2026).
   ────────────────────────────────────────────────────────────────────────
   1. La hoja de notas se maneja sola hasta que el visitante la toca.
   2. Una nota viaja del docente al tutor, a las autoridades y a la familia.
   3. La asistencia pasa del celular a la computadora, con y sin WiFi.
   Reglas: cada una se mueve solo mientras está a la vista, se puede pausar, y
   con «reducir movimiento» no arranca sola. Sin este archivo la página se lee
   completa. Las cuentas salen de demo.js: ningún resultado está escrito a mano
   donde se pueda calcular. */
(function () {
    'use strict';
    var quieto = matchMedia('(prefers-reduced-motion: reduce)').matches;
    var $ = function (s, d) { return (d || document).querySelector(s); };
    var $$ = function (s, d) { return [].slice.call((d || document).querySelectorAll(s)); };
    var CURVA = 'cubic-bezier(.3,.7,.2,1)';
    function f2(n) { return n.toFixed(2).replace('.', ','); }
    function pon(e, t) { if (e.textContent !== t) e.textContent = t; }

    // Un guion que se puede cortar: cada espera revisa si sigue vigente.
    function Guion() { this.n = 0; }
    Guion.prototype.empezar = function (fn) {
        var g = this, yo = ++g.n;
        function vive() { if (yo !== g.n) throw 'corte'; }
        function espera(ms) { return new Promise(function (r) { setTimeout(r, ms); }).then(vive); }
        fn(espera, vive).catch(function (e) { if (e !== 'corte') throw e; });
    };
    Guion.prototype.cortar = function () { this.n++; };

    // Arranca al verse, se detiene al salir de la vista o de la pestaña.
    function alVerse(caja, parte, entra, sale) {
        if (!('IntersectionObserver' in window)) return;
        var dentro = false, on = false;
        function decide() { var v = dentro && !document.hidden; if (v === on) return; on = v; (v ? entra : sale)(); }
        new IntersectionObserver(function (es) { dentro = es[es.length - 1].intersectionRatio >= parte; decide(); }, { threshold: [0, parte] }).observe(caja);
        document.addEventListener('visibilitychange', decide);
    }
    function centro(el, base) {
        var a = el.getBoundingClientRect(), b = base.getBoundingClientRect();
        if (!a.width) return { x: b.width / 2, y: b.height / 2 };
        return { x: a.left - b.left + a.width / 2, y: a.top - b.top + a.height / 2 };
    }
    // Una ficha vuela en arco de un punto a otro.
    function volar(ficha, a, b, ms) {
        var alto = Math.min(70, Math.abs(b.x - a.x) * .18 + 18), cuadros = [];
        for (var i = 0; i <= 12; i++) {
            var t = i / 12, x = a.x + (b.x - a.x) * t, y = a.y + (b.y - a.y) * t - Math.sin(Math.PI * t) * alto;
            cuadros.push({ transform: 'translate(' + x + 'px,' + y + 'px) translate(-50%,-50%) scale(' + (1 + Math.sin(Math.PI * t) * .35) + ')', opacity: 1 });
        }
        return ficha.animate(cuadros, { duration: ms, easing: 'cubic-bezier(.45,.05,.3,1)' });
    }
    function latir(e) { if (!quieto && e.animate) e.animate([{ transform: 'scale(1)' }, { transform: 'scale(1.28)' }, { transform: 'scale(1)' }], { duration: 420, easing: 'ease-out' }); }

    // ── 1. La hoja que se maneja sola ─────────────────────────────────────
    (function () {
        var D = window.SaiDemo, boton = $('#demo-play'); if (!D || !boton) return;
        var caja = D.caja, cursor = $('.cursor', caja), g = new Guion(), activa = false, quiere = !quieto, donde = null, escena = 0;

        function ir(el, espera) {
            var p = centro(el, caja), de = donde || { x: caja.clientWidth * .55, y: 260 };
            donde = p;
            var d = Math.hypot(p.x - de.x, p.y - de.y), ms = Math.max(380, Math.min(950, d * 2.1));
            cursor.style.opacity = 1;
            cursor.animate([{ transform: 'translate(' + de.x + 'px,' + de.y + 'px)' }, { transform: 'translate(' + p.x + 'px,' + p.y + 'px)' }], { duration: ms, easing: CURVA, fill: 'forwards' });
            return espera(ms + 60);
        }
        function clic(espera) {
            var o = document.createElement('i'); o.className = 'onda'; o.style.left = donde.x + 'px'; o.style.top = donde.y + 'px'; caja.appendChild(o);
            setTimeout(function () { o.remove(); }, 520);
            return espera(170);
        }
        // Solo se nota en el celular (ver simula.css): sube el informe y lo devuelve.
        async function asomar(espera, antes, dura) {
            await espera(antes); caja.classList.add('asoma'); await espera(dura); caja.classList.remove('asoma'); await espera(650);
        }
        function boton2(texto, dentro) { return $$('button', dentro).filter(function (b) { return b.textContent === texto; })[0]; }

        var escenas = [
            async function (espera) {
                D.ver('numeros', true); D.decir('A Kevin le falta el examen.');
                await espera(1100);
                var c = $('.elegida .vacia', caja);
                await ir(c, espera); await clic(espera);
                D.decir('El docente escribe la calificación…'); c.classList.add('escribe');
                for (var t of ['8', '8,', '8,5', '8,50']) { c.value = t; await espera(230); }
                c.classList.remove('escribe'); c.dispatchEvent(new Event('input')); c.dispatchEvent(new Event('blur'));
                latir($('.elegida td.dm-res', caja));
                D.decir('…y salen la nota, el nivel de logro y el informe para firmar.');
                await asomar(espera, 1300, 2300);
                var otra = $('tbody tr:last-child .dm-nom button', caja);
                await ir(otra, espera); await clic(espera); otra.click();
                D.decir('Si un estudiante baja de 7, el informe trae su alerta temprana.');
                await asomar(espera, 1000, 2500);
            },
            async function (espera) {
                var tab = $('[data-ver=palabras]', caja);
                await ir(tab, espera); await clic(espera); D.ver('palabras', true);
                D.decir('Cívica se califica con palabras.');
                await espera(1100);
                var ll = $$('.dm-llenar', caja)[1];
                await ir(ll, espera); await clic(espera); ll.click();
                D.decir('«Llenar» califica a todo el curso de una vez…');
                await espera(800);
                var op = boton2('Frecuentemente', D.menu);
                await ir(op, espera); await clic(espera); op.click();
                D.decir('…y cada resultado se actualiza solo.');
                await asomar(espera, 1500, 2300);
            },
            async function (espera) {
                var tab = $('[data-ver=letras]', caja);
                await ir(tab, espera); await clic(espera); D.ver('letras', true);
                D.decir('Preparatoria, con destrezas y letras.');
                await espera(1100);
                var c = $('.elegida .vacia', caja);
                await ir(c, espera); await clic(espera); c.click();
                await espera(700);
                var op = boton2('A+', D.menu);
                await ir(op, espera); await clic(espera); op.click();
                latir($('.elegida td.dm-res', caja));
                D.decir('Ahora le toca a usted: toque cualquier casilla.');
                await espera(3800);
            }
        ];
        function correr() {
            if (activa || !quiere) return;
            activa = true; caja.classList.add('sola'); D.piloto(true); rotular();
            g.empezar(async function (espera) {
                await espera(500);
                for (;;) { await escenas[escena](espera); escena = (escena + 1) % escenas.length; }
            });
        }
        function parar() {
            if (!activa) return;
            activa = false; g.cortar(); cursor.style.opacity = 0; donde = null;
            caja.classList.remove('sola', 'asoma'); $$('.escribe', caja).forEach(function (c) { c.classList.remove('escribe'); });
            D.piloto(false); rotular();
        }
        function rotular() { boton.textContent = activa ? 'Pausar la simulación' : 'Ver la simulación'; }
        // Al primer toque la hoja es del visitante: se corta ANTES de que su toque actúe.
        ['pointerdown', 'keydown'].forEach(function (t) {
            caja.addEventListener(t, function (e) { if (e.isTrusted && activa) { quiere = false; parar(); } }, true);
        });
        // Quien entra con el teclado tampoco compite con el cursor.
        caja.addEventListener('focusin', function () { if (activa && document.activeElement && caja.contains(document.activeElement)) { quiere = false; parar(); } });
        $$('a[data-probar]').forEach(function (a) { a.addEventListener('click', function () { quiere = false; parar(); }, true); });
        boton.hidden = false; rotular();
        boton.addEventListener('click', function () { if (activa) { quiere = false; parar(); } else { quiere = true; escena = 0; correr(); } });
        alVerse(caja, .35, correr, parar);
    })();

    // ── 2. El viaje de una nota ───────────────────────────────────────────
    (function () {
        var caja = $('#viaje'), D = window.SaiDemo; if (!caja || !D) return;
        var C = D.cuentas, mesa = $('.sim-mesa', caja), ficha = $('.sim-ficha', mesa), boton = $('#viaje-play');
        var paneles = $$('.sim-panel', mesa), pasos = $$('[data-paso]', caja), g = new Guion();
        var activa = false, quiere = !quieto, paso = 0;   // paso = escena en curso, no el panel a la vista
        var KEVIN = C.nota([6.8, 7.3, 7.5], 7, 8.5);
        var curso = [['Naranjo C.', 9.2, 9.4, 9.1, 9.35], ['Morocho K.', 8.1, 7.9, 8.4, KEVIN], ['Paguay B.', 7.4, 7.1, 7.6, 5.86]];
        var materias = ['Ciencias', 'Lengua', 'Sociales', 'Matemática'];
        function media(l) { return C.promedio(l); }

        var cuerpo = $('.sp-sabana tbody', mesa);
        curso.forEach(function (f, i) {
            var tr = document.createElement('tr');
            tr.innerHTML = '<th>' + f[0] + '</th>' + [1, 2, 3].map(function (k) { return '<td>' + f2(f[k]) + '</td>'; }).join('') + '<td class="mat"></td><td class="pro"></td>';
            if (i === 1) tr.className = 'yo';
            cuerpo.appendChild(tr);
        });
        materias.forEach(function (m, k) {
            var v = media(curso.map(function (f) { return f[k + 1]; })), d = document.createElement('div');
            d.innerHTML = '<span>' + m + '</span><i><u style="--v:' + v * 10 + '%"></u></i><b>' + f2(v) + '</b>';
            $('.sp-barras', mesa).appendChild(d);
        });
        pon(ficha, f2(KEVIN));
        var ex = $('.sp-examen', mesa), nt = $('.sp-nota', mesa), red = $('.sp-red', mesa), pie = $('.sp-guardado', mesa),
            mat = $$('.mat', mesa), pro = $$('.pro', mesa), cuantas = $('.sp-cuantas', mesa), publicar = $('.sp-boton', mesa),
            barra = $('.sp-barras div:last-child', mesa), fam = $('.sp-fam', mesa), det = $('.sp-detalle', mesa);

        // Cada parte puede quedar «antes» o «después»: así se salta a cualquier paso.
        function docente(si) { pon(ex, si ? '8,50' : ''); ex.classList.toggle('vacio', !si); pon(nt, si ? f2(KEVIN) : '—'); pon(pie, si ? 'Enviado al tutor' : 'Falta el examen de Kevin'); enLinea(si); }
        function enLinea(si) { red.classList.toggle('si', si); pon(red, si ? 'Conectado' : 'Sin internet'); }
        function filaTutor(i, si) {
            var f = curso[i]; pon(mat[i], si ? f2(f[4]) : ''); mat[i].classList.toggle('baja', si && f[4] < 7);
            pon(pro[i], si ? f2(media(f.slice(1))) : '—'); if (si) { latir(mat[i]); }
        }
        function tutor(si) { [0, 1, 2].forEach(function (i) { filaTutor(i, si); }); pon(cuantas, si ? '4 de 4 asignaturas' : '3 de 4 asignaturas'); publicado(si); }
        function publicado(si) { publicar.classList.toggle('si', si); pon(publicar, si ? 'Boletín publicado' : 'Publicar boletín al portal'); }
        function autoridad(si) { barra.classList.toggle('sin', !si); }
        function familia(si) { pon(fam, si ? f2(KEVIN) : '—'); det.classList.toggle('si', si); }
        var partes = [docente, tutor, autoridad, familia];

        function mostrar(n) {
            paneles.forEach(function (p, i) { p.classList.toggle('activo', i === n); });
            pasos.forEach(function (b, i) { if (i === n) b.setAttribute('aria-current', 'step'); else b.removeAttribute('aria-current'); });
        }
        async function llevar(desde, n, hasta, espera) {
            var a = centro(desde, mesa); mostrar(n);
            await espera(60);
            volar(ficha, a, centro(hasta, mesa), 950);
            await espera(930);
        }
        var escenas = [
            async function (espera) {
                mostrar(0); await espera(1100);
                for (var t of ['8', '8,', '8,5', '8,50']) { pon(ex, t); await espera(240); }
                ex.classList.remove('vacio'); pon(nt, f2(KEVIN)); latir(nt); pon(pie, 'Guardado en su equipo');
                await espera(1700);
                enLinea(true); latir(red); await espera(900); pon(pie, 'Enviado al tutor'); await espera(400);
            },
            async function (espera) {
                await llevar(nt, 1, mat[1], espera); filaTutor(1, true); await espera(450);
                filaTutor(0, true); await espera(220); filaTutor(2, true); pon(cuantas, '4 de 4 asignaturas'); latir(cuantas);
                await espera(2300);
            },
            async function (espera) {
                await llevar(mat[1], 2, $('i', barra), espera); autoridad(true); await espera(2700);
            },
            async function (espera) {
                mostrar(1); await espera(700); publicar.classList.add('hunde'); await espera(260); publicar.classList.remove('hunde'); publicado(true); await espera(800);
                await llevar(publicar, 3, fam, espera); pon(fam, f2(KEVIN)); latir(fam); await espera(500); det.classList.add('si'); await espera(4200);
            }
        ];
        function preparar(n) { partes.forEach(function (p, i) { p(i < n); }); if (n === 3) publicado(false); }
        function correr(n) {
            activa = true; rotular(); preparar(n);
            g.empezar(async function (espera) {
                for (var k = n; ; k = (k + 1) % 4) { paso = k; if (k === 0) preparar(0); await escenas[k](espera); }
            });
        }
        function parar() { if (!activa) return; activa = false; g.cortar(); ficha.getAnimations().forEach(function (a) { a.cancel(); }); rotular(); }
        function rotular() { boton.textContent = activa ? 'Pausar' : 'Ver la simulación'; }
        function fijo(n) { parar(); partes.forEach(function (p, i) { p(i <= n); }); if (n < 3) publicado(false); mostrar(n); paso = n; }
        pasos.forEach(function (b, n) { b.addEventListener('click', function () { if (quieto) return fijo(n); parar(); quiere = true; mostrar(n); correr(n); }); });
        boton.hidden = false; rotular();
        boton.addEventListener('click', function () { if (activa) { quiere = false; parar(); } else { quiere = true; correr(paso); } });
        caja.classList.add('viva');
        fijo(quieto ? 3 : 0); if (!quieto) preparar(0);
        alVerse(mesa, .3, function () { if (quiere && !activa) correr(paso); }, parar);
    })();

    // ── 3. Asistencia: del celular a la computadora ───────────────────────
    (function () {
        var caja = $('#asistencia'); if (!caja) return;
        var ESTADOS = ['Presente', 'Atraso', 'Ausente'], CLASE = { 'Presente': 'bien', 'Atraso': 'media', 'Ausente': 'baja' };
        var nombres = ['Andrade Matías', 'Buenaño Emilia', 'Morocho Kevin', 'Naranjo Camila', 'Paguay Bryan'];
        var tel = nombres.map(function () { return -1; }), pc = tel.slice(), cola = [], conectado = true, tocado = false;
        var ul = $('ul', caja), tb = $('tbody', caja), wifi = $('.ls-wifi', caja), avisa = $('.ls-cola', caja), cuenta = $('.ls-cuenta', caja), g = new Guion();
        var botones = nombres.map(function (n, i) {
            var li = document.createElement('li'), b = document.createElement('button'); b.type = 'button';
            b.innerHTML = '<span>' + n + '</span><em></em>'; li.appendChild(b); ul.appendChild(li);
            b.addEventListener('click', function (e) { if (e.isTrusted) tocado = true, g.cortar(); marcar(i); });
            return b;
        });
        var celdas = nombres.map(function (n) {
            var tr = document.createElement('tr'); tr.innerHTML = '<th scope="row">' + n + '</th><td><em></em></td>'; tb.appendChild(tr); return $('em', tr);
        });
        function etiqueta(e, v) { pon(e, v < 0 ? 'Sin marcar' : ESTADOS[v]); e.className = v < 0 ? '' : CLASE[ESTADOS[v]]; }
        function pintar() {
            botones.forEach(function (b, i) { etiqueta($('em', b), tel[i]); b.classList.toggle('espera', cola.indexOf(i) >= 0); });
            celdas.forEach(function (c, i) { etiqueta(c, pc[i]); });
            var m = pc.filter(function (v) { return v >= 0; }).length;
            pon(cuenta, m + ' de ' + nombres.length + ' marcados');
            pon(avisa, cola.length ? cola.length + (cola.length === 1 ? ' marca espera' : ' marcas esperan') + ' en el celular' : 'Todo al día');
            caja.classList.toggle('sin-red', !conectado); wifi.setAttribute('aria-pressed', String(conectado));
            pon($('span', wifi), conectado ? 'WiFi conectada' : 'Sin WiFi');
        }
        function enviar(i) {
            var v = tel[i];
            function llega() { pc[i] = v; pintar(); latir(celdas[i]); }
            if (quieto || !caja.animate) return llega();
            var f = document.createElement('span'); f.className = 'sim-ficha ' + CLASE[ESTADOS[v]]; f.textContent = ESTADOS[v]; f.setAttribute('aria-hidden', 'true'); caja.appendChild(f);
            volar(f, centro($('em', botones[i]), caja), centro(celdas[i], caja), 720).onfinish = function () { f.remove(); llega(); };
        }
        function marcar(i) {
            tel[i] = (tel[i] + 1) % 3; if (!conectado && cola.indexOf(i) < 0) cola.push(i);
            pintar(); latir($('em', botones[i])); if (conectado) enviar(i);
        }
        function red(si) {
            conectado = si; var van = si ? cola.splice(0) : []; pintar();
            van.forEach(function (i, k) { if (quieto) enviar(i); else setTimeout(function () { enviar(i); }, 160 * k); });
        }
        wifi.addEventListener('click', function (e) { if (e.isTrusted) tocado = true, g.cortar(); red(!conectado); });
        caja.classList.add('viva'); pintar();
        // Una sola pasada de ejemplo; después, la hoja queda para el visitante.
        var hecho = false;
        alVerse(caja, .4, function () {
            if (quieto || tocado || hecho) return;
            g.empezar(async function (espera) {
                await espera(700); if (tel[0] < 0) marcar(0); await espera(850); if (tel[1] < 0) marcar(1); await espera(1300);
                red(false); await espera(900); if (tel[2] < 0) marcar(2); await espera(600); if (tel[3] < 0) marcar(3); await espera(1500);
                red(true); hecho = true;
            });
        }, function () { g.cortar(); if (!tocado && !conectado) red(true); });
    })();
})();
