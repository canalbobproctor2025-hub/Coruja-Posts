// Gera as mídias de um lote e grava a fila de publicação.
// Uso: node build.js lotes/lote-01.json
// Para cada post: media/<id>/... (PNG ou MP4) e fila/<id>.json
const { chromium } = require('playwright');
const { execFileSync } = require('child_process');
const fs = require('fs');
const path = require('path');
const T = require('./templates');

const RAW = 'https://raw.githubusercontent.com/canalbobproctor2025-hub/coruja-posts/main/';
const MAX_REEL = 25; // segundos

const dur = (f) => parseFloat(execFileSync('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', f]).toString());

async function shot(page, html, out, w, h) {
  await page.setViewportSize({ width: w, height: h });
  await page.setContent(`<body style="margin:0">${html}</body>`, { waitUntil: 'networkidle' });
  await page.screenshot({ path: out, type: out.endsWith('.jpg') ? 'jpeg' : 'png', quality: out.endsWith('.jpg') ? 92 : undefined });
}

function montarReel(dir, cards, audio) {
  const lead = 0.6, tail = 1.4;
  const voz = dur(audio);
  const total = Math.min(MAX_REEL, lead + voz + tail);
  const pesos = cards.map((c) => (c.texto + (c.destaque || '')).length + 20);
  const soma = pesos.reduce((a, b) => a + b, 0);
  const segs = pesos.map((p) => (p / soma) * total);
  const partes = [];
  segs.forEach((s, i) => {
    const out = path.join(dir, `seg${i}.mp4`);
    const frames = Math.round(s * 30);
    execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-loop', '1', '-i', path.join(dir, `card${i}.jpg`),
      '-vf', `scale=1188:2112,zoompan=z='min(zoom+0.0005,1.06)':x='iw/2-(iw/zoom/2)':y='ih/2-(ih/zoom/2)':d=${frames}:s=1080x1920:fps=30,fade=t=in:st=0:d=0.35,fade=t=out:st=${(s - 0.35).toFixed(2)}:d=0.35,format=yuv420p`,
      '-frames:v', String(frames), '-c:v', 'libx264', '-preset', 'medium', '-crf', '20', out]);
    partes.push(`file '${path.resolve(out)}'`);
  });
  fs.writeFileSync(path.join(dir, 'lista.txt'), partes.join('\n'));
  execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'concat', '-safe', '0', '-i', path.join(dir, 'lista.txt'), '-c', 'copy', path.join(dir, 'video.mp4')]);
  // Trilha: narração + fundo ambiente sintetizado (sem direitos autorais de terceiros)
  const final = path.join(dir, 'reel.mp4');
  execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-i', path.join(dir, 'video.mp4'), '-i', audio,
    '-f', 'lavfi', '-i', `aevalsrc='0.05*sin(2*PI*110*t)*(0.6+0.4*sin(2*PI*0.1*t))+0.035*sin(2*PI*164.8*t)+0.025*sin(2*PI*220*t)*(0.5+0.5*sin(2*PI*0.07*t))':s=44100:d=${total}`,
    '-filter_complex', `[1:a]adelay=${Math.round(lead * 1000)}|${Math.round(lead * 1000)},volume=1.0[v];[2:a]afade=t=in:d=1.5,afade=t=out:st=${(total - 1.5).toFixed(2)}:d=1.5,aformat=channel_layouts=stereo[m];[v][m]amix=inputs=2:duration=longest:normalize=0[a]`,
    '-map', '0:v', '-map', '[a]', '-t', total.toFixed(2), '-c:v', 'copy', '-c:a', 'aac', '-b:a', '160k', '-ar', '44100', '-movflags', '+faststart', final]);
  for (const f of fs.readdirSync(dir)) if (/^seg\d+\.mp4$|^video\.mp4$|^lista\.txt$/.test(f)) fs.unlinkSync(path.join(dir, f));
  return final;
}

(async () => {
  const lote = JSON.parse(fs.readFileSync(process.argv[2], 'utf8'));
  const so = process.argv[3]; // opcional: gerar só um id
  fs.mkdirSync('fila', { recursive: true });
  const browser = await chromium.launch();
  const page = await browser.newPage();
  for (const p of lote) {
    if (so && p.id !== so) continue;
    const dir = path.join('media', p.id);
    fs.mkdirSync(dir, { recursive: true });
    const item = { id: p.id, tipo: p.tipo, legenda: p.legenda };
    if (p.tipo === 'simples') {
      const f = path.join(dir, 'post.jpg');
      await shot(page, T[p.quadro.tipo](p.quadro), f, 1080, 1350);
      item.imagem = RAW + f;
    } else if (p.tipo === 'carrossel') {
      item.imagens = [];
      for (const [i, q] of p.quadros.entries()) {
        const f = path.join(dir, `${i + 1}.jpg`);
        await shot(page, T[q.tipo](q), f, 1080, 1350);
        item.imagens.push(RAW + f);
      }
    } else if (p.tipo === 'reel') {
      for (const [i, q] of p.quadros.entries()) await shot(page, T.reelcard(q), path.join(dir, `card${i}.jpg`), 1080, 1920);
      const f = montarReel(dir, p.quadros, p.audio);
      item.video = RAW + f;
      const capa = path.join(dir, 'capa.jpg');
      fs.copyFileSync(path.join(dir, 'card0.jpg'), capa);
      item.capa = RAW + capa;
    }
    fs.writeFileSync(path.join('fila', `${p.id}.json`), JSON.stringify(item, null, 2));
    console.log('ok', p.id, p.tipo);
  }
  await browser.close();
})();
