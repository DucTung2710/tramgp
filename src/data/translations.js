export const TRANSLATIONS = {
  vi: {
    appTitle: 'TRẠM GIẢI PHÁP:',
    appSubtitle: 'PHÂN LOẠI TỐC ĐỘ',
    startWelcome: 'BẮT ĐẦU',
    loginTitle: 'ĐĂNG NHẬP',
    loginPlaceholder: 'VD: FHL12345',
    loginLabel: 'Mã học sinh',
    loginSubmit: 'VÀO',
    loginInvalid: 'Mã gồm 4-20 chữ hoặc số, không dấu cách.',
    logout: 'Đăng xuất',
    levels: { easy: 'Dễ', normal: 'Vừa', hard: 'Khó' },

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
    startWelcome: 'START',
    loginTitle: 'LOG IN',
    loginPlaceholder: 'e.g. FHL12345',
    loginLabel: 'Student ID',
    loginSubmit: 'GO',
    loginInvalid: 'Use 4-20 letters or digits, no spaces.',
    logout: 'Log out',
    levels: { easy: 'Easy', normal: 'Normal', hard: 'Hard' },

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
