export const RANK_TIERS = [
  {
    minScore: 340,
    titleVi: 'Chiến Thần Sống Xanh',
    subtitleVi: 'Tốc độ tia chớp, mắt thần phân loại! Trái Đất gọi tên bạn.',
    titleEn: 'Eco Champion',
    subtitleEn: 'Lightning speed and eagle eyes! Earth salutes you.',
    badgeEmoji: '👑',
  },
  {
    minScore: 240,
    titleVi: 'Hiệp Sĩ Hành Tinh',
    subtitleVi: 'Phản xạ cực đỉnh, combo mượt mà — chuẩn mực sống xanh!',
    titleEn: 'Planet Knight',
    subtitleEn: 'Peak reflexes, smooth combos — a true green standard!',
    badgeEmoji: '🌍',
  },
  {
    minScore: 140,
    titleVi: 'Đại Sứ Tái Chế',
    subtitleVi: 'Nắm vững nguyên tắc 3 nhóm rác, lan tỏa năng lượng tích cực!',
    titleEn: 'Recycle Ambassador',
    subtitleEn: 'Master of 3 waste bins, spreading positive eco vibes!',
    badgeEmoji: '♻️',
  },
  {
    minScore: 60,
    titleVi: 'Hạt Giống Sống Xanh',
    subtitleVi: 'Khởi đầu rất tốt! Chơi thêm một lượt để phá đảo Combo x2 nhé.',
    titleEn: 'Green Sprout',
    subtitleEn: 'Great start! Play one more round to break Combo x2.',
    badgeEmoji: '🌿',
  },
  {
    minScore: -Infinity,
    titleVi: 'Tân Binh Xanh',
    subtitleVi: 'Mọi hành trình bảo vệ Trái Đất đều bắt đầu từ bước phân loại đầu tiên!',
    titleEn: 'Green Rookie',
    subtitleEn: 'Every journey to protect Earth begins with the first sort!',
    badgeEmoji: '🌱',
  },
];

/**
 * Trả về danh hiệu tương ứng với tổng điểm đạt được sau 30 giây (hỗ trợ VI / EN).
 * @param {number} score
 * @param {'vi' | 'en'} lang
 * @returns {{ title: string, subtitle: string, badgeEmoji: string }}
 */
export function getRankByScore(score, lang = 'vi') {
  const safeScore = Number.isFinite(score) ? score : 0;
  const matched =
    RANK_TIERS.find((tier) => safeScore >= tier.minScore) ||
    RANK_TIERS[RANK_TIERS.length - 1];

  const isEn = lang === 'en';
  return {
    title: isEn ? matched.titleEn : matched.titleVi,
    subtitle: isEn ? matched.subtitleEn : matched.subtitleVi,
    badgeEmoji: matched.badgeEmoji,
  };
}
