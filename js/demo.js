/* FISMATT · SAI — la hoja de notas que se usa en la portada.
   ────────────────────────────────────────────────────────────────────────
   Las cuentas son LAS DEL SAI (notas_provider.dart y constants.dart):
   · Insumos: promedio truncado a dos decimales.
   · Nota del trimestre: insumos 70 % + proyecto 15 % + examen 15 %, truncada.
   · Letras y palabras: promedio de sus valores y el nivel más cercano; en un
     empate, el más alto. NE y lo que está en blanco no cuentan.
   Si el SAI cambia una regla, se cambia también aquí. Estudiantes ficticios. */
(function (raiz) {
    'use strict';

    // ── Cuentas ───────────────────────────────────────────────────────────
    function truncar(v) { return Math.floor(v * 100 + 1e-7) / 100; }
    function promedio(lista) {
        var s = 0; lista.forEach(function (n) { s += n; });
        return truncar(s / lista.length);
    }
    function nota(insumos, proyecto, examen) {
        return truncar(promedio(insumos) * 0.70 + proyecto * 0.15 + examen * 0.15);
    }
    function logro(n) {
        if (n >= 9) return ['DAR', 'Domina los aprendizajes requeridos'];
        if (n >= 7) return ['AAR', 'Alcanza los aprendizajes requeridos'];
        if (n > 4) return ['PAAR', 'Próximo a alcanzar los aprendizajes'];
        return ['NAAR', 'No alcanza los aprendizajes requeridos'];
    }
    var PALABRAS = { 'Siempre': 10, 'Frecuentemente': 7, 'Ocasionalmente': 4, 'Nunca': 1 };
    var LETRAS = { 'A+': 10, 'A-': 9, 'B+': 8, 'B-': 7, 'C+': 6, 'C-': 5, 'D+': 4, 'D-': 3, 'E+': 2, 'E-': 1, 'NE': 0 };
    function nivel(escala, lista) {
        var v = lista.map(function (x) { return escala[x] || 0; }).filter(function (x) { return x > 0; });
        if (!v.length) return '';
        var media = v.reduce(function (a, b) { return a + b; }, 0) / v.length, mejor = '', dist = Infinity;
        Object.keys(escala).forEach(function (k) {
            if (!escala[k]) return;
            var d = Math.abs(escala[k] - media);
            if (d < dist - 1e-9) { dist = d; mejor = k; }
        });
        return mejor;
    }
    var cuentas = { truncar: truncar, promedio: promedio, nota: nota, logro: logro, nivel: nivel, PALABRAS: PALABRAS, LETRAS: LETRAS };
    if (typeof module !== 'undefined' && module.exports) { module.exports = cuentas; return; }

    // ── Hojas ─────────────────────────────────────────────────────────────
    var hojas = {
        numeros: {
            curso: '9.º EGB «A»', materia: 'Matemática', titulo: 'Informe de calificaciones',
            columnas: ['Tarea', 'Lección', 'Taller', 'Proyecto', 'Examen'],
            filas: [
                ['Andrade Matías', [7.1, 7.55, 7.4, 8, 7.2]],
                ['Buenaño Emilia', [8, 8.6, 8.4, 9, 8.1]],
                ['Morocho Kevin', [6.8, 7.3, 7.5, 7, null]],
                ['Naranjo Camila', [9.4, 9.1, 9.7, 9.5, 9]],
                ['Paguay Bryan', [5.2, 6.1, 5.8, 7, 5.5]]
            ], elegido: 2
        },
        palabras: {
            curso: '4.º EGB «B»', materia: 'Cívica', titulo: 'Informe de Cívica y Acompañamiento Integral',
            columnas: ['Autoconocimiento', 'Pensamiento crítico', 'Empatía'], escala: PALABRAS,
            filas: [
                ['Aguilar Mateo', ['Siempre', 'Frecuentemente', 'Siempre']],
                ['Barreno Aitana', ['Siempre', 'Siempre', 'Siempre']],
                ['Cuji Thiago', ['Frecuentemente', '', 'Ocasionalmente']],
                ['Guallí Micaela', ['Siempre', 'Ocasionalmente', 'Frecuentemente']],
                ['Lema Santiago', ['Ocasionalmente', 'Nunca', 'Frecuentemente']]
            ], elegido: 2
        },
        letras: {
            curso: 'Preparatoria «A»', materia: 'Identidad y autonomía', titulo: 'Informe de aprendizajes',
            columnas: ['CS.1.1.1', 'CS.1.1.2', 'CS.1.1.3'], escala: LETRAS,
            filas: [
                ['Acosta Nicolás', ['A-', 'C-', 'A+']],
                ['Ayala Martina', ['A+', 'A-', 'A+']],
                ['Logacho Kevin', ['C+', '', 'B-']],
                ['Naranjo Emilia', ['B+', 'A+', 'NE']],
                ['Pillajo Zoe', ['A-', 'B+', 'B+']]
            ], elegido: 2
        }
    };
    var inicio = JSON.stringify(hojas), actual = 'numeros';
    var caja = document.getElementById('demo');
    if (!caja) return;
    var tabla = caja.querySelector('.dm-tabla'), papel = caja.querySelector('.dm-papel'),
        pista = caja.querySelector('.dm-pista'), voz = caja.querySelector('.dm-voz'), menu = caja.querySelector('.dm-menu');
    var celdaMenu = null, antesDeLlenar = null;
    var piloto = false;   // la simulación (simula.js) está moviendo la hoja: no roba el foco ni habla

    function f2(n) { return n.toFixed(2).replace('.', ','); }
    function el(t, c, x) { var e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; }
    function completa(f) { return f[1].every(function (v) { return v !== null && v !== ''; }); }
    function resultado(h, f) {
        if (h.escala) return nivel(h.escala, f[1]);
        if (f[1].slice(0, 3).some(function (v) { return v === null; }) || f[1][3] === null || f[1][4] === null) return null;
        return nota(f[1].slice(0, 3), f[1][3], f[1][4]);
    }
    function clase(h, v) {
        if (v === null || v === '' || v === undefined) return 'vacia';
        if (!h.escala) return v < 7 ? 'baja' : 'bien';
        if (v === 'NE') return 'ne';
        if (h.escala === PALABRAS) return v === 'Nunca' ? 'baja' : v === 'Ocasionalmente' ? 'media' : 'bien';
        return h.escala[v] <= 4 ? 'baja' : h.escala[v] <= 6 ? 'media' : 'bien';
    }
    var CAB = { 'Proyecto': 'Proy.', 'Autoconocimiento': 'Autocon.', 'Pensamiento crítico': 'Pensam. crítico' };
    var CORTO = { 'Frecuentemente': 'Frecuen.', 'Ocasionalmente': 'Ocasional' };
    function corto(v) { return CORTO[v] || v; }

    // ── La hoja ───────────────────────────────────────────────────────────
    function pintarHoja() {
        var h = hojas[actual];
        caja.dataset.hoja = actual;
        caja.querySelector('.dm-curso').textContent = h.curso;
        caja.querySelector('.dm-materia').textContent = h.materia;
        tabla.textContent = '';
        var cab = el('tr');
        var th = el('th', 'dm-nom', 'Estudiante'); th.scope = 'col'; cab.appendChild(th);
        h.columnas.forEach(function (c, j) {
            var t = el('th'); t.scope = 'col';
            var largo = el('span', CAB[c] ? 'dm-largo' : '', c); t.appendChild(largo);
            if (CAB[c]) { var ab = el('span', 'dm-breve', CAB[c]); ab.setAttribute('aria-hidden', 'true'); t.appendChild(ab); }
            if (h.escala) {
                var b = el('button', 'dm-llenar', 'Llenar'); b.type = 'button';
                b.setAttribute('aria-label', 'Llenar toda la columna ' + c);
                b.addEventListener('click', function () { abrirMenu(b, -1, j); });
                t.appendChild(b);
            } else if (j > 2) t.appendChild(el('small', '', '15 %'));
            cab.appendChild(t);
            if (!h.escala && j === 2) {
                var p = el('th', 'dm-prom'); p.scope = 'col'; p.appendChild(el('span', '', 'Insumos')); p.appendChild(el('small', '', '70 %')); cab.appendChild(p);
            }
        });
        var r = el('th', 'dm-res', h.escala ? 'Resultado' : 'Nota'); r.scope = 'col'; cab.appendChild(r);
        var tc = el('thead'); tc.appendChild(cab); tabla.appendChild(tc);
        var cuerpo = el('tbody');
        h.filas.forEach(function (f, i) {
            var tr = el('tr'); tr.dataset.i = i;
            var n = el('th', 'dm-nom'); n.scope = 'row';
            var bn = el('button', '', f[0]); bn.type = 'button';
            bn.setAttribute('aria-label', 'Ver el informe de ' + f[0]);
            bn.addEventListener('click', function () { h.elegido = i; refrescar(); });
            n.appendChild(bn); tr.appendChild(n);
            f[1].forEach(function (v, j) {
                var td = el('td');
                if (h.escala) {
                    var b = el('button', 'dm-celda'); b.type = 'button';
                    b.addEventListener('click', function () { h.elegido = i; refrescar(); abrirMenu(b, i, j); });
                    td.appendChild(b);
                } else {
                    var e = el('input', 'dm-celda'); e.type = 'text'; e.inputMode = 'decimal'; e.maxLength = 5; e.autocomplete = 'off';
                    e.setAttribute('aria-label', h.columnas[j] + ' de ' + f[0] + ', sobre 10');
                    e.value = v === null ? '' : f2(v);
                    e.addEventListener('focus', function () { h.elegido = i; refrescar(); e.select(); });
                    e.addEventListener('input', function () { leer(e, f, j, false); });
                    e.addEventListener('blur', function () { leer(e, f, j, true); });
                    e.addEventListener('keydown', function (k) {
                        var paso = k.key === 'ArrowDown' || k.key === 'Enter' ? 1 : k.key === 'ArrowUp' ? -1 : 0;
                        if (!paso) return;
                        k.preventDefault();
                        var otra = tabla.querySelector('tbody tr[data-i="' + (i + paso) + '"]');
                        if (otra) otra.querySelectorAll('input')[j].focus(); else e.blur();
                    });
                    td.appendChild(e);
                }
                tr.appendChild(td);
                if (!h.escala && j === 2) tr.appendChild(el('td', 'dm-prom'));
            });
            tr.appendChild(el('td', 'dm-res'));
            cuerpo.appendChild(tr);
        });
        tabla.appendChild(cuerpo);
        refrescar();
    }

    function leer(e, f, j, fin) {
        var t = e.value.trim().replace(',', '.');
        var n = t === '' ? null : Number(t);
        var malo = n !== null && (isNaN(n) || n < 0 || n > 10);
        e.classList.toggle('mal', malo);
        e.setAttribute('aria-invalid', malo ? 'true' : 'false');
        if (malo) { voz.textContent = 'La nota va de 0 a 10.'; if (fin) { e.value = f[1][j] === null ? '' : f2(f[1][j]); e.classList.remove('mal'); e.setAttribute('aria-invalid', 'false'); } return; }
        f[1][j] = n === null ? null : truncar(n);
        if (fin && n !== null) e.value = f2(f[1][j]);
        refrescar();
    }

    function refrescar() {
        var h = hojas[actual];
        tabla.querySelectorAll('tbody tr').forEach(function (tr, i) {
            var f = h.filas[i], r = resultado(h, f);
            tr.classList.toggle('elegida', i === h.elegido);
            tr.querySelectorAll('.dm-celda').forEach(function (c, j) {
                var v = f[1][j];
                c.className = 'dm-celda ' + clase(h, v) + (c.classList.contains('mal') ? ' mal' : '');
                if (h.escala) {
                    c.textContent = v ? corto(v) : 'Elegir';
                    c.setAttribute('aria-label', h.columnas[j] + ' de ' + f[0] + ': ' + (v || 'sin calificar'));
                }
            });
            if (!h.escala) {
                var ins = f[1].slice(0, 3);
                tr.querySelector('.dm-prom').textContent = ins.some(function (v) { return v === null; }) ? '—' : f2(promedio(ins));
            }
            var cr = tr.querySelector('td.dm-res');
            cr.textContent = r === null || r === '' ? '—' : h.escala ? corto(r) : f2(r);
            cr.className = 'dm-res ' + (r === null || r === '' ? '' : clase(h, r));
        });
        pintarPapel(h, h.filas[h.elegido]);
        pintarPista(h, h.filas[h.elegido]);
    }

    // ── El informe ────────────────────────────────────────────────────────
    var ultimo = '', quien = '', estaba = false, quieto = matchMedia('(prefers-reduced-motion: reduce)').matches;
    // Una hoja nueva sale como de la impresora y la firma se traza.
    function imprimir(entera) {
        papel.classList.remove('sale'); if (!entera || quieto) return;
        void papel.offsetWidth; papel.classList.add('sale');
    }
    function pintarPapel(h, f) {
        var r = resultado(h, f), lista = completa(f);
        papel.querySelector('.pp-titulo').textContent = h.titulo;
        papel.querySelector('.pp-est').textContent = f[0];
        papel.querySelector('.pp-cur').textContent = h.curso + ' · ' + h.materia;
        var dl = papel.querySelector('.pp-filas'); dl.textContent = '';
        function fila(a, b) { var d = el('div'); d.appendChild(el('dt', '', a)); d.appendChild(el('dd', '', b)); dl.appendChild(d); }
        if (h.escala) h.columnas.forEach(function (c, j) { fila(c, f[1][j] || '—'); });
        else {
            var ins = f[1].slice(0, 3);
            fila('Insumos · 70 %', ins.some(function (v) { return v === null; }) ? '—' : f2(promedio(ins)));
            fila('Proyecto · 15 %', f[1][3] === null ? '—' : f2(f[1][3]));
            fila('Examen · 15 %', f[1][4] === null ? '—' : f2(f[1][4]));
        }
        papel.querySelector('.pp-rot').textContent = h.escala ? 'Valoración del trimestre' : 'Nota del trimestre';
        papel.querySelector('.pp-nota').textContent = !lista ? 'Falta' : h.escala ? r : f2(r);
        papel.classList.toggle('lista', lista);
        var txt = '', baja = false;
        if (!lista) txt = 'El informe se completa cuando ponga la calificación que falta.';
        else if (!h.escala) {
            var l = logro(r); baja = r < 7;
            txt = l[1] + ' (' + l[0] + ').' + (baja ? ' Alerta temprana: corresponde refuerzo pedagógico.' : '');
        } else if (h.escala === LETRAS) {
            var v = LETRAS[r]; baja = v > 0 && v <= 6;
            txt = v >= 7 ? 'Destreza o aprendizaje alcanzado.' : v >= 5 ? 'Destreza o aprendizaje en proceso de desarrollo.' : v > 0 ? 'Destreza o aprendizaje iniciado.' : 'Destreza no trabajada en el período.';
        } else {
            baja = PALABRAS[r] <= 4;
            txt = 'Cívica se valora con palabras; no lleva número.';
        }
        var p = papel.querySelector('.pp-texto'); p.textContent = txt; p.classList.toggle('alerta', baja);
        papel.querySelector('.pp-firma').classList.toggle('si', lista);
        var firma = actual + h.elegido + JSON.stringify(f[1]);
        if (firma !== ultimo) {
            var otro = quien !== actual + h.elegido, antesLista = estaba; quien = actual + h.elegido; estaba = lista;
            if (ultimo && lista) { papel.classList.remove('nuevo'); void papel.offsetWidth; papel.classList.add('nuevo'); imprimir(lista && !antesLista || otro); if (!piloto) voz.textContent = f[0] + ': ' + papel.querySelector('.pp-nota').textContent + '. ' + txt; }
            ultimo = firma;
        }
    }

    // ── La pista: qué probar ahora ────────────────────────────────────────
    function boton(txt, fn) { var b = el('button', '', txt); b.type = 'button'; b.addEventListener('click', fn); return b; }
    function pintarPista(h, f) {
        if (piloto) return;
        pista.textContent = '';
        var falta = f[1].findIndex(function (v) { return v === null || v === ''; });
        if (antesDeLlenar) {
            pista.appendChild(el('span', '', 'Se llenó la columna completa.'));
            pista.appendChild(boton('Deshacer', function () { hojas[actual].filas = JSON.parse(antesDeLlenar); antesDeLlenar = null; pintarHoja(); }));
            return;
        }
        if (falta >= 0) {
            pista.appendChild(el('span', '', 'A ' + f[0].split(' ')[1] + ' le falta ' + (h.escala ? '«' + h.columnas[falta] + '»' : falta === 4 ? 'el examen' : falta === 3 ? 'el proyecto' : 'una nota') + (h.escala ? '. Toque la casilla o pruebe con' : '. Escriba la calificación o pruebe con')));
            (h.escala ? (h.escala === PALABRAS ? ['Siempre', 'Nunca'] : ['A+', 'C-']) : [6, 8.5, 10]).forEach(function (v) {
                pista.appendChild(boton(h.escala ? v : f2(v), function () {
                    f[1][falta] = v;
                    if (!h.escala) tabla.querySelectorAll('tr.elegida input')[falta].value = f2(v);
                    refrescar();
                }));
            });
            return;
        }
        var r = resultado(h, f);
        if (!h.escala && r >= 6.99 && r < 7) pista.appendChild(el('span', '', '6,99 no se redondea a 7,00: el SAI corta a dos decimales, como pide la norma.'));
        else pista.appendChild(el('span', '', h.escala ? 'Toque otra casilla, o «Llenar» para calificar a todo el curso.' : 'Cambie cualquier nota, o toque otro nombre para ver su informe.'));
        pista.appendChild(boton('Empezar de nuevo', function () { hojas = JSON.parse(inicio); hojas.palabras.escala = PALABRAS; hojas.letras.escala = LETRAS; pintarHoja(); }));
    }

    // Una columna llena cae fila por fila.
    function caer(j) {
        if (quieto || !tabla.animate) return;
        tabla.querySelectorAll('tbody tr').forEach(function (tr, i) {
            var c = tr.querySelectorAll('.dm-celda')[j], t = tr.querySelector('td.dm-res');
            c.animate([{ transform: 'translateY(-14px)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 260, delay: i * 80, fill: 'backwards', easing: 'cubic-bezier(.16,.84,.3,1)' });
            t.animate([{ transform: 'scale(1.35)' }, { transform: 'none' }], { duration: 300, delay: 160 + i * 80, easing: 'ease-out' });
        });
    }

    // ── Elegir palabra o letra ────────────────────────────────────────────
    function abrirMenu(desde, i, j) {
        var h = hojas[actual];
        cerrarMenu();
        celdaMenu = desde;
        menu.textContent = '';
        menu.setAttribute('aria-label', i < 0 ? 'Calificación para toda la columna ' + h.columnas[j] : 'Calificación');
        Object.keys(h.escala).forEach(function (k) {
            var b = boton(k, function () {
                if (i < 0) { antesDeLlenar = JSON.stringify(h.filas); h.filas.forEach(function (f) { f[1][j] = k; }); }
                else { antesDeLlenar = null; h.filas[i][1][j] = k; }
                var d = desde; cerrarMenu(); refrescar(); if (i < 0) caer(j); if (!piloto) d.focus({ preventScroll: true });
            });
            b.className = clase(h, k);
            menu.appendChild(b);
        });
        menu.hidden = false;
        var a = desde.getBoundingClientRect(), c = caja.getBoundingClientRect();
        var x = Math.max(8, Math.min(a.left - c.left, c.width - menu.offsetWidth - 8));
        menu.style.left = x + 'px';
        menu.style.top = (a.bottom - c.top + 6) + 'px';
        if (!piloto) menu.querySelector('button').focus({ preventScroll: true });
    }
    function cerrarMenu() { menu.hidden = true; celdaMenu = null; }
    document.addEventListener('click', function (e) { if (!menu.hidden && !menu.contains(e.target) && e.target !== celdaMenu) cerrarMenu(); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !menu.hidden) { var d = celdaMenu; cerrarMenu(); if (d) d.focus(); } });

    // ── Pestañas ──────────────────────────────────────────────────────────
    var pestanas = [].slice.call(caja.querySelectorAll('[data-ver]'));
    function ver(cual) {
        actual = cual; antesDeLlenar = null; cerrarMenu();
        pestanas.forEach(function (b) { b.setAttribute('aria-pressed', b.dataset.ver === cual ? 'true' : 'false'); });
        pintarHoja();
    }
    pestanas.forEach(function (b) { b.addEventListener('click', function () { ver(b.dataset.ver); }); });
    document.querySelectorAll('a[data-probar]').forEach(function (a) { a.addEventListener('click', function () { ver(a.dataset.probar); }); });
    caja.classList.add('viva');
    ver('numeros');

    // Lo que usa la simulación de la portada (simula.js).
    function denuevo() { hojas = JSON.parse(inicio); hojas.palabras.escala = PALABRAS; hojas.letras.escala = LETRAS; antesDeLlenar = null; }
    raiz.SaiDemo = {
        caja: caja, menu: menu, cuentas: cuentas,
        piloto: function (si) { piloto = si; if (!si) { cerrarMenu(); refrescar(); } },
        ver: function (cual, limpio) { if (limpio) denuevo(); ver(cual); },
        decir: function (t) { pista.textContent = ''; pista.appendChild(el('span', '', t)); }
    };
})(this);
