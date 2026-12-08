/* ==========================================================
   DIANA G. NAIL STUDIO — main.js
   Menú móvil, desplazamiento suave, animaciones al hacer scroll,
   validación básica del formulario y efecto en botones.
   ========================================================== */
(function () {
  'use strict';

  document.documentElement.classList.add('js');

  var header = document.getElementById('site-header');
  var toggle = document.getElementById('nav-toggle');
  var nav = document.getElementById('main-nav');

  /* ---------- Menú desplegable en celulares ---------- */
  function setMenu(open) {
    if (!toggle || !nav) return;
    nav.classList.toggle('is-open', open);
    toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
    toggle.setAttribute('aria-label', open ? 'Cerrar menú' : 'Abrir menú');
  }

  if (toggle && nav) {
    toggle.addEventListener('click', function () {
      setMenu(toggle.getAttribute('aria-expanded') !== 'true');
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') setMenu(false);
    });
    document.addEventListener('click', function (e) {
      if (!nav.contains(e.target) && !toggle.contains(e.target)) setMenu(false);
    });
  }

  /* ---------- Sombra del encabezado al desplazarse ---------- */
  function onScroll() {
    if (header) header.classList.toggle('is-scrolled', window.scrollY > 10);
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* ---------- Navegación suave entre secciones ---------- */
  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  document.querySelectorAll('a[href*="#"]').forEach(function (link) {
    link.addEventListener('click', function (e) {
      var url = new URL(link.href, window.location.href);
      if (url.pathname !== window.location.pathname || !url.hash || url.hash === '#') return;
      var target = document.getElementById(url.hash.slice(1));
      if (!target) return;
      e.preventDefault();
      var offset = header ? header.offsetHeight : 0;
      var top = target.getBoundingClientRect().top + window.pageYOffset - offset;
      window.scrollTo({ top: top, behavior: reduceMotion ? 'auto' : 'smooth' });
      history.replaceState(null, '', url.hash);
      setMenu(false);
    });
  });

  /* ---------- Animaciones al desplazarse ---------- */
  var reveals = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window) {
    var observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
    reveals.forEach(function (el, i) {
      el.style.transitionDelay = ((i % 3) * 90) + 'ms';
      observer.observe(el);
    });
  } else {
    reveals.forEach(function (el) { el.classList.add('is-visible'); });
  }

  /* ---------- Efecto visual en botones ---------- */
  document.querySelectorAll('.btn').forEach(function (btn) {
    btn.addEventListener('click', function (e) {
      var rect = btn.getBoundingClientRect();
      var size = Math.max(rect.width, rect.height);
      var wave = document.createElement('span');
      wave.className = 'ripple';
      wave.style.width = wave.style.height = size + 'px';
      wave.style.left = (e.clientX - rect.left - size / 2) + 'px';
      wave.style.top = (e.clientY - rect.top - size / 2) + 'px';
      btn.appendChild(wave);
      setTimeout(function () { wave.remove(); }, 650);
    });
  });

  /* ---------- Preseleccionar el servicio desde los botones ---------- */
  var form = document.getElementById('contact-form');
  var selectServicio = document.getElementById('servicio');

  document.querySelectorAll('[data-servicio]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      if (!selectServicio) return;
      var valor = btn.getAttribute('data-servicio');
      var existe = Array.prototype.some.call(selectServicio.options, function (o) { return o.value === valor; });
      if (existe) selectServicio.value = valor;
    });
  });

  /* ---------- Validación básica del formulario ---------- */
  if (form) {
    var campos = {
      nombre: document.getElementById('nombre'),
      contacto: document.getElementById('contacto-dato'),
      servicio: selectServicio,
      fecha: document.getElementById('fecha')
    };

    // La fecha deseada no puede ser anterior a hoy
    if (campos.fecha) {
      var hoy = new Date();
      var mes = ('0' + (hoy.getMonth() + 1)).slice(-2);
      var dia = ('0' + hoy.getDate()).slice(-2);
      campos.fecha.min = hoy.getFullYear() + '-' + mes + '-' + dia;
    }

    var mostrarError = function (clave, mensaje) {
      var campo = campos[clave];
      var caja = document.getElementById('error-' + clave);
      if (!campo || !caja) return;
      caja.textContent = mensaje;
      campo.classList.toggle('invalid', Boolean(mensaje));
      if (mensaje) campo.setAttribute('aria-invalid', 'true');
      else campo.removeAttribute('aria-invalid');
    };

    var validar = {
      nombre: function (v) {
        return v.trim().length >= 2 ? '' : 'Escribe tu nombre.';
      },
      contacto: function (v) {
        var dato = v.trim();
        var correo = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(dato);
        var digitos = dato.replace(/\D/g, '');
        var telefono = /^[\d\s()+\-]+$/.test(dato) && digitos.length >= 7 && digitos.length <= 15;
        return (correo || telefono) ? '' : 'Escribe un teléfono o un correo válido.';
      },
      servicio: function (v) {
        return v ? '' : 'Elige el servicio que te interesa.';
      },
      fecha: function (v) {
        if (!v || !campos.fecha.min) return '';
        return v >= campos.fecha.min ? '' : 'Elige una fecha de hoy en adelante.';
      }
    };

    Object.keys(validar).forEach(function (clave) {
      var campo = campos[clave];
      if (!campo) return;
      campo.addEventListener('blur', function () { mostrarError(clave, validar[clave](campo.value)); });
      campo.addEventListener('input', function () {
        if (campo.classList.contains('invalid')) mostrarError(clave, validar[clave](campo.value));
      });
    });

    form.addEventListener('submit', function (e) {
      var primero = null;
      Object.keys(validar).forEach(function (clave) {
        var campo = campos[clave];
        if (!campo) return;
        var mensaje = validar[clave](campo.value);
        mostrarError(clave, mensaje);
        if (mensaje && !primero) primero = campo;
      });
      if (primero) {
        e.preventDefault();
        primero.focus();
      }
    });
  }
  
// ==================================
// VENTANA EMERGENTE DE PRECIOS
// ==================================

const priceModal = document.getElementById("price-modal");
const priceProduct = document.getElementById("price-product");
const priceAmount = document.getElementById("price-amount");

const priceClose = document.getElementById("price-close");
const priceCloseText = document.getElementById("price-close-text");

let previousOverflow = "";

if (priceModal && priceProduct && priceAmount) {

  document.querySelectorAll(".price-link").forEach((link) => {

    link.addEventListener("click", (event) => {
      event.preventDefault();

      const product = link.dataset.producto;
      const price = Number(link.dataset.precio);

      priceProduct.textContent = product;

      priceAmount.textContent = price.toLocaleString("es-MX", {
        style: "currency",
        currency: "MXN"
      });

      previousOverflow = document.body.style.overflow;

      priceModal.hidden = false;
      document.body.style.overflow = "hidden";

      if (priceClose) priceClose.focus();
    });

  });

  function closePriceModal() {
    priceModal.hidden = true;
    document.body.style.overflow = previousOverflow;
  }

  if (priceClose) {
    priceClose.addEventListener("click", closePriceModal);
  }

  if (priceCloseText) {
    priceCloseText.addEventListener("click", closePriceModal);
  }

  priceModal.addEventListener("click", (event) => {
    if (event.target === priceModal) {
      closePriceModal();
    }
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && !priceModal.hidden) {
      closePriceModal();
    }
  });

}

})();
