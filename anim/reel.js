// Monta um Reel animado a partir de um roteiro (JSON), da narração (MP3) e da legenda do Darkvi (SRT).
// Uso: node anim/reel.js <roteiro.json> <audio.mp3> <legenda.srt> <saida_dir>
const { chromium } = require('playwright');
const { spawn, execFileSync } = require('child_process');
const fs = require('fs');
const path = require('path');
const A = require('./arte');
const { resolver } = require('./elenco');

const W = 1080, H = 1920, FPS = 30;
const LEAD = 0.35; // silêncio antes da narração
const TAIL = 0.9;

const norm = (w) => w.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]/g, '');

function parseSrt(srt) {
  return srt.trim().split(/\n\s*\n/).map((b) => {
    const l = b.split('\n');
    const [a, z] = l[1].split(' --> ').map((s) => { const [h, m, r] = s.split(':'); return +h * 3600 + +m * 60 + parseFloat(r.replace(',', '.')); });
    return { a, z, texto: l.slice(2).join(' ') };
  });
}

// Tempo de cada palavra: distribui a duração de cada bloco do SRT pelo peso das palavras.
function tempos(palavras, blocos) {
  const out = new Array(palavras.length);
  let k = 0;
  for (const b of blocos) {
    const ws = b.texto.split(/\s+/).filter((w) => norm(w));
    const idx = [];
    for (const w of ws) {
      while (k < palavras.length && norm(palavras[k].txt) !== norm(w)) k++; // tolera pequenas diferenças
      if (k < palavras.length) idx.push(k++);
    }
    const peso = (i) => norm(palavras[i].txt).length + 2 + (/[.!?:]$/.test(palavras[i].txt) ? 6 : /[,;]$/.test(palavras[i].txt) ? 3 : 0);
    const total = idx.reduce((s, i) => s + peso(i), 0) || 1;
    let t = b.a;
    for (const i of idx) { out[i] = t; t += ((b.z - b.a) * peso(i)) / total; }
  }
  // preenche lacunas por interpolação
  for (let i = 0; i < out.length; i++) if (out[i] === undefined) out[i] = i ? out[i - 1] + 0.3 : 0;
  return out.map((x) => x + LEAD);
}

function montarPagina(rot, dur, palavras, chunks, inicios) {
  let cenasSvg = '';
  rot.cenas.forEach((c, i) => {
    const uid = `${i}`;
    const cen = A.cenario(c.cenario, W, H, uid);
    let els = '';
    for (const e0 of c.elementos || []) {
      const e = resolver(e0);
      let inner;
      if (e.tipo === 'pessoa') inner = A.pessoa(e);
      else if (e.tipo === 'deitado') inner = A.deitado(e);
      else inner = A.objeto(e);
      const s = e.escala || 1;
      els += `<g class="el" data-entra="${e.entra || ''}" data-x="${e.x}" data-y="${e.y}" data-s="${s}" data-flip="${e.flip ? -1 : 1}" transform="translate(${e.x} ${e.y}) scale(${(e.flip ? -1 : 1) * s} ${s})">${inner}</g>`;
    }
    const ref = c.ref ? `<text x="${W / 2}" y="150" text-anchor="middle" font-family="Barlow Condensed" font-weight="600" font-size="40" fill="#fff" opacity=".75">${c.ref}</text>` : '';
    cenasSvg += `<g class="cena" data-i="${i}" data-a="${inicios[i]}" data-z="${inicios[i + 1] ?? dur}" data-pan="${i % 2 ? 1 : -1}" opacity="0">
      <g class="cam">${cen.fundo}${cen.raios}${cen.astro}${cen.frente}${els}</g>
      <rect y="${H * 0.62}" width="${W}" height="${H * 0.38}" fill="url(#sombra)"/>${ref}</g>`;
  });
  const g = rot.gancho;
  const gancho = g ? `<div id="gancho"><div>${g[0]}</div><div class="lar">${g[1] || ''}</div></div>` : '';
  const chunksHtml = chunks.map((c, i) => `<div class="leg" data-a="${c.a}" data-z="${c.z}">${c.html}</div>`).join('');
  return `<!doctype html><html><head><meta charset="utf-8">
<link href="https://fonts.googleapis.com/css2?family=Barlow+Condensed:wght@600;700;800&display=swap" rel="stylesheet">
<style>
html,body{margin:0;width:${W}px;height:${H}px;overflow:hidden;background:#000}
svg{position:absolute;inset:0}
.leg{position:absolute;left:60px;right:60px;top:${H * 0.71}px;text-align:center;font:700 92px/1.05 'Barlow Condensed';color:#fff;text-shadow:0 4px 14px rgba(0,0,0,.55);opacity:0;transform-origin:50% 50%}
.leg b{color:#F2B45A;font-weight:800}
#gancho{position:absolute;left:50px;right:50px;top:${H * 0.08}px;text-align:center;font:800 130px/1 'Barlow Condensed';color:#fff;text-shadow:0 6px 18px rgba(0,0,0,.5);opacity:0}
#gancho .lar{color:#F2B45A}
</style></head><body>
<svg width="${W}" height="${H}" viewBox="0 0 ${W} ${H}"><defs><linearGradient id="sombra" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#000" stop-opacity="0"/><stop offset=".45" stop-color="#140E10" stop-opacity=".75"/><stop offset="1" stop-color="#140E10" stop-opacity=".95"/></linearGradient></defs>${cenasSvg}</svg>
${gancho}${chunksHtml}
<script>
const W=${W},H=${H};
const cenas=[...document.querySelectorAll('.cena')];
const legs=[...document.querySelectorAll('.leg')];
const gancho=document.getElementById('gancho');
const ease=(x)=>x<0?0:x>1?1:x*x*(3-2*x);
function tr(el,s){el.setAttribute('transform',s)}
window.render=(t)=>{
  for(const c of cenas){
    const a=+c.dataset.a,z=+c.dataset.z,i=+c.dataset.i;
    const fadeIn=i===0?1:ease((t-a)/0.35), vis=t>=a-0.01&&t<z+0.36;
    c.setAttribute('opacity',vis?fadeIn:0); c.style.display=vis?'':'none';
    if(!vis) continue;
    const lt=t-a, d=Math.max(z-a,1), p=lt/d;
    const s=1+0.07*p, pan=+c.dataset.pan*30*p;
    tr(c.querySelector('.cam'),'translate('+(W/2+pan)+' '+(H*0.55)+') scale('+s+') translate('+(-W/2)+' '+(-H*0.55)+')');
    c.querySelectorAll('.raios').forEach(r=>tr(r,'translate('+r.dataset.cx+' '+r.dataset.cy+') rotate('+(t*5)+')'));
    c.querySelectorAll('.pulsa').forEach(r=>{const k=1+0.05*Math.sin(t*2);tr(r,'translate('+r.dataset.cx+' '+r.dataset.cy+') scale('+k+') translate('+(-r.dataset.cx)+' '+(-r.dataset.cy)+')')});
    c.querySelectorAll('.pulsa-luz').forEach(r=>r.setAttribute('opacity',0.1+0.05*Math.sin(t*1.5)));
    c.querySelectorAll('.estrela').forEach(e=>e.setAttribute('opacity',0.35+0.65*Math.abs(Math.sin(t*1.3+ +e.dataset.f))));
    c.querySelectorAll('.onda').forEach(e=>tr(e,'translate('+(Math.sin(t*1.2+ +e.dataset.f)*40)+' 0)'));
    c.querySelectorAll('.el').forEach((e,k)=>{
      const x=+e.dataset.x,y=+e.dataset.y,sc=+e.dataset.s,f=+e.dataset.flip;let dx=0,dy=0,op=1;
      const en=e.dataset.entra, q=ease((lt-0.1-k*0.12)/0.5);
      if(en==='baixo'){dy=(1-q)*260;op=q}
      if(en==='lado'){dx=(1-q)*-500*f;op=q}
      if(en==='aparece'){op=q}
      tr(e,'translate('+(x+dx)+' '+(y+dy)+') scale('+(f*sc)+' '+sc+')');e.setAttribute('opacity',op);
    });
    c.querySelectorAll('.pessoa').forEach((pz,k)=>{const lento=pz.dataset.anima==='respira-lento';const b=Math.sin(t*(lento?1.3:2.3)+k)*(lento?3:5);tr(pz,'translate(0 '+b+')')});
    c.querySelectorAll('.olhos').forEach((o,k)=>{const y=+o.dataset.y;const ph=(t+k*1.7)%3.6;const kk=ph<0.13?0.12:1;tr(o,'translate(0 '+y+') scale(1 '+kk+') translate(0 '+(-y)+')')});
    c.querySelectorAll('.braco-d[data-pose=acena]').forEach(b=>tr(b,'rotate('+(Math.sin(t*6)*9)+' 62 -310)'));
    c.querySelectorAll('.flutua').forEach((f,k)=>tr(f,'translate(0 '+(Math.sin(t*1.7+k)*12)+')'));
    c.querySelectorAll('.ponteiro').forEach(f=>tr(f,'rotate('+(t*+f.dataset.vel)+')'));
    c.querySelectorAll('.rabisco').forEach(f=>{const L=900;f.setAttribute('stroke-dasharray',L);f.setAttribute('stroke-dashoffset',L*(1-((lt*0.6)%1.3)/1.3))});
    c.querySelectorAll('.notif').forEach(f=>f.setAttribute('opacity',lt>0.4+ +f.dataset.i*0.6?1:0));
    c.querySelectorAll('.tela').forEach(f=>f.setAttribute('opacity',0.8+0.2*Math.sin(t*9)));
    c.querySelectorAll('.vapor').forEach(f=>{const q=(t*0.8)%1;tr(f,'translate(0 '+(-q*30)+')');f.setAttribute('opacity',0.7*(1-q))});
    c.querySelectorAll('.chama').forEach(f=>tr(f,'translate(0 -175) scale('+(1+0.06*Math.sin(t*13))+' '+(1+0.09*Math.sin(t*9))+') translate(0 175)'));
    c.querySelectorAll('.balanca-braco').forEach(f=>tr(f,'rotate('+(Math.sin(t*1.4)*7)+' 0 -240)'));
    c.querySelectorAll('.suor').forEach(f=>tr(f,'translate(0 '+((t*40)%40)+')'));
  }
  for(const l of legs){const a=+l.dataset.a,z=+l.dataset.z;const on=t>=a&&t<z;l.style.opacity=on?1:0;if(on){const q=ease((t-a)/0.12);l.style.transform='scale('+(0.88+0.12*q)+')'}}
  if(gancho){const on=t<2.6;gancho.style.opacity=on?Math.min(1,(2.6-t)/0.3):0}
};
</script></body></html>`;
}

function legendas(palavras, ts, dur) {
  // blocos de até 4 palavras, quebrando em pontuação
  const chunks = [];
  let cur = [];
  const fecha = () => { if (cur.length) { chunks.push(cur); cur = []; } };
  palavras.forEach((p, i) => {
    cur.push(i);
    if (/[.!?:;,]$/.test(p.txt) || cur.length >= 4 || (cur.length >= 3 && p.txt.length > 7)) fecha();
  });
  fecha();
  return chunks.map((idx, k) => {
    const a = ts[idx[0]];
    const z = k + 1 < chunks.length ? ts[chunks[k + 1][0]] : dur;
    let marcado = idx.some((i) => palavras[i].dest);
    let longa = -1;
    if (!marcado) {
      const cand = idx.filter((i) => norm(palavras[i].txt).length > 3);
      if (cand.length) longa = cand.reduce((m, i) => (norm(palavras[i].txt).length > norm(palavras[m].txt).length ? i : m), cand[0]);
    }
    const html = idx.map((i) => { const w = palavras[i].txt.replace(/[,;:]$/, ''); return palavras[i].dest || i === longa ? `<b>${w}</b>` : w; }).join(' ');
    return { a, z, html };
  });
}

async function main() {
  const [rotArq, audio, srtArq, outDir] = process.argv.slice(2);
  const rot = JSON.parse(fs.readFileSync(rotArq, 'utf8'));
  fs.mkdirSync(outDir, { recursive: true });
  const durVoz = parseFloat(execFileSync('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', audio]).toString());
  const dur = LEAD + durVoz + TAIL;
  // palavras com marcação *destaque*
  const palavras = [];
  const cenaDaPalavra = [];
  rot.cenas.forEach((c, ci) => {
    for (const tok of c.texto.split(/\s+/).filter(Boolean)) {
      const dest = /\*/.test(tok);
      palavras.push({ txt: tok.replace(/\*/g, ''), dest });
      cenaDaPalavra.push(ci);
    }
  });
  const blocos = parseSrt(fs.readFileSync(srtArq, 'utf8'));
  const ts = tempos(palavras, blocos);
  const inicios = rot.cenas.map((_, ci) => (ci === 0 ? 0 : ts[cenaDaPalavra.indexOf(ci)] - 0.15));
  const chunks = legendas(palavras, ts, dur);
  const html = montarPagina(rot, dur, palavras, chunks, inicios);
  const pagina = path.join(outDir, 'reel.html');
  fs.writeFileSync(pagina, html);

  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: W, height: H } });
  await page.goto('file://' + path.resolve(pagina), { waitUntil: 'networkidle' });
  await page.evaluate(() => document.fonts.ready);
  const video = path.join(outDir, 'video-mudo.mp4');
  const ff = spawn('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'image2pipe', '-framerate', String(FPS), '-c:v', 'mjpeg', '-i', '-', '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '21', '-pix_fmt', 'yuv420p', video]);
  const total = Math.ceil(dur * FPS);
  const t0 = Date.now();
  for (let f = 0; f < total; f++) {
    const t = f / FPS;
    await page.evaluate((tt) => window.render(tt), t);
    const buf = await page.screenshot({ type: 'jpeg', quality: 88 });
    if (!ff.stdin.write(buf)) await new Promise((r) => ff.stdin.once('drain', r));
    if (f === Math.round(1.2 * FPS)) fs.writeFileSync(path.join(outDir, 'capa.jpg'), buf);
  }
  ff.stdin.end();
  await new Promise((r) => ff.on('close', r));
  await browser.close();
  // áudio: narração + fundo ambiente sintetizado bem baixo
  execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-i', video, '-i', audio,
    '-f', 'lavfi', '-i', `aevalsrc='0.035*sin(2*PI*110*t)*(0.6+0.4*sin(2*PI*0.1*t))+0.025*sin(2*PI*164.8*t)+0.018*sin(2*PI*220*t)*(0.5+0.5*sin(2*PI*0.07*t))':s=44100:d=${dur}`,
    '-filter_complex', `[1:a]adelay=${Math.round(LEAD * 1000)}|${Math.round(LEAD * 1000)}[v];[2:a]afade=t=in:d=1.5,afade=t=out:st=${(dur - 1.5).toFixed(2)}:d=1.5,aformat=channel_layouts=stereo[m];[v][m]amix=inputs=2:duration=longest:normalize=0[a]`,
    '-map', '0:v', '-map', '[a]', '-t', dur.toFixed(2), '-c:v', 'copy', '-c:a', 'aac', '-b:a', '160k', '-movflags', '+faststart', path.join(outDir, 'video.mp4')]);
  fs.unlinkSync(video);
  console.log(`ok ${rot.id}: ${dur.toFixed(1)}s, ${total} quadros em ${((Date.now() - t0) / 1000).toFixed(0)}s`);
}

if (require.main === module) main().catch((e) => { console.error(e); process.exit(1); });
module.exports = { montarPagina };
