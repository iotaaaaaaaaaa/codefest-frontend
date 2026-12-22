const sun = new URL('../assets/aphelion/sun.webp', import.meta.url).href;
const mercury = new URL('../assets/aphelion/mercury.webp', import.meta.url).href;
const venus = new URL('../assets/aphelion/venus.webp', import.meta.url).href;
const earth = new URL('../assets/aphelion/earth.webp', import.meta.url).href;
const mars = new URL('../assets/aphelion/mars.webp', import.meta.url).href;
const jupiter = new URL('../assets/aphelion/jupiter.webp', import.meta.url).href;
const saturn = new URL('../assets/aphelion/saturn.webp', import.meta.url).href;
const uranus = new URL('../assets/aphelion/uranus.webp', import.meta.url).href;
const neptune = new URL('../assets/aphelion/neptune.webp', import.meta.url).href;
const rings = new URL('../assets/aphelion/rings.webp', import.meta.url).href;
const clouds = new URL('../assets/aphelion/clouds.webp', import.meta.url).href;

export const bodyIds = [
  'sun', 'mercury', 'venus', 'earth', 'mars', 'jupiter', 'saturn', 'uranus', 'neptune',
] as const;

export type BodyId = typeof bodyIds[number];
type Vector = readonly [number, number, number];

export interface BodyData {
  name: string;
  kind: string;
  description: string;
  diameter: string;
  solarDistance: string;
  orbitalPeriod: string;
  rotation: string;
  color: string;
  texture: string;
  atmosphere: Vector;
  axis: Vector;
  phase: number;
  rotationDirection?: 1 | -1;
  rings?: 'saturn' | 'uranus';
  emissive?: boolean;
  clouds?: boolean;
}

export const ringTexture = rings;
export const cloudTexture = clouds;

export const bodies: Record<BodyId, BodyData> = {
  sun: {
    name: 'Sun', kind: 'G-type star',
    description: 'A sphere of hot plasma at the center of the solar system. Its light and heat reach every planet in this atlas.',
    diameter: '1.39 million km', solarDistance: '—', orbitalPeriod: '—', rotation: '≈ 25 days at equator',
    color: '#ff9b40', texture: sun, phase: 0.13, axis: [-0.04, 1, 0.09], atmosphere: [1, 0.36, 0.06], emissive: true,
  },
  mercury: {
    name: 'Mercury', kind: 'Terrestrial planet',
    description: 'The closest planet to the Sun is a small, rocky world. Its ancient, cratered surface bears a record of billions of years of impacts.',
    diameter: '4,879 km', solarDistance: '0.39 AU', orbitalPeriod: '88 days', rotation: '58.6 days',
    color: '#d0b29d', texture: mercury, phase: 0.01, axis: [0, 1, 0.02], atmosphere: [0, 0, 0],
  },
  venus: {
    name: 'Venus', kind: 'Terrestrial planet',
    description: 'A shroud of sulfuric acid clouds hides the surface of Venus. Its dense carbon dioxide atmosphere traps enough heat to make it the hottest planet.',
    diameter: '12,104 km', solarDistance: '0.72 AU', orbitalPeriod: '225 days', rotation: '243 days',
    color: '#eac084', texture: venus, phase: 0.22, axis: [0.04, 1, 0.10], atmosphere: [0.85, 0.55, 0.25], rotationDirection: -1,
  },
  earth: {
    name: 'Earth', kind: 'Terrestrial planet',
    description: 'Oceans cover most of our home planet. An envelope of air and moving clouds surrounds the only world known to support life.',
    diameter: '12,756 km', solarDistance: '1.00 AU', orbitalPeriod: '365.2 days', rotation: '23.9 hours',
    color: '#79b9f9', texture: earth, phase: -0.035, axis: [0.25, 1, 0.14], atmosphere: [0.09, 0.35, 1], clouds: true,
  },
  mars: {
    name: 'Mars', kind: 'Terrestrial planet',
    description: 'Iron oxide dust gives Mars its familiar red hue. The planet is home to Olympus Mons and the vast Valles Marineris canyon system.',
    diameter: '6,792 km', solarDistance: '1.52 AU', orbitalPeriod: '687 days', rotation: '24.6 hours',
    color: '#ed976e', texture: mars, phase: 0.18, axis: [-0.22, 1, 0.13], atmosphere: [0.45, 0.12, 0.055],
  },
  jupiter: {
    name: 'Jupiter', kind: 'Gas giant',
    description: 'High-speed winds stretch Jupiter’s clouds into alternating bands. The Great Red Spot is an enormous storm that has persisted for centuries.',
    diameter: '142,984 km', solarDistance: '5.20 AU', orbitalPeriod: '11.9 years', rotation: '9.9 hours',
    color: '#e7ae8c', texture: jupiter, phase: 0.31, axis: [-0.07, 1, 0.08], atmosphere: [0.38, 0.22, 0.15],
  },
  saturn: {
    name: 'Saturn', kind: 'Gas giant',
    description: 'Broad bands of ice and rock circle this pale gold giant. From a distance the rings look solid, but they are made of countless individual particles.',
    diameter: '120,536 km', solarDistance: '9.54 AU', orbitalPeriod: '29.5 years', rotation: '10.7 hours',
    color: '#eabe85', texture: saturn, phase: 0.09, axis: [-0.37, 0.84, 0.43], atmosphere: [0.53, 0.31, 0.15], rings: 'saturn',
  },
  uranus: {
    name: 'Uranus', kind: 'Ice giant',
    description: 'Uranus rolls through its orbit on a dramatically tilted axis. Methane gives its atmosphere a pale blue-green color.',
    diameter: '51,118 km', solarDistance: '19.2 AU', orbitalPeriod: '84 years', rotation: '17.2 hours',
    color: '#a6e1e7', texture: uranus, phase: 0.21, axis: [0.82, 0.19, 0.49], atmosphere: [0.22, 0.56, 0.62], rotationDirection: -1,
  },
  neptune: {
    name: 'Neptune', kind: 'Ice giant',
    description: 'The farthest planet orbits in dim sunlight. Winds in its cold atmosphere can whip faster than the speed of sound on Earth.',
    diameter: '49,528 km', solarDistance: '30.1 AU', orbitalPeriod: '165 years', rotation: '16.1 hours',
    color: '#91aaff', texture: neptune, phase: 0.32, axis: [-0.27, 1, 0.14], atmosphere: [0.18, 0.29, 0.95],
  },
};
