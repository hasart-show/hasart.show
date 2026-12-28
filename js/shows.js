(function () {
  'use strict';

  // Publish the sticky header's height so artist links land just below it.
  var top = document.querySelector('.site-top');
  if (top) {
    var setTopHeight = function () {
      document.documentElement.style.setProperty('--top-h', top.offsetHeight + 'px');
    };
    setTopHeight();
    if ('ResizeObserver' in window) new ResizeObserver(setTopHeight).observe(top);
    else window.addEventListener('resize', setTopHeight);
  }

  // Publish each photo column's height for its sticky offset in css/shows.css.
  if ('ResizeObserver' in window) {
    var mediaObserver = new ResizeObserver(function (entries) {
      entries.forEach(function (entry) {
        entry.target.style.setProperty('--media-h', entry.target.offsetHeight + 'px');
      });
    });
    document.querySelectorAll('.mono-media').forEach(function (el) { mediaObserver.observe(el); });
  }

  var lightbox = document.getElementById('lightbox');
  if (lightbox && typeof lightbox.showModal === 'function') {
    var lbImg = lightbox.querySelector('img');
    var lbCap = lightbox.querySelector('figcaption');

    document.querySelectorAll('[data-lightbox]').forEach(function (img) {
      img.tabIndex = 0;
      img.setAttribute('role', 'button');
      var open = function () {
        var srcset = img.getAttribute('srcset');
        var largest = srcset ? srcset.split(',').pop().trim().split(/\s+/)[0] : img.currentSrc || img.src;
        lbImg.src = largest;
        lbImg.alt = img.alt;
        var caption = img.parentNode.querySelector('figcaption');
        if (lbCap) lbCap.textContent = caption ? caption.textContent : img.alt;
        lightbox.showModal();
      };
      img.addEventListener('click', open);
      img.addEventListener('keydown', function (e) {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          open();
        }
      });
    });

    lightbox.addEventListener('click', function (e) {
      if (e.target === lightbox || e.target.classList.contains('lightbox-close')) {
        lightbox.close();
      }
    });
  }

  var year = document.getElementById('year');
  if (year) year.textContent = new Date().getFullYear();
})();
