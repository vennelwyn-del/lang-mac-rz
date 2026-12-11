/* ==========================================================================
   CẤU HÌNH TRUNG TÂM — LĂNG MẠC (凌漠)
   Dán trực tiếp link Ảnh (Char, Ngoại hình, Nhà/Địa điểm, NPC), Video nền,
   Nhạc Radio FM, Voice Mẫu (.mp3), Website chính và Google AI Studio tại đây.
   ========================================================================== */

window.SITE_CONFIG = {
  // 1. ĐƯỜNG DẪN WEBSITE & GOOGLE AI STUDIO
  links: {
    mainWebsite: "",       // Link Website chính của bạn (nút ≺✦ Website chính)
    aiStudioMain: "",      // Link Google AI Studio chung ở Gate
    aiStudioRoute1: "",    // Link Google AI Studio riêng cho Tuyến 1 (User Cố Định)
    aiStudioRoute2: "",    // Link Google AI Studio riêng cho Tuyến 2 (User Tự Do)
    route1Page: "tuyen-co-dinh.html",
    route2Page: "tuyen-tu-do.html"
  },

  // 2. VIDEO NỀN GATE (Video chạy nền tự lặp)
  media: {
    gateBgVideo: "",       // Link file .mp4/.webm trực tiếp làm video nền ở Gate
    gateBgPoster: ""       // Link ảnh nền tĩnh dự phòng phía sau Gate
  },

  // 3. LINK ẢNH CHÂN DUNG, NGOẠI HÌNH, NHÀ CỬA & NPC
  images: {
    gatePortrait: "",      // Ảnh chân dung tròn trên màn Gate
    route1Banner: "",      // Ảnh chính Tuyến 01 (User Cố Định)
    route2Banner: "",      // Ảnh chính Tuyến 02 (User Tự Do)

    // Ảnh ngoại hình & trang phục theo từng bối cảnh (hiển thị ở mục Diện mạo)
    appearance: {
      office: "",          // Ảnh Lăng Mạc mặc vest/sơ mi công sở tầng 38
      evening: "",         // Ảnh Lăng Mạc dự tiệc tối
      home: ""             // Ảnh Lăng Mạc mặc sơ mi lụa tại nhà riêng
    },

    // Ảnh nhà cửa & 4 địa điểm Thượng Hải (hiển thị khi bấm chọn từng địa điểm)
    locations: {
      office: "",          // Văn phòng tầng 38 Tập đoàn Lăng Thị
      mansion: "",         // Dinh thự họ Lăng tại khu Pháp tô giới cũ
      penthouse: "",       // Căn hộ Penthouse riêng tại Lục Gia Chủy (Nhà Lăng Mạc)
      port: ""             // Khu phức hợp Cảng Đông & Bến Thượng Hải
    },

    // Ảnh đại diện cho các NPC (để trống sẽ tự hiện huy hiệu chữ gọn gàng)
    npcs: {
      quyTrieuDuong: "",   // Quý Triêu Dương (chỉ hiện ở Tuyến 02)
      huaTrach: "",        // Trợ lý Hứa Trạch
      langChanHoanh: "",   // Chủ tịch Lăng Chấn Hoành
      tongUyen: "",        // Phu nhân Tống Uyển
      langKienQuoc: ""     // Giám đốc Lăng Kiến Quốc
    },

    // Thư viện ảnh mở rộng (Lightbox tự động gom thêm các ảnh ở trên nếu đã điền)
    gallery: [
      { title: "Lăng Mạc · Chân dung Gate", subtitle: "Lục Gia Chủy, Thượng Hải", url: "" },
      { title: "Tuyến 01 · User Cố Định", subtitle: "Thiếu Gia Trở Về", url: "" },
      { title: "Tuyến 02 · User Tự Do", subtitle: "Đại Thiếu Gia Lăng Thị", url: "" }
    ]
  },

  // 4. LINK FILE GHI ÂM VOICE MẪU (.mp3) TƯƠNG ỨNG VỚI 3 CÂU THOẠI TỪ FILE 3
  voices: {
    sample1: {
      title: "Thăm dò lập trường",
      url: ""              // Dán link file .mp3/.wav giọng đọc mẫu 1
    },
    sample2: {
      title: "Gạt bỏ lấy lòng",
      url: ""              // Dán link file .mp3/.wav giọng đọc mẫu 2
    },
    sample3: {
      title: "Khoảng lặng sau lớp vỏ",
      url: ""              // Dán link file .mp3/.wav giọng đọc mẫu 3
    }
  },

  // 5. TRÌNH PHÁT RADIO THƯỢNG HẢI FM (Tích hợp sẵn âm thanh mưa đêm nếu chưa gắn MP3)
  radio: {
    stationName: "Lục Gia Chủy Đêm Mưa · 104.5 FM",
    tracks: [
      { title: "Đèn Đêm Sông Hoàng Phố", subtitle: "Chỉnh link MP3 tại js/config.js", url: "" },
      { title: "Mưa Phùn Pháp Tô Giới", subtitle: "Chỉnh link MP3 tại js/config.js", url: "" },
      { title: "Tầng Ba Mươi Tám", subtitle: "Chỉnh link MP3 tại js/config.js", url: "" }
    ]
  }
};