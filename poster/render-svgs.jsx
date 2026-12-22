// Xuất SVG tĩnh của thùng rác và bình nước từ chính component của game, để áp phích dùng đúng hình.
import { renderToStaticMarkup } from 'react-dom/server';
import { TrashBinSvg, StickerBottleSvg } from '../src/components/SvgAssets.jsx';

const bins = ['recycle', 'organic', 'inorganic', 'ewaste'].map((c) =>
  renderToStaticMarkup(<TrashBinSvg category={c} className="bin" />),
);
const bottle = renderToStaticMarkup(<StickerBottleSvg className="bottle" />);
console.log(JSON.stringify({ bins, bottle }));
