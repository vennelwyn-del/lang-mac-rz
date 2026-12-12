/* ==========================================================================
   MEDIA MANAGER: VIDEO NỀN ĐỒNG BỘ GIỮA GATE & 2 TUYẾN + LIGHTBOX ẢNH
   ========================================================================== */

(function () {
  var galleryItems = [];
  var currentGalleryIdx = 0;
  var VIDEO_TIME_KEY = 'lm_video_time';

  function showToast(msg) {
    if (window.GateApp && typeof window.GateApp.toast === 'function') {
      window.GateApp.toast(msg);
    }
  }

  function syncScrollLock() {
    if (window.GateApp && typeof window.GateApp.syncScrollLock === 'function') {
      window.GateApp.syncScrollLock();
      return;
    }
    var lightboxModal = document.getElementById('lightboxModal');
    var drawer = document.getElementById('mobileDrawer');
    var anyOpen =
      (lightboxModal && !lightboxModal.hidden) ||
      (drawer && !drawer.hidden);
    document.body.style.overflow = anyOpen ? 'hidden' : '';
  }

  function initBackdropMedia() {
    var cfg = window.SITE_CONFIG || {};
    var mediaCfg = cfg.media || {};
    var videoEl = document.getElementById('gateBgVideo');
    var posterEl = document.getElementById('gateBackdropImg');
    var soundBtn = document.getElementById('videoSoundToggle');
    var soundIcon = document.getElementById('videoSoundIcon');
    var soundLabel = document.getElementById('videoSoundLabel');

    if (posterEl && mediaCfg.gateBgPoster) {
      posterEl.src = mediaCfg.gateBgPoster;
      posterEl.classList.remove('is-hidden');
      posterEl.onerror = function () {
        posterEl.classList.add('is-hidden');
      };
    }

    if (videoEl && mediaCfg.gateBgVideo) {
      videoEl.src = mediaCfg.gateBgVideo;
      if (mediaCfg.gateBgPoster) videoEl.poster = mediaCfg.gateBgPoster;
      videoEl.classList.remove('is-hidden');
      videoEl.muted = true;

      // Nối tiếp đúng giây video đang phát khi chuyển giữa Gate / Tuyến 1 / Tuyến 2
      videoEl.addEventListener('loadedmetadata', function restoreVideoPos() {
        videoEl.removeEventListener('loadedmetadata', restoreVideoPos);
        try {
          var savedT = parseFloat(sessionStorage.getItem(VIDEO_TIME_KEY));
          if (!isNaN(savedT) && Number.isFinite(videoEl.duration) && savedT > 0 && savedT < videoEl.duration) {
            videoEl.currentTime = savedT;
          }
        } catch (e) {}
      });

      var lastSaved = 0;
      videoEl.addEventListener('timeupdate', function () {
        var now = Date.now();
        if (now - lastSaved > 900) {
          lastSaved = now;
          try {
            sessionStorage.setItem(VIDEO_TIME_KEY, String(videoEl.currentTime || 0));
          } catch (e) {}
        }
      });

      window.addEventListener('pagehide', function () {
        try {
          sessionStorage.setItem(VIDEO_TIME_KEY, String(videoEl.currentTime || 0));
        } catch (e) {}
      });

      videoEl.play().catch(function () {});
    }

    function updateSoundUI(isUnmuted) {
      if (!soundBtn) return;
      soundBtn.setAttribute('aria-pressed', String(isUnmuted));
      if (soundIcon) soundIcon.textContent = isUnmuted ? '🔊' : '▶';
      if (soundLabel) soundLabel.textContent = isUnmuted ? 'Tiếng video: Bật' : 'Tiếng video: Tắt';
    }

    if (soundBtn) {
      soundBtn.addEventListener('click', function () {
        if (!videoEl || !mediaCfg.gateBgVideo) {
          showToast('Chưa gắn link video nền (gateBgVideo) trong js/config.js.');
          return;
        }
        var nextUnmuted = videoEl.muted;
        videoEl.muted = !nextUnmuted;
        if (nextUnmuted) {
          document.dispatchEvent(new CustomEvent('lm:video-unmute'));
          videoEl.play().catch(function () {});
        }
        updateSoundUI(nextUnmuted);
      });
    }

    document.addEventListener('lm:radio-play', function () {
      if (videoEl && !videoEl.muted) {
        videoEl.muted = true;
        updateSoundUI(false);
      }
    });

    document.addEventListener('visibilitychange', function () {
      if (!videoEl || !mediaCfg.gateBgVideo) return;
      if (document.hidden) videoEl.pause();
      else videoEl.play().catch(function () {});
    });
  }

  function collectGallery() {
    var imgCfg = (window.SITE_CONFIG && window.SITE_CONFIG.images) || {};
    var rawList = Array.isArray(imgCfg.gallery) ? imgCfg.gallery : [];
    var fallbackMap = [imgCfg.gatePortrait, imgCfg.route1Banner, imgCfg.route2Banner];

    galleryItems = rawList
      .map(function (item, idx) {
        return {
          title: item.title || 'Tư liệu Lăng Mạc',
          subtitle: item.subtitle || 'Thượng Hải',
          url: item.url || fallbackMap[idx] || ''
        };
      })
      .filter(function (item) {
        return Boolean(item.url);
      });

    if (!galleryItems.length) {
      [
        { title: 'Lăng Mạc · Chân dung chính', subtitle: 'Cổng Gate', url: imgCfg.gatePortrait },
        { title: 'Tuyến 01 · User Cố Định', subtitle: 'Thiếu Gia Trở Về', url: imgCfg.route1Banner },
        { title: 'Tuyến 02 · User Tự Do', subtitle: 'Thân Phận Tự Do', url: imgCfg.route2Banner }
      ].forEach(function (entry) {
        if (entry.url) galleryItems.push(entry);
      });
    }
  }

  function renderLightboxItem() {
    var content = document.getElementById('lightboxContent');
    var titleEl = document.getElementById('lightboxTitle');
    var subEl = document.getElementById('lightboxSub');
    var counterEl = document.getElementById('lightboxCounter');
    var prevBtn = document.getElementById('lightboxPrev');
    var nextBtn = document.getElementById('lightboxNext');
    if (!content) return;

    content.innerHTML = '';
    if (!galleryItems.length) {
      if (titleEl) titleEl.textContent = 'Chưa có ảnh';
      if (subEl) subEl.textContent = 'THƯ VIỆN ẢNH';
      if (counterEl) counterEl.textContent = 'Thêm link ảnh tại mục images trong js/config.js';
      content.innerHTML =
        '<div class="modal-empty-state" style="color: var(--text-primary);">' +
        '<strong>Chưa gắn đường dẫn ảnh</strong>' +
        '<p style="color: var(--text-muted);">Hãy điền link ảnh vào <code>js/config.js</code> để hiển thị tại đây.</p>' +
        '</div>';
      if (prevBtn) prevBtn.style.display = 'none';
      if (nextBtn) nextBtn.style.display = 'none';
      return;
    }

    var item = galleryItems[currentGalleryIdx];
    var img = document.createElement('img');
    img.src = item.url;
    img.alt = item.title;
    content.appendChild(img);

    if (titleEl) titleEl.textContent = item.title;
    if (subEl) subEl.textContent = item.subtitle;
    if (counterEl) counterEl.textContent = (currentGalleryIdx + 1) + ' / ' + galleryItems.length;

    var showArrows = galleryItems.length > 1;
    if (prevBtn) prevBtn.style.display = showArrows ? 'inline-flex' : 'none';
    if (nextBtn) nextBtn.style.display = showArrows ? 'inline-flex' : 'none';
  }

  function openLightbox(preferredKey) {
    collectGallery();
    var imgCfg = (window.SITE_CONFIG && window.SITE_CONFIG.images) || {};
    var targetUrl = preferredKey ? imgCfg[preferredKey] : '';

    currentGalleryIdx = 0;
    if (targetUrl && galleryItems.length) {
      var foundIdx = galleryItems.findIndex(function (it) {
        return it.url === targetUrl;
      });
      if (foundIdx >= 0) currentGalleryIdx = foundIdx;
    }

    renderLightboxItem();
    var modal = document.getElementById('lightboxModal');
    if (modal) {
      modal.hidden = false;
      syncScrollLock();
    }
  }

  function closeLightbox() {
    var modal = document.getElementById('lightboxModal');
    if (!modal) return;
    modal.hidden = true;
    syncScrollLock();
  }

  document.addEventListener('DOMContentLoaded', function () {
    initBackdropMedia();

    var lightboxModal = document.getElementById('lightboxModal');
    var lightboxClose = document.getElementById('lightboxClose');
    var lightboxPrev = document.getElementById('lightboxPrev');
    var lightboxNext = document.getElementById('lightboxNext');

    if (lightboxClose) lightboxClose.addEventListener('click', closeLightbox);
    if (lightboxModal) {
      lightboxModal.addEventListener('click', function (e) {
        if (e.target === lightboxModal) closeLightbox();
      });
    }
    if (lightboxPrev) {
      lightboxPrev.addEventListener('click', function () {
        if (!galleryItems.length) return;
        currentGalleryIdx = (currentGalleryIdx - 1 + galleryItems.length) % galleryItems.length;
        renderLightboxItem();
      });
    }
    if (lightboxNext) {
      lightboxNext.addEventListener('click', function () {
        if (!galleryItems.length) return;
        currentGalleryIdx = (currentGalleryIdx + 1) % galleryItems.length;
        renderLightboxItem();
      });
    }

    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') closeLightbox();
    });
  });

  window.MediaManager = {
    openLightbox: openLightbox,
    closeLightbox: closeLightbox
  };
})();