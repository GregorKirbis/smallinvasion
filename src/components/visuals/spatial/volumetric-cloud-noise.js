/**
 * Periodic 3D Perlin-Worley & Multi-Octave Worley Data3DTexture Generator
 * Runs 100% off the main thread in an Inline Web Worker (Blob + Transferable ArrayBuffers),
 * returning an instant 2x2x2 placeholder (< 0.1 ms) and upgrading seamlessly when ready.
 * Includes a 4-slice time-sliced setTimeout fallback if Worker is unavailable.
 * - Shape Volume:  64^3 RGBA (R: Perlin-Worley cauliflower base, G/B/A: Worley P=6,12,24)
 * - Detail Volume: 32^3 RGBA (R/G/B: high-freq Worley P=4,8,16, A: curl-Perlin wisp break)
 */

/**
 * Self-contained ES5-safe noise kernel (no external closures/helpers so Blob Worker
 * serialization remains immune to bundler/minifier renaming).
 */
function volumetricCloudNoiseKernel() {
  function createPrng(seed) {
    var s = seed >>> 0;
    return function () {
      s = (s + 0x6d2b79f5) | 0;
      var t = Math.imul(s ^ (s >>> 15), 1 | s);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  function wrapIndex(i, period) {
    var m = i % period;
    return m < 0 ? m + period : m;
  }

  function buildWorleyGrid(period, rand) {
    var count = period * period * period;
    var pts = new Float32Array(count * 3);
    for (var i = 0; i < count * 3; i++) {
      pts[i] = rand();
    }
    return pts;
  }

  function samplePeriodicWorley3D(nx, ny, nz, period, pts) {
    var px = nx * period, py = ny * period, pz = nz * period;
    var cx = Math.floor(px), cy = Math.floor(py), cz = Math.floor(pz);
    var fx = px - cx, fy = py - cy, fz = pz - cz;
    var p2 = period * period, minDistSq = 10.0;

    for (var dz = -1; dz <= 1; dz++) {
      var wz = wrapIndex(cz + dz, period) * p2;
      var baseZ = dz - fz;
      for (var dy = -1; dy <= 1; dy++) {
        var wyz = wz + wrapIndex(cy + dy, period) * period;
        var baseY = dy - fy;
        for (var dx = -1; dx <= 1; dx++) {
          var idx = (wyz + wrapIndex(cx + dx, period)) * 3;
          var ox = dx + pts[idx] - fx;
          var oy = baseY + pts[idx + 1];
          var oz = baseZ + pts[idx + 2];
          var dSq = ox * ox + oy * oy + oz * oz;
          if (dSq < minDistSq) minDistSq = dSq;
        }
      }
    }

    var dist = Math.min(1.0, Math.sqrt(minDistSq) * 0.92);
    return 1.0 - dist;
  }

  function buildGradientGrid(period, rand) {
    var count = period * period * period;
    var grads = new Float32Array(count * 3);
    for (var i = 0; i < count; i++) {
      var u = rand() * 2.0 - 1.0;
      var theta = rand() * Math.PI * 2.0;
      var r = Math.sqrt(Math.max(0.0, 1.0 - u * u));
      var idx = i * 3;
      grads[idx] = r * Math.cos(theta);
      grads[idx + 1] = r * Math.sin(theta);
      grads[idx + 2] = u;
    }
    return grads;
  }

  function fade5(t) {
    return t * t * t * (t * (t * 6.0 - 15.0) + 10.0);
  }

  function gradDot(grads, period, ix, iy, iz, dx, dy, dz) {
    var wx = wrapIndex(ix, period);
    var wy = wrapIndex(iy, period);
    var wz = wrapIndex(iz, period);
    var idx = (wz * period * period + wy * period + wx) * 3;
    return grads[idx] * dx + grads[idx + 1] * dy + grads[idx + 2] * dz;
  }

  function samplePeriodicPerlin3D(nx, ny, nz, period, grads) {
    var px = nx * period, py = ny * period, pz = nz * period;
    var x0 = Math.floor(px), y0 = Math.floor(py), z0 = Math.floor(pz);
    var fx = px - x0, fy = py - y0, fz = pz - z0;
    var u = fade5(fx), v = fade5(fy), w = fade5(fz);

    var n000 = gradDot(grads, period, x0, y0, z0, fx, fy, fz);
    var n100 = gradDot(grads, period, x0 + 1, y0, z0, fx - 1, fy, fz);
    var n010 = gradDot(grads, period, x0, y0 + 1, z0, fx, fy - 1, fz);
    var n110 = gradDot(grads, period, x0 + 1, y0 + 1, z0, fx - 1, fy - 1, fz);
    var n001 = gradDot(grads, period, x0, y0, z0 + 1, fx, fy, fz - 1);
    var n101 = gradDot(grads, period, x0 + 1, y0, z0 + 1, fx - 1, fy, fz - 1);
    var n011 = gradDot(grads, period, x0, y0 + 1, z0 + 1, fx, fy - 1, fz - 1);
    var n111 = gradDot(grads, period, x0 + 1, y0 + 1, z0 + 1, fx - 1, fy - 1, fz - 1);

    var nx00 = n000 + (n100 - n000) * u, nx10 = n010 + (n110 - n010) * u;
    var nx01 = n001 + (n101 - n001) * u, nx11 = n011 + (n111 - n011) * u;
    var nxy0 = nx00 + (nx10 - nx00) * v, nxy1 = nx01 + (nx11 - nx01) * v;
    return (nxy0 + (nxy1 - nxy0) * w) * 0.5 + 0.5;
  }

  function remap(val, oldMin, oldMax, newMin, newMax) {
    var u = Math.min(1.0, Math.max(0.0, (val - oldMin) / (oldMax - oldMin)));
    return newMin + u * (newMax - newMin);
  }

  function initState() {
    var rand = createPrng(20260412), shapeSize = 64, detailSize = 32;
    return {
      shapeSize: shapeSize, detailSize: detailSize,
      shapeData: new Uint8Array(shapeSize * shapeSize * shapeSize * 4),
      detailData: new Uint8Array(detailSize * detailSize * detailSize * 4),
      pGrad4: buildGradientGrid(4, rand), pGrad8: buildGradientGrid(8, rand), pGrad16: buildGradientGrid(16, rand),
      wShape4: buildWorleyGrid(4, rand), wShape6: buildWorleyGrid(6, rand),
      wShape12: buildWorleyGrid(12, rand), wShape24: buildWorleyGrid(24, rand),
      wDet4: buildWorleyGrid(4, rand), wDet8: buildWorleyGrid(8, rand), wDet16: buildWorleyGrid(16, rand),
      pDet6: buildGradientGrid(6, rand),
    };
  }

  function computeShapeSlices(state, zStart, zEnd) {
    var shapeSize = state.shapeSize, shapeData = state.shapeData, invS = 1.0 / shapeSize;
    var end = Math.min(shapeSize, zEnd), ptr = zStart * shapeSize * shapeSize * 4;
    for (var z = zStart; z < end; z++) {
      var nz = (z + 0.5) * invS;
      for (var y = 0; y < shapeSize; y++) {
        var ny = (y + 0.5) * invS;
        for (var x = 0; x < shapeSize; x++) {
          var nx = (x + 0.5) * invS;
          var pFbm =
            samplePeriodicPerlin3D(nx, ny, nz, 4, state.pGrad4) * 0.58 +
            samplePeriodicPerlin3D(nx, ny, nz, 8, state.pGrad8) * 0.28 +
            samplePeriodicPerlin3D(nx, ny, nz, 16, state.pGrad16) * 0.14;
          var w4 = samplePeriodicWorley3D(nx, ny, nz, 4, state.wShape4);
          var w6 = samplePeriodicWorley3D(nx, ny, nz, 6, state.wShape6);
          var w12 = samplePeriodicWorley3D(nx, ny, nz, 12, state.wShape12);
          var w24 = samplePeriodicWorley3D(nx, ny, nz, 24, state.wShape24);
          var perlinWorley = remap(pFbm, (1.0 - w4) * 0.55, 1.0, 0.0, 1.0);
          var pwBlended = Math.min(1.0, Math.max(0.0, perlinWorley * 0.72 + w4 * 0.28));
          shapeData[ptr] = Math.round(pwBlended * 255);
          shapeData[ptr + 1] = Math.round(w6 * 255);
          shapeData[ptr + 2] = Math.round(w12 * 255);
          shapeData[ptr + 3] = Math.round(w24 * 255);
          ptr += 4;
        }
      }
    }
  }

  function computeDetailSlices(state, zStart, zEnd) {
    var detailSize = state.detailSize, detailData = state.detailData, invD = 1.0 / detailSize;
    var end = Math.min(detailSize, zEnd), ptr = zStart * detailSize * detailSize * 4;
    for (var z = zStart; z < end; z++) {
      var nz = (z + 0.5) * invD;
      for (var y = 0; y < detailSize; y++) {
        var ny = (y + 0.5) * invD;
        for (var x = 0; x < detailSize; x++) {
          var nx = (x + 0.5) * invD;
          detailData[ptr] = Math.round(samplePeriodicWorley3D(nx, ny, nz, 4, state.wDet4) * 255);
          detailData[ptr + 1] = Math.round(samplePeriodicWorley3D(nx, ny, nz, 8, state.wDet8) * 255);
          detailData[ptr + 2] = Math.round(samplePeriodicWorley3D(nx, ny, nz, 16, state.wDet16) * 255);
          detailData[ptr + 3] = Math.round(samplePeriodicPerlin3D(nx, ny, nz, 6, state.pDet6) * 255);
          ptr += 4;
        }
      }
    }
  }

  return { initState: initState, computeShapeSlices: computeShapeSlices, computeDetailSlices: computeDetailSlices };
}

function makeData3DTexture(THREE, data, size) {
  const tex = new THREE.Data3DTexture(data, size, size, size);
  tex.format = THREE.RGBAFormat;
  tex.type = THREE.UnsignedByteType;
  tex.minFilter = THREE.LinearFilter;
  tex.magFilter = THREE.LinearFilter;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.wrapR = THREE.RepeatWrapping;
  tex.generateMipmaps = false;
  tex.unpackAlignment = 1;
  tex.needsUpdate = true;
  return tex;
}

export function createVolumetricCloudNoiseTextures(THREE, options = {}) {
  const onReady = typeof options === 'function' ? options : options?.onReady;
  const placeholderShape = makeData3DTexture(THREE, new Uint8Array(2 * 2 * 2 * 4), 2);
  const placeholderDetail = makeData3DTexture(THREE, new Uint8Array(2 * 2 * 2 * 4), 2);

  let disposed = false;
  let worker = null;
  let blobUrl = null;
  let fallbackTimer = null;
  let resolveReady = null;
  const readyPromise = new Promise((resolve) => {
    resolveReady = resolve;
  });

  const cleanupWorker = () => {
    if (worker) { worker.terminate(); worker = null; }
    if (blobUrl) { URL.revokeObjectURL(blobUrl); blobUrl = null; }
  };

  const bundle = {
    shapeTex3D: placeholderShape,
    detailTex3D: placeholderDetail,
    isReady: false,
    readyPromise,
    dispose: () => {
      disposed = true;
      if (fallbackTimer !== null) { clearTimeout(fallbackTimer); fallbackTimer = null; }
      cleanupWorker();
      bundle.shapeTex3D?.dispose();
      bundle.detailTex3D?.dispose();
    },
  };

  const finalizeWithBuffers = (shapeData, shapeSize, detailData, detailSize) => {
    if (disposed) return;
    const prevShape = bundle.shapeTex3D, prevDetail = bundle.detailTex3D;
    bundle.shapeTex3D = makeData3DTexture(THREE, shapeData, shapeSize);
    bundle.detailTex3D = makeData3DTexture(THREE, detailData, detailSize);
    bundle.isReady = true;
    prevShape?.dispose();
    prevDetail?.dispose();
    resolveReady?.(bundle);
    if (typeof onReady === 'function') onReady(bundle);
  };

  const runTimeSlicedFallback = () => {
    if (disposed) return;
    const kernel = volumetricCloudNoiseKernel();
    const state = kernel.initState();
    const SLICE_STEP = 4;
    let stage = 'shape';
    let zCursor = 0;

    const tick = () => {
      fallbackTimer = null;
      if (disposed) return;
      if (stage === 'shape') {
        kernel.computeShapeSlices(state, zCursor, zCursor + SLICE_STEP);
        zCursor += SLICE_STEP;
        if (zCursor >= state.shapeSize) {
          stage = 'detail';
          zCursor = 0;
        }
        fallbackTimer = setTimeout(tick, 0);
        return;
      }
      kernel.computeDetailSlices(state, zCursor, zCursor + SLICE_STEP);
      zCursor += SLICE_STEP;
      if (zCursor >= state.detailSize) {
        finalizeWithBuffers(state.shapeData, state.shapeSize, state.detailData, state.detailSize);
        return;
      }
      fallbackTimer = setTimeout(tick, 0);
    };

    fallbackTimer = setTimeout(tick, 0);
  };

  if (typeof window !== 'undefined') {
    let startedWorker = false;
    if (
      typeof Worker !== 'undefined' &&
      typeof Blob !== 'undefined' &&
      typeof URL !== 'undefined' &&
      typeof URL.createObjectURL === 'function'
    ) {
      try {
        const workerSource = [
          'var _kernel = (',
          volumetricCloudNoiseKernel.toString(),
          ')();',
          'self.onmessage = function() {',
          '  var s = _kernel.initState();',
          '  _kernel.computeShapeSlices(s, 0, s.shapeSize);',
          '  _kernel.computeDetailSlices(s, 0, s.detailSize);',
          '  self.postMessage({',
          '    shapeBuffer: s.shapeData.buffer,',
          '    detailBuffer: s.detailData.buffer,',
          '    shapeSize: s.shapeSize,',
          '    detailSize: s.detailSize',
          '  }, [s.shapeData.buffer, s.detailData.buffer]);',
          '};',
        ].join('\n');
        const blob = new Blob([workerSource], { type: 'application/javascript' });
        blobUrl = URL.createObjectURL(blob);
        worker = new Worker(blobUrl);
        worker.onmessage = (event) => {
          cleanupWorker();
          if (disposed || !event?.data) return;
          const { shapeBuffer, detailBuffer, shapeSize, detailSize } = event.data;
          finalizeWithBuffers(
            new Uint8Array(shapeBuffer),
            shapeSize,
            new Uint8Array(detailBuffer),
            detailSize,
          );
        };
        worker.onerror = () => {
          cleanupWorker();
          runTimeSlicedFallback();
        };
        worker.postMessage(null);
        startedWorker = true;
      } catch {
        cleanupWorker();
      }
    }

    if (!startedWorker) {
      runTimeSlicedFallback();
    }
  }

  return bundle;
}
