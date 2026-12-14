// 公開する画面のファイルだけを dist に集める（PDFやExcelをサイトに載せないため）
import fs from 'node:fs';
const root = new URL('../', import.meta.url), out = new URL('dist/', root);
fs.rmSync(out, { recursive: true, force: true }); fs.mkdirSync(out);
for (const f of ['index.html', 'app.css', 'app.js', 'robots.txt']) fs.copyFileSync(new URL(f, root), new URL(f, out));
