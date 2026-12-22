// Công tắc sáng/tối: checked = nền tối. Giao diện nằm trong index.css (.theme-switch).
const STARS = [[8, 8, 4], [22, 18, 3], [36, 6, 2.5], [48, 16, 3.5], [14, 24, 2], [30, 26, 2]];
// sao 4 cánh: bốn điểm nhọn nối bằng đường cong bậc hai qua tâm
const star = ([cx, cy, r]) =>
  `M${cx} ${cy - r}Q${cx} ${cy} ${cx + r} ${cy}Q${cx} ${cy} ${cx} ${cy + r}Q${cx} ${cy} ${cx - r} ${cy}Q${cx} ${cy} ${cx} ${cy - r}Z`;

export default function ThemeToggle({ theme, onToggle, t }) {
  const isDark = theme === 'dark';
  const label = isDark
    ? t?.themeAriaLight || 'Chuyển sang nền sáng'
    : t?.themeAriaDark || 'Chuyển sang nền tối';

  return (
    <label className="theme-switch" title={label}>
      <input type="checkbox" className="theme-switch__checkbox" checked={isDark} onChange={onToggle} aria-label={label} />
      <div className="theme-switch__container">
        <div className="theme-switch__clouds" />
        <div className="theme-switch__stars-container" aria-hidden="true">
          <svg viewBox="0 0 55 32" fill="currentColor">
            {STARS.map((s) => (
              <path key={s.join()} d={star(s)} />
            ))}
          </svg>
        </div>
        <div className="theme-switch__circle-container">
          <div className="theme-switch__sun-moon-container">
            <div className="theme-switch__moon">
              <div className="theme-switch__spot" />
              <div className="theme-switch__spot" />
              <div className="theme-switch__spot" />
            </div>
          </div>
        </div>
      </div>
    </label>
  );
}
