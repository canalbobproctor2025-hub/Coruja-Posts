// Modelos visuais da Coruja Analítica. Cada função devolve HTML de um quadro.
// Feed: 1080x1350 (4:5). Reels: 1080x1920 (9:16).
const FONTS = `<link href="https://fonts.googleapis.com/css2?family=EB+Garamond:ital,wght@0,400;0,600;1,400&family=Playfair+Display:wght@700;900&family=Inter:wght@400;600;700&display=swap" rel="stylesheet">`;

const OWL = `<svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg"><circle cx="50" cy="50" r="50" fill="#14171F"/><path d="M22 30 L34 40 L66 40 L78 30 L74 62 Q50 88 26 62 Z" fill="#2A2F3A"/><circle cx="38" cy="52" r="11" fill="#C9A227"/><circle cx="62" cy="52" r="11" fill="#C9A227"/><circle cx="38" cy="52" r="5" fill="#0E1116"/><circle cx="62" cy="52" r="5" fill="#0E1116"/><path d="M46 60 L50 68 L54 60 Z" fill="#C9A227"/></svg>`;

const CSS = `<style>
*{box-sizing:border-box}
body{margin:0}
.paper{background:#EDE6D6;background-image:radial-gradient(circle at 20% 15%,rgba(255,255,255,.5),transparent 40%),radial-gradient(circle at 85% 90%,rgba(120,100,60,.15),transparent 45%),url("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='200' height='200'><filter id='n'><feTurbulence baseFrequency='.9' numOctaves='3'/><feColorMatrix values='0 0 0 0 .4 0 0 0 0 .35 0 0 0 0 .25 0 0 0 .18 0'/></filter><rect width='200' height='200' filter='url(%23n)'/></svg>");color:#1A1A1A}
.dark{background:radial-gradient(circle at 50% 35%,#252A35,#0E1116 70%);color:#EDE6D6}
.frame{position:relative;overflow:hidden}
.sig{position:absolute;left:0;right:0;text-align:center;font:600 22px Inter;letter-spacing:2px;opacity:.75}
</style>`;

const sig = (cor, bottom = 48) => `<div class="sig" style="bottom:${bottom}px;color:${cor}">@corujaanalitica</div>`;
const feed = (cls, inner, extra = '') => `${FONTS}${CSS}<div class="frame ${cls}" style="width:1080px;height:1350px;${extra}">${inner}</div>`;
const reel = (inner) => `${FONTS}${CSS}<div class="frame dark" style="width:1080px;height:1920px">${inner}</div>`;

module.exports = {
  // Post simples: frase/lista em papel
  frase: ({ titulo, corpo }) => feed('paper', `
    <div style="padding:120px 100px">
      <div style="font:900 74px/1.12 'Playfair Display';text-transform:uppercase">${titulo}</div>
      <div style="margin-top:60px;font:400 46px/1.35 'EB Garamond'">${corpo}</div>
    </div>${sig('#5A4A2A')}`),

  // Post simples: estilo Threads
  threads: ({ texto }) => feed('', `
    <div style="padding:110px 80px;font-family:Inter">
      <div style="display:flex;align-items:center;gap:22px"><div style="width:86px;height:86px">${OWL}</div>
        <div><div style="font:700 34px Inter">Coruja Analítica</div><div style="font:400 26px Inter;color:#8A8F98">@corujaanalitica</div></div></div>
      <div style="margin-top:50px;font:400 39px/1.5 Inter;white-space:pre-line">${texto}</div>
    </div>${sig('#6B7079')}`, 'background:#0E1116;color:#E8E8E8;'),

  // Carrossel: capa
  capa: ({ pre, nome, sub }) => feed('dark', `
    <div style="position:absolute;top:150px;left:50%;transform:translateX(-50%);width:380px;height:380px;opacity:.9">${OWL}</div>
    <div style="position:absolute;left:90px;right:90px;bottom:190px;text-align:center">
      <div style="font:400 58px 'EB Garamond'">${pre}</div>
      <div style="font:900 104px/1.05 'Playfair Display';color:#C9A227;margin-top:10px">${nome}</div>
      <div style="font:italic 400 44px 'EB Garamond';margin-top:24px;color:#B8B0A0">${sub}</div>
    </div>${sig('#C9A227')}`),

  // Carrossel: página interna numerada
  slide: ({ n, titulo, corpo }) => feed('paper', `
    <div style="padding:130px 100px">
      <div style="font:900 150px/1 'Playfair Display';color:#C9A227">${n}</div>
      <div style="margin-top:30px;font:900 66px/1.12 'Playfair Display'">${titulo}</div>
      <div style="margin-top:50px;font:400 45px/1.4 'EB Garamond'">${corpo}</div>
    </div>${sig('#5A4A2A')}`),

  // Carrossel: página final
  fim: ({ frase, cta }) => feed('dark', `
    <div style="position:absolute;top:200px;left:50%;transform:translateX(-50%);width:260px;height:260px">${OWL}</div>
    <div style="position:absolute;left:100px;right:100px;top:540px;text-align:center">
      <div style="font:italic 400 56px/1.35 'EB Garamond'">${frase}</div>
      <div style="margin-top:70px;font:600 34px/1.4 Inter;color:#C9A227">${cta}</div>
    </div>${sig('#C9A227')}`),

  // Reels: quadro de texto vertical
  reelcard: ({ texto, destaque }) => reel(`
    <div style="position:absolute;left:110px;right:110px;top:50%;transform:translateY(-50%);text-align:center">
      <div style="font:400 74px/1.32 'EB Garamond'">${texto}</div>
      ${destaque ? `<div style="margin-top:40px;font:900 80px/1.15 'Playfair Display';color:#C9A227">${destaque}</div>` : ''}
    </div>
    <div style="position:absolute;bottom:260px;left:50%;transform:translateX(-50%);width:120px;height:120px;opacity:.9">${OWL}</div>
    ${sig('#C9A227', 200)}`),

  OWL,
};
