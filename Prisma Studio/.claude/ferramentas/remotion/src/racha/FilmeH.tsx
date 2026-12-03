// "Racha" horizontal — 1920x1080, 60 fps. Mesma narração, mesmos tempos e mesma trilha da versão vertical.
import React from 'react';
import {AbsoluteFill, Audio, staticFile} from 'remotion';
import {C} from './base';
import {Cena, Grao} from './ui';
import {Cena5} from './cenas';
import {Cena1H, Cena2aH, Cena2bH, Cena3H, Cena4H, Cena9H, Cena10H} from './cenasH';
import {PalcoH} from './palcoH';

export const RachaH: React.FC<{comAudio: boolean}> = ({comAudio}) => (
  <AbsoluteFill style={{background: '#000'}}>
    <Cena id="h1" de={0} ate={C.c1} whipIn={false}><Cena1H /></Cena>
    <Cena id="h2a" de={C.c1} ate={C.c2}><Cena2aH /></Cena>
    <Cena id="h2b" de={C.c2} ate={C.circ + 0.4} whipOut={false}><Cena2bH /></Cena>
    <Cena id="h3" de={C.circ} ate={C.c4} whipIn={false}><Cena3H /></Cena>
    <Cena id="h4" de={C.c4} ate={C.c5}><Cena4H /></Cena>
    <Cena id="h5" de={C.c5} ate={C.c6}><Cena5 /></Cena>
    <Cena id="h678" de={C.c6} ate={C.c7}><PalcoH /></Cena>
    <Cena id="h9" de={C.c7} ate={C.c8}><Cena9H /></Cena>
    <Cena id="h10" de={C.c8} ate={C.fim + 1} whipOut={false}><Cena10H /></Cena>
    <Grao forca={0.09} />
    {comAudio && <Audio src={staticFile('racha/mix.wav')} />}
  </AbsoluteFill>
);
