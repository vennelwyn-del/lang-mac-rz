/* ==========================================================================
   GATE APP: HYDRATE CONFIG LINKS, AVATAR, RADIO/VIDEO/GALLERY & TOAST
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
    }, 3000);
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

  function bindGateActions() {
    var musicBtn = document.getElementById('gateStartMusicBtn');
    var videoBtn = document.getElementById('gateOpenVideoBtn');
    var galleryBtn = document.getElementById('gateOpenGalleryBtn');
    var avatarBtn = document.getElementById('gateAvatarTrigger');

    if (musicBtn) {
      musicBtn.addEventListener('click', function () {
        if (window.RadioManager) {
          window.RadioManager.open();
          window.RadioManager.play();
        }
      });
    }

    if (videoBtn) {
      videoBtn.addEventListener('click', function () {
        if (window.MediaManager) window.MediaManager.openVideo();
      });
    }

    if (galleryBtn) {
      galleryBtn.addEventListener('click', function () {
        if (window.MediaManager) window.MediaManager.openLightbox();
      });
    }

    if (avatarBtn) {
      avatarBtn.addEventListener('click', function () {
        if (window.MediaManager) window.MediaManager.openLightbox('gatePortrait');
      });
    }
  }

  document.addEventListener('DOMContentLoaded', function () {
    hydrateLinks();
    hydrateAvatar();
    bindGateActions();
  });

  window.GateApp = {
    toast: showToast,
    syncScrollLock: syncScrollLock
  };
})();