/* FISMATT · SAI — lo mínimo que comparten todas las páginas.
   La página se lee entera sin este archivo: aquí solo hay dos mejoras. */
(function () {
    'use strict';

    // 1. Cuántas cosas hay en la cotización, junto al botón de la cabecera.
    try {
        var c = JSON.parse(localStorage.getItem('sai_cotizacion_v2') || 'null');
        if (c) {
            var n = c.docentes | 0;
            for (var k in (c.items || {})) n += c.items[k] | 0;
            var el = document.querySelector('.btn-carrito .n');
            if (el && n > 0) el.textContent = n;
        }
    } catch (e) { /* sin almacenamiento: el botón sale sin número */ }

    // 2. El video de YouTube solo se pide cuando alguien lo quiere ver.
    document.querySelectorAll('.video[data-yt]').forEach(function (caja) {
        var boton = caja.querySelector('button');
        if (!boton) return;
        boton.addEventListener('click', function () {
            var f = document.createElement('iframe');
            f.src = 'https://www.youtube-nocookie.com/embed/' + caja.dataset.yt + '?autoplay=1&rel=0';
            f.title = caja.dataset.titulo || 'Video';
            f.allow = 'accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture';
            f.allowFullscreen = true;
            caja.innerHTML = '';
            caja.appendChild(f);
        });
    });
    // 3. El chat de la página es el contacto principal (sin WhatsApp).
    //    Cualquier elemento con data-chat="mensaje" abre el chat con el
    //    mensaje ya escrito; el visitante solo pulsa enviar.
    function hostChat() {
        var hijos = document.body ? document.body.children : [];
        for (var i = 0; i < hijos.length; i++) {
            if (hijos[i].shadowRoot && hijos[i].shadowRoot.querySelector('.burbuja')) return hijos[i];
        }
        return null;
    }
    function abrirChat(texto, intentos) {
        texto = texto || 'Hola, tengo una pregunta';
        if (window.FismattChat && window.FismattChat.abrir) { window.FismattChat.abrir(texto); return; }
        var host = hostChat();
        if (!host) {
            // El chat aún carga: se espera un poco; si esta página no lo tiene, a Precios.
            var hayWidget = !!document.querySelector('script[src*="widget.js"]');
            if (hayWidget && (intentos | 0) < 20) { setTimeout(function () { abrirChat(texto, (intentos | 0) + 1); }, 150); return; }
            location.href = '/precios.html?chat=' + encodeURIComponent(texto);
            return;
        }
        var r = host.shadowRoot, panel = r.querySelector('.panel');
        if (!panel || !panel.classList.contains('abierto')) r.querySelector('.burbuja').click();
        var campo = r.querySelector('textarea');
        if (campo) {
            campo.value = texto;
            campo.dispatchEvent(new Event('input', { bubbles: true }));
            setTimeout(function () { campo.focus(); }, 80);
        }
    }
    window.FismattAbrirChat = abrirChat;
    document.addEventListener('click', function (e) {
        var el = e.target.closest && e.target.closest('[data-chat]');
        if (!el) return;
        e.preventDefault();
        abrirChat(el.getAttribute('data-chat'));
    });
    // Llegó desde otra página con un mensaje para el chat.
    var m = /[?&]chat=([^&]+)/.exec(location.search);
    if (m) {
        var texto = decodeURIComponent(m[1].replace(/\+/g, ' '));
        var abrirAlCargar = function () { setTimeout(function () { abrirChat(texto); }, 300); };
        if (document.readyState === 'complete') abrirAlCargar(); else window.addEventListener('load', abrirAlCargar);
    }
})();
