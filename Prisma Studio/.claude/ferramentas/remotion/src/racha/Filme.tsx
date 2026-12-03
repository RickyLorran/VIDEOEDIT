// "Racha" — anúncio vertical de um app que não existe. 1080x1920, 60 fps.
import React from 'react';
import {AbsoluteFill, Audio, staticFile} from 'remotion';
import {C, DUR} from './base';
import {Cena, Grao} from './ui';
import {Cena1, Cena2a, Cena2b, Cena3, Cena4, Cena5, Cena9, Cena10} from './cenas';
import {Palco} from './palco';

export const DURACAO_RACHA = DUR;

export const Racha: React.FC<{comAudio: boolean}> = ({comAudio}) => (
  <AbsoluteFill style={{background: '#000'}}>
    <Cena id="s1" de={0} ate={C.c1} whipIn={false}><Cena1 /></Cena>
    <Cena id="s2a" de={C.c1} ate={C.c2}><Cena2a /></Cena>
    <Cena id="s2b" de={C.c2} ate={C.circ + 0.4} whipOut={false}><Cena2b /></Cena>
    <Cena id="s3" de={C.circ} ate={C.c4} whipIn={false}><Cena3 /></Cena>
    <Cena id="s4" de={C.c4} ate={C.c5}><Cena4 /></Cena>
    <Cena id="s5" de={C.c5} ate={C.c6}><Cena5 /></Cena>
    <Cena id="s678" de={C.c6} ate={C.c7}><Palco /></Cena>
    <Cena id="s9" de={C.c7} ate={C.c8}><Cena9 /></Cena>
    <Cena id="s10" de={C.c8} ate={C.fim + 1} whipOut={false}><Cena10 /></Cena>
    <Grao forca={0.09} />
    {comAudio && <Audio src={staticFile('racha/mix.wav')} />}
  </AbsoluteFill>
);
