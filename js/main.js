(function () {
  'use strict';

  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

  // Fixed header + next-show bar: publish its height (it wraps on small screens)
  // so the hero text and #next anchor clear it.
  var top = document.querySelector('.site-top');
  if (top) {
    var setTopHeight = function () {
      document.documentElement.style.setProperty('--top-h', top.offsetHeight + 'px');
    };
    setTopHeight();
    if ('ResizeObserver' in window) new ResizeObserver(setTopHeight).observe(top);
    else window.addEventListener('resize', setTopHeight);
  }

  // Hero slideshow: crossfade to the next photo every 3 seconds.
  var slides = document.querySelectorAll('#slides .slide');
  if (slides.length > 1) {
    var current = 0;
    var timer = null;

    var next = function () {
      var upcoming = slides[(current + 1) % slides.length];
      // Lazy images further down the stack may not be loaded yet; nudge them.
      upcoming.loading = 'eager';
      slides[current].classList.remove('is-active');
      current = (current + 1) % slides.length;
      upcoming.classList.add('is-active');
    };

    var start = function () {
      if (timer || reduceMotion.matches || document.hidden) return;
      timer = setInterval(next, 3000);
    };
    var stop = function () {
      clearInterval(timer);
      timer = null;
    };

    // Start loading the second slide once the first is in.
    window.addEventListener('load', function () { slides[1].loading = 'eager'; });
    document.addEventListener('visibilitychange', function () {
      if (document.hidden) stop(); else start();
    });
    reduceMotion.addEventListener('change', function () {
      if (reduceMotion.matches) stop(); else start();
    });
    start();
  }

  // Reels marquee: duplicate the set so translateX(-50%) loops seamlessly,
  // and keep the scroll speed constant (px/s) whatever the card size.
  var track = document.querySelector('.reels-track');
  var set = track && track.querySelector('.reels-set');
  if (set) {
    var PX_PER_SECOND = 70;

    // Shuffle the cards (Fisher–Yates) so each visit starts somewhere new.
    var cards = Array.prototype.slice.call(set.children);
    for (var i = cards.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1));
      var tmp = cards[i]; cards[i] = cards[j]; cards[j] = tmp;
    }
    cards.forEach(function (card) { set.appendChild(card); });

    var clone = set.cloneNode(true);
    clone.setAttribute('aria-hidden', 'true');
    clone.querySelectorAll('img').forEach(function (img) { img.alt = ''; });
    // Only the original video plays; the copy shows its poster frame.
    clone.querySelectorAll('video').forEach(function (video) {
      var img = document.createElement('img');
      img.src = video.getAttribute('poster');
      img.alt = '';
      img.width = video.width;
      img.height = video.height;
      img.loading = 'lazy';
      video.replaceWith(img);
    });
    track.appendChild(clone);

    var setSpeed = function () {
      var width = set.getBoundingClientRect().width;
      if (width) track.style.animationDuration = (width / PX_PER_SECOND) + 's';
    };
    setSpeed();
    window.addEventListener('resize', setSpeed);
    // Image widths settle as they load (height is fixed, width follows aspect-ratio).
    window.addEventListener('load', setSpeed);

    // Play the story video only while the strip is on screen and motion is allowed.
    var video = set.querySelector('video');
    if (video && 'IntersectionObserver' in window) {
      new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting && !reduceMotion.matches) {
            var p = video.play();
            if (p && p.catch) p.catch(function () {});
          } else {
            video.pause();
          }
        });
      }).observe(video);
    }
  }

  // Footer year
  var year = document.getElementById('year');
  if (year) year.textContent = new Date().getFullYear();
})();
