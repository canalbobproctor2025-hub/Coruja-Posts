const FONTS = `<link href="https://fonts.googleapis.com/css2?family=EB+Garamond:ital,wght@0,400;0,600;1,400&family=Playfair+Display:wght@700;900&family=Inter:wght@400;600;700&display=swap" rel="stylesheet">`;
const OWL = `<svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg"><circle cx="50" cy="50" r="50" fill="#14171F"/><path d="M22 30 L34 40 L66 40 L78 30 L74 62 Q50 88 26 62 Z" fill="#2A2F3A"/><circle cx="38" cy="52" r="11" fill="#C9A227"/><circle cx="62" cy="52" r="11" fill="#C9A227"/><circle cx="38" cy="52" r="5" fill="#0E1116"/><circle cx="62" cy="52" r="5" fill="#0E1116"/><path d="M46 60 L50 68 L54 60 Z" fill="#C9A227"/></svg>`;
const PAPERCSS = `<style>.paper{background:#EDE6D6;background-image:radial-gradient(circle at 20% 15%,rgba(255,255,255,.5),transparent 40%),radial-gradient(circle at 85% 90%,rgba(120,100,60,.15),transparent 45%),url("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='200' height='200'><filter id='n'><feTurbulence baseFrequency='.9' numOctaves='3'/><feColorMatrix values='0 0 0 0 .4 0 0 0 0 .35 0 0 0 0 .25 0 0 0 .18 0'/></filter><rect width='200' height='200' filter='url(%23n)'/></svg>");}</style>`;
const sig = (c) => `<div style="position:absolute;bottom:48px;left:0;right:0;text-align:center;font:600 22px Inter;color:${c};letter-spacing:2px;opacity:.7">@corujaanalitica</div>`;

module.exports = {
  frase: ({titulo, corpo}) => `${FONTS}${PAPERCSS}<div class="paper" style="width:1080px;height:1350px;position:relative;padding:120px 100px;box-sizing:border-box;color:#1A1A1A">
    <div style="font:900 74px/1.12 'Playfair Display';text-transform:uppercase">${titulo}</div>
    <div style="margin-top:60px;font:400 46px/1.35 'EB Garamond'">${corpo}</div>${sig('#5A4A2A')}</div>`,
  threads: ({texto, likes, restacks}) => `${FONTS}<div style="width:1080px;height:1350px;background:#0E1116;position:relative;padding:110px 80px;box-sizing:border-box;color:#E8E8E8;font-family:Inter">
    <div style="display:flex;align-items:center;gap:22px"><div style="width:86px;height:86px">${OWL}</div><div><div style="font:700 34px Inter">Coruja Analítica</div><div style="font:400 26px Inter;color:#8A8F98">@corujaanalitica</div></div></div>
    <div style="margin-top:50px;font:400 39px/1.5 Inter;white-space:pre-line">${texto}</div>
    ${sig('#6B7079')}</div>`,
  capa: ({pre, nome, sub}) => `${FONTS}<div style="width:1080px;height:1350px;background:radial-gradient(circle at 50% 35%,#252A35,#0E1116 70%);position:relative;box-sizing:border-box;color:#EDE6D6;display:flex;flex-direction:column;justify-content:flex-end;padding:0 90px 190px">
    <div style="position:absolute;top:150px;left:50%;transform:translateX(-50%);width:380px;height:380px;opacity:.9">${OWL}</div>
    <div style="font:400 58px 'EB Garamond';text-align:center">${pre}</div>
    <div style="font:900 104px/1.05 'Playfair Display';text-align:center;color:#C9A227;margin-top:10px">${nome}</div>
    <div style="font:italic 400 44px 'EB Garamond';text-align:center;margin-top:24px;color:#B8B0A0">${sub}</div>${sig('#C9A227')}</div>`,
};
