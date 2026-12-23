(function () {
  'use strict';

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
        if (lbCap) lbCap.textContent = img.alt;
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
