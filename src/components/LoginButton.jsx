import { useRef, useState } from 'react';
import Modal from './Modal';

const ID_PATTERN = /^[A-Z0-9]{4,20}$/;

/** Nút MHS (Uiverse, reglobby) mở ô nhập Mã học sinh có nắp (Uiverse, Alaner-xs). Giao diện trong index.css. */
export default function LoginButton({ studentId, onChange, t }) {
  const [open, setOpen] = useState(false);
  const [value, setValue] = useState('');
  const [error, setError] = useState(false);
  const inputRef = useRef(null);

  const show = () => {
    setValue(studentId || '');
    setError(false);
    setOpen(true);
  };

  const submit = (e) => {
    e.preventDefault();
    const id = value.trim().toUpperCase();
    if (!ID_PATTERN.test(id)) {
      setError(true);
      inputRef.current?.focus();
      return;
    }
    onChange(id);
    e.currentTarget.closest('dialog').close();
  };

  return (
    <>
      <button type="button" className="user-profile" onClick={show} aria-label={studentId ? `MHS ${studentId}` : 'MHS'}>
        <span className="user-profile-inner">
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d="M12 12a5 5 0 1 0 0-10 5 5 0 0 0 0 10Zm0 2c-4.42 0-8 2.24-8 5v1a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-1c0-2.76-3.58-5-8-5Z" />
          </svg>
          <span className="max-w-[8rem] truncate">{studentId || 'MHS'}</span>
        </span>
      </button>

      {open && (
        <Modal label={t?.loginTitle || 'Đăng nhập'} onClose={() => setOpen(false)} className="p-6">
          <form className="mhs-card" onSubmit={submit} noValidate>
            <p className="mhs-title">{t?.loginTitle || 'ĐĂNG NHẬP'}</p>
            <p className="mhs-note">{t?.loginLabel || 'Mã học sinh'}</p>
            <div className="mhs-wrap">
              <input
                ref={inputRef}
                className="mhs-input"
                value={value}
                maxLength={20}
                autoComplete="off"
                autoCapitalize="characters"
                placeholder={t?.loginPlaceholder || 'VD: FHL12345'}
                aria-label={t?.loginLabel || 'Mã học sinh'}
                aria-invalid={error}
                onChange={(e) => {
                  setValue(e.target.value);
                  setError(false);
                }}
              />
            </div>
            {error ? (
              <span className="mhs-note mhs-error" role="alert">
                {t?.loginInvalid || 'Mã gồm 4-20 chữ hoặc số, không dấu cách.'}
              </span>
            ) : (
              studentId && (
                <button
                  type="button"
                  className="mhs-note mhs-logout"
                  onClick={(e) => {
                    onChange(null);
                    e.currentTarget.closest('dialog').close();
                  }}
                >
                  {t?.logout || 'Đăng xuất'}
                </button>
              )
            )}
            <button type="submit" className="mhs-submit">
              {t?.loginSubmit || 'VÀO'}
            </button>
            {/* đặt sau cùng (vẫn nằm góc trên) để hộp mở ra là con trỏ vào ngay ô nhập */}
            <button type="button" className="mhs-close" aria-label={t?.close || 'Đóng'} onClick={(e) => e.currentTarget.closest('dialog').close()}>
              ✕
            </button>
          </form>
        </Modal>
      )}
    </>
  );
}
