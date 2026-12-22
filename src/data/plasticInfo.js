// Thẻ kiến thức cho đồ nhựa: [mã nhựa, cách xử lý trước khi bỏ (vi), (en)]. Lý do phân loại lấy từ wrongHint.
// Mã null = không thuộc hệ mã 1-7 thông dụng (nhựa nhiệt rắn, silicone).
export const PLASTIC_INFO = {
  'rec-pet-bottle': ['#1 PET', 'Đổ hết nước, súc sơ, bóp dẹp.', 'Empty, rinse, flatten.'],
  'pla-detergent-jug': ['#2 HDPE', 'Dùng hết, tráng sạch, đậy nắp lại.', 'Use it up, rinse, recap.'],
  'pla-bottle-cap': ['#2 HDPE', 'Rửa sơ; gom nhiều nắp vào một chai cho khỏi rơi.', 'Rinse; collect caps in a bottle.'],
  'pla-milk-bottle': ['#2 HDPE', 'Tráng hết sữa, để ráo.', 'Rinse out the milk, let dry.'],
  'pla-food-box': ['#5 PP', 'Gạt thức ăn thừa vào thùng hữu cơ, rửa sạch dầu mỡ.', 'Scrape food into organics, wash off grease.'],
  'pla-milk-tea-cup': ['#5 PP', 'Đổ nước và trân châu thừa, bóc màng, tráng sạch.', 'Empty it, peel the seal, rinse.'],
  'pla-clean-bag': ['#4 LDPE', 'Giữ khô, gom nhiều túi lại. Túi dính bẩn thì bỏ rác vô cơ.', 'Keep dry and bundle. Dirty bags are inorganic.'],
  'pla-foam-lunchbox': ['#6 PS', 'Đổ thức ăn thừa vào thùng hữu cơ. Không đốt.', 'Food goes to organics. Never burn it.'],
  'pla-foam-packing': ['#6 PS', 'Giữ nguyên khối, có thể dùng lại để đóng gói.', 'Keep whole; reuse for packing.'],
  'pla-disposable-plate': ['#6 PS', 'Gạt thức ăn thừa. Lần sau ưu tiên đĩa dùng lại.', 'Scrape food off; prefer reusable plates.'],
  'pla-bank-card': ['#3 PVC', 'Cắt ngang dải từ và chip trước khi vứt.', 'Cut through the stripe and chip first.'],
  'pla-pvc-pipe': ['#3 PVC', 'Không cắt đốt. Gom riêng cho người thu mua nếu có.', 'Do not burn. Set aside for collectors if any.'],
  'pla-silicone-mold': [null, 'Còn dùng được thì tiếp tục dùng hoặc tặng lại.', 'Keep using it or give it away.'],
  'pla-pla-cup': ['#7 PLA', 'Đổ nước thừa. Đừng bỏ chung với nhựa tái chế hay rác hữu cơ.', 'Empty it. Keep it out of recycling and organics.'],
  'pla-pu-foam': ['#7 PU', 'Không đốt. Còn tốt thì dùng lại.', 'Do not burn. Reuse if still good.'],
};

// 7 mã nhựa cho màn "Soi đáy chai". bin khớp với cách game phân loại các món cùng loại.
export const PLASTIC_CODES = [
  { n: 1, code: 'PET', color: '#38bdf8', bin: 'recycle', vi: ['Chai nước suối, nước ngọt', 'Rỗng và sạch thì tái chế được. Đừng đựng nước nóng.'], en: ['Water and soft drink bottles', 'Recyclable when empty and clean. No hot drinks.'] },
  { n: 2, code: 'HDPE', color: '#f87171', bin: 'recycle', vi: ['Can nước giặt, bình sữa, nắp chai', 'Khá bền, tái chế được. Tráng sạch trước khi bỏ.'], en: ['Detergent jugs, milk jugs, caps', 'Sturdy and recyclable. Rinse first.'] },
  { n: 3, code: 'PVC', color: '#a8a29e', bin: 'inorganic', vi: ['Ống nước, thẻ ngân hàng', 'Khó tái chế. Tuyệt đối không đốt: sinh khí độc.'], en: ['Water pipes, bank cards', 'Hard to recycle. Never burn it: toxic fumes.'] },
  { n: 4, code: 'LDPE', color: '#facc15', bin: 'recycle', vi: ['Túi nilon, màng bọc', 'Sạch và khô thì tái chế; dính bẩn thì bỏ rác vô cơ.'], en: ['Plastic bags, film wrap', 'Recycle if clean and dry; dirty ones are inorganic.'] },
  { n: 5, code: 'PP', color: '#2dd4bf', bin: 'recycle', vi: ['Hộp đựng thức ăn, ly trà sữa', 'Rửa sạch thì tái chế được. Chỉ quay lò vi sóng hộp có ghi là dùng được.'], en: ['Food boxes, milk tea cups', 'Recyclable once washed. Microwave only if labelled safe.'] },
  { n: 6, code: 'PS', color: '#fb923c', bin: 'inorganic', vi: ['Hộp xốp, đĩa dùng một lần', 'Khó tái chế. Đừng đựng đồ nóng, đừng đốt.'], en: ['Foam boxes, disposable plates', 'Hard to recycle. No hot food, never burn.'] },
  { n: 7, code: 'OTHER', color: '#c084fc', bin: 'inorganic', vi: ['Nhựa khác: PLA, PU, bình nhựa PC', 'Nhiều loại trộn chung nên khó tái chế. Nhựa "phân huỷ sinh học" PLA cần nhà máy ủ, vứt ngoài trời không tự tan.'], en: ['Everything else: PLA, PU, PC bottles', 'Mixed group, hard to recycle. "Biodegradable" PLA needs an industrial composter.'] },
];

// Trò lật thẻ: mỗi mã một món ngắn gọn để vừa thẻ nhỏ.
export const PLASTIC_PAIRS = {
  1: ['🍾', 'Chai nước suối', 'Water bottle'],
  2: ['🧴', 'Can nước giặt', 'Detergent jug'],
  3: ['💳', 'Thẻ ngân hàng', 'Bank card'],
  4: ['🛍️', 'Túi nilon', 'Plastic bag'],
  5: ['🧋', 'Ly trà sữa', 'Milk tea cup'],
  6: ['🍱', 'Hộp xốp', 'Foam box'],
  7: ['🌱', 'Ly nhựa PLA', 'PLA cup'],
};

const shuffle = (list) => {
  const a = [...list];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
};

/** Bộ bài: `pairs` mã ngẫu nhiên, mỗi mã một thẻ số và một thẻ đồ vật. */
export const newDeck = (pairs = 6) =>
  shuffle(
    shuffle(PLASTIC_CODES.map((c) => c.n))
      .slice(0, pairs)
      .flatMap((n) => [{ id: `${n}-code`, n, side: 'code' }, { id: `${n}-item`, n, side: 'item' }]),
  );
