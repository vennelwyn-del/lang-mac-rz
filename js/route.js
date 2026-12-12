/* ==========================================================================
   ROUTE ENGINE (60FPS OPTIMIZED): DRAWER, 3 OUTFITS, SCROLL CACHE & BUILDER
   ========================================================================== */

(function () {
  var isFreeRoute = document.body.classList.contains('route-page--free');
  var currentVoiceAudio = null;
  var activeVoiceBtn = null;
  var wechatTimers = [];

  var HABIT_DATA = {
    glasses: {
      title: 'Đẩy nhẹ gọng kính nửa viền',
      desc: 'Dùng đầu ngón trỏ đẩy nhẹ phần gọng kim loại mảnh lên sống mũi trong khi cằm hơi hếch nhẹ để quan sát biểu cảm đối phương từ trên xuống. Hắn chỉ cận nhẹ, ở cự ly gần không cần kính vẫn nhìn rõ từng đường nét.'
    },
    ear: {
      title: 'Chạm hàng khuyên đinh vành tai phải',
      desc: 'Mỗi khi đang cân nhắc tính toán hay gặp câu hỏi cần dè chừng, ngón cái và ngón trỏ tay phải sẽ vô thức chạm nhẹ lên ba chiếc khuyên đinh kim loại lạnh trên vành tai.'
    },
    lighter: {
      title: 'Xoay chiếc bật lửa bạc khắc chữ "M"',
      desc: 'Những tiếng "cạch" khô khốc, đều đặn vang lên trong lòng bàn tay mỗi lúc hắn lắng nghe và đánh giá độ chân thực trong lời nói của người đối diện.'
    },
    message: {
      title: 'Tin nhắn ngắn gọn chuẩn mực',
      desc: 'Tin nhắn luôn đúng ngữ pháp, đầy đủ dấu chấm câu và tuyệt đối không dùng biểu tượng cảm xúc. Với những tin nhắn đùa cợt hay làm nũng, hắn thường chỉ xem mà không trả lời.'
    }
  };

  var STYLE_DATA = {
    office: {
      caption: 'Văn phòng tầng 38 · Lục Gia Chủy',
      text: 'Sơ mi sáng màu cắt may vừa khít cơ thể phối cùng áo gile, vest thiết kế riêng và cặp kính gọng kim loại nửa viền dưới. Mọi nếp áo đều phẳng phiu, tuyệt đối đúng mực.',
      hanzi: '办公 · 西装'
    },
    evening: {
      caption: 'Tiệc tối & Giao thiệp hào môn',
      text: 'Cổ áo sơ mi mở nhẹ một cúc kết hợp cùng cà vạt lụa hẹp, kẹp cổ áo kim loại hoặc đai cổ da bản mảnh ẩn tinh tế, giữ vẻ cấm dục mà vẫn sắc lạnh.',
      hanzi: '夜宴 · 颈环'
    },
    home: {
      caption: 'Không gian riêng tư tại căn hộ',
      text: 'Trút bỏ bộ vest cứng nhắc để thay bằng áo sơ mi lụa tối màu rộng rãi, thoải mái hơn nhưng vẫn giữ thói quen ngăn nắp trong sinh hoạt.',
      hanzi: '私宅 · 丝绸'
    }
  };

  var SCENT_DATA = {
    blend: {
      label: 'Tuyết tùng lạnh · Bạc hà đắng',
      width: '82%',
      note: 'Hương gỗ trầm lắng pha vị bạc hà thanh mát, sắc lạnh nhưng sạch sẽ, chỉ thoang thoảng khi đứng đủ gần.'
    },
    cedar: {
      label: 'Nốt chủ đạo · Gỗ tuyết tùng lạnh',
      width: '68%',
      note: 'Tầng hương gỗ khô lạnh bám trên cổ áo sơ mi phẳng phiu, tạo cảm giác xa cách và kiềm chế.'
    },
    mint: {
      label: 'Nốt mở đầu · Bạc hà đắng thanh khiết',
      width: '44%',
      note: 'Vị mát lạnh hơi nhẫn đắng lướt qua rất nhanh khi hắn vừa bước từ ngoài trời mưa vào phòng.'
    }
  };

  var LOCATION_DATA = {
    office: {
      badge: 'LỤC GIA CHỦY · NƠI LÀM VIỆC',
      title: 'Văn Phòng Phó Tổng Giám Đốc — Tầng 38',
      desc: 'Không gian cách âm hoàn toàn với lớp kính sát trần nhìn ra khu trung tâm tài chính Thượng Hải. Chỉ trợ lý riêng, thành viên Hội đồng quản trị hoặc người có hẹn trước mới bước qua cánh cửa này.',
      hanzi: '三十八层 · 凌氏',
      keys: ['locOffice', 'office']
    },
    mansion: {
      badge: 'PHÁP TÔ GIỚI CŨ · GIA TỘC',
      title: 'Dinh Thự Chính Nhà Họ Lăng',
      desc: 'Khu biệt thự cổ kín cổng cao tường nằm giữa rặng cây yên tĩnh. Kiến trúc sang trọng nhưng nặng nề gia quy, đặc biệt là không khí tĩnh lặng trên bàn ăn lớn mỗi buổi tối.',
      hanzi: '法租界 · 老宅',
      keys: ['locMansion', 'mansion']
    },
    penthouse: {
      badge: 'TẦNG 42 · KHÔNG GIAN RIÊNG',
      title: 'Căn Hộ Penthouse Tại Lục Gia Chủy',
      desc: 'Nơi ở riêng biệt hoàn toàn với gia tộc họ Lăng, mang tông màu sáng lạnh tối giản với khung cửa kính nhìn thẳng xuống mặt sông Hoàng Phố về đêm.',
      hanzi: '陆家嘴 · 私宅',
      keys: ['locPenthouse', 'penthouse']
    },
    port: {
      badge: 'DỰ ÁN TRỌNG ĐIỂM · 12 TỶ NDT',
      title: 'Khu Phức Hợp Cảng Đông & Bến Thượng Hải',
      desc: 'Công trình chủ lực do Lăng Mạc trực tiếp phụ trách, thường gắn liền với những buổi thị sát dưới cơn mưa phùn cuối thu đầu đông của Thượng Hải.',
      hanzi: '东港 · 外滩',
      keys: ['locPort', 'port']
    }
  };

  var WECHAT_SCENARIOS = {
    dinner: {
      user: 'Tối nay anh có về dinh thự ăn cơm tối không?',
      reply: 'Bảy giờ tôi có cuộc họp với bên thi công Cảng Đông. Không cần chờ cơm.',
      seenOnly: false
    },
    flirt: {
      user: 'Trời lạnh quá đi mất, anh về sớm mua giúp em cốc trà sữa nóng nhé (つ﹏⊂)',
      reply: '',
      seenOnly: true
    },
    work: {
      user: 'Bản đối chiếu ngân sách hạng mục số ba ở Cảng Đông bị lệch số liệu.',
      reply: 'Gửi bản đánh dấu sang hộp thư của tôi. Mười phút nữa lên tầng ba mươi tám.',
      seenOnly: false
    },
    rain: {
      user: 'Ngoài Bến Thượng Hải đang mưa rất lớn, đường kẹt xe rồi.',
      reply: 'Đứng chờ ở sảnh tầng trệt. Xe của Hứa Trạch sẽ ghé qua đón cậu.',
      seenOnly: false
    }
  };

  var FREE_PRESETS = {
    neighbor: {
      career: 'Bạn hàng xóm quen biết từ nhỏ của Quý Triêu Dương trước khi cậu ta về Lăng gia; hiện đang làm việc tự do tại Thượng Hải và tình cờ theo cậu ta xuất hiện trong vài buổi gặp mặt với nhà họ Lăng.',
      opening: 'Buổi chiều mưa tại sảnh dinh thự họ Lăng ở Pháp tô giới cũ, khi Quý Triêu Dương dẫn bạn đến gặp người nhà và chạm mặt Lăng Mạc từ công ty trở về.'
    },
    staff: {
      career: 'Nhân sự được tuyển dụng bài bản làm việc tại dinh thự họ Lăng / tầng 38 Tập đoàn Lăng Thị (Quản gia trẻ, Trợ lý điều phối hoặc Vệ sĩ riêng), tiếp xúc trực tiếp với lịch trình của cả hai vị thiếu gia.',
      opening: 'Chiều muộn mưa phùn tại tầng 38 Tập đoàn Lăng Thị, khi bạn vừa hoàn tất phần việc được giao và bước vào văn phòng báo cáo cho Lăng Mạc.'
    },
    specialist: {
      career: 'Chuyên gia độc lập tại Thượng Hải (Bác sĩ riêng, Luật sư hợp đồng, Kiến trúc sư dự án hoặc Đối tác thương mại) có lịch làm việc giao cắt với Tập đoàn Lăng Thị và gia tộc họ Lăng.',
      opening: 'Cuộc hẹn công việc vào một buổi tối cuối thu tại câu lạc bộ tư nhân bên bến Thượng Hải, nơi bạn lần đầu trao đổi riêng với Lăng Mạc.'
    },
    custom: {
      career: '',
      opening: 'Tự động khớp theo hồ sơ'
    }
  };

  function syncScrollLock() {
    var lightboxModal = document.getElementById('lightboxModal');
    var drawer = document.getElementById('mobileDrawer');
    var anyOpen =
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
    }, 2800);
  }

  function spawnShockwave(x, y, withEcho) {
    var layer = document.getElementById('rippleLayer');
    if (!layer) return;

    if (layer.children.length > 8) {
      var first = layer.querySelector('.touch-shockwave');
      if (first) layer.removeChild(first);
    }

    var ring = document.createElement('span');
    ring.className = 'touch-shockwave';
    ring.style.left = x + 'px';
    ring.style.top = y + 'px';
    layer.appendChild(ring);

    if (withEcho) {
      var echo = document.createElement('span');
      echo.className = 'touch-shockwave touch-shockwave--echo';
      echo.style.left = x + 'px';
      echo.style.top = y + 'px';
      layer.appendChild(echo);
      setTimeout(function () {
        if (echo.parentNode) echo.parentNode.removeChild(echo);
      }, 1120);
    }

    var scan = document.getElementById('waveScanLine');
    if (scan) {
      scan.style.setProperty('--scan-y', Math.max(0, y - 30) + 'px');
      scan.classList.remove('is-scanning');
      void scan.offsetWidth;
      scan.classList.add('is-scanning');
    }

    setTimeout(function () {
      if (ring.parentNode) ring.parentNode.removeChild(ring);
    }, 880);
  }

  function resolveImageUrl(keys) {
    var imgs = (window.SITE_CONFIG && window.SITE_CONFIG.images) || {};
    var list = Array.isArray(keys) ? keys : [keys];

    for (var i = 0; i < list.length; i++) {
      var k = list[i];
      if (!k) continue;
      if (typeof imgs[k] === 'string' && imgs[k].trim()) return imgs[k].trim();
      if (imgs.locations && typeof imgs.locations[k] === 'string' && imgs.locations[k].trim()) {
        return imgs.locations[k].trim();
      }
      if (imgs.npcs && typeof imgs.npcs[k] === 'string' && imgs.npcs[k].trim()) {
        return imgs.npcs[k].trim();
      }
      if (imgs.appearance && typeof imgs.appearance[k] === 'string' && imgs.appearance[k].trim()) {
        return imgs.appearance[k].trim();
      }
    }
    return '';
  }

  function resolveAppearanceUrl(styleKey) {
    var imgs = (window.SITE_CONFIG && window.SITE_CONFIG.images) || {};
    var app = imgs.appearance;

    if (app && typeof app === 'object') {
      if (typeof app[styleKey] === 'string' && app[styleKey].trim()) {
        return app[styleKey].trim();
      }
      var anyStyle = ['office', 'evening', 'home'].find(function (k) {
        return typeof app[k] === 'string' && app[k].trim();
      });
      if (anyStyle) return app[anyStyle].trim();
    }

    return resolveImageUrl(['charAppearance', 'appearanceDetail', 'gatePortrait']);
  }

  function openCustomLightbox(url, title, subtitle, fallbackConfigKey) {
    if (!url) {
      if (window.MediaManager && fallbackConfigKey) {
        window.MediaManager.openLightbox(fallbackConfigKey);
      } else {
        showToast('Chưa gắn link ảnh — Bạn có thể thêm đường dẫn tại js/config.js.');
      }
      return;
    }

    var modal = document.getElementById('lightboxModal');
    var content = document.getElementById('lightboxContent');
    var titleEl = document.getElementById('lightboxTitle');
    var subEl = document.getElementById('lightboxSub');
    var counterEl = document.getElementById('lightboxCounter');
    var prevBtn = document.getElementById('lightboxPrev');
    var nextBtn = document.getElementById('lightboxNext');

    if (!modal || !content) return;
    content.innerHTML = '';

    var img = document.createElement('img');
    img.src = url;
    img.alt = title || 'Tư liệu hình ảnh';
    content.appendChild(img);

    if (titleEl) titleEl.textContent = title || 'Lăng Mạc · Thượng Hải';
    if (subEl) subEl.textContent = subtitle || 'TƯ LIỆU HÌNH ẢNH';
    if (counterEl) counterEl.textContent = title || '';
    if (prevBtn) prevBtn.style.display = 'none';
    if (nextBtn) nextBtn.style.display = 'none';

    modal.hidden = false;
    syncScrollLock();
  }

  function bindSlotImage(imgEl, fallbackEl, url) {
    if (!imgEl) return;
    if (!url) {
      imgEl.classList.add('is-hidden');
      if (fallbackEl) fallbackEl.classList.remove('is-hidden');
      return;
    }
    imgEl.src = url;
    imgEl.onload = function () {
      imgEl.classList.remove('is-hidden');
      if (fallbackEl) fallbackEl.classList.add('is-hidden');
    };
    imgEl.onerror = function () {
      imgEl.classList.add('is-hidden');
      if (fallbackEl) fallbackEl.classList.remove('is-hidden');
    };
  }

  function updateAppearancePanel(styleKey) {
    var item = STYLE_DATA[styleKey];
    if (!item) return;

    var styleBox = document.getElementById('styleDisplay');
    if (styleBox) {
      styleBox.innerHTML = '<p class="style-caption">' + item.caption + '</p><p class="style-text">' + item.text + '</p>';
    }

    var appImg = document.getElementById('appearanceSlotImg');
    var appFallback = document.getElementById('appearanceSlotFallback');
    var appZoomBtn = document.getElementById('appearanceZoomBtn');
    var appUrl = resolveAppearanceUrl(styleKey);

    if (appFallback) {
      var spanEl = appFallback.querySelector('span');
      if (spanEl && item.hanzi) spanEl.textContent = item.hanzi;
    }

    bindSlotImage(appImg, appFallback, appUrl);

    if (appZoomBtn) {
      appZoomBtn.onclick = function () {
        openCustomLightbox(appUrl, 'Diện Mạo Lăng Mạc — ' + item.caption, 'MINH HỌA NGOẠI HÌNH');
      };
    }
  }

  function hydrateLinksAndMediaSlots() {
    var cfg = window.SITE_CONFIG || {};
    var links = cfg.links || {};

    document.querySelectorAll('[data-config-link]').forEach(function (el) {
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

    var heroKeys = isFreeRoute ? ['route2Banner', 'gatePortrait'] : ['route1Banner', 'gatePortrait'];
    var heroUrl = resolveImageUrl(heroKeys);
    var heroImg = document.getElementById('routePortraitImg');
    var heroFallback = document.getElementById('routePortraitFallback');
    bindSlotImage(heroImg, heroFallback, heroUrl);

    var zoomHeroBtn = document.getElementById('routeZoomImgBtn');
    if (zoomHeroBtn) {
      zoomHeroBtn.addEventListener('click', function () {
        openCustomLightbox(
          heroUrl,
          isFreeRoute ? 'Lăng Mạc · Tuyến 02 (User Tự Do)' : 'Lăng Mạc · Tuyến 01 (User Cố Định)',
          'CHÂN DUNG NHÂN VẬT',
          isFreeRoute ? 'route2Banner' : 'route1Banner'
        );
      });
    }

    updateAppearancePanel('office');
    updateLocationPanel('office');

    document.querySelectorAll('[data-npc-avatar]').forEach(function (box) {
      var npcKey = box.getAttribute('data-npc-avatar');
      var npcUrl = resolveImageUrl([npcKey, 'npc' + npcKey.charAt(0).toUpperCase() + npcKey.slice(1)]);
      if (!npcUrl) return;
      var img = document.createElement('img');
      img.className = 'npc-avatar-img';
      img.src = npcUrl;
      img.alt = npcKey;
      img.onload = function () {
        box.innerHTML = '';
        box.appendChild(img);
      };
    });
  }

  function updateLocationPanel(locKey) {
    var item = LOCATION_DATA[locKey];
    if (!item) return;

    var badgeEl = document.getElementById('locBadge');
    var titleEl = document.getElementById('locTitle');
    var descEl = document.getElementById('locDesc');
    var locImg = document.getElementById('locSlotImg');
    var locFallback = document.getElementById('locSlotFallback');
    var locFallbackHanzi = document.getElementById('locFallbackHanzi');
    var locZoomBtn = document.getElementById('locZoomBtn');

    if (badgeEl) badgeEl.textContent = item.badge;
    if (titleEl) titleEl.textContent = item.title;
    if (descEl) descEl.textContent = item.desc;
    if (locFallbackHanzi) locFallbackHanzi.textContent = item.hanzi;

    var url = resolveImageUrl(item.keys);
    bindSlotImage(locImg, locFallback, url);

    if (locZoomBtn) {
      locZoomBtn.onclick = function () {
        openCustomLightbox(url, item.title, item.badge);
      };
    }
  }

  function copyText(text, successMsg) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(function () {
        showToast(successMsg);
      }).catch(function () {
        fallbackCopy(text, successMsg);
      });
    } else {
      fallbackCopy(text, successMsg);
    }
  }

  function fallbackCopy(text, successMsg) {
    var ta = document.createElement('textarea');
    ta.value = text;
    ta.setAttribute('readonly', '');
    ta.style.position = 'fixed';
    ta.style.top = '-9999px';
    document.body.appendChild(ta);
    ta.select();
    try {
      document.execCommand('copy');
      showToast(successMsg);
    } catch (e) {
      showToast('Trình duyệt không hỗ trợ tự sao chép, bạn hãy chọn và copy thủ công nhé.');
    }
    document.body.removeChild(ta);
  }

  function initPearlCursorAndTilt() {
    var isFine = window.matchMedia && window.matchMedia('(hover: hover) and (pointer: fine)').matches;
    if (!isFine) return;

    var cursor = document.getElementById('pearlCursor');
    if (cursor) {
      var tx = -100;
      var ty = -100;
      var cx = -100;
      var cy = -100;
      var rafRunning = false;

      function tick() {
        var dx = tx - cx;
        var dy = ty - cy;
        cx += dx * 0.24;
        cy += dy * 0.24;
        cursor.style.transform = 'translate3d(' + cx.toFixed(1) + 'px, ' + cy.toFixed(1) + 'px, 0)';
        if (Math.abs(dx) > 0.35 || Math.abs(dy) > 0.35) {
          window.requestAnimationFrame(tick);
        } else {
          rafRunning = false;
        }
      }

      document.addEventListener('pointermove', function (e) {
        if (e.pointerType !== 'mouse') return;
        tx = e.clientX;
        ty = e.clientY;
        if (!cursor.classList.contains('is-visible')) {
          cx = tx;
          cy = ty;
          cursor.classList.add('is-visible');
        }
        if (!rafRunning) {
          rafRunning = true;
          window.requestAnimationFrame(tick);
        }
        cursor.classList.toggle('is-hovering', Boolean(e.target.closest('a, button, input, textarea')));
      });

      document.addEventListener('mouseleave', function () {
        cursor.classList.remove('is-visible');
        rafRunning = false;
      });
    }

    var heroCard = document.getElementById('heroCardFrame');
    if (heroCard) {
      heroCard.addEventListener('pointermove', function (e) {
        var r = heroCard.getBoundingClientRect();
        var x = e.clientX - r.left;
        var y = e.clientY - r.top;
        var px = x / r.width - 0.5;
        var py = y / r.height - 0.5;
        heroCard.style.setProperty('--mx', x.toFixed(1) + 'px');
        heroCard.style.setProperty('--my', y.toFixed(1) + 'px');
        heroCard.style.setProperty('--rx', (-py * 6).toFixed(2) + 'deg');
        heroCard.style.setProperty('--ry', (px * 7).toFixed(2) + 'deg');
      });

      heroCard.addEventListener('pointerleave', function () {
        heroCard.style.setProperty('--rx', '0deg');
        heroCard.style.setProperty('--ry', '0deg');
      });
    }
  }

  function initDrawerAndTransitions() {
    var openBtn = document.getElementById('mobileMenuBtn');
    var sideTabBtn = document.getElementById('sideDrawerTab');
    var closeBtn = document.getElementById('mobileDrawerClose');
    var drawer = document.getElementById('mobileDrawer');
    var backdrop = document.getElementById('mobileDrawerBackdrop');

    function openDrawer() {
      if (!drawer || !backdrop) return;
      drawer.hidden = false;
      backdrop.hidden = false;
      if (openBtn) openBtn.setAttribute('aria-expanded', 'true');
      if (sideTabBtn) sideTabBtn.setAttribute('aria-expanded', 'true');
      syncScrollLock();
    }

    function closeDrawer() {
      if (!drawer || !backdrop) return;
      drawer.hidden = true;
      backdrop.hidden = true;
      if (openBtn) openBtn.setAttribute('aria-expanded', 'false');
      if (sideTabBtn) sideTabBtn.setAttribute('aria-expanded', 'false');
      syncScrollLock();
    }

    if (openBtn) openBtn.addEventListener('click', openDrawer);
    if (sideTabBtn) sideTabBtn.addEventListener('click', openDrawer);
    if (closeBtn) closeBtn.addEventListener('click', closeDrawer);
    if (backdrop) backdrop.addEventListener('click', closeDrawer);

    document.querySelectorAll('[data-close-drawer]').forEach(function (item) {
      item.addEventListener('click', closeDrawer);
    });

    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') closeDrawer();
    });

    var curtain = document.getElementById('pageTransitionCurtain');
    document.querySelectorAll('[data-transition-link]').forEach(function (link) {
      link.addEventListener('click', function (e) {
        if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
        var href = link.getAttribute('href');
        if (!href || !curtain) return;
        e.preventDefault();
        closeDrawer();
        curtain.classList.add('is-active');
        setTimeout(function () {
          window.location.href = href;
        }, 280);
      });
    });

    window.addEventListener('pageshow', function () {
      if (curtain) curtain.classList.remove('is-active');
    });
  }

  function initInteractiveTabs() {
    var habitBtns = document.querySelectorAll('.habit-tab');
    var habitBox = document.getElementById('habitDisplay');
    habitBtns.forEach(function (btn) {
      btn.addEventListener('click', function () {
        var item = HABIT_DATA[btn.getAttribute('data-habit')];
        if (!item || !habitBox) return;
        habitBtns.forEach(function (b) {
          b.classList.remove('is-active');
          b.setAttribute('aria-selected', 'false');
        });
        btn.classList.add('is-active');
        btn.setAttribute('aria-selected', 'true');
        habitBox.innerHTML = '<p class="habit-title">' + item.title + '</p><p class="habit-desc">' + item.desc + '</p>';
      });
    });

    var styleBtns = document.querySelectorAll('.style-btn');
    styleBtns.forEach(function (btn) {
      btn.addEventListener('click', function () {
        var key = btn.getAttribute('data-style');
        styleBtns.forEach(function (b) { b.classList.remove('is-active'); });
        btn.classList.add('is-active');
        updateAppearancePanel(key);
      });
    });

    var scentBtns = document.querySelectorAll('.scent-pill');
    var scentLabel = document.getElementById('scentActiveLabel');
    var scentFill = document.getElementById('scentBarFill');
    var scentNote = document.getElementById('scentNoteText');
    scentBtns.forEach(function (btn) {
      btn.addEventListener('click', function () {
        var item = SCENT_DATA[btn.getAttribute('data-scent')];
        if (!item) return;
        scentBtns.forEach(function (b) { b.classList.remove('is-active'); });
        btn.classList.add('is-active');
        if (scentLabel) scentLabel.textContent = item.label;
        if (scentFill) scentFill.style.width = item.width;
        if (scentNote) scentNote.textContent = item.note;
      });
    });

    var locBtns = document.querySelectorAll('.loc-tab');
    locBtns.forEach(function (btn) {
      btn.addEventListener('click', function () {
        var key = btn.getAttribute('data-loc');
        locBtns.forEach(function (b) { b.classList.remove('is-active'); });
        btn.classList.add('is-active');
        updateLocationPanel(key);
      });
    });

    document.querySelectorAll('[data-copy-cmd]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var cmd = btn.getAttribute('data-copy-cmd');
        copyText(cmd, 'Đã sao chép lệnh ' + cmd + ' vào bộ nhớ tạm.');
      });
    });
  }

  function stopActiveVoice() {
    if (currentVoiceAudio) {
      currentVoiceAudio.pause();
      currentVoiceAudio = null;
    }
    if (window.speechSynthesis && window.speechSynthesis.speaking) {
      window.speechSynthesis.cancel();
    }
    if (activeVoiceBtn) {
      activeVoiceBtn.classList.remove('is-playing');
      var lbl = activeVoiceBtn.querySelector('.voice-btn-label');
      if (lbl) lbl.textContent = 'Nghe Voice Mẫu';
      activeVoiceBtn = null;
    }
  }

  function resolveVoiceUrl(idx) {
    var cfg = window.SITE_CONFIG || {};
    var voices = cfg.voiceSamples || cfg.voices || (cfg.audio && cfg.audio.voices) || {};
    var routeKey = isFreeRoute ? 'route2' : 'route1';

    var bucket = voices[routeKey] || voices;
    if (Array.isArray(bucket) && bucket[idx]) {
      return typeof bucket[idx] === 'string' ? bucket[idx] : (bucket[idx].url || '');
    }
    var flatKey = routeKey + 'Voice' + (idx + 1);
    if (typeof voices[flatKey] === 'string') return voices[flatKey];
    if (typeof cfg[flatKey] === 'string') return cfg[flatKey];
    return '';
  }

  function initVoiceSamples() {
    var voiceBtns = document.querySelectorAll('.voice-play-btn');
    voiceBtns.forEach(function (btn, idx) {
      btn.addEventListener('click', function () {
        var wasSame = activeVoiceBtn === btn;
        stopActiveVoice();
        if (wasSame) return;

        if (window.RadioManager) window.RadioManager.pause();

        var url = resolveVoiceUrl(idx);
        var card = btn.closest('.voice-card');
        var quoteEl = card ? card.querySelector('.voice-quote') : null;
        var text = quoteEl ? quoteEl.textContent.replace(/[“”]/g, '').trim() : '';

        activeVoiceBtn = btn;
        btn.classList.add('is-playing');
        var lbl = btn.querySelector('.voice-btn-label');
        if (lbl) lbl.textContent = 'Đang phát...';

        if (url) {
          var audio = new Audio(url);
          currentVoiceAudio = audio;
          audio.onended = stopActiveVoice;
          audio.onerror = function () {
            stopActiveVoice();
            showToast('Không tải được file âm thanh voice. Hãy kiểm tra lại link trong js/config.js.');
          };
          audio.play().catch(function () {
            stopActiveVoice();
            showToast('Trình duyệt chặn tự phát âm thanh.');
          });
          return;
        }

        if (window.speechSynthesis && text) {
          var list = window.speechSynthesis.getVoices() || [];
          var viVoice = list.find(function (v) {
            return v.lang && v.lang.toLowerCase().indexOf('vi') === 0;
          });
          if (viVoice) {
            var utter = new SpeechSynthesisUtterance(text);
            utter.voice = viVoice;
            utter.lang = 'vi-VN';
            utter.rate = 0.92;
            utter.pitch = 0.85;
            utter.onend = stopActiveVoice;
            utter.onerror = stopActiveVoice;
            window.speechSynthesis.speak(utter);
            showToast('Đang đọc thử bằng giọng trình duyệt (gắn file voice thật tại js/config.js).');
            return;
          }
        }

        showToast('Chưa gắn file voice MP3 cho mẫu này — Bạn có thể dán link vào js/config.js.');
        setTimeout(stopActiveVoice, 1800);
      });
    });

    document.addEventListener('lm:radio-play', stopActiveVoice);
  }

  function initWechatSim() {
    var chips = document.querySelectorAll('.wechat-chip');
    var logEl = document.getElementById('wechatLog');
    var statusEl = document.getElementById('wechatStatus');
    if (!chips.length || !logEl) return;

    function clearTimers() {
      wechatTimers.forEach(clearTimeout);
      wechatTimers = [];
    }

    chips.forEach(function (chip) {
      chip.addEventListener('click', function () {
        var key = chip.getAttribute('data-wechat');
        var scenario = WECHAT_SCENARIOS[key];
        if (!scenario) return;

        clearTimers();
        chips.forEach(function (c) { c.classList.remove('is-active'); });
        chip.classList.add('is-active');

        logEl.innerHTML = '';
        var uBubble = document.createElement('div');
        uBubble.className = 'chat-bubble chat-bubble--user';
        uBubble.textContent = scenario.user;
        logEl.appendChild(uBubble);

        if (statusEl) statusEl.textContent = 'Đang xem...';

        var t1 = setTimeout(function () {
          if (scenario.seenOnly) {
            var seen = document.createElement('span');
            seen.className = 'chat-seen';
            seen.textContent = 'Đã xem · Không phản hồi tin nhắn làm nũng';
            logEl.appendChild(seen);
            if (statusEl) statusEl.textContent = 'Trực tuyến';
            return;
          }

          if (statusEl) statusEl.textContent = 'Đang nhập...';
          var t2 = setTimeout(function () {
            var lmBubble = document.createElement('div');
            lmBubble.className = 'chat-bubble chat-bubble--lm';
            lmBubble.textContent = scenario.reply;
            logEl.appendChild(lmBubble);
            if (statusEl) statusEl.textContent = 'Trực tuyến';
          }, 520);
          wechatTimers.push(t2);
        }, 420);

        wechatTimers.push(t1);
      });
    });
  }

  function buildProfileTemplate(useBlank) {
    function val(id, fallback) {
      if (useBlank) return fallback;
      var el = document.getElementById(id);
      var v = el ? el.value.trim() : '';
      return v || fallback;
    }

    if (!isFreeRoute) {
      return [
        ',˚˙✧˖° I. THÔNG TIN CỦA {{USER}} (THIẾU GIA THẬT NHÀ HỌ LĂNG) 𓂃 ࣪ ִֶָ🪽་༘࿐',
        '',
        '⊹ ᵎ‎ꫂ᭪݁ᵎ ˚˚ Họ và tên: ' + val('fName', '[Nhập họ tên nhân vật của bạn]'),
        '',
        '⊹ ᵎ‎ꫂ᭪݁ᵎ ˚˚ Tuổi & Ngày sinh (Cố định 26 tuổi, sinh ngày 15/04 — Sinh sau Lăng Mạc 3–4 phút tại cùng bệnh viện): 26 tuổi (15/04)',
        '',
        '⊹ ᵎ‎ꫂ᭪݁ᵎ ˚˚ Giới tính & Vị trí cố định: Nam | Mặc định Top (Công)',
        '',
        '⊹ ᵎ‎ꫂ᭪݁ᵎ ˚˚ Đại từ ngôi thứ 3 dùng trong lời dẫn & HUD: ' + val('fPronoun', 'cậu'),
        '',
        '⊹ ᵎ‎ꫂ᭪݁ᵎ ˚˚ Thân phận, Nghề nghiệp & Quá khứ của bạn:',
        '   ' + val('fCareer', '[Bạn là Thiếu gia thật của nhà họ Lăng tại Thượng Hải bị thất lạc từ lúc sơ sinh ngày 15/04 và lớn lên trong một gia đình nuôi tử tế. Nhập nghề nghiệp, vị thế xã hội và hoàn cảnh hiện tại của bạn tại đây...]'),
        '',
        '⊹ ᵎ‎ꫂ᭪݁ᵎ ˚˚ Ngoại hình & Mùi hương đặc trưng:',
        '',
        '   • Chiều cao & Vóc dáng: ' + val('fBuild', '[Mô tả chiều cao, vóc dáng của bạn]'),
        '',
        '   • Đường nét gương mặt & Khí chất: ' + val('fFace', '[Mô tả đường nét gương mặt, thần thái của bạn]'),
        '',
        '   • Mùi hương: ' + val('fScent', '[Mô tả mùi hương đặc trưng của bạn]'),
        '',
        '˚────୨ৎ────ִֶָ',
        '',
        ',｡‎ꫂ᭪݁｡ II. TÍNH CÁCH HIỆN TẠI, BÍ MẬT & BỐI CẢNH MỞ MÀN ,,🪽་༘',
        '',
        '⊹ ᵎ‎ꫂ᭪݁ᵎ ˚˚ Tính cách hiện tại & Cách bạn đối xử / xưng hô với Lăng Mạc:',
        '   ' + val('fPersonality', '[Mô tả tính cách của bạn, thái độ của bạn đối với Lăng Mạc và cách bạn gọi hắn]'),
        '',
        '⊹ ᵎ‎ꫂ᭪݁ᵎ ˚˚ Sự thật về Gia đình nuôi / Quá khứ hoặc Mục đích thật sự bạn giấu trong lòng:',
        '   ' + val('fSecret', '[Điều bạn giấu kín về tình trạng hiện tại của gia đình nuôi hoặc lý do thật sự khiến bạn đồng ý quay về nhà họ Lăng vào lúc này]'),
        '',
        '⊹ ᵎ‎ꫂ᭪݁ᵎ ˚˚ Danh sách NPC Bổ sung do bạn Tự Tạo (Tùy chọn, đánh số 1, 2... hoặc ghi "Không có"):',
        '   ' + val('fNpc', 'Không có'),
        '',
        '⊹ ᵎ‎ꫂ᭪݁ᵎ ˚˚ Bối cảnh Mở màn:',
        '   ' + val('fOpening', 'Tự động khớp theo hồ sơ'),
        '',
        '      ‿̩͙⊱༒︎༻♱༺༒︎⊰‿̩͙'
      ].join('\n');
    }

    return [
      ',˚˙✧˖° I. THÔNG TIN CỦA {{USER}} (THÂN PHẬN TỰ DO) 𓂃 ࣪ ִֶָ🪽་༘࿐',
      '',
      '⊹ ᵎ‎ꫂ᭪݁ᵎ ˚˚ Họ và tên: ' + val('fName', '[Nhập họ tên nhân vật của bạn]'),
      '',
      '⊹ ᵎ‎ꫂ᭪݁ᵎ ˚˚ Tuổi (Mặc định nhỏ hơn Lăng Mạc — từ 22 đến 25 tuổi): ' + val('fAge', '[Nhập tuổi]'),
      '',
      '⊹ ᵎ‎ꫂ᭪݁ᵎ ˚˚ Giới tính & Vị trí cố định: Nam | Mặc định Top (Công)',
      '',
      '⊹ ᵎ‎ꫂ᭪݁ᵎ ˚˚ Đại từ ngôi thứ 3 dùng trong lời dẫn & HUD: ' + val('fPronoun', 'cậu'),
      '',
      '⊹ ᵎ‎ꫂ᭪݁ᵎ ˚˚ Thân phận, Nghề nghiệp & Gia thế hiện tại của bạn:',
      '   ' + val('fCareer', '[Nhập nghề nghiệp, thân phận tự do và mối liên hệ ban đầu của bạn tại Thượng Hải để cùng tương tác với cả Lăng Mạc và Quý Triêu Dương...]'),
      '',
      '⊹ ᵎ‎ꫂ᭪݁ᵎ ˚˚ Ngoại hình & Mùi hương đặc trưng:',
      '',
      '   • Chiều cao & Vóc dáng: ' + val('fBuild', '[Mô tả chiều cao, vóc dáng của bạn]'),
      '',
      '   • Đường nét gương mặt & Khí chất: ' + val('fFace', '[Mô tả đường nét gương mặt, thần thái của bạn]'),
      '',
      '   • Mùi hương: ' + val('fScent', '[Mô tả mùi hương đặc trưng của bạn]'),
      '',
      '˚────୨ৎ────ִֶָ',
      '',
      ',｡‎ꫂ᭪݁｡ II. TÍNH CÁCH HIỆN TẠI, BÍ MẬT & BỐI CẢNH MỞ MÀN ,,🪽་༘',
      '',
      '⊹ ᵎ‎ꫂ᭪݁ᵎ ˚˚ Tính cách hiện tại & Cách bạn đối xử / xưng hô với Lăng Mạc:',
      '   ' + val('fPersonality', '[Mô tả tính cách của bạn, cách bạn tương tác và gọi Lăng Mạc ở thời điểm ban đầu]'),
      '',
      '⊹ ᵎ‎ꫂ᭪݁ᵎ ˚˚ Sự thật về Gia đình / Quá khứ hoặc Lý do thật sự bạn giấu trong lòng:',
      '   ' + val('fSecret', '[Điều bạn giấu kín, mục đích riêng hoặc mối liên hệ ngầm của bạn mà Lăng Mạc chưa hề hay biết]'),
      '',
      '⊹ ᵎ‎ꫂ᭪݁ᵎ ˚˚ Danh sách NPC Bổ sung do bạn Tự Tạo (Tùy chọn, đánh số 1, 2... hoặc ghi "Không có"):',
      '   ' + val('fNpc', 'Không có'),
      '',
      '⊹ ᵎ‎ꫂ᭪݁ᵎ ˚˚ Bối cảnh Mở màn:',
      '   ' + val('fOpening', 'Tự động khớp theo hồ sơ'),
      '',
      '      ‿̩͙⊱༒︎༻♱༺༒︎⊰‿̩͙'
    ].join('\n');
  }

  function initProfileBuilder() {
    var previewEl = document.getElementById('profilePreviewText');
    var formEl = document.getElementById('profileBuilderForm');
    var copyFilledBtn = document.getElementById('copyFilledBtn');
    var copyBlankBtn = document.getElementById('copyBlankBtn');
    var resetBtn = document.getElementById('resetBuilderBtn');
    var progFill = document.getElementById('builderProgressFill');
    var progText = document.getElementById('builderProgressText');
    if (!previewEl) return;

    function updateProgress() {
      if (!formEl || !progFill || !progText) return;
      var inputs = formEl.querySelectorAll('input, textarea');
      var total = inputs.length;
      var filled = 0;
      inputs.forEach(function (inp) {
        if (inp.value && inp.value.trim()) filled++;
      });
      var pct = total ? Math.round((filled / total) * 100) : 0;
      progFill.style.width = pct + '%';
      progText.textContent = filled + '/' + total + ' mục (' + pct + '%)';
    }

    function updatePreview() {
      previewEl.textContent = buildProfileTemplate(false);
      updateProgress();
    }

    if (formEl) formEl.addEventListener('input', updatePreview);

    var presetBtns = document.querySelectorAll('[data-preset]');
    presetBtns.forEach(function (btn) {
      btn.addEventListener('click', function () {
        var key = btn.getAttribute('data-preset');
        var data = FREE_PRESETS[key];
        if (!data) return;

        presetBtns.forEach(function (b) { b.classList.remove('is-selected'); });
        btn.classList.add('is-selected');

        var careerEl = document.getElementById('fCareer');
        var openEl = document.getElementById('fOpening');
        if (careerEl) careerEl.value = data.career;
        if (openEl) openEl.value = data.opening;

        updatePreview();
        var setupSec = document.getElementById('khoi-tao');
        if (setupSec) setupSec.scrollIntoView({ behavior: 'smooth', block: 'start' });
        showToast(key === 'custom' ? 'Đã chuyển sang chế độ tự nhập thân phận.' : 'Đã điền gợi ý thân phận vào mục Khởi tạo.');
      });
    });

    if (copyFilledBtn) {
      copyFilledBtn.addEventListener('click', function () {
        copyText(buildProfileTemplate(false), 'Đã sao chép hồ sơ hoàn chỉnh! Hãy dán vào Google AI Studio.');
      });
    }

    if (copyBlankBtn) {
      copyBlankBtn.addEventListener('click', function () {
        copyText(buildProfileTemplate(true), 'Đã sao chép mẫu hồ sơ trống.');
      });
    }

    if (resetBtn && formEl) {
      resetBtn.addEventListener('click', function () {
        formEl.reset();
        presetBtns.forEach(function (b) { b.classList.remove('is-selected'); });
        updatePreview();
        showToast('Đã đặt lại các ô nhập.');
      });
    }

    updatePreview();
  }

  // Cache vị trí các mục để cuộn không bị tính toán lại DOM (chống lag)
  function initScrollSpyAndProgress() {
    var revealEls = document.querySelectorAll('.reveal-up');
    if ('IntersectionObserver' in window) {
      var obs = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            obs.unobserve(entry.target);
          }
        });
      }, { threshold: 0.08 });
      revealEls.forEach(function (el) { obs.observe(el); });
    } else {
      revealEls.forEach(function (el) { el.classList.add('is-visible'); });
    }

    var navLinks = Array.prototype.slice.call(document.querySelectorAll('.route-nav-link'));
    var sections = Array.prototype.slice.call(document.querySelectorAll('section[id]'));
    var backBtn = document.getElementById('backToTopBtn');
    var ringProg = document.getElementById('topRingProgress');
    var headerBar = document.getElementById('scrollProgressBar');
    var CIRCUMFERENCE = 125.6;

    var cachedOffsets = [];
    var maxScroll = 1;
    var scrollTicking = false;

    function measureLayout() {
      maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      cachedOffsets = sections.map(function (sec) {
        return { id: sec.id, top: sec.offsetTop - 165 };
      });
    }

    function updateOnScroll() {
      scrollTicking = false;
      var scrollY = window.scrollY || window.pageYOffset;
      var ratio = Math.min(1, Math.max(0, scrollY / maxScroll));

      if (headerBar) headerBar.style.width = (ratio * 100).toFixed(1) + '%';
      if (ringProg) ringProg.style.strokeDashoffset = (CIRCUMFERENCE * (1 - ratio)).toFixed(1);
      if (backBtn) backBtn.hidden = scrollY < 320;

      var currentId = '';
      for (var i = 0; i < cachedOffsets.length; i++) {
        if (scrollY >= cachedOffsets[i].top) currentId = cachedOffsets[i].id;
      }

      navLinks.forEach(function (link) {
        link.classList.toggle('is-active', link.getAttribute('href') === '#' + currentId);
      });
    }

    function onScroll() {
      if (!scrollTicking) {
        scrollTicking = true;
        window.requestAnimationFrame(updateOnScroll);
      }
    }

    measureLayout();
    updateOnScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', function () {
      measureLayout();
      updateOnScroll();
    });
    window.addEventListener('load', measureLayout);

    if (backBtn) {
      backBtn.addEventListener('click', function () {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      });
    }
  }

  document.addEventListener('DOMContentLoaded', function () {
    hydrateLinksAndMediaSlots();
    initPearlCursorAndTilt();
    initDrawerAndTransitions();
    initInteractiveTabs();
    initVoiceSamples();
    initWechatSim();
    initProfileBuilder();
    initScrollSpyAndProgress();

    var musicBtn = document.getElementById('routePlayMusicBtn');
    if (musicBtn) {
      musicBtn.addEventListener('click', function () {
        if (window.RadioManager) {
          window.RadioManager.open();
          window.RadioManager.play();
        }
      });
    }

    document.addEventListener('pointerdown', function (e) {
      if (e.target.closest('#radioPopover, #lightboxModal, input, textarea')) return;
      spawnShockwave(e.clientX, e.clientY, true);
    });
  });

  var api = {
    toast: showToast,
    syncScrollLock: syncScrollLock
  };

  window.RouteApp = api;
  window.GateApp = api;
})();