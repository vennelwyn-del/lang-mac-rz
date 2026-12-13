/* ==========================================================================
   CẤU HÌNH TRUNG TÂM — LĂNG MẠC (凌漠)
   Dán trực tiếp link Ảnh (Char, Ngoại hình, Nhà/Địa điểm, NPC), Video nền,
   Nhạc Radio FM, Voice Mẫu (.mp3), Website chính và Google AI Studio tại đây.
   ========================================================================== */

window.SITE_CONFIG = {
  // 1. ĐƯỜNG DẪN WEBSITE & GOOGLE AI STUDIO
  links: {
    mainWebsite: "https://vennelwyn-del.github.io/Baoungdoinhau/",       
    aiStudioRoute1: "https://aistudio.google.com/app/prompts?state=%7B%22ids%22:%5B%2212hTMxmswIhPkeF6BFTSSqebE4_G9O00k%22%5D,%22action%22:%22open%22,%22userId%22:%22115575746392317824834%22,%22resourceKeys%22:%7B%7D%7D&usp=sharing",    // Link Google AI Studio riêng cho Tuyến 1 (User Cố Định)
    aiStudioRoute2: "https://aistudio.google.com/app/prompts?state=%7B%22ids%22:%5B%221w_lk_xBwE6Ds6hngqMa8MVWlEhCJAR9u%22%5D,%22action%22:%22open%22,%22userId%22:%22115575746392317824834%22,%22resourceKeys%22:%7B%7D%7D&usp=sharing",    // Link Google AI Studio riêng cho Tuyến 2 (User Tự Do)
    route1Page: "tuyen-co-dinh.html",
    route2Page: "tuyen-tu-do.html"
  },

  // 2. VIDEO NỀN GATE (Video chạy nền tự lặp)
  media: {
    gateBgVideo: "assets/gatebg.mp4",       // Link file .mp4/.webm trực tiếp làm video nền ở Gate
  },

  // 3. LINK ẢNH CHÂN DUNG, NGOẠI HÌNH, NHÀ CỬA & NPC
  images: {
    gatePortrait: "assets/gateportrait.png",      // Ảnh chân dung tròn trên màn Gate
    route1Banner: "assets/route1.png",      // Ảnh chính Tuyến 01 (User Cố Định)
    route2Banner: "assets/route2.png",      // Ảnh chính Tuyến 02 (User Tự Do)

    // Ảnh ngoại hình & trang phục theo từng bối cảnh (hiển thị ở mục Diện mạo)
    appearance: {
      office: "assets/office1.png",          // Ảnh Lăng Mạc mặc vest/sơ mi công sở tầng 38
      evening: "assets/evening.png",         // Ảnh Lăng Mạc dự tiệc tối
      home: "assets/home.png"             // Ảnh Lăng Mạc mặc sơ mi lụa tại nhà riêng
    },

    // Ảnh nhà cửa & 4 địa điểm Thượng Hải (hiển thị khi bấm chọn từng địa điểm)
    locations: {
      office: "assets/office.png",          // Văn phòng tầng 38 Tập đoàn Lăng Thị
      mansion: "assets/mansion.png",         // Dinh thự họ Lăng tại khu Pháp tô giới cũ
      penthouse: "assets/penthouse.png",       // Căn hộ Penthouse riêng tại Lục Gia Chủy (Nhà Lăng Mạc)
      port: "assets/port.png"             // Khu phức hợp Cảng Đông & Bến Thượng Hải
    },

    // Ảnh đại diện cho các NPC (để trống sẽ tự hiện huy hiệu chữ gọn gàng)
    npcs: {
      quyTrieuDuong: "assets/quytrieuduong.png",   // Quý Triêu Dương (chỉ hiện ở Tuyến 02)
      huaTrach: "assets/huatrach.png",        // Trợ lý Hứa Trạch
      langChanHoanh: "assets/langchanhoanh.png",   // Chủ tịch Lăng Chấn Hoành
      tongUyen: "assets/tonguyen.png",        // Phu nhân Tống Uyển
      langKienQuoc: "assets/langkienquoc.png"     // Giám đốc Lăng Kiến Quốc
    },

    // Thư viện ảnh mở rộng (Lightbox tự động gom thêm các ảnh ở trên nếu đã điền)
    gallery: [
      { title: "Lăng Mạc · Chân dung Gate", subtitle: "Lục Gia Chủy, Thượng Hải", url: "assets/gateportrait.png" },
      { title: "Tuyến 01 · Thân phận Cố Định", subtitle: "Thiếu Gia Trở Về", url: "assets/route1.png" },
      { title: "Tuyến 02 · Thân phận Tự Do", subtitle: "Đại Thiếu Gia Lăng Thị", url: "assets/route2.png" }
    ]
  },

  // 4. LINK FILE GHI ÂM VOICE MẪU (.mp3) TƯƠNG ỨNG VỚI 3 CÂU THOẠI TỪ FILE 3
  voices: {
    sample1: {
      title: "Gặp riêng sau bữa tiệc nhà họ Lăng.",
      url: "assets/voice1.mp3"              // Dán link file .mp3/.wav giọng đọc mẫu 1
    },
    sample2: {
      title: "Rạch ròi, bắt bài thiếu gia thật.",
      url: "assets/voice2.mp3"              // Dán link file .mp3/.wav giọng đọc mẫu 2
    },
    sample3: {
      title: "18+",
      url: "assets/voice3.mp3"              // Dán link file .mp3/.wav giọng đọc mẫu 3
    }
  },

  // 5. TRÌNH PHÁT RADIO THƯỢNG HẢI FM (Tích hợp sẵn âm thanh mưa đêm nếu chưa gắn MP3)
  radio: {
    stationName: "Lục Gia Chủy Đêm Mưa · 104.5 FM",
    tracks: [
      { title: "Hours", subtitle: "Josh Makazo", url: "assets/radio1.mp3" },
    ]
  }
};