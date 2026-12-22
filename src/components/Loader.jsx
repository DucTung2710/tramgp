// Màn chờ ngắn lúc mở web. Hình dạng và chuyển động nằm trong index.css (.loader).
export default function Loader({ leaving }) {
  return (
    <div
      role="status"
      aria-label="Loading"
      className={`absolute inset-0 z-[70] flex flex-col items-center justify-center gap-4 bg-[#FFFDF5] transition-opacity duration-300 dark:bg-slate-900 ${
        leaving ? 'pointer-events-none opacity-0' : 'opacity-100'
      }`}
    >
      <div className="loader">
        <div className="box1" />
        <div className="box2" />
        <div className="box3" />
      </div>
      <p className="text-sm font-extrabold tracking-wide text-slate-500 dark:text-slate-400">TRẠM GIẢI PHÁP</p>
    </div>
  );
}
