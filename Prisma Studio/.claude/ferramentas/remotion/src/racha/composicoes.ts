// Exemplo aprovado do estilo (anúncio "Racha", app fictício). Serve para consultar o código; não reaproveite textos, nomes ou a chamada.
import {Racha, DURACAO_RACHA} from './Filme';
import {RachaH} from './FilmeH';

export const COMPOSICOES = [
  {id: 'Racha', component: Racha, durationInFrames: DURACAO_RACHA, fps: 60, width: 1080, height: 1920, defaultProps: {comAudio: true}},
  {id: 'RachaH', component: RachaH, durationInFrames: DURACAO_RACHA, fps: 60, width: 1920, height: 1080, defaultProps: {comAudio: true}},
];
