/* ==========================================================================
   AMBIENT WAVE ENGINE: LƯỚI SÓNG BIỂN GIAO THOA, SAO NƯỚC & NHIỄU SÓNG CHẠM
   ========================================================================== */

(function () {
  var canvas = null;
  var ctx = null;
  var width = 0;
  var height = 0;
  var dpr = 1;
  var rafId = null;
  var glints = [];
  var waves = [];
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

  function initGlints() {
    glints = [];
    var count = width < 640 ? 18 : 34;
    for (var i = 0; i < count; i++) {
      glints.push({
        x: Math.random() * width,
        y: Math.random() * height,
        size: 1.4 + Math.random() * 2.6,
        vx: (Math.random() - 0.5) * 0.2,
        vy: -0.08 - Math.random() * 0.22,
        phase: Math.random() * Math.PI * 2,
        speed: 0.02 + Math.random() * 0.03,
        isStar: Math.random() > 0.58
      });
    }
  }

  // Tạo xung nhiễu sóng đa pha tại (x, y)
  function spawnInterference(x, y, strength) {
    if (waves.length > 14) waves.shift();
    waves.push({
      x: x,
      y: y,
      r: 8,
      maxR: Math.max(width, height) * 0.42,
      speed: strength > 1 ? 4.8 : 3.2,
      alpha: strength > 1 ? 0.55 : 0.24,
      rings: strength > 1 ? 3 : 2,
      freq: 0.14
    });
    energy = Math.min(1.6, energy + (strength > 1 ? 0.85 : 0.22));
  }

  // Tính độ lệch nhiễu sóng tại điểm (x, y) do các cú chạm & con trỏ gây ra
  function getDisplacement(x, y) {
    var dy = 0;

    // Lực đẩy nước quanh con trỏ / ngón tay đang di chuyển
    if (pointer.active) {
      var dxp = x - pointer.x;
      var dyp = y - pointer.y;
      var distP = Math.sqrt(dxp * dxp + dyp * dyp);
      if (distP < 190) {
        var factor = (1 - distP / 190);
        dy += Math.sin(distP * 0.06 - time * 5) * factor * 18;
      }
    }

    // Giao thoa sóng từ các điểm vừa chạm
    for (var i = 0; i < waves.length; i++) {
      var w = waves[i];
      var dxw = x - w.x;
      var dyw = y - w.y;
      var distW = Math.sqrt(dxw * dxw + dyw * dyw);
      var diff = Math.abs(distW - w.r);
      if (diff < 90) {
        var env = (1 - diff / 90) * w.alpha;
        dy += Math.sin(distW * w.freq - time * 8) * env * 34;
      }
    }

    return dy;
  }

  // Vẽ 8 dải sóng lụa phủ toàn màn hình (phản ứng cong gợn khi chạm)
  function drawInterferenceMesh(dark) {
    var lines = width < 640 ? 6 : 9;
    var isMusic = document.body.classList.contains('is-music-active');
    var musicAmp = isMusic ? 6 : 0;

    for (var l = 0; l < lines; l++) {
      var ratio = (l + 1) / (lines + 1);
      var baseY = height * ratio;
      var amp = 10 + (l % 3) * 5 + energy * 10 + musicAmp;
      var step = width < 640 ? 22 : 18;

      ctx.beginPath();
      for (var x = 0; x <= width + step; x += step) {
        var baseWave =
          Math.sin(x * 0.0042 + time * (0.7 + l * 0.08) + l) * amp +
          Math.cos(x * 0.0021 - time * 0.45 + l * 1.4) * (amp * 0.45);
        var rippleY = getDisplacement(x, baseY + baseWave);
        var y = baseY + baseWave + rippleY;

        if (x === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }

      var lineAlpha = dark
        ? (0.09 + (l % 2) * 0.06 + energy * 0.05)
        : (0.07 + (l % 2) * 0.04 + energy * 0.04);

      ctx.strokeStyle = dark
        ? (l % 2 === 0
            ? 'rgba(198, 207, 217, ' + lineAlpha.toFixed(3) + ')'
            : 'rgba(22, 114, 182, ' + (lineAlpha * 1.4).toFixed(3) + ')')
        : (l % 2 === 0
            ? 'rgba(10, 89, 147, ' + lineAlpha.toFixed(3) + ')'
            : 'rgba(5, 39, 94, ' + (lineAlpha * 0.7).toFixed(3) + ')');

      ctx.lineWidth = l % 2 === 0 ? 1.15 : 0.85;
      ctx.stroke();
    }
  }

  function drawStarGlint(x, y, r, color) {
    ctx.save();
    ctx.translate(x, y);
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.moveTo(0, -r * 2.2);
    ctx.quadraticCurveTo(0, 0, r * 2.2, 0);
    ctx.quadraticCurveTo(0, 0, 0, r * 2.2);
    ctx.quadraticCurveTo(0, 0, -r * 2.2, 0);
    ctx.quadraticCurveTo(0, 0, 0, -r * 2.2);
    ctx.fill();
    ctx.restore();
  }

  function frame() {
    if (!ctx) return;
    var dark = isDarkTheme();
    time += 0.015;
    energy *= 0.965;

    ctx.clearRect(0, 0, width, height);
    drawInterferenceMesh(dark);

    // Cập nhật vòng sóng giao thoa
    for (var w = waves.length - 1; w >= 0; w--) {
      var wave = waves[w];
      wave.r += wave.speed;
      wave.alpha *= 0.968;

      if (wave.alpha < 0.015 || wave.r > wave.maxR) {
        waves.splice(w, 1);
        continue;
      }

      for (var ring = 0; ring < wave.rings; ring++) {
        var r = wave.r - ring * 18;
        if (r <= 2) continue;
        var a = wave.alpha * (1 - ring * 0.28);
        ctx.beginPath();
        ctx.arc(wave.x, wave.y, r, 0, Math.PI * 2);
        ctx.strokeStyle = dark
          ? (ring === 0 ? 'rgba(250, 246, 240, ' + a.toFixed(3) + ')' : 'rgba(22, 114, 182, ' + a.toFixed(3) + ')')
          : (ring === 0 ? 'rgba(10, 89, 147, ' + a.toFixed(3) + ')' : 'rgba(5, 39, 94, ' + (a * 0.7).toFixed(3) + ')');
        ctx.lineWidth = ring === 0 ? 1.4 : 0.9;
        ctx.stroke();
      }
    }

    // Sao nước lấp lánh & hạt ngọc trai
    for (var i = 0; i < glints.length; i++) {
      var g = glints[i];
      g.x += g.vx;
      g.y += g.vy;
      g.phase += g.speed;

      if (g.y < -16) {
        g.y = height + 16;
        g.x = Math.random() * width;
      }
      if (g.x < -16) g.x = width + 16;
      if (g.x > width + 16) g.x = -16;

      var glow = 0.2 + 0.75 * (0.5 + 0.5 * Math.sin(g.phase));
      var col = dark
        ? 'rgba(250, 246, 240, ' + (glow * 0.58).toFixed(3) + ')'
        : 'rgba(10, 89, 147, ' + (glow * 0.34).toFixed(3) + ')';

      if (g.isStar) {
        drawStarGlint(g.x, g.y, g.size * 0.95, col);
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
    initGlints();
    start();

    window.addEventListener('resize', function () {
      resize();
      initGlints();
    });

    var lastTrail = 0;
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

      var now = Date.now();
      if (now - lastTrail > 110) {
        lastTrail = now;
        spawnInterference(e.clientX, e.clientY, 1);
      }
    });

    document.addEventListener('pointerup', function () {
      setTimeout(function () {
        pointer.active = false;
      }, 300);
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