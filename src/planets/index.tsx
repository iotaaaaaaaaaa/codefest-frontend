'use client';

import { Planet, type PlanetProps } from './Planet';
import type { BodyId } from './catalog';

export { Planet, useReducedMotion } from './Planet';
export { planetPoster } from './posters';
export { bodies, bodyIds } from './catalog';
export type { PlanetProps, RenderMode } from './Planet';
export type { BodyId } from './catalog';

function componentFor(body: BodyId, displayName: string) {
  function PlanetComponent(props: PlanetProps) {
    return <Planet {...props} body={body} />;
  }
  PlanetComponent.displayName = displayName;
  return PlanetComponent;
}

export const Sun = componentFor('sun', 'Sun');
export const Mercury = componentFor('mercury', 'Mercury');
export const Venus = componentFor('venus', 'Venus');
export const Earth = componentFor('earth', 'Earth');
export const Mars = componentFor('mars', 'Mars');
export const Jupiter = componentFor('jupiter', 'Jupiter');
export const Saturn = componentFor('saturn', 'Saturn');
export const Uranus = componentFor('uranus', 'Uranus');
export const Neptune = componentFor('neptune', 'Neptune');
