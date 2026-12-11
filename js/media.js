/* ==========================================================================
   MEDIA MANAGER: VIDEO NỀN GATE, VIDEO MODAL (MP4/YOUTUBE) & IMAGE LIGHTBOX
   ========================================================================== */

(function () {
  var galleryItems = [];
  var currentGalleryIdx = 0;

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
    var videoModal = document.getElementById('videoModal');
    var lightboxModal = document.getElementById('lightboxModal');
    var drawer = document.getElementById('mobileDrawer');
    var anyOpen =
      (videoModal && !videoModal.hidden) ||
      (lightboxModal && !lightboxModal.hidden) ||
      (drawer && !drawer.hidden);
    document.body.style.overflow = anyOpen ? 'hidden' : '';
  }

  function parseVideoSource(rawUrl) {
    if (!rawUrl || typeof rawUrl !== 'string') return null;
    var url = rawUrl.trim();
    if (!url) return null;

    var ytMatch = url.match(/(?:youtube\.com\/(?:watch\?v=|embed\/|shorts\/)|youtu\.be\/)([a-zA-Z0-9_-]{11})/);
    if (ytMatch && ytMatch[1]) {
      return {
        type: 'youtube',
        embedUrl: 'https://www.youtube-nocookie.com/embed/' + ytMatch[1] + '?autoplay=1&rel=0&playsinline=1'
      };
    }
    return {
      type: 'file',
      src: url
    };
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

  function openVideoModal() {
    var modal = document.getElementById('videoModal');
    var stage = document.getElementById('videoModalStage');
    var caption = document.getElementById('videoModalCaption');
    var mediaCfg = (window.SITE_CONFIG && window.SITE_CONFIG.media) || {};
    if (!modal || !stage) return;

    document.dispatchEvent(new CustomEvent('lm:video-unmute'));
    stage.innerHTML = '';

    var parsed = parseVideoSource(mediaCfg.showcaseVideo);
    if (!parsed) {
      stage.innerHTML =
        '<div class="modal-empty-state">' +
        '<strong>Chưa có đường dẫn Video Giới Thiệu</strong>' +
        '<p>Hãy dán link YouTube hoặc file .mp4 vào mục <code>media.showcaseVideo</code> trong <code>js/config.js</code>.</p>' +
        '</div>';
    } else if (parsed.type === 'youtube') {
      var iframe = document.createElement('iframe');
      iframe.src = parsed.embedUrl;
      iframe.allow = 'autoplay; encrypted-media; picture-in-picture';
      iframe.allowFullscreen = true;
      iframe.title = 'Video giới thiệu Lăng Mạc';
      stage.appendChild(iframe);
    } else {
      var vid = document.createElement('video');
      vid.src = parsed.src;
      vid.controls = true;
      vid.autoplay = true;
      vid.playsInline = true;
      vid.setAttribute('webkit-playsinline', '');
      stage.appendChild(vid);
    }

    if (caption) {
      caption.textContent = mediaCfg.showcaseVideoCaption || '';
    }

    modal.hidden = false;
    syncScrollLock();
  }

  function closeVideoModal() {
    var modal = document.getElementById('videoModal');
    var stage = document.getElementById('videoModalStage');
    if (!modal) return;
    modal.hidden = true;
    if (stage) stage.innerHTML = '';
    syncScrollLock();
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

    var videoModal = document.getElementById('videoModal');
    var videoClose = document.getElementById('videoModalClose');
    var lightboxModal = document.getElementById('lightboxModal');
    var lightboxClose = document.getElementById('lightboxClose');
    var lightboxPrev = document.getElementById('lightboxPrev');
    var lightboxNext = document.getElementById('lightboxNext');

    if (videoClose) videoClose.addEventListener('click', closeVideoModal);
    if (videoModal) {
      videoModal.addEventListener('click', function (e) {
        if (e.target === videoModal) closeVideoModal();
      });
    }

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
      if (e.key === 'Escape') {
        closeVideoModal();
        closeLightbox();
      }
    });
  });

  window.MediaManager = {
    openVideo: openVideoModal,
    closeVideo: closeVideoModal,
    openLightbox: openLightbox,
    closeLightbox: closeLightbox
  };
})();