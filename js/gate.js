/* ==========================================================================
   GATE APP: TÁCH CHỮ GỢN SÓNG, LỌC CHẤT LỎNG SVG, TIA QUÉT & NGHIÊNG 3D
   ========================================================================== */

(function () {
  var liquidAnimId = null;

  function syncScrollLock() {
    var lightboxModal = document.getElementById('lightboxModal');
    var anyOpen = Boolean(lightboxModal && !lightboxModal.hidden);
    document.body.style.overflow = anyOpen ? 'hidden' : '';
  }

  function showToast(message) {
    var container = document.getElementById('toastContainer');
    if (!container) return;

    var el = document.createElement('div');
    el.className = 'toast';
    el.textContent = message;
    container.appendChild(el);

    setTimeout(function () {
      el.style.opacity = '0';
      el.style.transition = 'opacity 0.25s ease';
      setTimeout(function () {
        if (el.parentNode) el.parentNode.removeChild(el);
      }, 260);
    }, 2800);
  }

  // Tách từng chữ cái của "Lăng Mạc" để chạy sóng mượt mà
  function splitTitleLetters() {
    var titleEl = document.getElementById('gateTitle');
    if (!titleEl) return;
    var text = titleEl.textContent.trim();
    titleEl.textContent = '';

    for (var i = 0; i < text.length; i++) {
      var ch = text[i];
      var span = document.createElement('span');
      if (ch === ' ') {
        span.className = 'title-space';
        span.innerHTML = '&nbsp;';
      } else {
        span.className = 'title-char';
        span.textContent = ch;
        span.style.setProperty('--char-i', i);
      }
      titleEl.appendChild(span);
    }
  }

  // Tạo vòng nhiễu sóng + tia quét ngang quang học tại đúng điểm chạm
  function spawnOpticalShockwave(x, y, withEcho, isThemeWave) {
    var layer = document.getElementById('rippleLayer');
    if (!layer) return;

    var ring = document.createElement('span');
    ring.className = 'touch-shockwave' + (isThemeWave ? ' touch-shockwave--theme' : '');
    ring.style.left = x + 'px';
    ring.style.top = y + 'px';
    layer.appendChild(ring);

    if (withEcho) {
      var echo = document.createElement('span');
      echo.className = 'touch-shockwave touch-shockwave--echo';
      echo.style.left = x + 'px';
      echo.style.top = y + 'px';
      layer.appendChild(echo);
      setTimeout(function () {
        if (echo.parentNode) echo.parentNode.removeChild(echo);
      }, 1300);
    }

    var scan = document.getElementById('waveScanLine');
    if (scan) {
      scan.style.setProperty('--scan-y', Math.max(0, y - 35) + 'px');
      scan.classList.remove('is-scanning');
      void scan.offsetWidth;
      scan.classList.add('is-scanning');
    }

    setTimeout(function () {
      if (ring.parentNode) ring.parentNode.removeChild(ring);
    }, 1000);
  }

  // Gợn sóng biến dạng chất lỏng SVG trực tiếp trên vòng chân dung
  function triggerLiquidAvatarRipple() {
    var target = document.getElementById('avatarLiquidTarget');
    var disp = document.getElementById('liquidDispMap');
    var turb = document.getElementById('liquidTurb');
    if (!target || !disp || !turb) return;

    if (liquidAnimId) window.cancelAnimationFrame(liquidAnimId);
    target.style.filter = 'url(#liquidWaveFilter)';

    var start = performance.now();
    var duration = 560;

    function step(now) {
      var t = Math.min(1, (now - start) / duration);
      var env = Math.sin(t * Math.PI);
      var scaleVal = env * 22;
      var freq = 0.02 + t * 0.03;

      disp.setAttribute('scale', scaleVal.toFixed(1));
      turb.setAttribute('baseFrequency', freq.toFixed(3) + ' 0.065');

      if (t < 1) {
        liquidAnimId = window.requestAnimationFrame(step);
      } else {
        disp.setAttribute('scale', '0');
        target.style.filter = '';
        liquidAnimId = null;
      }
    }

    liquidAnimId = window.requestAnimationFrame(step);
  }

  function triggerWaveGlitch(el) {
    if (!el) return;
    el.classList.remove('is-wave-glitched');
    void el.offsetWidth;
    el.classList.add('is-wave-glitched');
  }

  function hydrateLinks() {
    var links = (window.SITE_CONFIG && window.SITE_CONFIG.links) || {};
    document.querySelectorAll('[data-config-link]').forEach(function (el) {
      var key = el.getAttribute('data-config-link');
      var url = links[key] ? String(links[key]).trim() : '';

      if (url) {
        el.setAttribute('href', url);
        if (url.indexOf('http') === 0) {
          el.setAttribute('target', '_blank');
          el.setAttribute('rel', 'noopener noreferrer');
        }
      } else {
        el.addEventListener('click', function (e) {
          e.preventDefault();
          showToast('Chưa gắn liên kết "' + key + '" — Bạn có thể thêm link tại js/config.js.');
        });
      }
    });
  }

  function hydrateAvatar() {
    var imgs = (window.SITE_CONFIG && window.SITE_CONFIG.images) || {};
    var img = document.getElementById('gatePortraitImg');
    var fallback = document.getElementById('gatePortraitPlaceholder');
    if (!img || !imgs.gatePortrait) return;

    img.src = imgs.gatePortrait;
    img.onload = function () {
      img.classList.remove('is-hidden');
      if (fallback) fallback.classList.add('is-hidden');
    };
    img.onerror = function () {
      img.classList.add('is-hidden');
      if (fallback) fallback.classList.remove('is-hidden');
    };
  }

  function initPearlCursor() {
    var cursor = document.getElementById('pearlCursor');
    if (!cursor) return;
    if (!window.matchMedia || !window.matchMedia('(hover: hover) and (pointer: fine)').matches) return;

    var targetX = -100;
    var targetY = -100;
    var curX = -100;
    var curY = -100;
    var active = false;

    function tick() {
      curX += (targetX - curX) * 0.22;
      curY += (targetY - curY) * 0.22;
      cursor.style.transform = 'translate3d(' + curX.toFixed(1) + 'px, ' + curY.toFixed(1) + 'px, 0)';
      window.requestAnimationFrame(tick);
    }

    document.addEventListener('pointermove', function (e) {
      if (e.pointerType !== 'mouse') return;
      targetX = e.clientX;
      targetY = e.clientY;
      if (!active) {
        active = true;
        curX = targetX;
        curY = targetY;
        cursor.classList.add('is-visible');
        window.requestAnimationFrame(tick);
      }
      var hoverInteractive = e.target.closest('a, button, input');
      cursor.classList.toggle('is-hovering', Boolean(hoverInteractive));
    });

    document.addEventListener('mouseleave', function () {
      cursor.classList.remove('is-visible');
      active = false;
    });
  }

  function bindPortalInteractions() {
    var isFinePointer = window.matchMedia && window.matchMedia('(hover: hover) and (pointer: fine)').matches;
    var portals = document.querySelectorAll('.route-portal');

    portals.forEach(function (card) {
      var aura = card.getAttribute('data-route-aura');

      card.addEventListener('pointerenter', function (e) {
        if (aura) document.body.setAttribute('data-aura', aura);
        if (window.AmbientCanvas) window.AmbientCanvas.pulse(e.clientX, e.clientY);
      });

      if (isFinePointer) {
        card.addEventListener('pointermove', function (e) {
          var rect = card.getBoundingClientRect();
          var x = e.clientX - rect.left;
          var y = e.clientY - rect.top;
          var px = x / rect.width - 0.5;
          var py = y / rect.height - 0.5;

          card.style.setProperty('--mx', x.toFixed(1) + 'px');
          card.style.setProperty('--my', y.toFixed(1) + 'px');
          card.style.setProperty('--rx', (-py * 7).toFixed(2) + 'deg');
          card.style.setProperty('--ry', (px * 8).toFixed(2) + 'deg');
        });
      }

      card.addEventListener('pointerleave', function () {
        document.body.removeAttribute('data-aura');
        card.style.setProperty('--rx', '0deg');
        card.style.setProperty('--ry', '0deg');
      });

      card.addEventListener('pointerdown', function (e) {
        var rect = card.getBoundingClientRect();
        var ripple = document.createElement('span');
        ripple.className = 'portal-ripple';
        ripple.style.left = (e.clientX - rect.left) + 'px';
        ripple.style.top = (e.clientY - rect.top) + 'px';
        card.appendChild(ripple);
        setTimeout(function () {
          if (ripple.parentNode) ripple.parentNode.removeChild(ripple);
        }, 700);
      });
    });

    var curtain = document.getElementById('pageTransitionCurtain');
    document.querySelectorAll('[data-transition-link]').forEach(function (link) {
      link.addEventListener('click', function (e) {
        if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
        var href = link.getAttribute('href');
        if (!href || !curtain) return;
        e.preventDefault();
        spawnOpticalShockwave(e.clientX || window.innerWidth / 2, e.clientY || window.innerHeight / 2, true, false);
        curtain.classList.add('is-active');
        setTimeout(function () {
          window.location.href = href;
        }, 320);
      });
    });

    window.addEventListener('pageshow', function () {
      if (curtain) curtain.classList.remove('is-active');
    });
  }

  function bindGateActions() {
    var musicBtn = document.getElementById('gateStartMusicBtn');
    var avatarBtn = document.getElementById('gateAvatarTrigger');
    var jewelGalleryBtn = document.getElementById('avatarGalleryBtn');
    var gateTitle = document.getElementById('gateTitle');
    var crestBtn = document.getElementById('crestPulseBtn');
    var avatarStage = document.getElementById('avatarStage');
    var themeBtn = document.getElementById('themeToggleBtn');

    document.addEventListener('pointerdown', function (e) {
      if (e.target.closest('#radioPopover, #lightboxModal')) return;
      spawnOpticalShockwave(e.clientX, e.clientY, true, false);
    });

    if (crestBtn) {
      crestBtn.addEventListener('click', function () {
        triggerLiquidAvatarRipple();
        triggerWaveGlitch(gateTitle);
        gateTitle.classList.remove('is-char-waving');
        void gateTitle.offsetWidth;
        gateTitle.classList.add('is-char-waving');
        if (window.AmbientCanvas) {
          var rect = crestBtn.getBoundingClientRect();
          window.AmbientCanvas.pulse(rect.left + rect.width / 2, rect.top + rect.height / 2);
        }
      });
    }

    if (gateTitle) {
      gateTitle.addEventListener('click', function () {
        triggerWaveGlitch(gateTitle);
        gateTitle.classList.remove('is-char-waving');
        void gateTitle.offsetWidth;
        gateTitle.classList.add('is-char-waving');
        if (window.AmbientCanvas) {
          var r = gateTitle.getBoundingClientRect();
          window.AmbientCanvas.pulse(r.left + r.width / 2, r.top + r.height / 2);
        }
      });
    }

    if (themeBtn) {
      themeBtn.addEventListener('click', function (e) {
        var r = themeBtn.getBoundingClientRect();
        spawnOpticalShockwave(r.left + r.width / 2, r.top + r.height / 2, true, true);
        if (window.AmbientCanvas) window.AmbientCanvas.pulse(r.left + r.width / 2, r.top + r.height / 2);
      });
    }

    if (musicBtn) {
      musicBtn.addEventListener('click', function () {
        if (window.RadioManager) window.RadioManager.togglePlay();
      });
    }

    document.addEventListener('lm:radio-play', function () {
      document.body.classList.add('is-music-active');
    });

    if (avatarBtn) {
      avatarBtn.addEventListener('mouseenter', triggerLiquidAvatarRipple);
      avatarBtn.addEventListener('click', function () {
        triggerLiquidAvatarRipple();
        triggerWaveGlitch(avatarStage);
        setTimeout(function () {
          if (window.MediaManager) window.MediaManager.openLightbox('gatePortrait');
        }, 260);
      });
    }

    if (jewelGalleryBtn) {
      jewelGalleryBtn.addEventListener('click', function () {
        if (window.MediaManager) window.MediaManager.openLightbox();
      });
    }
  }

  document.addEventListener('DOMContentLoaded', function () {
    splitTitleLetters();
    hydrateLinks();
    hydrateAvatar();
    initPearlCursor();
    bindPortalInteractions();
    bindGateActions();

    var radioBtn = document.getElementById('radioPlayBtn');
    if (radioBtn) {
      radioBtn.addEventListener('click', function () {
        setTimeout(function () {
          var toggleEl = document.getElementById('radioToggleBtn');
          var isPlaying = toggleEl ? toggleEl.classList.contains('is-playing') : false;
          document.body.classList.toggle('is-music-active', isPlaying);
        }, 60);
      });
    }
  });

  window.GateApp = {
    toast: showToast,
    syncScrollLock: syncScrollLock
  };
})();