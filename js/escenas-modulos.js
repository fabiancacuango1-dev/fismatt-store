/* FISMATT · SAI — una simulación por módulo (motor: escenas.js).
   Datos de ejemplo. Cada escena muestra algo que el módulo hace de verdad y que
   está escrito en su lista; si cambia el módulo, cambie también su escena. */
(function () {
    'use strict';
    var E = window.Escenas, N = ['Andrade Matías', 'Buenaño Emilia', 'Morocho Kevin', 'Naranjo Camila', 'Paguay Bryan'];
    function f2(n) { return n.toFixed(2).replace('.', ','); }
    function trunca(n) { return Math.floor(n * 100 + 1e-6) / 100; }
    function nota(i, p, x) { return trunca(i * .7 + p * .15 + x * .15); }
    function vt(t, d, c, k) { return '<div class="vt ' + (k || '') + '"><div class="vt-cab"><b>' + t + '</b><i>' + (d || '') + '</i></div><div class="vt-c">' + c + '</div></div>'; }
    function hoja(t, c, k) { return '<div class="pl ' + (k || '') + '"><small>Unidad Educativa Los Andes</small><b>' + t + '</b>' + c + '</div>'; }
    function rayas(n) { for (var s = '', i = 0; i < n; i++) s += '<u style="width:' + [96, 84, 91, 70, 88, 62][i % 6] + '%"></u>'; return s; }
    var FIRMA = '<svg class="fi" viewBox="0 0 104 36"><path pathLength="1" d="M4 27c9-17 15-23 17-14s-7 17 3 9 12-15 15-6-2 13 7 5 9-9 13-3 6 6 13 0 14-6 28-3"/></svg>';

    E.estudiantes = {
        inicio: 'La nómina llega en un archivo, con todo junto.',
        html: vt('Estudiantes', '<span class="n">0</span> en el curso', '<div class="ar suelta"><span class="chip ap">nomina.xlsx</span><em>Suba aquí su nómina</em></div><div class="fs">' +
            [['ANDRADE LÓPEZ', 'MATÍAS JOSÉ'], ['BUENAÑO RUIZ', 'EMILIA SOFÍA'], ['MOROCHO TENE', 'KEVIN DAVID'], ['NARANJO PAZ', 'CAMILA INÉS']].map(function (n) {
                return '<div class="f ap nom"><span>' + n[0] + '</span><span>' + n[1] + '</span><em class="ok">Listo</em></div>';
            }).join('') + '</div><div class="bt">Guardar en el curso</div>'),
        guion: async function (h) {
            await h.e(700); h.ya('.chip'); h.di('Suba el Excel, el PDF o el «.xls» del Ministerio…'); await h.e(1300);
            h.$('.suelta').classList.add('lee'); await h.ya('.nom', 300); await h.e(500);
            h.di('…y el sistema deduce qué es apellido y qué es nombre.'); await h.ya('.nom', 320, 'parte'); await h.e(1200);
            await h.clic('.bt'); h.pon('.bt', '4 estudiantes guardados'); h.$('.bt').classList.add('si'); await h.cuenta('.n', 4);
            h.di('El curso quedó armado, sin teclear un solo nombre.');
        }
    };

    E.cursos = {
        inicio: 'Cuánto vale cada parte de la nota.',
        html: vt('9.º EGB «A»', 'Porcentajes', '<div class="barra3"><i class="b1"><b>0 %</b><span>Insumos</span></i><i class="b2"><b>0 %</b><span>Proyecto</span></i><i class="b3"><b>0 %</b><span>Examen</span></i></div><div class="bt">Aplicar a todo el curso</div><div class="fs">' +
            ['Matemática', 'Lengua y Literatura', 'Ciencias Naturales', 'Estudios Sociales'].map(function (m) { return '<div class="f"><span>' + m + '</span><em class="ap ok">70 · 15 · 15</em></div>'; }).join('') + '</div>'),
        guion: async function (h) {
            await h.e(600); var v = [70, 15, 15];
            for (var i = 0; i < 3; i++) { h.$('.b' + (i + 1)).style.flexGrow = v[i]; h.$('.b' + (i + 1)).classList.add('ya'); h.pon('.b' + (i + 1) + ' b', v[i] + ' %'); await h.e(620); }
            h.di('Se ponen una sola vez…'); await h.e(900); await h.clic('.bt'); h.$('.bt').classList.add('si'); h.pon('.bt', 'Aplicado');
            await h.ya('.f em', 260); h.di('…y valen para todas las asignaturas del curso.');
        }
    };

    var DIAS = ['L', 'M', 'M', 'J', 'V'];
    E.asistencia = {
        inicio: 'Lunes: el docente pasa lista.',
        html: vt('Asistencia', '9.º «A»', '<table class="tb asi"><thead><tr><th></th>' + DIAS.map(function (d) { return '<th>' + d + '</th>'; }).join('') + '</tr></thead><tbody>' +
            N.map(function (n) { return '<tr><th>' + n + '</th>' + DIAS.map(function (d, i) { return '<td' + (i === 3 ? ' class="fer"' : '') + '><s></s></td>'; }).join('') + '</tr>'; }).join('') +
            '</tbody></table><div class="op ap"><span>Justificar</span><span>Derivar a Inspección</span><span>Citar al representante</span></div>'),
        guion: async function (h) {
            await h.e(500); var mal = { '2,1': 'F', '2,2': 'F', '4,0': 'A' }, tr = h.$$('tbody tr');
            for (var d = 0; d < 5; d++) {
                if (d === 3) { h.di('El feriado ya viene puesto.'); h.$$('.fer s').forEach(function (c) { c.className = 'fe ya'; }); await h.e(1100); continue; }
                for (var i = 0; i < 5; i++) { var c = tr[i].children[d + 1].firstChild, v = mal[i + ',' + d] || 'P'; c.textContent = v; c.className = 'ya ' + v; await h.e(70); }
                if (d === 0) h.di('Toda la semana, en segundos.');
                await h.e(330);
            }
            h.di('Kevin faltó dos días. Toque su nombre…'); await h.e(600); await h.clic(tr[2].firstChild); tr[2].classList.add('sel'); h.ya('.op'); await h.e(900);
            await h.clic('.op span'); h.$('.op span').classList.add('si');
            [2, 3].forEach(function (k) { var c = tr[2].children[k].firstChild; c.textContent = 'J'; c.className = 'ya J'; h.late(c); });
            h.di('…y justifique, derive o cite al representante desde ahí mismo.');
        }
    };

    var CAL = [[7.35, 8, 7.2, 'siete veinte'], [8.33, 9, 8.1, 'ocho coma uno'], [7.2, 7, 8.5, 'ocho y medio'], [9.4, 9.5, 9, 'nueve']];
    E.calificaciones = {
        inicio: 'Falta el examen de todo el curso.',
        html: vt('Matemática', '9.º «A»', '<div class="voz"><span class="mic"><svg viewBox="0 0 24 24"><rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/></svg></span><span class="on"><i></i><i></i><i></i><i></i><i></i></span><em class="oye">Dictar</em></div><table class="tb"><thead><tr><th></th><th>Insum.</th><th>Proy.</th><th>Exam.</th><th>Nota</th></tr></thead><tbody>' +
            CAL.map(function (c, i) { return '<tr><th>' + N[i] + '</th><td>' + f2(c[0]) + '</td><td>' + f2(c[1]) + '</td><td><s class="cx"></s></td><td class="nt">—</td></tr>'; }).join('') + '</tbody></table><div class="bt">Guardar</div>'),
        guion: async function (h) {
            await h.e(600); await h.clic('.mic'); h.suelta(); h.$('.voz').classList.add('ya'); h.di('Diga el apellido y la nota…'); await h.e(500);
            var tr = h.$$('tbody tr');
            for (var i = 0; i < 4; i++) {
                await h.teclea('.oye', '«' + N[i].split(' ')[0] + ', ' + CAL[i][3] + '»', 38); tr[i].classList.add('sel');
                var x = tr[i].querySelector('.cx'); x.textContent = f2(CAL[i][2]); x.classList.add('ya');
                var n = tr[i].querySelector('.nt'); n.textContent = f2(nota(CAL[i][0], CAL[i][1], CAL[i][2])); h.late(n); await h.e(520); tr[i].classList.remove('sel');
            }
            h.$('.voz').classList.remove('ya'); h.pon('.oye', 'Revise y guarde'); h.di('…y el promedio sale solo. Nada se guarda hasta que usted lo revisa.');
            await h.e(900); await h.clic('.bt'); h.pon('.bt', 'Guardado'); h.$('.bt').classList.add('si');
        }
    };

    E.boletines = {
        inicio: 'Las notas del trimestre ya están.',
        html: '<div class="imp"><div class="bt">Generar boletines del curso</div><div class="pila">' + N.map(function (n, i) {
            return hoja('Boletín trimestral', '<h6>' + n + '</h6>' + [['Matemática', [7.42, 8.39, 7.36, 9.35, 5.86][i]], ['Lengua', [8.1, 9.05, 7.9, 9.4, 7.1][i]], ['Ciencias', [7.8, 8.6, 8.1, 9.2, 7.4][i]]].map(function (m) { return '<p><span>' + m[0] + '</span><span' + (m[1] < 7 ? ' class="rj"' : '') + '>' + f2(m[1]) + '</span></p>'; }).join('') + FIRMA, 'hb');
        }).join('') + '</div><div class="pie-e"><span><span class="n">0</span> de 5</span> <em class="chip rojo ap">boletines.pdf</em></div></div>',
        guion: async function (h) {
            await h.e(600); await h.clic('.bt'); h.suelta(); h.$('.bt').classList.add('si'); h.di('Un boletín por estudiante, con su firma.');
            var p = h.$$('.hb'); for (var i = 0; i < 5; i++) { p[i].style.setProperty('--g', (i % 2 ? 1 : -1) * (4 - i) * .9 + 'deg'); p[i].classList.add('ya'); h.pon('.n', i + 1); await h.e(760); }
            h.ya('.chip'); h.di('Todo el curso en un solo PDF, listo para imprimir o enviar.');
        }
    };

    E.planificador = {
        inicio: 'Elija la destreza…',
        html: vt('Planificador', 'PUD', '<div class="sel1">M.4.1.1 Reconocer los elementos del conjunto de números enteros Z…</div>' +
            [['Criterio', 'CE.M.4.1'], ['Indicador', 'I.M.4.1.1 Ejemplifica situaciones reales con números enteros…'], ['Inserción curricular', 'Educación Financiera'], ['Paralelos', '8.º «A», 8.º «B» y 8.º «C»']].map(function (f) { return '<div class="cam"><b>' + f[0] + '</b><p class="v"></p><u class="hueco"></u><q>' + f[1] + '</q></div>'; }).join('') + '<div class="bt">Crear documento</div>'),
        guion: async function (h) {
            await h.e(700); await h.clic('.sel1'); h.$('.sel1').classList.add('ya'); h.di('…y lo demás se llena solo.'); await h.e(400);
            var c = h.$$('.cam'); for (var i = 0; i < c.length; i++) { c[i].classList.add('ya'); await h.teclea(c[i].querySelector('.v'), c[i].querySelector('q').textContent, 16); await h.e(220); }
            h.di('Una sola planificación sirve para varios paralelos.'); await h.e(800); await h.clic('.bt'); h.pon('.bt', 'Documento listo'); h.$('.bt').classList.add('si');
        }
    };

    E.biblioteca = {
        inicio: 'Sus libros, en su percha.',
        html: '<div class="bib"><div class="busca"><em></em></div><div class="percha">' + [['Física 1', 0, 128], ['Matemática 9', 1, 150], ['Lengua 9', 2, 136], ['Didáctica', 3, 118], ['Historia', 4, 144], ['Química', 0, 126], ['Currículo', 5, 152]].map(function (l) { return '<i class="l' + l[1] + '" style="height:' + l[2] + 'px"><span>' + l[0] + '</span></i>'; }).join('') +
            '</div><div class="abierto"><div class="pag">' + rayas(6) + '</div><div class="pag"><u style="width:92%"></u><u class="sub" style="width:96%"></u><u class="sub" style="width:70%"></u>' + rayas(3) + '<em class="apunte ap">Usar la recta numérica en clase</em></div><i class="hv"></i></div></div>',
        guion: async function (h) {
            await h.e(600); await h.clic('.percha i:nth-child(2)'); h.$('.percha i:nth-child(2)').classList.add('sube'); await h.e(500); h.$('.bib').classList.add('lee');
            h.di('Ábralo en la página en que se quedó…'); await h.e(1000); h.$('.abierto').classList.add('pasa'); await h.e(900);
            await h.ya('.sub', 350); h.ya('.apunte'); h.di('…subraye y deje su apunte.'); await h.e(1500); h.suelta();
            h.$('.bib').classList.remove('lee'); await h.e(500); h.$('.percha i:nth-child(2)').classList.remove('sube');
            await h.teclea('.busca em', 'recta numérica', 70); await h.e(300); h.$('.percha').classList.add('halla'); h.$('.percha i:nth-child(2)').classList.add('sube');
            h.di('Después, el buscador encuentra también lo que usted escribió.');
        }
    };

    E.tutor = {
        inicio: 'Cada docente entrega lo suyo…',
        html: '<div class="tut"><div class="docs">' + ['Matemática', 'Lengua', 'Ciencias', 'Sociales'].map(function (m) { return '<span class="chip doc">' + m + '</span>'; }).join('') + '</div>' +
            vt('Tutor de Curso', '<span class="n">0</span> de 4 asignaturas', '<table class="tb"><thead><tr><th></th><th>Mat.</th><th>Len.</th><th>Cien.</th><th>Soc.</th><th>Prom.</th></tr></thead><tbody>' + N.slice(0, 4).map(function (n) { return '<tr><th>' + n + '</th><td></td><td></td><td></td><td></td><td class="nt">—</td></tr>'; }).join('') + '</tbody></table>') + '</div>',
        guion: async function (h) {
            var D = [[7.42, 8.1, 7.8, 8.2], [8.39, 9.05, 8.6, 9], [7.36, 7.9, 8.1, 8.4], [9.35, 9.4, 9.2, 9.1]], tr = h.$$('tbody tr'), d = h.$$('.doc'); await h.e(700);
            for (var k = 0; k < 4; k++) {
                d[k].classList.add('ya'); await h.vuela(d[k], tr[1].children[k + 1], 'Notas y asistencia', '', 650);
                tr.forEach(function (f, i) { var c = f.children[k + 1]; c.textContent = f2(D[i][k]); c.classList.add('entra'); }); h.pon('.n', k + 1); await h.e(330);
                if (k === 1) h.di('…y llega solo al tutor, sin pedirlo.');
            }
            for (var i = 0; i < 4; i++) { var n = tr[i].children[5]; n.textContent = f2(trunca(D[i].reduce(function (a, b) { return a + b; }) / 4)); h.late(n); await h.e(200); }
            h.di('El curso completo, listo para el boletín y la Junta.');
        }
    };

    E.expediente = {
        inicio: 'Cómo está el curso, de un vistazo.', fin: 3600,
        html: vt('Expediente', '9.º «A»', '<div class="cif"><div><b data-n="32">0</b>Estudiantes</div><div><b data-n="8.12">0</b>Promedio</div><div><b data-n="3">0</b>En riesgo</div><div><b data-n="24">0</b>Al día</div></div><div class="orden">' +
            [['Andrade Matías', 100, 'Completo', 2], ['Morocho Kevin', 70, 'Falta la cédula', 1], ['Paguay Bryan', 40, 'Faltan 3 documentos', 0]].map(function (p) { return '<div class="tj" data-a="' + p[3] + '"><span>' + p[0] + '</span><em>' + p[2] + '</em><i><u data-v="' + p[1] + '"></u></i></div>'; }).join('') + '</div>'),
        guion: async function (h) {
            await h.e(500); for (var b of h.$$('.cif b')) { var v = +b.dataset.n; await h.cuenta(b, v, v % 1 ? 2 : 0); }
            h.$$('.tj').forEach(function (t) { var u = t.querySelector('u'); u.style.width = u.dataset.v + '%'; t.classList.add(['baja', 'media', 'bien'][+t.dataset.a]); });
            h.di('Qué documentos faltan…'); await h.e(1500);
            h.$$('.tj').forEach(function (t, i) { t.style.transform = 'translateY(' + (+t.dataset.a - i) * 100 + '%)'; });
            h.di('…y a quién atender primero.');
        }
    };

    E.inclusion = {
        inicio: 'Llega el informe de un estudiante.',
        html: '<div class="inc">' + hoja('Informe de NEE', rayas(7) + '<i class="luz"></i>', 'doc-i') + vt('Orientaciones', 'NEE', '<ul>' + ['Ubíquelo cerca del docente', 'Una instrucción corta a la vez', 'Más tiempo en las evaluaciones', 'Apoyos visuales en cada tema'].map(function (t) { return '<li class="ap">' + t + '</li>'; }).join('') + '</ul><div class="bt">Llevar a la planificación</div>') + '</div>',
        guion: async function (h) {
            await h.e(600); h.$('.doc-i').classList.add('lee'); h.di('Súbalo: el sistema lo lee…'); await h.e(1500);
            await h.ya('li', 480); h.di('…y le orienta cómo trabajar con el estudiante.'); await h.e(1000);
            await h.clic('.bt'); h.$('.bt').classList.add('si'); h.pon('.bt', 'Ya está en su planificación'); h.di('Sus adaptaciones entran en la planificación.');
        }
    };

    E.eneis = {
        inicio: 'El plan ENEIS del año, vacío.',
        html: vt('ENEIS', 'Plan del año', '<div class="bt">Armar el plan del año</div><div class="mes">' + ['Oct', 'Nov', 'Dic', 'Ene', 'Feb', 'Mar', 'Abr', 'May', 'Jun'].map(function (m) { return '<span>' + m + '</span>'; }).join('') + '</div><div class="et">' +
            [['Diagnóstico', 1, 3], ['Preparación previa', 3, 5], ['Aplicación de herramientas', 5, 9], ['Evaluación interna', 8, 10]].map(function (t, i) { return '<i class="t' + i + '" style="grid-column:' + t[1] + '/' + t[2] + '">' + t[0] + '</i>'; }).join('') + '</div><div class="fotos"><span class="foto ap"></span><span class="foto ap"></span><span class="foto ap"></span><em class="chip ap">Informe con firmas y anexos</em></div>'),
        guion: async function (h) {
            await h.e(600); await h.clic('.bt'); h.suelta(); h.$('.bt').classList.add('si'); h.pon('.bt', 'Plan armado'); h.di('Reparte las cuatro etapas en los meses que quedan.');
            await h.ya('.et i', 560); await h.e(1100); h.di('En el aula solo le pide las fotos…'); await h.ya('.foto', 330); await h.e(600); h.ya('.chip'); h.di('…y el informe sale con el formato oficial.');
        }
    };

    E.inspeccion = {
        inicio: 'Cada docente toma su lista.',
        html: '<div class="dosv">' + vt('Buzón de Inspección', 'Hoy', ['8.º «A»', '9.º «A»', '10.º «A»', '1.º BGU'].map(function (c) { return '<div class="f cur"><span>' + c + '</span><em>Sin lista</em></div>'; }).join('')) +
            vt('Falta recibida', '', '<div class="caso ap"><b>Morocho Kevin</b><p>9.º «A» · Matemática</p><p>Certificado médico adjunto</p><div class="op ya"><span>Justificada</span><span>No justificada</span></div></div>') + '</div>',
        guion: async function (h) {
            await h.e(600); var c = h.$$('.cur em');
            for (var i = 0; i < 4; i++) { c[i].textContent = i === 1 ? '1 falta' : 'Lista tomada'; c[i].className = i === 1 ? 'media' : 'bien'; h.late(c[i]); await h.e(430); }
            h.di('Las faltas de todos los cursos llegan al inspector.'); await h.e(500); await h.vuela(c[1], '.caso', '1 falta', 'media'); h.ya('.caso'); await h.e(1000);
            await h.clic('.caso .op span'); h.$('.caso .op span').classList.add('si'); h.di('El inspector resuelve…'); await h.e(600);
            await h.vuela('.caso .op span', c[1], 'Justificada', 'bien'); c[1].textContent = 'Justificada'; c[1].className = 'bien'; h.late(c[1]); h.di('…y la resolución vuelve al registro del docente.');
        }
    };

    E.vicerrectorado = {
        inicio: 'Un docente pide el aval de su planificación.',
        html: '<div class="inc">' + hoja('Planificación de unidad', rayas(6) + '<span class="sello">AVALADO<br>N.º 014</span>', 'doc-v ap') + vt('Libro de avales', '<span class="rel">Vence en 2 días</span>', [['012', 'Lengua', 'Avalado'], ['013', 'Ciencias', 'Avalado'], ['014', 'Matemática', 'Pendiente']].map(function (a, i) { return '<div class="f' + (i === 2 ? ' ult' : '') + '"><span>N.º ' + a[0] + ' · ' + a[1] + '</span><em class="' + (i < 2 ? 'bien' : 'media') + '">' + a[2] + '</em></div>'; }).join('') + '<div class="bt">Avalar</div>') + '</div>',
        guion: async function (h) {
            await h.e(500); h.ya('.doc-v'); await h.e(900); h.di('Un reloj avisa antes de que venza el plazo.'); h.late('.rel'); await h.e(1500);
            await h.clic('.bt'); h.suelta(); h.$('.sello').classList.add('ya'); await h.e(420); h.pon('.ult em', 'Avalado'); h.$('.ult em').className = 'bien'; h.late('.ult em'); h.pon('.rel', 'Al día'); h.$('.bt').classList.add('si'); h.pon('.bt', 'Aval N.º 014 emitido');
            h.di('El aval sale numerado y con su base legal.');
        }
    };

    E.rectorado = {
        inicio: 'Rectorado reparte un código.',
        html: '<div class="red"><svg viewBox="0 0 100 100" preserveAspectRatio="none">' + [[16, 18], [84, 18], [16, 82], [84, 82]].map(function (p) { return '<line pathLength="1" x1="50" y1="50" x2="' + p[0] + '" y2="' + p[1] + '"/>'; }).join('') + '</svg><div class="nd c">Rectorado<b class="cod">· · · ·</b></div>' +
            [['Inspección', 'asistencia hoy', '94 %', 16, 18], ['Vicerrectorado', 'notas recibidas', '11 de 12', 84, 18], ['Secretaría', 'matrícula', '386', 16, 82], ['Docentes', 'conectados', '24', 84, 82]].map(function (n) { return '<div class="nd" style="left:' + n[3] + '%;top:' + n[4] + '%">' + n[0] + '<b>' + n[2] + '</b><small>' + n[1] + '</small></div>'; }).join('') + '</div>',
        guion: async function (h) {
            await h.e(600); await h.teclea('.cod', 'K7M-42P', 110); h.di('Cada equipo lo escribe una vez y queda conectado.'); await h.e(500);
            var l = h.$$('line'), n = h.$$('.nd:not(.c)'); for (var i = 0; i < 4; i++) { l[i].classList.add('ya'); await h.e(420); n[i].classList.add('ya'); await h.e(330); }
            h.di('Los indicadores salen de lo que registran los docentes.');
        }
    };

    E.secretaria = {
        inicio: 'Las actas de los docentes llegan a Secretaría.',
        html: '<div class="inc">' + '<div class="archivo"><span class="acta">Acta · Matemática</span><span class="acta">Acta · Lengua</span><span class="acta">Acta · Ciencias</span><div class="carp">9.º EGB «A»<b><span class="n">0</span> actas</b></div></div>' +
            hoja('Certificado de matrícula', '<p class="ct">Se certifica que <strong></strong> consta matriculada en 9.º EGB «A».</p><div class="fr">' + FIRMA + '<small>Máxima autoridad</small></div>', 'cert ap') + '</div>',
        guion: async function (h) {
            await h.e(600); var a = h.$$('.acta'); for (var i = 0; i < 3; i++) { a[i].classList.add('ya'); await h.e(520); h.pon('.n', i + 1); h.late('.carp'); await h.e(180); }
            h.di('Ahí reposan, ordenadas por curso.'); await h.e(900); h.ya('.cert'); await h.e(500); await h.teclea('.ct strong', 'Naranjo Camila', 60); h.di('¿Un certificado? Con los datos ya puestos…'); await h.e(700);
            h.$('.cert .fi').classList.add('si'); await h.e(900); h.di('…y la firma de la máxima autoridad.');
        }
    };

    E.dece = {
        inicio: 'Un caso, con su protocolo paso a paso.',
        html: vt('DECE', 'Caso 007 · reservado', '<div class="prot">' + [['Recepción del caso', 'Fecha y responsable'], ['Entrevista', 'Con el estudiante y su familia'], ['Plan de acompañamiento', 'Compromisos y plazos'], ['Seguimiento', 'Próxima revisión en 15 días']].map(function (p) { return '<div class="ps"><i></i><b>' + p[0] + '</b><span>' + p[1] + '</span></div>'; }).join('') + '</div>'),
        guion: async function (h) {
            await h.e(700); var p = h.$$('.ps');
            for (var i = 0; i < 4; i++) { await h.clic(p[i].firstChild); p[i].classList.add('ya'); if (i === 1) h.di('Cada paso queda con su fecha y su documento.'); await h.e(620); }
            h.suelta(); h.di('Separado del trabajo del aula, para el personal del departamento.');
        }
    };

    function qr() { for (var s = '', y = 0; y < 13; y++) for (var x = 0; x < 13; x++) { var e = (x < 4 && y < 4) || (x > 8 && y < 4) || (x < 4 && y > 8), b = e ? ((x % 9 === 0 || x % 9 === 3 || y % 9 === 0 || y % 9 === 3) || false) : (x * 7 + y * 13 + x * y * 3) % 5 < 2; if (e && !b) b = false; if (b) s += '<rect x="' + x + '" y="' + y + '" width="1.02" height="1.02"/>'; } return '<svg class="qr" viewBox="0 0 13 13">' + s + '</svg>'; }
    E.sincronizar = {
        inicio: 'Se empareja una sola vez, con un código QR.',
        html: '<div class="sin">' + vt('Computadora', '', '<div class="zq">' + qr() + '</div><div class="datos ap"><p><span>Notas de hoy</span><b class="a1">12</b></p><p><span>Asistencias</span><b class="a2">0</b></p></div>') + '<div class="cable"><span></span>WiFi</div><div class="tel">' + vt('Celular', '', '<div class="mira"><i></i></div><div class="datos ap"><p><span>Notas de hoy</span><b class="b1">0</b></p><p><span>Asistencias</span><b class="b2">32</b></p></div>') + '</div></div>',
        guion: async function (h) {
            await h.e(700); h.$('.sin').classList.add('mirando'); await h.e(1500); h.$('.sin').classList.add('unido'); h.di('Después trabaje donde quiera: notas aquí, asistencia allá.'); await h.ya('.datos'); await h.e(1700);
            h.$('.sin').classList.add('pasa'); await Promise.all([h.vuela('.a1', '.b1', '12 notas'), h.vuela('.b2', '.a2', '32 asistencias', 'bien')]);
            h.pon('.b1', '12'); h.pon('.a2', '32'); h.late('.b1'); h.late('.a2'); h.di('Lo de los dos equipos se suma, no se pisa. Y sin internet.');
        }
    };

    E.respaldo = {
        inicio: 'Usted trabaja; el sistema guarda.',
        html: vt('Respaldo', '<span class="hora">10:00</span>', '<div class="copias">' + ['10:00', '10:30', '11:00', '11:30'].map(function (t) { return '<div class="cp"><svg viewBox="0 0 24 24"><path d="M4 4h12l4 4v12H4zM8 4v5h7V4M7 20v-7h10v7"/></svg>' + t + '</div>'; }).join('') + '</div><div class="rest"><span class="tx">Copia automática cada media hora</span><i><u></u></i></div><div class="bt">Restaurar la de las 11:30</div>'),
        guion: async function (h) {
            var c = h.$$('.cp'); await h.e(500);
            for (var i = 0; i < 4; i++) { h.pon('.hora', c[i].textContent); c[i].classList.add('ya'); await h.e(620); }
            h.di('Una copia cada media hora y otra al cerrar, en su equipo.'); await h.e(1100); await h.clic('.bt'); h.pon('.tx', 'Restaurando…'); h.di('Si algo falla, restaure:'); h.$('.rest u').style.width = '100%'; await h.e(1500);
            h.pon('.tx', '32 estudiantes · 1.240 notas · completo'); h.$('.rest').classList.add('si'); h.$('.bt').classList.add('si'); h.pon('.bt', 'Todo en su lugar'); h.di('Si algo falla, restaure: se suma a lo que ya tiene.');
        }
    };

    E.configuracion = {
        inicio: 'Escriba los datos una sola vez…',
        html: '<div class="cfg">' + vt('Datos de la institución', '', '<div class="cam ya"><b>Nombre</b><p class="v nom-i"></p></div><div class="cam ya"><b>Logo</b><span class="lg"><svg viewBox="0 0 24 24"><path d="M12 2l8 3v6c0 5-3.4 9-8 11-4.6-2-8-6-8-11V5z"/></svg></span></div>') +
            '<div class="tres">' + ['Informe', 'Boletín', 'Acta'].map(function (t) { return '<div class="pl mini-h"><span class="lg2"><svg viewBox="0 0 24 24"><path d="M12 2l8 3v6c0 5-3.4 9-8 11-4.6-2-8-6-8-11V5z"/></svg></span><small class="nm"></small><b>' + t + '</b>' + rayas(4) + '</div>'; }).join('') + '</div></div>',
        guion: async function (h) {
            await h.e(600); await h.teclea('.nom-i', 'Unidad Educativa Los Andes', 60); await h.e(400); await h.clic('.lg'); h.suelta(); h.$('.lg').classList.add('ya'); await h.e(500);
            h.di('…y salen en todos los documentos.');
            for (var p of h.$$('.mini-h')) { p.classList.add('ya'); p.querySelector('.nm').textContent = 'Unidad Educativa Los Andes'; h.late(p); await h.e(420); }
        }
    };
    if (window.EscenasListas) window.EscenasListas();
})();
