/* ==========================================================================
   AMBIENT WAVE ENGINE: 10 DẢI SÓNG GIAO THOA, BONG BÓNG NGỌC TRAI & TIA NƯỚC
   ========================================================================== */

(function () {
  var canvas = null;
  var ctx = null;
  var width = 0;
  var height = 0;
  var dpr = 1;
  var rafId = null;
  var glints = [];
  var bubbles = [];
  var waves = [];
  var sparks = [];
  var trail = [];
  var pointer = { x: -9999, y: -9999, active: false };
  var time = 0;
  var energy = 0;

  function isDarkTheme() {
    return document.documentElement.getAttribute('data-theme') === 'dark';
  }

  function resize() {
    if (!canvas) return;
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    width = window.innerWidth;
    height = window.innerHeight;
    canvas.width = Math.floor(width * dpr);
    canvas.height = Math.floor(height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function initEntities() {
    glints = [];
    bubbles = [];

    var glintCount = width < 640 ? 22 : 42;
    for (var i = 0; i < glintCount; i++) {
      glints.push({
        x: Math.random() * width,
        y: Math.random() * height,
        size: 1.5 + Math.random() * 2.8,
        vx: (Math.random() - 0.5) * 0.25,
        vy: -0.1 - Math.random() * 0.25,
        phase: Math.random() * Math.PI * 2,
        speed: 0.022 + Math.random() * 0.032,
        isStar: Math.random() > 0.45
      });
    }

    var bubbleCount = width < 640 ? 8 : 15;
    for (var b = 0; b < bubbleCount; b++) {
      bubbles.push({
        x: Math.random() * width,
        y: Math.random() * height,
        r: 4 + Math.random() * 10,
        vx: 0,
        vy: -0.25 - Math.random() * 0.35,
        wobble: Math.random() * Math.PI * 2
      });
    }
  }

  function spawnInterference(x, y, strength) {
    if (waves.length > 16) waves.shift();
    waves.push({
      x: x,
      y: y,
      r: 6,
      maxR: Math.max(width, height) * 0.46,
      speed: strength > 1 ? 5.2 : 3.4,
      alpha: strength > 1 ? 0.65 : 0.26,
      rings: strength > 1 ? 4 : 2,
      freq: 0.16
    });
    energy = Math.min(1.8, energy + (strength > 1 ? 0.95 : 0.22));

    // Văng hạt sáng nước khi chạm mạnh
    if (strength > 1) {
      var sparkCount = width < 640 ? 8 : 12;
      for (var i = 0; i < sparkCount; i++) {
        var ang = (Math.PI * 2 * i) / sparkCount + (Math.random() - 0.5) * 0.35;
        var spd = 1.6 + Math.random() * 2.6;
        sparks.push({
          x: x,
          y: y,
          vx: Math.cos(ang) * spd,
          vy: Math.sin(ang) * spd,
          life: 1,
          size: 1.5 + Math.random() * 2.2
        });
      }
    }
  }

  function getDisplacement(x, y) {
    var dy = 0;
    if (pointer.active) {
      var dxp = x - pointer.x;
      var dyp = y - pointer.y;
      var distP = Math.sqrt(dxp * dxp + dyp * dyp);
      if (distP < 210) {
        var factor = 1 - distP / 210;
        dy += Math.sin(distP * 0.065 - time * 6) * factor * 24;
      }
    }
    for (var i = 0; i < waves.length; i++) {
      var w = waves[i];
      var dxw = x - w.x;
      var dyw = y - w.y;
      var distW = Math.sqrt(dxw * dxw + dyw * dyw);
      var diff = Math.abs(distW - w.r);
      if (diff < 105) {
        var env = (1 - diff / 105) * w.alpha;
        dy += Math.sin(distW * w.freq - time * 8.5) * env * 38;
      }
    }
    return dy;
  }

  function drawInterferenceMesh(dark) {
    var lines = width < 640 ? 7 : 11;
    var isMusic = document.body.classList.contains('is-music-active');
    var musicAmp = isMusic ? 8 : 0;

    for (var l = 0; l < lines; l++) {
      var ratio = (l + 0.8) / (lines + 0.6);
      var baseY = height * ratio;
      var amp = 12 + (l % 3) * 6 + energy * 12 + musicAmp;
      var step = width < 640 ? 22 : 16;

      ctx.beginPath();
      for (var x = 0; x <= width + step; x += step) {
        var baseWave =
          Math.sin(x * 0.0044 + time * (0.85 + l * 0.08) + l) * amp +
          Math.cos(x * 0.0022 - time * 0.5 + l * 1.3) * (amp * 0.45);
        var rippleY = getDisplacement(x, baseY + baseWave);
        var y = baseY + baseWave + rippleY;

        if (x === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }

      var lineAlpha = dark
        ? (0.11 + (l % 2) * 0.06 + energy * 0.06)
        : (0.08 + (l % 2) * 0.05 + energy * 0.045);

      ctx.strokeStyle = dark
        ? (l % 2 === 0
            ? 'rgba(198, 207, 217, ' + lineAlpha.toFixed(3) + ')'
            : 'rgba(22, 114, 182, ' + (lineAlpha * 1.45).toFixed(3) + ')')
        : (l % 2 === 0
            ? 'rgba(10, 89, 147, ' + lineAlpha.toFixed(3) + ')'
            : 'rgba(5, 39, 94, ' + (lineAlpha * 0.72).toFixed(3) + ')');

      ctx.lineWidth = l % 2 === 0 ? 1.25 : 0.9;
      ctx.stroke();
    }
  }

  function drawStarGlint(x, y, r, color) {
    ctx.save();
    ctx.translate(x, y);
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.moveTo(0, -r * 2.4);
    ctx.quadraticCurveTo(0, 0, r * 2.4, 0);
    ctx.quadraticCurveTo(0, 0, 0, r * 2.4);
    ctx.quadraticCurveTo(0, 0, -r * 2.4, 0);
    ctx.quadraticCurveTo(0, 0, 0, -r * 2.4);
    ctx.fill();
    ctx.restore();
  }

  function frame() {
    if (!ctx) return;
    var dark = isDarkTheme();
    time += 0.017;
    energy *= 0.962;

    ctx.clearRect(0, 0, width, height);
    drawInterferenceMesh(dark);

    // Dải lụa ánh sáng theo đường di chuột / vuốt tay
    if (trail.length > 1) {
      for (var t = trail.length - 1; t > 0; t--) {
        var pt = trail[t];
        var prev = trail[t - 1];
        pt.life *= 0.9;
        if (pt.life < 0.03) {
          trail.splice(t, 1);
          continue;
        }
        ctx.beginPath();
        ctx.moveTo(prev.x, prev.y);
        ctx.lineTo(pt.x, pt.y);
        ctx.strokeStyle = dark
          ? 'rgba(198, 207, 217, ' + (pt.life * 0.4).toFixed(3) + ')'
          : 'rgba(10, 89, 147, ' + (pt.life * 0.28).toFixed(3) + ')';
        ctx.lineWidth = pt.life * 3.2;
        ctx.lineCap = 'round';
        ctx.stroke();
      }
      if (trail[0]) trail[0].life *= 0.88;
    }

    // Vòng sóng giao thoa đa lớp
    for (var w = waves.length - 1; w >= 0; w--) {
      var wave = waves[w];
      wave.r += wave.speed;
      wave.alpha *= 0.966;

      if (wave.alpha < 0.014 || wave.r > wave.maxR) {
        waves.splice(w, 1);
        continue;
      }

      for (var ring = 0; ring < wave.rings; ring++) {
        var r = wave.r - ring * 16;
        if (r <= 2) continue;
        var a = wave.alpha * (1 - ring * 0.22);
        ctx.beginPath();
        ctx.arc(wave.x, wave.y, r, 0, Math.PI * 2);
        ctx.strokeStyle = dark
          ? (ring % 2 === 0 ? 'rgba(250, 246, 240, ' + a.toFixed(3) + ')' : 'rgba(22, 114, 182, ' + a.toFixed(3) + ')')
          : (ring % 2 === 0 ? 'rgba(10, 89, 147, ' + a.toFixed(3) + ')' : 'rgba(5, 39, 94, ' + (a * 0.72).toFixed(3) + ')');
        ctx.lineWidth = ring === 0 ? 1.5 : 0.9;
        ctx.stroke();
      }
    }

    // Bong bóng ngọc trai trôi và né nhẹ khỏi con trỏ
    for (var b = 0; b < bubbles.length; b++) {
      var bb = bubbles[b];
      bb.wobble += 0.03;
      bb.y += bb.vy;
      bb.x += Math.sin(bb.wobble) * 0.3 + bb.vx;
      bb.vx *= 0.94;

      if (pointer.active) {
        var dxB = bb.x - pointer.x;
        var dyB = bb.y - pointer.y;
        var dB = Math.sqrt(dxB * dxB + dyB * dyB);
        if (dB < 110 && dB > 1) {
          bb.vx += (dxB / dB) * 0.45;
          bb.y += (dyB / dB) * 0.35;
        }
      }

      if (bb.y < -20) {
        bb.y = height + 20;
        bb.x = Math.random() * width;
      }

      ctx.beginPath();
      ctx.arc(bb.x, bb.y, bb.r, 0, Math.PI * 2);
      ctx.strokeStyle = dark ? 'rgba(198, 207, 217, 0.24)' : 'rgba(10, 89, 147, 0.18)';
      ctx.lineWidth = 1;
      ctx.stroke();

      ctx.beginPath();
      ctx.arc(bb.x - bb.r * 0.32, bb.y - bb.r * 0.32, bb.r * 0.22, 0, Math.PI * 2);
      ctx.fillStyle = dark ? 'rgba(250, 246, 240, 0.45)' : 'rgba(255, 255, 255, 0.65)';
      ctx.fill();
    }

    // Tia nước văng khi chạm
    for (var s = sparks.length - 1; s >= 0; s--) {
      var sp = sparks[s];
      sp.x += sp.vx;
      sp.y += sp.vy;
      sp.vx *= 0.95;
      sp.vy *= 0.95;
      sp.life *= 0.92;
      if (sp.life < 0.04) {
        sparks.splice(s, 1);
        continue;
      }
      drawStarGlint(
        sp.x,
        sp.y,
        sp.size * sp.life,
        dark ? 'rgba(250, 246, 240, ' + sp.life.toFixed(2) + ')' : 'rgba(10, 89, 147, ' + sp.life.toFixed(2) + ')'
      );
    }

    // Sao nước lấp lánh
    for (var i = 0; i < glints.length; i++) {
      var g = glints[i];
      g.x += g.vx;
      g.y += g.vy;
      g.phase += g.speed;

      if (g.y < -16) { g.y = height + 16; g.x = Math.random() * width; }
      if (g.x < -16) g.x = width + 16;
      if (g.x > width + 16) g.x = -16;

      var glow = 0.24 + 0.76 * (0.5 + 0.5 * Math.sin(g.phase));
      var col = dark
        ? 'rgba(250, 246, 240, ' + (glow * 0.65).toFixed(3) + ')'
        : 'rgba(10, 89, 147, ' + (glow * 0.38).toFixed(3) + ')';

      if (g.isStar) {
        drawStarGlint(g.x, g.y, g.size, col);
      } else {
        ctx.beginPath();
        ctx.arc(g.x, g.y, g.size, 0, Math.PI * 2);
        ctx.fillStyle = col;
        ctx.fill();
      }
    }

    rafId = window.requestAnimationFrame(frame);
  }

  function start() {
    if (!rafId) rafId = window.requestAnimationFrame(frame);
  }

  function stop() {
    if (rafId) {
      window.cancelAnimationFrame(rafId);
      rafId = null;
    }
  }

  document.addEventListener('DOMContentLoaded', function () {
    if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      return;
    }

    canvas = document.getElementById('oceanCanvas');
    if (!canvas) return;
    ctx = canvas.getContext('2d');
    if (!ctx) return;

    resize();
    initEntities();
    start();

    window.addEventListener('resize', function () {
      resize();
      initEntities();
    });

    var lastTrailWave = 0;
    document.addEventListener('pointerdown', function (e) {
      pointer.x = e.clientX;
      pointer.y = e.clientY;
      pointer.active = true;
      spawnInterference(e.clientX, e.clientY, 2);
    });

    document.addEventListener('pointermove', function (e) {
      pointer.x = e.clientX;
      pointer.y = e.clientY;
      pointer.active = true;

      trail.push({ x: e.clientX, y: e.clientY, life: 1 });
      if (trail.length > 18) trail.shift();

      var now = Date.now();
      if (now - lastTrailWave > 95) {
        lastTrailWave = now;
        spawnInterference(e.clientX, e.clientY, 1);
      }
    });

    document.addEventListener('pointerup', function () {
      setTimeout(function () { pointer.active = false; }, 320);
    });

    document.addEventListener('visibilitychange', function () {
      if (document.hidden) stop();
      else start();
    });
  });

  window.AmbientCanvas = {
    pulse: function (x, y) {
      var cx = typeof x === 'number' ? x : width / 2;
      var cy = typeof y === 'number' ? y : height / 2;
      spawnInterference(cx, cy, 2);
    }
  };
})();