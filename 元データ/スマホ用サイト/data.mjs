// 営業先データを、スマホ用の軽い形に変換します: node data.mjs <scored.json>
import fs from 'fs';
const D=JSON.parse(fs.readFileSync(process.argv[2]));const s=(v,p)=>v&&v.startsWith(p)?v.slice(p.length):v||'';
const row=r=>[r.id,{A:0,B:1,C:2,除外:3}[r.pri],r.score,r.name,r.ind,r.pref,r.city,r.rest||'',r.tel||'',r.mail||'',/^https?:/.test(r.form)?r.form:'',r.url||'',s((r.ig||'').replace(/^https?:\/\/(www\.|m\.)?instagram\.com\//i,'@'),''),/^https?:/.test(r.lineUrl)?r.lineUrl:'',r.line,r.rv||'',r.why||'',r.cap||'',r.how,r.fresh||r.op?1:0,r.date||'',r.kind,s(r.srcUrl,'https://www.openstreetmap.org/')];
const out=(f,a)=>fs.writeFileSync('公開用/'+f,'[\n'+a.map(r=>JSON.stringify(row(r))).join(',\n')+'\n]');
out('ab.json',D.filter(r=>'AB'.includes(r.pri)));out('c.json',D.filter(r=>!'AB'.includes(r.pri)));
const A=D.filter(r=>r.pri=='A'),pick=[];const q=(fn,n)=>A.filter(r=>!pick.includes(r)&&fn(r)).slice(0,n).forEach(r=>pick.push(r));q(r=>r.grade=='高',50);q(r=>r.ind=='飲食店',25);q(r=>!['飲食店','カフェ'].includes(r.ind)&&r.grade!='高',25);q(r=>1,100-pick.length);
const c={};for(const r of D)c[r.pri]=(c[r.pri]||0)+1;fs.writeFileSync('meta.json',JSON.stringify({n:D.length,c,pick:pick.map(r=>r.id),gov:[...new Set(D.flatMap(r=>r.src.split('＋')))].filter(x=>x!='OpenStreetMap')}));console.log(D.length,c,pick.length);
