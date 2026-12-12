/* ==========================================================================
   RADIO FM PLAYER: AUTO-PLAY MẶC ĐỊNH, LƯU TRẠNG THÁI DỪNG & CHUYỂN TRANG LIỀN MẠCH
   ========================================================================== */

(function () {
  var audio = new Audio();
  audio.preload = 'metadata';

  var PAUSE_KEY = 'lm_radio_user_paused';
  var TRACK_KEY = 'lm_radio_track';
  var TIME_KEY = 'lm_radio_time';

  var audioCtx = null;
  var ambientNodes = null;
  var ambientTimer = null;
  var ambientElapsed = 0;
  var AMBIENT_DURATION = 180;
  var pendingGestureUnlock = false;

  var state = {
    tracks: [],
    currentIndex: 0,
    isPlaying: false,
    isLoop: true,
    isSeeking: false,
    mode: 'ambient'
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
      playlist: document.getElementById('radioPlaylist'),
      heroBtn: document.getElementById('gateStartMusicBtn'),
      heroLabel: document.getElementById('heroMusicLabel')
    };
  }

  function savePlaybackSession(pausedFlag) {
    try {
      sessionStorage.setItem(TRACK_KEY, String(state.currentIndex));
      var t = state.mode === 'mp3' ? (audio.currentTime || 0) : ambientElapsed;
      sessionStorage.setItem(TIME_KEY, String(Math.floor(t)));
      if (typeof pausedFlag === 'boolean') {
        sessionStorage.setItem(PAUSE_KEY, pausedFlag ? '1' : '0');
      }
    } catch (e) {}
  }

  function stopAmbient() {
    if (ambientTimer) {
      clearInterval(ambientTimer);
      ambientTimer = null;
    }
    if (ambientNodes) {
      try {
        var now = audioCtx ? audioCtx.currentTime : 0;
        if (ambientNodes.master && audioCtx) {
          ambientNodes.master.gain.cancelScheduledValues(now);
          ambientNodes.master.gain.setTargetAtTime(0.0001, now, 0.12);
        }
        var nodesToStop = ambientNodes.sources || [];
        setTimeout(function () {
          nodesToStop.forEach(function (src) {
            try { src.stop(); } catch (e) {}
            try { src.disconnect(); } catch (e) {}
          });
        }, 300);
      } catch (e) {}
      ambientNodes = null;
    }
  }

  function startAmbient(trackIndex, isAutoAttempt) {
    stopAmbient();
    var Ctx = window.AudioContext || window.webkitAudioContext;
    if (!Ctx) return 'unsupported';

    if (!audioCtx) audioCtx = new Ctx();
    if (audioCtx.state === 'suspended') {
      audioCtx.resume().catch(function () {});
    }

    // Nếu trình duyệt khóa Web Audio ở lần vào đầu tiên (chưa có cú chạm)
    if (isAutoAttempt && audioCtx.state === 'suspended') {
      return 'blocked';
    }

    var now = audioCtx.currentTime;
    var master = audioCtx.createGain();
    master.gain.setValueAtTime(0.001, now);
    master.gain.linearRampToValueAtTime(0.14, now + 0.85);
    master.connect(audioCtx.destination);

    var bufferSize = audioCtx.sampleRate * 3;
    var buffer = audioCtx.createBuffer(1, bufferSize, audioCtx.sampleRate);
    var data = buffer.getChannelData(0);
    var lastOut = 0;
    for (var i = 0; i < bufferSize; i++) {
      var white = Math.random() * 2 - 1;
      lastOut = (lastOut + 0.025 * white) / 1.025;
      data[i] = lastOut * 2.4;
    }

    var noise = audioCtx.createBufferSource();
    noise.buffer = buffer;
    noise.loop = true;

    var filter = audioCtx.createBiquadFilter();
    filter.type = 'lowpass';
    var cutoffPresets = [820, 620, 980];
    filter.frequency.setValueAtTime(cutoffPresets[trackIndex % 3], now);

    var rainGain = audioCtx.createGain();
    rainGain.gain.setValueAtTime(0.45, now);

    noise.connect(filter);
    filter.connect(rainGain);
    rainGain.connect(master);
    noise.start(now);

    var chords = [
      [146.83, 220.0, 329.63],
      [130.81, 196.0, 246.94],
      [164.81, 246.94, 369.99]
    ];
    var freqs = chords[trackIndex % chords.length];
    var sources = [noise];

    freqs.forEach(function (hz, idx) {
      var osc = audioCtx.createOscillator();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(hz, now);

      var g = audioCtx.createGain();
      g.gain.setValueAtTime(idx === 0 ? 0.14 : 0.075, now);

      osc.connect(g);
      g.connect(master);
      osc.start(now);
      sources.push(osc);
    });

    ambientNodes = { master: master, sources: sources };

    ambientTimer = setInterval(function () {
      ambientElapsed += 1;
      if (ambientElapsed >= AMBIENT_DURATION) {
        if (state.tracks.length > 1) {
          loadTrack(state.currentIndex + 1, true);
          return;
        }
        ambientElapsed = 0;
      }
      savePlaybackSession();
      var elsNow = getEls();
      if (elsNow.currentTime) elsNow.currentTime.textContent = formatTime(ambientElapsed);
      if (elsNow.duration) elsNow.duration.textContent = formatTime(AMBIENT_DURATION);
      if (elsNow.seekBar && !state.isSeeking) {
        elsNow.seekBar.value = String((ambientElapsed / AMBIENT_DURATION) * 100);
      }
    }, 1000);

    return 'ok';
  }

  function renderUI() {
    var els = getEls();
    var track = state.tracks[state.currentIndex];
    var hasMp3 = Boolean(track && track.url);

    document.body.classList.toggle('is-music-active', state.isPlaying);

    if (els.trackTitle) els.trackTitle.textContent = track ? track.title : 'Mưa Đêm Thượng Hải';
    if (els.trackSub) {
      els.trackSub.textContent = hasMp3
        ? (track.subtitle || 'Đang phát từ liên kết')
        : 'Tần số nền · Mưa đêm & hòa âm êm dịu';
    }
    if (els.playBtn) els.playBtn.textContent = state.isPlaying ? '❚❚' : '▶';
    if (els.disc) els.disc.classList.toggle('is-spinning', state.isPlaying);
    if (els.toggleBtn) els.toggleBtn.classList.toggle('is-playing', state.isPlaying);
    if (els.heroBtn) els.heroBtn.classList.toggle('is-playing', state.isPlaying);

    if (els.heroLabel) {
      els.heroLabel.textContent = state.isPlaying
        ? 'Đang phát · ' + (track ? track.title : 'Thượng Hải FM')
        : 'Bật nhạc nền Thượng Hải';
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
          '<small>' + (item.url ? 'MP3' : 'Ambient') + '</small>';
        btn.addEventListener('click', function () {
          loadTrack(idx, true);
        });
        li.appendChild(btn);
        els.playlist.appendChild(li);
      });
    }
  }

  function armFirstGestureAutoplay() {
    if (pendingGestureUnlock) return;
    pendingGestureUnlock = true;

    function unlock(e) {
      if (e.target && e.target.closest && e.target.closest('#radioPlayBtn, #gateStartMusicBtn, #videoSoundToggle, .voice-play-btn')) {
        return;
      }
      var userPaused = false;
      try { userPaused = sessionStorage.getItem(PAUSE_KEY) === '1'; } catch (err) {}
      if (userPaused || state.isPlaying) {
        cleanup();
        return;
      }
      cleanup();
      play(false);
    }

    function cleanup() {
      pendingGestureUnlock = false;
      document.removeEventListener('pointerdown', unlock, true);
      document.removeEventListener('keydown', unlock, true);
    }

    document.addEventListener('pointerdown', unlock, true);
    document.addEventListener('keydown', unlock, true);
  }

  function loadTrack(index, autoPlay, resumeTime) {
    if (!state.tracks.length) return;
    state.currentIndex = (index + state.tracks.length) % state.tracks.length;
    var track = state.tracks[state.currentIndex];

    audio.pause();
    stopAmbient();
    ambientElapsed = typeof resumeTime === 'number' && resumeTime < AMBIENT_DURATION ? resumeTime : 0;
    state.isPlaying = false;

    if (track && track.url) {
      state.mode = 'mp3';
      audio.src = track.url;
      if (typeof resumeTime === 'number' && resumeTime > 0) {
        audio.addEventListener('loadedmetadata', function restoreT() {
          audio.removeEventListener('loadedmetadata', restoreT);
          if (Number.isFinite(audio.duration) && resumeTime < audio.duration) {
            audio.currentTime = resumeTime;
          }
        });
      }
      audio.load();
    } else {
      state.mode = 'ambient';
      audio.removeAttribute('src');
    }

    if (autoPlay) play(false);
    else renderUI();
  }

  function play(isAutoAttempt) {
    if (!isAutoAttempt) {
      savePlaybackSession(false);
    }

    var track = state.tracks[state.currentIndex];
    if (track && track.url) {
      state.mode = 'mp3';
      if (!audio.src) audio.src = track.url;
      var promise = audio.play();
      if (promise && typeof promise.then === 'function') {
        promise
          .then(function () {
            state.isPlaying = true;
            savePlaybackSession(false);
            document.dispatchEvent(new CustomEvent('lm:radio-play'));
            renderUI();
          })
          .catch(function () {
            if (isAutoAttempt) {
              armFirstGestureAutoplay();
              return;
            }
            state.mode = 'ambient';
            if (startAmbient(state.currentIndex, false) === 'ok') {
              state.isPlaying = true;
              savePlaybackSession(false);
              document.dispatchEvent(new CustomEvent('lm:radio-play'));
              renderUI();
            }
          });
      }
      return;
    }

    state.mode = 'ambient';
    var res = startAmbient(state.currentIndex, Boolean(isAutoAttempt));
    if (res === 'ok') {
      state.isPlaying = true;
      savePlaybackSession(false);
      document.dispatchEvent(new CustomEvent('lm:radio-play'));
      renderUI();
    } else if (res === 'blocked') {
      armFirstGestureAutoplay();
    } else if (!isAutoAttempt) {
      showToast('Trình duyệt không hỗ trợ Web Audio.');
    }
  }

  function pause(byUser) {
    audio.pause();
    stopAmbient();
    state.isPlaying = false;
    if (byUser) {
      savePlaybackSession(true);
    }
    renderUI();
  }

  function togglePlay() {
    if (state.isPlaying) pause(true);
    else play(false);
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
    state.tracks = Array.isArray(cfg.tracks) && cfg.tracks.length
      ? cfg.tracks
      : [{ title: 'Mưa Đêm Lục Gia Chủy', subtitle: 'Âm thanh nền mặc định', url: '' }];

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
      els.seekBar.addEventListener('input', function () { state.isSeeking = true; });
      els.seekBar.addEventListener('change', function () {
        if (state.mode === 'mp3' && Number.isFinite(audio.duration) && audio.duration > 0) {
          audio.currentTime = (parseFloat(els.seekBar.value) / 100) * audio.duration;
        } else {
          ambientElapsed = Math.floor((parseFloat(els.seekBar.value) / 100) * AMBIENT_DURATION);
        }
        savePlaybackSession();
        state.isSeeking = false;
      });
    }

    audio.addEventListener('timeupdate', function () {
      if (state.mode !== 'mp3') return;
      savePlaybackSession();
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
        if (state.isLoop) play(false);
        else pause(false);
        return;
      }
      var nextIdx = state.currentIndex + 1;
      if (nextIdx >= state.tracks.length && !state.isLoop) {
        pause(false);
      } else {
        loadTrack(nextIdx, true);
      }
    });

    document.addEventListener('lm:video-unmute', function () { pause(false); });

    document.addEventListener('click', function (e) {
      var elsNow = getEls();
      if (!elsNow.popover || elsNow.popover.hidden) return;
      var heroBtn = document.getElementById('gateStartMusicBtn');
      if (
        elsNow.popover.contains(e.target) ||
        (elsNow.toggleBtn && elsNow.toggleBtn.contains(e.target)) ||
        (heroBtn && heroBtn.contains(e.target))
      ) {
        return;
      }
      closePopover();
    });

    var savedTrack = 0;
    var savedTime = 0;
    var userPaused = false;
    try {
      var tIdx = parseInt(sessionStorage.getItem(TRACK_KEY), 10);
      if (!isNaN(tIdx) && tIdx >= 0 && tIdx < state.tracks.length) savedTrack = tIdx;
      var tSec = parseFloat(sessionStorage.getItem(TIME_KEY));
      if (!isNaN(tSec) && tSec > 0) savedTime = tSec;
      userPaused = sessionStorage.getItem(PAUSE_KEY) === '1';
    } catch (e) {}

    loadTrack(savedTrack, false, savedTime);

    // Tự động bật Audio mặc định nếu user chưa chủ động bấm dừng
    if (!userPaused) {
      play(true);
    }
  });

  window.RadioManager = {
    play: function () { play(false); },
    pause: function () { pause(false); },
    togglePlay: togglePlay,
    open: openPopover,
    close: closePopover
  };
})();