/* ==========================================================================
   RADIO FM PLAYER: PHÁT MP3 + TÍCH HỢP ÂM THANH MƯA ĐÊM THƯỢNG HẢI (WEB AUDIO)
   ========================================================================== */

(function () {
  var audio = new Audio();
  audio.preload = 'metadata';

  // Web Audio Synth dự phòng khi bài hát chưa gắn link MP3
  var audioCtx = null;
  var ambientNodes = null;
  var ambientTimer = null;
  var ambientElapsed = 0;
  var AMBIENT_DURATION = 180;

  var state = {
    tracks: [],
    currentIndex: 0,
    isPlaying: false,
    isLoop: true,
    isSeeking: false,
    mode: 'ambient' // 'mp3' | 'ambient'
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
          ambientNodes.master.gain.setTargetAtTime(0.0001, now, 0.15);
        }
        var nodesToStop = ambientNodes.sources || [];
        setTimeout(function () {
          nodesToStop.forEach(function (src) {
            try { src.stop(); } catch (e) {}
            try { src.disconnect(); } catch (e) {}
          });
        }, 350);
      } catch (e) {}
      ambientNodes = null;
    }
  }

  function startAmbient(trackIndex) {
    stopAmbient();
    var Ctx = window.AudioContext || window.webkitAudioContext;
    if (!Ctx) return false;

    if (!audioCtx) audioCtx = new Ctx();
    if (audioCtx.state === 'suspended') {
      audioCtx.resume().catch(function () {});
    }

    var now = audioCtx.currentTime;
    var master = audioCtx.createGain();
    master.gain.setValueAtTime(0.001, now);
    master.gain.linearRampToValueAtTime(0.14, now + 0.9);
    master.connect(audioCtx.destination);

    // Tạo tiếng mưa nhẹ ấm (Brown/Pink noise lọc thông thấp)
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

    // Hòa âm trầm ấm dịu mắt (tùy theo kênh 0/1/2)
    var chords = [
      [146.83, 220.0, 329.63], // D3 - A3 - E4
      [130.81, 196.0, 246.94], // C3 - G3 - B3
      [164.81, 246.94, 369.99] // E3 - B3 - F#4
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
      var elsNow = getEls();
      if (elsNow.currentTime) elsNow.currentTime.textContent = formatTime(ambientElapsed);
      if (elsNow.duration) elsNow.duration.textContent = formatTime(AMBIENT_DURATION);
      if (elsNow.seekBar && !state.isSeeking) {
        elsNow.seekBar.value = String((ambientElapsed / AMBIENT_DURATION) * 100);
      }
    }, 1000);

    return true;
  }

  function renderUI() {
    var els = getEls();
    var track = state.tracks[state.currentIndex];
    var hasMp3 = Boolean(track && track.url);

    if (els.trackTitle) {
      els.trackTitle.textContent = track ? track.title : 'Mưa Đêm Thượng Hải';
    }
    if (els.trackSub) {
      els.trackSub.textContent = hasMp3
        ? (track.subtitle || 'Đang phát từ liên kết')
        : 'Tần số nền · Mưa đêm & hòa âm êm dịu';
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
    if (els.heroBtn) {
      els.heroBtn.classList.toggle('is-playing', state.isPlaying);
    }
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

    try {
      sessionStorage.setItem('lm_radio_playing', state.isPlaying ? '1' : '0');
      sessionStorage.setItem('lm_radio_track', String(state.currentIndex));
    } catch (e) {}
  }

  function loadTrack(index, autoPlay) {
    if (!state.tracks.length) return;
    state.currentIndex = (index + state.tracks.length) % state.tracks.length;
    var track = state.tracks[state.currentIndex];

    audio.pause();
    stopAmbient();
    ambientElapsed = 0;
    state.isPlaying = false;

    if (track && track.url) {
      state.mode = 'mp3';
      audio.src = track.url;
      audio.load();
    } else {
      state.mode = 'ambient';
      audio.removeAttribute('src');
    }

    if (autoPlay) play();
    else renderUI();
  }

  function play() {
    var track = state.tracks[state.currentIndex];
    if (track && track.url) {
      state.mode = 'mp3';
      if (!audio.src) audio.src = track.url;
      var promise = audio.play();
      if (promise && typeof promise.then === 'function') {
        promise
          .then(function () {
            state.isPlaying = true;
            document.dispatchEvent(new CustomEvent('lm:radio-play'));
            renderUI();
          })
          .catch(function () {
            // Nếu MP3 lỗi, fallback sang Ambient dịu nhẹ
            state.mode = 'ambient';
            startAmbient(state.currentIndex);
            state.isPlaying = true;
            document.dispatchEvent(new CustomEvent('lm:radio-play'));
            renderUI();
          });
      }
      return;
    }

    state.mode = 'ambient';
    if (startAmbient(state.currentIndex)) {
      state.isPlaying = true;
      document.dispatchEvent(new CustomEvent('lm:radio-play'));
      renderUI();
    } else {
      showToast('Trình duyệt không hỗ trợ Web Audio.');
    }
  }

  function pause() {
    audio.pause();
    stopAmbient();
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
      els.seekBar.addEventListener('input', function () {
        state.isSeeking = true;
      });
      els.seekBar.addEventListener('change', function () {
        if (state.mode === 'mp3' && Number.isFinite(audio.duration) && audio.duration > 0) {
          audio.currentTime = (parseFloat(els.seekBar.value) / 100) * audio.duration;
        } else {
          ambientElapsed = Math.floor((parseFloat(els.seekBar.value) / 100) * AMBIENT_DURATION);
        }
        state.isSeeking = false;
      });
    }

    audio.addEventListener('timeupdate', function () {
      if (state.mode !== 'mp3') return;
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

    loadTrack(0, false);
  });

  window.RadioManager = {
    play: play,
    pause: pause,
    togglePlay: togglePlay,
    open: openPopover,
    close: closePopover
  };
})();