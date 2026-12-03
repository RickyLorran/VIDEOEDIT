// Root do Prisma: registra as composições que cada projeto declara em src/<projeto>/composicoes.ts
import React from 'react';
import {Composition} from 'remotion';
import {TODAS} from './projetos';

export const Root = () => (
  <>
    {TODAS.map((c: any) => (
      <Composition key={c.id} id={c.id} component={c.component} durationInFrames={c.durationInFrames}
        fps={c.fps} width={c.width} height={c.height} defaultProps={c.defaultProps ?? {}} />
    ))}
  </>
);
