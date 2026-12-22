// Công tắc VI/EN: checked = English. Hình dạng và chuyển động nằm trong index.css (.checkbox-wrapper-41).
export default function LangToggle({ lang, onToggle }) {
  return (
    <div className="checkbox-wrapper-41">
      <input
        type="checkbox"
        checked={lang === 'en'}
        onChange={(e) => onToggle(e.target.checked ? 'en' : 'vi')}
        aria-label="Ngôn ngữ / Language: Tiếng Việt ↔ English"
      />
    </div>
  );
}
