/* ==========================================================================
   AMBIENT CANVAS: SÓNG LỤA BIỂN, HẠT NGỌC TRAI & GỢN SÓNG TƯƠNG TÁC
   ========================================================================== */

(function () {
  var canvas = null;
  var ctx = null;
  var width = 0;
  var height = 0;
  var dpr = 1;
  var rafId = null;
  var particles = [];
  var ripples = [];
  var time = 0;
  var auraBoost = 0;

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

  function initParticles() {
    particles = [];
    var count = width < 640 ? 18 : 30;
    for (var i = 0; i < count; i++) {
      particles.push({
        x: Math.random() * width,
        y: Math.random() * height,
        r: 1.1 + Math.random() * 2.2,
        vx: (Math.random() - 0.5) * 0.22,
        vy: -0.12 - Math.random() * 0.28,
        phase: Math.random() * Math.PI * 2,
        speed: 0.015 + Math.random() * 0.02
      });
    }
  }

  function spawnRipple(x, y, maxRadius, alpha) {
    if (ripples.length > 10) ripples.shift();
    ripples.push({
      x: x,
      y: y,
      r: 4,
      maxR: maxRadius || 95,
      alpha: alpha || 0.28
    });
  }

  function drawSilkWaves(dark) {
    var waveColor1 = dark ? 'rgba(22, 114, 182, 0.12)' : 'rgba(10, 89, 147, 0.07)';
    var waveColor2 = dark ? 'rgba(198, 207, 217, 0.08)' : 'rgba(198, 207, 217, 0.24)';

    for (var w = 0; w < 2; w++) {
      ctx.beginPath();
      var baseY = height * (w === 0 ? 0.72 : 0.8);
      var amp = (w === 0 ? 22 : 16) + auraBoost * 8;
      ctx.moveTo(0, baseY);

      for (var x = 0; x <= width; x += 28) {
        var y =
          baseY +
          Math.sin(x * 0.004 + time * (w === 0 ? 0.7 : -0.55) + w * 2) * amp +
          Math.cos(x * 0.0022 + time * 0.4) * 10;
        ctx.lineTo(x, y);
      }

      ctx.lineTo(width, height);
      ctx.lineTo(0, height);
      ctx.closePath();
      ctx.fillStyle = w === 0 ? waveColor1 : waveColor2;
      ctx.fill();
    }
  }

  function frame() {
    if (!ctx) return;
    var dark = isDarkTheme();
    time += 0.014;
    auraBoost *= 0.96;

    ctx.clearRect(0, 0, width, height);
    drawSilkWaves(dark);

    // Hạt ngọc trai trôi
    for (var i = 0; i < particles.length; i++) {
      var p = particles[i];
      p.x += p.vx;
      p.y += p.vy;
      p.phase += p.speed;

      if (p.y < -12) {
        p.y = height + 12;
        p.x = Math.random() * width;
      }
      if (p.x < -12) p.x = width + 12;
      if (p.x > width + 12) p.x = -12;

      var glow = 0.25 + 0.55 * (0.5 + 0.5 * Math.sin(p.phase));
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fillStyle = dark
        ? 'rgba(250, 246, 240, ' + (glow * 0.45).toFixed(3) + ')'
        : 'rgba(10, 89, 147, ' + (glow * 0.28).toFixed(3) + ')';
      ctx.fill();
    }

    // Gợn sóng khi chạm / click
    for (var j = ripples.length - 1; j >= 0; j--) {
      var rp = ripples[j];
      rp.r += 1.9;
      rp.alpha *= 0.965;

      if (rp.alpha < 0.015 || rp.r >= rp.maxR) {
        ripples.splice(j, 1);
        continue;
      }

      ctx.beginPath();
      ctx.arc(rp.x, rp.y, rp.r, 0, Math.PI * 2);
      ctx.strokeStyle = dark
        ? 'rgba(198, 207, 217, ' + rp.alpha.toFixed(3) + ')'
        : 'rgba(10, 89, 147, ' + (rp.alpha * 0.85).toFixed(3) + ')';
      ctx.lineWidth = 1.2;
      ctx.stroke();
    }

    rafId = window.requestAnimationFrame(frame);
  }

  function start() {
    if (rafId) return;
    rafId = window.requestAnimationFrame(frame);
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
    initParticles();
    start();

    window.addEventListener('resize', function () {
      resize();
      initParticles();
    });

    // Tạo gợn sóng nhẹ khi bấm/chạm
    var lastMove = 0;
    document.addEventListener('pointerdown', function (e) {
      spawnRipple(e.clientX, e.clientY, 110, 0.32);
    });

    document.addEventListener('pointermove', function (e) {
      if (e.pointerType !== 'mouse') return;
      var now = Date.now();
      if (now - lastMove > 140) {
        lastMove = now;
        spawnRipple(e.clientX, e.clientY, 55, 0.14);
      }
    });

    document.addEventListener('visibilitychange', function () {
      if (document.hidden) stop();
      else start();
    });
  });

  window.AmbientCanvas = {
    pulse: function () {
      auraBoost = 1;
    }
  };
})();