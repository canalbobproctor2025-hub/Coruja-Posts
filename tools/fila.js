// Gera fila/<id>.json para posts estáticos (posts/<id>.json) e Reels (roteiros/<id>.json) já renderizados em media/<id>/.
// Uso: node tools/fila.js   (só cria itens cuja mídia existe; marca "aprovado": true)
const fs = require('fs');
const path = require('path');
const RAW = 'https://raw.githubusercontent.com/canalbobproctor2025-hub/coruja-posts/main/media';
const raiz = path.join(__dirname, '..');
const ok = (id, f) => fs.existsSync(path.join(raiz, 'media', id, f));
let n = 0;
function grava(item) {
  fs.writeFileSync(path.join(raiz, 'fila', item.id + '.json'), JSON.stringify(item, null, 1) + '\n');
  n++;
}
for (const f of fs.readdirSync(path.join(raiz, 'posts'))) {
  const p = JSON.parse(fs.readFileSync(path.join(raiz, 'posts', f), 'utf8'));
  if (p.tipo === 'simples' && ok(p.id, 'post.jpg')) grava({ id: p.id, tipo: 'simples', legenda: p.legenda, imagem: `${RAW}/${p.id}/post.jpg`, aprovado: true });
  if (p.tipo === 'carrossel' && p.slides.every((_, i) => ok(p.id, `${i + 1}.jpg`)))
    grava({ id: p.id, tipo: 'carrossel', legenda: p.legenda, imagens: p.slides.map((_, i) => `${RAW}/${p.id}/${i + 1}.jpg`), aprovado: true });
}
for (const f of fs.readdirSync(path.join(raiz, 'roteiros'))) {
  const r = JSON.parse(fs.readFileSync(path.join(raiz, 'roteiros', f), 'utf8'));
  if (ok(r.id, 'video.mp4') && ok(r.id, 'capa.jpg')) grava({ id: r.id, tipo: 'reel', legenda: r.legenda, video: `${RAW}/${r.id}/video.mp4`, capa: `${RAW}/${r.id}/capa.jpg`, aprovado: true });
}
console.log(`${n} itens na fila`);
