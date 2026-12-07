// Posts estáticos ilustrados (simples ou carrossel) no mesmo universo visual dos Reels.
// Uso: node anim/estatico.js <post.json> <saida_dir>
// post.json: { id, tipo: "simples"|"carrossel", legenda, slides: [ { cenario, topo?, numero?, titulo, texto?, rodape?, arraste?, elementos: [...] } ] }
// Em "titulo" e "texto", *palavra* sai em laranja.
const { chromium } = require('playwright');
const fs = require('fs');
const path = require('path');
const A = require('./arte');
const { resolver } = require('./elenco');

const W = 1080, H = 1350;
const md = (t = '') => t.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/\*([^*]+)\*/g, '<b>$1</b>').replace(/\n/g, '<br>');

function slideHtml(s, i, total) {
  const cen = A.cenario(s.cenario || 'amanhecer', W, H, 's' + i);
  let els = '';
  for (const e0 of s.elementos || []) {
    const e = resolver(e0, { x: 540, y: 1300, escala: 0.95 });
    const inner = e.tipo === 'pessoa' ? A.pessoa(e) : e.tipo === 'deitado' ? A.deitado(e) : A.objeto(e);
    const k = e.escala;
    els += `<g transform="translate(${e.x} ${e.y}) scale(${(e.flip ? -1 : 1) * k} ${k})">${inner}</g>`;
  }
  const num = s.numero ? `<div class="num">${s.numero}</div>` : '';
  const topo = s.topo ? `<div class="topo">${md(s.topo)}</div>` : '';
  const texto = s.texto ? `<div class="texto">${md(s.texto)}</div>` : '';
  const arraste = s.arraste ? `<div class="arraste">arraste para o lado →</div>` : '';
  const pag = total > 1 ? `<div class="pag">${i + 1}/${total}</div>` : '';
  const tam = s.tamanho || (s.titulo.length > 70 ? 78 : s.titulo.length > 40 ? 92 : 112);
  return `<div class="slide" id="s${i}">
<svg width="${W}" height="${H}" viewBox="0 0 ${W} ${H}"><defs><linearGradient id="vel${i}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#140E10" stop-opacity=".68"/><stop offset=".6" stop-color="#140E10" stop-opacity=".18"/><stop offset="1" stop-color="#140E10" stop-opacity="0"/></linearGradient></defs>
${cen.fundo}${cen.raios}${cen.astro}${cen.frente}${els}<rect width="${W}" height="${H * 0.62}" fill="url(#vel${i})"/></svg>
<div class="caixa">${topo}${num}<div class="titulo" style="font-size:${tam}px">${md(s.titulo)}</div>${texto}${arraste}</div>
<div class="marca">@corujaanalitica</div>${pag}</div>`;
}

function pagina(post) {
  const n = post.slides.length;
  return `<!doctype html><html><head><meta charset="utf-8">
<link href="https://fonts.googleapis.com/css2?family=Barlow+Condensed:wght@500;600;700;800&display=swap" rel="stylesheet">
<style>
html,body{margin:0;background:#000}
.slide{position:relative;width:${W}px;height:${H}px;overflow:hidden}
svg{position:absolute;inset:0}
.caixa{position:absolute;left:80px;right:80px;top:96px;text-align:center;color:#fff;text-shadow:0 4px 16px rgba(0,0,0,.45)}
.topo{font:700 36px 'Barlow Condensed';letter-spacing:4px;text-transform:uppercase;opacity:.85;margin-bottom:22px}
.titulo{font-family:'Barlow Condensed';font-weight:800;line-height:1.02}
.titulo b,.texto b{color:#F2B45A}
.texto{font:600 50px/1.22 'Barlow Condensed';margin-top:30px;opacity:.97}
.num{display:inline-block;width:110px;height:110px;line-height:110px;border-radius:50%;background:#F2B45A;color:#2B2118;font:800 72px/110px 'Barlow Condensed';text-shadow:none;margin-bottom:26px;border:6px solid #2B2118}
.marca{position:absolute;right:40px;bottom:30px;font:600 30px 'Barlow Condensed';color:#fff;opacity:.8;text-shadow:0 2px 8px rgba(0,0,0,.6)}
.pag{position:absolute;left:40px;bottom:30px;font:600 30px 'Barlow Condensed';color:#fff;opacity:.8;text-shadow:0 2px 8px rgba(0,0,0,.6)}
.arraste{margin-top:34px;font:700 40px 'Barlow Condensed';color:#F2B45A;text-shadow:0 2px 10px rgba(0,0,0,.7)}
</style></head><body>${post.slides.map((s, i) => slideHtml(s, i, n)).join('')}</body></html>`;
}

async function main() {
  const [arq, out] = process.argv.slice(2);
  const post = JSON.parse(fs.readFileSync(arq, 'utf8'));
  fs.mkdirSync(out, { recursive: true });
  const html = path.join(out, 'post.html');
  fs.writeFileSync(html, pagina(post));
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: W, height: H } });
  await page.goto('file://' + path.resolve(html), { waitUntil: 'networkidle' });
  await page.evaluate(() => document.fonts.ready);
  const arquivos = [];
  for (let i = 0; i < post.slides.length; i++) {
    const nome = post.slides.length === 1 ? 'post.jpg' : `${i + 1}.jpg`;
    await page.locator('#s' + i).screenshot({ path: path.join(out, nome), type: 'jpeg', quality: 92 });
    arquivos.push(nome);
  }
  await browser.close();
  fs.unlinkSync(html);
  console.log(`ok ${post.id}: ${arquivos.join(', ')}`);
  return arquivos;
}
if (require.main === module) main().catch((e) => { console.error(e); process.exit(1); });
