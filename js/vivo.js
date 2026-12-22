/* FISMATT · SAI — portada: videos, visor de documentos y equipo del visitante.
   Sin este archivo los videos y documentos se abren igual, como enlaces. */
(function () {
    'use strict';
    // Videos: solo se descarga el que se quiere ver.
    var video = document.querySelector('.cine video'), titulo = document.querySelector('.cine-t');
    var enlaces = [].slice.call(document.querySelectorAll('[data-video]'));
    enlaces.forEach(function (a) {
        a.addEventListener('click', function (e) {
            if (!video) return;
            e.preventDefault();
            enlaces.forEach(function (x) { x.removeAttribute('aria-current'); });
            a.setAttribute('aria-current', 'true');
            video.poster = 'assets/video/' + a.dataset.video + '.webp';
            video.src = a.getAttribute('href');
            titulo.querySelector('b').textContent = a.querySelector('b').textContent;
            titulo.querySelector('span').textContent = a.querySelector('span').textContent;
            var p = video.play(); if (p && p.catch) p.catch(function () { /* queda el botón de reproducir */ });
            if (video.getBoundingClientRect().top < 70) video.scrollIntoView({ block: 'center' });
        });
    });
    // Documentos a tamaño completo.
    var visor = document.querySelector('.visor');
    if (visor && visor.showModal) {
        document.querySelectorAll('[data-doc]').forEach(function (a) {
            a.addEventListener('click', function (e) {
                e.preventDefault();
                var i = visor.querySelector('img'); i.src = a.getAttribute('href'); i.alt = a.dataset.doc;
                visor.showModal(); visor.scrollTop = 0;
            });
        });
        visor.addEventListener('click', function (e) { if (e.target === visor) visor.close(); });
    }
    // El instalador de su equipo, señalado.
    var u = navigator.userAgent, so = /iPhone|iPad/.test(u) || (/Macintosh/.test(u) && navigator.maxTouchPoints > 1) ? 'ios' : /Android/.test(u) ? 'android' : /Windows/.test(u) ? 'win' : /Macintosh/.test(u) ? 'mac' : '';
    var suyo = so && document.querySelector('[data-so="' + so + '"]');
    if (suyo) suyo.classList.add('suyo');
})();
