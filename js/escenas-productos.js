/* FISMATT — simulaciones de las otras herramientas, los planes y la instalación
   (motor: escenas.js). Datos de ejemplo. El horario NO es un dibujo: cada vez se
   genera uno distinto y se comprueba que no quede ningún choque. */
(function () {
    'use strict';
    var E = window.Escenas;
    function f2(n) { return n.toFixed(2).replace('.', ','); }
    function vt(t, d, c, k) { return '<div class="vt ' + (k || '') + '"><div class="vt-cab"><b>' + t + '</b><i>' + (d || '') + '</i></div><div class="vt-c">' + c + '</div></div>'; }

    // ── Importador de Notas ───────────────────────────────────────────────
    // [como está en el archivo del docente, como está en el portal, número, cualitativa]
    var IMP = [
        [['matias andrade', 'ANDRADE LÓPEZ MATÍAS JOSÉ', 7.42, 'B+'], ['Buenaño, Emilia', 'BUENAÑO RUIZ EMILIA SOFÍA', 8.39, 'A-'], ['Kevin Morocho T.', 'MOROCHO TENE KEVIN DAVID', 7.36, 'B-'], ['NARANJO CAMILA', 'NARANJO PAZ CAMILA INÉS', 9.35, 'A+']],
        [['Paguay Brian', 'PAGUAY SISA BRYAN ALEXIS', 5.86, 'C+'], ['quishpe ana', 'QUISHPE LEMA ANA BELÉN', 8.1, 'A-'], ['Toapanta Luis M.', 'TOAPANTA CRUZ LUIS MIGUEL', 7.75, 'B+'], ['VEGA MIA', 'VEGA MORA MÍA VALENTINA', 9.02, 'A+']]
    ];
    E.importador = {
        inicio: 'Su archivo y el portal no escriben igual los nombres.', fin: 3600,
        opciones: [['Números', 'n'], ['Letras', 'l']],
        html: function (op) {
            return '<div class="impo">' + vt('notas_9A.xlsx', '8 notas', '<div class="fs">' + IMP[0].map(function (f) { return '<div class="f arch"><span>' + f[0] + '</span><b>' + (op === 'l' ? f[3] : f2(f[2])) + '</b></div>'; }).join('') + '</div>', 'v-arch') +
                vt('Portal docente', 'Página <span class="pg">1</span> de 2', '<div class="fs">' + IMP[0].map(function (f) { return '<div class="f por"><span>' + f[1] + '</span><s class="cx"></s></div>'; }).join('') + '</div>', 'v-por') +
                '<div class="impo-pie"><div class="bt">Ejecutar carga masiva</div><div class="prog"><u></u></div><b class="van"><span class="n">0</span> de 8 guardadas</b></div></div>';
        },
        guion: async function (h) {
            var hechas = 0, a = h.$$('.arch'), p = h.$$('.por'); await h.e(1100); await h.clic('.bt'); h.suelta(); h.$('.bt').classList.add('si');
            for (var g = 0; g < 2; g++) {
                if (g) {
                    h.di('Al terminar, pasa solo a la página siguiente.'); h.$('.impo').classList.add('gira'); await h.e(320); h.pon('.pg', '2');
                    IMP[1].forEach(function (f, i) {
                        a[i].className = 'f arch'; p[i].className = 'f por'; a[i].children[0].textContent = f[0]; a[i].children[1].textContent = h.op === 'l' ? f[3] : f2(f[2]);
                        p[i].children[0].textContent = f[1]; p[i].children[1].textContent = ''; p[i].children[1].className = 'cx';
                    });
                    h.$('.impo').classList.remove('gira'); await h.e(700);
                } else h.di('Empareja cada nombre, aunque esté al revés o sin tildes…');
                for (var i = 0; i < 4; i++) {
                    a[i].classList.add('par'); p[i].classList.add('par'); await h.e(g ? 130 : 330);
                    await h.vuela(a[i].children[1], p[i].children[1], a[i].children[1].textContent, '', g ? 380 : 620);
                    var c = p[i].children[1]; c.textContent = a[i].children[1].textContent; c.classList.add('ya'); a[i].classList.add('hecha');
                    hechas++; h.pon('.n', hechas); h.$('.prog u').style.width = hechas / 8 * 100 + '%'; await h.e(g ? 60 : 160);
                    if (!g && i === 1) h.di('…y escribe la nota en su casilla.');
                }
            }
            h.pon('.bt', 'Curso completo'); h.di('Todo el curso subido, sin copiar y pegar.');
        }
    };

    // ── EduHorarios: un generador de verdad, en pequeño ───────────────────
    var MAT = [['Leng', 'Salas', 6], ['Mate', 'Ortiz', 6], ['Nat', 'Vera', 4], ['Soc', 'Mena', 4], ['EF', 'Ruiz', 3], ['Ing', 'León', 2]];
    var CUR = ['8.º A', '9.º A', '10.º A'], HOR = ['07:15', '08:00', '08:45', '09:50', '10:35'], DIA = ['Lun', 'Mar', 'Mié', 'Jue', 'Vie'];
    function azar(n) { return Math.floor(Math.random() * n); }
    // t[curso][casilla] = asignatura; casilla = día * 5 + hora. ¿Está mal puesta?
    function malas(t, op) {
        var m = [];
        t.forEach(function (c, k) {
            c.forEach(function (a, s) {
                var mal = t.some(function (o, j) { return j !== k && o[s] === a; }), d = Math.floor(s / 5), rep = 0;
                for (var i = d * 5; i < d * 5 + 5; i++) if (c[i] === a) rep++;
                if (rep > 2) mal = true;
                if (op === 'v' && a === 3 && d === 4) mal = true;
                if (op === 'e' && a === 4 && s % 5 === 0) mal = true;
                if (mal) m.push([k, s]);
            });
        });
        return m;
    }
    function generar(op) {
        for (var intento = 0; intento < 60; intento++) {
            var t = CUR.map(function () {
                var l = []; MAT.forEach(function (m, i) { for (var k = 0; k < m[2]; k++) l.push(i); });
                for (var i = l.length - 1; i > 0; i--) { var j = azar(i + 1), x = l[i]; l[i] = l[j]; l[j] = x; }
                return l;
            });
            var pasos = [t.map(function (c) { return c.slice(); })], m = malas(t, op), v = 0;
            while (m.length && v++ < 400) {
                var q = m[azar(m.length)], c = t[q[0]], mejor = -1, val = 1e9;
                for (var s = 0; s < 25; s++) {
                    if (c[s] === c[q[1]]) continue;
                    var z = c[s]; c[s] = c[q[1]]; c[q[1]] = z;
                    var n = malas(t, op).length + Math.random() * .9;
                    z = c[s]; c[s] = c[q[1]]; c[q[1]] = z;
                    if (n < val) { val = n; mejor = s; }
                }
                if (Math.floor(val) <= m.length + (Math.random() < .12 ? 2 : 0)) {
                    var y = c[mejor]; c[mejor] = c[q[1]]; c[q[1]] = y; var antes = m.length; m = malas(t, op);
                    if (m.length < antes) pasos.push(t.map(function (r) { return r.slice(); }));
                }
            }
            if (!m.length) return pasos;
        }
        return null;
    }
    if (typeof module !== 'undefined') module.exports = { generar: generar, malas: malas, MAT: MAT };

    E.horario = {
        inicio: 'Tres cursos, seis docentes compartidos.', fin: 4200,
        opciones: [['Generar otro', 'n'], ['Mena no viene el viernes', 'v'], ['Ed. Física, nunca a primera hora', 'e']],
        html: vt('Horario', '<span class="est">Sin generar</span>', '<div class="pest">' + CUR.map(function (c, i) { return '<span' + (i ? '' : ' class="si"') + '>' + c + '</span>'; }).join('') + '<span class="doc">Docente</span></div><div class="cal"><b></b>' +
            DIA.map(function (d) { return '<b>' + d + '</b>'; }).join('') + HOR.map(function (h, p) {
                return (p === 3 ? '<em>Receso</em>' : '') + '<b>' + h + '</b>' + DIA.map(function (d, i) { return '<i data-s="' + (i * 5 + p) + '"></i>'; }).join('');
            }).join('') + '</div>'),
        guion: async function (h) {
            var pasos = generar(h.op), celdas = [], est = h.$('.est'), pest = h.$$('.pest span'); if (!pasos) return;
            h.$$('.cal i').forEach(function (c) { celdas[+c.dataset.s] = c; });
            function ver(t, k) {
                var m = malas(t, h.op), aqui = {}; m.forEach(function (x) { if (x[0] === k) aqui[x[1]] = 1; });
                celdas.forEach(function (c, s) { var a = t[k][s]; if (c.dataset.a !== String(a) && !h.directo && c.dataset.a) h.late(c); c.dataset.a = a; c.innerHTML = MAT[a][0] + '<small>' + MAT[a][1] + '</small>'; c.className = 'm' + a + (aqui[s] ? ' mal' : ''); });
                est.textContent = m.length ? m.length + ' choques' : 'Sin choques'; est.className = 'est ' + (m.length ? 'hay' : 'no');
            }
            function elige(i) { pest.forEach(function (p, j) { p.classList.toggle('si', i === j); }); }
            await h.e(900); h.di(h.op === 'v' ? 'Usted pone la regla: Mena no trabaja el viernes.' : h.op === 'e' ? 'Usted pone la regla: nada de Educación Física a primera hora.' : 'Primer intento: docentes en dos cursos a la misma hora.');
            ver(pasos[0], 0); await h.e(1700); h.di('El generador mueve clases hasta que no quede ni un choque…');
            var n = Math.min(9, pasos.length - 1);
            for (var i = 1; i <= n; i++) { ver(pasos[Math.round(i * (pasos.length - 1) / n)], 0); await h.e(430); }
            var t = pasos[pasos.length - 1]; h.late(est); await h.e(900);
            for (var k = 1; k < 3; k++) { await h.clic(pest[k]); elige(k); ver(t, k); await h.e(900); }
            h.di(h.op === 'v' ? '…y Mena queda libre el viernes, en los tres cursos.' : '…y cada docente ve su propio horario.');
            await h.clic(pest[3]); h.suelta(); elige(3); var a = h.op === 'v' ? 3 : h.op === 'e' ? 4 : 1; pest[3].textContent = MAT[a][1];
            celdas.forEach(function (c, s) { var cu = -1; t.forEach(function (r, j) { if (r[s] === a) cu = j; }); c.className = cu < 0 ? 'libre' : 'm' + a; c.innerHTML = cu < 0 ? '' : CUR[cu] + '<small>' + MAT[a][0] + '</small>'; });
        }
    };

    // ── Simulador Ser Maestro ─────────────────────────────────────────────
    E.simulador = {
        inicio: 'Las cuatro fases, como el día de la evaluación.',
        html: '<div class="simu"><div class="fases">' + ['Conocimientos', 'Socioemocional', 'Responsabilidad', 'Clase demo'].map(function (f, i) { return '<div class="fase"><i>' + (i + 1) + '</i><span>' + f + '</span></div>'; }).join('') + '</div>' +
            '<div class="cartas"><div class="ct1"><h6>Pregunta 12 de 99 <em class="rel">44:18</em></h6><p>¿Cuál es el 15 % de 80?</p><div class="ops"><span>10</span><span>12</span><span>15</span></div></div>' +
            '<div class="ct1"><h6>Autoinforme</h6><p>Mantengo la calma cuando algo sale mal en clase.</p><div class="lik"><span></span><span></span><span></span><span></span><span></span></div><small class="ext"><u>Nunca</u><u>Siempre</u></small></div>' +
            '<div class="ct1"><h6>Caso</h6><p>Un colega le pide cambiar una nota ya registrada. ¿Qué hace?</p><div class="ops col"><span>La cambia, por compañerismo</span><span>Sigue el procedimiento de rectificación</span></div></div>' +
            '<div class="ct1"><h6>Su clase, corregida por IA</h6><div class="vid"><u></u><b>mi_clase.mp4</b></div>' + [['Inicio y motivación', 3], ['Preguntas a los estudiantes', 4], ['Cierre y evaluación', 2]].map(function (r) { return '<div class="rub"><span>' + r[0] + '</span><i><u data-v="' + r[1] * 25 + '"></u></i><b>' + r[1] + '/4</b></div>'; }).join('') + '</div></div></div>',
        guion: async function (h) {
            var f = h.$$('.fase'), c = h.$$('.ct1');
            function va(i) { f.forEach(function (x, j) { x.className = 'fase' + (j < i ? ' hecha' : j === i ? ' si' : ''); }); c.forEach(function (x, j) { x.classList.toggle('ya', j === i); }); }
            va(0); await h.e(1100); await h.clic('.ct1:nth-child(1) .ops span:nth-child(2)'); h.$('.ct1:nth-child(1) .ops span:nth-child(2)').classList.add('ok'); h.di('Fase 1: las 99 preguntas, con el mismo tiempo.'); await h.e(1500);
            va(1); h.di('Fase 2: el autoinforme socioemocional.'); await h.e(900); await h.clic('.lik span:nth-child(4)'); h.$('.lik span:nth-child(4)').classList.add('ok'); await h.e(1200);
            va(2); h.di('Fase 3: casos de ética y normativa.'); await h.e(1200); await h.clic('.col span:nth-child(2)'); h.$('.col span:nth-child(2)').classList.add('ok'); await h.e(1400);
            va(3); h.suelta(); h.di('Fase 4: suba el video de su clase…'); h.$('.vid u').style.width = '100%'; await h.e(1500); h.di('…y la inteligencia artificial la corrige.');
            for (var r of h.$$('.rub')) { r.classList.add('ya'); var u = r.querySelector('u'); u.style.width = u.dataset.v + '%'; await h.e(520); }
        }
    };

    // ── Boletines Online ──────────────────────────────────────────────────
    var BOL = [['Matemática', 8.4], ['Lengua y Literatura', 9.1], ['Ciencias Naturales', 7.85], ['Estudios Sociales', 8.6]];
    E.boletin = {
        inicio: 'Entre desde el navegador y ponga las notas.',
        html: '<div class="inc bol">' + vt('Notas', 'Trimestre 1', '<div class="cam ya"><b>Estudiante</b><p class="v est-n"></p></div>' + BOL.map(function (b) { return '<div class="f"><span>' + b[0] + '</span><s class="cx"></s></div>'; }).join('') + '<div class="bt">Crear boletín</div>') +
            '<div class="pl hoja-b"><small>Unidad Educativa Los Andes</small><b>Boletín de calificaciones</b><h6>Naranjo Camila</h6>' + BOL.map(function (b) { return '<p><span>' + b[0] + '</span><span>' + f2(b[1]) + '</span></p>'; }).join('') + '<p class="tot"><span>Promedio</span><span>' + f2(Math.floor(BOL.reduce(function (a, b) { return a + b[1]; }, 0) / 4 * 100 + 1e-6) / 100) + '</span></p><em class="chip rojo ap">boletin.pdf</em></div></div>',
        guion: async function (h) {
            await h.e(600); await h.teclea('.est-n', 'Naranjo Camila', 55); var c = h.$$('.cx');
            for (var i = 0; i < 4; i++) { await h.e(230); c[i].textContent = f2(BOL[i][1]); c[i].classList.add('ya'); h.late(c[i]); }
            await h.e(500); await h.clic('.bt'); h.suelta(); h.$('.bt').classList.add('si'); h.$('.hoja-b').classList.add('ya'); h.di('El boletín se arma con la plantilla oficial…'); await h.e(1600);
            h.ya('.chip'); h.di('…y sale en PDF, listo para imprimir o enviar al representante.');
        }
    };

    // ── Qué entra en cada plan ────────────────────────────────────────────
    var PC = '<svg viewBox="0 0 48 40"><rect x="3" y="3" width="42" height="27" rx="3"/><path d="M17 37h14M24 30v7"/></svg>', TE = '<svg viewBox="0 0 48 40"><rect x="14" y="2" width="20" height="36" rx="4"/><path d="M21 33h6"/></svg>',
        FA = '<svg viewBox="0 0 48 40"><circle cx="17" cy="13" r="6"/><circle cx="33" cy="15" r="5"/><path d="M6 36c0-9 5-13 11-13s11 4 11 13M29 25c7-3 14 2 14 11"/></svg>', AU = '<svg viewBox="0 0 48 40"><path d="M4 16L24 4l20 12M8 36h32M11 17v15M20 17v15M28 17v15M37 17v15"/></svg>',
        PL = '<svg viewBox="0 0 48 40"><rect x="8" y="5" width="32" height="32" rx="3"/><path d="M8 14h32M17 2v6M31 2v6M15 21h18M15 28h11"/></svg>', NO = '<svg viewBox="0 0 48 40"><path d="M24 27V5M15 13l9-9 9 9M7 25v11h34V25"/></svg>';
    E.planes = {
        inicio: 'Así crece su sistema con cada plan.',
        html: vt('Su plan', '<span class="pl-n">Básico</span>', '<div class="eq">' + [[PC, 'Su computadora', 0], [TE, 'Celular', 1], [FA, 'SAI Familia', 1], [AU, '1 módulo de autoridad', 1], [PC, 'Segunda computadora', 2], [PL, 'Planificaciones', 2], [NO, 'Extensión SAI Notas', 2]].map(function (e) { return '<div class="eq1 n' + e[2] + '">' + e[0] + '<span>' + e[1] + '</span></div>'; }).join('') + '</div><div class="pre">$<b class="din">20</b> <small>al año</small></div>'),
        guion: async function (h) {
            await h.e(500); h.di('Básico: su clase al día en una computadora.'); await h.ya('.n0', 250); await h.e(1700);
            h.pon('.pl-n', 'Pro'); h.pon('.din', '35'); h.late('.din'); h.di('Pro: el celular, las familias y una autoridad.'); await h.ya('.n1', 420); await h.e(1700);
            h.pon('.pl-n', 'Premium'); h.pon('.din', '50'); h.late('.din'); h.di('Premium: todo, en todos sus equipos.'); await h.ya('.n2', 420);
        }
    };

    // ── Instalación en Windows ────────────────────────────────────────────
    E.instalar = {
        inicio: 'El instalador queda en Descargas.',
        html: '<div class="ins"><div class="arch-i"><i>SAI</i><span>Setup.exe</span></div>' + vt('Instalar SAI', '', '<div class="pasos-i"><div class="p1"><p>¿Para quién se instala?</p><span class="rad">Para todos los usuarios</span><span class="rad mio">Instalar solo para mí</span></div><div class="p2"><p>Instalando…</p><i><u></u></i></div><div class="p3"><p>Escriba su clave</p><span class="v clave"></span></div><div class="p4"><b>Listo para trabajar</b></div></div><div class="bt">Siguiente</div>', 'ins-v') + '</div>',
        guion: async function (h) {
            function va(n) { for (var i = 1; i < 5; i++) h.$('.p' + i).classList.toggle('ya', i === n); }
            await h.e(600); await h.clic('.arch-i'); h.$('.ins').classList.add('abre'); va(1); h.di('Elija «Instalar solo para mí»: no pide contraseña.'); await h.e(1100);
            await h.clic('.mio'); h.$('.mio').classList.add('ok'); await h.e(600); h.pon('.bt', 'Instalar'); await h.clic('.bt'); h.suelta(); va(2); await h.e(80); h.di('Tarda menos de un minuto.'); h.$('.p2 u').style.width = '100%'; await h.e(1900);
            va(3); h.pon('.bt', 'Activar Licencia'); h.di('Escriba su clave y active.'); await h.teclea('.clave', '••••-••••-••••', 70); await h.e(400); await h.clic('.bt'); va(4); h.$('.bt').classList.add('si'); h.pon('.bt', 'Activado'); h.di('Complete los datos de su institución y empiece.');
        }
    };

    // ── Actualizar no toca los datos ──────────────────────────────────────
    E.actualizar = {
        inicio: 'Respaldo → Buscar actualizaciones.',
        html: vt('Respaldo', 'Versión <span class="ver">10.27.0</span>', '<div class="cif"><div><b>32</b>Estudiantes</div><div><b>1.240</b>Notas</div><div><b>96</b>Listas</div><div><b>18</b>Informes</div></div><div class="rest"><span class="tx">Sus datos, antes de actualizar</span><i><u></u></i></div><div class="bt">Buscar actualizaciones</div>'),
        guion: async function (h) {
            await h.e(800); await h.clic('.bt'); h.suelta(); h.pon('.bt', 'Actualizando…'); h.pon('.tx', 'Instalando la 10.36.1'); h.di('Usted decide cuándo: el sistema no interrumpe.'); h.$('.rest u').style.width = '100%'; await h.e(1700);
            h.pon('.ver', '10.36.1'); h.late('.ver'); h.pon('.tx', 'Sus datos, después: los mismos'); h.$('.rest').classList.add('si'); h.$('.bt').classList.add('si'); h.pon('.bt', 'Al día'); for (var b of h.$$('.cif b')) { h.late(b); await h.e(150); }
            h.di('La versión cambia; su trabajo se queda donde está.');
        }
    };
    if (window.EscenasListas) window.EscenasListas();
})();
