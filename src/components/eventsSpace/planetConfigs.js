/**
 * Visual configuration for each event planet, keyed by event id from store/events.js.
 */

export const PLANET_VISUAL_CONFIGS = {
  // 01 · Codewars
  6: {
    designation: "Helios Forge",
    planetClass: "Forged Battleworld · Orbital Ring",
    themeNote: "Scorched cratered crust, amber magma veins & titanium ring",
    mapUrl: "/planets/scifi_magma_crater.jpg",
    shaderMode: "volcanicForge",
    useDirectSciFiShader: true,
    side: 1, // right
    radiusRatio: 1.15,
    visibleFraction: 0.56,
    yOffset: 0.04,
    rotationSpeed: 0.015,
    cloudSpeed: 0.02,
    axialTilt: [0.16, 0.0, -0.14],
    cloudOpacity: 0.0,
    ambientLevel: 0.14,
    emissionBoost: 1.5,
    bumpStrength: 1.25,
    sharpen: 0.48,
    roughness: 0.84,
    atmosphereColor: "#d98238",
    atmosphereInnerColor: "#ffdfb8",
    atmosphereIntensity: 0.56,
    atmosphereScale: 1.044,
    sunColor: "#ffebd2",
    rimColor: "#e69245",
    nebulaTintA: "#120905",
    nebulaTintB: "#261409",
    accentHex: "#f59e42",
    accentGlow: "rgba(245, 158, 66, 0.3)",
    megastructure: "orbitalDysonRing",
    hasRings: false,
    moonType: "forgeMoon",
    sunGlint: true,
    sunGlintColor: "#ffe2bc",
    exposureBoost: 1.08,
  },

  // 02 · Arithmetica
  7: {
    designation: "Vectoria",
    planetClass: "Quantum Prism World",
    themeNote: "Swirling cobalt, cyan-white & magenta plasma storm world",
    mapUrl: "/planets/scifi_plasma_cyan.jpg",
    shaderMode: "glacialRelic",
    useDirectSciFiShader: true,
    side: -1, // left
    radiusRatio: 1.12,
    visibleFraction: 0.56,
    yOffset: -0.03,
    rotationSpeed: -0.016,
    cloudSpeed: 0.028,
    axialTilt: [0.14, 0.0, 0.18],
    cloudOpacity: 0.0,
    ambientLevel: 0.24,
    emissionBoost: 1.05,
    bumpStrength: 0.55,
    sharpen: 0.52,
    roughness: 0.42,
    atmosphereColor: "#38b6ff",
    atmosphereInnerColor: "#e6f7ff",
    atmosphereIntensity: 0.82,
    atmosphereScale: 1.05,
    sunColor: "#e6f7ff",
    rimColor: "#54c9ff",
    nebulaTintA: "#040c1f",
    nebulaTintB: "#0b244d",
    accentHex: "#38bdf8",
    accentGlow: "rgba(56, 189, 248, 0.34)",
    megastructure: null,
    hasRings: false,
    moonType: null,
    sunGlint: true,
    sunGlintColor: "#d9f4ff",
    exposureBoost: 1.06,
  },

  // 03 · Capture the Flag
  1: {
    designation: "Aegis-09",
    planetClass: "Fortified Cyber-World",
    themeNote: "Dark obsidian crust & luminous concentric megacity grids",
    mapUrl: "/planets/scifi_cyber_obsidian_hd.webp",
    shaderMode: "obsidianCitadel",
    useDirectSciFiShader: true,
    side: 1, // right
    radiusRatio: 1.12,
    visibleFraction: 0.56,
    yOffset: 0.05,
    rotationSpeed: 0.014,
    cloudSpeed: -0.014,
    axialTilt: [-0.14, 0.0, -0.16],
    cloudOpacity: 0.0,
    ambientLevel: 0.14,
    emissionBoost: 1.18,
    bumpStrength: 0.55,
    sharpen: 0.25,
    roughness: 0.72,
    atmosphereColor: "#269ab8",
    atmosphereInnerColor: "#b8f1ff",
    atmosphereIntensity: 0.58,
    atmosphereScale: 1.044,
    sunColor: "#e6f5ff",
    rimColor: "#2fd1eb",
    nebulaTintA: "#040d14",
    nebulaTintB: "#0a2130",
    accentHex: "#38d4eb",
    accentGlow: "rgba(56, 212, 235, 0.3)",
    megastructure: null,
    hasRings: false,
    moonType: "sentinelMoon",
    sunGlint: true,
    sunGlintColor: "#c4f1ff",
    exposureBoost: 1.08,
  },

  // 04 · Vista
  3: {
    designation: "Optica Prime",
    planetClass: "Optical Canyon World",
    themeNote: "Copper badlands, carved canyons & golden dust storms",
    mapUrl: "/planets/scifi_amber_storm.jpg",
    shaderMode: "aridCanyon",
    useDirectSciFiShader: true,
    side: -1, // left
    radiusRatio: 1.11,
    visibleFraction: 0.56,
    yOffset: 0.05,
    rotationSpeed: 0.014,
    cloudSpeed: 0.02,
    axialTilt: [0.22, 0.0, 0.24],
    cloudOpacity: 0.0,
    ambientLevel: 0.16,
    emissionBoost: 0.85,
    bumpStrength: 1.35,
    sharpen: 0.5,
    roughness: 0.86,
    atmosphereColor: "#cf8344",
    atmosphereInnerColor: "#fae0c0",
    atmosphereIntensity: 0.48,
    atmosphereScale: 1.042,
    sunColor: "#ffeed6",
    rimColor: "#d99252",
    nebulaTintA: "#160d07",
    nebulaTintB: "#29180c",
    accentHex: "#e6a05c",
    accentGlow: "rgba(230, 160, 92, 0.28)",
    megastructure: null,
    hasRings: false,
    moonType: "phobos",
    sunGlint: true,
    sunGlintColor: "#f7dcbe",
    exposureBoost: 1.05,
  },

  // 05 · Enigma
  2: {
    designation: "Synapse-V",
    planetClass: "Emerald Neural World",
    themeNote: "Luminous jade canyons, golden energy veins & polar aurora",
    mapUrl: "/planets/2k_venus_surface.jpg",
    nightMapUrl: "/planets/2k_earth_nightmap.jpg",
    cloudMapUrl: "/planets/2k_earth_clouds.jpg",
    shaderMode: "neuralGiant",
    useEnigmaShader: true,
    useDirectSciFiShader: false,
    side: 1, // right
    radiusRatio: 1.16,
    visibleFraction: 0.56,
    yOffset: -0.04,
    rotationSpeed: 0.015,
    cloudSpeed: 0.02,
    axialTilt: [0.16, 0.0, -0.14],
    cloudOpacity: 0.0,
    roughness: 0.74,
    atmosphereColor: "#14d9b5",
    atmosphereInnerColor: "#ffeeb8",
    atmosphereIntensity: 0.82,
    atmosphereScale: 1.052,
    sunColor: "#fff8e8",
    rimColor: "#2ef0c9",
    nebulaTintA: "#041210",
    nebulaTintB: "#0b2e29",
    accentHex: "#2dd4bf",
    accentGlow: "rgba(45, 212, 191, 0.34)",
    megastructure: null,
    hasRings: false,
    moonType: "europa",
    sunGlint: true,
    sunGlintColor: "#d6fff6",
    exposureBoost: 1.08,
  },

  // 06 · HaXplore
  4: {
    designation: "Nexterra",
    planetClass: "Frontier Biosphere World",
    themeNote: "Bioluminescent sapphire seas & sculpted fractal continents",
    mapUrl: "/planets/scifi_biotech_earth_hd.webp",
    shaderMode: "earthHabitat",
    useDirectSciFiShader: true,
    side: -1, // left
    radiusRatio: 1.14,
    visibleFraction: 0.56,
    yOffset: 0.03,
    rotationSpeed: 0.015,
    cloudSpeed: 0.024,
    axialTilt: [0.24, 0.0, 0.32],
    cloudOpacity: 0.0,
    ambientLevel: 0.16,
    emissionBoost: 0.65,
    bumpStrength: 0.45,
    sharpen: 0.25,
    roughness: 0.52,
    atmosphereColor: "#38a3f0",
    atmosphereInnerColor: "#c7ecff",
    atmosphereIntensity: 0.72,
    atmosphereScale: 1.048,
    sunColor: "#fff6e8",
    rimColor: "#54b8ff",
    nebulaTintA: "#04101f",
    nebulaTintB: "#0a2440",
    accentHex: "#60b8fa",
    accentGlow: "rgba(96, 184, 250, 0.32)",
    megastructure: null,
    hasRings: false,
    moonType: "earthMoon",
    sunGlint: true,
    sunGlintColor: "#dceeff",
    exposureBoost: 1.08,
  },

  // 07 · Manthan
  5: {
    designation: "Kronos Core",
    planetClass: "Cipher-Ring Giant",
    themeNote: "Deep cobalt eddies & translucent cyan circuit planetary rings",
    mapUrl: "/planets/scifi_kronos_blue.jpg",
    ringMapUrl: "/planets/2k_saturn_ring_alpha.png",
    shaderMode: "kronosSaturn",
    useDirectSciFiShader: true,
    side: 1, // right
    radiusRatio: 1.04,
    visibleFraction: 0.56,
    yOffset: -0.02,
    rotationSpeed: -0.016,
    cloudSpeed: -0.025,
    axialTilt: [0.34, 0.0, -0.3],
    cloudOpacity: 0.0,
    ambientLevel: 0.18,
    emissionBoost: 1.12,
    bumpStrength: 0.65,
    sharpen: 0.54,
    roughness: 0.64,
    atmosphereColor: "#2490cf",
    atmosphereInnerColor: "#aae6ff",
    atmosphereIntensity: 0.68,
    atmosphereScale: 1.048,
    sunColor: "#def2ff",
    rimColor: "#3cb5ed",
    nebulaTintA: "#030714",
    nebulaTintB: "#071836",
    accentHex: "#48c7f0",
    accentGlow: "rgba(72, 199, 240, 0.32)",
    megastructure: "kronosRingArray",
    hasRings: true,
    ringInner: 1.24,
    ringOuter: 2.38,
    ringTilt: [1.26, -0.2, -0.3],
    ringTechMode: true,
    moonType: "kronosMoon",
    sunGlint: true,
    sunGlintColor: "#b8e6f7",
    exposureBoost: 1.12,
  },
};

const DEFAULT_CONFIG = PLANET_VISUAL_CONFIGS["1"];

export function getPlanetConfig(eventId, fallbackIndex = 0) {
  const base = PLANET_VISUAL_CONFIGS[String(eventId)] || DEFAULT_CONFIG;
  return {
    ...base,
    side: fallbackIndex % 2 === 0 ? 1 : -1,
  };
}

/**
 * Safely copy and sort events chronologically without mutating src/store/events.js
 */
export function getSortedEvents(rawEvents) {
  return [...rawEvents].sort((a, b) => {
    const parseDate = (str) => {
      if (!str) return Number.MAX_SAFE_INTEGER;
      const head = str.split(",").slice(0, 2).join(",");
      const time = new Date(head).getTime();
      return Number.isNaN(time) ? Number.MAX_SAFE_INTEGER : time;
    };
    return parseDate(a.date) - parseDate(b.date);
  });
}

export function stripHtml(html) {
  if (!html) return "";
  return html
    .replace(/<br\s*\/?>/gi, "\n")
    .replace(/<\/(p|li|ul|ol|div)>/gi, "\n")
    .replace(/<[^>]+>/g, " ")
    .replace(/&nbsp;/gi, " ")
    .replace(/&amp;/gi, "&")
    .replace(/[ \t]+/g, " ")
    .replace(/\n\s*\n+/g, "\n")
    .trim();
}

export function getOverviewLines(event) {
  const text = stripHtml(event?.overview || "");
  if (!text) return [];
  return text
    .split(/\n|•/)
    .map((line) => line.trim())
    .filter((line) => line.length > 0);
}

export function getAttentionLink(event) {
  if (!event?.registration_attention) return null;
  const match = event.registration_attention.match(/href=['"]([^'"]+)['"]/i);
  if (!match) return null;
  const url = match[1];
  let label = "External Portal";
  if (/hackerrank/i.test(url)) label = "Register on HackerRank";
  else if (/programmingpathshala/i.test(url)) label = "Assessment Portal";
  else if (/unstop/i.test(url)) label = "Register on Unstop";
  return { url, label };
}

export function getEventMetaTags(event) {
  const tags = [];
  const fullText = `${event?.overview || ""} ${event?.description || ""}`;

  if (event?.max_members === 1) {
    tags.push("Individual");
  } else if (event?.max_members > 1) {
    tags.push(`Team · Up to ${event.max_members}`);
  }

  if (/Kaggle/i.test(fullText)) tags.push("Kaggle");
  else if (/CTFd/i.test(fullText)) tags.push("CTFd");
  else if (/CodeChef/i.test(fullText)) tags.push("CodeChef");
  else if (/HackerRank/i.test(fullText)) tags.push("HackerRank");

  if (/1st and 2nd years/i.test(fullText)) tags.push("1st & 2nd Years");

  const durationMatch = fullText.match(
    /\b(\d+\s*(?:-|\s)?(?:hours?|hrs?|days?|mins?))\b/i
  );
  if (durationMatch) {
    tags.push(durationMatch[1].replace(/\s+/g, " "));
  }

  return tags;
}

export function getPrizeSummary(event) {
  if (!event?.prizes) return null;
  const text = stripHtml(event.prizes)
    .split(/\n|•/)
    .map((s) => s.trim())
    .filter(Boolean);
  const rupeeLines = text.filter((l) => l.includes("₹"));
  if (rupeeLines.length > 0) {
    const total = rupeeLines.reduce((sum, line) => {
      const m = line.match(/₹\s*([\d,]+)/);
      if (!m) return sum;
      return sum + parseInt(m[1].replace(/,/g, ""), 10);
    }, 0);
    return {
      headline:
        total > 0
          ? `₹${total.toLocaleString("en-IN")} Prize Pool`
          : rupeeLines[0],
      lines: rupeeLines,
    };
  }
  return {
    headline: text.find((l) => !/^prizes:?$/i.test(l)) || "Details TBA",
    lines: text.filter((l) => !/^prizes:?$/i.test(l)),
  };
}
