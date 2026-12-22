# SPEC — Trạm Giải Pháp: Phân Loại Tốc Độ

Tài liệu quy chuẩn kỹ thuật, thiết kế và luật chơi cho web game phân loại rác chạy trên điện thoại, máy tính bảng và màn hình cảm ứng sự kiện (React + Vite + Tailwind CSS).

---

## 1. Luật chơi & Cơ chế tính điểm

| Thông số | Quy ước | Ghi chú hành vi |
| :--- | :--- | :--- |
| **Thời gian chơi** | `30` giây | Đếm ngược liên tục; 5 giây cuối kích hoạt hiệu ứng cảnh báo gấp rút (nhịp đập + chuyển màu đỏ cam). |
| **Phân loại đúng** | `+10` điểm | Tăng chuỗi `streak + 1`, phát phản hồi tích cực (+10 bay lên), thùng rác nảy nhẹ. |
| **Kích hoạt Combo** | `streak >= 3` | Nhân đôi điểm thành **`+20` điểm** mỗi lượt đúng liên tiếp cho đến khi trả lời sai. Hiển thị huy hiệu `COMBO x2`. |
| **Phân loại sai** | `-5` điểm | Reset `streak = 0` (mất Combo x2), điểm tối thiểu không nhỏ hơn `0` (hoặc cho phép về `0`). Kích hoạt **rung màn hình (`shake`)** và hiển thị toast nhắc lý do sai (`wrongHint`). |
| **Luồng vật phẩm** | Ngẫu nhiên không lặp liền kề | Tránh xuất hiện 2 vật phẩm giống nhau liên tiếp; hỗ trợ thao tác kéo-thả (drag & drop) hoặc chạm trực tiếp vào thùng rác. |

---

## 2. Quy ước 3 Nhóm Rác (Categories)

Khóa cứng 3 định danh `category` dùng xuyên suốt dữ liệu, logic và SVG:

| Key (`category`) | Tên hiển thị | Tông màu chủ đạo | Biểu tượng nhận diện |
| :--- | :--- | :--- | :--- |
| `recycle` | **Rác Tái Chế** | Xanh dương & Vàng nắng (`sky-500` / `amber-400`) | Biểu tượng mũi tên tái chế 3 chiều |
| `organic` | **Rác Hữu Cơ** | Xanh lá tươi (`emerald-500` / `emerald-200`) | Biểu tượng chiếc lá tự nhiên |
| `inorganic` | **Rác Vô Cơ / Rác Khác** | Cam ấm & Xám trung tính (`orange-500` / `slate-600`) | Biểu tượng túi rác thắt nút |

---

## 3. Bảng màu Tailwind CSS đề xuất (Eco Bright Palette)

Phong cách tươi sáng, thân thiện môi trường, độ tương phản cao dưới ánh đèn sự kiện:

- **Nền tổng thể (Trắng kem):** `bg-[#FFFDF5]` (hoặc `bg-amber-50/40`)
- **Bề mặt thẻ & Panel:** `bg-white/95` kết hợp viền `border-emerald-100` và bóng mềm `shadow-md`
- **Xanh Mint chủ đạo (Brand / Nút chính):**
  - Primary: `bg-emerald-500` (`#10B981`), hover/active: `bg-emerald-600`
  - Soft Surface: `bg-emerald-50` (`#ECFDF5`) / `bg-teal-100` (`#CCFBF1`)
- **Vàng Nắng (Combo / Điểm thưởng / Điểm nhấn):**
  - Highlight: `bg-amber-400` (`#FACC15`), text nhấn: `text-amber-600`
  - Glow badge: `bg-yellow-100 text-amber-800 border-amber-300`
- **Màu nhóm thùng rác:**
  - `recycle`: `bg-sky-500`, nền nhẹ `bg-sky-50`, chữ `text-sky-700`, viền `border-sky-300`
  - `organic`: `bg-emerald-500`, nền nhẹ `bg-emerald-50`, chữ `text-emerald-700`, viền `border-emerald-300`
  - `inorganic`: `bg-orange-500`, nền nhẹ `bg-orange-50`, chữ `text-orange-700`, viền `border-orange-300`
- **Cảnh báo & Phản hồi sai:** `bg-rose-500`, `text-rose-600`, nền toast `bg-rose-50 border-rose-200`
- **Chữ nội dung:** Tiêu đề `text-slate-800`, mô tả `text-slate-600`

---

## 4. Quy ước Khóa Khung Hình (`100dvh`) & Trải nghiệm Cảm ứng

Toàn bộ trò chơi phải nằm gọn trong đúng 1 màn hình, tuyệt đối không xuất hiện thanh cuộn dọc/ngang trên Safari iOS, Chrome Android và màn hình kiosk sự kiện:

1. **Khóa viewport ở gốc ứng dụng (`index.css` & root container):**
   ```css
   html, body, #root {
     height: 100dvh;
     width: 100%;
     margin: 0;
     padding: 0;
     overflow: hidden;
     overscroll-behavior: none;
     touch-action: manipulation;
     user-select: none;
     -webkit-user-select: none;
     -webkit-touch-callout: none;
   }