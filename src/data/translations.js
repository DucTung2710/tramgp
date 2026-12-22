export const TRANSLATIONS = {
  vi: {
    appTitle: 'TRẠM GIẢI PHÁP:',
    appSubtitle: 'PHÂN LOẠI TỐC ĐỘ',
    guides: [
      { icon: '👆', text: 'Kéo thả rác hoặc chạm chọn thùng đúng loại' },
      { icon: '🔥', text: 'Đúng liên tiếp 3 lần: nhân đôi điểm (+20)' },
      { icon: '⏱️', text: 'Thử thách tốc độ trong 30 giây' },
    ],
    startButton: 'BẮT ĐẦU THỬ THÁCH 30S',
    startWelcome: 'BẮT ĐẦU',
    loginTitle: 'ĐĂNG NHẬP',
    loginPlaceholder: 'Mã học sinh (VD: FHL12345)',
    loginSubmit: 'VÀO',
    loginInvalid: 'Mã gồm 4-20 chữ hoặc số, không dấu cách.',
    logout: 'Đăng xuất',
    startHover: 'THỬ THÁCH 30S',
    levels: { easy: 'Dễ', normal: 'Vừa', hard: 'Khó' },
    levelHints: { easy: '45s · 3 thùng', normal: '30s · 4 thùng', hard: '20s · sai -10' },

    // HUD
    timeLabel: 'Thời gian',
    scoreLabel: 'Điểm',
    streakLabel: 'Chuỗi',
    comboBadge: 'COMBO x2',
    streakCount: (count) => `Chuỗi ${count}`,
    streakProgressAria: (s) => `Chuỗi đúng ${s} trên 3`,
    secondsSuffix: 's',

    // Waste Bins
    bins: {
      recycle: 'Tái Chế',
      organic: 'Hữu Cơ',
      inorganic: 'Vô Cơ',
      ewaste: 'Điện Tử',
    },
    binsAria: 'Chọn thùng rác',
    itemAria: (name) => `Vật phẩm: ${name}. Kéo thả hoặc chạm vào thùng rác bên dưới để phân loại.`,

    // Result Screen
    yourRankTitle: 'Danh hiệu của bạn',
    totalScore: 'Tổng điểm',
    correctCount: 'Phân loại đúng',
    itemsUnit: 'món',
    bestScore: 'Kỷ lục',
    mistakesTitle: 'Cần nhớ',
    pickupButton: 'NHẶT RÁC',
    pickupLocked: 'NHẶT RÁC: hoàn thành 1 thử thách để mở khoá',
    newRecord: '🎉 Kỷ lục mới!',
    playAgain: 'Chơi lại',

    // Controls Tooltips / Aria
    soundAriaMuted: 'Bật âm thanh',
    soundAriaUnmuted: 'Tắt âm thanh',
    themeAriaDark: 'Chuyển sang nền tối',
    themeAriaLight: 'Chuyển sang nền sáng',
    langAria: 'Chuyển đổi ngôn ngữ Tiếng Việt / Tiếng Anh',
  },
  en: {
    appTitle: 'SPEED SORT:',
    appSubtitle: 'ECO STATION',
    guides: [
      { icon: '👆', text: 'Drag & drop waste or tap matching bin' },
      { icon: '🔥', text: '3 correct in a row: Double points (+20)' },
      { icon: '⏱️', text: '30-second speed challenge' },
    ],
    startButton: 'START 30S CHALLENGE',
    startWelcome: 'START',
    loginTitle: 'LOG IN',
    loginPlaceholder: 'Student ID (e.g. FHL12345)',
    loginSubmit: 'GO',
    loginInvalid: 'Use 4-20 letters or digits, no spaces.',
    logout: 'Log out',
    startHover: '30S CHALLENGE',
    levels: { easy: 'Easy', normal: 'Normal', hard: 'Hard' },
    levelHints: { easy: '45s · 3 bins', normal: '30s · 4 bins', hard: '20s · miss -10' },

    // HUD
    timeLabel: 'Time',
    scoreLabel: 'Score',
    streakLabel: 'Streak',
    comboBadge: 'COMBO x2',
    streakCount: (count) => `Streak ${count}`,
    streakProgressAria: (s) => `Streak ${s} of 3`,
    secondsSuffix: 's',

    // Waste Bins
    bins: {
      recycle: 'Recycle',
      organic: 'Organic',
      inorganic: 'Inorganic',
      ewaste: 'E-Waste',
    },
    binsAria: 'Select waste bin',
    itemAria: (name) => `Item: ${name}. Drag & drop or tap the matching bin below to sort.`,

    // Result Screen
    yourRankTitle: 'Your Eco Title',
    totalScore: 'Total Score',
    correctCount: 'Correct Items',
    itemsUnit: 'items',
    bestScore: 'Best',
    mistakesTitle: 'Remember',
    pickupButton: 'LITTER PICK-UP',
    pickupLocked: 'LITTER PICK-UP: finish 1 challenge to unlock',
    newRecord: '🎉 New record!',
    playAgain: 'Play Again',

    // Controls Tooltips / Aria
    soundAriaMuted: 'Unmute sound',
    soundAriaUnmuted: 'Mute sound',
    themeAriaDark: 'Switch to Dark Mode',
    themeAriaLight: 'Switch to Light Mode',
    langAria: 'Switch language English / Vietnamese',
  },
};
