// 営業管理アプリのAPI本体。保存先(store)は呼び出し側から受け取る。ログインはなく、URLを知っている人は誰でも閲覧・変更できる
import { createHash } from 'node:crypto';
import { gunzipSync } from 'node:zlib';
import leadsGz from '../data/leads.mjs';
import docsGz from '../data/docs.mjs';

const KEY = 'state', MAX_IDS = 500;
export const STATUS = ['未送信', '送信済み', '返信あり', '商談中', '受注', '見送り'];
const METHOD = ['', 'フォーム', 'メール', 'DM', '電話', '郵送', '訪問'];
const leadsBuf = Buffer.from(leadsGz, 'base64'), docsBuf = Buffer.from(docsGz, 'base64');
const tag = b => '"' + createHash('sha256').update(b).digest('hex').slice(0, 20) + '"';
const leadsTag = tag(leadsBuf), docsTag = tag(docsBuf);
let index; // id → 営業お断りか
const leads = () => index ??= new Map(JSON.parse(gunzipSync(leadsBuf)).map(r => [r[0], r[1] === 3]));

const json = (body, status = 200, headers = {}) => new Response(JSON.stringify(body), { status, headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'private, no-store', ...headers } });
const wait = ms => new Promise(r => setTimeout(r, ms));
const text = (v, n) => String(v ?? '').replace(/[\u0000-\u0009\u000b-\u001f]/g, '').trim().slice(0, n);
const today = () => new Date(Date.now() + 9 * 36e5).toISOString().slice(0, 10);

const load = async store => {
  const r = await store.getWithMetadata(KEY, { type: 'json', consistency: 'strong' });
  return r ? { state: r.data, etag: r.etag } : { state: { rev: 0, items: {} }, etag: null };
};
// 同時に保存されても上書きで消えないよう、読んだ時点から変わっていなければ書く。変わっていれば読み直す
const update = async (store, fn) => {
  for (let i = 0; i < 12; i++) {
    const { state, etag } = await load(store), before = state.day;
    const result = fn(state); if (!result.changed) return { state, ...result };
    if (etag && before !== today()) { // 1日1回、変更前の状態を控えておく
      const { state: old } = await load(store);
      await store.setJSON('backup/' + today(), old, { onlyIfNew: true });
    }
    state.day = today();
    const w = await store.setJSON(KEY, state, etag ? { onlyIfMatch: etag } : { onlyIfNew: true });
    if (w.modified) return { state, ...result };
    await wait(30 + Math.random() * 90 * (i + 1));
  }
  throw new Error('busy');
};
const CORE = ['s', 'sa', 'sb', 'ra', 'wa', 'h', 'd', 'm', 'n', 'w'];
const setStatus = (it, s, now, who) => {
  const i = STATUS.indexOf(s); it.s = s;
  if (i === 0) { for (const k of ['sa', 'sb', 'ra', 'wa']) delete it[k]; return }
  if (i === 5) return; // 見送りは、それまでの送信・返信の記録を残す
  if (!it.sa) { it.sa = now; it.sb = who }
  if (i >= 2) it.ra ||= now; else delete it.ra;
  if (i === 4) it.wa ||= now; else delete it.wa;
};

const change = (body, who) => state => {
  const ids = [...new Set(Array.isArray(body.ids) ? body.ids : [])], set = body.set || {}, base = body.base || {}, now = Date.now();
  const conflicts = [], blocked = [], done = []; const rev = state.rev + 1;
  for (const id of ids) {
    const old = state.items[id] || {}, it = { ...old };
    if ((old.r || 0) > (Number(base[id]) || 0)) { conflicts.push(id); continue }
    const label = [];
    if (body.undo) { if (!old.u) continue; for (const k of CORE) { delete it[k]; if (k in old.u) it[k] = old.u[k] } delete it.u; label.push('取り消し') }
    else {
      if (set.status !== undefined && set.status !== (old.s || '未送信')) {
        if (leads().get(id) && !['未送信', '見送り'].includes(set.status)) { blocked.push(id); continue }
        setStatus(it, set.status, now, who); label.push(set.status);
      }
      if (set.hidden !== undefined && !!set.hidden !== !!old.h) { set.hidden ? it.h = 1 : delete it.h; label.push(set.hidden ? '非表示' : '再表示') }
      if (set.deleted !== undefined && !!set.deleted !== !!old.d) { set.deleted ? it.d = 1 : delete it.d; label.push(set.deleted ? '削除' : '削除から復元') }
      for (const [k, f, max, n] of [['m', 'memo', 2000, 'メモ'], ['n', 'next', 10, '次回予定'], ['w', 'method', 10, '連絡手段']]) if (set[f] !== undefined) {
        const v = text(set[f], max); if (v !== (old[k] || '')) { v ? it[k] = v : delete it[k]; label.push(n + (v ? 'を更新' : 'を消去')) }
      }
      if (!label.length) continue;
      it.u = Object.fromEntries(CORE.filter(k => k in old).map(k => [k, old[k]]));
    }
    it.by = who; it.at = now; it.r = rev; it.log = [[now, who, label.join('・')], ...(old.log || [])].slice(0, 12);
    state.items[id] = it; done.push(id);
  }
  if (done.length) state.rev = rev;
  return { changed: done.length > 0, conflicts, blocked, done };
};
const delta = (state, since) => {
  if (since > state.rev) since = 0;
  const items = {}; for (const [k, v] of Object.entries(state.items)) if (v.r > since) { const { u, ...x } = v; items[k] = u ? { ...x, un: 1 } : x }
  return { rev: state.rev, full: since === 0, items };
};

export const handle = async (req, { store }) => {
  const url = new URL(req.url), path = url.pathname.replace(/^\/api\//, '').replace(/\/$/, '');
  try {
    if (req.method === 'POST') {
      const o = req.headers.get('origin'); if (o && new URL(o).host !== (req.headers.get('x-forwarded-host') || req.headers.get('host') || url.host)) return json({ error: 'origin' }, 403);
      if (!/^application\/json/.test(req.headers.get('content-type') || '')) return json({ error: 'type' }, 415);
    }
    if (path === 'leads' || path === 'docs') {
      const [b, t] = path === 'leads' ? [leadsBuf, leadsTag] : [docsBuf, docsTag], h = { etag: t, 'cache-control': 'private, no-cache' };
      if ((req.headers.get('if-none-match') || '').replace(/^W\//, '') === t) return new Response(null, { status: 304, headers: h });
      return new Response(b, { headers: { ...h, 'content-type': 'application/octet-stream' } });
    }
    if (path === 'state' && req.method === 'GET') { const { state } = await load(store); return json(delta(state, Number(url.searchParams.get('since')) || 0)) }
    if (path === 'change' && req.method === 'POST') {
      const b = await req.json().catch(() => null), s = b?.set || {};
      if (!b || !Array.isArray(b.ids) || !b.ids.length || b.ids.length > MAX_IDS) return json({ error: 'input', message: `一度に変更できるのは${MAX_IDS}件までです。` }, 400);
      if (b.ids.some(i => !leads().has(i)) || (s.status !== undefined && !STATUS.includes(s.status)) || (s.method !== undefined && !METHOD.includes(s.method)) || (s.next && !/^\d{4}-\d\d-\d\d$/.test(s.next))) return json({ error: 'input', message: '入力の形式が正しくありません。' }, 400);
      const r = await update(store, change(b, text(b.who, 20).replace(/\n/g, ' ') || '未入力'));
      return json({ ...delta(r.state, Number(b.since) || 0), done: r.done, conflicts: r.conflicts, blocked: r.blocked });
    }
    return json({ error: 'notfound' }, 404);
  } catch (e) {
    if (e.message === 'busy') return json({ error: 'busy', message: 'ほかの人の保存と重なりました。もう一度お試しください。' }, 409);
    console.error(e); return json({ error: 'server', message: '保存先につながりませんでした。時間をおいてお試しください。' }, 500);
  }
};
