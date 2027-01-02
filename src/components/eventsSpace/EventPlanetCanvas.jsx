/* eslint-disable react/prop-types */
import { useEffect, useRef } from "react";
import * as THREE from "three";
import { getPlanetConfig } from "./planetConfigs";
import {
  createAtmosphereMaterial,
  createEnigmaPlanetMaterial,
  createRingMaterial,
  createSciFiPlanetMaterial,
} from "./planetShaders";
import { createMegastructure } from "./megastructures";

const EVENT_NAME_TO_ID = {
  "capture the flag": "1",
  ctf: "1",
  enigma: "2",
  vista: "3",
  haxplore: "4",
  manthan: "5",
  codewars: "6",
  arithmetica: "7",
};

/**
 * Reusable standalone rotating 3D planet component.
 * Drop into any event page by passing either `eventId` ("1".."7") or `eventName`:
 *
 *   <EventPlanetCanvas eventName="Codewars" />
 *   <EventPlanetCanvas eventId="5" showMoon={true} cameraOffsetX={0} />
 *
 * Props:
 *   - eventId:       "1"=CTF, "2"=Enigma, "3"=Vista, "4"=HaXplore, "5"=Manthan, "6"=Codewars, "7"=Arithmetica
 *   - eventName:     Case-insensitive event title (alternative to eventId)
 *   - className:     Optional wrapper className
 *   - style:         Optional wrapper inline style
 *   - showMoon:      Render companion moon when available (default: true)
 *   - showRing:      Render orbital ring/megastructure on Codewars & Manthan (default: true)
 *   - transparent:   Transparent canvas background so page CSS shows behind (default: true)
 *   - interactive:   Enable subtle mouse parallax (default: true on desktop)
 *   - scale:         Planet size multiplier (default: 1)
 */
export default function EventPlanetCanvas({
  eventId,
  eventName,
  className = "",
  style,
  showMoon = true,
  showRing = true,
  transparent = true,
  interactive = true,
  scale = 1,
  rotationSpeed: speedOverride,
}) {
  const containerRef = useRef(null);

  const resolvedId =
    eventId != null
      ? String(eventId)
      : EVENT_NAME_TO_ID[String(eventName || "").trim().toLowerCase()] || "1";

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const cfg = getPlanetConfig(resolvedId, 0);
    const speed = speedOverride ?? cfg.rotationSpeed;
    const isMobile = window.innerWidth <= 768;

    let renderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: transparent,
        powerPreference: isMobile ? "low-power" : "high-performance",
      });
    } catch {
      return;
    }

    const width = container.clientWidth || 400;
    const height = container.clientHeight || 400;
    renderer.setPixelRatio(
      Math.min(window.devicePixelRatio || 1, isMobile ? 1.25 : 1.5)
    );
    renderer.setSize(width, height);
    if (transparent) {
      renderer.setClearColor(0x000000, 0);
    } else {
      renderer.setClearColor(0x030408, 1);
    }
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.18;

    const canvas = renderer.domElement;
    canvas.style.width = "100%";
    canvas.style.height = "100%";
    canvas.style.display = "block";
    container.appendChild(canvas);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(40, width / Math.max(height, 1), 0.1, 100);
    const baseCamZ =
      showRing && cfg.hasRings
        ? 6.6
        : showRing && cfg.megastructure
          ? 4.5
          : 3.6;
    camera.position.set(0, 0, baseCamZ);

    const sunDir = new THREE.Vector3(-0.72, 0.28, 0.64).normalize();
    const sunLight = new THREE.DirectionalLight(
      new THREE.Color(cfg.sunColor || "#fff2dc"),
      3.4
    );
    sunLight.position.set(-10, 4, 9);
    const rimLight = new THREE.DirectionalLight(
      new THREE.Color(cfg.rimColor || "#60a5fa"),
      0.85
    );
    rimLight.position.set(10, -3, -4);
    const ambient = new THREE.AmbientLight(0x161d2e, 0.6);
    scene.add(sunLight, rimLight, ambient);

    const geometries = [];
    const materials = [];
    const textures = [];
    const loader = new THREE.TextureLoader();
    const maxAniso = Math.min(6, renderer.capabilities.getMaxAnisotropy() || 1);

    const loadTex = (url, repeat = true) => {
      const tex = loader.load(url, (loaded) => renderer.initTexture(loaded));
      tex.colorSpace = THREE.SRGBColorSpace;
      tex.anisotropy = maxAniso;
      tex.minFilter = THREE.LinearMipmapLinearFilter;
      tex.magFilter = THREE.LinearFilter;
      tex.generateMipmaps = true;
      tex.wrapS = repeat ? THREE.RepeatWrapping : THREE.ClampToEdgeWrapping;
      tex.wrapT = THREE.ClampToEdgeWrapping;
      textures.push(tex);
      return tex;
    };

    const root = new THREE.Group();
    root.scale.setScalar(scale);
    const tiltGroup = new THREE.Group();
    tiltGroup.rotation.set(cfg.axialTilt[0], cfg.axialTilt[1], cfg.axialTilt[2]);
    root.add(tiltGroup);

    const segs = isMobile ? 32 : 64;
    const sphereGeo = new THREE.SphereGeometry(1, segs, segs);
    geometries.push(sphereGeo);

    let planetMat;
    if (cfg.useEnigmaShader) {
      planetMat = createEnigmaPlanetMaterial(
        loadTex(cfg.mapUrl),
        loadTex(cfg.nightMapUrl),
        loadTex(cfg.cloudMapUrl),
        sunDir
      );
    } else {
      planetMat = createSciFiPlanetMaterial(cfg, loadTex(cfg.mapUrl), sunDir);
    }
    materials.push(planetMat);

    const planetMesh = new THREE.Mesh(sphereGeo, planetMat);
    tiltGroup.add(planetMesh);

    // Rayleigh atmospheric rim shell
    const atmoGeo = new THREE.SphereGeometry(1, isMobile ? 24 : 48, isMobile ? 24 : 48);
    const atmoMat = createAtmosphereMaterial(cfg, sunDir);
    atmoMat.uniforms.uScrollGlow.value = 0.25;
    const atmoMesh = new THREE.Mesh(atmoGeo, atmoMat);
    atmoMesh.scale.setScalar(cfg.atmosphereScale || 1.05);
    root.add(atmoMesh);
    geometries.push(atmoGeo);
    materials.push(atmoMat);

    // Optional glowing Saturn-class ring (Manthan)
    let ringMat = null;
    if (showRing && cfg.hasRings && cfg.ringMapUrl) {
      const ringGeo = new THREE.RingGeometry(
        cfg.ringInner || 1.24,
        cfg.ringOuter || 2.38,
        isMobile ? 72 : 128,
        2
      );
      ringMat = createRingMaterial(cfg, loadTex(cfg.ringMapUrl, false), sunDir);
      ringMat.uniforms.uPlanetCenter.value.set(0, 0, 0);
      ringMat.uniforms.uPlanetRadius.value = scale;
      const ringMesh = new THREE.Mesh(ringGeo, ringMat);
      ringMesh.rotation.set(
        cfg.ringTilt ? cfg.ringTilt[0] : 1.26,
        cfg.ringTilt ? cfg.ringTilt[1] : -0.2,
        cfg.ringTilt ? cfg.ringTilt[2] : -0.3
      );
      root.add(ringMesh);
      geometries.push(ringGeo);
      materials.push(ringMat);
    }

    // Optional orbital megastructure ring (Codewars & Manthan)
    let mega = null;
    if (showRing && cfg.megastructure) {
      mega = createMegastructure(cfg.megastructure, cfg, isMobile);
      root.add(mega.group);
    }

    // Optional orbiting companion moon
    let moonPivot = null;
    let moonMesh = null;
    if (showMoon && cfg.moonType) {
      moonPivot = new THREE.Group();
      const moonGeo = new THREE.SphereGeometry(1, 24, 24);
      const moonMat = new THREE.MeshStandardMaterial({
        map: loadTex("/planets/2k_moon.jpg"),
        roughness: 0.9,
      });
      moonMesh = new THREE.Mesh(moonGeo, moonMat);
      const mScale = cfg.moonType === "earthMoon" ? 0.16 : 0.1;
      const mDist = cfg.hasRings ? 2.52 : 1.62;
      moonMesh.scale.setScalar(mScale);
      moonMesh.position.set(mDist, 0, 0);
      moonPivot.rotation.set(0.2, 0.1, -0.18);
      moonPivot.add(moonMesh);
      root.add(moonPivot);
      geometries.push(moonGeo);
      materials.push(moonMat);
    }

    scene.add(root);
    renderer.compile(scene, camera);

    const pointerTarget = { x: 0, y: 0 };
    const pointerCurrent = { x: 0, y: 0 };
    const handlePointerMove = (e) => {
      if (!interactive || isMobile || e.pointerType === "touch") return;
      pointerTarget.x = (e.clientX / Math.max(window.innerWidth, 1) - 0.5) * 2;
      pointerTarget.y = (e.clientY / Math.max(window.innerHeight, 1) - 0.5) * 2;
    };
    window.addEventListener("pointermove", handlePointerMove, { passive: true });

    const resizeObserver = new ResizeObserver(() => {
      const w = container.clientWidth || 1;
      const h = container.clientHeight || 1;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    });
    resizeObserver.observe(container);

    const prefersReducedMotion =
      window.matchMedia &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    let rafId = null;
    let lastTime = performance.now();
    let elapsed = 0;

    const animate = (now) => {
      rafId = requestAnimationFrame(animate);
      if (document.hidden) return;
      const dt = Math.min((now - lastTime) * 0.001, 0.05);
      lastTime = now;
      elapsed += dt * (prefersReducedMotion ? 0.25 : 1);

      const pDamp = 1 - Math.exp(-dt * 3.5);
      pointerCurrent.x += (pointerTarget.x - pointerCurrent.x) * pDamp;
      pointerCurrent.y += (pointerTarget.y - pointerCurrent.y) * pDamp;

      planetMesh.rotation.y = elapsed * speed + pointerCurrent.x * 0.14;
      tiltGroup.rotation.x = cfg.axialTilt[0] + pointerCurrent.y * 0.08;

      if (cfg.useEnigmaShader) {
        planetMat.uniforms.uCloudOffset.value = elapsed * (cfg.cloudSpeed * 0.42);
      } else {
        planetMat.uniforms.uTime.value = elapsed;
      }

      if (ringMat) {
        ringMat.uniforms.uTime.value = elapsed;
      }
      if (mega) {
        mega.update(elapsed);
      }
      if (moonPivot) {
        moonPivot.rotation.y = elapsed * 0.12;
        moonMesh.rotation.y = elapsed * 0.08;
      }

      renderer.render(scene, camera);
    };
    rafId = requestAnimationFrame(animate);

    return () => {
      if (rafId !== null) cancelAnimationFrame(rafId);
      resizeObserver.disconnect();
      window.removeEventListener("pointermove", handlePointerMove);
      mega?.dispose();
      textures.forEach((t) => t.dispose());
      geometries.forEach((g) => g.dispose());
      materials.forEach((m) => m.dispose());
      renderer.dispose();
      if (canvas.parentNode === container) {
        container.removeChild(canvas);
      }
    };
  }, [resolvedId, showMoon, showRing, transparent, interactive, scale, speedOverride]);

  return (
    <div
      ref={containerRef}
      className={className}
      style={{ width: "100%", height: "100%", ...style }}
      aria-hidden="true"
    />
  );
}
