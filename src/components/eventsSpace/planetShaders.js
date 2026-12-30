import * as THREE from "three";

/**
 * GLSL shader constructors for planet surfaces, clouds, atmosphere, rings,
 * sun-glint flare, deep-space backdrop, starfield, and thruster plumes.
 */

const SHADER_MODE_INDEX = {
  volcanicForge: 0,
  glacialRelic: 1,
  obsidianCitadel: 2,
  aridCanyon: 3,
  neuralGiant: 4,
  earthHabitat: 5,
  kronosSaturn: 6,
};

/**
 * Custom shader for Enigma combining radar topography, night lights, and clouds.
 */
export function createEnigmaPlanetMaterial(
  surfaceTex,
  nightTex,
  cloudTex,
  sunDirVec
) {
  return new THREE.ShaderMaterial({
    uniforms: {
      uSurfaceMap: { value: surfaceTex },
      uNightMap: { value: nightTex },
      uCloudMap: { value: cloudTex },
      uSunDir: { value: sunDirVec.clone().normalize() },
      uCloudOffset: { value: 0.0 },
    },
    vertexShader: /* glsl */ `
      varying vec2 vUv;
      varying vec3 vWorldNormal;
      varying vec3 vWorldPos;
      varying vec3 vLocalPos;
      void main() {
        vUv = uv;
        vLocalPos = normalize(position);
        vec4 wp = modelMatrix * vec4(position, 1.0);
        vWorldPos = wp.xyz;
        vWorldNormal = normalize(mat3(modelMatrix) * normal);
        gl_Position = projectionMatrix * viewMatrix * wp;
      }
    `,
    fragmentShader: /* glsl */ `
      precision mediump float;
      uniform sampler2D uSurfaceMap;
      uniform sampler2D uNightMap;
      uniform sampler2D uCloudMap;
      uniform vec3 uSunDir;
      uniform float uCloudOffset;

      varying vec2 vUv;
      varying vec3 vWorldNormal;
      varying vec3 vWorldPos;
      varying vec3 vLocalPos;

      float luma(vec3 c) {
        return dot(c, vec3(0.299, 0.587, 0.114));
      }

      void main() {
        vec3 Ngeom = normalize(vWorldNormal);
        vec3 V = normalize(cameraPosition - vWorldPos);
        vec3 L = normalize(uSunDir);

        vec3 raw = texture2D(uSurfaceMap, vUv).rgb;
        float epsX = 0.0006;
        float epsY = 0.0011;
        vec3 sR = texture2D(uSurfaceMap, vec2(fract(vUv.x + epsX), vUv.y)).rgb;
        vec3 sL = texture2D(uSurfaceMap, vec2(fract(vUv.x - epsX), vUv.y)).rgb;
        vec3 sU = texture2D(uSurfaceMap, vec2(vUv.x, clamp(vUv.y + epsY, 0.0, 1.0))).rgb;
        vec3 sD = texture2D(uSurfaceMap, vec2(vUv.x, clamp(vUv.y - epsY, 0.0, 1.0))).rgb;
        float hC = luma(raw);
        float hR = luma(sR);
        float hL = luma(sL);
        float hU = luma(sU);
        float hD = luma(sD);

        // Crisp finite-difference terrain relief normals
        vec3 upRef = abs(Ngeom.y) < 0.99 ? vec3(0.0, 1.0, 0.0) : vec3(1.0, 0.0, 0.0);
        vec3 T = normalize(cross(upRef, Ngeom));
        vec3 B = normalize(cross(Ngeom, T));
        vec3 N = normalize(Ngeom + (T * (hL - hR) + B * (hD - hU)) * 2.8);

        // Map elevation to emerald-teal basins and bronze-gold ridges
        float t = smoothstep(0.08, 0.92, hC);
        vec3 deepBasin = vec3(0.02, 0.075, 0.105);
        vec3 jadePlain = vec3(0.06, 0.34, 0.32);
        vec3 bronzeRidge = vec3(0.76, 0.62, 0.38);
        vec3 groundCol = mix(deepBasin, jadePlain, smoothstep(0.0, 0.54, t));
        groundCol = mix(groundCol, bronzeRidge, smoothstep(0.56, 1.0, t));

        // Subtle luminous wispy emerald-ivory storm clouds drifting cleanly
        vec2 cUv = vec2(fract(vUv.x * 1.15 + uCloudOffset), vUv.y);
        float cloud = smoothstep(0.38, 0.9, texture2D(uCloudMap, cUv).r) * 0.28;
        vec3 surface = mix(groundCol, vec3(0.72, 0.97, 0.92), cloud);

        float NdotL = dot(N, L);
        float NdotLg = dot(Ngeom, L);
        float diff = max(0.0, (NdotL + 0.12) / 1.12);
        float dayMask = smoothstep(-0.26, 0.28, NdotLg);
        float nightMask = smoothstep(0.18, -0.32, NdotLg);

        // Specular sunlight glint off dark mineral/liquid basins
        float basinMask = smoothstep(0.45, 0.14, t) * (1.0 - cloud * 1.6);
        vec3 H = normalize(L + V);
        float spec = pow(max(dot(N, H), 0.0), 40.0) * basinMask * 0.52 * dayMask;

        vec3 lit = surface * (vec3(1.0, 0.96, 0.88) * diff * 1.38 * dayMask + vec3(0.04, 0.1, 0.11))
                 + vec3(0.75, 1.0, 0.94) * spec;

        // Highlight ridge edges with emissive veins
        float ridgeEdge = abs(hL - hR) + abs(hD - hU);
        float veinMask = smoothstep(0.032, 0.135, ridgeEdge) * smoothstep(0.48, 0.94, hC);
        float veinPulse = 0.88 + 0.12 * sin(uCloudOffset * 85.0 + vUv.x * 18.0 + vUv.y * 12.0);
        vec3 veinCol = mix(vec3(0.12, 0.95, 0.78), vec3(1.0, 0.78, 0.34), smoothstep(0.62, 0.94, hC));
        lit += veinCol * veinMask * 1.25 * veinPulse * mix(0.68, 1.45, nightMask);

        // Night-side city light clusters across the dark hemisphere
        vec3 nightMap = texture2D(uNightMap, vec2(fract(vUv.x + 0.22), vUv.y)).rgb;
        float city = smoothstep(0.05, 0.62, luma(nightMap));
        vec3 cityCol = mix(vec3(0.22, 0.98, 0.88), vec3(1.0, 0.8, 0.36), smoothstep(0.18, 0.78, nightMap.r));
        lit += cityCol * city * 1.75 * (1.0 - cloud * 0.55) * mix(0.35, 1.35, nightMask);

        // Polar aurora bands along high latitudes
        float polar = smoothstep(0.56, 0.86, abs(vLocalPos.y)) * smoothstep(0.97, 0.72, abs(vLocalPos.y));
        float wave = 0.5 + 0.5 * sin(atan(vLocalPos.z, vLocalPos.x) * 7.0 + uCloudOffset * 32.0 + vLocalPos.y * 16.0);
        float aurora = polar * smoothstep(0.35, 0.92, wave);
        vec3 auroraCol = mix(vec3(0.12, 0.96, 0.72), vec3(0.96, 0.82, 0.38), smoothstep(0.65, 0.88, abs(vLocalPos.y)));
        lit += auroraCol * aurora * 0.72;

        // Luminous warm-emerald twilight band across terminator
        float twilight = exp(-pow((NdotLg + 0.01) * 7.0, 2.0));
        lit += vec3(0.18, 0.78, 0.68) * twilight * 0.24;

        // Electric emerald-aqua Fresnel rim hugging horizon edge
        float fresnel = pow(1.0 - max(dot(Ngeom, V), 0.0), 3.8);
        lit += mix(vec3(0.12, 0.86, 0.74), vec3(0.95, 0.92, 0.72), pow(fresnel, 2.0) * 0.42)
             * fresnel * (0.28 + 0.88 * smoothstep(-0.38, 0.68, NdotLg));

        gl_FragColor = vec4(lit * 1.08, 1.0);
      }
    `,
  });
}

export function createSciFiPlanetMaterial(config, mapTex, sunDirVec) {
  const mode = SHADER_MODE_INDEX[config.shaderMode] ?? 0;
  return new THREE.ShaderMaterial({
    uniforms: {
      uMap: { value: mapTex },
      uSunDir: { value: sunDirVec.clone().normalize() },
      uSunColor: { value: new THREE.Color(config.sunColor || "#fff4e0") },
      uAtmoColor: { value: new THREE.Color(config.atmosphereColor || "#88bbff") },
      uAtmoInner: {
        value: new THREE.Color(config.atmosphereInnerColor || "#ffffff"),
      },
      uBumpStrength: { value: config.bumpStrength ?? 1.2 },
      uSharpen: { value: config.sharpen ?? 0.45 },
      uRoughness: { value: config.roughness ?? 0.78 },
      uAmbient: { value: config.ambientLevel ?? 0.14 },
      uEmissionBoost: { value: config.emissionBoost ?? 1.25 },
      uMode: { value: mode },
      uTime: { value: 0 },
      uBoost: { value: config.exposureBoost ?? 1.06 },
    },
    vertexShader: /* glsl */ `
      varying vec2 vUv;
      varying vec3 vWorldNormal;
      varying vec3 vWorldPos;
      void main() {
        vUv = uv;
        vec4 wp = modelMatrix * vec4(position, 1.0);
        vWorldPos = wp.xyz;
        vWorldNormal = normalize(mat3(modelMatrix) * normal);
        gl_Position = projectionMatrix * viewMatrix * wp;
      }
    `,
    fragmentShader: /* glsl */ `
      precision mediump float;
      uniform sampler2D uMap;
      uniform vec3 uSunDir;
      uniform vec3 uSunColor;
      uniform vec3 uAtmoColor;
      uniform vec3 uAtmoInner;
      uniform float uBumpStrength;
      uniform float uSharpen;
      uniform float uRoughness;
      uniform float uAmbient;
      uniform float uEmissionBoost;
      uniform float uMode;
      uniform float uTime;
      uniform float uBoost;

      varying vec2 vUv;
      varying vec3 vWorldNormal;
      varying vec3 vWorldPos;

      float luma(vec3 c) {
        return dot(c, vec3(0.299, 0.587, 0.114));
      }

      void main() {
        vec3 Ngeom = normalize(vWorldNormal);
        vec3 V = normalize(cameraPosition - vWorldPos);
        vec3 L = normalize(uSunDir);

        vec3 raw = texture2D(uMap, vUv).rgb;
        float epsX = 0.0007;
        float epsY = 0.0012;
        vec3 sR = texture2D(uMap, vec2(fract(vUv.x + epsX), vUv.y)).rgb;
        vec3 sL = texture2D(uMap, vec2(fract(vUv.x - epsX), vUv.y)).rgb;
        vec3 sU = texture2D(uMap, vec2(vUv.x, clamp(vUv.y + epsY, 0.0, 1.0))).rgb;
        vec3 sD = texture2D(uMap, vec2(vUv.x, clamp(vUv.y - epsY, 0.0, 1.0))).rgb;
        float hR = luma(sR);
        float hL = luma(sL);
        float hU = luma(sU);
        float hD = luma(sD);

        // Clean clamped unsharp-mask clarity (sharp fine streets & coastlines, zero halo ringing!)
        vec3 minN = min(min(sR, sL), min(sU, sD));
        vec3 maxN = max(max(sR, sL), max(sU, sD));
        vec3 blur = (sR + sL + sU + sD) * 0.25;
        raw = clamp(raw + (raw - blur) * uSharpen, minN * 0.9, maxN * 1.1);

        vec3 upRef = abs(Ngeom.y) < 0.99 ? vec3(0.0, 1.0, 0.0) : vec3(1.0, 0.0, 0.0);
        vec3 T = normalize(cross(upRef, Ngeom));
        vec3 B = normalize(cross(Ngeom, T));
        vec3 N = normalize(Ngeom + (T * (hL - hR) + B * (hD - hU)) * uBumpStrength);

        float NdotL = dot(N, L);
        float NdotLg = dot(Ngeom, L);
        float diff = max(0.0, (NdotL + 0.1) / 1.1);
        float dayMask = smoothstep(-0.28, 0.3, NdotLg);
        float nightMask = smoothstep(0.14, -0.34, NdotLg);

        vec3 H = normalize(L + V);
        float isWet = 0.0;
        if (uMode > 4.5 && uMode < 5.5) {
          isWet = smoothstep(0.04, 0.18, raw.b - raw.r * 0.85);
        }
        float specPow = mix(14.0, 62.0, max(1.0 - uRoughness, isWet * 0.85));
        float spec = pow(max(dot(N, H), 0.0), specPow) * mix(0.2, 0.65, isWet) * dayMask;

        vec3 lit = raw * (uSunColor * diff * 1.24 * dayMask + vec3(uAmbient)) + uSunColor * spec;

        vec3 emissive = vec3(0.0);
        if (uMode < 0.5) {
          float heat = clamp((raw.r - raw.b * 1.55) * 2.2, 0.0, 1.0) * smoothstep(0.22, 0.68, raw.r);
          float pulse = 0.92 + 0.08 * sin(uTime * 1.6 + vUv.x * 14.0 + vUv.y * 9.0);
          emissive = mix(vec3(1.0, 0.38, 0.05), vec3(1.0, 0.78, 0.25), smoothstep(0.35, 0.92, raw.r))
                   * heat * uEmissionBoost * pulse * mix(0.75, 1.35, nightMask);
        } else if (uMode < 1.5) {
          float bright = smoothstep(0.25, 0.92, luma(raw));
          float magenta = smoothstep(0.06, 0.26, raw.r - raw.g * 0.6);
          vec3 glowCol = mix(raw * 1.22, vec3(0.86, 0.55, 1.0), magenta * 0.42);
          emissive = glowCol * (0.28 + 0.52 * bright) * uEmissionBoost;
        } else if (uMode < 2.5) {
          float cityLuma = smoothstep(0.42, 0.9, luma(raw));
          float cyanTint = smoothstep(0.04, 0.22, max(raw.g, raw.b) - raw.r * 0.72);
          emissive = raw * cityLuma * mix(0.65, 1.15, cyanTint) * uEmissionBoost * mix(0.28, 1.05, nightMask);
        } else if (uMode < 3.5) {
          float city = smoothstep(0.45, 0.85, raw.r) * smoothstep(0.06, 0.25, raw.r - raw.b);
          emissive = vec3(1.0, 0.72, 0.34) * city * 0.28 * nightMask;
        } else if (uMode < 4.5) {
          float lightning = smoothstep(0.42, 0.88, luma(raw)) * smoothstep(0.02, 0.18, raw.b - raw.g * 0.7);
          float pulse = 0.85 + 0.15 * sin(uTime * 2.4 + vUv.x * 18.0);
          emissive = mix(vec3(0.68, 0.52, 1.0), vec3(0.75, 0.9, 1.0), smoothstep(0.55, 0.92, luma(raw)))
                   * lightning * uEmissionBoost * pulse * mix(0.35, 1.05, nightMask);
        } else if (uMode < 5.5) {
          // Gentle crisp bioluminescence strictly on brightest reef veins — zero blown-out cyan puddles!
          float bio = smoothstep(0.58, 0.9, raw.g) * smoothstep(0.14, 0.34, raw.b - raw.r);
          emissive = vec3(0.16, 0.74, 0.92) * bio * 0.24 * nightMask;
        } else {
          float cyan = smoothstep(0.32, 0.86, raw.b) * smoothstep(0.08, 0.32, raw.b - raw.r * 0.85);
          emissive = vec3(0.24, 0.78, 1.0) * cyan * 0.36 * mix(0.35, 0.9, nightMask);
        }

        lit += emissive;

        float twilight = exp(-pow((NdotLg + 0.02) * 7.0, 2.0));
        lit += uAtmoColor * twilight * 0.14;

        float fresnel = pow(1.0 - max(dot(Ngeom, V), 0.0), 4.6);
        lit += mix(uAtmoColor, uAtmoInner, pow(fresnel, 1.6) * 0.5) * fresnel * (0.24 + 0.72 * smoothstep(-0.4, 0.7, NdotLg));

        gl_FragColor = vec4(lit * uBoost, 1.0);
      }
    `,
  });
}

export function createPlanetSurfaceMaterial(config, mapTex, sunDirVec) {
  const mode = SHADER_MODE_INDEX[config.shaderMode] ?? 0;
  return new THREE.ShaderMaterial({
    uniforms: {
      uMap: { value: mapTex },
      uSunDir: { value: sunDirVec.clone().normalize() },
      uSunColor: { value: new THREE.Color(config.sunColor || "#fff4e0") },
      uTintDark: { value: new THREE.Color(config.tintDark || "#111118") },
      uTintMid: { value: new THREE.Color(config.tintMid || "#787888") },
      uTintHigh: { value: new THREE.Color(config.tintHigh || "#f0f0f5") },
      uNightColor: { value: new THREE.Color(config.nightColor || "#ffaa55") },
      uNightIntensity: { value: config.nightIntensity ?? 0.6 },
      uAtmoColor: { value: new THREE.Color(config.atmosphereColor || "#88bbff") },
      uBumpStrength: { value: config.bumpStrength ?? 2.0 },
      uRoughness: { value: config.roughness ?? 0.8 },
      uMode: { value: mode },
      uTime: { value: 0 },
      uBoost: { value: config.exposureBoost ?? 1.0 },
    },
    vertexShader: /* glsl */ `
      varying vec2 vUv;
      varying vec3 vWorldNormal;
      varying vec3 vWorldPos;
      varying vec3 vLocalPos;
      void main() {
        vUv = uv;
        vLocalPos = normalize(position);
        vec4 wp = modelMatrix * vec4(position, 1.0);
        vWorldPos = wp.xyz;
        vWorldNormal = normalize(mat3(modelMatrix) * normal);
        gl_Position = projectionMatrix * viewMatrix * wp;
      }
    `,
    fragmentShader: /* glsl */ `
      precision highp float;
      uniform sampler2D uMap;
      uniform vec3 uSunDir;
      uniform vec3 uSunColor;
      uniform vec3 uTintDark;
      uniform vec3 uTintMid;
      uniform vec3 uTintHigh;
      uniform vec3 uNightColor;
      uniform float uNightIntensity;
      uniform vec3 uAtmoColor;
      uniform float uBumpStrength;
      uniform float uSharpen;
      uniform float uRoughness;
      uniform float uMode;
      uniform float uTime;
      uniform float uBoost;

      varying vec2 vUv;
      varying vec3 vWorldNormal;
      varying vec3 vWorldPos;
      varying vec3 vLocalPos;

      float hash21(vec2 p) {
        p = fract(p * vec2(234.34, 435.345));
        p += dot(p, p + 34.23);
        return fract(p.x * p.y);
      }

      float luma(vec3 c) {
        return dot(c, vec3(0.299, 0.587, 0.114));
      }

      float valueNoise(vec2 p) {
        vec2 i = floor(p);
        vec2 f = fract(p);
        f = f * f * (3.0 - 2.0 * f);
        return mix(
          mix(hash21(i), hash21(i + vec2(1.0, 0.0)), f.x),
          mix(hash21(i + vec2(0.0, 1.0)), hash21(i + vec2(1.0, 1.0)), f.x),
          f.y
        );
      }

      void main() {
        vec3 Ngeom = normalize(vWorldNormal);
        vec3 V = normalize(cameraPosition - vWorldPos);
        vec3 L = normalize(uSunDir);

        // Sample 2K photographic map + neighbor heights for crisp relief normals
        vec3 raw = texture2D(uMap, vUv).rgb;
        float epsX = 0.0012;
        float epsY = 0.0022;
        float hC = luma(raw);
        float hR = luma(texture2D(uMap, vec2(fract(vUv.x + epsX), vUv.y)).rgb);
        float hL = luma(texture2D(uMap, vec2(fract(vUv.x - epsX), vUv.y)).rgb);
        float hU = luma(texture2D(uMap, vec2(vUv.x, clamp(vUv.y + epsY, 0.0, 1.0))).rgb);
        float hD = luma(texture2D(uMap, vec2(vUv.x, clamp(vUv.y - epsY, 0.0, 1.0))).rgb);

        // Construct tangent basis from world normal
        vec3 upRef = abs(Ngeom.y) < 0.99 ? vec3(0.0, 1.0, 0.0) : vec3(1.0, 0.0, 0.0);
        vec3 T = normalize(cross(upRef, Ngeom));
        vec3 B = normalize(cross(Ngeom, T));
        vec3 N = normalize(Ngeom + (T * (hL - hR) + B * (hD - hU)) * uBumpStrength);

        // Rich cinematic color grading from 2K map luminance + subtle original hue
        float contrast = smoothstep(0.06, 0.94, hC);
        vec3 graded = mix(uTintDark, uTintMid, smoothstep(0.0, 0.56, contrast));
        graded = mix(graded, uTintHigh, smoothstep(0.52, 1.0, contrast));

        // Preserve photographic texture micro-hue for arid canyon / storm giants
        if (uMode > 2.5 && uMode < 3.5) {
          graded = mix(graded, raw * 0.96, 0.48);
        } else if (uMode > 3.5 && uMode < 4.5) {
          // Authentic Juno muted storm-slate / taupe / ivory bands (NOT cartoon pink/purple!)
          float band = abs(sin(vLocalPos.y * 20.0));
          graded = mix(graded, raw * vec3(0.84, 0.84, 0.9), 0.36 + 0.1 * band);
        } else if (uMode > 5.5) {
          // Deep midnight-navy Saturn (Reference 2): moody sapphire zonal bands
          float band1 = 0.5 + 0.5 * sin(vLocalPos.y * 30.0 + (hC - 0.5) * 4.2);
          float band2 = 0.5 + 0.5 * sin(vLocalPos.y * 12.0 - (hC - 0.5) * 2.0);
          float jet = smoothstep(0.78, 0.98, band1) * smoothstep(0.0, 0.65, 1.0 - abs(vLocalPos.y));
          graded = mix(graded, uTintHigh * 1.15, jet * 0.28 * band2);
          graded *= mix(0.72, 1.12, hC);
        }

        // Wrapped planetary Lambert lighting (cinematic soft terminator)
        float NdotL = dot(N, L);
        float NdotLg = dot(Ngeom, L);
        float diff = max(0.0, (NdotL + 0.08) / 1.08);
        float terminatorMask = smoothstep(-0.22, 0.24, NdotLg);

        // Specular sheen for ice / gas-giant upper haze / molten rock
        vec3 H = normalize(L + V);
        float specPow = mix(10.0, 64.0, 1.0 - uRoughness);
        float spec = pow(max(dot(N, H), 0.0), specPow) * (1.0 - uRoughness) * 0.45 * terminatorMask;

        // Ambient bounce on shadowed side so silhouette reads with real depth
        vec3 lit = graded * (uSunColor * diff * 1.28 * terminatorMask + vec3(0.025, 0.032, 0.05))
                 + uSunColor * spec;

        // Subtle warm/colored atmospheric twilight band right across terminator
        float twilight = exp(-pow((NdotLg + 0.02) * 7.2, 2.0));
        lit += uAtmoColor * twilight * 0.16;

        // Night-side distinctive world signatures (visible strictly on shadow hemisphere!)
        float nightMask = smoothstep(0.06, -0.32, NdotLg);
        vec3 nightGlow = vec3(0.0);

        if (uMode < 0.5) {
          // HELIOS FORGE (Ref 1): Subtle high-altitude industrial colony grids + faint thermal veins
          float lava = smoothstep(0.78, 0.96, hC) * valueNoise(vUv * vec2(26.0, 13.0) + vec2(0.0, uTime * 0.008));
          vec2 gridCell = floor(vUv * vec2(128.0, 64.0));
          vec2 gridFrac = fract(vUv * vec2(128.0, 64.0)) - 0.5;
          float cluster = smoothstep(0.74, 0.94, valueNoise(vUv * vec2(12.0, 6.0) + 4.1));
          float node = smoothstep(0.18, 0.04, length(gridFrac)) * step(0.68, hash21(gridCell));
          float pulse = 0.88 + 0.12 * sin(uTime * 1.4 + hash21(gridCell) * 6.28);
          nightGlow = (uNightColor * lava * 0.34 + vec3(1.0, 0.78, 0.48) * node * cluster * 1.3 * pulse) * nightMask;
        } else if (uMode < 1.5) {
          // AXIOM ARCHIVE: Subtle geometric latitude survey arcs gleaming in polar ice
          float latLine = smoothstep(0.985, 1.0, cos(vLocalPos.y * 16.0));
          float lonLine = smoothstep(0.992, 1.0, cos(atan(vLocalPos.z, vLocalPos.x) * 12.0));
          nightGlow = uNightColor * (latLine * 0.32 + lonLine * 0.2) * nightMask * 0.55;
        } else if (uMode < 2.5) {
          // AEGIS-09: Encrypted cyan bunker networks & citadel clusters on dark side
          vec2 cell = floor(vUv * vec2(78.0, 39.0));
          vec2 f = fract(vUv * vec2(78.0, 39.0)) - 0.5;
          float zone = smoothstep(0.68, 0.88, valueNoise(vUv * vec2(9.0, 5.0) + 7.2));
          float dotPt = smoothstep(0.2, 0.04, length(f)) * step(0.68, hash21(cell));
          float link = (smoothstep(0.05, 0.0, abs(f.x)) + smoothstep(0.05, 0.0, abs(f.y))) * step(0.84, hash21(cell + 13.0));
          float flicker = 0.75 + 0.25 * sin(uTime * 2.2 + hash21(cell) * 12.0);
          nightGlow = (uNightColor * (dotPt * 1.1 + link * 0.45) + vec3(1.0, 0.65, 0.25) * dotPt * step(0.92, hash21(cell + 3.0))) * zone * flicker * nightMask;
        } else if (uMode < 3.5) {
          // OPTICA PRIME: Tiny sparse research outpost beacons along canyons
          vec2 cell = floor(vUv * vec2(62.0, 31.0));
          float outpost = step(0.975, hash21(cell)) * smoothstep(0.26, 0.05, length(fract(vUv * vec2(62.0, 31.0)) - 0.5));
          nightGlow = uNightColor * outpost * 1.15 * nightMask;
        } else if (uMode < 4.5) {
          // SYNAPSE-V: Sub-cloud violet/cyan lightning storm arcs on deep night side
          float cellN = valueNoise(vUv * vec2(22.0, 14.0) + vec2(uTime * 0.04, 0.0));
          float flash = smoothstep(0.76, 0.94, cellN) * (0.55 + 0.45 * sin(uTime * 3.1 + vLocalPos.x * 9.0));
          nightGlow = mix(uNightColor, vec3(0.45, 0.85, 1.0), 0.3) * flash * 0.55 * nightMask;
        } else if (uMode > 5.5) {
          // KRONOS CORE (Ref 2): Subtle electric-cyan polar aurora & equatorial energy filaments
          float polar = smoothstep(0.68, 0.94, abs(vLocalPos.y));
          float auroraWave = 0.5 + 0.5 * sin(atan(vLocalPos.z, vLocalPos.x) * 6.0 + uTime * 0.55 + vLocalPos.y * 12.0);
          float aurora = polar * smoothstep(0.42, 0.92, auroraWave) * smoothstep(0.98, 0.72, abs(vLocalPos.y));
          float eqLine = exp(-pow(vLocalPos.y * 14.0, 2.0)) * smoothstep(0.68, 0.95, valueNoise(vec2(vUv.x * 26.0 - uTime * 0.04, vUv.y * 4.0)));
          nightGlow = uNightColor * (aurora * 0.65 + eqLine * 0.35) * mix(0.32, 1.0, nightMask);
        }

        lit += nightGlow * uNightIntensity;

        // Crisp atmospheric Fresnel rim light (dramatic cinema backlit curve!)
        float fresnel = pow(1.0 - max(dot(Ngeom, V), 0.0), 3.6);
        lit += uAtmoColor * fresnel * (0.14 + 0.82 * smoothstep(-0.28, 0.72, NdotLg));

        gl_FragColor = vec4(lit * uBoost, 1.0);
      }
    `,
  });
}

/**
 * Animated translucent cloud deck floating just above the planetary surface.
 */
export function createCloudLayerMaterial(config, cloudTex, sunDirVec) {
  return new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    uniforms: {
      uCloudMap: { value: cloudTex },
      uColor: { value: new THREE.Color(config.cloudColor || "#ffffff") },
      uOpacity: { value: config.cloudOpacity ?? 0.3 },
      uSunDir: { value: sunDirVec.clone().normalize() },
      uOffset: { value: 0 },
    },
    vertexShader: /* glsl */ `
      varying vec2 vUv;
      varying vec3 vWorldNormal;
      varying vec3 vWorldPos;
      void main() {
        vUv = uv;
        vec4 wp = modelMatrix * vec4(position, 1.0);
        vWorldPos = wp.xyz;
        vWorldNormal = normalize(mat3(modelMatrix) * normal);
        gl_Position = projectionMatrix * viewMatrix * wp;
      }
    `,
    fragmentShader: /* glsl */ `
      precision mediump float;
      uniform sampler2D uCloudMap;
      uniform vec3 uColor;
      uniform float uOpacity;
      uniform vec3 uSunDir;
      uniform float uOffset;
      varying vec2 vUv;
      varying vec3 vWorldNormal;
      varying vec3 vWorldPos;

      void main() {
        vec3 N = normalize(vWorldNormal);
        vec3 V = normalize(cameraPosition - vWorldPos);
        vec3 L = normalize(uSunDir);
        float c = texture2D(uCloudMap, vec2(fract(vUv.x + uOffset), vUv.y)).r;
        float sunMix = smoothstep(-0.24, 0.45, dot(N, L));
        float fresnel = pow(1.0 - max(dot(N, V), 0.0), 2.6);
        vec3 col = uColor * mix(0.05, 1.25, sunMix) + uColor * fresnel * 0.25 * sunMix;
        float alpha = smoothstep(0.18, 0.88, c) * uOpacity * mix(0.28, 1.0, sunMix);
        if (alpha < 0.01) discard;
        gl_FragColor = vec4(col, alpha);
      }
    `,
  });
}

/** Earth day/night/cloud shader using 2K day, night, and cloud maps. */
export function createEarthMaterial(dayTex, nightTex, cloudTex, sunDirVec) {
  return new THREE.ShaderMaterial({
    uniforms: {
      uDayMap: { value: dayTex },
      uNightMap: { value: nightTex },
      uCloudMap: { value: cloudTex },
      uSunDir: { value: sunDirVec.clone().normalize() },
      uCloudOffset: { value: 0.0 },
    },
    vertexShader: /* glsl */ `
      varying vec2 vUv;
      varying vec3 vWorldNormal;
      varying vec3 vWorldPos;
      void main() {
        vUv = uv;
        vec4 wp = modelMatrix * vec4(position, 1.0);
        vWorldPos = wp.xyz;
        vWorldNormal = normalize(mat3(modelMatrix) * normal);
        gl_Position = projectionMatrix * viewMatrix * wp;
      }
    `,
    fragmentShader: /* glsl */ `
      precision highp float;
      uniform sampler2D uDayMap;
      uniform sampler2D uNightMap;
      uniform sampler2D uCloudMap;
      uniform vec3 uSunDir;
      uniform float uCloudOffset;
      varying vec2 vUv;
      varying vec3 vWorldNormal;
      varying vec3 vWorldPos;

      void main() {
        vec3 N = normalize(vWorldNormal);
        vec3 V = normalize(cameraPosition - vWorldPos);
        vec3 L = normalize(uSunDir);
        float NdotL = dot(N, L);

        vec3 dayCol = texture2D(uDayMap, vUv).rgb;
        vec3 nightCol = texture2D(uNightMap, vUv).rgb;
        vec2 cUv = vec2(fract(vUv.x + uCloudOffset), vUv.y);
        float cloud = texture2D(uCloudMap, cUv).r;

        float dayMix = smoothstep(-0.2, 0.26, NdotL);
        float diff = max(NdotL, 0.0);

        // Crisp sunlight specular glint over deep sapphire oceans
        float isOcean = smoothstep(0.03, 0.14, dayCol.b - dayCol.r);
        vec3 H = normalize(L + V);
        float spec = pow(max(dot(N, H), 0.0), 56.0) * isOcean * (1.0 - cloud * 0.85) * 0.78 * dayMix;

        // Slight cool sapphire grade for deep cinematic look
        vec3 gradedDay = mix(dayCol, dayCol * vec3(0.86, 0.96, 1.12), isOcean * 0.55);
        vec3 dayLit = mix(gradedDay, vec3(0.95, 0.98, 1.0), cloud * 0.82) * (0.06 + diff * 1.32) + vec3(spec);

        // Warm golden glittering city lights strictly across the curved night terminator
        vec3 nightLit = nightCol * vec3(1.4, 1.04, 0.62) * 1.7 * (1.0 - cloud * 0.62) + gradedDay * 0.024;

        // Rich azure-gold twilight scattering
        float twilight = exp(-pow((NdotL + 0.02) * 7.8, 2.0));
        vec3 col = mix(nightLit, dayLit, dayMix) + vec3(0.16, 0.48, 0.92) * twilight * 0.22;

        // Blue Rayleigh horizon limb sheen
        float fresnel = pow(1.0 - max(dot(N, V), 0.0), 3.8);
        col += vec3(0.24, 0.64, 1.0) * fresnel * (0.14 + 0.8 * dayMix);

        gl_FragColor = vec4(col, 1.0);
      }
    `,
  });
}

/**
 * Two-tone back-side Rayleigh atmospheric scattering shell.
 */
export function createAtmosphereMaterial(config, sunDirVec) {
  return new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    side: THREE.BackSide,
    uniforms: {
      uColor: { value: new THREE.Color(config.atmosphereColor) },
      uInnerColor: {
        value: new THREE.Color(config.atmosphereInnerColor || "#ffffff"),
      },
      uIntensity: { value: config.atmosphereIntensity ?? 0.65 },
      uSunDir: { value: sunDirVec.clone().normalize() },
      uScrollGlow: { value: 0.0 },
    },
    vertexShader: /* glsl */ `
      varying vec3 vWorldNormal;
      varying vec3 vWorldPos;
      void main() {
        vec4 worldPosition = modelMatrix * vec4(position, 1.0);
        vWorldPos = worldPosition.xyz;
        vWorldNormal = normalize(mat3(modelMatrix) * normal);
        gl_Position = projectionMatrix * viewMatrix * worldPosition;
      }
    `,
    fragmentShader: /* glsl */ `
      precision mediump float;
      uniform vec3 uColor;
      uniform vec3 uInnerColor;
      uniform float uIntensity;
      uniform vec3 uSunDir;
      uniform float uScrollGlow;
      varying vec3 vWorldNormal;
      varying vec3 vWorldPos;

      void main() {
        vec3 N = normalize(vWorldNormal);
        vec3 V = normalize(cameraPosition - vWorldPos);
        float edge = clamp(-dot(N, V) * 2.45, 0.0, 1.0);
        float intensity = pow(edge, 3.2);
        float innerMix = pow(edge, 5.8);
        vec3 atmoCol = mix(uColor, uInnerColor, innerMix * 0.58);
        float sunWrap = smoothstep(-0.34, 0.68, dot(N, normalize(uSunDir)));
        float strength = intensity * uIntensity * (0.09 + 0.96 * sunWrap + uScrollGlow * 0.16);
        gl_FragColor = vec4(atmoCol * strength, strength * 0.92);
      }
    `,
  });
}

/**
 * Planet ring shader with Cassini alpha detail, optional digital circuit rings,
 * and analytical ray-sphere planet umbra shadow.
 */
export function createRingMaterial(config, ringTexture = null, sunDirVec) {
  return new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    side: THREE.DoubleSide,
    uniforms: {
      uRingMap: { value: ringTexture },
      uHasMap: { value: ringTexture ? 1.0 : 0.0 },
      uTechMode: { value: config.ringTechMode ? 1.0 : 0.0 },
      uInner: { value: config.ringInner ?? 1.24 },
      uOuter: { value: config.ringOuter ?? 2.38 },
      uSunDir: { value: sunDirVec.clone().normalize() },
      uPlanetCenter: { value: new THREE.Vector3() },
      uPlanetRadius: { value: 1.0 },
      uTime: { value: 0 },
    },
    vertexShader: /* glsl */ `
      varying vec3 vLocalPos;
      varying vec3 vWorldPos;
      void main() {
        vLocalPos = position;
        vec4 wp = modelMatrix * vec4(position, 1.0);
        vWorldPos = wp.xyz;
        gl_Position = projectionMatrix * viewMatrix * wp;
      }
    `,
    fragmentShader: /* glsl */ `
      precision mediump float;
      uniform sampler2D uRingMap;
      uniform float uHasMap;
      uniform float uTechMode;
      uniform float uInner;
      uniform float uOuter;
      uniform vec3 uSunDir;
      uniform vec3 uPlanetCenter;
      uniform float uPlanetRadius;
      uniform float uTime;
      varying vec3 vLocalPos;
      varying vec3 vWorldPos;

      float hash11(float p) {
        p = fract(p * 0.1031);
        p *= p + 33.33;
        p *= p + p;
        return fract(p);
      }

      void main() {
        float r = length(vLocalPos.xy);
        float t = clamp((r - uInner) / (uOuter - uInner), 0.0, 1.0);
        float ang = atan(vLocalPos.y, vLocalPos.x); // -pi .. pi

        vec4 texCol = vec4(0.84, 0.78, 0.68, 0.7);
        if (uHasMap > 0.5) {
          texCol = texture2D(uRingMap, vec2(t, 0.5));
        }

        // Analytical ray-sphere planet umbra shadow slicing across the rear ring arc
        vec3 rel = vWorldPos - uPlanetCenter;
        vec3 L = normalize(uSunDir);
        float proj = dot(rel, L);
        float shadow = 1.0;
        if (proj < 0.0) {
          float perpDist = length(rel - L * proj);
          shadow = smoothstep(uPlanetRadius * 0.93, uPlanetRadius * 1.06, perpDist);
        }

        vec3 baseCol = texCol.rgb;
        float alpha = texCol.a;

        if (uTechMode > 0.5) {
          // Deep obsidian-navy / steel-sapphire translucent ice-ring dust base (Reference 2)
          float dustBand = 0.5 + 0.5 * sin(t * 96.0);
          vec3 navyIce = mix(vec3(0.03, 0.06, 0.14), vec3(0.24, 0.46, 0.72), texCol.r * 0.92 + dustBand * 0.16);
          baseCol = navyIce * mix(0.14, 1.15, shadow);

          // Ultra-fine razor-sharp concentric cyan circuit filaments embedded inside rings
          float c1 = exp(-pow((t - 0.13) * 165.0, 2.0));
          float c2 = exp(-pow((t - 0.34) * 210.0, 2.0));
          float c3 = exp(-pow((t - 0.56) * 155.0, 2.0));
          float c4 = exp(-pow((t - 0.72) * 220.0, 2.0));
          float c5 = exp(-pow((t - 0.89) * 185.0, 2.0));

          // Delicate micro-segmented arcs & radial telemetry dividers
          float segA = smoothstep(0.45, 0.9, sin(ang * 32.0 + uTime * 0.06));
          float segB = smoothstep(0.62, 0.96, sin(ang * 72.0 - uTime * 0.1));
          float gate = smoothstep(0.9965, 0.9995, cos(ang * 8.0)) * smoothstep(0.08, 0.92, t) * (1.0 - smoothstep(0.62, 0.68, t));

          // Subtle luminous data packets gliding smoothly along hair-thin tracks
          float pulse1 = pow(0.5 + 0.5 * sin(ang * 3.0 - uTime * 0.95), 22.0) * c2;
          float pulse2 = pow(0.5 + 0.5 * sin(ang * 5.0 + uTime * 0.72 + 2.1), 26.0) * c3;
          float pulse3 = pow(0.5 + 0.5 * sin(ang * 2.0 - uTime * 0.5 + 4.0), 18.0) * c5;

          // Whisper-fine micro-dash digital data strata inside middle ring
          float bandIdx = floor(t * 42.0);
          float dashSpeed = (hash11(bandIdx) - 0.5) * 0.45;
          float dashMask = step(0.54, hash11(bandIdx * 13.7 + floor((ang + 3.14159) * (10.0 + floor(hash11(bandIdx) * 18.0)) + uTime * dashSpeed)));
          float digitalStrip = dashMask * smoothstep(0.36, 0.52, t) * smoothstep(0.84, 0.66, t) * step(0.68, hash11(bandIdx * 3.1));

          vec3 cyanGlow = vec3(0.14, 0.76, 0.95);
          vec3 elecBlue = vec3(0.2, 0.48, 0.88);

          float glowLines = c1 * 0.55 + c2 * (0.42 + 0.58 * segA) + c3 * 0.46 + c4 * (0.36 + 0.64 * segB) + c5 * 0.58;
          vec3 emissive = cyanGlow * (glowLines * 0.68 + digitalStrip * 0.2 + gate * 0.52)
                        + vec3(0.76, 0.94, 1.0) * (pulse1 + pulse2 + pulse3) * 1.45
                        + elecBlue * exp(-pow((t - 0.64) * 32.0, 2.0)) * 0.2;

          baseCol += emissive * mix(0.42, 0.98, shadow);
          alpha = max(alpha * 0.86, clamp(glowLines * 0.75 + digitalStrip * 0.28 + (pulse1 + pulse2 + pulse3) * 0.9 + gate * 0.45, 0.0, 0.95));
        } else {
          baseCol = baseCol * mix(0.08, 1.2, shadow);
        }

        float edgeFade = smoothstep(0.0, 0.03, t) * (1.0 - smoothstep(0.96, 1.0, t));
        alpha = alpha * edgeFade * mix(0.78, 1.0, shadow);
        if (alpha < 0.01) discard;
        gl_FragColor = vec4(baseCol, alpha);
      }
    `,
  });
}

/**
 * Subtle optical sun-glint flare peeking past a planet's sunlit crescent limb.
 */
export function createSunGlintMaterial(color = "#fff6e5") {
  return new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    depthTest: false,
    blending: THREE.AdditiveBlending,
    uniforms: {
      uColor: { value: new THREE.Color(color) },
      uIntensity: { value: 0.7 },
    },
    vertexShader: /* glsl */ `
      varying vec2 vUv;
      void main() {
        vUv = uv;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: /* glsl */ `
      precision mediump float;
      uniform vec3 uColor;
      uniform float uIntensity;
      varying vec2 vUv;
      void main() {
        vec2 p = vUv - vec2(0.5);
        float d = length(p);
        float core = exp(-d * d * 95.0);
        float halo = exp(-d * d * 14.0) * 0.26;
        float streak = exp(-abs(p.y) * 82.0) * exp(-abs(p.x) * 5.2) * 0.34;
        float a = (core + halo + streak) * uIntensity;
        if (a < 0.004) discard;
        gl_FragColor = vec4(uColor * a, a);
      }
    `,
  });
}

/**
 * Full-screen deep-space backdrop shader that crossfades sector nebula tints.
 */
export function createNebulaBackdropMaterial() {
  return new THREE.ShaderMaterial({
    depthWrite: false,
    depthTest: false,
    uniforms: {
      uTime: { value: 0 },
      uScroll: { value: 0 },
      uResolution: { value: new THREE.Vector2(1, 1) },
      uTintA: { value: new THREE.Color("#180d07") },
      uTintB: { value: new THREE.Color("#2a160c") },
    },
    vertexShader: /* glsl */ `
      varying vec2 vUv;
      void main() {
        vUv = uv;
        gl_Position = vec4(position.xy, 0.9999, 1.0);
      }
    `,
    fragmentShader: /* glsl */ `
      precision mediump float;
      uniform float uTime;
      uniform float uScroll;
      uniform vec2 uResolution;
      uniform vec3 uTintA;
      uniform vec3 uTintB;
      varying vec2 vUv;

      float hash21(vec2 p) {
        p = fract(p * vec2(123.34, 456.21));
        p += dot(p, p + 45.32);
        return fract(p.x * p.y);
      }

      float vnoise(vec2 p) {
        vec2 i = floor(p);
        vec2 f = fract(p);
        f = f * f * (3.0 - 2.0 * f);
        return mix(
          mix(hash21(i), hash21(i + vec2(1.0, 0.0)), f.x),
          mix(hash21(i + vec2(0.0, 1.0)), hash21(i + vec2(1.0, 1.0)), f.x),
          f.y
        );
      }

      float nfbm3(vec2 p) {
        float v = 0.0;
        float a = 0.5;
        for (int i = 0; i < 2; i++) {
          v += a * vnoise(p);
          p = p * 2.07 + vec2(4.2, 8.1);
          a *= 0.5;
        }
        return v;
      }

      void main() {
        vec2 uv = vUv;
        float aspect = uResolution.x / max(uResolution.y, 1.0);
        vec2 p = vec2((uv.x - 0.5) * aspect, uv.y - 0.5);

        // Subtle warm/amber-navy galactic backdrop: keep deep space rich & dimensional
        vec3 deepVoid = vec3(0.009, 0.013, 0.024);
        float radial = length(p * vec2(0.75, 1.05));
        vec3 col = mix(uTintA * 0.85 + vec3(0.02, 0.026, 0.044), deepVoid, smoothstep(0.0, 0.98, radial));

        // Subtle diagonal Milky Way dust lane
        float band = exp(-pow((p.y - p.x * 0.34 + 0.06) * 2.8, 2.0));
        vec2 c1 = p * 1.6 + vec2(uTime * 0.0025, -uScroll * 0.14);
        vec2 c2 = p * 2.8 + vec2(-uTime * 0.0018 + 3.4, -uScroll * 0.09 + 1.7);
        float n1 = nfbm3(c1);
        float n2 = nfbm3(c2);

        col += uTintB * smoothstep(0.36, 0.92, n1) * (0.42 + 0.44 * band);
        col += mix(uTintB, vec3(0.68, 0.78, 0.96), 0.42) * smoothstep(0.52, 0.96, n2) * 0.24 * band;

        float vig = 1.0 - smoothstep(0.58, 1.48, length(p));
        col *= 0.84 + 0.16 * vig;

        gl_FragColor = vec4(col, 1.0);
      }
    `,
  });
}

/** Point-sprite starfield shader with twinkle and cross glints on bright stars. */
export function createStarfieldMaterial() {
  return new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    uniforms: {
      uTime: { value: 0 },
      uPixelRatio: { value: 1 },
    },
    vertexShader: /* glsl */ `
      attribute float aSize;
      attribute float aPhase;
      attribute vec3 aColor;
      varying float vAlpha;
      varying vec3 vColor;
      varying float vGlint;
      uniform float uTime;
      uniform float uPixelRatio;

      void main() {
        vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
        float dist = max(-mvPosition.z, 1.0);
        float twinkle = 0.7 + 0.3 * sin(uTime * (0.9 + fract(aPhase) * 1.4) + aPhase * 12.56);
        vAlpha = twinkle;
        vColor = aColor;
        vGlint = step(3.0, aSize);
        gl_PointSize = clamp(aSize * uPixelRatio * (18.0 / dist), 1.0, 8.5);
        gl_Position = projectionMatrix * mvPosition;
      }
    `,
    fragmentShader: /* glsl */ `
      precision mediump float;
      varying float vAlpha;
      varying vec3 vColor;
      varying float vGlint;
      void main() {
        vec2 uv = gl_PointCoord - vec2(0.5);
        float d = length(uv);
        if (d > 0.5) discard;
        float core = exp(-d * d * 14.0);
        float halo = smoothstep(0.5, 0.0, d) * 0.42;
        float crossH = exp(-abs(uv.y) * 26.0) * smoothstep(0.5, 0.0, abs(uv.x));
        float crossV = exp(-abs(uv.x) * 26.0) * smoothstep(0.5, 0.0, abs(uv.y));
        float flare = (crossH + crossV) * 0.3 * vGlint;
        float intensity = (core + halo + flare) * vAlpha * 1.25;
        gl_FragColor = vec4(vColor * intensity, intensity);
      }
    `,
  });
}

/** Additive flickering engine plume shader for the spacecraft. */
export function createEnginePlumeMaterial(color = "#f4f6fb") {
  return new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    side: THREE.DoubleSide,
    uniforms: {
      uTime: { value: 0 },
      uThrust: { value: 0.72 },
      uColor: { value: new THREE.Color(color) },
    },
    vertexShader: /* glsl */ `
      varying vec2 vUv;
      void main() {
        vUv = uv;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: /* glsl */ `
      precision mediump float;
      uniform float uTime;
      uniform float uThrust;
      uniform vec3 uColor;
      varying vec2 vUv;
      void main() {
        float along = smoothstep(0.0, 0.85, vUv.y);
        float flicker = 0.85 + 0.15 * sin(uTime * 40.0 + vUv.y * 16.0);
        float core = pow(along, 2.2) * uThrust * flicker;
        vec3 col = mix(uColor, vec3(1.0, 1.0, 1.0), pow(along, 3.6));
        gl_FragColor = vec4(col * core * 1.45, core * 0.9);
      }
    `,
  });
}
