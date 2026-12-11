/* ==========================================================================
   MEDIA MANAGER: VIDEO NỀN GATE & IMAGE LIGHTBOX ĐA NGUỒN
   ========================================================================== */

(function () {
  var galleryItems = [];
  var currentGalleryIdx = 0;

  function showToast(msg) {
    var app = window.GateApp || window.RouteApp;
    if (app && typeof app.toast === 'function') {
      app.toast(msg);
    }
  }

  function syncScrollLock() {
    var app = window.GateApp || window.RouteApp;
    if (app && typeof app.syncScrollLock === 'function') {
      app.syncScrollLock();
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

  function pushUnique(list, seen, title, subtitle, url) {
    if (!url || typeof url !== 'string') return;
    var clean = url.trim();
    if (!clean || seen[clean]) return;
    seen[clean] = true;
    list.push({ title: title, subtitle: subtitle, url: clean });
  }

  function collectGallery() {
    var imgCfg = (window.SITE_CONFIG && window.SITE_CONFIG.images) || {};
    var app = imgCfg.appearance || {};
    var loc = imgCfg.locations || {};
    var npcs = imgCfg.npcs || {};
    var seen = {};
    var list = [];

    pushUnique(list, seen, 'Lăng Mạc · Chân dung Gate', 'Lục Gia Chủy, Thượng Hải', imgCfg.gatePortrait);
    pushUnique(list, seen, 'Tuyến 01 · User Cố Định', 'Thiếu Gia Trở Về', imgCfg.route1Banner);
    pushUnique(list, seen, 'Tuyến 02 · User Tự Do', 'Đại Thiếu Gia Lăng Thị', imgCfg.route2Banner);

    pushUnique(list, seen, 'Ngoại hình · Công sở tầng 38', 'Sơ mi & Kính nửa viền', app.office);
    pushUnique(list, seen, 'Ngoại hình · Tiệc tối hào môn', 'Trang phục dạ tiệc', app.evening);
    pushUnique(list, seen, 'Ngoại hình · Đời thường tại gia', 'Sơ mi lụa tối màu', app.home);

    pushUnique(list, seen, 'Không gian · Tầng 38 Lăng Thị', 'Văn phòng Phó Tổng', loc.office);
    pushUnique(list, seen, 'Không gian · Dinh thự họ Lăng', 'Pháp tô giới cũ', loc.mansion);
    pushUnique(list, seen, 'Nhà riêng · Penthouse Lục Gia Chủy', 'Tầng 42 nhìn xuống Hoàng Phố', loc.penthouse);
    pushUnique(list, seen, 'Công trình · Khu phức hợp Cảng Đông', 'Bến Thượng Hải', loc.port);

    pushUnique(list, seen, 'Nhân vật · Quý Triêu Dương', 'Nhị thiếu gia', npcs.quyTrieuDuong);
    pushUnique(list, seen, 'Nhân vật · Hứa Trạch', 'Trợ lý đặc biệt', npcs.huaTrach);
    pushUnique(list, seen, 'Nhân vật · Lăng Chấn Hoành', 'Chủ tịch Lăng Thị', npcs.langChanHoanh);
    pushUnique(list, seen, 'Nhân vật · Tống Uyển', 'Phu nhân Lăng gia', npcs.tongUyen);
    pushUnique(list, seen, 'Nhân vật · Lăng Kiến Quốc', 'Cổ đông gia tộc', npcs.langKienQuoc);

    var rawList = Array.isArray(imgCfg.gallery) ? imgCfg.gallery : [];
    rawList.forEach(function (item) {
      if (item && item.url) {
        pushUnique(list, seen, item.title || 'Tư liệu Lăng Mạc', item.subtitle || 'Thượng Hải', item.url);
      }
    });

    galleryItems = list;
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
        '<p style="color: var(--text-muted);">Hãy dán link ảnh nhân vật, ngoại hình hoặc nhà cửa vào <code>js/config.js</code> để xem phóng to tại đây.</p>' +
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

  function openLightbox(preferredUrlOrKey) {
    collectGallery();
    var imgCfg = (window.SITE_CONFIG && window.SITE_CONFIG.images) || {};
    var targetUrl = '';
    if (preferredUrlOrKey) {
      targetUrl = imgCfg[preferredUrlOrKey] || preferredUrlOrKey;
    }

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

  function openLightboxDirect(url, title, subtitle) {
    if (!url) {
      openLightbox();
      return;
    }
    collectGallery();
    var foundIdx = galleryItems.findIndex(function (it) { return it.url === url; });
    if (foundIdx === -1) {
      galleryItems.unshift({ title: title || 'Tư liệu Lăng Mạc', subtitle: subtitle || 'Thượng Hải', url: url });
      currentGalleryIdx = 0;
    } else {
      currentGalleryIdx = foundIdx;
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
    openLightboxDirect: openLightboxDirect,
    closeLightbox: closeLightbox
  };
})();