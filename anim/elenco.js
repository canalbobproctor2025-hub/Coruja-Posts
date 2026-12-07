// Personagens fixos da Coruja Analítica: mesma aparência em todos os Reels e posts.
const B = { cinto: 'none' };
const ELENCO = {
  ana: { ...B, pele: '#B7794E', estilo: 'longo', cabelo: '#3A2418', roupa: '#5E7FB8' },
  pedro: { ...B, pele: '#E0A97A', estilo: 'curto', cabelo: '#4A2E1E', roupa: '#4C7A9E', calca: '#2E3648' },
  julia: { ...B, pele: '#F1C8A0', estilo: 'coque', cabelo: '#8A4A26', roupa: '#C8452D', calca: '#3A3346' },
  lucas: { ...B, pele: '#6B4330', estilo: 'cacheado', cabelo: '#1E1410', roupa: '#5E9271', calca: '#2E3648' },
  carla: { ...B, pele: '#8D5B3C', estilo: 'cacheado', cabelo: '#2B1D16', roupa: '#E08A3C', calca: '#3A3346' },
  rafael: { ...B, pele: '#C98B5E', estilo: 'curto', cabelo: '#2B1D16', barba: '#3A2418', roupa: '#6C5290', calca: '#2E3648' },
  marina: { ...B, pele: '#E0A97A', estilo: 'longo', cabelo: '#C9963E', roupa: '#5E9271' },
  bia: { ...B, pele: '#B7794E', estilo: 'coque', cabelo: '#1E1410', roupa: '#A784C2', calca: '#2E3648' },
  joao: { ...B, pele: '#C98B5E', estilo: 'careca', cabelo: '#CFCFCF', barba: '#DADADA', oculos: true, roupa: '#8A5A3E', calca: '#4A3A2E' },
  camila: { ...B, pele: '#6B4330', estilo: 'longo', cabelo: '#1E1410', roupa: '#E0604A' },
  tiago: { ...B, pele: '#F1C8A0', estilo: 'curto', cabelo: '#2B1D16', oculos: true, roupa: '#4C7A9E', calca: '#2E3648' },
  pesquisador: { ...B, pele: '#E0A97A', estilo: 'curto', cabelo: '#7A7A7A', oculos: true, roupa: '#F4F4F4', calca: '#4A4A5A' },
  seneca: { ...B, pele: '#E0A97A', estilo: 'careca', cabelo: '#8A8A8A', barba: '#9A9A9A', roupa: '#F3E6CF', manto: '#C8452D' },
  epicteto: { ...B, pele: '#C98B5E', estilo: 'curto', cabelo: '#5A4A3A', barba: '#5A4A3A', roupa: '#D9C9A8', manto: '#6B4E3A' },
  marco: { ...B, pele: '#E0A97A', estilo: 'cacheado', cabelo: '#8A6A4A', barba: '#8A6A4A', roupa: '#F3E6CF', manto: '#6C5290' },
  socrates: { ...B, pele: '#D89A6A', estilo: 'careca', cabelo: '#CFCFCF', barba: '#E2E2E2', roupa: '#EDE6D6', manto: '#5E7FB8' },
  epicuro: { ...B, pele: '#E0A97A', estilo: 'curto', cabelo: '#6A5A4A', barba: '#6A5A4A', roupa: '#F3E6CF', manto: '#5E9271' },
};
// Completa um elemento do roteiro: {"p":"ana","pose":"..."} vira uma pessoa com a aparência fixa.
function resolver(e, padrao = { x: 540, y: 1540, escala: 1.2 }) {
  if (e.p) {
    if (!ELENCO[e.p]) throw new Error('personagem desconhecido: ' + e.p);
    return { ...padrao, tipo: e.tipo || 'pessoa', ...ELENCO[e.p], ...e };
  }
  return { ...padrao, ...e };
}
module.exports = { ELENCO, resolver };
