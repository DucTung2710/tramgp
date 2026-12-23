import React, { useId } from 'react';

const BIN_THEMES = {
  recycle: {
    label: 'Rác Tái Chế',
    bodyMain: '#0EA5E9',      // sky-500
    bodyDark: '#0284C7',      // sky-600
    bodyHighlight: '#38BDF8', // sky-400
    lidMain: '#FACC15',       // yellow-400
    lidDark: '#EAB308',       // yellow-500
    handle: '#CA8A04',        // yellow-600
    cavity: '#0369A1',        // sky-700
    iconColor: '#0284C7',
  },
  organic: {
    label: 'Rác Hữu Cơ',
    bodyMain: '#10B981',      // emerald-500
    bodyDark: '#059669',      // emerald-600
    bodyHighlight: '#34D399', // emerald-400
    lidMain: '#6EE7B7',       // emerald-300
    lidDark: '#10B981',       // emerald-500
    handle: '#047857',        // emerald-700
    cavity: '#065F46',        // emerald-800
    iconColor: '#059669',
  },
  inorganic: {
    label: 'Rác Vô Cơ',
    bodyMain: '#F97316',      // orange-500
    bodyDark: '#EA580C',      // orange-600
    bodyHighlight: '#FB923C', // orange-400
    lidMain: '#64748B',       // slate-500
    lidDark: '#475569',       // slate-600
    handle: '#334155',        // slate-700
    cavity: '#9A3412',        // orange-800
    iconColor: '#EA580C',
  },
  ewaste: {
    label: 'Rác Điện Tử',
    bodyMain: '#8B5CF6',      // violet-500
    bodyDark: '#7C3AED',      // violet-600
    bodyHighlight: '#A78BFA', // violet-400
    lidMain: '#22D3EE',       // cyan-400
    lidDark: '#06B6D4',       // cyan-500
    handle: '#0E7490',        // cyan-700
    cavity: '#5B21B6',        // violet-800
    iconColor: '#7C3AED',
  },
};

function CategoryIcon({ category, color }) {
  if (category === 'recycle') {
    return (
      <g fill="none" stroke={color} strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round">
        {[0, 120, 240].map((angle) => (
          <g key={angle} transform={`rotate(${angle} 70 118)`}>
            <path d="M 61.5 110.5 A 11.5 11.5 0 0 1 77.2 109.2" />
            <path
              d="M 73.5 106.5 L 78.6 109.6 L 75 113.8"
              fill="none"
            />
          </g>
        ))}
      </g>
    );
  }

  if (category === 'organic') {
    return (
      <g transform="rotate(-14 70 118)">
        <path
          d="M 70 131 C 57 128 56 112 70 103 C 84 112 83 128 70 131 Z"
          fill={color}
        />
        <path
          d="M 70 133 L 70 110 M 70 123 L 64.5 118.5 M 70 118 L 75 114"
          stroke="#FFFFFF"
          strokeWidth="2.2"
          strokeLinecap="round"
        />
      </g>
    );
  }

  if (category === 'ewaste') {
    // Biểu tượng vi mạch + tia sét
    return (
      <g>
        <g stroke={color} strokeWidth="2.4" strokeLinecap="round">
          <path d="M 64 106 V 110 M 70 106 V 110 M 76 106 V 110 M 64 126 V 130 M 70 126 V 130 M 76 126 V 130" />
          <path d="M 57 113 H 61 M 57 118 H 61 M 57 123 H 61 M 79 113 H 83 M 79 118 H 83 M 79 123 H 83" />
        </g>
        <rect x="61" y="110" width="18" height="16" rx="3" fill={color} />
        <path d="M 71 112 L 65.5 119.5 H 70 L 68.5 124.5 L 74.5 116.5 H 70 Z" fill="#FFFFFF" />
      </g>
    );
  }

  // inorganic: biểu tượng túi rác thắt nút
  return (
    <g>
      <path
        d="M 63.5 104.5 L 68 109.5 L 72 109.5 L 76.5 104.5 L 73.5 111 L 66.5 111 Z"
        fill={color}
      />
      <path
        d="M 66 111.5 C 57.5 114 56.5 125.5 61.5 129 C 65 131.2 75 131.2 78.5 129 C 83.5 125.5 82.5 114 74 111.5 Z"
        fill={color}
      />
      <rect x="65" y="109.5" width="10" height="3" rx="1.5" fill="#FFFFFF" />
      <path
        d="M 63.5 120 C 63 123.5 64.5 126 67 127"
        stroke="#FFFFFF"
        strokeWidth="2"
        strokeLinecap="round"
        opacity="0.7"
        fill="none"
      />
    </g>
  );
}

/**
 * Thùng rác phân loại có nắp tách riêng (<g>) tự động mở góc rộng khi isHighlighted={true}.
 */
export function TrashBinSvg({
  category = 'recycle',
  isHighlighted = false,
  className = 'w-24 h-28',
}) {
  const theme = BIN_THEMES[category] || BIN_THEMES.recycle;

  return (
    <svg
      viewBox="0 0 140 176"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      role="img"
      aria-label={theme.label}
      className={`overflow-visible select-none ${className}`}
    >
      {/* Đổ bóng dưới chân thùng */}
      <ellipse
        cx="70"
        cy="167"
        rx={isHighlighted ? 47 : 42}
        ry="6.5"
        fill="#0F172A"
        opacity={isHighlighted ? 0.16 : 0.1}
        style={{ transition: 'all 220ms cubic-bezier(0.34, 1.56, 0.64, 1)' }}
      />

      {/* Khoang miệng thùng bên trong (hiện rõ khi nắp mở) */}
      <ellipse
        cx="70"
        cy="69"
        rx="41"
        ry="7"
        fill={theme.cavity}
        opacity={isHighlighted ? 1 : 0.35}
        style={{ transition: 'opacity 200ms ease' }}
      />

      {/* Thân thùng rác */}
      <g>
        <path
          d="M 28 70 L 112 70 L 103 158 C 102.4 163 98.5 166 93.5 166 L 46.5 166 C 41.5 166 37.6 163 37 158 Z"
          fill={theme.bodyMain}
        />

        {/* Mảng khối sáng bên trái tạo chiều sâu */}
        <path
          d="M 28 70 L 52 70 L 54 166 L 46.5 166 C 41.5 166 37.6 163 37 158 Z"
          fill={theme.bodyHighlight}
          opacity="0.45"
        />

        {/* Mảng bóng tối bên phải */}
        <path
          d="M 94 70 L 112 70 L 103 158 C 102.4 163 98.5 166 93.5 166 L 88 166 Z"
          fill={theme.bodyDark}
          opacity="0.35"
        />

        {/* Gân nổi trang trí hai bên thân */}
        <rect x="39" y="86" width="5" height="62" rx="2.5" fill={theme.bodyDark} opacity="0.28" />
        <rect x="96" y="86" width="5" height="62" rx="2.5" fill={theme.bodyDark} opacity="0.28" />

        {/* Vành miệng thùng */}
        <rect x="23" y="65" width="94" height="11" rx="5.5" fill={theme.bodyDark} />
        <rect x="25" y="65" width="90" height="5" rx="2.5" fill={theme.bodyHighlight} opacity="0.55" />

        {/* Huy hiệu tròn chứa biểu tượng phân loại */}
        <circle cx="70" cy="118" r="23" fill="#FFFFFF" opacity="0.96" />
        <circle
          cx="70"
          cy="118"
          r="20"
          stroke={theme.bodyHighlight}
          strokeWidth="1.5"
          strokeDasharray="3 3"
          opacity="0.6"
        />
        <CategoryIcon category={category} color={theme.iconColor} />
      </g>

      {/* Nắp thùng tách riêng thành <g> để xoay mở mượt khi isHighlighted={true} */}
      <g
        className="bin-lid"
        style={{
          transformOrigin: '24px 63px',
          transform: isHighlighted
            ? 'translateY(-4px) rotate(-28deg)'
            : 'translateY(0px) rotate(0deg)',
          transition: 'transform 260ms cubic-bezier(0.34, 1.56, 0.64, 1)',
        }}
      >
        {/* Tay cầm trên nắp */}
        <path
          d="M 54 53 C 54 45 58 42 64 42 L 76 42 C 82 42 86 45 86 53"
          stroke={theme.handle}
          strokeWidth="6"
          strokeLinecap="round"
          fill="none"
        />
        {/* Thân nắp */}
        <rect x="19" y="51" width="102" height="14" rx="7" fill={theme.lidMain} />
        {/* Viền đáy nắp */}
        <path
          d="M 22 61 L 118 61 C 118 63.5 115.5 65 112 65 L 28 65 C 24.5 65 22 63.5 22 61 Z"
          fill={theme.lidDark}
          opacity="0.65"
        />
        {/* Vệt bóng sáng trên nắp */}
        <rect x="28" y="53.5" width="38" height="3.5" rx="1.75" fill="#FFFFFF" opacity="0.5" />
      </g>
    </svg>
  );
}

/**
 * Minh họa bình nước cá nhân dán nhiều sticker bảo vệ môi trường (lá cây, trái đất, ngôi sao, mặt cười).
 */
export function StickerBottleSvg({ className = 'w-32 h-44' }) {
  const uid = useId().replace(/:/g, '');
  const bodyClipId = `bottle-body-clip-${uid}`;
  const bodyGradId = `bottle-body-grad-${uid}`;

  return (
    <svg
      viewBox="0 0 160 220"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      role="img"
      aria-label="Bình nước cá nhân dán sticker sống xanh"
      className={`select-none ${className}`}
    >
      <defs>
        <linearGradient id={bodyGradId} x1="36" y1="60" x2="124" y2="190" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#ECFDF5" />
          <stop offset="55%" stopColor="#CCFBF1" />
          <stop offset="100%" stopColor="#99F6E4" />
        </linearGradient>
        <clipPath id={bodyClipId}>
          <rect x="36" y="54" width="88" height="146" rx="28" />
        </clipPath>
      </defs>

      {/* Hào quang lấp lánh trang trí xung quanh bình */}
      <g opacity="0.85">
        <path d="M 22 68 L 24 62 L 26 68 L 32 70 L 26 72 L 24 78 L 22 72 L 16 70 Z" fill="#FACC15" />
        <path d="M 136 96 L 137.8 91 L 139.6 96 L 144.6 97.8 L 139.6 99.6 L 137.8 104.6 L 136 99.6 L 131 97.8 Z" fill="#34D399" />
        <circle cx="138" cy="64" r="3.5" fill="#38BDF8" />
        <circle cx="20" cy="148" r="3" fill="#FB7185" />
      </g>

      {/* Đổ bóng dưới đáy bình */}
      <ellipse cx="80" cy="206" rx="44" ry="7" fill="#0F172A" opacity="0.12" />

      {/* Quai xách nắp bình */}
      <path
        d="M 60 28 C 60 11 100 11 100 28"
        stroke="#0F766E"
        strokeWidth="6.5"
        strokeLinecap="round"
        fill="none"
      />

      {/* Nắp vặn & cổ bình */}
      <rect x="53" y="24" width="54" height="21" rx="7" fill="#14B8A6" />
      <rect x="58" y="27" width="18" height="4" rx="2" fill="#99F6E4" opacity="0.7" />
      <rect x="53" y="39" width="54" height="6" rx="2" fill="#0D9488" />
      <rect x="58" y="45" width="44" height="10" rx="3" fill="#E2E8F0" />
      <rect x="58" y="51" width="44" height="4" fill="#CBD5E1" />

      {/* Thân bình nước + lớp cắt cho đế silicon và độ bóng */}
      <g clipPath={`url(#${bodyClipId})`}>
        <rect x="36" y="54" width="88" height="146" fill={`url(#${bodyGradId})`} />

        {/* Phản sáng dọc bên trái thân bình */}
        <rect x="44" y="64" width="11" height="120" rx="5.5" fill="#FFFFFF" opacity="0.55" />
        {/* Bóng cong bên phải thân bình */}
        <rect x="110" y="54" width="16" height="146" fill="#14B8A6" opacity="0.18" />

        {/* Đế bọc silicon màu vàng nắng */}
        <rect x="36" y="168" width="88" height="34" fill="#FACC15" />
        <rect x="36" y="168" width="88" height="4" fill="#FEF08A" />
        <rect x="108" y="168" width="16" height="34" fill="#EAB308" opacity="0.45" />
      </g>

      {/* Viền thân bình mềm mại */}
      <rect
        x="36"
        y="54"
        width="88"
        height="146"
        rx="28"
        stroke="#0D9488"
        strokeWidth="2.5"
        opacity="0.25"
      />

      {/* === STICKER 1: TRÁI ĐẤT (Earth) === */}
      <g transform="translate(64, 96) rotate(-10)">
        <circle cx="0" cy="0" r="17.5" fill="#FFFFFF" />
        <circle cx="0" cy="0" r="14.5" fill="#38BDF8" />
        {/* Lục địa xanh */}
        <path
          d="M -10 -6 C -6 -10 1 -9 3 -4 C 4 -1 -1 2 -3 5 C -5 8 -11 7 -12 2 C -13 -1 -12 -4 -10 -6 Z"
          fill="#22C55E"
        />
        <path
          d="M 5 -8 C 10 -6 13 -1 11 5 C 9 9 4 9 3 5 C 2 2 6 0 5 -4 Z"
          fill="#16A34A"
        />
        <circle cx="-5" cy="-7" r="2" fill="#FFFFFF" opacity="0.45" />
      </g>

      {/* === STICKER 2: LÁ CÂY (Leaf) === */}
      <g transform="translate(103, 90) rotate(22)">
        <path
          d="M 0 -17 C 13 -10 13 9 0 16 C -13 9 -13 -10 0 -17 Z"
          fill="#FFFFFF"
          stroke="#FFFFFF"
          strokeWidth="4.5"
          strokeLinejoin="round"
        />
        <path
          d="M 0 -14 C 10 -8 10 7 0 13 C -10 7 -10 -8 0 -14 Z"
          fill="#10B981"
        />
        <path
          d="M 0 14 L 0 -8 M 0 4 L 4.5 0 M 0 0 L -4.5 -3.5"
          stroke="#ECFDF5"
          strokeWidth="1.8"
          strokeLinecap="round"
        />
      </g>

      {/* === STICKER 3: MẶT CƯỜI (Smiley Face) === */}
      <g transform="translate(97, 136) rotate(8)">
        <circle cx="0" cy="0" r="17" fill="#FFFFFF" />
        <circle cx="0" cy="0" r="14" fill="#FDE047" />
        {/* Mắt */}
        <circle cx="-4.8" cy="-2.2" r="1.8" fill="#1E293B" />
        <circle cx="4.8" cy="-2.2" r="1.8" fill="#1E293B" />
        {/* Má hồng */}
        <ellipse cx="-8.2" cy="1.5" rx="2.4" ry="1.4" fill="#FB7185" opacity="0.8" />
        <ellipse cx="8.2" cy="1.5" rx="2.4" ry="1.4" fill="#FB7185" opacity="0.8" />
        {/* Nụ cười */}
        <path
          d="M -4.8 3.2 C -2.8 6.8 2.8 6.8 4.8 3.2"
          stroke="#1E293B"
          strokeWidth="2"
          strokeLinecap="round"
          fill="none"
        />
      </g>

      {/* === STICKER 4: NGÔI SAO (Star) === */}
      <g transform="translate(59, 142) rotate(-14)">
        <path
          d="M 0 -15 L 4.2 -5.2 L 14.8 -4.2 L 6.8 2.8 L 9.2 13.2 L 0 7.6 L -9.2 13.2 L -6.8 2.8 L -14.8 -4.2 L -4.2 -5.2 Z"
          fill="#FFFFFF"
          stroke="#FFFFFF"
          strokeWidth="5"
          strokeLinejoin="round"
        />
        <path
          d="M 0 -13.5 L 3.8 -4.8 L 13.2 -3.8 L 6.1 2.5 L 8.2 11.8 L 0 6.8 L -8.2 11.8 L -6.1 2.5 L -13.2 -3.8 L -3.8 -4.8 Z"
          fill="#FB923C"
        />
        <circle cx="-2" cy="-3" r="1.5" fill="#FEF08A" />
      </g>
    </svg>
  );
}