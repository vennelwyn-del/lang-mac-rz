/* ==========================================================================
   RADIO FM PLAYER: PHÁT NHẠC, TUA, LẶP, DANH SÁCH & TƯƠNG THÍCH iOS SAFARI
   ========================================================================== */

(function () {
  var audio = new Audio();
  audio.preload = 'metadata';

  var state = {
    tracks: [],
    currentIndex: 0,
    isPlaying: false,
    isLoop: true,
    isSeeking: false
  };

  function formatTime(sec) {
    if (!Number.isFinite(sec) || sec < 0) return '0:00';
    var m = Math.floor(sec / 60);
    var s = Math.floor(sec % 60);
    return m + ':' + (s < 10 ? '0' : '') + s;
  }

  function showToast(msg) {
    if (window.GateApp && typeof window.GateApp.toast === 'function') {
      window.GateApp.toast(msg);
    }
  }

  function getEls() {
    return {
      toggleBtn: document.getElementById('radioToggleBtn'),
      popover: document.getElementById('radioPopover'),
      closeBtn: document.getElementById('radioCloseBtn'),
      stationTitle: document.getElementById('radioStationTitle'),
      trackTitle: document.getElementById('radioTrackTitle'),
      trackSub: document.getElementById('radioTrackSub'),
      disc: document.getElementById('radioDisc'),
      seekBar: document.getElementById('radioSeekBar'),
      currentTime: document.getElementById('radioCurrentTime'),
      duration: document.getElementById('radioDuration'),
      prevBtn: document.getElementById('radioPrevBtn'),
      playBtn: document.getElementById('radioPlayBtn'),
      nextBtn: document.getElementById('radioNextBtn'),
      loopBtn: document.getElementById('radioLoopBtn'),
      playlist: document.getElementById('radioPlaylist')
    };
  }

  function renderUI() {
    var els = getEls();
    var track = state.tracks[state.currentIndex];

    if (els.trackTitle) {
      els.trackTitle.textContent = track ? track.title : 'Chưa có bài hát';
    }
    if (els.trackSub) {
      if (!track || !track.url) {
        els.trackSub.textContent = 'Chưa gắn link MP3 — Chỉnh tại js/config.js';
      } else {
        els.trackSub.textContent = track.subtitle || 'Đang sẵn sàng phát';
      }
    }
    if (els.playBtn) {
      els.playBtn.textContent = state.isPlaying ? '❚❚' : '▶';
    }
    if (els.disc) {
      els.disc.classList.toggle('is-spinning', state.isPlaying);
    }
    if (els.toggleBtn) {
      els.toggleBtn.classList.toggle('is-playing', state.isPlaying);
    }
    if (els.loopBtn) {
      els.loopBtn.classList.toggle('is-active', state.isLoop);
      els.loopBtn.setAttribute('aria-pressed', String(state.isLoop));
    }

    if (els.playlist) {
      els.playlist.innerHTML = '';
      state.tracks.forEach(function (item, idx) {
        var li = document.createElement('li');
        var btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'radio-playlist-item' + (idx === state.currentIndex ? ' is-active' : '');
        btn.innerHTML =
          '<span>' + (idx === state.currentIndex && state.isPlaying ? '♪ ' : '') + item.title + '</span>' +
          '<small>' + (item.url ? 'Sẵn sàng' : 'Chưa gắn link') + '</small>';
        btn.addEventListener('click', function () {
          loadTrack(idx, true);
        });
        li.appendChild(btn);
        els.playlist.appendChild(li);
      });
    }
  }

  function loadTrack(index, autoPlay) {
    if (!state.tracks.length) return;
    state.currentIndex = (index + state.tracks.length) % state.tracks.length;
    var track = state.tracks[state.currentIndex];

    audio.pause();
    state.isPlaying = false;

    if (track && track.url) {
      audio.src = track.url;
      audio.load();
      if (autoPlay) play();
    } else {
      audio.removeAttribute('src');
      if (autoPlay) {
        showToast('Chưa có link nhạc cho bài "' + track.title + '". Hãy dán link MP3 vào js/config.js.');
      }
    }
    renderUI();
  }

  function play() {
    var track = state.tracks[state.currentIndex];
    if (!track || !track.url) {
      showToast('Hãy thêm đường dẫn nhạc (.mp3) vào js/config.js để phát Radio.');
      openPopover();
      return;
    }

    if (!audio.src) {
      audio.src = track.url;
    }

    var promise = audio.play();
    if (promise && typeof promise.then === 'function') {
      promise
        .then(function () {
          state.isPlaying = true;
          document.dispatchEvent(new CustomEvent('lm:radio-play'));
          renderUI();
        })
        .catch(function () {
          state.isPlaying = false;
          showToast('Trình duyệt đang chặn phát âm thanh hoặc link nhạc không hợp lệ.');
          renderUI();
        });
    }
  }

  function pause() {
    audio.pause();
    state.isPlaying = false;
    renderUI();
  }

  function togglePlay() {
    if (state.isPlaying) pause();
    else play();
  }

  function openPopover() {
    var els = getEls();
    if (!els.popover || !els.toggleBtn) return;
    els.popover.hidden = false;
    els.toggleBtn.setAttribute('aria-expanded', 'true');
  }

  function closePopover() {
    var els = getEls();
    if (!els.popover || !els.toggleBtn) return;
    els.popover.hidden = true;
    els.toggleBtn.setAttribute('aria-expanded', 'false');
  }

  function togglePopover() {
    var els = getEls();
    if (!els.popover) return;
    if (els.popover.hidden) openPopover();
    else closePopover();
  }

  document.addEventListener('DOMContentLoaded', function () {
    var cfg = (window.SITE_CONFIG && window.SITE_CONFIG.radio) || {};
    state.tracks = Array.isArray(cfg.tracks) ? cfg.tracks : [];

    var els = getEls();
    if (els.stationTitle && cfg.stationName) {
      els.stationTitle.textContent = cfg.stationName;
    }

    if (els.toggleBtn) els.toggleBtn.addEventListener('click', togglePopover);
    if (els.closeBtn) els.closeBtn.addEventListener('click', closePopover);
    if (els.playBtn) els.playBtn.addEventListener('click', togglePlay);
    if (els.prevBtn) els.prevBtn.addEventListener('click', function () { loadTrack(state.currentIndex - 1, true); });
    if (els.nextBtn) els.nextBtn.addEventListener('click', function () { loadTrack(state.currentIndex + 1, true); });
    if (els.loopBtn) {
      els.loopBtn.addEventListener('click', function () {
        state.isLoop = !state.isLoop;
        renderUI();
      });
    }

    if (els.seekBar) {
      els.seekBar.addEventListener('input', function () {
        state.isSeeking = true;
      });
      els.seekBar.addEventListener('change', function () {
        if (Number.isFinite(audio.duration) && audio.duration > 0) {
          audio.currentTime = (parseFloat(els.seekBar.value) / 100) * audio.duration;
        }
        state.isSeeking = false;
      });
    }

    audio.addEventListener('timeupdate', function () {
      var elsNow = getEls();
      if (!elsNow.seekBar) return;
      if (elsNow.currentTime) elsNow.currentTime.textContent = formatTime(audio.currentTime);
      if (elsNow.duration) elsNow.duration.textContent = formatTime(audio.duration);
      if (!state.isSeeking && Number.isFinite(audio.duration) && audio.duration > 0) {
        elsNow.seekBar.value = String((audio.currentTime / audio.duration) * 100);
      }
    });

    audio.addEventListener('ended', function () {
      if (state.tracks.length <= 1) {
        if (state.isLoop) play();
        else pause();
        return;
      }
      var nextIdx = state.currentIndex + 1;
      if (nextIdx >= state.tracks.length && !state.isLoop) {
        pause();
      } else {
        loadTrack(nextIdx, true);
      }
    });

    document.addEventListener('lm:video-unmute', pause);

    // Đóng popover khi bấm ra ngoài (loại trừ các nút chủ động mở Radio)
    document.addEventListener('click', function (e) {
      var elsNow = getEls();
      if (!elsNow.popover || elsNow.popover.hidden) return;
      var gateMusicBtn = document.getElementById('gateStartMusicBtn');
      var drawerRadioBtn = document.getElementById('drawerOpenRadioBtn');

      if (
        elsNow.popover.contains(e.target) ||
        (elsNow.toggleBtn && elsNow.toggleBtn.contains(e.target)) ||
        (gateMusicBtn && gateMusicBtn.contains(e.target)) ||
        (drawerRadioBtn && drawerRadioBtn.contains(e.target))
      ) {
        return;
      }
      closePopover();
    });

    if (state.tracks.length) loadTrack(0, false);
    renderUI();
  });

  window.RadioManager = {
    play: play,
    pause: pause,
    open: openPopover,
    close: closePopover
  };
})();