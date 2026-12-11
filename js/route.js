/* ==========================================================================
   ROUTE ENGINE: TƯƠNG TÁC HỒ SƠ, TAB ĐỊA ĐIỂM/THÓI QUEN, GỢI Ý THÂN PHẬN & COPY
   ========================================================================== */

(function () {
  var isFreeRoute = document.body.classList.contains('route-page--free');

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
      text: 'Sơ mi sáng màu cắt may vừa khít cơ thể phối cùng áo gile, vest thiết kế riêng và cặp kính gọng kim loại nửa viền dưới. Mọi nếp áo đều phẳng phiu, tuyệt đối đúng mực.'
    },
    evening: {
      caption: 'Tiệc tối & Giao thiệp hào môn',
      text: 'Cổ áo sơ mi mở nhẹ một cúc kết hợp cùng cà vạt lụa hẹp, kẹp cổ áo kim loại hoặc đai cổ da bản mảnh ẩn tinh tế, giữ vẻ cấm dục mà vẫn sắc lạnh.'
    },
    home: {
      caption: 'Không gian riêng tư tại căn hộ',
      text: 'Trút bỏ bộ vest cứng nhắc để thay bằng áo sơ mi lụa tối màu rộng rãi, thoải mái hơn nhưng vẫn giữ thói quen ngăn nắp trong sinh hoạt.'
    }
  };

  var LOCATION_DATA = {
    office: {
      badge: 'LỤC GIA CHỦY · NƠI LÀM VIỆC',
      title: 'Văn Phòng Phó Tổng Giám Đốc — Tầng 38',
      desc: 'Không gian cách âm hoàn toàn với lớp kính sát trần nhìn ra khu trung tâm tài chính Thượng Hải. Chỉ trợ lý riêng, thành viên Hội đồng quản trị hoặc người có hẹn trước mới bước qua cánh cửa này.'
    },
    mansion: {
      badge: 'PHÁP TÔ GIỚI CŨ · GIA TỘC',
      title: 'Dinh Thự Chính Nhà Họ Lăng',
      desc: 'Khu biệt thự cổ kín cổng cao tường nằm giữa rặng cây yên tĩnh. Kiến trúc sang trọng nhưng nặng nề gia quy, đặc biệt là không khí tĩnh lặng trên bàn ăn lớn mỗi buổi tối.'
    },
    penthouse: {
      badge: 'TẦNG 42 · KHÔNG GIAN RIÊNG',
      title: 'Căn Hộ Penthouse Tại Lục Gia Chủy',
      desc: 'Nơi ở riêng biệt hoàn toàn với gia tộc họ Lăng, mang tông màu sáng lạnh tối giản với khung cửa kính nhìn thẳng xuống mặt sông Hoàng Phố về đêm.'
    },
    port: {
      badge: 'DỰ ÁN TRỌNG ĐIỂM · 12 TỶ NDT',
      title: 'Khu Phức Hợp Cảng Đông & Bến Thượng Hải',
      desc: 'Công trình chủ lực do Lăng Mạc trực tiếp phụ trách, thường gắn liền với những buổi thị sát dưới cơn mưa phùn cuối thu đầu đông của Thượng Hải.'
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

  function spawnShockwave(x, y) {
    var layer = document.getElementById('rippleLayer');
    if (!layer) return;
    var ring = document.createElement('span');
    ring.className = 'touch-shockwave';
    ring.style.left = x + 'px';
    ring.style.top = y + 'px';
    layer.appendChild(ring);
    setTimeout(function () {
      if (ring.parentNode) ring.parentNode.removeChild(ring);
    }, 880);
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

  function hydrateLinksAndPortrait() {
    var cfg = window.SITE_CONFIG || {};
    var links = cfg.links || {};
    var imgs = cfg.images || {};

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

    var preferredKey = isFreeRoute ? 'route2Banner' : 'route1Banner';
    var url = imgs[preferredKey] || imgs.gatePortrait || '';
    var imgEl = document.getElementById('routePortraitImg');
    var fallbackEl = document.getElementById('routePortraitFallback');

    if (imgEl && url) {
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

    var zoomBtn = document.getElementById('routeZoomImgBtn');
    if (zoomBtn) {
      zoomBtn.addEventListener('click', function () {
        if (window.MediaManager) {
          window.MediaManager.openLightbox(imgs[preferredKey] ? preferredKey : 'gatePortrait');
        }
      });
    }
  }

  function initDrawerAndTransitions() {
    var openBtn = document.getElementById('mobileMenuBtn');
    var closeBtn = document.getElementById('mobileDrawerClose');
    var drawer = document.getElementById('mobileDrawer');
    var backdrop = document.getElementById('mobileDrawerBackdrop');

    function openDrawer() {
      if (!drawer || !backdrop) return;
      drawer.hidden = false;
      backdrop.hidden = false;
      if (openBtn) openBtn.setAttribute('aria-expanded', 'true');
      syncScrollLock();
    }

    function closeDrawer() {
      if (!drawer || !backdrop) return;
      drawer.hidden = true;
      backdrop.hidden = true;
      if (openBtn) openBtn.setAttribute('aria-expanded', 'false');
      syncScrollLock();
    }

    if (openBtn) openBtn.addEventListener('click', openDrawer);
    if (closeBtn) closeBtn.addEventListener('click', closeDrawer);
    if (backdrop) backdrop.addEventListener('click', closeDrawer);
    document.querySelectorAll('[data-close-drawer]').forEach(function (item) {
      item.addEventListener('click', closeDrawer);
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
        }, 300);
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
        var key = btn.getAttribute('data-habit');
        var item = HABIT_DATA[key];
        if (!item || !habitBox) return;

        habitBtns.forEach(function (b) {
          b.classList.remove('is-active');
          b.setAttribute('aria-selected', 'false');
        });
        btn.classList.add('is-active');
        btn.setAttribute('aria-selected', 'true');

        habitBox.innerHTML =
          '<p class="habit-title">' + item.title + '</p>' +
          '<p class="habit-desc">' + item.desc + '</p>';
      });
    });

    var styleBtns = document.querySelectorAll('.style-btn');
    var styleBox = document.getElementById('styleDisplay');
    styleBtns.forEach(function (btn) {
      btn.addEventListener('click', function () {
        var key = btn.getAttribute('data-style');
        var item = STYLE_DATA[key];
        if (!item || !styleBox) return;

        styleBtns.forEach(function (b) { b.classList.remove('is-active'); });
        btn.classList.add('is-active');

        styleBox.innerHTML =
          '<p class="style-caption">' + item.caption + '</p>' +
          '<p class="style-text">' + item.text + '</p>';
      });
    });

    var locBtns = document.querySelectorAll('.loc-tab');
    var locBox = document.getElementById('locPanel');
    locBtns.forEach(function (btn) {
      btn.addEventListener('click', function () {
        var key = btn.getAttribute('data-loc');
        var item = LOCATION_DATA[key];
        if (!item || !locBox) return;

        locBtns.forEach(function (b) { b.classList.remove('is-active'); });
        btn.classList.add('is-active');

        locBox.innerHTML =
          '<div class="loc-meta">' +
          '<span class="loc-badge">' + item.badge + '</span>' +
          '<h4>' + item.title + '</h4>' +
          '</div>' +
          '<p class="loc-desc">' + item.desc + '</p>';
      });
    });

    document.querySelectorAll('[data-copy-cmd]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var cmd = btn.getAttribute('data-copy-cmd');
        copyText(cmd, 'Đã sao chép lệnh ' + cmd + ' vào bộ nhớ tạm.');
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
        '   • Mùi hương cơ thể: ' + val('fScent', '[Mô tả mùi hương đặc trưng của bạn]'),
        '',
        '˚────୨ৎ────ִֶָ',
        '',
        ',｡‎ꫂ᭪݁｡ II. TÍNH CÁCH HIỆN TẠI, BÍ MẬT & BỐI CẢNH MỞ MÀN ,,🪽་༘',
        '',
        '⊹ ᵎ‎ꫂ᭪݁ᵎ ˚˚ Tính cách hiện tại & Cách bạn đối xử / xưng hô với Lăng Mạc:',
        '   ' + val('fPersonality', '[Mô tả tính cách của bạn, thái độ của bạn đối với Lăng Mạc và cách bạn gọi hắn]'),
        '',
        '⊹ ᵎ‎ꫂ᭪݁ᵎ ˚˚ Sự thật về Gia đình nuôi / Quá khứ hoặc Mục đích thật sự bạn giấu trong lòng (Lăng Mạc chưa biết ở Turn 1):',
        '   ' + val('fSecret', '[Điều bạn giấu kín về tình trạng hiện tại của gia đình nuôi hoặc lý do thật sự khiến bạn đồng ý quay về nhà họ Lăng vào lúc này]'),
        '',
        '⊹ ᵎ‎ꫂ᭪݁ᵎ ˚˚ Danh sách NPC Bổ sung do bạn Tự Tạo (Tùy chọn, đánh số 1, 2... hoặc ghi "Không có"):',
        '   ' + val('fNpc', 'Không có'),
        '',
        '⊹ ᵎ‎ꫂ᭪݁ᵎ ˚˚ Bối cảnh Mở màn (Turn 1):',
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
      '   • Mùi hương cơ thể: ' + val('fScent', '[Mô tả mùi hương đặc trưng của bạn]'),
      '',
      '˚────୨ৎ────ִֶָ',
      '',
      ',｡‎ꫂ᭪݁｡ II. TÍNH CÁCH HIỆN TẠI, BÍ MẬT & BỐI CẢNH MỞ MÀN ,,🪽་༘',
      '',
      '⊹ ᵎ‎ꫂ᭪݁ᵎ ˚˚ Tính cách hiện tại & Cách bạn đối xử / xưng hô với Lăng Mạc:',
      '   ' + val('fPersonality', '[Mô tả tính cách của bạn, cách bạn tương tác và gọi Lăng Mạc ở thời điểm ban đầu]'),
      '',
      '⊹ ᵎ‎ꫂ᭪݁ᵎ ˚˚ Sự thật về Gia đình / Quá khứ hoặc Lý do thật sự bạn giấu trong lòng (Lăng Mạc chưa biết ở Turn 1):',
      '   ' + val('fSecret', '[Điều bạn giấu kín, mục đích riêng hoặc mối liên hệ ngầm của bạn mà Lăng Mạc chưa hề hay biết]'),
      '',
      '⊹ ᵎ‎ꫂ᭪݁ᵎ ˚˚ Danh sách NPC Bổ sung do bạn Tự Tạo (Tùy chọn, đánh số 1, 2... hoặc ghi "Không có"):',
      '   ' + val('fNpc', 'Không có'),
      '',
      '⊹ ᵎ‎ꫂ᭪݁ᵎ ˚˚ Bối cảnh Mở màn (Turn 1):',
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
    if (!previewEl) return;

    function updatePreview() {
      previewEl.textContent = buildProfileTemplate(false);
    }

    if (formEl) {
      formEl.addEventListener('input', updatePreview);
    }

    // Bấm chọn nhanh 4 gợi ý thân phận ở Tuyến 02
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

  function initScrollSpyAndReveal() {
    var revealEls = document.querySelectorAll('.reveal-up');
    if ('IntersectionObserver' in window) {
      var obs = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            obs.unobserve(entry.target);
          }
        });
      }, { threshold: 0.12 });

      revealEls.forEach(function (el) { obs.observe(el); });
    } else {
      revealEls.forEach(function (el) { el.classList.add('is-visible'); });
    }

    var navLinks = document.querySelectorAll('.route-nav-link');
    var sections = Array.prototype.slice.call(document.querySelectorAll('section[id]'));
    var backBtn = document.getElementById('backToTopBtn');

    function onScroll() {
      var scrollY = window.scrollY || window.pageYOffset;

      if (backBtn) {
        backBtn.hidden = scrollY < 380;
      }

      var currentId = '';
      sections.forEach(function (sec) {
        if (scrollY >= sec.offsetTop - 160) {
          currentId = sec.id;
        }
      });

      navLinks.forEach(function (link) {
        var href = link.getAttribute('href');
        link.classList.toggle('is-active', href === '#' + currentId);
      });
    }

    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();

    if (backBtn) {
      backBtn.addEventListener('click', function () {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      });
    }
  }

  document.addEventListener('DOMContentLoaded', function () {
    hydrateLinksAndPortrait();
    initDrawerAndTransitions();
    initInteractiveTabs();
    initProfileBuilder();
    initScrollSpyAndReveal();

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
      spawnShockwave(e.clientX, e.clientY);
    });
  });

  var api = {
    toast: showToast,
    syncScrollLock: syncScrollLock
  };

  window.RouteApp = api;
  window.GateApp = api;
})();