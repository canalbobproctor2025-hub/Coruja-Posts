// Biblioteca de ilustração vetorial plana (estilo cartoon com contorno escuro).
// Tudo em SVG, coordenadas em px num quadro de 1080x1920 (Reels) ou 1080x1350 (feed).
const L = '#2B2118'; // contorno

const PALETAS = {
  amanhecer: { ceu: ['#F6C27A', '#E9885A', '#7A4A5E'], sol: '#FFE6A8', morro: ['#C9774F', '#A3593F', '#7A4235'], chao: '#5E3A30' },
  entardecer: { ceu: ['#F3A86B', '#B65E6A', '#4B3557'], sol: '#FFD38A', morro: ['#8E4E5E', '#6C3D52', '#4A2C42'], chao: '#3A2436' },
  noite: { ceu: ['#2E4A7A', '#1B2B4E', '#0E1630'], sol: '#E8F1FF', morro: ['#22365C', '#1A2B4A', '#132039'], chao: '#0F1A2E' },
  dia: { ceu: ['#BFE7EE', '#8FCFD9', '#5FA8B8'], sol: '#FFF4C9', morro: ['#7FB08A', '#5E9271', '#477A5C'], chao: '#3E6A4F' },
  lilas: { ceu: ['#D9B8E0', '#A784C2', '#5E4A86'], sol: '#FFF0D6', morro: ['#8A6AA8', '#6C5290', '#523E73'], chao: '#3F2F5A' },
  areia: { ceu: ['#F7DDB0', '#E9B77E', '#B9825A'], sol: '#FFF1CF', morro: ['#D9A066', '#C08550', '#9C6A40'], chao: '#7E5434' },
};

const PELES = ['#8D5B3C', '#B7794E', '#E0A97A', '#6B4330', '#C98B5E', '#F1C8A0'];

function grad(id, cores, vertical = true) {
  const st = cores.map((c, i) => `<stop offset="${(i / (cores.length - 1)) * 100}%" stop-color="${c}"/>`).join('');
  return `<linearGradient id="${id}" x1="0" y1="0" x2="${vertical ? 0 : 1}" y2="${vertical ? 1 : 0}">${st}</linearGradient>`;
}

// ---------- CENÁRIOS ----------
// Cada cenário devolve { fundo: svg estático, raios: svg que gira, extra: svg animável (estrelas etc.) }
function ceuAberto(pal, { W, H, uid, sol = true, lua = false, estrelas = false, solY = 0.33, solX = 0.62 }) {
  const p = PALETAS[pal];
  const sx = W * solX, sy = H * solY;
  let s = `<defs>${grad('c' + uid, p.ceu)}<radialGradient id="g${uid}"><stop offset="0%" stop-color="${p.sol}" stop-opacity=".95"/><stop offset="100%" stop-color="${p.sol}" stop-opacity="0"/></radialGradient></defs>`;
  s += `<rect width="${W}" height="${H}" fill="url(#c${uid})"/>`;
  const raios = Array.from({ length: 14 }, (_, i) => {
    const a = (i / 14) * Math.PI * 2, b = a + 0.11;
    const R = 2600;
    return `<path d="M0 0 L${Math.cos(a) * R} ${Math.sin(a) * R} L${Math.cos(b) * R} ${Math.sin(b) * R}Z" fill="${p.sol}" opacity=".10"/>`;
  }).join('');
  const raiosSvg = `<g class="raios" data-cx="${sx}" data-cy="${sy}" transform="translate(${sx} ${sy})">${raios}</g>`;
  let astro = `<circle cx="${sx}" cy="${sy}" r="${W * 0.42}" fill="url(#g${uid})" class="pulsa" data-cx="${sx}" data-cy="${sy}"/>`;
  if (sol) astro += `<circle cx="${sx}" cy="${sy}" r="${W * 0.1}" fill="${p.sol}"/>`;
  if (lua) astro += `<circle cx="${sx}" cy="${sy}" r="${W * 0.06}" fill="${p.sol}"/><circle cx="${sx + W * 0.03}" cy="${sy - W * 0.015}" r="${W * 0.055}" fill="${p.ceu[1]}" opacity=".0"/>`;
  let est = '';
  if (estrelas) {
    let seed = uid.length * 97 + 13;
    const rnd = () => ((seed = (seed * 9301 + 49297) % 233280) / 233280);
    for (let i = 0; i < 60; i++) est += `<circle class="estrela" data-f="${(rnd() * 6).toFixed(2)}" cx="${(rnd() * W).toFixed(0)}" cy="${(rnd() * H * 0.55).toFixed(0)}" r="${(1.5 + rnd() * 2.5).toFixed(1)}" fill="#fff"/>`;
  }
  const m = p.morro;
  const morros = `
    <path d="M0 ${H * 0.62} Q ${W * 0.25} ${H * 0.55} ${W * 0.5} ${H * 0.61} T ${W} ${H * 0.58} V ${H} H0Z" fill="${m[0]}"/>
    <path d="M0 ${H * 0.68} Q ${W * 0.3} ${H * 0.62} ${W * 0.6} ${H * 0.67} T ${W} ${H * 0.65} V ${H} H0Z" fill="${m[1]}"/>
    <path d="M0 ${H * 0.74} Q ${W * 0.4} ${H * 0.7} ${W * 0.75} ${H * 0.735} T ${W} ${H * 0.72} V ${H} H0Z" fill="${m[2]}"/>
    <rect y="${H * 0.8}" width="${W}" height="${H * 0.2}" fill="${p.chao}"/>`;
  return { fundo: s, raios: raiosSvg, astro: astro + est, frente: morros, chaoY: H * 0.8 };
}

function interior(tipo, { W, H, uid }) {
  const cfg = {
    'quarto-noite': { parede: ['#2C3D63', '#1C2947'], piso: '#3B2C3A', janela: 'noite' },
    'quarto-dia': { parede: ['#F2D9B6', '#E3BF93'], piso: '#9C6B4B', janela: 'dia' },
    escritorio: { parede: ['#CFE3E3', '#A9CACB'], piso: '#7A5A44', janela: 'dia' },
    sala: { parede: ['#E9C7A3', '#D2A27C'], piso: '#8A5A3E', janela: 'entardecer' },
  }[tipo];
  const pisoY = H * 0.78;
  const jx = W * 0.56, jy = H * 0.2, jw = W * 0.34, jh = H * 0.2;
  const jp = PALETAS[cfg.janela];
  let s = `<defs>${grad('p' + uid, cfg.parede)}${grad('j' + uid, jp.ceu)}</defs>`;
  s += `<rect width="${W}" height="${H}" fill="url(#p${uid})"/>`;
  s += `<rect x="${jx}" y="${jy}" width="${jw}" height="${jh}" rx="10" fill="url(#j${uid})" stroke="${L}" stroke-width="6"/>`;
  if (cfg.janela === 'noite') s += `<circle cx="${jx + jw * 0.7}" cy="${jy + jh * 0.32}" r="${jw * 0.1}" fill="#E8F1FF"/>` + [0.2, 0.45, 0.3, 0.6].map((f, i) => `<circle class="estrela" data-f="${i}" cx="${jx + jw * f}" cy="${jy + jh * (0.25 + i * 0.12)}" r="3" fill="#fff"/>`).join('');
  else s += `<circle cx="${jx + jw * 0.68}" cy="${jy + jh * 0.4}" r="${jw * 0.12}" fill="${jp.sol}"/>`;
  s += `<line x1="${jx + jw / 2}" y1="${jy}" x2="${jx + jw / 2}" y2="${jy + jh}" stroke="${L}" stroke-width="6"/><line x1="${jx}" y1="${jy + jh / 2}" x2="${jx + jw}" y2="${jy + jh / 2}" stroke="${L}" stroke-width="6"/>`;
  // feixe de luz da janela
  const luz = cfg.janela === 'noite' ? '#BFD4FF' : '#FFF1C8';
  const raios = `<path d="M${jx} ${jy + jh} L${jx + jw} ${jy + jh} L${jx + jw * 0.6} ${pisoY + 40} L${jx - jw * 0.7} ${pisoY + 40}Z" fill="${luz}" opacity=".13" class="pulsa-luz"/>`;
  const frente = `<rect y="${pisoY}" width="${W}" height="${H - pisoY}" fill="${cfg.piso}"/><rect y="${pisoY}" width="${W}" height="10" fill="${L}" opacity=".35"/>`;
  return { fundo: s, raios, astro: '', frente, chaoY: pisoY + 60 };
}

function grecia({ W, H, uid }) {
  const base = ceuAberto('areia', { W, H, uid, solY: 0.3 });
  let col = '';
  for (const x of [W * 0.06, W * 0.82]) {
    col += `<rect x="${x}" y="${H * 0.3}" width="${W * 0.12}" height="${H * 0.52}" fill="#F3E6CF" stroke="${L}" stroke-width="6"/>`;
    for (let k = 1; k < 4; k++) col += `<line x1="${x + (W * 0.12 * k) / 4}" y1="${H * 0.32}" x2="${x + (W * 0.12 * k) / 4}" y2="${H * 0.8}" stroke="#D8C6A6" stroke-width="5"/>`;
    col += `<rect x="${x - 15}" y="${H * 0.28}" width="${W * 0.12 + 30}" height="${H * 0.03}" fill="#F3E6CF" stroke="${L}" stroke-width="6"/>`;
  }
  return { ...base, frente: base.frente + col };
}

function cidade({ W, H, uid }) {
  const base = ceuAberto('entardecer', { W, H, uid, solY: 0.42, solX: 0.5, estrelas: true });
  let pr = '';
  const cores = ['#3B2A4A', '#4A3358', '#2F2240'];
  let x = -20, i = 0;
  while (x < W) {
    const w = 120 + ((i * 53) % 90), h = H * (0.18 + ((i * 37) % 20) / 100);
    pr += `<rect x="${x}" y="${H * 0.78 - h}" width="${w}" height="${h}" fill="${cores[i % 3]}"/>`;
    for (let yy = H * 0.78 - h + 30; yy < H * 0.76; yy += 60) for (let xx = x + 20; xx < x + w - 30; xx += 45) if ((xx * yy) % 7 < 3) pr += `<rect x="${xx}" y="${yy}" width="20" height="28" fill="#FFD38A" opacity=".85"/>`;
    x += w + 10; i++;
  }
  return { ...base, frente: pr + `<rect y="${H * 0.78}" width="${W}" height="${H * 0.22}" fill="#2A1C33"/>`, chaoY: H * 0.8 };
}

function mar({ W, H, uid }) {
  const base = ceuAberto('dia', { W, H, uid, solY: 0.28 });
  const ondas = [0.6, 0.66, 0.72].map((f, i) => `<path class="onda" data-f="${i}" d="M-100 ${H * f} Q ${W * 0.2} ${H * f - 25} ${W * 0.45} ${H * f} T ${W + 100} ${H * f} V ${H} H-100Z" fill="${['#4C93AE', '#3A7C99', '#2C6682'][i]}"/>`).join('');
  return { ...base, frente: ondas + `<rect y="${H * 0.8}" width="${W}" height="${H * 0.2}" fill="#E8CFA0"/>`, chaoY: H * 0.84 };
}

function cenario(nome, W, H, uid) {
  const o = { W, H, uid };
  switch (nome) {
    case 'amanhecer': return ceuAberto('amanhecer', o);
    case 'entardecer': return ceuAberto('entardecer', o);
    case 'noite': return ceuAberto('noite', { ...o, sol: false, lua: true, estrelas: true, solY: 0.2, solX: 0.7 });
    case 'dia': return ceuAberto('dia', o);
    case 'lilas': return ceuAberto('lilas', o);
    case 'grecia': return grecia(o);
    case 'cidade': return cidade(o);
    case 'mar': return mar(o);
    case 'quarto-noite': case 'quarto-dia': case 'escritorio': case 'sala': return interior(nome, o);
    default: throw new Error('cenário desconhecido: ' + nome);
  }
}

// ---------- PERSONAGENS ----------
// Origem: centro dos pés. Altura em pé ~ 560px (escala 1).
function cabeca(p, y) {
  const pele = p.pele, cab = p.cabelo || '#2B1D16';
  let h = '';
  // cabelo de trás
  if (p.estilo === 'longo') h += `<path d="M-74 ${y - 20} Q -80 ${y + 110} -40 ${y + 130} L40 ${y + 130} Q 80 ${y + 110} 74 ${y - 20} Q 60 ${y - 90} 0 ${y - 92} Q -60 ${y - 90} -74 ${y - 20}Z" fill="${cab}" stroke="${L}" stroke-width="5"/>`;
  h += `<circle cx="-62" cy="${y + 8}" r="14" fill="${pele}" stroke="${L}" stroke-width="5"/><circle cx="62" cy="${y + 8}" r="14" fill="${pele}" stroke="${L}" stroke-width="5"/>`;
  h += `<circle cx="0" cy="${y}" r="64" fill="${pele}" stroke="${L}" stroke-width="5"/>`;
  // cabelo da frente
  if (p.estilo === 'curto' || !p.estilo) h += `<path d="M-64 ${y - 6} Q -66 ${y - 72} 0 ${y - 70} Q 66 ${y - 72} 64 ${y - 6} Q 40 ${y - 40} 10 ${y - 44} Q -30 ${y - 40} -64 ${y - 6}Z" fill="${cab}" stroke="${L}" stroke-width="5"/>`;
  if (p.estilo === 'longo') h += `<path d="M-64 ${y - 2} Q -60 ${y - 72} 0 ${y - 70} Q 60 ${y - 72} 64 ${y - 2} Q 30 ${y - 50} -5 ${y - 48} Q -40 ${y - 40} -64 ${y - 2}Z" fill="${cab}" stroke="${L}" stroke-width="5"/>`;
  if (p.estilo === 'cacheado') h += [-48, -24, 0, 24, 48].map((dx, i) => `<circle cx="${dx}" cy="${y - 52 - (i % 2) * 8}" r="26" fill="${cab}" stroke="${L}" stroke-width="5"/>`).join('');
  if (p.estilo === 'coque') h += `<circle cx="0" cy="${y - 82}" r="26" fill="${cab}" stroke="${L}" stroke-width="5"/><path d="M-64 ${y - 4} Q -62 ${y - 70} 0 ${y - 68} Q 62 ${y - 70} 64 ${y - 4} Q 30 ${y - 46} 0 ${y - 46} Q -30 ${y - 46} -64 ${y - 4}Z" fill="${cab}" stroke="${L}" stroke-width="5"/>`;
  if (p.estilo === 'careca') h += `<path d="M-64 ${y - 4} Q -60 ${y - 30} -50 ${y - 36} M64 ${y - 4} Q 60 ${y - 30} 50 ${y - 36}" stroke="${cab}" stroke-width="16" fill="none" stroke-linecap="round"/>`;
  // rosto
  const olhoY = y + 2;
  const exp = p.expressao || 'neutro';
  h += `<g class="olhos" data-y="${olhoY}">`;
  if (exp === 'fechado') h += `<path d="M-34 ${olhoY} q 12 10 24 0 M10 ${olhoY} q 12 10 24 0" stroke="${L}" stroke-width="5" fill="none" stroke-linecap="round"/>`;
  else h += `<ellipse cx="-22" cy="${olhoY}" rx="14" ry="17" fill="#fff" stroke="${L}" stroke-width="4"/><ellipse cx="22" cy="${olhoY}" rx="14" ry="17" fill="#fff" stroke="${L}" stroke-width="4"/><circle cx="${-20 + (p.olhar || 0)}" cy="${olhoY + 3}" r="8" fill="${L}"/><circle cx="${24 + (p.olhar || 0)}" cy="${olhoY + 3}" r="8" fill="${L}"/>`;
  h += `</g>`;
  if (exp === 'triste' || exp === 'ansioso') h += `<path d="M-38 ${y - 24} l 22 6 M38 ${y - 24} l -22 6" stroke="${L}" stroke-width="5" stroke-linecap="round"/>`;
  const boca = { neutro: `M-16 ${y + 36} q 16 8 32 0`, feliz: `M-22 ${y + 30} q 22 22 44 0`, triste: `M-18 ${y + 42} q 18 -12 36 0`, ansioso: `M-16 ${y + 40} q 8 -6 16 0 q 8 6 16 0`, fechado: `M-18 ${y + 32} q 18 14 36 0`, surpreso: `` }[exp];
  if (exp === 'surpreso') h += `<ellipse cx="0" cy="${y + 38}" rx="10" ry="13" fill="${L}"/>`;
  else h += `<path d="${boca}" stroke="${L}" stroke-width="5" fill="none" stroke-linecap="round"/>`;
  if (p.barba) h += `<path d="M-58 ${y + 14} Q -50 ${y + 96} 0 ${y + 104} Q 50 ${y + 96} 58 ${y + 14} Q 40 ${y + 56} 0 ${y + 54} Q -40 ${y + 56} -58 ${y + 14}Z" fill="${p.barba}" stroke="${L}" stroke-width="5"/><path d="M-14 ${y + 40} q 14 6 28 0" stroke="${L}" stroke-width="4" fill="none"/>`;
  if (p.oculos) h += `<circle cx="-22" cy="${olhoY}" r="22" fill="none" stroke="${L}" stroke-width="5"/><circle cx="22" cy="${olhoY}" r="22" fill="none" stroke="${L}" stroke-width="5"/><line x1="0" y1="${olhoY}" x2="0" y2="${olhoY}" stroke="${L}"/>`;
  if (exp === 'ansioso') h += `<path class="suor" d="M58 ${y - 30} q 8 16 0 22 q -8 -6 0 -22Z" fill="#9AD3F0" stroke="${L}" stroke-width="3"/>`;
  return h;
}

function braco(x0, y0, pontos, cor, pele) {
  const d = `M${x0} ${y0} ` + pontos.map(([x, y]) => `L${x} ${y}`).join(' ');
  const mao = pontos[pontos.length - 1];
  return `<path d="${d}" stroke="${L}" stroke-width="36" fill="none" stroke-linecap="round" stroke-linejoin="round"/><path d="${d}" stroke="${cor}" stroke-width="26" fill="none" stroke-linecap="round" stroke-linejoin="round"/><circle cx="${mao[0]}" cy="${mao[1]}" r="17" fill="${pele}" stroke="${L}" stroke-width="5"/>`;
}

const POSES = {
  // [braço esquerdo (do observador), braço direito]
  'em-pe': [[[-78, -250], [-92, -150]], [[78, -250], [92, -150]]],
  acena: [[[-78, -250], [-92, -150]], [[100, -340], [120, -440]]],
  'bracos-abertos': [[[-120, -320], [-190, -380]], [[120, -320], [190, -380]]],
  'mao-queixo': [[[-78, -250], [-40, -210]], [[80, -260], [30, -390]]],
  'mao-cabeca': [[[-110, -330], [-62, -450]], [[110, -330], [62, -450]]],
  aponta: [[[-78, -250], [-92, -150]], [[120, -300], [200, -320]]],
  celular: [[[-60, -240], [-10, -280]], [[60, -240], [14, -280]]],
  livro: [[[-70, -240], [-30, -270]], [[70, -240], [30, -270]]],
  'maos-peito': [[[-60, -240], [-12, -300]], [[60, -240], [12, -290]]],
};

function pessoa(p) {
  const pele = p.pele || PELES[0];
  const roupa = p.roupa || '#4C7A9E';
  const cinto = p.cinto || '#E0B04A';
  const pose = p.pose || 'em-pe';
  const sentado = p.sentado;
  let s = '';
  if (!sentado) {
    s += `<g class="pernas">`;
    s += `<rect x="-42" y="-130" width="30" height="130" rx="12" fill="${p.calca || pele}" stroke="${L}" stroke-width="5"/><rect x="12" y="-130" width="30" height="130" rx="12" fill="${p.calca || pele}" stroke="${L}" stroke-width="5"/>`;
    s += `<ellipse cx="-30" cy="-4" rx="26" ry="12" fill="${L}"/><ellipse cx="30" cy="-4" rx="26" ry="12" fill="${L}"/></g>`;
  } else {
    s += `<rect x="-60" y="-120" width="120" height="44" rx="18" fill="${p.calca || roupa}" stroke="${L}" stroke-width="5"/>`;
    s += `<rect x="-52" y="-90" width="30" height="90" rx="12" fill="${p.calca || pele}" stroke="${L}" stroke-width="5"/><rect x="22" y="-90" width="30" height="90" rx="12" fill="${p.calca || pele}" stroke="${L}" stroke-width="5"/>`;
    s += `<ellipse cx="-38" cy="-4" rx="24" ry="11" fill="${L}"/><ellipse cx="38" cy="-4" rx="24" ry="11" fill="${L}"/>`;
  }
  const dy = sentado ? 40 : 0; // sentado: tronco mais baixo
  const T = (y) => y + dy;
  s += `<g transform="translate(0 ${dy})">`;
  // tronco
  s += `<path d="M-62 -330 Q -70 -330 -74 -300 L-86 ${sentado ? -130 : -120} Q 0 ${sentado ? -116 : -104} 86 ${sentado ? -130 : -120} L74 -300 Q 70 -330 62 -330Z" fill="${roupa}" stroke="${L}" stroke-width="5"/>`;
  if (cinto !== 'none') s += `<rect x="-76" y="-215" width="152" height="20" fill="${cinto}" stroke="${L}" stroke-width="4"/>`;
  if (p.manto) s += `<path d="M-62 -330 L-20 -330 L60 -130 L20 -125Z" fill="${p.manto}" stroke="${L}" stroke-width="5"/>`;
  s += `<rect x="-20" y="-352" width="40" height="30" fill="${pele}" stroke="${L}" stroke-width="5"/>`;
  const [be, bd] = POSES[pose];
  s += `<g class="braco-e">${braco(-62, -310, be, roupa, pele)}</g>`;
  s += `<g class="braco-d" data-pose="${pose}">${braco(62, -310, bd, roupa, pele)}</g>`;
  if (pose === 'celular') s += `<rect x="-26" y="-322" width="52" height="80" rx="9" fill="#1D2433" stroke="${L}" stroke-width="5"/><rect class="tela" x="-19" y="-314" width="38" height="62" rx="5" fill="#9AD8FF"/>`;
  if (pose === 'livro') s += `<path d="M-60 -300 L0 -285 L60 -300 L60 -235 L0 -220 L-60 -235Z" fill="#C8452D" stroke="${L}" stroke-width="5"/><path d="M0 -285 L0 -220" stroke="${L}" stroke-width="4"/>`;
  s += `<g class="cabeca">${cabeca(p, -420)}</g>`;
  s += `</g>`;
  return `<g class="pessoa" data-anima="${p.anima || 'respira'}">${s}</g>`;
}

function deitado(p) {
  // pessoa deitada na cama, coberta, vista de frente-lateral
  const pele = p.pele || PELES[0];
  let s = `<rect x="-300" y="-170" width="600" height="150" rx="20" fill="#7A5236" stroke="${L}" stroke-width="6"/>`;
  s += `<rect x="-320" y="-300" width="40" height="300" rx="10" fill="#5E3E2A" stroke="${L}" stroke-width="6"/><rect x="280" y="-220" width="40" height="220" rx="10" fill="#5E3E2A" stroke="${L}" stroke-width="6"/>`;
  s += `<rect x="-280" y="-250" width="150" height="80" rx="30" fill="#EDE6D6" stroke="${L}" stroke-width="6"/>`;
  s += `<g class="cabeca" transform="translate(-190 -230) rotate(-80) scale(.85)">${cabeca({ ...p, pele }, 0)}</g>`;
  s += `<path class="coberta" d="M-160 -230 Q 40 -280 280 -220 L280 -150 L-160 -150Z" fill="${p.roupa || '#5E7FB8'}" stroke="${L}" stroke-width="6"/>`;
  return `<g class="pessoa" data-anima="respira-lento">${s}</g>`;
}

// ---------- OBJETOS ----------
function objeto(o) {
  switch (o.tipo) {
    case 'coruja': {
      const c = o.cor || '#6B4E3A';
      return `<g class="flutua"><ellipse cx="0" cy="-110" rx="90" ry="110" fill="${c}" stroke="${L}" stroke-width="6"/><ellipse cx="0" cy="-80" rx="58" ry="70" fill="#E8D4B0" stroke="${L}" stroke-width="5"/><path d="M-80 -190 L-60 -250 L-30 -200Z M80 -190 L60 -250 L30 -200Z" fill="${c}" stroke="${L}" stroke-width="5"/><g class="olhos" data-y="-160"><circle cx="-36" cy="-160" r="32" fill="#F2C14E" stroke="${L}" stroke-width="5"/><circle cx="36" cy="-160" r="32" fill="#F2C14E" stroke="${L}" stroke-width="5"/><circle cx="-34" cy="-158" r="14" fill="${L}"/><circle cx="38" cy="-158" r="14" fill="${L}"/></g><path d="M-12 -125 L0 -100 L12 -125Z" fill="#E08A3C" stroke="${L}" stroke-width="4"/><path d="M-40 0 l0 14 M-28 0 l0 14 M28 0 l0 14 M40 0 l0 14" stroke="#E08A3C" stroke-width="8" stroke-linecap="round"/></g>`;
    }
    case 'mesa': return `<rect x="-260" y="-230" width="520" height="34" rx="8" fill="#8A5A3E" stroke="${L}" stroke-width="6"/><rect x="-230" y="-200" width="26" height="200" fill="#6E4630" stroke="${L}" stroke-width="5"/><rect x="204" y="-200" width="26" height="200" fill="#6E4630" stroke="${L}" stroke-width="5"/>${o.notebook ? `<path d="M-120 -236 L120 -236 L100 -380 L-100 -380Z" fill="#2E3648" stroke="${L}" stroke-width="6"/><rect class="tela" x="-86" y="-368" width="172" height="116" fill="#9AD8FF" opacity=".85"/>` : ''}${o.xicara ? `<rect x="150" y="-290" width="50" height="56" rx="10" fill="#EDE6D6" stroke="${L}" stroke-width="5"/><path class="vapor" d="M165 -305 q 10 -20 0 -40 M185 -305 q 10 -20 0 -40" stroke="#fff" stroke-width="5" fill="none" opacity=".7"/>` : ''}`;
    case 'cadeira': return `<rect x="-80" y="-130" width="160" height="26" rx="8" fill="#6E4630" stroke="${L}" stroke-width="5"/><rect x="-70" y="-104" width="20" height="104" fill="#5A3826" stroke="${L}" stroke-width="4"/><rect x="50" y="-104" width="20" height="104" fill="#5A3826" stroke="${L}" stroke-width="4"/>`;
    case 'banco': return `<rect x="-200" y="-130" width="400" height="30" rx="8" fill="#8A5A3E" stroke="${L}" stroke-width="5"/><rect x="-180" y="-100" width="24" height="100" fill="#5A3826"/><rect x="156" y="-100" width="24" height="100" fill="#5A3826"/>`;
    case 'arvore': return `<rect x="-26" y="-300" width="52" height="300" fill="#6E4630" stroke="${L}" stroke-width="6"/><circle cx="0" cy="-360" r="150" fill="${o.cor || '#5E9271'}" stroke="${L}" stroke-width="6"/><circle cx="-110" cy="-300" r="90" fill="${o.cor || '#5E9271'}" stroke="${L}" stroke-width="6"/><circle cx="110" cy="-300" r="90" fill="${o.cor || '#5E9271'}" stroke="${L}" stroke-width="6"/>`;
    case 'relogio': return `<g><circle cx="0" cy="0" r="80" fill="#EDE6D6" stroke="${L}" stroke-width="8"/><g class="ponteiro" data-vel="${o.vel || 60}"><line x1="0" y1="0" x2="0" y2="-58" stroke="${L}" stroke-width="7" stroke-linecap="round"/></g><line x1="0" y1="0" x2="36" y2="0" stroke="${L}" stroke-width="9" stroke-linecap="round"/><circle r="8" fill="${L}"/></g>`;
    case 'pensamento': {
      // nuvem de pensamento com rabiscos (pensamentos acelerados) ou ícones
      const r = o.raio || 170;
      let s = `<g class="flutua"><circle cx="-60" cy="140" r="22" fill="#fff" stroke="${L}" stroke-width="5"/><circle cx="-30" cy="${r - 10}" r="32" fill="#fff" stroke="${L}" stroke-width="5"/>`;
      s += `<path d="M${-r} 0 Q ${-r} ${-r * 0.8} ${-r * 0.3} ${-r * 0.7} Q 0 ${-r * 1.1} ${r * 0.4} ${-r * 0.72} Q ${r} ${-r * 0.7} ${r} 0 Q ${r} ${r * 0.6} ${r * 0.3} ${r * 0.55} Q 0 ${r * 0.8} ${-r * 0.4} ${r * 0.55} Q ${-r} ${r * 0.6} ${-r} 0Z" fill="#fff" stroke="${L}" stroke-width="6"/>`;
      if (o.conteudo === 'rabisco') s += `<path class="rabisco" d="M-90 -20 C -40 -110 40 60 90 -30 C 40 -120 -60 80 -100 10 C -50 -60 60 40 70 -60" stroke="#C8452D" stroke-width="9" fill="none" stroke-linecap="round"/>`;
      if (o.conteudo === 'pergunta') s += `<text x="0" y="40" text-anchor="middle" font-family="Barlow Condensed" font-weight="800" font-size="150" fill="#C8452D">?</text>`;
      if (o.conteudo === 'coracao') s += `<path d="M0 50 C -110 -20 -60 -110 0 -50 C 60 -110 110 -20 0 50Z" fill="#E0604A" stroke="${L}" stroke-width="6"/>`;
      if (o.conteudo === 'texto') s += `<text x="0" y="20" text-anchor="middle" font-family="Barlow Condensed" font-weight="800" font-size="${o.tamanho || 64}" fill="${L}">${o.texto}</text>`;
      return s + '</g>';
    }
    case 'livro': return `<path d="M-90 -40 L0 -20 L90 -40 L90 50 L0 70 L-90 50Z" fill="${o.cor || '#C8452D'}" stroke="${L}" stroke-width="6"/><path d="M0 -20 L0 70" stroke="${L}" stroke-width="5"/>`;
    case 'pergaminho': return `<rect x="-120" y="-150" width="240" height="300" rx="14" fill="#F3E6CF" stroke="${L}" stroke-width="6"/>${[-90, -50, -10, 30, 70].map((y) => `<line x1="-80" y1="${y}" x2="80" y2="${y}" stroke="#B9A27A" stroke-width="7" stroke-linecap="round"/>`).join('')}`;
    case 'celular-grande': return `<rect x="-110" y="-200" width="220" height="400" rx="30" fill="#1D2433" stroke="${L}" stroke-width="8"/><rect class="tela" x="-90" y="-170" width="180" height="340" rx="14" fill="#9AD8FF"/>${[0, 1, 2].map((i) => `<rect class="notif" data-i="${i}" x="-80" y="${-150 + i * 80}" width="160" height="60" rx="12" fill="#fff" stroke="${L}" stroke-width="4"/>`).join('')}`;
    case 'corrente': return Array.from({ length: 5 }, (_, i) => `<ellipse cx="${-160 + i * 80}" cy="0" rx="46" ry="28" fill="none" stroke="#8C96A3" stroke-width="16"/>`).join('');
    case 'balanca': return `<line x1="0" y1="-260" x2="0" y2="0" stroke="${L}" stroke-width="12"/><g class="balanca-braco"><line x1="-180" y1="-240" x2="180" y2="-240" stroke="${L}" stroke-width="12" stroke-linecap="round"/><path d="M-240 -140 Q -180 -100 -120 -140Z" fill="#E0B04A" stroke="${L}" stroke-width="6"/><path d="M120 -140 Q 180 -100 240 -140Z" fill="#E0B04A" stroke="${L}" stroke-width="6"/><line x1="-180" y1="-240" x2="-180" y2="-140" stroke="${L}" stroke-width="4"/><line x1="180" y1="-240" x2="180" y2="-140" stroke="${L}" stroke-width="4"/></g><rect x="-80" y="-14" width="160" height="20" rx="8" fill="${L}"/>`;
    case 'vela': return `<rect x="-30" y="-140" width="60" height="140" rx="8" fill="#EDE6D6" stroke="${L}" stroke-width="5"/><path class="chama" d="M0 -220 Q 30 -170 0 -145 Q -30 -170 0 -220Z" fill="#F2B45A" stroke="${L}" stroke-width="4"/><circle cx="0" cy="-175" r="90" fill="#F2B45A" opacity=".18" class="pulsa"/>`;
    default: throw new Error('objeto desconhecido: ' + o.tipo);
  }
}

module.exports = { cenario, pessoa, deitado, objeto, PELES, PALETAS, L };
