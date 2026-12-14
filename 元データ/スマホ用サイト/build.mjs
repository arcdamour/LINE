// スマホ用サイトを作り直します: node build.mjs
// 提案書・ガイド・書式の内容は、1つ上のフォルダーの元データから取り込みます
import fs from 'fs';import path from 'path';import {fileURLToPath,pathToFileURL} from 'url';
const here=path.dirname(fileURLToPath(import.meta.url)),up=path.join(here,'..'),url=f=>pathToFileURL(path.join(up,f)).href;
const {ic}=await import(url('design.mjs'));await import(url('pages.mjs'));const {list}=await import(url('industries.mjs'));
let src=fs.readFileSync(path.join(up,'build.mjs'),'utf8').split('const here=')[0].replace(/from '\.\/(\w+\.mjs)'/g,(m,f)=>`from '${url(f)}'`)+'\nexport{guide,forms,info};';
const tmp=path.join(here,'_tmp.mjs');fs.writeFileSync(tmp,src);const {guide,forms,info}=await import(pathToFileURL(tmp).href);fs.unlinkSync(tmp);
const meta=JSON.parse(fs.readFileSync(path.join(here,'meta.json'),'utf8'));

// ---- ガイドと書式（PDFの本文をそのまま使う）
const clean=(h,box)=>{h=h.replace(/ style="[^"]*"/g,'').replace(/<br>(?=[^<]*<\/h2>)/g,'').replace(/<table class="[^"]*">/g,'<table>').replace(/<table>/g,'<table class="T">');
 h=h.replace(/<table class="T"><thead>([\s\S]*?)<\/thead><tbody>([\s\S]*?)<\/tbody><\/table>/g,(m,a,b)=>{const H=[...a.matchAll(/<th>(.*?)<\/th>/g)].map(x=>x[1]);return '<div class="cards">'+[...b.matchAll(/<tr>([\s\S]*?)<\/tr>/g)].map(r=>{const c=[...r[1].matchAll(/<t[hd]>([\s\S]*?)<\/t[hd]>/g)].map(x=>x[1]);return `<div class="card"><h4>${c[0]}</h4><dl>${c.slice(1).map((v,i)=>`<dt>${H[i+1]}</dt><dd>${v.trim()||'<i></i>'}</dd>`).join('')}</dl></div>`}).join('')+'</div>'});
 h=h.replace(/<table class="T"><tbody>([\s\S]*?)<\/tbody><\/table>/g,(m,b)=>'<dl class="rows">'+[...b.matchAll(/<tr><th>([\s\S]*?)<\/th><td>([\s\S]*?)<\/td><\/tr>/g)].map(c=>`<div><dt>${c[1]}</dt><dd>${c[2].trim()||'<i></i>'}</dd></div>`).join('')+'</dl>');
 h=h.replace(/(https:\/\/[^\s<]+)/g,'<a href="$1">$1</a>');
 if(box)h=h.replace(/<ul class="chk">([\s\S]*?)<\/ul>/g,(m,b)=>`<div class="chk">${[...b.matchAll(/<li>([\s\S]*?)<\/li>/g)].map(x=>`<label><input type="checkbox" id="k${++kid}"><span>${x[1]}</span></label>`).join('')}</div>`);return h};
let kid=0;const ttl=h=>h.match(/<h2[^>]*>([\s\S]*?)<\/h2>/)[1].replace(/<[^>]+>/g,'');
const G=guide.filter(p=>!p.c),short=['方針と調査','業種の使い分け','価格と時間','60日計画','営業の進め方','デモの構成','リスクと出典'];
const part=(p,id,box)=>`<section class="sheet" id="${id}">${clean(p.b,box)}</section>`;
const chips=(a,pre)=>`<nav class="chips" aria-label="目次">${a.map((t,i)=>`<button type="button" data-to="${pre}${i}">${t}</button>`).join('')}</nav>`;
const fshort=['ヒアリング','お申込書','契約条件','モニター','公開前の確認'];
let gh=G.map((p,i)=>part(p,'g'+i)).join('').replace('次ページ参照','「業種の使い分け」を参照');
gh=gh.replace('<div class="script">','<div class="script" id="script">').replace(/(<div class="script" id="script">[\s\S]*?<\/div>)/,'$1<button type="button" class="btn ghost" data-copy="script">この文章をコピー</button>');

// ---- 提案書
const pn=Object.fromEntries(list.map(d=>[d.id,d.name]));
const prop=d=>{const go=i=>`<span class="go">${d.steps[i][3]||d.go}</span>`,[a,b,c]=d.days,n=u=>Math.ceil(u/d.unit).toLocaleString(),per=d.per||['のべ ','人','月に ','人'],bub=t=>`<div class="bub">${t}</div>`,li=x=>`<li>${ic('ok')}<span>${x}</span></li>`;
 const menu=d.menu.map((m,i)=>`<div${i?'':' class="m"'}>${ic(m[0])}${m[1]}</div>`).join('');
 return `<article class="prop" id="p${d.id}" hidden>
<header class="phero"><button type="button" class="back" data-go="docs">提案書の一覧へ</button><p class="tag">${d.name}のための公式LINEづくり</p><h2>${d.h1[0]}<br>${d.h1[1]}</h2><p>${d.sub.replace('<br>','')}</p>
<div class="phone"><b>${d.shop}</b><div class="talk"><small>友だち追加から${b}日後</small>${bub('こんにちは。<br>'+d.shop+'です。')}${bub(d.steps[1][2]+go(1))}</div><div class="menu">${menu}</div></div><small>画面は標準構築の例です</small></header>
<section class="sheet"><h2>${d.h2.join('')}</h2><ul class="wor">${d.wor.map(w=>`<li>${w}</li>`).join('')}</ul><p>${d.why[0]}<mark>${d.why[1]}</mark>だけかもしれません。</p>
<h3>今は</h3><ol class="lane">${d.now.map(x=>`<li${/連絡できない/.test(x)?' class="gap"':''}>${x.replace(/<br>/g,'')}</li>`).join('')}</ol><h3>LINEでつながると</h3><ol class="lane on">${d.after.map(x=>`<li>${x.replace(/<br>/g,'')}</li>`).join('')}</ol>
<div class="box"><h3>${d.band[0].replace('<br>','')}</h3><p>${d.band[1]}</p></div></section>
<section class="sheet"><h2>${d.h3.join('')}</h2><p>友だち追加の日から数えて、3回のメッセージが自動で届きます。文面は、${d.own||d.s}らしい言葉でお作りします。</p>
<ol class="steps">${[[d.first.replace(/<br>/g,''),'「LINEでつながりませんか」',d.show||'QRコード入りのPOPを見せるだけ。追加するとすぐに、お礼のメッセージが届きます。','友だち追加ありがとうございます。ご質問もこちらからどうぞ。'],[a+'日後',...d.steps[0].slice(0,3)],[b+'日後',d.steps[1][0],d.steps[1][1],d.steps[1][2]+go(1)],[c+'日後',d.steps[2][0],d.steps[2][1],d.steps[2][2]+go(2)]].map(r=>`<li><b>${r[0]}</b><h3>${r[1]}</h3><p>${r[2]}</p>${bub(r[3])}</li>`).join('')}</ol>
<p class="note">標準構築の内容です。自動メッセージは、友だち追加のあと1回限りの流れです。それ以降は、季節のご案内などの配信で声をかけます。すでに友だちの方には、配信でご案内します。</p></section>
<section class="sheet"><h2>すぐに使える状態で、まるごとお渡しします</h2><ul class="icons">${[['cal','迷わず進めるメニュー',`今お使いの${d.last}へ、ワンタップでご案内。`],['msg','3通の自動メッセージ',`お礼から${d.goal}のご案内まで、文面もお作りします。`],['yn','よくある質問への自動返信','営業時間や場所など、10件まで設定します。'],[d.m3?'tic':'book',d.coupon.t,d.coupon.p],['pop',d.place+'で使えるPOP','印刷して置くだけのデータをお渡しします。'],['edu','操作説明と30日間のサポート','公開後のご質問にもお答えします。']].map(r=>`<li>${ic(r[0])}<div><h3>${r[1]}</h3><p>${r[2]}</p></div></li>`).join('')}</ul><p class="note">標準構築の内容です。画面とデザインはイメージで、内容はご相談のうえ決めます。${d.rule||''}</p></section>
<section class="sheet" data-price><h2>料金は、はじめから決まっています</h2><p>追加が必要なときは、必ず先にお見積もり。知らないうちに増えることはありません。</p>
<div class="plan"><h3>ライト構築</h3><p>まずは${d.goal}の入口を整えたい方に</p><b class="pr">98,000<small>円</small></b><p class="note">税別（税込107,800円）・公開まで約2週間</p><ul class="ok">${['初期設定とあいさつ文','メニュー画像 1種',d.last+'へのご案内','自動返信 5件まで','店頭・受付用のPOPデータ','操作説明 30分','公開後の質問対応 7日間'].map(li).join('')}</ul></div>
<div class="plan best"><em>おすすめ</em><h3>標準構築</h3><p>${d.goal}につながる流れまで作りたい方に</p><b class="pr">198,000<small>円</small></b><p class="note">税別（税込217,800円）・公開まで約30日</p><ul class="ok">${['<b>ライト構築の内容すべて</b>','<b>自動メッセージ 3通</b>',`<b>${d.coupon.plan}</b>`,'季節用のメニュー画像（計2種）','自動返信を 10件までに','操作説明を 60分に','公開後の質問対応を 30日間に'].map(li).join('')}</ul></div>
<div class="plan"><h3>公開後もおまかせ 月額運用</h3><p>ご希望の方のみ</p><b class="pr">29,800<small>円／月</small></b><p class="note">税別（税込32,780円）・別途、LINEの利用料 月0円〜</p><ul class="ok">${['月2回の配信を、文面から設定まで代行','月1回、結果のご報告と改善のご提案','平日の質問対応、季節のメニュー画像の差し替え','最低3か月。以降は1か月前のご連絡で解約できます'].map(li).join('')}</ul></div>
<div class="box">${d.unit?`<h3>${d.calcT||'何人の再来店で、費用と同じ売上になる？'}</h3><dl class="two"><div><dt>標準構築</dt><dd>${per[0]}${n(198000)}${per[1]}</dd></div><div><dt>月額運用</dt><dd>${per[2]}${n(29800)}${per[3]}</dd></div></dl><p class="note">${d.ul}（税別）と仮定した目安です。原価やLINEの利用料は含みません。成果はお約束できません。</p>`:'<h3>公開前に、医院の確認を必ずいただきます</h3><p>治療の効果をうたう表現、体験談、割引の強調は使いません。予約や受付のご案内を中心に、患者さまに役立つ内容をお届けします。</p>'}</div>
<p class="note">修正は、どちらのプランも2回までです。POPの印刷費、写真撮影、予約システムの新規導入、外部ツールの設定は含みません。</p></section>
<section class="sheet"><h2>標準構築は、約30日で公開</h2><ol class="weeks">${[['1週目','お話を伺う','オンラインで60分ほど'],['2週目','文面のご提案','構成と文面をお見せします'],['3週目','画面のご確認','実際の画面でお試しください'],['4週目','操作説明','使い方をお伝えします'],['公開','スタート','30日間、ご質問に対応']].map(r=>`<li><b>${r[0]}</b><div><h3>${r[1]}</h3><p>${r[2]}</p></div></li>`).join('')}</ol>
<h3>ご用意いただくもの</h3><p>ロゴ、写真、料金表、${d.last}のURLなど。そろっていなくても大丈夫です。足りないものは一緒に確認します。</p><h3>お支払い</h3><p>着手時に半額、公開前に残りの半額。途中でおやめになる場合は、進んだ分だけを精算し、差額をお返しします。</p></section>
<section class="sheet"><h2>はじめての方にも、安心していただくために</h2><ul class="icons">${[['me','同じ担当者が最後まで','打ち合わせから制作、公開後の質問対応まで、1人の担当者が責任を持って行います。'],['key',`アカウントは${d.own||d.s}のもの`,'友だちもデータも、お手元に残ります。運用をやめても、そのままお使いいただけます。'],['link',d.link.t,d.link.p],['yen','追加料金は必ず事前に','金額と納期をお伝えし、ご了承いただくまで作業を始めません。'],['msg','難しい言葉を使わない','専門用語は使わず、画面を見ながらご説明します。'],['cal','数字で振り返る',`友だち数やLINEからの${d.goal}数の見方をお伝えします。`]].map(r=>`<li>${ic(r[0])}<div><h3>${r[1]}</h3><p>${r[2]}</p></div></li>`).join('')}</ul></section>
<section class="sheet"><h2>お申し込みの前に、気になること</h2><dl class="qa">${[[`本当に${d.goal}は増えますか？`,`増加をお約束することはできません。${d.c}の層や、友だち追加のご案内によって変わるためです。公開前後の数字を比べ、改善できる形でお渡しします。`],['友だちになってもらえるか不安です。',`${d.place}で使えるPOPと、お声がけの例をご用意します。「次のご連絡が簡単になりますよ」と添えるのがコツです。`],[`${d.c}に、しつこいと思われませんか？`,`標準構築の自動メッセージは、${c}日間で3通です。売り込みに偏らない文面にし、回数も調整できます。`],d.q4,['今の公式LINEや予約システムは使えますか？',`どちらもそのまま使えます。${d.last}のURLがあれば、メニューからご案内できます。自動での連携ができるかは、お申し込み前に確認します。`],['自分で作るのと、何が違いますか？','設定だけなら、ご自身でもできます。お任せいただくのは、文面、デザイン、配信の流れを考えて形にする時間です。']].map(q=>`<dt>${q[0]}</dt><dd>${q[1]}</dd>`).join('')}</dl>
<h3>LINEの利用料は、0円から始められます</h3><p>構築費とは別に、LINEへ直接お支払いいただく料金です。</p><dl class="rows"><div><dt>0円</dt><dd>月200通まで。月2回の配信だけなら約100人</dd></div><div><dt>5,000円</dt><dd>月5,000通まで。同じく約2,500人</dd></div><div><dt>15,000円</dt><dd>月30,000通まで。同じく約15,000人</dd></div></dl><p class="note">2026年12月時点の月額（税別）。自動メッセージも通数に含むため、配信できる人数は目安より少なくなります。1対1のトークと自動返信は含みません。</p></section>
${info.name?`<section class="sheet"><h2>ご相談・お申し込み</h2><dl class="rows"><div><dt>屋号・担当</dt><dd>${info.name}</dd></div><div><dt>所在地</dt><dd>${info.addr}</dd></div><div><dt>電話</dt><dd>${info.tel}</dd></div><div><dt>メール・LINE</dt><dd>${info.mail}</dd></div></dl></section>`:''}
<p class="law">LINEはLINEヤフー株式会社の、QRコードは株式会社デンソーウェーブの商標または登録商標です。本サービスは両社が提供するものではありません。</p></article>`};

let h=fs.readFileSync(path.join(here,'template.html'),'utf8');const put=(k,v)=>{if(!h.includes(`{{${k}}}`))throw new Error(k);h=h.split(`{{${k}}}`).join(v)};
const f=n=>(n||0).toLocaleString();
put('GUIDE',chips(short,'g')+gh);put('FORMS',chips(fshort,'f')+forms.map((p,i)=>part(p,'f'+i,1)).join(''));
put('DOCS',list.map(d=>`<button type="button" class="doc" data-go="doc-${d.id}"><span>${ic(d.icon)}</span><b>${d.id=='00'?'総合版（全業種）':d.name}</b><small>${d.h1.join('')}</small></button>`).join(''));
put('PROPS',list.map(prop).join(''));put('N',f(meta.n));put('A',f(meta.c.A));put('B',f(meta.c.B));put('C',f(meta.c.C));put('X',f(meta.c['除外']));put('PICK',JSON.stringify(meta.pick));put('GOV',meta.gov.join('、'));
for(const k of ['cal','pin','tel','msg','link','book','key','house','star','ok','cut'])h=h.split(`{{i:${k}}}`).join(ic(k));
fs.writeFileSync(path.join(here,'公開用','index.html'),h);console.log('index.html',h.length,'未置換',(h.match(/\{\{[^}]*\}\}/g)||[]).length,'undefined',(h.match(/>[^<]*undefined[^<]*</g)||[]).length);

// 1ファイルだけで動く版（データ入り）
const J=f=>fs.readFileSync(path.join(here,'公開用',f),'utf8').replace(/</g,'\\u003c');const cut=h.lastIndexOf('<script>');
fs.writeFileSync(path.join(up,'..','05_営業ノート_スマホ用.html'),h.slice(0,cut)+'<script>window.DATA={"ab.json":'+J('ab.json')+',"c.json":'+J('c.json')+'}</script>\n'+h.slice(cut));
