/* ==========================================================================
   GATE APP: HYDRATE CONFIG LINKS, IMAGES, MOBILE DRAWER & TOAST
   ========================================================================== */

(function () {
  function syncScrollLock() {
    var videoModal = document.getElementById('videoModal');
    var lightboxModal = document.getElementById('lightboxModal');
    var drawer = document.getElementById('mobileDrawer');
    var anyOpen =
      (videoModal && !videoModal.hidden) ||
      (lightboxModal && !lightboxModal.hidden) ||
      (drawer && !drawer.hidden);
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
    var linkEls = document.querySelectorAll('[data-config-link]');

    linkEls.forEach(function (el) {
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

  function bindImageSlot(imgId, url, placeholderEl) {
    var img = document.getElementById(imgId);
    if (!img || !url) return;

    img.src = url;
    img.onload = function () {
      img.classList.remove('is-hidden');
      if (placeholderEl) placeholderEl.classList.add('is-hidden');
    };
    img.onerror = function () {
      img.classList.add('is-hidden');
      if (placeholderEl) placeholderEl.classList.remove('is-hidden');
    };
  }

  function hydrateImages() {
    var imgs = (window.SITE_CONFIG && window.SITE_CONFIG.images) || {};
    var portraitPh = document.getElementById('gatePortraitPlaceholder');
    bindImageSlot('gatePortraitImg', imgs.gatePortrait, portraitPh);

    var r1Card = document.querySelector('.route-card--fixed .route-banner-fallback');
    var r2Card = document.querySelector('.route-card--free .route-banner-fallback');
    bindImageSlot('route1BannerImg', imgs.route1Banner, r1Card);
    bindImageSlot('route2BannerImg', imgs.route2Banner, r2Card);
  }

  function initMobileDrawer() {
    var openBtn = document.getElementById('mobileMenuBtn');
    var closeBtn = document.getElementById('mobileDrawerClose');
    var drawer = document.getElementById('mobileDrawer');
    var backdrop = document.getElementById('mobileDrawerBackdrop');

    function openDrawer() {
      if (!drawer || !backdrop) return;
      drawer.hidden = false;
      backdrop.hidden = false;
      if (openBtn) openBtn.setAttribute('aria-expanded', 'true');
      syncScrollLock();
    }

    function closeDrawer() {
      if (!drawer || !backdrop) return;
      drawer.hidden = true;
      backdrop.hidden = true;
      if (openBtn) openBtn.setAttribute('aria-expanded', 'false');
      syncScrollLock();
    }

    if (openBtn) openBtn.addEventListener('click', openDrawer);
    if (closeBtn) closeBtn.addEventListener('click', closeDrawer);
    if (backdrop) backdrop.addEventListener('click', closeDrawer);

    document.querySelectorAll('[data-close-drawer]').forEach(function (item) {
      item.addEventListener('click', closeDrawer);
    });

    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') closeDrawer();
    });
  }

  function bindGateActions() {
    var musicBtn = document.getElementById('gateStartMusicBtn');
    var videoBtn = document.getElementById('gateOpenVideoBtn');
    var dockVideoBtn = document.getElementById('dockVideoBtn');
    var drawerVideoBtn = document.getElementById('drawerOpenVideoBtn');
    var zoomPortraitBtn = document.getElementById('portraitZoomBtn');
    var dockGalleryBtn = document.getElementById('dockGalleryBtn');
    var drawerGalleryBtn = document.getElementById('drawerOpenGalleryBtn');
    var drawerRadioBtn = document.getElementById('drawerOpenRadioBtn');

    if (musicBtn) {
      musicBtn.addEventListener('click', function () {
        if (window.RadioManager) {
          window.RadioManager.open();
          window.RadioManager.play();
        }
      });
    }

    if (drawerRadioBtn) {
      drawerRadioBtn.addEventListener('click', function () {
        if (window.RadioManager) window.RadioManager.open();
      });
    }

    [videoBtn, dockVideoBtn, drawerVideoBtn].forEach(function (btn) {
      if (btn) {
        btn.addEventListener('click', function () {
          if (window.MediaManager) window.MediaManager.openVideo();
        });
      }
    });

    if (zoomPortraitBtn) {
      zoomPortraitBtn.addEventListener('click', function () {
        if (window.MediaManager) window.MediaManager.openLightbox('gatePortrait');
      });
    }

    [dockGalleryBtn, drawerGalleryBtn].forEach(function (btn) {
      if (btn) {
        btn.addEventListener('click', function () {
          if (window.MediaManager) window.MediaManager.openLightbox();
        });
      }
    });

    document.querySelectorAll('[data-preview-image]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var key = btn.getAttribute('data-preview-image');
        if (window.MediaManager) window.MediaManager.openLightbox(key);
      });
    });
  }

  document.addEventListener('DOMContentLoaded', function () {
    hydrateLinks();
    hydrateImages();
    initMobileDrawer();
    bindGateActions();
  });

  window.GateApp = {
    toast: showToast,
    syncScrollLock: syncScrollLock
  };
})();