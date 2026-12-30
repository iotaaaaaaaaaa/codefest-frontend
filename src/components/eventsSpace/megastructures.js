import * as THREE from "three";

/**
 * Orbital rings and point-light traffic layers for Codewars and Manthan.
 */

function createMicroLightTexture() {
  const size = 64;
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d");
  const grad = ctx.createRadialGradient(
    size / 2,
    size / 2,
    0,
    size / 2,
    size / 2,
    size / 2
  );
  grad.addColorStop(0, "rgba(255,255,255,1)");
  grad.addColorStop(0.22, "rgba(255,255,255,0.85)");
  grad.addColorStop(0.55, "rgba(255,255,255,0.18)");
  grad.addColorStop(1, "rgba(255,255,255,0)");
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Builds an orbiting ring of radial point lights rotated on the GPU.
 */
function buildPinpointTraffic(
  count,
  innerR,
  outerR,
  ySpread,
  colorHex,
  pointTex,
  trackGeo,
  trackMat,
  size = 0.032
) {
  const positions = new Float32Array(count * 3);

  for (let i = 0; i < count; i++) {
    const r = innerR + Math.random() * (outerR - innerR);
    const a = Math.random() * Math.PI * 2;
    positions[i * 3] = Math.cos(a) * r;
    positions[i * 3 + 1] = (Math.random() - 0.5) * ySpread;
    positions[i * 3 + 2] = Math.sin(a) * r;
  }

  const geo = trackGeo(new THREE.BufferGeometry());
  geo.setAttribute("position", new THREE.BufferAttribute(positions, 3));

  const mat = trackMat(
    new THREE.PointsMaterial({
      color: colorHex,
      map: pointTex,
      size,
      transparent: true,
      opacity: 0.85,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      sizeAttenuation: true,
    })
  );

  const pts = new THREE.Points(geo, mat);

  // Rotate on the GPU to avoid per-frame buffer uploads
  return {
    object: pts,
    update(t) {
      pts.rotation.y = t * 0.038;
    },
  };
}

/** Creates a thin torus orbital band mesh. */
function buildSlenderBand(
  radius,
  tubeRadius,
  colorHex,
  opacity,
  trackGeo,
  trackMat,
  segs = 160
) {
  const mat = trackMat(
    new THREE.MeshBasicMaterial({
      color: colorHex,
      transparent: true,
      opacity,
    })
  );
  const mesh = new THREE.Mesh(
    trackGeo(new THREE.TorusGeometry(radius, tubeRadius, 8, segs)),
    mat
  );
  mesh.rotation.x = Math.PI / 2;
  return { mesh, mat };
}

export function createMegastructure(type, config, isMobile = false) {
  const root = new THREE.Group();
  const geometries = [];
  const materials = [];
  const textures = [];

  const trackGeo = (g) => {
    geometries.push(g);
    return g;
  };
  const trackMat = (m) => {
    materials.push(m);
    return m;
  };

  const lightTex = createMicroLightTexture();
  textures.push(lightTex);

  // Brushed titanium material for orbital ring structure
  const titaniumMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0x6f7785,
      metalness: 0.88,
      roughness: 0.28,
      emissive: 0x11151d,
      emissiveIntensity: 0.35,
    })
  );

  let updateFn = () => {};

  // Codewars: equatorial titanium ring with inner power conduit and orbiting lights
  if (type === "orbitalDysonRing") {
    const ringTilt = new THREE.Group();
    ringTilt.rotation.set(0.3, 0.16, -0.22);
    root.add(ringTilt);

    const outerR = 1.46;

    // Razor-thin primary aerospace hull ring
    const mainHull = new THREE.Mesh(
      trackGeo(new THREE.TorusGeometry(outerR, 0.0085, 8, isMobile ? 108 : 180)),
      titaniumMat
    );
    mainHull.rotation.x = Math.PI / 2;
    ringTilt.add(mainHull);

    // Parallel delicate counter-rails framing an ultra-sleek truss gap
    const upperRail = buildSlenderBand(
      outerR + 0.018,
      0.0022,
      0x998773,
      0.65,
      trackGeo,
      trackMat
    );
    upperRail.mesh.position.y = 0.014;
    ringTilt.add(upperRail.mesh);

    const lowerRail = buildSlenderBand(
      outerR + 0.018,
      0.0022,
      0x998773,
      0.65,
      trackGeo,
      trackMat
    );
    lowerRail.mesh.position.y = -0.014;
    ringTilt.add(lowerRail.mesh);

    // Whisper-thin glowing amber inner power conduit
    const amberConduit = buildSlenderBand(
      outerR - 0.01,
      0.0018,
      0xf2a65a,
      0.72,
      trackGeo,
      trackMat
    );
    ringTilt.add(amberConduit.mesh);

    // Subtle micro-segmented instanced ribs along the equatorial ring (tiny architectural texture!)
    const ribCount = isMobile ? 72 : 140;
    const ribGeo = trackGeo(new THREE.BoxGeometry(0.004, 0.028, 0.022));
    const ribInst = new THREE.InstancedMesh(ribGeo, titaniumMat, ribCount);
    const dummy = new THREE.Object3D();
    for (let i = 0; i < ribCount; i++) {
      const a = (i / ribCount) * Math.PI * 2;
      const major = i % 14 === 0;
      dummy.position.set(Math.cos(a) * outerR, 0, Math.sin(a) * outerR);
      dummy.rotation.set(0, -a, 0);
      dummy.scale.set(major ? 2.2 : 1.0, major ? 1.55 : 0.85, major ? 1.5 : 1.0);
      dummy.updateMatrix();
      ribInst.setMatrixAt(i, dummy.matrix);
    }
    ribInst.instanceMatrix.needsUpdate = true;
    ringTilt.add(ribInst);

    // Hundreds of tiny warm-amber orbital habitat & docking pinpoints embedded along the ring!
    const ringLights = buildPinpointTraffic(
      isMobile ? 90 : 180,
      outerR - 0.012,
      outerR + 0.014,
      0.016,
      0xffcc88,
      lightTex,
      trackGeo,
      trackMat,
      0.026
    );
    ringTilt.add(ringLights.object);

    // Subtle inner segmented gossamer transit arcs
    const innerGroup = new THREE.Group();
    const arcGeo = trackGeo(
      new THREE.TorusGeometry(1.3, 0.0024, 6, 96, Math.PI * 0.42)
    );
    const arcMat = trackMat(
      new THREE.MeshBasicMaterial({
        color: 0xd9a86e,
        transparent: true,
        opacity: 0.42,
      })
    );
    for (let i = 0; i < 3; i++) {
      const arc = new THREE.Mesh(arcGeo, arcMat);
      arc.rotation.x = Math.PI / 2;
      arc.rotation.z = (i * Math.PI * 2) / 3;
      innerGroup.add(arc);
    }
    ringTilt.add(innerGroup);

    // Sparse distant pinpoint vessel traffic drifting past the ring plane
    const traffic = buildPinpointTraffic(
      isMobile ? 22 : 42,
      1.18,
      1.78,
      0.24,
      0xffe0b2,
      lightTex,
      trackGeo,
      trackMat,
      0.024
    );
    ringTilt.add(traffic.object);

    // Soft warm reflected bounce light onto planet clouds from the sunlit ring
    const ringBounce = new THREE.PointLight(0xe69f55, 0.85, 3.2);
    ringBounce.position.set(1.0, 0.25, 1.1);
    ringTilt.add(ringBounce);

    updateFn = (t) => {
      ringTilt.rotation.y = 0.16 + t * 0.02;
      innerGroup.rotation.y = -t * 0.05;
      ringLights.update(t * 0.18);
      traffic.update(t);
    };
  }

  // =========================================================================
  // 02 · ARITHMETICA — AXIOM ARCHIVE (Minimalist Precision Meridian Rings)
  // Ultra-fine concentric brushed-silver orbital calibration rings + tiny ice
  // pinpoint telemetry beacons. Zero dark square plates!
  // =========================================================================
  else if (type === "astrolabeOrrery") {
    const g1 = new THREE.Group();
    g1.rotation.set(0.42, 0.16, -0.22);
    const band1 = buildSlenderBand(
      1.36,
      0.0026,
      0xc7d6e6,
      0.58,
      trackGeo,
      trackMat
    );
    const band1Inner = buildSlenderBand(
      1.335,
      0.0014,
      0x9db7d4,
      0.34,
      trackGeo,
      trackMat
    );
    g1.add(band1.mesh, band1Inner.mesh);

    // Tiny radial hairline degree ticks (subtle, luminous, zero boxy slabs!)
    const tickCount = isMobile ? 48 : 96;
    const tickGeo = trackGeo(new THREE.BoxGeometry(0.0018, 0.002, 0.022));
    const tickMat = trackMat(
      new THREE.MeshBasicMaterial({
        color: 0xdce9f7,
        transparent: true,
        opacity: 0.48,
      })
    );
    const tickInst = new THREE.InstancedMesh(tickGeo, tickMat, tickCount);
    const dummy = new THREE.Object3D();
    for (let i = 0; i < tickCount; i++) {
      const a = (i / tickCount) * Math.PI * 2;
      const major = i % 8 === 0;
      dummy.position.set(Math.cos(a) * 1.36, 0, Math.sin(a) * 1.36);
      dummy.rotation.set(0, -a, 0);
      dummy.scale.set(1, 1, major ? 1.8 : 0.7);
      dummy.updateMatrix();
      tickInst.setMatrixAt(i, dummy.matrix);
    }
    tickInst.instanceMatrix.needsUpdate = true;
    g1.add(tickInst);
    root.add(g1);

    // Secondary inclined gossamer arc
    const g2 = new THREE.Group();
    g2.rotation.set(1.12, -0.32, 0.28);
    const arc2 = new THREE.Mesh(
      trackGeo(new THREE.TorusGeometry(1.24, 0.0018, 6, 128, Math.PI * 1.28)),
      trackMat(
        new THREE.MeshBasicMaterial({
          color: 0xaec6de,
          transparent: true,
          opacity: 0.36,
        })
      )
    );
    g2.add(arc2);
    root.add(g2);

    const nodes = buildPinpointTraffic(
      isMobile ? 24 : 44,
      1.24,
      1.42,
      0.14,
      0xdceeff,
      lightTex,
      trackGeo,
      trackMat,
      0.028
    );
    g1.add(nodes.object);

    updateFn = (t) => {
      g1.rotation.y = 0.16 + t * 0.018;
      g2.rotation.z = 0.28 - t * 0.028;
      nodes.update(t * 0.45);
    };
  }

  // =========================================================================
  // 03 · CAPTURE THE FLAG — AEGIS-09 (Stealth Orbital Sensor Network)
  // Ultra-fine inclined cyan-steel perimeter arcs + delicate constellation
  // of pinpoint sensor nodes. Zero black octagonal pucks!
  // =========================================================================
  else if (type === "defenseGrid") {
    const gridGroup = new THREE.Group();
    gridGroup.rotation.set(0.26, 0.1, -0.18);
    root.add(gridGroup);

    const p1 = buildSlenderBand(
      1.32,
      0.0018,
      0x5ac2d6,
      0.34,
      trackGeo,
      trackMat
    );
    gridGroup.add(p1.mesh);

    const p2 = new THREE.Mesh(
      trackGeo(new THREE.TorusGeometry(1.45, 0.0016, 6, 140, Math.PI * 1.15)),
      trackMat(
        new THREE.MeshBasicMaterial({
          color: 0x7dd4e6,
          transparent: true,
          opacity: 0.26,
        })
      )
    );
    p2.rotation.set(Math.PI / 2 + 0.18, 0.25, 0);
    gridGroup.add(p2);

    // Subtle hairline polar scanner ring
    const p3 = new THREE.Mesh(
      trackGeo(new THREE.TorusGeometry(1.26, 0.0014, 6, 128, Math.PI * 0.85)),
      trackMat(
        new THREE.MeshBasicMaterial({
          color: 0x4ca9bf,
          transparent: true,
          opacity: 0.24,
        })
      )
    );
    p3.rotation.set(0.4, -0.5, 0.35);
    gridGroup.add(p3);

    // Subtle orbiting pinpoint sensor constellation
    const sensorNodes = buildPinpointTraffic(
      isMobile ? 28 : 56,
      1.24,
      1.52,
      0.18,
      0x7de3f4,
      lightTex,
      trackGeo,
      trackMat,
      0.028
    );
    gridGroup.add(sensorNodes.object);

    updateFn = (t) => {
      gridGroup.rotation.y = 0.1 + t * 0.02;
      p2.rotation.z = -t * 0.032;
      p3.rotation.z = 0.35 + t * 0.025;
      sensorNodes.update(t * 0.6);
    };
  }

  // =========================================================================
  // 04 · VISTA — OPTICA PRIME (Gossamer Survey Ring & Dust Halo)
  // Clean cinematic Mars with whisper-thin bronze/amber orbital relay rings
  // and sparse warm survey beacon pinpoints. Zero LEGO yellow hexagons!
  // =========================================================================
  else if (type === "telescopeArray") {
    const orbitPivot = new THREE.Group();
    orbitPivot.rotation.set(0.24, -0.18, 0.16);
    root.add(orbitPivot);

    const primaryArc = buildSlenderBand(
      1.36,
      0.0022,
      0xd99e6e,
      0.44,
      trackGeo,
      trackMat
    );
    orbitPivot.add(primaryArc.mesh);

    const outerArc = new THREE.Mesh(
      trackGeo(new THREE.TorusGeometry(1.48, 0.0014, 6, 128, Math.PI * 1.18)),
      trackMat(
        new THREE.MeshBasicMaterial({
          color: 0xe6bc96,
          transparent: true,
          opacity: 0.24,
        })
      )
    );
    outerArc.rotation.set(Math.PI / 2 - 0.14, 0.2, 0.4);
    orbitPivot.add(outerArc);

    const dustMotes = buildPinpointTraffic(
      isMobile ? 42 : 84,
      1.2,
      1.6,
      0.22,
      0xf0cca8,
      lightTex,
      trackGeo,
      trackMat,
      0.024
    );
    orbitPivot.add(dustMotes.object);

    updateFn = (t) => {
      orbitPivot.rotation.y = -0.18 + t * 0.016;
      outerArc.rotation.z = 0.4 - t * 0.024;
      dustMotes.update(t * 0.3);
    };
  }

  // =========================================================================
  // 05 · ENIGMA — SYNAPSE-V (Subtle Orbital Relay Halo & Ice Dust)
  // Clean, serious Juno-grade turbulent gas giant encircled by razor-thin
  // silver-slate concentric relay tracks & quiet drifting beacon nodes.
  // Zero purple tombstone monoliths!
  // =========================================================================
  else if (type === "computeConstellation") {
    const ringGroup = new THREE.Group();
    ringGroup.rotation.set(0.34, 0.1, -0.2);
    root.add(ringGroup);

    const r1 = buildSlenderBand(
      1.36,
      0.002,
      0x9db4d9,
      0.34,
      trackGeo,
      trackMat
    );
    const r2 = buildSlenderBand(
      1.46,
      0.0016,
      0xc7d6eb,
      0.22,
      trackGeo,
      trackMat
    );
    r2.mesh.position.y = 0.03;
    ringGroup.add(r1.mesh, r2.mesh);

    // Subtle delicate icy ring dust & micro-relay pinpoints
    const iceDust = buildPinpointTraffic(
      isMobile ? 55 : 110,
      1.28,
      1.64,
      0.16,
      0xdce8fa,
      lightTex,
      trackGeo,
      trackMat,
      0.022
    );
    ringGroup.add(iceDust.object);

    updateFn = (t) => {
      ringGroup.rotation.y = 0.1 + t * 0.015;
      iceDust.update(t * 0.38);
    };
  }

  // =========================================================================
  // 06 · HAXPLORE — TERRAN NEXUS (Gossamer High-Orbit Habitat Halo)
  // Photorealistic Blue Marble Earth left pure & unobstructed — framed by a
  // whisper-thin orbital comms ring and hundreds of micro-scale satellite
  // glints sweeping smoothly around low Earth orbit. Zero chunky bike wheels!
  // =========================================================================
  else if (type === "torusHabitat") {
    const orbitPivot = new THREE.Group();
    orbitPivot.rotation.set(0.28, 0.08, -0.2);
    root.add(orbitPivot);

    const leoBand = buildSlenderBand(
      1.28,
      0.0022,
      0x9ec9f2,
      0.42,
      trackGeo,
      trackMat
    );
    orbitPivot.add(leoBand.mesh);

    const highBand = new THREE.Mesh(
      trackGeo(new THREE.TorusGeometry(1.42, 0.0015, 6, 140, Math.PI * 1.4)),
      trackMat(
        new THREE.MeshBasicMaterial({
          color: 0xcce4ff,
          transparent: true,
          opacity: 0.24,
        })
      )
    );
    highBand.rotation.set(Math.PI / 2 + 0.14, 0.2, 0.3);
    orbitPivot.add(highBand);

    // Subtle gleaming orbital station light constellation along the equatorial halo
    const satConstellation = buildPinpointTraffic(
      isMobile ? 42 : 85,
      1.24,
      1.46,
      0.1,
      0xffe9c2,
      lightTex,
      trackGeo,
      trackMat,
      0.025
    );
    orbitPivot.add(satConstellation.object);

    updateFn = (t) => {
      orbitPivot.rotation.y = 0.08 + t * 0.014;
      highBand.rotation.z = 0.3 - t * 0.02;
      satConstellation.update(t * 0.52);
    };
  }

  // Manthan: translucent cyan rails and ring-plane node lights
  else if (type === "kronosRingArray") {
    const ringTilt = new THREE.Group();
    ringTilt.rotation.set(
      config.ringTilt ? config.ringTilt[0] : 1.26,
      config.ringTilt ? config.ringTilt[1] : -0.2,
      config.ringTilt ? config.ringTilt[2] : -0.3
    );
    root.add(ringTilt);

    // Whisper-thin floating cyan/ice-blue orbital data rails hovering cleanly over the ice rings
    const innerRail = new THREE.Mesh(
      trackGeo(new THREE.TorusGeometry(1.56, 0.0022, 6, isMobile ? 110 : 180)),
      trackMat(
        new THREE.MeshBasicMaterial({
          color: 0x3bbde8,
          transparent: true,
          opacity: 0.48,
          blending: THREE.AdditiveBlending,
          depthWrite: false,
        })
      )
    );
    innerRail.position.z = 0.008;
    ringTilt.add(innerRail);

    const outerRail = new THREE.Mesh(
      trackGeo(new THREE.TorusGeometry(2.12, 0.002, 6, isMobile ? 110 : 180)),
      trackMat(
        new THREE.MeshBasicMaterial({
          color: 0x5cd6f5,
          transparent: true,
          opacity: 0.56,
          blending: THREE.AdditiveBlending,
          depthWrite: false,
        })
      )
    );
    outerRail.position.z = -0.008;
    ringTilt.add(outerRail);

    // Subtle pinpoint digital relay lights embedded smoothly right inside the Cassini ring divisions!
    const ringNodesInner = buildPinpointTraffic(
      isMobile ? 60 : 120,
      1.54,
      1.58,
      0.01,
      0x99ecff,
      lightTex,
      trackGeo,
      trackMat,
      0.024
    );
    ringNodesInner.object.rotation.x = Math.PI / 2;
    ringTilt.add(ringNodesInner.object);

    const ringNodesOuter = buildPinpointTraffic(
      isMobile ? 55 : 110,
      1.86,
      2.14,
      0.01,
      0x6cd8f7,
      lightTex,
      trackGeo,
      trackMat,
      0.022
    );
    ringNodesOuter.object.rotation.x = Math.PI / 2;
    ringTilt.add(ringNodesOuter.object);

    // Soft cool cyan reflected bounce light onto the deep midnight Saturn globe
    const ringBounce = new THREE.PointLight(0x3ba8d9, 0.85, 3.6);
    ringBounce.position.set(0.6, 0.9, 1.25);
    root.add(ringBounce);

    updateFn = (t) => {
      ringNodesInner.update(t * 0.25);
      ringNodesOuter.update(-t * 0.16);
    };
  }

  return {
    group: root,
    update: updateFn,
    dispose() {
      textures.forEach((t) => t.dispose());
      geometries.forEach((g) => g.dispose());
      materials.forEach((m) => m.dispose());
    },
  };
}
