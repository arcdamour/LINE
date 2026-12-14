// 営業先データと資料を、アプリ用に変換します: npm run data
// 元の場所: ../元データ/スマホ用サイト/公開用
import fs from 'node:fs'; import { gzipSync } from 'node:zlib';
const src = new URL('../../元データ/スマホ用サイト/公開用/', import.meta.url), out = new URL('../netlify/data/', import.meta.url);
const rd = f => fs.readFileSync(new URL(f, src), 'utf8');
const leads = [...JSON.parse(rd('ab.json')), ...JSON.parse(rd('c.json'))];
const h = rd('index.html'), sec = (id, next) => h.slice(h.indexOf(`<section id="v-${id}"`), next ? h.indexOf(`<section id="v-${next}"`) : h.indexOf('</main>'));
const sheets = s => [...s.matchAll(/<section class="sheet"[^>]*>[\s\S]*?<\/section>/g)].map(m => m[0]).join('');
const proposals = [...h.matchAll(/<article class="prop" id="p(\d\d)" hidden>([\s\S]*?)<\/article>/g)].map(m => ({ id: m[1], name: m[2].match(/<p class="tag">(.*?)のための/)[1], html: m[2].replace(/<button[^>]*class="back"[\s\S]*?<\/button>/, '') }));
proposals[0].name = '総合版（全業種）';
const docs = { proposals, guide: sheets(sec('guide', 'forms')), forms: sheets(sec('forms')) };
for (const [n, d] of [['leads', leads], ['docs', docs]]) fs.writeFileSync(new URL(n + '.mjs', out), 'export default "' + gzipSync(JSON.stringify(d), { level: 9 }).toString('base64') + '";\n');
console.log('営業先', leads.length, '提案書', proposals.map(p => p.name).join(' '), 'ガイド', docs.guide.length, '書式', docs.forms.length);
