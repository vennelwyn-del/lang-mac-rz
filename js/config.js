/* ==========================================================================
   CẤU HÌNH TRUNG TÂM — LĂNG MẠC (凌漠)
   Chỉnh sửa tất cả đường dẫn Website, Google AI Studio, Ảnh, Video & Radio tại đây.
   Nếu chưa gắn link, cứ để "" (rỗng) — giao diện vẫn hiển thị khung mặc định mượt mà.
   ========================================================================== */

window.SITE_CONFIG = {
  // 1. CÁC ĐƯỜNG DẪN LIÊN KẾT NGOÀI & TRANG TUYẾN
  links: {
    mainWebsite: "",       // Link Website chính của bạn (nút ≺✦ Website chính)
    aiStudioMain: "",      // Link Google AI Studio chung
    aiStudioRoute1: "",    // Link Google AI Studio riêng cho Tuyến 1 (User Cố Định)
    aiStudioRoute2: "",    // Link Google AI Studio riêng cho Tuyến 2 (User Tự Do)
    route1Page: "tuyen-co-dinh.html",
    route2Page: "tuyen-tu-do.html"
  },

  // 2. VIDEO NỀN GATE & VIDEO GIỚI THIỆU
  media: {
    // Link file .mp4/.webm trực tiếp làm video nền tự lặp ở Gate (ưu tiên file nhẹ cho mobile)
    gateBgVideo: "",
    // Link ảnh nền dự phòng phía sau Gate (khi chưa có video hoặc trên mạng yếu)
    gateBgPoster: "",
    // Link Video giới thiệu (Hỗ trợ cả link YouTube chuẩn/youtu.be/Shorts HOẶC link file .mp4 trực tiếp)
    showcaseVideo: "",
    showcaseVideoCaption: "Tư liệu thị giác · Lăng Mạc (凌漠) — Thượng Hải"
  },

  // 3. LINK ẢNH NHÂN VẬT & THƯ VIỆN ẢNH
  images: {
    gatePortrait: "",      // Ảnh chân dung Lăng Mạc hiển thị ở khung chính Gate
    route1Banner: "",      // Ảnh bìa thẻ Tuyến 1 (User Cố Định)
    route2Banner: "",      // Ảnh bìa thẻ Tuyến 2 (User Tự Do)

    // Thư viện ảnh bổ sung khi bấm nút "Thư viện ảnh" (có thể thêm nhiều mục)
    gallery: [
      {
        title: "Lăng Mạc · Chân dung chính",
        subtitle: "Lục Gia Chủy, Thượng Hải",
        url: "" // Để trống sẽ tự đồng bộ lấy từ gatePortrait nếu có
      },
      {
        title: "Tuyến 01 · Thiếu Gia Trở Về",
        subtitle: "Minh họa Tuyến User Cố Định",
        url: "" // Để trống sẽ tự đồng bộ lấy từ route1Banner nếu có
      },
      {
        title: "Tuyến 02 · Thân Phận Tự Do",
        subtitle: "Minh họa Tuyến User Tự Do",
        url: "" // Để trống sẽ tự đồng bộ lấy từ route2Banner nếu có
      }
    ]
  },

  // 4. TRÌNH PHÁT RADIO THƯỢNG HẢI FM
  radio: {
    stationName: "Lục Gia Chủy Đêm Mưa · 104.5 FM",
    tracks: [
      {
        title: "Đèn Đêm Sông Hoàng Phố",
        subtitle: "Nhạc nền không lời · Chỉnh link MP3 tại js/config.js",
        url: ""
      },
      {
        title: "Mưa Phùn Pháp Tô Giới",
        subtitle: "Ambient Piano · Chỉnh link MP3 tại js/config.js",
        url: ""
      },
      {
        title: "Tầng Ba Mươi Tám",
        subtitle: "Lo-fi / Jazz đêm muộn · Chỉnh link MP3 tại js/config.js",
        url: ""
      }
    ]
  }
};