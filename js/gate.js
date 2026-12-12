/* ==========================================================================
   GATE APP: MƯỢT 60FPS, TÁCH CHỮ GỢN SÓNG, CHẠM NHIỄU SÓNG & NGHIÊNG 3D
   ========================================================================== */

(function () {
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

  // Tạo vòng nhiễu sóng quang học + tia quét ngang (không gây lag GPU)
  function spawnOpticalShockwave(x, y, withEcho, isThemeWave) {
    var layer = document.getElementById('rippleLayer');
    if (!layer) return;

    // Giới hạn số phần tử DOM đồng thời để không nghẽn nếu bấm liên tục
    if (layer.children.length > 8) {
      var first = layer.querySelector('.touch-shockwave');
      if (first) layer.removeChild(first);
    }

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
      }, 1150);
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
    }, 900);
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

  // Con trỏ ngọc trai PC (tự dừng rAF khi chuột đứng yên để không tốn CPU)
  function initPearlCursor() {
    var cursor = document.getElementById('pearlCursor');
    if (!cursor) return;
    if (!window.matchMedia || !window.matchMedia('(hover: hover) and (pointer: fine)').matches) return;

    var targetX = -100;
    var targetY = -100;
    var curX = -100;
    var curY = -100;
    var rafRunning = false;

    function tick() {
      var dx = targetX - curX;
      var dy = targetY - curY;
      curX += dx * 0.24;
      curY += dy * 0.24;
      cursor.style.transform = 'translate3d(' + curX.toFixed(1) + 'px, ' + curY.toFixed(1) + 'px, 0)';

      if (Math.abs(dx) > 0.35 || Math.abs(dy) > 0.35) {
        window.requestAnimationFrame(tick);
      } else {
        rafRunning = false;
      }
    }

    document.addEventListener('pointermove', function (e) {
      if (e.pointerType !== 'mouse') return;
      targetX = e.clientX;
      targetY = e.clientY;
      if (!cursor.classList.contains('is-visible')) {
        curX = targetX;
        curY = targetY;
        cursor.classList.add('is-visible');
      }
      if (!rafRunning) {
        rafRunning = true;
        window.requestAnimationFrame(tick);
      }
      var hoverInteractive = e.target.closest('a, button, input');
      cursor.classList.toggle('is-hovering', Boolean(hoverInteractive));
    });

    document.addEventListener('mouseleave', function () {
      cursor.classList.remove('is-visible');
      rafRunning = false;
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
          card.style.setProperty('--rx', (-py * 6).toFixed(2) + 'deg');
          card.style.setProperty('--ry', (px * 7).toFixed(2) + 'deg');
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
        }, 650);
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
        }, 300);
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
        triggerWaveGlitch(avatarStage);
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
      themeBtn.addEventListener('click', function () {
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

    if (avatarBtn) {
      avatarBtn.addEventListener('click', function () {
        triggerWaveGlitch(avatarStage);
        setTimeout(function () {
          if (window.MediaManager) window.MediaManager.openLightbox('gatePortrait');
        }, 180);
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
  });

  window.GateApp = {
    toast: showToast,
    syncScrollLock: syncScrollLock
  };
})();