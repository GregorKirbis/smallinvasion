/**
 * SMALLINVASION — Phase 3B Architectural Rocket, Symmetric Launch Complex,
 * Deep-Space Relay Transmitter & Zero-GC Plume/Steam Particle Systems
 * Strict Zero-Toy-Primitives Invariant: 0 SphereGeometry/ConeGeometry/CylinderGeometry/BoxGeometry/TorusGeometry.
 */

import {
  PLUME_VERT,
  PLUME_FRAG,
  PLUME_POINTS_VERT,
  PLUME_POINTS_FRAG,
  SIGNAL_WAVE_VERT,
  SIGNAL_WAVE_FRAG,
  enhanceHullMaterial,
} from './shaders.js';
import { BRAND_LINEAR_COLORS } from './scene-config.js';

/**
 * Computes vertex normals and blends the radial seam (column 0 === column radialSegs)
 * on closed LatheGeometries with phiStart = PI so the back -Z seam stays 100% smooth.
 */
function computeSmoothNormals(geo, radialSegs = 0, profileLen = 0) {
  geo.computeVertexNormals();
  if (radialSegs > 0 && profileLen > 1) {
    const norm = geo.attributes.normal;
    if (norm) {
      const seamOffset = radialSegs * profileLen;
      for (let j = 0; j < profileLen; j++) {
        const i0 = j;
        const i1 = seamOffset + j;
        if (i1 >= norm.count) break;
        const nx = norm.getX(i0) + norm.getX(i1);
        const ny = norm.getY(i0) + norm.getY(i1);
        const nz = norm.getZ(i0) + norm.getZ(i1);
        const len = Math.hypot(nx, ny, nz);
        if (len > 1e-6) {
          const ux = nx / len;
          const uy = ny / len;
          const uz = nz / len;
          norm.setXYZ(i0, ux, uy, uz);
          norm.setXYZ(i1, ux, uy, uz);
        }
      }
      norm.needsUpdate = true;
    }
  }
  return geo;
}

/**
 * Normalizes LatheGeometry V coordinates linearly by world/local Y [yMin..yMax]
 * so procedural 1024x1024 PBR textures map 1:1 without vertical stretch,
 * and recomputes seamless smooth vertex normals.
 */
function normalizeLatheYUv(geo, yMin, yMax, radialSegs = 0, profileLen = 0) {
  const pos = geo.attributes.position;
  const uv = geo.attributes.uv;
  const span = Math.max(yMax - yMin, 1e-5);
  for (let i = 0; i < pos.count; i++) {
    const v = Math.min(1, Math.max(0, (pos.getY(i) - yMin) / span));
    uv.setY(i, v);
  }
  uv.needsUpdate = true;
  return computeSmoothNormals(geo, radialSegs, profileLen);
}

/**
 * Normalizes ExtrudeGeometry front-facing UVs to [0..1] across [xMin..xMax] x [yMin..yMax]
 * and recomputes smooth vertex normals.
 */
function normalizeExtrudeFrontUv(geo, xMin, xMax, yMin, yMax) {
  const pos = geo.attributes.position;
  const uv = geo.attributes.uv;
  const xSpan = Math.max(xMax - xMin, 1e-5);
  const ySpan = Math.max(yMax - yMin, 1e-5);
  for (let i = 0; i < pos.count; i++) {
    const u = Math.min(1, Math.max(0, (pos.getX(i) - xMin) / xSpan));
    const v = Math.min(1, Math.max(0, (pos.getY(i) - yMin) / ySpan));
    uv.setXY(i, u, v);
  }
  uv.needsUpdate = true;
  return computeSmoothNormals(geo);
}

/**
 * Helper to create a beveled/chamfered 3D cylindrical ring or disc via LatheGeometry (never CylinderGeometry).
 */
function makeLatheDisc(THREE, radius, height, segs = 64) {
  const h2 = height * 0.5;
  const ch = Math.min(radius * 0.08, height * 0.18);
  const pts = [
    new THREE.Vector2(0.001, -h2),
    new THREE.Vector2(radius - ch, -h2),
    new THREE.Vector2(radius, -h2 + ch),
    new THREE.Vector2(radius, h2 - ch),
    new THREE.Vector2(radius - ch, h2),
    new THREE.Vector2(0.001, h2),
  ];
  const geo = new THREE.LatheGeometry(pts, segs, Math.PI, Math.PI * 2);
  return computeSmoothNormals(geo, segs, pts.length);
}

/**
 * Helper to build a closed-wall parabolic regenerative bell nozzle with beveled exit lip
 * via LatheGeometry with phiStart = PI (seam in back -Z) and Y-normalized UVs [0..1].
 */
function makeBellNozzleGeo(THREE, throatR, exitR, height, segs = 64) {
  const pts = [
    new THREE.Vector2(throatR * 0.72, height),
    new THREE.Vector2(throatR, height * 0.88),
    new THREE.Vector2(throatR + (exitR - throatR) * 0.22, height * 0.70),
    new THREE.Vector2(throatR + (exitR - throatR) * 0.45, height * 0.50),
    new THREE.Vector2(throatR + (exitR - throatR) * 0.74, height * 0.28),
    new THREE.Vector2(exitR * 0.96, height * 0.10),
    new THREE.Vector2(exitR, 0.005),
    new THREE.Vector2(exitR + 0.005, 0.0),
    new THREE.Vector2(exitR + 0.013, 0.0),
    new THREE.Vector2(exitR + 0.018, 0.006),
    new THREE.Vector2(exitR * 0.98 + 0.016, height * 0.16),
    new THREE.Vector2(throatR + (exitR - throatR) * 0.75 + 0.018, height * 0.34),
    new THREE.Vector2(throatR + (exitR - throatR) * 0.48 + 0.018, height * 0.56),
    new THREE.Vector2(throatR + 0.025, height * 0.96),
    new THREE.Vector2(throatR + 0.018, height),
  ];
  const geo = new THREE.LatheGeometry(pts, segs, Math.PI, Math.PI * 2);
  return normalizeLatheYUv(geo, 0.0, height, segs, pts.length);
}

/**
 * Builds the 3-Core Slender Heavy-Lift Launch Vehicle (12:1 height-to-core ratio: R=0.35, H=8.40).
 * Origin (y = 0) sits cleanly at the engine nozzle exit plane; nose tip sits at y = 8.40.
 * Features high-res 1024x1024 aerospace PBR surfaces: matte-carbon orthogrid core with front silver raceway,
 * smooth matte-ceramic fairing with painted #F47B20 bands (0 bricks), segmented side boosters, and Inconel bells.
 */
export function buildArchitecturalRocket(THREE, sharedUniforms, pbr, disposables) {
  const root = new THREE.Group();
  const coreStage = new THREE.Group();
  const leftBooster = new THREE.Group();
  const rightBooster = new THREE.Group();
  root.add(coreStage, leftBooster, rightBooster);

  const matCarbon = enhanceHullMaterial(
    new THREE.MeshStandardMaterial({
      color: 0xffffff,
      map: pbr.carbon.map,
      normalMap: pbr.carbon.normalMap,
      normalScale: new THREE.Vector2(0.88, 0.88),
      roughnessMap: pbr.carbon.roughnessMap,
      metalnessMap: pbr.carbon.metalnessMap,
      roughness: 1.0,
      metalness: 1.0,
      flatShading: false,
    }),
    {
      tag: 'carbon-core',
      rimUniform: sharedUniforms.uRimColor,
      rimSkyUniform: sharedUniforms.uRimSkyColor,
      rimSkyMix: 0.14,
      thrustUniform: sharedUniforms.uThrustColor,
      thrustAmt: sharedUniforms.uThrust,
      rimPow: 3.6,
      rimGain: 0.38,
      noGridSeams: true,
    },
  );

  const matRaceway = enhanceHullMaterial(
    new THREE.MeshStandardMaterial({
      color: 0xffffff,
      map: pbr.raceway.map,
      normalMap: pbr.raceway.normalMap,
      normalScale: new THREE.Vector2(0.82, 0.82),
      roughnessMap: pbr.raceway.roughnessMap,
      metalnessMap: pbr.raceway.metalnessMap,
      roughness: 1.0,
      metalness: 1.0,
      flatShading: false,
    }),
    {
      tag: 'core-raceway',
      rimUniform: sharedUniforms.uRimColor,
      rimSkyUniform: sharedUniforms.uRimSkyColor,
      rimSkyMix: 0.11,
      thrustUniform: sharedUniforms.uThrustColor,
      thrustAmt: sharedUniforms.uThrust,
      rimPow: 3.6,
      rimGain: 0.20,
      noGridSeams: true,
    },
  );

  const matAftSkirt = enhanceHullMaterial(
    new THREE.MeshStandardMaterial({
      color: 0xffffff,
      map: pbr.aftSkirt.map,
      normalMap: pbr.aftSkirt.normalMap,
      normalScale: new THREE.Vector2(0.75, 0.75),
      roughnessMap: pbr.aftSkirt.roughnessMap,
      metalnessMap: pbr.aftSkirt.metalnessMap,
      roughness: 1.0,
      metalness: 1.0,
      flatShading: false,
    }),
    {
      tag: 'aft-skirt',
      rimUniform: sharedUniforms.uRimColor,
      rimSkyUniform: sharedUniforms.uRimSkyColor,
      rimSkyMix: 0.14,
      thrustUniform: sharedUniforms.uThrustColor,
      thrustAmt: sharedUniforms.uThrust,
      rimPow: 3.5,
      rimGain: 0.28,
      noGridSeams: true,
    },
  );

  const matGraphite = enhanceHullMaterial(
    new THREE.MeshStandardMaterial({
      color: 0xe2e0dc,
      map: pbr.titanium.map,
      normalMap: pbr.titanium.normalMap,
      normalScale: new THREE.Vector2(0.75, 0.75),
      roughnessMap: pbr.titanium.roughnessMap,
      metalnessMap: pbr.titanium.metalnessMap || null,
      roughness: pbr.titanium.metalnessMap ? 1.0 : 0.42,
      metalness: pbr.titanium.metalnessMap ? 1.0 : 0.80,
      flatShading: false,
    }),
    {
      tag: 'graphite-trim',
      rimUniform: sharedUniforms.uRimColor,
      rimSkyUniform: sharedUniforms.uRimSkyColor,
      rimSkyMix: 0.13,
      thrustUniform: sharedUniforms.uThrustColor,
      thrustAmt: sharedUniforms.uThrust,
      rimPow: 3.4,
      rimGain: 0.34,
      noGridSeams: true,
    },
  );

  // Smooth matte-ceramic white fairing with painted #F47B20 bands & clamshell seams (ZERO brick seams!)
  const matFairingComposite = enhanceHullMaterial(
    new THREE.MeshStandardMaterial({
      color: 0xffffff,
      map: pbr.fairing.map,
      normalMap: pbr.fairing.normalMap,
      normalScale: new THREE.Vector2(0.72, 0.72),
      roughnessMap: pbr.fairing.roughnessMap,
      metalnessMap: pbr.fairing.metalnessMap,
      roughness: 1.0,
      metalness: 1.0,
      flatShading: false,
    }),
    {
      tag: 'smooth-ceramic',
      rimUniform: sharedUniforms.uRimColor,
      rimSkyUniform: sharedUniforms.uRimSkyColor,
      rimSkyMix: 0.12,
      thrustUniform: sharedUniforms.uThrustColor,
      thrustAmt: sharedUniforms.uThrust,
      rimPow: 3.6,
      rimGain: 0.20,
      noGridSeams: true,
    },
  );

  const matBoosterBody = enhanceHullMaterial(
    new THREE.MeshStandardMaterial({
      color: 0xffffff,
      map: pbr.booster.map,
      normalMap: pbr.booster.normalMap,
      normalScale: new THREE.Vector2(0.80, 0.80),
      roughnessMap: pbr.booster.roughnessMap,
      metalnessMap: pbr.booster.metalnessMap,
      roughness: 1.0,
      metalness: 1.0,
      flatShading: false,
    }),
    {
      tag: 'booster-body',
      rimUniform: sharedUniforms.uRimColor,
      rimSkyUniform: sharedUniforms.uRimSkyColor,
      rimSkyMix: 0.13,
      thrustUniform: sharedUniforms.uThrustColor,
      thrustAmt: sharedUniforms.uThrust,
      rimPow: 3.6,
      rimGain: 0.18,
      noGridSeams: true,
    },
  );

  const matBoosterCone = enhanceHullMaterial(
    new THREE.MeshStandardMaterial({
      color: 0xffffff,
      map: pbr.boosterCone.map,
      normalMap: pbr.boosterCone.normalMap,
      normalScale: new THREE.Vector2(0.68, 0.68),
      roughnessMap: pbr.boosterCone.roughnessMap,
      metalnessMap: pbr.boosterCone.metalnessMap,
      roughness: 1.0,
      metalness: 1.0,
      flatShading: false,
    }),
    {
      tag: 'booster-cone',
      rimUniform: sharedUniforms.uRimColor,
      rimSkyUniform: sharedUniforms.uRimSkyColor,
      rimSkyMix: 0.13,
      thrustUniform: sharedUniforms.uThrustColor,
      thrustAmt: sharedUniforms.uThrust,
      rimPow: 3.6,
      rimGain: 0.18,
      noGridSeams: true,
    },
  );

  const matNozzleMetal = enhanceHullMaterial(
    new THREE.MeshStandardMaterial({
      color: 0xffffff,
      map: pbr.nozzle.map,
      bumpMap: pbr.nozzle.bumpMap,
      bumpScale: 0.042,
      roughnessMap: pbr.nozzle.roughnessMap,
      metalnessMap: pbr.nozzle.metalnessMap || null,
      emissiveMap: pbr.nozzle.emissiveMap,
      emissive: new THREE.Color(0x8ec8ff),
      emissiveIntensity: 0.24,
      roughness: 1.0,
      metalness: pbr.nozzle.metalnessMap ? 1.0 : 0.88,
      flatShading: false,
    }),
    {
      tag: 'nozzle-bell',
      rimUniform: sharedUniforms.uRimColor,
      rimSkyUniform: sharedUniforms.uRimSkyColor,
      rimSkyMix: 0.11,
      thrustUniform: sharedUniforms.uThrustColor,
      thrustAmt: sharedUniforms.uThrust,
      rimPow: 3.6,
      rimGain: 0.30,
      noGridSeams: true,
    },
  );

  const matThroatGlow = new THREE.MeshBasicMaterial({
    color: new THREE.Color(1.45, 1.92, 2.48),
  });

  disposables.push(
    matCarbon,
    matRaceway,
    matAftSkirt,
    matGraphite,
    matFairingComposite,
    matBoosterBody,
    matBoosterCone,
    matNozzleMetal,
    matThroatGlow,
  );

  // =========================================================================
  // 1. CENTRAL CORE STAGE (y = 0.00 .. 8.40, Core R = 0.35 -> 12:1 Slenderness)
  // =========================================================================
  // Main Central Regenerative Inconel Engine Bell + Manifold Hoops & Turbopump Exhaust Duct
  const coreBellGeo = makeBellNozzleGeo(THREE, 0.105, 0.235, 0.46, 64);
  const coreBellMesh = new THREE.Mesh(coreBellGeo, matNozzleMetal);
  coreBellMesh.position.y = -0.04;
  coreStage.add(coreBellMesh);

  const bellHoopUpperPts = [
    new THREE.Vector2(0.140, -0.012),
    new THREE.Vector2(0.151, -0.011),
    new THREE.Vector2(0.156, -0.006),
    new THREE.Vector2(0.156, 0.006),
    new THREE.Vector2(0.151, 0.011),
    new THREE.Vector2(0.140, 0.012),
  ];
  const bellHoopUpperGeo = computeSmoothNormals(
    new THREE.LatheGeometry(bellHoopUpperPts, 64, Math.PI, Math.PI * 2),
    64,
    bellHoopUpperPts.length,
  );
  const bellHoopMidPts = [
    new THREE.Vector2(0.194, -0.010),
    new THREE.Vector2(0.207, -0.009),
    new THREE.Vector2(0.212, -0.004),
    new THREE.Vector2(0.212, 0.004),
    new THREE.Vector2(0.207, 0.009),
    new THREE.Vector2(0.194, 0.010),
  ];
  const bellHoopMidGeo = computeSmoothNormals(
    new THREE.LatheGeometry(bellHoopMidPts, 64, Math.PI, Math.PI * 2),
    64,
    bellHoopMidPts.length,
  );
  const hoopUpper = new THREE.Mesh(bellHoopUpperGeo, matGraphite);
  hoopUpper.position.y = 0.27;
  const hoopMid = new THREE.Mesh(bellHoopMidGeo, matGraphite);
  hoopMid.position.y = 0.12;
  coreStage.add(hoopUpper, hoopMid);

  const ductCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0.135, 0.40, 0.075),
    new THREE.Vector3(0.205, 0.29, 0.068),
    new THREE.Vector3(0.238, 0.14, 0.042),
    new THREE.Vector3(0.244, 0.02, 0.015),
  ]);
  const ductGeo = computeSmoothNormals(new THREE.TubeGeometry(ductCurve, 28, 0.021, 20, false));
  const ductMesh = new THREE.Mesh(ductGeo, matGraphite);
  coreStage.add(ductMesh);

  const coreThroatGeo = new THREE.CircleGeometry(0.115, 64);
  coreThroatGeo.rotateX(Math.PI / 2);
  const coreThroatMesh = new THREE.Mesh(coreThroatGeo, matThroatGlow);
  coreThroatMesh.position.y = 0.32;
  coreStage.add(coreThroatMesh);
  disposables.push(coreBellGeo, bellHoopUpperGeo, bellHoopMidGeo, ductGeo, coreThroatGeo);

  // Aft Thrust Skirt (y = 0.38 .. 0.90) + 8 Radial Machined Titanium Boat-Tail Gusset Ribs
  const aftCollarPts = [
    new THREE.Vector2(0.240, 0.380),
    new THREE.Vector2(0.298, 0.392),
    new THREE.Vector2(0.340, 0.410),
    new THREE.Vector2(0.352, 0.432),
    new THREE.Vector2(0.352, 0.868),
    new THREE.Vector2(0.350, 0.888),
    new THREE.Vector2(0.346, 0.900),
  ];
  const aftCollarGeo = normalizeLatheYUv(
    new THREE.LatheGeometry(aftCollarPts, 64, Math.PI, Math.PI * 2),
    0.38,
    0.90,
    64,
    aftCollarPts.length,
  );
  const aftCollarMesh = new THREE.Mesh(aftCollarGeo, matAftSkirt);
  coreStage.add(aftCollarMesh);

  const gussetShape = new THREE.Shape();
  gussetShape.moveTo(0.0, 0.425);
  gussetShape.lineTo(0.018, 0.432);
  gussetShape.lineTo(0.024, 0.452);
  gussetShape.lineTo(0.018, 0.854);
  gussetShape.lineTo(0.008, 0.868);
  gussetShape.lineTo(0.0, 0.870);
  gussetShape.closePath();
  const gussetGeo = computeSmoothNormals(
    new THREE.ExtrudeGeometry(gussetShape, {
      depth: 0.018,
      bevelEnabled: true,
      bevelThickness: 0.003,
      bevelSize: 0.003,
      bevelSegments: 3,
    }),
  );
  gussetGeo.translate(0, 0, -0.009);
  gussetGeo.rotateY(-Math.PI * 0.5); // radial +Z outward
  for (let g = 0; g < 8; g++) {
    const holder = new THREE.Group();
    holder.rotation.y = ((g + 0.5) / 8) * Math.PI * 2;
    const rib = new THREE.Mesh(gussetGeo, matGraphite);
    rib.position.z = 0.346;
    holder.add(rib);
    coreStage.add(holder);
  }
  disposables.push(aftCollarGeo, gussetGeo);

  // Tall Slender Matte-Carbon Central Propellant Core (y = 0.88 .. 5.08)
  const coreTankPts = [
    new THREE.Vector2(0.346, 0.880),
    new THREE.Vector2(0.350, 0.905),
    new THREE.Vector2(0.352, 0.945),
    new THREE.Vector2(0.352, 5.005),
    new THREE.Vector2(0.357, 5.042),
    new THREE.Vector2(0.365, 5.080),
  ];
  const coreTankGeo = normalizeLatheYUv(
    new THREE.LatheGeometry(coreTankPts, 64, Math.PI, Math.PI * 2),
    0.88,
    5.08,
    64,
    coreTankPts.length,
  );
  const coreTankMesh = new THREE.Mesh(coreTankGeo, matCarbon);
  coreStage.add(coreTankMesh);
  disposables.push(coreTankGeo);

  // Prominent Front (+Z) Profiled Light-Silver Aluminum Engineering Raceway (LOX / Telemetry Spine)
  const racewayShape = new THREE.Shape();
  racewayShape.moveTo(-0.056, 0.89);
  racewayShape.lineTo(0.056, 0.89);
  racewayShape.lineTo(0.072, 0.91);
  racewayShape.lineTo(0.068, 5.02);
  racewayShape.lineTo(0.052, 5.04);
  racewayShape.lineTo(-0.052, 5.04);
  racewayShape.lineTo(-0.068, 5.02);
  racewayShape.lineTo(-0.072, 0.91);
  racewayShape.closePath();
  const racewayGeo = normalizeExtrudeFrontUv(
    new THREE.ExtrudeGeometry(racewayShape, {
      depth: 0.024,
      bevelEnabled: true,
      bevelThickness: 0.010,
      bevelSize: 0.014,
      bevelSegments: 4,
    }),
    -0.086,
    0.086,
    0.89,
    5.04,
  );
  const racewayMesh = new THREE.Mesh(racewayGeo, matRaceway);
  racewayMesh.position.z = 0.346;
  coreStage.add(racewayMesh);

  // Twin Slim Cryogenic Feedlines Flanking the Silver Raceway + 4 Unobstructed Clamp Brackets
  const cryoPts = [
    new THREE.Vector2(0.005, 0.90),
    new THREE.Vector2(0.009, 0.918),
    new THREE.Vector2(0.010, 0.945),
    new THREE.Vector2(0.010, 5.015),
    new THREE.Vector2(0.008, 5.038),
    new THREE.Vector2(0.004, 5.05),
  ];
  const cryoLineGeo = normalizeLatheYUv(
    new THREE.LatheGeometry(cryoPts, 32, Math.PI, Math.PI * 2),
    0.90,
    5.05,
    32,
    cryoPts.length,
  );
  for (const cx of [-0.098, 0.098]) {
    const pipe = new THREE.Mesh(cryoLineGeo, matGraphite);
    pipe.position.set(cx, 0, 0.352);
    coreStage.add(pipe);
  }
  const clampBarShape = new THREE.Shape();
  clampBarShape.moveTo(-0.103, -0.015);
  clampBarShape.lineTo(0.103, -0.015);
  clampBarShape.lineTo(0.108, -0.010);
  clampBarShape.lineTo(0.108, 0.010);
  clampBarShape.lineTo(0.103, 0.015);
  clampBarShape.lineTo(-0.103, 0.015);
  clampBarShape.lineTo(-0.108, 0.010);
  clampBarShape.lineTo(-0.108, -0.010);
  clampBarShape.closePath();
  const clampBarGeo = computeSmoothNormals(
    new THREE.ExtrudeGeometry(clampBarShape, {
      depth: 0.028,
      bevelEnabled: true,
      bevelThickness: 0.003,
      bevelSize: 0.003,
      bevelSegments: 3,
    }),
  );
  for (const cy of [1.45, 2.25, 2.96, 4.82]) {
    const cb = new THREE.Mesh(clampBarGeo, matGraphite);
    cb.position.set(0, cy, 0.350);
    coreStage.add(cb);
  }
  disposables.push(racewayGeo, cryoLineGeo, clampBarGeo);

  // Machined Titanium Stiffener Rings, Interstage Adapter Collar, Separation Latches & RCS Blisters
  const ringPts = [
    new THREE.Vector2(0.345, -0.028),
    new THREE.Vector2(0.358, -0.024),
    new THREE.Vector2(0.366, -0.019),
    new THREE.Vector2(0.368, -0.012),
    new THREE.Vector2(0.368, -0.006),
    new THREE.Vector2(0.363, -0.002),
    new THREE.Vector2(0.363, 0.002),
    new THREE.Vector2(0.368, 0.006),
    new THREE.Vector2(0.368, 0.012),
    new THREE.Vector2(0.366, 0.019),
    new THREE.Vector2(0.358, 0.024),
    new THREE.Vector2(0.345, 0.028),
  ];
  const ringGeo = normalizeLatheYUv(
    new THREE.LatheGeometry(ringPts, 64, Math.PI, Math.PI * 2),
    -0.028,
    0.028,
    64,
    ringPts.length,
  );
  for (const ry of [0.89, 2.25, 3.85]) {
    const rm = new THREE.Mesh(ringGeo, matGraphite);
    rm.position.y = ry;
    coreStage.add(rm);
  }
  const adapterPts = [
    new THREE.Vector2(0.355, 5.050),
    new THREE.Vector2(0.366, 5.075),
    new THREE.Vector2(0.377, 5.104),
    new THREE.Vector2(0.382, 5.125),
    new THREE.Vector2(0.382, 5.156),
    new THREE.Vector2(0.378, 5.172),
    new THREE.Vector2(0.378, 5.188),
    new THREE.Vector2(0.384, 5.206),
    new THREE.Vector2(0.384, 5.252),
    new THREE.Vector2(0.380, 5.274),
    new THREE.Vector2(0.376, 5.290),
  ];
  const adapterGeo = normalizeLatheYUv(
    new THREE.LatheGeometry(adapterPts, 64, Math.PI, Math.PI * 2),
    5.05,
    5.29,
    64,
    adapterPts.length,
  );
  const adapterMesh = new THREE.Mesh(adapterGeo, matGraphite);
  coreStage.add(adapterMesh);

  const latchShape = new THREE.Shape();
  latchShape.moveTo(-0.017, -0.055);
  latchShape.lineTo(0.017, -0.055);
  latchShape.lineTo(0.022, -0.048);
  latchShape.lineTo(0.016, 0.048);
  latchShape.lineTo(0.011, 0.055);
  latchShape.lineTo(-0.011, 0.055);
  latchShape.lineTo(-0.016, 0.048);
  latchShape.lineTo(-0.022, -0.048);
  latchShape.closePath();
  const latchGeo = computeSmoothNormals(
    new THREE.ExtrudeGeometry(latchShape, {
      depth: 0.020,
      bevelEnabled: true,
      bevelThickness: 0.004,
      bevelSize: 0.004,
      bevelSegments: 3,
    }),
  );
  for (let i = 0; i < 6; i++) {
    const holder = new THREE.Group();
    holder.rotation.y = ((i + 0.5) / 6) * Math.PI * 2;
    const lm = new THREE.Mesh(latchGeo, matGraphite);
    lm.position.set(0, 5.15, 0.372);
    holder.add(lm);
    coreStage.add(holder);
  }
  disposables.push(ringGeo, adapterGeo, latchGeo);

  // Secondary Lateral/Rear Dorsal Conduits (leaves front orthogrid & silver raceway clean)
  const spineShape = new THREE.Shape();
  spineShape.moveTo(-0.013, 0.44);
  spineShape.lineTo(0.013, 0.44);
  spineShape.lineTo(0.018, 0.455);
  spineShape.lineTo(0.014, 5.025);
  spineShape.lineTo(0.009, 5.04);
  spineShape.lineTo(-0.009, 5.04);
  spineShape.lineTo(-0.014, 5.025);
  spineShape.lineTo(-0.018, 0.455);
  spineShape.closePath();
  const spineGeo = computeSmoothNormals(
    new THREE.ExtrudeGeometry(spineShape, {
      depth: 0.020,
      bevelEnabled: true,
      bevelThickness: 0.004,
      bevelSize: 0.004,
      bevelSegments: 3,
    }),
  );
  disposables.push(spineGeo);
  for (const ang of [Math.PI * 0.38, Math.PI * 0.78, -Math.PI * 0.38, -Math.PI * 0.78]) {
    const holder = new THREE.Group();
    holder.rotation.y = ang;
    const sp = new THREE.Mesh(spineGeo, matGraphite);
    sp.position.z = 0.342;
    holder.add(sp);
    coreStage.add(holder);
  }

  // Smooth Matte-Ceramic White Payload Fairing (y = 5.25 .. 8.40, rounded ogive nose, 0 bricks)
  // Painted #F47B20 bands, clamshell split seam, fasteners & vents are unified in pbr.fairing (0 z-fighting).
  const fairingRadiusAt = (y) => {
    if (y <= 5.285) {
      const f = (y - 5.25) / 0.035;
      return 0.366 + (0.376 - 0.366) * (f * (2.0 - f));
    }
    if (y <= 6.72) return 0.376;
    const u = Math.min(1.0, Math.max(0.0, (y - 6.72) / (8.40 - 6.72)));
    return 0.376 * Math.pow(Math.max(0.0, 1.0 - Math.pow(u, 1.72)), 0.64);
  };
  const fairingPts = [];
  const fairingSamples = 64;
  for (let i = 0; i <= fairingSamples; i++) {
    const frac = i / fairingSamples;
    // Slight cosine bias near nose apex (frac -> 1) ensures rounded dome silhouette without tip facets
    const warpedFrac = frac < 0.5 ? frac : 0.5 + 0.5 * Math.sin(((frac - 0.5) / 0.5) * Math.PI * 0.5);
    const y = 5.25 + warpedFrac * (8.40 - 5.25);
    const r = i === fairingSamples ? 0.0005 : Math.max(0.012, fairingRadiusAt(y));
    fairingPts.push(new THREE.Vector2(r, y));
  }
  const fairingGeo = normalizeLatheYUv(
    new THREE.LatheGeometry(fairingPts, 64, Math.PI, Math.PI * 2),
    5.25,
    8.40,
    64,
    fairingPts.length,
  );
  const fairingMesh = new THREE.Mesh(fairingGeo, matFairingComposite);
  coreStage.add(fairingMesh);
  disposables.push(fairingGeo);

  // Integrated SI-01 // CREW Mission Emblem Hatch Seated Cleanly Into Front Silver Raceway (y = 2.58)
  const hatchGroup = new THREE.Group();
  hatchGroup.position.set(0, 2.58, 0.376);
  const hatchFrameOuter = new THREE.Shape();
  hatchFrameOuter.moveTo(-0.080, -0.088);
  hatchFrameOuter.lineTo(0.080, -0.088);
  hatchFrameOuter.lineTo(0.088, -0.080);
  hatchFrameOuter.lineTo(0.088, 0.080);
  hatchFrameOuter.lineTo(0.080, 0.088);
  hatchFrameOuter.lineTo(-0.080, 0.088);
  hatchFrameOuter.lineTo(-0.088, 0.080);
  hatchFrameOuter.lineTo(-0.088, -0.080);
  hatchFrameOuter.closePath();
  const hatchHole = new THREE.Path();
  hatchHole.moveTo(-0.072, -0.072);
  hatchHole.lineTo(0.072, -0.072);
  hatchHole.lineTo(0.072, 0.072);
  hatchHole.lineTo(-0.072, 0.072);
  hatchHole.closePath();
  hatchFrameOuter.holes.push(hatchHole);
  const hatchFrameGeo = computeSmoothNormals(
    new THREE.ExtrudeGeometry(hatchFrameOuter, {
      depth: 0.014,
      bevelEnabled: true,
      bevelThickness: 0.004,
      bevelSize: 0.004,
      bevelSegments: 3,
    }),
  );
  hatchGroup.add(new THREE.Mesh(hatchFrameGeo, matGraphite));
  const patchMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    map: pbr.missionPatch.map,
    normalMap: pbr.missionPatch.normalMap,
    normalScale: new THREE.Vector2(0.75, 0.75),
    roughnessMap: pbr.missionPatch.roughnessMap,
    roughness: 0.72,
    metalness: 0.16,
    flatShading: false,
  });
  const patchGeo = new THREE.PlaneGeometry(0.144, 0.144);
  const patchMesh = new THREE.Mesh(patchGeo, patchMat);
  patchMesh.position.z = 0.013;
  hatchGroup.add(patchMesh);
  coreStage.add(hatchGroup);
  disposables.push(hatchFrameGeo, patchMat, patchGeo);

  // =========================================================================
  // 2. TWO SYMMETRIC SIDE STRAP-ON BOOSTERS (X = -0.60 / +0.60, Separable at SCENE-03)
  // =========================================================================
  const boosterBellGeo = makeBellNozzleGeo(THREE, 0.072, 0.162, 0.36, 64);
  const boosterBellHoopPts = [
    new THREE.Vector2(0.098, -0.008),
    new THREE.Vector2(0.107, -0.007),
    new THREE.Vector2(0.112, -0.003),
    new THREE.Vector2(0.112, 0.003),
    new THREE.Vector2(0.107, 0.007),
    new THREE.Vector2(0.098, 0.008),
  ];
  const boosterBellHoopGeo = computeSmoothNormals(
    new THREE.LatheGeometry(boosterBellHoopPts, 64, Math.PI, Math.PI * 2),
    64,
    boosterBellHoopPts.length,
  );
  const boosterThroatGeo = new THREE.CircleGeometry(0.082, 64);
  boosterThroatGeo.rotateX(Math.PI / 2);
  const boosterTankPts = [
    new THREE.Vector2(0.155, 0.340),
    new THREE.Vector2(0.180, 0.358),
    new THREE.Vector2(0.200, 0.382),
    new THREE.Vector2(0.205, 0.408),
    new THREE.Vector2(0.205, 4.000),
    new THREE.Vector2(0.203, 4.032),
    new THREE.Vector2(0.197, 4.060),
  ];
  const boosterTankGeo = normalizeLatheYUv(
    new THREE.LatheGeometry(boosterTankPts, 64, Math.PI, Math.PI * 2),
    0.34,
    4.06,
    64,
    boosterTankPts.length,
  );
  const boosterConePts = [];
  const boosterConeSamples = 24;
  for (let i = 0; i <= boosterConeSamples; i++) {
    const u = i / boosterConeSamples;
    const y = 4.04 + u * (5.02 - 4.04);
    let r;
    if (u < 0.03) {
      r = 0.200 + (0.205 - 0.200) * (u / 0.03);
    } else {
      const nu = (u - 0.03) / 0.97;
      r = 0.205 * Math.pow(Math.max(0.0, 1.0 - Math.pow(nu, 1.48)), 0.74);
    }
    boosterConePts.push(new THREE.Vector2(i === boosterConeSamples ? 0.0005 : Math.max(0.006, r), y));
  }
  const boosterConeGeo = normalizeLatheYUv(
    new THREE.LatheGeometry(boosterConePts, 64, Math.PI, Math.PI * 2),
    4.04,
    5.02,
    64,
    boosterConePts.length,
  );
  const boosterTipPts = [];
  const boosterTipSamples = 10;
  for (let i = 0; i <= boosterTipSamples; i++) {
    const u = i / boosterTipSamples;
    const y = 4.86 + u * (5.025 - 4.86);
    const r = i === boosterTipSamples ? 0.0005 : Math.max(0.006, 0.056 * Math.pow(Math.max(0.0, 1.0 - Math.pow(u, 1.35)), 0.72));
    boosterTipPts.push(new THREE.Vector2(r, y));
  }
  const boosterTipGeo = normalizeLatheYUv(
    new THREE.LatheGeometry(boosterTipPts, 64, Math.PI, Math.PI * 2),
    4.86,
    5.025,
    64,
    boosterTipPts.length,
  );
  const boosterBandPts = [
    new THREE.Vector2(0.200, -0.042),
    new THREE.Vector2(0.209, -0.039),
    new THREE.Vector2(0.213, -0.033),
    new THREE.Vector2(0.213, 0.033),
    new THREE.Vector2(0.209, 0.039),
    new THREE.Vector2(0.200, 0.042),
  ];
  const boosterBandGeo = normalizeLatheYUv(
    new THREE.LatheGeometry(boosterBandPts, 64, Math.PI, Math.PI * 2),
    -0.042,
    0.042,
    64,
    boosterBandPts.length,
  );

  // Beveled dark metallic vertical cable conduit + periodic mounting clamps along flank
  const stripeShape = new THREE.Shape();
  stripeShape.moveTo(-0.013, 0.56);
  stripeShape.lineTo(0.013, 0.56);
  stripeShape.lineTo(0.018, 0.575);
  stripeShape.lineTo(0.015, 3.905);
  stripeShape.lineTo(0.010, 3.92);
  stripeShape.lineTo(-0.010, 3.92);
  stripeShape.lineTo(-0.015, 3.905);
  stripeShape.lineTo(-0.018, 0.575);
  stripeShape.closePath();
  const stripeGeo = computeSmoothNormals(
    new THREE.ExtrudeGeometry(stripeShape, {
      depth: 0.014,
      bevelEnabled: true,
      bevelThickness: 0.004,
      bevelSize: 0.004,
      bevelSegments: 3,
    }),
  );

  const conduitClampShape = new THREE.Shape();
  conduitClampShape.moveTo(-0.023, -0.014);
  conduitClampShape.lineTo(0.023, -0.014);
  conduitClampShape.lineTo(0.028, -0.009);
  conduitClampShape.lineTo(0.028, 0.009);
  conduitClampShape.lineTo(0.023, 0.014);
  conduitClampShape.lineTo(-0.023, 0.014);
  conduitClampShape.lineTo(-0.028, 0.009);
  conduitClampShape.lineTo(-0.028, -0.009);
  conduitClampShape.closePath();
  const conduitClampGeo = computeSmoothNormals(
    new THREE.ExtrudeGeometry(conduitClampShape, {
      depth: 0.020,
      bevelEnabled: true,
      bevelThickness: 0.002,
      bevelSize: 0.002,
      bevelSegments: 3,
    }),
  );

  // Machined brushed-titanium structural truss struts with central cutout & chamfered joints bridging booster <-> core
  const strutShape = new THREE.Shape();
  strutShape.moveTo(0.008, -0.062);
  strutShape.lineTo(0.292, -0.048);
  strutShape.lineTo(0.300, -0.040);
  strutShape.lineTo(0.300, 0.040);
  strutShape.lineTo(0.292, 0.048);
  strutShape.lineTo(0.008, 0.062);
  strutShape.lineTo(0.0, 0.054);
  strutShape.lineTo(0.0, -0.054);
  strutShape.closePath();
  const strutCutout = new THREE.Path();
  strutCutout.moveTo(0.074, -0.026);
  strutCutout.lineTo(0.226, -0.020);
  strutCutout.lineTo(0.230, -0.014);
  strutCutout.lineTo(0.230, 0.014);
  strutCutout.lineTo(0.226, 0.020);
  strutCutout.lineTo(0.074, 0.026);
  strutCutout.lineTo(0.070, 0.020);
  strutCutout.lineTo(0.070, -0.020);
  strutCutout.closePath();
  strutShape.holes.push(strutCutout);
  const strutGeo = computeSmoothNormals(
    new THREE.ExtrudeGeometry(strutShape, {
      depth: 0.052,
      bevelEnabled: true,
      bevelThickness: 0.007,
      bevelSize: 0.007,
      bevelSegments: 3,
    }),
  );

  disposables.push(
    boosterBellGeo,
    boosterBellHoopGeo,
    boosterThroatGeo,
    boosterTankGeo,
    boosterConeGeo,
    boosterTipGeo,
    boosterBandGeo,
    stripeGeo,
    conduitClampGeo,
    strutGeo,
  );

  const populateSideBooster = (grp, dirSign) => {
    grp.position.set(dirSign * 0.60, 0, 0);

    const bell = new THREE.Mesh(boosterBellGeo, matNozzleMetal);
    const bellHoop = new THREE.Mesh(boosterBellHoopGeo, matGraphite);
    bellHoop.position.y = 0.22;
    const throat = new THREE.Mesh(boosterThroatGeo, matThroatGlow);
    throat.position.y = 0.25;

    const tank = new THREE.Mesh(boosterTankGeo, matBoosterBody);
    const cone = new THREE.Mesh(boosterConeGeo, matBoosterCone);
    const tip = new THREE.Mesh(boosterTipGeo, matGraphite);

    const bandBot = new THREE.Mesh(boosterBandGeo, matGraphite);
    bandBot.position.y = 0.56;
    const bandMid = new THREE.Mesh(boosterBandGeo, matGraphite);
    bandMid.position.y = 2.25;
    const bandTop = new THREE.Mesh(boosterBandGeo, matGraphite);
    bandTop.position.y = 3.92;

    // Positioned cleanly along the outer flank so front white segments & SI-01 marking stay unobstructed
    const conduitHolder = new THREE.Group();
    conduitHolder.rotation.y = dirSign * 0.72;
    const stripe = new THREE.Mesh(stripeGeo, matGraphite);
    stripe.position.set(0, 0, 0.197);
    conduitHolder.add(stripe);
    for (const cy of [1.05, 1.75, 2.45, 3.15, 3.72]) {
      const cc = new THREE.Mesh(conduitClampGeo, matGraphite);
      cc.position.set(0, cy, 0.196);
      conduitHolder.add(cc);
    }

    // Metallic structural truss struts bridging inward toward Central Core
    const strutBot = new THREE.Mesh(strutGeo, matGraphite);
    strutBot.position.set(dirSign < 0 ? 0.14 : -0.44, 0.92, -0.026);
    const strutTop = new THREE.Mesh(strutGeo, matGraphite);
    strutTop.position.set(dirSign < 0 ? 0.14 : -0.44, 3.88, -0.026);

    grp.add(bell, bellHoop, throat, tank, cone, tip, bandBot, bandMid, bandTop, conduitHolder, strutBot, strutTop);
  };
  populateSideBooster(leftBooster, -1);
  populateSideBooster(rightBooster, 1);

  // =========================================================================
  // 3. GLSL HIGH-TEMP PLUMES (White-Blue Core -> #F47B20 Orange) + SEPARATION RCS
  // =========================================================================
  const plumePts = [
    new THREE.Vector2(0.03, -4.10),
    new THREE.Vector2(0.28, -2.90),
    new THREE.Vector2(0.29, -1.55),
    new THREE.Vector2(0.25, -0.40),
    new THREE.Vector2(0.18, 0.0),
  ];
  const plumeGeo = computeSmoothNormals(new THREE.LatheGeometry(plumePts, 64), 64, plumePts.length);

  const corePlumeUniforms = {
    uTime: sharedUniforms.uTime,
    uThrust: sharedUniforms.uUpperThrust,
    uVacuumSpread: sharedUniforms.uBoosterVacuumSpread,
    uCoreHot: { value: new THREE.Color(...BRAND_LINEAR_COLORS.orangeHot) },
    uMidOrange: { value: new THREE.Color(...BRAND_LINEAR_COLORS.signalOrange) },
  };
  const corePlumeMat = new THREE.ShaderMaterial({
    uniforms: corePlumeUniforms,
    vertexShader: PLUME_VERT,
    fragmentShader: PLUME_FRAG,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    side: THREE.DoubleSide,
  });
  const corePlume = new THREE.Mesh(plumeGeo, corePlumeMat);
  corePlume.position.y = 0.02;
  coreStage.add(corePlume);

  const sidePlumeUniforms = {
    uTime: sharedUniforms.uTime,
    uThrust: sharedUniforms.uBoosterThrust,
    uVacuumSpread: sharedUniforms.uBoosterVacuumSpread,
    uCoreHot: { value: new THREE.Color(...BRAND_LINEAR_COLORS.orangeHot) },
    uMidOrange: { value: new THREE.Color(...BRAND_LINEAR_COLORS.signalOrange) },
  };
  const sidePlumeMat = new THREE.ShaderMaterial({
    uniforms: sidePlumeUniforms,
    vertexShader: PLUME_VERT,
    fragmentShader: PLUME_FRAG,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    side: THREE.DoubleSide,
  });
  const leftBoosterPlume = new THREE.Mesh(plumeGeo, sidePlumeMat);
  leftBoosterPlume.scale.set(0.68, 0.86, 0.68);
  leftBoosterPlume.position.y = 0.04;
  leftBooster.add(leftBoosterPlume);

  const rightBoosterPlume = new THREE.Mesh(plumeGeo, sidePlumeMat);
  rightBoosterPlume.scale.set(0.68, 0.86, 0.68);
  rightBoosterPlume.position.y = 0.04;
  rightBooster.add(rightBoosterPlume);

  // Subtle cold-gas RCS separation puffs on side booster shoulders during SCENE-03 detachment
  const rcsUniforms = {
    uTime: sharedUniforms.uTime,
    uThrust: { value: 0.0 },
    uVacuumSpread: { value: 0.88 },
    uCoreHot: { value: new THREE.Color(0.84, 0.93, 1.0) },
    uMidOrange: { value: new THREE.Color(0.45, 0.68, 0.92) },
  };
  const rcsMat = new THREE.ShaderMaterial({
    uniforms: rcsUniforms,
    vertexShader: PLUME_VERT,
    fragmentShader: PLUME_FRAG,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    side: THREE.DoubleSide,
  });
  const rcsLeft = new THREE.Mesh(plumeGeo, rcsMat);
  rcsLeft.scale.set(0.11, 0.14, 0.11);
  rcsLeft.position.set(0.16, 4.15, 0);
  rcsLeft.rotation.z = Math.PI * 0.45;
  leftBooster.add(rcsLeft);

  const rcsRight = new THREE.Mesh(plumeGeo, rcsMat);
  rcsRight.scale.set(0.11, 0.14, 0.11);
  rcsRight.position.set(-0.16, 4.15, 0);
  rcsRight.rotation.z = -Math.PI * 0.45;
  rightBooster.add(rcsRight);

  const nozzleMarker = new THREE.Object3D();
  nozzleMarker.position.y = -0.15;
  coreStage.add(nozzleMarker);

  disposables.push(plumeGeo, corePlumeMat, sidePlumeMat, rcsMat);

  return {
    root,
    coreStage,
    leftBooster,
    rightBooster,
    corePlume,
    leftBoosterPlume,
    rightBoosterPlume,
    nozzleMarker,
    rcsUniforms,
  };
}

/**
 * Photographic Launchpad Ground Anchor (Y = 0) — 3D Contact Shadow & Ignition Bounce Disc ONLY.
 * The concrete launch mound, steel deck, flame trench, and lattice tower are now rendered
 * in high-resolution 1:1 perspective inside launchpad-backplate.webp, so 0 primitive pad/tower
 * geometry is drawn. Only a soft premultiplied 3D contact shadow + engine ignition bounce glow
 * sits at Y = 2.20 directly beneath the 3 nozzles, plus trench vent markers for cryo vapor.
 */
export function buildLaunchComplex(THREE, _pbr, disposables) {
  const group = new THREE.Group();

  const contactUniforms = {
    uTime: { value: 0.0 },
    uIgnition: { value: 0.0 },
    uFade: { value: 1.0 },
    uColorBlue: { value: new THREE.Color(0.42, 0.80, 1.0) },
    uColorOrange: { value: new THREE.Color(0.94, 0.34, 0.06) },
  };

  const contactGeo = new THREE.PlaneGeometry(4.4, 3.6);
  contactGeo.rotateX(-Math.PI / 2);

  const contactMat = new THREE.ShaderMaterial({
    uniforms: contactUniforms,
    vertexShader: /* glsl */ `
      varying vec2 vUv;
      void main() {
        vUv = uv;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: /* glsl */ `
      precision highp float;
      varying vec2 vUv;

      uniform float uTime;
      uniform float uIgnition;
      uniform float uFade;
      uniform vec3 uColorBlue;
      uniform vec3 uColorOrange;

      float hash21(vec2 p) {
        return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
      }
      float vnoise2(vec2 p) {
        vec2 i = floor(p);
        vec2 f = fract(p);
        vec2 u = f * f * (3.0 - 2.0 * f);
        return mix(
          mix(hash21(i), hash21(i + vec2(1.0, 0.0)), u.x),
          mix(hash21(i + vec2(0.0, 1.0)), hash21(i + vec2(1.0, 1.0)), u.x),
          u.y
        );
      }

      void main() {
        if (uFade <= 0.004) discard;

        // World-scaled coordinates across 4.4 x 3.6 deck footprint
        vec2 p = (vUv - 0.5) * vec2(4.4, 3.6);
        float outerMask = 1.0 - smoothstep(0.45, 0.96, length((vUv - 0.5) * 2.0));
        if (outerMask <= 0.003) discard;

        // 3-nozzle contact ambient occlusion shadow footprint (center + ±0.60 side boosters)
        float dCenter = length(vec2(p.x * 1.15, p.y * 1.65));
        float dLeft = length(vec2((p.x + 0.60) * 1.35, p.y * 1.75));
        float dRight = length(vec2((p.x - 0.60) * 1.35, p.y * 1.75));
        float nozzleFootprint = max(
          1.0 - smoothstep(0.12, 0.88, dCenter),
          max(1.0 - smoothstep(0.10, 0.66, dLeft), 1.0 - smoothstep(0.10, 0.66, dRight))
        );
        float broadShadow = 1.0 - smoothstep(0.25, 1.65, length(vec2(p.x * 0.72, p.y * 1.35)));
        float shadowAlpha = (nozzleFootprint * 0.34 + broadShadow * 0.14) * (1.0 - uIgnition * 0.92) * outerMask * uFade;

        // Subtle ignition bounce scatter across steel launch deck & trench lip
        float flicker = 0.88 + 0.18 * vnoise2(p * 3.2 + vec2(0.0, -uTime * 7.5));
        float coreThroat = exp(-dot(vec2(p.x * 1.05, p.y * 1.85), vec2(p.x * 1.05, p.y * 1.85)) * 1.6);
        float deckBounce = exp(-dot(vec2(p.x * 0.58, p.y * 1.25), vec2(p.x * 0.58, p.y * 1.25)) * 0.85);
        vec3 glowRgb = (uColorBlue * coreThroat * 1.35 + uColorOrange * deckBounce * 0.95) * flicker * uIgnition * outerMask * uFade;

        vec3 shadowRgb = vec3(0.012, 0.014, 0.018) * shadowAlpha;
        vec3 outRgb = shadowRgb + glowRgb;
        float outAlpha = clamp(shadowAlpha + deckBounce * uIgnition * 0.16 * outerMask * uFade, 0.0, 1.0);
        if (outAlpha <= 0.003 && dot(outRgb, vec3(1.0)) <= 0.003) discard;

        gl_FragColor = vec4(outRgb, outAlpha);
      }
    `,
    transparent: true,
    depthWrite: false,
    fog: false,
    blending: THREE.CustomBlending,
    blendSrc: THREE.OneFactor,
    blendDst: THREE.OneMinusSrcAlphaFactor,
  });

  const contactDisc = new THREE.Mesh(contactGeo, contactMat);
  contactDisc.position.set(0, 2.20, 0);
  contactDisc.renderOrder = -1;
  group.add(contactDisc);
  disposables.push(contactGeo, contactMat);

  const clampPivots = [];
  const umbilicalArms = [];

  // Flame-trench world emitters aligned to photographic square trench mouth (Y = 2.08)
  const trenchVentL = new THREE.Object3D();
  trenchVentL.position.set(-1.35, 2.08, 0.0);
  group.add(trenchVentL);

  const trenchVentR = new THREE.Object3D();
  trenchVentR.position.set(1.35, 2.08, 0.0);
  group.add(trenchVentR);

  return {
    group,
    clampPivots,
    umbilicalArms,
    trenchVentL,
    trenchVentR,
    contactUniforms,
  };
}

/**
 * Deep Cosmos "The Signal" Sculptural Architectural Relay Beacon (SCENE-05).
 * Positioned behind/above vessel so bottom centered CTA stays razor-sharp.
 * Zero Toy Primitives: Lathe profiles + beveled Extrude struts + Signal Wave shader.
 */
export function buildSignalTransmitter(THREE, sharedUniforms, pbr, disposables) {
  const group = new THREE.Group();

  const hubMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    map: pbr.titanium.map,
    normalMap: pbr.titanium.normalMap,
    roughnessMap: pbr.titanium.roughnessMap,
    roughness: 0.85,
    metalness: 0.78,
    flatShading: false,
  });

  const copperShieldMat = new THREE.MeshStandardMaterial({
    color: 0xd98c50,
    roughness: 0.30,
    metalness: 0.88,
    flatShading: false,
  });

  const orangeEmitterMat = new THREE.MeshBasicMaterial({
    color: new THREE.Color(1.65, 0.62, 0.14),
  });

  // 1. Parabolic reflector dish ribs (LatheGeometry thin stepped rings, 0 Sphere/Torus)
  for (let i = 0; i < 3; i++) {
    const r0 = 0.65 + i * 0.42;
    const dishPts = [
      new THREE.Vector2(r0, -0.025),
      new THREE.Vector2(r0 + 0.055, -0.015),
      new THREE.Vector2(r0 + 0.075, 0.055),
      new THREE.Vector2(r0 + 0.035, 0.065),
      new THREE.Vector2(r0, 0.015),
    ];
    const dishGeo = computeSmoothNormals(new THREE.LatheGeometry(dishPts, 64), 64, dishPts.length);
    dishGeo.rotateX(Math.PI / 2);
    const dish = new THREE.Mesh(dishGeo, i === 1 ? copperShieldMat : hubMat);
    dish.position.z = -i * 0.22;
    group.add(dish);
    disposables.push(dishGeo);
  }

  // 2. 6 Radial Architectural Rib Struts + Copper-Gold Thermal Fins
  const strutShape = new THREE.Shape();
  strutShape.moveTo(-0.025, 0.25);
  strutShape.lineTo(0.025, 0.25);
  strutShape.lineTo(0.015, 1.56);
  strutShape.lineTo(-0.015, 1.56);
  strutShape.closePath();
  const ribGeo = computeSmoothNormals(
    new THREE.ExtrudeGeometry(strutShape, {
      depth: 0.04,
      bevelEnabled: true,
      bevelThickness: 0.008,
      bevelSize: 0.008,
      bevelSegments: 3,
    }),
  );
  disposables.push(ribGeo);

  for (let i = 0; i < 6; i++) {
    const rib = new THREE.Mesh(ribGeo, i % 2 === 0 ? hubMat : copperShieldMat);
    rib.rotation.z = (i * Math.PI) / 3;
    rib.position.z = -0.18;
    group.add(rib);
  }

  // 3. Central Focal Needle (LatheGeometry pointed forward toward camera)
  const needlePts = [
    new THREE.Vector2(0.18, -0.45),
    new THREE.Vector2(0.14, -0.15),
    new THREE.Vector2(0.06, 0.25),
    new THREE.Vector2(0.001, 0.85),
  ];
  const needleGeo = computeSmoothNormals(new THREE.LatheGeometry(needlePts, 64), 64, needlePts.length);
  needleGeo.rotateX(Math.PI / 2);
  const needle = new THREE.Mesh(needleGeo, hubMat);
  group.add(needle);

  const coreRingPts = [
    new THREE.Vector2(0.12, -0.018),
    new THREE.Vector2(0.16, -0.012),
    new THREE.Vector2(0.16, 0.012),
    new THREE.Vector2(0.12, 0.018),
  ];
  const coreRingGeo = computeSmoothNormals(new THREE.LatheGeometry(coreRingPts, 64), 64, coreRingPts.length);
  coreRingGeo.rotateX(Math.PI / 2);
  const coreRing = new THREE.Mesh(coreRingGeo, orangeEmitterMat);
  coreRing.position.z = 0.26;
  group.add(coreRing);

  // 4. Custom GLSL Signal Wavefront Disk + 3 Expanding Orbital Pulse Rings
  const waveUniforms = {
    uTime: sharedUniforms.uTime,
    uOpacity: { value: 0.0 },
    uColorCore: { value: new THREE.Color(...BRAND_LINEAR_COLORS.orangeHot) },
    uColorHot: { value: new THREE.Color(...BRAND_LINEAR_COLORS.signalOrange) },
  };
  const waveGeo = new THREE.PlaneGeometry(5.8, 5.8);
  const waveMat = new THREE.ShaderMaterial({
    uniforms: waveUniforms,
    vertexShader: SIGNAL_WAVE_VERT,
    fragmentShader: SIGNAL_WAVE_FRAG,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    side: THREE.DoubleSide,
  });
  const waveMesh = new THREE.Mesh(waveGeo, waveMat);
  waveMesh.position.z = 0.12;
  group.add(waveMesh);

  const rings = [];
  const ringMatBase = new THREE.MeshBasicMaterial({
    color: new THREE.Color(1.25, 0.48, 0.12),
    transparent: true,
    opacity: 0.0,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });
  for (let r = 0; r < 3; r++) {
    const rg = new THREE.RingGeometry(0.68 + r * 0.50, 0.705 + r * 0.50, 64);
    const rm = ringMatBase.clone();
    const mesh = new THREE.Mesh(rg, rm);
    mesh.position.z = 0.16;
    group.add(mesh);
    rings.push(mesh);
    disposables.push(rg, rm);
  }

  disposables.push(
    hubMat,
    copperShieldMat,
    orangeEmitterMat,
    needleGeo,
    coreRingGeo,
    waveGeo,
    waveMat,
    ringMatBase,
  );

  return { group, rings, waveUniforms };
}

/**
 * Zero-GC SimonDev Particle Ring Buffer (Prewarmed for prefers-reduced-motion).
 * Supports both 'additive' thruster embers AND 'premultiplied' Launchpad Flame-Trench Steam/Smoke.
 */
export class PlumeRingParticles {
  constructor(THREE, maxCount = 460, mode = 'additive') {
    this.THREE = THREE;
    this.maxCount = maxCount;
    this.mode = mode;
    this.pool = Array.from({ length: maxCount }, () => ({
      active: false,
      px: 0,
      py: 0,
      pz: 0,
      vx: 0,
      vy: 0,
      vz: 0,
      size: 1,
      angle: 0,
      angVel: 0,
      life: 0,
      maxLife: 1,
    }));
    this.positions = new Float32Array(maxCount * 3);
    this.sizes = new Float32Array(maxCount);
    this.colours = new Float32Array(maxCount * 4);
    this.angles = new Float32Array(maxCount);

    this.geom = new THREE.BufferGeometry();
    this.posAttr = new THREE.BufferAttribute(this.positions, 3).setUsage(THREE.DynamicDrawUsage);
    this.sizeAttr = new THREE.BufferAttribute(this.sizes, 1).setUsage(THREE.DynamicDrawUsage);
    this.colAttr = new THREE.BufferAttribute(this.colours, 4).setUsage(THREE.DynamicDrawUsage);
    this.angAttr = new THREE.BufferAttribute(this.angles, 1).setUsage(THREE.DynamicDrawUsage);
    this.geom.setAttribute('position', this.posAttr);
    this.geom.setAttribute('aSize', this.sizeAttr);
    this.geom.setAttribute('aColour', this.colAttr);
    this.geom.setAttribute('aAngle', this.angAttr);
    this.geom.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 600);

    const isPremult = mode === 'premultiplied';
    this.mat = new THREE.ShaderMaterial({
      uniforms: {
        uPointMultiplier: { value: 450 },
        uPremultiplyFactor: { value: isPremult ? 1.0 : 0.0 },
      },
      vertexShader: PLUME_POINTS_VERT,
      fragmentShader: PLUME_POINTS_FRAG,
      transparent: true,
      depthTest: true,
      depthWrite: false,
      blending: isPremult ? THREE.CustomBlending : THREE.AdditiveBlending,
      ...(isPremult
        ? {
            blendSrc: THREE.OneFactor,
            blendDst: THREE.OneMinusSrcAlphaFactor,
          }
        : {}),
    });

    this.points = new THREE.Points(this.geom, this.mat);
    this.points.frustumCulled = false;

    this.cursor = 0;
    this.spawnAcc = 0;
    this.seed = isPremult ? 8817 : 2026;
    this.origin = new THREE.Vector3();
  }

  rand() {
    this.seed = (this.seed * 16807) % 2147483647;
    return (this.seed - 1) / 2147483646;
  }

  /**
   * Steps simulation for rocket exhaust embers OR symmetric lateral launchpad steam/smoke.
   */
  step(rawDt, originPos, thrustLevel, reachScale = 1.0, lateralSpread = 0.0) {
    const dt = Math.min(rawDt, 0.05);
    if (this.origin.distanceToSquared(originPos) > 32.0) {
      for (let i = 0; i < this.maxCount; i++) this.pool[i].active = false;
      this.spawnAcc = 0;
    }
    this.origin.copy(originPos);
    const rate = (this.mode === 'premultiplied' ? 120 : 165) * thrustLevel;
    this.spawnAcc += dt * rate;
    const toSpawn = Math.min(Math.floor(this.spawnAcc), this.maxCount);
    this.spawnAcc -= toSpawn;

    const lifeFactor = 0.28 + 0.72 * reachScale;
    const velFactor = 0.38 + 0.62 * reachScale;
    const sizeFactor = 0.62 + 0.38 * reachScale;

    for (let s = 0; s < toSpawn; s++) {
      const p = this.pool[this.cursor];
      this.cursor = (this.cursor + 1) % this.maxCount;
      p.active = true;
      if (this.mode === 'premultiplied') {
        // Launchpad Flame-Trench Steam & Cryo Smoke billowing sideways strictly at/above pad surface
        const dirSign = s % 2 === 0 ? -1 : 1;
        p.maxLife = (0.75 + this.rand() * 0.75) * lifeFactor;
        p.life = p.maxLife;
        p.px = this.origin.x + dirSign * (0.28 + this.rand() * 0.24);
        p.py = this.origin.y + 0.08 + this.rand() * 0.14;
        p.pz = this.origin.z + (this.rand() - 0.5) * 0.30;
        p.vx = dirSign * (1.65 + this.rand() * 1.95) * (1.0 + lateralSpread);
        p.vy = 0.42 + this.rand() * 0.75; // curls upward off trench deck (never below slab)
        p.vz = (this.rand() - 0.5) * 0.95;
        p.size = (0.34 + this.rand() * 0.42) * sizeFactor;
      } else {
        // Thruster exhaust embers trailing behind nozzle
        p.maxLife = (0.34 + this.rand() * 0.38) * lifeFactor;
        p.life = p.maxLife;
        p.px = this.origin.x + (this.rand() - 0.5) * 0.22;
        p.py = this.origin.y + (this.rand() - 0.5) * 0.22;
        p.pz = this.origin.z + (this.rand() - 0.5) * 0.22;
        p.vx = (this.rand() - 0.5) * 1.15;
        p.vy = (-4.3 - this.rand() * 3.8) * velFactor;
        p.vz = (this.rand() - 0.5) * 0.62;
        p.size = (0.18 + this.rand() * 0.28) * sizeFactor;
      }
      p.angle = this.rand() * Math.PI * 2;
      p.angVel = (this.rand() - 0.5) * 2.1;
    }

    const drag = Math.exp((this.mode === 'premultiplied' ? -1.45 : -1.8) * dt);
    let activeCount = 0;
    for (let i = 0; i < this.maxCount; i++) {
      const p = this.pool[i];
      if (!p.active) continue;
      p.life -= dt;
      if (p.life <= 0) {
        p.active = false;
        continue;
      }
      p.vx *= drag;
      p.vy = this.mode === 'premultiplied' ? p.vy * drag + 0.28 * dt : p.vy * drag;
      p.vz *= drag;
      p.px += p.vx * dt;
      p.py += p.vy * dt;
      p.pz += p.vz * dt;
      p.angle += p.angVel * dt;

      const t = 1 - p.life / p.maxLife;
      const p3 = activeCount * 3;
      const p4 = activeCount * 4;
      this.positions[p3] = p.px;
      this.positions[p3 + 1] = p.py;
      this.positions[p3 + 2] = p.pz;
      this.angles[activeCount] = p.angle;

      if (this.mode === 'premultiplied') {
        const alpha = (t < 0.16 ? t / 0.16 : 1 - (t - 0.16) / 0.84) * 0.42;
        this.sizes[activeCount] = p.size * (0.55 + t * 2.4);
        // Warm orange-lit core transitioning into slate-ceramic steam (0 muddy brown)
        const warm = Math.max(0, 1.0 - t * 2.6);
        this.colours[p4] = 0.72 + warm * 0.26;
        this.colours[p4 + 1] = 0.74 - warm * 0.28;
        this.colours[p4 + 2] = 0.78 - warm * 0.62;
        this.colours[p4 + 3] = Math.max(0, alpha);
      } else {
        const alpha = (t < 0.15 ? t / 0.15 : 1 - (t - 0.15) / 0.85) * 0.72;
        this.sizes[activeCount] = p.size * (0.45 + t * 2.1);
        this.colours[p4] = 0.98 - t * 0.45;
        this.colours[p4 + 1] = 0.42 - t * 0.34;
        this.colours[p4 + 2] = 0.09 - t * 0.08;
        this.colours[p4 + 3] = Math.max(0, alpha);
      }
      activeCount++;
    }

    this.geom.setDrawRange(0, activeCount);
    this.posAttr.needsUpdate = true;
    this.sizeAttr.needsUpdate = true;
    this.colAttr.needsUpdate = true;
    this.angAttr.needsUpdate = true;
  }

  dispose() {
    this.geom.dispose();
    this.mat.dispose();
  }
}
