'use strict';
const $ = s => document.querySelector(s), esc = v => String(v ?? '').replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
const K = 'id,p,sc,name,ind,pref,city,rest,tel,mail,form,url,ig,lineUrl,line,rv,why,cap,how,fresh,date,kind,src'.split(',');
const ST = ['未送信', '送信済み', '返信あり', '商談中', '受注', '見送り'], METHOD = ['', 'フォーム', 'メール', 'DM', '電話', '郵送', '訪問'], PN = ['A', 'B', 'C', '営業お断り'];
const PREF = '北海道 青森県 岩手県 宮城県 秋田県 山形県 福島県 茨城県 栃木県 群馬県 埼玉県 千葉県 東京都 神奈川県 新潟県 富山県 石川県 福井県 山梨県 長野県 岐阜県 静岡県 愛知県 三重県 滋賀県 京都府 大阪府 兵庫県 奈良県 和歌山県 鳥取県 島根県 岡山県 広島県 山口県 徳島県 香川県 愛媛県 高知県 福岡県 佐賀県 長崎県 熊本県 大分県 宮崎県 鹿児島県 沖縄県'.split(' ');
const IND = '美容室 ネイル・まつげ・エステ 飲食店 カフェ 整体・治療院 歯科・クリニック 教室・スクール フィットネス・ヨガ 自動車教習所 不動産 建築・設計 士業 理容室 ペットサロン 写真館 花屋'.split(' ');
const DOC = { '美容室': '01', '理容室': '01', 'ネイル・まつげ・エステ': '02', '飲食店': '03', 'カフェ': '03', '整体・治療院': '04', '歯科・クリニック': '05', '教室・スクール': '06', 'フィットネス・ヨガ': '06', '自動車教習所': '06', '不動産': '07', '建築・設計': '07', '士業': '07' };
const PAGE = 100, BATCH = 500;
let leads = [], by = new Map(), items = {}, rev = 0, docs = null, hit = [], page = 0, tab = 'list', timer = null, cur = null, saving = 0, last = null;
const sel = new Set(), f = { v: 'all', s: null };
const it = id => items[id] || {}, stat = id => it(id).s || '未送信', num = n => n.toLocaleString('ja-JP'), val = id => $(id).value;
const norm = s => s.normalize('NFKC').toLowerCase().replace(/[\s\-・]/g, '');
const p2 = n => String(n).padStart(2, '0');
const ymd = t => { const d = new Date(t); return `${d.getFullYear()}-${p2(d.getMonth() + 1)}-${p2(d.getDate())}` };
const md = t => { const d = new Date(t); return `${d.getMonth() + 1}/${d.getDate()}` };
const hm = t => `${p2(new Date(t).getHours())}:${p2(new Date(t).getMinutes())}`, dt = t => md(t) + ' ' + hm(t);
const pct = (a, b) => b ? (a / b * 100).toFixed(1) + '%' : '—';

// ---- 通信
const api = async (path, body) => {
  let r;
  try { r = await fetch('/api/' + path, body ? { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body) } : {}) }
  catch { throw { message: '通信できませんでした。保存されていません。' } }
  if (/octet-stream/.test(r.headers.get('content-type'))) return new Response(r.body.pipeThrough(new DecompressionStream('gzip'))).json();
  const d = await r.json().catch(() => ({}));
  if (!r.ok) throw { message: d.message || 'エラーが起きました。保存されていません。' };
  return d;
};
const merge = d => { if (d.full) items = {}; Object.assign(items, d.items); rev = d.full ? d.rev : Math.max(rev, d.rev) };
const sync = (t, bad) => { $('#sync').textContent = t; $('#sync').className = bad ? 'bad' : '' };
const pull = async () => {
  if (saving) return;
  try {
    const before = rev, d = await api('state?since=' + rev); if (saving) return;
    merge(d); sync('同期済み ' + hm(Date.now())); if (d.rev !== before) draw(true);
  } catch { sync('同期できていません', true) }
};
const loop = () => { clearInterval(timer); timer = setInterval(() => { if (!document.hidden) pull() }, 20000) };
document.addEventListener('visibilitychange', () => { if (!document.hidden && leads.length) pull() });

const send = async (ids, body, baseOf) => {
  const all = { done: [], conflicts: [], blocked: [] }; saving++; sync('保存しています'); let err = null;
  try {
    for (let i = 0; i < ids.length; i += BATCH) {
      const a = ids.slice(i, i + BATCH), d = await api('change', { ...body, who: val('#name').trim(), ids: a, since: rev, base: Object.fromEntries(a.map(x => [x, baseOf(x)])) });
      merge(d); for (const k in all) all[k].push(...d[k]);
    }
  } catch (e) { err = e }
  saving--; sync(err ? '保存できませんでした' : '保存済み ' + hm(Date.now()), !!err); return { ...all, err };
};
// 変更を保存する。ほかの人が先に変えた営業先は上書きせず、最新の内容を表示する
const change = async (ids, set, msg) => {
  const r = await send([...ids], { set }, x => it(x).r || 0);
  last = r.done.length ? Object.fromEntries(r.done.map(x => [x, it(x).r])) : null;
  const c = r.conflicts[0];
  toast([r.done.length && `${msg}（${num(r.done.length)}件）`,
    c && `${by.get(c)?.name}${r.conflicts.length > 1 ? `など${r.conflicts.length}件` : ''}は、${it(c).by === '未入力' ? 'ほかの人' : it(c).by + 'さん'}が先に変更したため保存していません。最新の状況を確認してください`,
    r.blocked.length && `営業お断りの${r.blocked.length}件は送信済みにできません`, r.err?.message].filter(Boolean).join('。') || '変更はありませんでした', !!last);
  draw(true); return r.done.length > 0 && !r.err;
};
const undo = async () => {
  if (!last) return; const base = last; last = null;
  const r = await send(Object.keys(base), { undo: true }, x => base[x]);
  toast(r.err ? r.err.message : `${num(r.done.length)}件を元に戻しました${r.conflicts.length ? `。${r.conflicts.length}件は、その後に変更があったため戻していません` : ''}`); draw(true);
};
let tt;
const toast = (t, u) => { $('#toast span').textContent = t; $('#undo').hidden = !u; const d = document.querySelector('dialog[open]'); (d || document.body).append($('#toast')); $('#toast').hidden = false; clearTimeout(tt); tt = setTimeout(() => $('#toast').hidden = true, u ? 9000 : 6000) };

// ---- 一覧
const filter = () => {
  const w = val('#q').trim().split(/\s+/).map(norm).filter(Boolean), pr = val('#pri'), pf = val('#pref'), ind = val('#ind'), con = val('#con'), who = val('#by'), td = ymd(Date.now()), ns = $('#nosent').checked;
  hit = leads.filter(r => {
    const x = it(r.id), s = x.s || '未送信';
    if (f.v === 'del' ? !x.d : x.d) return false;
    if ((f.v === 'all' && x.h) || (f.v === 'hid' && !x.h)) return false;
    if ((f.s && s !== f.s) || (ns && s !== '未送信')) return false;
    if ((pr && r.p !== +pr) || (pf && r.pref !== pf) || (ind && r.ind !== ind) || (who && x.by !== who)) return false;
    if (con && !({ form: r.form, mail: r.mail, tel: r.tel, line: r.line === 'リンクあり', new: r.fresh, due: x.n && x.n <= td, memo: x.m })[con]) return false;
    return w.every(k => r.key.includes(k) || (x.m && norm(x.m).includes(k)));
  });
  const base = (a, b) => a.p - b.p || b.sc - a.sc || (a.id < b.id ? -1 : 1), nx = r => it(r.id).n || '9';
  hit.sort({
    score: base, at: (a, b) => (it(b.id).at || 0) - (it(a.id).at || 0) || base(a, b),
    next: (a, b) => nx(a) < nx(b) ? -1 : nx(a) > nx(b) ? 1 : base(a, b),
    area: (a, b) => PREF.indexOf(a.pref) - PREF.indexOf(b.pref) || a.city.localeCompare(b.city, 'ja') || base(a, b)
  }[val('#sort')]);
};
const web = u => /^https?:\/\//.test(u || '') ? esc(u) : '';
const A = (u, t, c = '') => web(u) ? `<a${c && ` class="${c}"`} href="${web(u)}" target="_blank" rel="noopener noreferrer">${t}</a>` : '';
const ig = r => r.ig?.[0] === '@' ? 'https://www.instagram.com/' + r.ig.slice(1) : r.ig;
const row = r => {
  const x = it(r.id), s = stat(r.id), i = ST.indexOf(s), no = r.p === 3, id = esc(r.id);
  const acts = x.d ? `<button data-do="rest" data-id="${id}">削除から戻す</button>`
    : (i ? `<button data-open="${id}">状況を変える</button>` : no ? '' : `<button class="pri" data-do="sent" data-id="${id}">送信済みにする</button>`) + `<button data-do="${x.h ? 'show' : 'hide'}" data-id="${id}">${x.h ? '再表示' : '非表示'}</button><button data-do="del" data-id="${id}">削除</button>`;
  return `<div class="r${i > 0 && i < 5 ? ' sent' : i === 5 ? ' lost' : ''}${x.h || x.d ? ' off' : ''}"><input type="checkbox" data-sel="${id}" aria-label="${esc(r.name)}を選択"${sel.has(r.id) ? ' checked' : ''}>
<div><button class="nm" data-open="${id}">${esc(r.name)}</button><small>${esc(r.ind)}　${esc(r.pref + r.city)}</small></div><div class="p p${r.p}">${no ? PN[3] : PN[r.p] + ' ' + r.sc + '点'}</div>
<div class="lk c4">${no ? '' : (r.tel ? `<a href="tel:${esc(r.tel)}">${esc(r.tel)}</a>` : '') + A(r.form, 'フォーム') + (r.mail ? `<a href="mailto:${esc(r.mail)}">メール</a>` : '')}${A(r.url, 'サイト')}${A(ig(r), 'Instagram')}</div>
<div class="c5"><span class="st s${i}">${s}</span>${x.h ? ' <span class="st">非表示</span>' : ''}${x.d ? ' <span class="st">削除済み</span>' : ''}${x.sa || x.n ? `<small>${x.sa ? `${md(x.sa)} 送信${x.sb === '未入力' ? '' : `（${esc(x.sb)}）`}　` : ''}${x.n ? `次回 ${esc(x.n.slice(5).replace('-', '/'))}` : ''}</small>` : ''}${x.m ? `<small>${esc(x.m.slice(0, 40))}</small>` : ''}</div>
<div class="act">${acts}</div></div>`;
};
const counts = () => { const c = Object.fromEntries(ST.map(s => [s, 0])); let n = 0, h = 0; for (const r of leads) { const x = it(r.id); if (x.d) continue; n++; c[x.s || '未送信']++; if (x.h) h++ } return { c, n, h } };
const onPage = () => hit.slice(page * PAGE, page * PAGE + PAGE);
const draw = keep => {
  if (!leads.length) return;
  const people = [...new Set(Object.values(items).map(x => x.by).filter(Boolean))].sort((a, b) => a.localeCompare(b, 'ja')), b = $('#by'), v = b.value;
  if (b.options.length !== people.length + 1) { b.length = 1; for (const p of people) b.add(new Option(p, p)); b.value = people.includes(v) ? v : '' }
  if (tab === 'stats') return stats(); if (tab !== 'list') return;
  const { c, n, h } = counts();
  $('#counts').innerHTML = [['', '全件', n], ...ST.map(s => [s, s, c[s]])].map(([k, t, m]) => `<button data-s="${k}" aria-pressed="${(f.s || '') === k && f.v !== 'hid' && f.v !== 'del'}">${t}<b>${num(m)}</b></button>`).join('') + `<button data-hid aria-pressed="${f.v === 'hid'}">うち非表示<b>${num(h)}</b></button>`;
  for (const x of $('#view').children) x.setAttribute('aria-pressed', x.dataset.v === f.v);
  const nf = ['pri', 'pref', 'ind', 'con', 'by'].filter(i => val('#' + i)).length; $('#more').textContent = '絞り込み・並び順' + (nf ? `（${nf}）` : '');
  if (!keep) page = 0; filter();
  const pages = Math.max(1, Math.ceil(hit.length / PAGE)); page = Math.min(page, pages - 1);
  const fo = document.activeElement?.dataset || {}, key = fo.open ? `#rows [data-open="${fo.open}"]` : fo.sel ? `[data-sel="${fo.sel}"]` : fo.id ? `#rows [data-do][data-id="${fo.id}"]` : '';
  $('#rows').innerHTML = onPage().map(row).join('') || '<p class="empty">条件に合う営業先はありません。「条件をクリア」で一覧に戻ります。</p>';
  if (key && !$('#dlg').open) document.querySelector(key)?.focus({ preventScroll: true });
  $('#hits').textContent = `${num(hit.length)}件`; $('#page').textContent = `${page + 1} / ${num(pages)}ページ`; $('#prev').disabled = !page; $('#next').disabled = page >= pages - 1; bulk();
};
const bulk = () => { $('#bulk').hidden = !sel.size; $('#nsel').textContent = `${num(sel.size)}件を選択中`; const a = onPage(), n = a.filter(r => sel.has(r.id)).length; $('#all').checked = n > 0 && n === a.length; $('#all').indeterminate = n > 0 && n < a.length };
const ask = t => new Promise(r => { $('#askt').textContent = t; const d = $('#ask'); d.returnValue = ''; d.onclose = () => r(d.returnValue === 'ok'); d.showModal(); $('#askno').focus() });
$('#askok').onclick = () => $('#ask').close('ok'); $('#askno').onclick = () => $('#ask').close('');
const act = async (k, ids, many) => {
  if (k === 'del' && !await ask(`${many ? `選択した${num(ids.length)}件` : `「${by.get(ids[0]).name}」`}を削除しますか？利用者全員の一覧から消えます。「削除済み」から元に戻せます。`)) return false;
  let [set, m] = { sent: [{ status: '送信済み' }, '送信済みにしました'], hide: [{ hidden: true }, '非表示にしました'], show: [{ hidden: false }, '再表示しました'], del: [{ deleted: true }, '削除しました'], rest: [{ deleted: false }, '削除から戻しました'] }[k];
  if (many && k === 'sent') { const n = ids.length; ids = ids.filter(i => stat(i) === '未送信'); if (!ids.length) { toast('未送信の営業先が選ばれていません'); return false } if (ids.length < n) m = `すでに送信済み以降の${n - ids.length}件を除いて、${m}` }
  const ok = await change(ids, set, m); if (many && ok) { sel.clear(); bulk(); draw(true) } return ok;
};

// ---- 詳細
const open = id => {
  const r = by.get(id), x = it(id), s = stat(id), no = r.p === 3, ad = r.pref + r.city + r.rest, d = $('#dlg'), i = esc(id); cur = id; if (d.contains($('#toast'))) document.body.append($('#toast'));
  d.innerHTML = `<div class="dh"><div><h2 id="dn">${esc(r.name)}</h2><small>${esc(r.ind)}　優先度 ${PN[r.p]}　${r.sc}点</small></div><button data-close>閉じる</button></div><div class="db">
${r.cap ? `<p class="warn"><b>${no ? '連絡しない先です' : '先に確認すること'}</b>：${esc(r.cap)}</p>` : ''}
<div class="links">${no ? '' : (r.tel ? `<a class="btn" href="tel:${esc(r.tel)}">電話 ${esc(r.tel)}</a>` : '') + A(r.form, '問い合わせフォーム', 'btn') + (r.mail ? `<a class="btn" href="mailto:${esc(r.mail)}">${esc(r.mail)}</a>` : '')}${A(r.url, 'サイト', 'btn')}${A(ig(r), 'Instagram', 'btn')}${A(r.lineUrl, '公式LINE', 'btn')}${A('https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(r.name + ' ' + ad), '地図', 'btn')}${r.url ? '' : A('https://www.google.com/search?q=' + encodeURIComponent(r.name + ' ' + r.pref + r.city), 'ネットで検索', 'btn')}<button data-doc="${DOC[r.ind] || '00'}">提案書を見る</button></div>
<form class="edit"><label>状況<select id="e-s">${ST.map(v => `<option${v === s ? ' selected' : ''}${no && !['未送信', '見送り'].includes(v) ? ' disabled' : ''}>${v}</option>`).join('')}</select></label><label>連絡手段<select id="e-w">${METHOD.map(v => `<option value="${v}"${v === (x.w || '') ? ' selected' : ''}>${v || '未設定'}</option>`).join('')}</select></label><label>次回予定日<input id="e-n" type="date" value="${esc(x.n || '')}"></label><label class="w">メモ（利用者全員に見えます）<textarea id="e-m" maxlength="2000">${esc(x.m || '')}</textarea></label>
<div class="w links"><button class="pri">保存する</button>${x.d ? `<button type="button" data-do="rest" data-id="${i}">削除から戻す</button>` : `<button type="button" data-do="${x.h ? 'show' : 'hide'}" data-id="${i}">${x.h ? '再表示する' : '非表示にする'}</button><button type="button" data-do="del" data-id="${i}">削除する</button>`}</div></form>
<dl class="rows">${[['送信', x.sa ? `${dt(x.sa)}　${x.sb}` : ''], ['返信', x.ra ? dt(x.ra) : ''], ['受注', x.wa ? dt(x.wa) : ''], ['住所', ad + (r.rest ? '' : '（番地は未登録）')], ['公式LINE', r.line], ['予約サイト', r.rv], ['選んだ理由', r.why], ['最初の連絡', no ? '' : r.how], ['自治体の確認日', (r.date || '').replace(/-/g, '/')], ['ID', r.id]].filter(a => a[1]).map(a => `<div><dt>${a[0]}</dt><dd>${esc(a[1])}</dd></div>`).join('')}<div><dt>出典</dt><dd>${A(/^(node|way|relation)\//.test(r.src) ? 'https://www.openstreetmap.org/' + r.src : r.src, '元のデータ')}</dd></div></dl>
${x.log?.length ? `<div><b>変更の履歴</b><ul class="log">${x.log.map(l => `<li>${dt(l[0])}　${esc(l[1])}　${esc(l[2])}</li>`).join('')}</ul></div>` : ''}</div>`;
  if (!d.open) d.showModal(); d.scrollTop = 0;
};
$('#dlg').addEventListener('close', () => { cur = null; document.body.append($('#toast')) });
$('#dlg').addEventListener('submit', async e => {
  e.preventDefault(); const id = cur, x = it(id), set = {}, b = e.target.querySelector('.pri');
  for (const [k, v, o] of [['status', val('#e-s'), x.s || '未送信'], ['method', val('#e-w'), x.w || ''], ['next', val('#e-n'), x.n || ''], ['memo', val('#e-m').trim(), x.m || '']]) if (v !== o) set[k] = v;
  if (!Object.keys(set).length) return toast('変更はありませんでした');
  b.disabled = true; const ok = await change([id], set, '保存しました'); b.disabled = false; if (ok && cur === id) $('#dlg').close();
});

// ---- 数値
const stats = () => {
  const L = leads.filter(r => !it(r.id).d), { c, n, h } = counts(), S = L.map(r => it(r.id)).filter(x => x.sa), re = S.filter(x => x.ra).length, wo = S.filter(x => x.wa).length, del = leads.length - L.length;
  const ago = d => { const t = new Date(); t.setHours(0, 0, 0, 0); t.setDate(t.getDate() - d); return +t }, since = t => S.filter(x => x.sa >= t).length;
  const days = [...Array(14)].map((_, i) => [ago(13 - i), S.filter(x => x.sa >= ago(13 - i) && x.sa < ago(12 - i)).length]), mx = Math.max(1, ...days.map(d => d[1])), base = Math.max(1, S.length);
  const tbl = (t, key, order) => {
    const m = new Map(); for (const r of L) { const k = key(r), x = it(r.id), o = m.get(k) || [0, 0, 0, 0]; o[0]++; if (x.sa) { o[1]++; if (x.ra) o[2]++; if (x.wa) o[3]++ } m.set(k, o) }
    return `<div class="panel"><h2>${t}</h2><div class="scroll"><table><tr><th></th><th>対象</th><th>送信</th><th>返信</th><th>受注</th><th>返信率</th></tr>${order.filter(k => m.has(k)).map(k => { const o = m.get(k); return `<tr><td>${esc(k)}</td>${o.map(v => `<td>${num(v)}</td>`).join('')}<td>${pct(o[2], o[1])}</td></tr>` }).join('')}</table></div></div>`;
  };
  const ppl = new Map(); for (const x of S) { const o = ppl.get(x.sb) || [0, 0, 0, 0]; o[0]++; if (x.sa >= ago(6)) o[1]++; if (x.ra) o[2]++; if (x.wa) o[3]++; ppl.set(x.sb, o) }
  $('#t-stats').innerHTML = `<div class="kpi">${[['送信（累計）', S.length, `対象の${pct(S.length, n)}`], ['未送信', c['未送信'], `対象 ${num(n)}件`], ['返信', re, `返信率 ${pct(re, S.length)}`], ['受注', wo, `受注率 ${pct(wo, S.length)}`], ['今日の送信', since(ago(0)), ''], ['直近7日の送信', since(ago(6)), '']].map(k => `<div><span>${k[0]}</span><b>${num(k[1])}</b><small>${k[2]}</small></div>`).join('')}</div>
<div class="grid"><div class="panel"><h2>現在の状況</h2>${ST.map(s => `<div class="hb"><span>${s}</span><span>${s === '未送信' || !c[s] ? '' : `<i style="width:${Math.min(100, c[s] / base * 100)}%"></i>`}</span><span>${num(c[s])}件</span></div>`).join('')}<p class="note">対象には非表示の${num(h)}件を含み、削除済みの${num(del)}件は含みません。棒の長さは、送信の累計に対する割合です。</p></div>
<div class="panel"><h2>14日間の送信数</h2><div class="days">${days.map(d => `<div><b>${d[1] || ''}</b><i style="height:${d[1] / mx * 95}px"></i><span>${md(d[0])}</span></div>`).join('')}</div></div>
<div class="panel w"><h2>送信した人別</h2>${ppl.size ? `<div class="scroll"><table><tr><th></th><th>送信</th><th>直近7日</th><th>返信</th><th>受注</th><th>返信率</th></tr>${[...ppl].sort((a, b) => b[1][0] - a[1][0]).map(([k, o]) => `<tr><td>${esc(k)}</td>${o.map(v => `<td>${num(v)}</td>`).join('')}<td>${pct(o[2], o[0])}</td></tr>`).join('')}</table></div>` : '<p>営業先を送信済みにすると、ここに集計します。</p>'}</div>
${tbl('業種別', r => r.ind, IND)}${tbl('都道府県別', r => r.pref, PREF)}${tbl('優先度別', r => PN[r.p], PN)}</div><p class="note">返信と受注は、送信した営業先のうち、その段階まで進んだ件数です。返信の後で見送りになった先も、返信に数えます。</p>`;
};

// ---- 資料
const showDoc = async id => {
  if (!docs) {
    $('#doc').textContent = '読み込んでいます'; try { docs = await api('docs') } catch { $('#doc').textContent = '資料を読み込めませんでした。もう一度「資料」を押してください。'; return }
    $('#docsel').innerHTML = `<optgroup label="業種別の提案書">${docs.proposals.map(p => `<option value="${p.id}">${esc(p.name)}</option>`).join('')}</optgroup><optgroup label="社内用"><option value="guide">運営ガイド</option><option value="forms">契約・納品の書式</option></optgroup>`;
  }
  id ||= $('#docsel').value; $('#docsel').value = id; $('#doc').innerHTML = id === 'guide' ? docs.guide : id === 'forms' ? docs.forms : docs.proposals.find(p => p.id === id).html; scrollTo(0, 0);
};
$('#docsel').onchange = () => showDoc();

// ---- 画面の切り替えと操作
const go = (t, doc) => { tab = t; for (const x of ['list', 'stats', 'docs']) $('#t-' + x).hidden = x !== t; for (const b of document.querySelectorAll('[data-tab]')) b.dataset.tab === t ? b.setAttribute('aria-current', 'page') : b.removeAttribute('aria-current'); t === 'docs' ? showDoc(doc) : draw(true); scrollTo(0, 0) };
const clear = () => { for (const i of ['q', 'pri', 'pref', 'ind', 'con', 'by']) $('#' + i).value = ''; $('#sort').value = 'score'; $('#nosent').checked = false; f.v = 'all'; f.s = null; sel.clear(); draw() };
document.addEventListener('click', async e => {
  if (e.target === $('#dlg')) return $('#dlg').close();
  const b = e.target.closest('button'); if (!b) return; const d = b.dataset;
  if (d.tab) go(d.tab); else if (d.open) open(d.open); else if ('close' in d) $('#dlg').close();
  else if (d.do) { b.disabled = true; const ok = await act(d.do, [d.id]); if (b.isConnected) b.disabled = false; if (ok && cur) $('#dlg').close() }
  else if (d.b) { if (d.b === 'none') { sel.clear(); draw(true) } else act(d.b, [...sel], true) }
  else if ('s' in d) { f.s = d.s || null; if (f.v !== 'inc') f.v = 'all'; if (f.s !== '未送信') $('#nosent').checked = false; sel.clear(); draw() }
  else if ('hid' in d) { f.v = 'hid'; f.s = null; $('#nosent').checked = false; sel.clear(); draw() }
  else if (d.v) { f.v = d.v; f.s = null; if (d.v !== 'all') $('#nosent').checked = false; sel.clear(); draw() }
  else if (d.doc) { $('#dlg').close(); go('docs', d.doc) }
  else if (d.copy) navigator.clipboard.writeText($('#' + d.copy).innerText).then(() => toast('コピーしました'), () => toast('コピーできませんでした'));
  else if (b.id === 'prev' || b.id === 'next') { page += b.id === 'next' ? 1 : -1; draw(true); $('#counts').scrollIntoView({ block: 'center' }) }
  else if (b.id === 'more') b.setAttribute('aria-expanded', b.parentNode.classList.toggle('on'));
  else if (b.id === 'clear') clear(); else if (b.id === 'csv') csv();
  else if (b.id === 'undo') { $('#toast').hidden = true; undo() }
});
document.addEventListener('change', e => {
  const t = e.target;
  if (t.dataset.sel) { t.checked ? sel.add(t.dataset.sel) : sel.delete(t.dataset.sel); bulk() }
  else if (t.id === 'all') { for (const r of onPage()) t.checked ? sel.add(r.id) : sel.delete(r.id); draw(true) }
  else if (['pri', 'pref', 'ind', 'con', 'by', 'sort', 'nosent'].includes(t.id)) { if (t.id === 'nosent' && t.checked && f.s !== '未送信') f.s = null; sel.clear(); draw() }
});
let qt; $('#q').addEventListener('input', () => { clearTimeout(qt); qt = setTimeout(() => { sel.clear(); draw() }, 200) });
const csv = () => {
  const q = v => { v = String(v ?? ''); if (/^[=+\-@\t]/.test(v)) v = "'" + v; return '"' + v.replace(/"/g, '""') + '"' }, t = x => x ? ymd(x) : '';
  const rows = [['ID', '営業先名', '業種', '優先度', '点数', '都道府県', '市区町村', '番地', '電話', 'メール', 'フォーム', 'サイト', '状況', '送信日', '送信者', '返信日', '受注日', '連絡手段', '次回予定日', 'メモ', '表示', '最終更新者', '最終更新日'],
    ...hit.map(r => { const x = it(r.id); return [r.id, r.name, r.ind, PN[r.p], r.sc, r.pref, r.city, r.rest, r.tel, r.mail, r.form, r.url, stat(r.id), t(x.sa), x.sb, t(x.ra), t(x.wa), x.w, x.n, x.m, x.d ? '削除済み' : x.h ? '非表示' : '', x.by, t(x.at)] })];
  const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob(['﻿' + rows.map(r => r.map(q).join(',')).join('\r\n')], { type: 'text/csv' })); a.download = `営業先_${ymd(Date.now())}.csv`; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 5000); toast(`表示中の条件に合う${num(hit.length)}件を書き出しました`);
};

// ---- 開始
// 担当者名は、この端末に覚えておく
try { $('#name').value = localStorage.getItem('sales-name') || '' } catch {}
$('#name').addEventListener('change', e => { try { localStorage.setItem('sales-name', e.target.value.trim()) } catch {} });
const begin = async () => {
  $('#rows').innerHTML = '<p class="empty">営業先を読み込んでいます</p>';
  const d = await api('state?since=0'); merge(d);
  if (!leads.length) {
    try { leads = (await api('leads')).map(a => { const o = {}; K.forEach((k, i) => o[k] = a[i]); o.key = norm(o.name + o.pref + o.city + o.rest + o.tel + o.id); return o }) }
    catch { $('#rows').innerHTML = '<p class="empty">営業先を読み込めませんでした。ページを開き直してください。</p>'; sync('読み込みエラー', true); return }
    by = new Map(leads.map(r => [r.id, r]));
  }
  sync('同期済み ' + hm(Date.now())); go(tab); loop();
};
for (const [s, a] of [['#pref', PREF], ['#ind', IND]]) for (const x of a) $(s).add(new Option(x, x));
begin().catch(() => { $('#rows').innerHTML = '<p class="empty">データを読み込めませんでした。時間をおいて、ページを開き直してください。</p>'; sync('読み込みエラー', true) });
