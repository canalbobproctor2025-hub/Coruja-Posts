// Gera a narração de um roteiro no Dark Planner (API pública de áudio).
// A chave (X-API-Key) é injetada pelo proxy do ambiente; não vai no código.
// Uso: node tools/darkplanner.js <roteiro.json> <saida_dir> [voice_id]
// Saída: <saida_dir>/narracao.mp3 e <saida_dir>/palavras.srt (sincronia por palavra)
const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');

const BASE = 'https://app.darkplanner.com.br/api/v1/audio';
const VOZ = '6b4612bb-7f3a-40fc-8a0a-3a22eea91283'; // Guilherme - Brazilian Narrator
const espera = (ms) => new Promise((r) => setTimeout(r, ms));

async function api(metodo, rota, corpo) {
  // curl passa pelo proxy do ambiente, que injeta a chave X-API-Key
  for (let tent = 0; tent < 6; tent++) {
    const args = ['-sS', '--max-time', '60', '-X', metodo, '-w', '\n%{http_code}', BASE + rota];
    if (corpo) args.push('-H', 'Content-Type: application/json', '--data-binary', JSON.stringify(corpo));
    const out = execFileSync('curl', args).toString();
    const i = out.lastIndexOf('\n');
    const txt = out.slice(0, i), code = +out.slice(i + 1);
    if (code === 429) { await espera(6000); continue; }
    let j; try { j = JSON.parse(txt); } catch { j = { raw: txt }; }
    if (code >= 400) throw new Error(`${metodo} ${rota} -> ${code}: ${txt.slice(0, 300)}`);
    return j;
  }
  throw new Error(`${metodo} ${rota}: limite de requisições`);
}

function baixar(url, dest) {
  // o arquivo pode demorar alguns segundos para aparecer no CDN (404 temporário)
  for (let t = 0; ; t++) {
    try { execFileSync('curl', ['-sSfL', '--retry', '3', '-o', dest, url], { stdio: 'pipe' }); return; }
    catch (e) { if (t >= 8) throw e; execFileSync('sleep', ['10']); }
  }
}

function narracao(rot) {
  return rot.cenas.map((c) => c.texto.replace(/\*/g, '')).join(' ');
}

async function gerar(rot, outDir, voz = VOZ) {
  fs.mkdirSync(outDir, { recursive: true });
  const texto = narracao(rot);
  const job = await api('POST', '/generate', { text: texto, voice_id: voz, title: `coruja ${rot.id}`, speed: 1, volume: 1, subtitle_words: 1 });
  const id = job.job_id || job.id || (job.data && job.data.job_id);
  if (!id) throw new Error('sem job_id: ' + JSON.stringify(job));
  let st;
  for (let i = 0; i < 200; i++) {
    await espera(3000);
    st = await api('GET', `/status/${id}`);
    const s = String(st.status || st.state || '').toLowerCase();
    if (/(complet|done|finish|success|conclu|pronto)/.test(s)) break;
    if (/(fail|error|erro)/.test(s)) throw new Error('falhou: ' + JSON.stringify(st));
  }
  await espera(1200);
  const dl = await api('GET', `/download/${id}`);
  fs.writeFileSync(path.join(outDir, 'download.json'), JSON.stringify(dl, null, 1));
  // legenda.srt com subtitle_words=1 traz o tempo de cada palavra
  const mp3 = dl.audio_url, srtPal = dl.srt_url;
  if (!mp3 || !srtPal) throw new Error('download sem mp3/srt: ' + JSON.stringify(dl).slice(0, 500));
  baixar(mp3, path.join(outDir, 'narracao.mp3'));
  baixar(srtPal, path.join(outDir, 'palavras.srt'));
  return { id, chars: texto.length };
}

if (require.main === module) {
  const [rotArq, outDir, voz] = process.argv.slice(2);
  const rot = JSON.parse(fs.readFileSync(rotArq, 'utf8'));
  gerar(rot, outDir, voz).then((r) => console.log(`ok ${rot.id}: job ${r.id}, ${r.chars} caracteres`)).catch((e) => { console.error(e.message); process.exit(1); });
}
module.exports = { gerar, narracao };
