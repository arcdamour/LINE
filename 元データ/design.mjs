// 3つのPDFで共通のデザイン
export const C={ink:'#33303a',coral:'#f0594a',deep:'#d23f31',tint:'#fff1ed',pink:'#ffddd5',yel:'#ffd84f',teal:'#1f8f7a'};
export const css=`@page{size:210mm 297mm;margin:0}*{box-sizing:border-box}html,body{margin:0;background:#fff}
body{font:500 10.5pt/1.75 "Noto Sans JP",sans-serif;color:${C.ink};-webkit-print-color-adjust:exact;print-color-adjust:exact;line-break:strict;word-break:auto-phrase;text-wrap:pretty}h1,h2,h3,b,.tag{font-feature-settings:"palt"}h1,h2,h3,.lead{word-break:auto-phrase}
.page{width:210mm;height:297mm;padding:17mm 16mm 18mm;position:relative;overflow:hidden;break-after:page;background:#fff}.page:last-child{break-after:auto}.tintbg{background:${C.tint}}
h1,h2,h3,p,ul,ol,dl,dd,figure{margin:0}ul,ol{padding:0}svg{display:block}
.foot{position:absolute;left:16mm;right:16mm;bottom:8mm;display:flex;justify-content:space-between;font-size:8pt;color:#77717f}
h2{font-size:25pt;font-weight:900;line-height:1.4;letter-spacing:.01em}h2 em,h1 em{font-style:normal;color:${C.deep}}
.lead{font-size:12pt;line-height:1.8;margin-top:4mm}.mark{background:linear-gradient(transparent 62%,${C.yel} 62%);font-weight:700}
.note{font-size:9pt;line-height:1.7;color:#4d4854;font-weight:400}
.ic{width:1em;height:1em;fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}
.phone{width:22em;background:${C.ink};border-radius:2.9em;padding:.6em;line-height:1.55;font-weight:500}
.phone .in{background:#e3f1f6;border-radius:2.35em;overflow:hidden;display:flex;flex-direction:column;height:100%}
.phone .top{background:#fff;font-weight:700;text-align:center;padding:1em 0 .7em}.phone .talk{flex:1;padding:.9em}
.bub{background:#fff;border-radius:1.1em;border-top-left-radius:.25em;padding:.75em 1em;margin:0 1.6em .8em 0}
.bub .go{display:block;background:${C.coral};color:#fff;text-align:center;border-radius:.6em;font-weight:700;margin-top:.55em;padding:.35em}
.me{background:#ffe9a3;border-radius:1.1em;border-top-right-radius:.25em;padding:.6em 1em;margin:0 0 .8em auto;width:fit-content}
.time{text-align:center;font-size:.85em;color:#5c6b72;margin-bottom:.6em}
.menu{display:grid;grid-template-columns:repeat(3,1fr);gap:.18em;background:#fff;padding-top:.18em}
.menu div{background:${C.pink};font-weight:700;text-align:center;padding:.85em 0 .7em}.menu .ic{font-size:2em;margin:0 auto .12em;color:${C.deep}}
.menu .m{background:${C.coral};color:#fff}.menu .m .ic{color:#fff}`;
export const P={
cal:'<rect x="3" y="5" width="18" height="16" rx="2.5"/><path d="M3 10h18M8 2.5v5M16 2.5v5M8.5 15.5l2.3 2.2 4.5-4.4"/>',
yen:'<circle cx="12" cy="12" r="9.3"/><path d="M8.3 7l3.7 5 3.7-5M12 12v5.5M8.8 12.6h6.4M8.8 15h6.4"/>',
cut:'<circle cx="6" cy="6.5" r="3"/><circle cx="6" cy="17.5" r="3"/><path d="M8.6 8.2L21 17.5M8.6 15.8L21 6.5"/>',
tic:'<path d="M3 6.5h18v3.6a2 2 0 0 0 0 3.8v3.6H3v-3.6a2 2 0 0 0 0-3.8zM14.5 7.5v1.5M14.5 11.3v1.5M14.5 15v1.5"/>',
pin:'<path d="M12 21.5s7-6.3 7-12a7 7 0 1 0-14 0c0 5.7 7 12 7 12z"/><circle cx="12" cy="9.5" r="2.5"/>',
msg:'<path d="M4 4h16a1.5 1.5 0 0 1 1.5 1.5v10A1.5 1.5 0 0 1 20 17h-8l-5 4v-4H4a1.5 1.5 0 0 1-1.5-1.5v-10A1.5 1.5 0 0 1 4 4zM7.5 9h9M7.5 12.5h6"/>',
ok:'<path d="M4.5 12.8l5 4.9L19.5 7"/>',
tel:'<path d="M5 3h4l1.7 5-2.4 1.8a13 13 0 0 0 5.9 5.9L16 13.3l5 1.7v4a2 2 0 0 1-2.2 2A17 17 0 0 1 3 5.2 2 2 0 0 1 5 3z"/>',
yn:'<circle cx="12" cy="12" r="9.3"/><path d="M9.3 9.5a2.8 2.8 0 1 1 4.6 2.1c-1 .8-1.9 1.2-1.9 2.6M12 17.3v.1"/>',
door:'<path d="M5 21V4.5A1.5 1.5 0 0 1 6.5 3h11A1.5 1.5 0 0 1 19 4.500V21M2.500 21h19M15 12v1.500"/>',
off:'<path d="M6 10a6 6 0 0 1 12 0c0 6 2.500 7 2.500 7h-17S6 16 6 10zM10 20.500h4M3.500 3l17 18"/>',
pop:'<path d="M5 3h14v14H5zM9 21l3-4 3 4M8.500 7.500h7M8.500 11.500h4"/>',
edu:'<rect x="3" y="4" width="18" height="12.500" rx="2"/><path d="M8 21h8M12 16.500V21M10.500 8l4 2.300-4 2.300z"/>',
me:'<circle cx="12" cy="8" r="4.300"/><path d="M3.800 21a8.200 8.200 0 0 1 16.400 0"/>',
key:'<circle cx="7.500" cy="14.500" r="4.500"/><path d="M11 11.200L20.500 3M16 7l3 3"/>',
link:'<path d="M9.500 14.500l5-5M8 11l-3 3a3.900 3.900 0 0 0 5.500 5.500l3-3M16 13l3-3a3.900 3.900 0 0 0-5.500-5.500l-3 3"/>'};
export const ic=(n,s='')=>`<svg class="ic" viewBox="0 0 24 24" style="${s}">${P[n]}</svg>`;
const menu=`<div class="menu"><div class="m">${ic('cal')}予約する</div><div>${ic('yen')}料金</div><div>${ic('cut')}スタイル</div><div>${ic('tic')}クーポン</div><div>${ic('pin')}アクセス</div><div>${ic('msg')}相談する</div></div>`;
export const phone=(size,h,msgs)=>`<div class="phone" style="font-size:${size};height:${h}em"><div class="in"><div class="top">サンプル美容室</div><div class="talk">${msgs}</div>${menu}</div></div>`;
// 美容室のイラスト
export const chair=(st="")=>`<svg viewBox="0 0 108 110" style="${st}"><circle cx="52" cy="50" r="48" fill="${C.yel}"/><g transform="translate(-45 -22)"><path d="M72 72q0-7 7-7h12q7 0 7 7l-2 25H74z" fill="${C.coral}"/><path d="M67.500 98V85M101.500 98V85" stroke="${C.ink}" stroke-width="3"/><path d="M64 85h9M96 85h9" stroke="${C.ink}" stroke-width="4" stroke-linecap="round"/><rect x="65" y="96" width="39" height="10" rx="5" fill="${C.deep}"/><path d="M84.500 106v19" stroke="${C.ink}" stroke-width="4"/><rect x="69" y="124" width="31" height="4" rx="2" fill="${C.ink}"/></g><g transform="translate(-101 -22)"><path d="M188 106c-2-22-14-26-19-27 0 12 6 22 19 27zM188 106c0-28 8-38 12-42 5 16 1 32-12 42zM187 106c-5-28-2-42-8-52-9 14-6 38 8 52z" fill="${C.teal}"/><path d="M176 105h23l-3 23h-17z" fill="#fff" stroke="${C.ink}" stroke-width="1.500"/></g></svg>`;
export const salon=(st='',plant=true)=>`<svg viewBox="0 0 210 150" style="${st}"><circle cx="128" cy="66" r="64" fill="${C.yel}"/><rect y="128" width="210" height="22" fill="#fff"/>
<path d="M16 110V52a24 24 0 0 1 48 0v58z" fill="#fff" stroke="${C.coral}" stroke-width="3"/><path d="M25 92l26-36M33 101l22-31" stroke="#d9eef5" stroke-width="4" stroke-linecap="round"/>
<rect x="9" y="110" width="62" height="4" rx="2" fill="${C.ink}"/><path d="M15 114v14M65 114v14" stroke="${C.ink}" stroke-width="2"/>
<rect x="19" y="95" width="7" height="15" rx="2" fill="${C.teal}"/><rect x="21" y="91" width="3" height="4" fill="${C.ink}"/><rect x="28" y="99" width="7" height="11" rx="2" fill="${C.yel}"/><rect x="30" y="96" width="3" height="3" fill="${C.ink}"/>
<g transform="translate(9 0)"><path d="M72 72q0-7 7-7h12q7 0 7 7l-2 25H74z" fill="${C.coral}"/><path d="M67.500 98V85M101.500 98V85" stroke="${C.ink}" stroke-width="3"/><path d="M64 85h9M96 85h9" stroke="${C.ink}" stroke-width="4" stroke-linecap="round"/><rect x="65" y="96" width="39" height="10" rx="5" fill="${C.deep}"/><path d="M84.500 106v19" stroke="${C.ink}" stroke-width="4"/><rect x="69" y="124" width="31" height="4" rx="2" fill="${C.ink}"/>
</g>${plant?`<path d="M188 106c-2-22-14-26-19-27 0 12 6 22 19 27zM188 106c0-28 8-38 15-42 4 16-2 32-15 42zM187 106c-5-28-2-42-8-52-9 14-6 38 8 52z" fill="${C.teal}"/><path d="M176 105h24l-3 23h-18z" fill="#fff" stroke="${C.ink}" stroke-width="1.500"/>`:""}</svg>`;
