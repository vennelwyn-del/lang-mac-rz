/* ==========================================================================
   GATE APP: HYDRATE LINKS, AVATAR JEWELS, ROUTE AURA & PAGE TRANSITION
   ========================================================================== */

(function () {
  function syncScrollLock() {
    var videoModal = document.getElementById('videoModal');
    var lightboxModal = document.getElementById('lightboxModal');
    var anyOpen =
      (videoModal && !videoModal.hidden) ||
      (lightboxModal && !lightboxModal.hidden);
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

  function bindPortalEffects() {
    var portals = document.querySelectorAll('.route-portal');
    portals.forEach(function (card) {
      var aura = card.getAttribute('data-route-aura');
      card.addEventListener('pointerenter', function () {
        if (aura) document.body.setAttribute('data-aura', aura);
        if (window.AmbientCanvas) window.AmbientCanvas.pulse();
      });
      card.addEventListener('pointerleave', function () {
        document.body.removeAttribute('data-aura');
      });
    });

    // Chuyển trang mượt bằng màn sương đại dương
    var curtain = document.getElementById('pageTransitionCurtain');
    document.querySelectorAll('[data-transition-link]').forEach(function (link) {
      link.addEventListener('click', function (e) {
        if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
        var href = link.getAttribute('href');
        if (!href || !curtain) return;
        e.preventDefault();
        curtain.classList.add('is-active');
        setTimeout(function () {
          window.location.href = href;
        }, 320);
      });
    });

    // Reset curtain nếu người dùng bấm Back trên iOS Safari
    window.addEventListener('pageshow', function () {
      if (curtain) curtain.classList.remove('is-active');
    });
  }

  function bindGateActions() {
    var musicBtn = document.getElementById('gateStartMusicBtn');
    var avatarBtn = document.getElementById('gateAvatarTrigger');
    var jewelGalleryBtn = document.getElementById('avatarGalleryBtn');
    var jewelVideoBtn = document.getElementById('avatarVideoBtn');

    if (musicBtn) {
      musicBtn.addEventListener('click', function () {
        if (window.RadioManager) {
          window.RadioManager.togglePlay();
        }
      });
    }

    if (avatarBtn) {
      avatarBtn.addEventListener('click', function () {
        if (window.MediaManager) window.MediaManager.openLightbox('gatePortrait');
      });
    }

    if (jewelGalleryBtn) {
      jewelGalleryBtn.addEventListener('click', function () {
        if (window.MediaManager) window.MediaManager.openLightbox();
      });
    }

    if (jewelVideoBtn) {
      jewelVideoBtn.addEventListener('click', function () {
        if (window.MediaManager) window.MediaManager.openVideo();
      });
    }
  }

  document.addEventListener('DOMContentLoaded', function () {
    hydrateLinks();
    hydrateAvatar();
    bindPortalEffects();
    bindGateActions();
  });

  window.GateApp = {
    toast: showToast,
    syncScrollLock: syncScrollLock
  };
})();