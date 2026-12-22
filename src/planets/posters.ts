import type { BodyId } from './catalog';

const posters: Record<BodyId, string> = {
  sun: new URL('../assets/aphelion/poster-sun.webp', import.meta.url).href,
  mercury: new URL('../assets/aphelion/poster-mercury.webp', import.meta.url).href,
  venus: new URL('../assets/aphelion/poster-venus.webp', import.meta.url).href,
  earth: new URL('../assets/aphelion/poster-earth.webp', import.meta.url).href,
  mars: new URL('../assets/aphelion/poster-mars.webp', import.meta.url).href,
  jupiter: new URL('../assets/aphelion/poster-jupiter.webp', import.meta.url).href,
  saturn: new URL('../assets/aphelion/poster-saturn.webp', import.meta.url).href,
  uranus: new URL('../assets/aphelion/poster-uranus.webp', import.meta.url).href,
  neptune: new URL('../assets/aphelion/poster-neptune.webp', import.meta.url).href,
};

export function planetPoster(body: BodyId) {
  return posters[body];
}
