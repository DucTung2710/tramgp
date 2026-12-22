import { useEffect, useRef } from 'react';

/**
 * <dialog> gốc của trình duyệt: tự giữ focus, đóng bằng Esc và trả focus về nút đã mở.
 * Đóng từ bên trong bằng `event.currentTarget.closest('dialog').close()`.
 */
export default function Modal({ label, onClose, className = '', children }) {
  const ref = useRef(null);
  useEffect(() => {
    if (!ref.current.open) ref.current.showModal();
  }, []);
  return (
    <dialog
      ref={ref}
      aria-label={label}
      onClose={onClose}
      onPointerDown={(e) => e.target === ref.current && ref.current.close()}
      className={`m-auto bg-transparent backdrop:bg-slate-900/50 ${className}`}
    >
      {children}
    </dialog>
  );
}
