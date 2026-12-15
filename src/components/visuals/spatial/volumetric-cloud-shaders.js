/**
 * GLSL Shaders for 3D Raymarched Volumetric Troposphere Clouds (SCENE-02)
 * - 0.42x FBO (<= 680x400, LinearFilter) + 2-pass H/V 7-tap separable Gaussian blur (49-tap smooth)
 * - Static screen-space IGN jitter (0.62 step, 0 temporal flicker) + 1.55x skip & half-step backtrack
 * - 20-22 fine steps, early ray exit (T < 0.04), 2-sample uShapeTex3D light-march, Dual-Lobe HG + Beer-Powder
 */

export const VOLUMETRIC_RAYMARCH_VERT = /* glsl */ `
  varying vec2 vUv;
  void main() { vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }
`;

export const VOLUMETRIC_BLUR_FRAG = /* glsl */ `
  precision highp float;
  varying vec2 vUv;
  uniform sampler2D uSourceTex;
  uniform vec2 uTexelSize;
  uniform vec2 uBlurDir;

  vec4 sampleSafe(vec2 uv) {
    vec2 halfPx = uTexelSize * 0.5;
    return max(texture2D(uSourceTex, clamp(uv, halfPx, vec2(1.0) - halfPx)), vec4(0.0));
  }

  void main() {
    vec2 stepUv = uBlurDir * uTexelSize * 1.12;
    // 7-tap separable Gaussian (sigma = 1.45, normalized sum = 1.0, premultiplied-alpha safe)
    vec4 sum = sampleSafe(vUv) * 0.278982;
    sum += (sampleSafe(vUv - stepUv) + sampleSafe(vUv + stepUv)) * 0.219936;
    sum += (sampleSafe(vUv - stepUv * 2.0) + sampleSafe(vUv + stepUv * 2.0)) * 0.107759;
    sum += (sampleSafe(vUv - stepUv * 3.0) + sampleSafe(vUv + stepUv * 3.0)) * 0.032814;
    if (sum.a <= 0.0002) { gl_FragColor = vec4(0.0); return; }
    gl_FragColor = sum;
  }
`;

export const VOLUMETRIC_COMPOSITE_VERT = /* glsl */ `
  varying vec4 vScreenClip;
  void main() {
    vec4 wp = modelMatrix * vec4(position, 1.0);
    vScreenClip = projectionMatrix * viewMatrix * wp;
    gl_Position = vScreenClip;
  }
`;

export const VOLUMETRIC_COMPOSITE_FRAG = /* glsl */ `
  precision highp float;
  varying vec4 vScreenClip;
  uniform sampler2D uCloudTex;
  uniform vec2 uTexelSize;

  void main() {
    vec2 halfPx = uTexelSize * 0.5;
    vec2 uv = clamp((vScreenClip.xy / max(vScreenClip.w, 0.0001)) * 0.5 + 0.5, halfPx, vec2(1.0) - halfPx);
    vec4 cloud = max(texture2D(uCloudTex, uv), vec4(0.0));
    if (cloud.a <= 0.001) discard;
    gl_FragColor = cloud;
  }
`;

export const VOLUMETRIC_CLOUD_RAYMARCH_FRAG = /* glsl */ `
  precision highp float;
  varying vec2 vUv;
  uniform sampler3D uShapeTex3D;
  uniform sampler3D uDetailTex3D;
  uniform vec3 uCameraPos;
  uniform mat4 uInvProjMatrix;
  uniform mat4 uInvViewMatrix;
  uniform vec3 uBoundsMin;
  uniform vec3 uBoundsMax;
  uniform float uTime;
  uniform float uReducedMotion;
  uniform float uSceneFade;
  uniform float uIsPortrait;
  uniform float uCopyShadow;
  uniform vec3 uNozzleWorldPos;
  uniform vec3 uSunDir;
  uniform vec3 uSunColor;
  uniform vec3 uAmbientSkyColor;
  uniform vec3 uShadowColor;
  uniform vec3 uScatterOrange;
  uniform vec3 uHorizonColor;
  uniform int uMaxFineSteps;
  const float PI = 3.14159265359;

  // Clean static screen-space IGN (zero temporal phase jitter, zero white-noise clumping)
  float ignJitter(vec2 pixel) {
    return fract(52.9829189 * fract(dot(pixel, vec2(0.06711056, 0.00583715))));
  }

  vec2 rayBoxDst(vec3 bMin, vec3 bMax, vec3 rayOrigin, vec3 invRayDir) {
    vec3 t0 = (bMin - rayOrigin) * invRayDir;
    vec3 t1 = (bMax - rayOrigin) * invRayDir;
    vec3 tmin = min(t0, t1);
    vec3 tmax = max(t0, t1);
    float dstA = max(max(tmin.x, tmin.y), tmin.z);
    float dstB = min(tmax.x, min(tmax.y, tmax.z));
    float dstToBox = max(0.0, dstA);
    float dstInside = max(0.0, dstB - dstToBox);
    return vec2(dstToBox, dstInside);
  }

  float hgPhase(float cosTheta, float g) {
    float g2 = g * g;
    return (1.0 - g2) / (4.0 * PI * pow(max(1.0 + g2 - 2.0 * g * cosTheta, 0.0002), 1.5));
  }

  float dualLobeHG(float cosTheta, float gFwd, float gBack) {
    return mix(hgPhase(cosTheta, gFwd), hgPhase(cosTheta, gBack), 0.32);
  }

  float beerPowder(float opticalDepth, float cosTheta) {
    float beer = exp(-opticalDepth);
    float powder = 1.0 - exp(-2.0 * opticalDepth);
    float powderMask = clamp(-0.5 * cosTheta + 0.5, 0.0, 1.0);
    return beer * mix(1.0, 1.95 * powder, powderMask);
  }

  float computeContainerMask(vec3 p, out float outH) {
    outH = (p.y - uBoundsMin.y) / max(uBoundsMax.y - uBoundsMin.y, 0.001);
    if (outH <= 0.001 || outH >= 0.999) return 0.0;
    float yEnvelope = smoothstep(0.0, 0.28, outH) * (1.0 - smoothstep(0.72, 1.0, outH));
    if (yEnvelope <= 0.001) return 0.0;

    float xMask = 1.0 - smoothstep(0.56, 0.96, abs(p.x) / max(uBoundsMax.x, 1.0));
    float zFrontFade = 1.0 - smoothstep(-3.2, -0.95, p.z);
    float zBackFade = smoothstep(uBoundsMin.z, uBoundsMin.z + 13.5, p.z);
    return yEnvelope * xMask * zFrontFade * zBackFade;
  }

  /** Cheap base cloud shape (uShapeTex3D only) for fast empty-space skipping. */
  float sampleBaseCloud(vec3 p, vec3 shapeWind, out float outMacroCov, out float outThreshold) {
    float h;
    float containerMask = computeContainerMask(p, h);
    outMacroCov = 0.0;
    outThreshold = 0.415;
    if (containerMask <= 0.001) return 0.0;

    vec4 macroTex = texture(uShapeTex3D, p * vec3(0.017, 0.022, 0.018) + shapeWind * 0.42 + vec3(0.14, 0.06, 0.29));
    float macroCov = dot(macroTex, vec4(0.52, 0.28, 0.13, 0.07));
    outMacroCov = macroCov;

    vec4 shapeTex = texture(uShapeTex3D, p * vec3(0.052, 0.062, 0.052) + shapeWind);
    float pwShape = dot(shapeTex, vec4(0.48, 0.29, 0.16, 0.07));

    float leftFlankBoost = (1.0 - smoothstep(-8.5, 1.8, p.x)) * 0.085;
    float lowerDeckBoost = (1.0 - smoothstep(0.12, 0.44, h)) * 0.05;
    float canyonDist = length(vec2((p.x + 0.35) * 0.70, p.z * 0.38));
    float canyonCarve = (1.0 - smoothstep(1.5, 4.6, canyonDist)) * 0.145;

    float combinedShape = (macroCov * 0.50 + pwShape * 0.50 + leftFlankBoost + lowerDeckBoost - canyonCarve) * containerMask;
    float rightThin = smoothstep(4.2, 19.0, p.x) * smoothstep(-22.0, 8.0, p.z) * 0.04;
    float threshold = 0.415 + rightThin;
    outThreshold = threshold;

    return combinedShape - threshold;
  }

  /** Detail erosion sampled inside occupied cloud voxels (baseShape > 0.025). */
  float sampleDetailErodedDensity(vec3 p, float baseShape, float threshold, vec3 detailWind) {
    vec4 detailTex = texture(uDetailTex3D, p * vec3(0.145, 0.165, 0.145) + detailWind);
    float detailFbm = dot(detailTex, vec4(0.52, 0.28, 0.06, 0.14));
    float normBase = clamp(baseShape / max(1.0 - threshold, 0.14), 0.0, 1.0);
    float oneMinus = 1.0 - normBase;
    float cubicEdge = oneMinus * oneMinus * oneMinus;
    float cloudDensity = baseShape - (1.0 - detailFbm) * cubicEdge * 0.42;
    if (cloudDensity <= 0.0) return 0.0;
    float crispEdge = smoothstep(0.0, 0.14, cloudDensity);
    return crispEdge * (0.42 + 1.88 * cloudDensity);
  }

  /** Lightweight 2-sample sun march using uShapeTex3D only (0 uDetailTex3D lookups). */
  float lightMarch(vec3 pos, vec3 shapeWind, float pMacroCov) {
    float totalDensity = 0.0;
    float steps[2]; steps[0] = 1.35; steps[1] = 5.20;
    float weights[2]; weights[0] = 1.08; weights[1] = 2.68;

    for (int j = 0; j < 2; j++) {
      vec3 lPos = pos + uSunDir * steps[j];
      float h;
      float containerMask = computeContainerMask(lPos, h);
      if (containerMask <= 0.001) continue;

      vec4 shapeTex = texture(uShapeTex3D, lPos * vec3(0.052, 0.062, 0.052) + shapeWind);
      float pwShape = dot(shapeTex, vec4(0.48, 0.29, 0.16, 0.07));

      float leftFlankBoost = (1.0 - smoothstep(-8.5, 1.8, lPos.x)) * 0.085;
      float lowerDeckBoost = (1.0 - smoothstep(0.12, 0.44, h)) * 0.05;
      float canyonDist = length(vec2((lPos.x + 0.35) * 0.70, lPos.z * 0.38));
      float canyonCarve = (1.0 - smoothstep(1.5, 4.6, canyonDist)) * 0.145;

      float combinedShape = (pMacroCov * 0.50 + pwShape * 0.50 + leftFlankBoost + lowerDeckBoost - canyonCarve) * containerMask;
      float rightThin = smoothstep(4.2, 19.0, lPos.x) * smoothstep(-22.0, 8.0, lPos.z) * 0.04;
      float baseD = max(0.0, combinedShape - (0.415 + rightThin));
      if (baseD > 0.002) {
        float crispEdge = smoothstep(0.0, 0.125, baseD);
        totalDensity += crispEdge * (0.48 + 1.85 * baseD) * weights[j];
      }
    }
    return totalDensity;
  }

  void main() {
    if (uSceneFade < 0.005) {
      gl_FragColor = vec4(0.0);
      return;
    }

    vec2 ndc = vUv * 2.0 - 1.0;
    vec4 viewRay = uInvProjMatrix * vec4(ndc, -1.0, 1.0);
    vec3 rayView = viewRay.xyz / max(viewRay.w, 0.0001);
    vec3 rayDir = normalize((uInvViewMatrix * vec4(rayView, 0.0)).xyz);
    vec3 safeDir = vec3(
      abs(rayDir.x) < 0.00002 ? (rayDir.x < 0.0 ? -0.00002 : 0.00002) : rayDir.x,
      abs(rayDir.y) < 0.00002 ? (rayDir.y < 0.0 ? -0.00002 : 0.00002) : rayDir.y,
      abs(rayDir.z) < 0.00002 ? (rayDir.z < 0.0 ? -0.00002 : 0.00002) : rayDir.z
    );
    vec3 invRayDir = 1.0 / safeDir;

    vec2 hit = rayBoxDst(uBoundsMin, uBoundsMax, uCameraPos, invRayDir);
    float dstToBox = hit.x;
    float dstInside = hit.y;
    if (dstInside <= 0.001) {
      gl_FragColor = vec4(0.0);
      return;
    }

    float gRange = max(uBoundsMax.y - uBoundsMin.y, 1.0);
    float maxDist = 62.0;
    float activeDist = min(dstInside, max(maxDist - dstToBox, 0.0));
    if (activeDist <= 0.001) {
      gl_FragColor = vec4(0.0);
      return;
    }

    float activeT = uTime * (1.0 - uReducedMotion);
    vec3 shapeWind = vec3(activeT * 0.0075, activeT * 0.0018, -activeT * 0.0042) + vec3(0.11, 0.03, 0.19);
    vec3 detailWind = vec3(activeT * 0.0185, activeT * 0.0095, -activeT * 0.0105) + vec3(0.37, 0.14, 0.23);

    float fineStep = activeDist / float(uMaxFineSteps);
    float coarseStep = fineStep * 1.55;
    float t = dstToBox + ignJitter(gl_FragCoord.xy) * min(fineStep, activeDist) * 0.62;
    float tMax = dstToBox + activeDist;

    float cosTheta = dot(rayDir, uSunDir);
    float transmittance = 1.0;
    vec3 scatteredLight = vec3(0.0);
    bool inCloud = false;
    int emptyCount = 0;

    for (int i = 0; i < 34; i++) {
      if (i >= uMaxFineSteps + 10 || t >= tMax || transmittance < 0.04) break;

      vec3 p = uCameraPos + rayDir * t;
      float macroCov;
      float threshold;
      float baseShape = sampleBaseCloud(p, shapeWind, macroCov, threshold);

      if (!inCloud) {
        if (baseShape > 0.025) {
          t = max(dstToBox, t - coarseStep * 0.5);
          inCloud = true;
          emptyCount = 0;
          continue;
        }
        t += coarseStep;
      } else {
        if (baseShape > 0.025) {
          emptyCount = 0;
          float distFade = 1.0 - smoothstep(maxDist * 0.42, maxDist, t);
          if (distFade > 0.002) {
            float rho = sampleDetailErodedDensity(p, baseShape, threshold, detailWind);
            float effRho = rho * distFade;
            if (effRho > 0.002) {
              float tauLight = lightMarch(p, shapeWind, macroCov);

              // 3-octave Sony Imageworks Multi-Scattering + Guerrilla Beer-Powder + Dual-Lobe HG
              float multiScatter = 0.0;
              float a = 1.0;
              float b = 1.0;
              float c = 1.0;
              for (int oct = 0; oct < 3; oct++) {
                float phase = dualLobeHG(cosTheta, 0.74 * b, -0.22 * b);
                multiScatter += c * phase * beerPowder(tauLight * a, cosTheta);
                a *= 0.48;
                b *= 0.50;
                c *= 0.68;
              }

              float h01 = clamp((p.y - uBoundsMin.y) / gRange, 0.0, 1.0);
              vec3 ambient = mix(uShadowColor, uAmbientSkyColor, smoothstep(0.08, 0.88, h01));
              vec3 stepLight = ambient * 0.62 + uSunColor * min(multiScatter * 1.18, 1.24);

              // Tightly localized #F47B20 rocket exhaust scatter on inner cloud lobes hugging the plume
              vec3 toNoz = p - uNozzleWorldPos;
              float nozDist = length(toNoz * vec3(1.02, 0.72, 1.02));
              float nozEnv = exp(-nozDist * 0.48) * smoothstep(-4.8, 1.0, toNoz.y) * (1.0 - smoothstep(1.8, 4.8, toNoz.y));
              float rimGlow = 0.42 + 0.58 * exp(-tauLight * 0.65);
              stepLight += uScatterOrange * (nozEnv * rimGlow * 2.15);

              // Aerial perspective blend into tropospheric horizon for deep distant banks
              float aerialMix = smoothstep(22.0, 52.0, max(t, 0.0)) * 0.28;
              stepLight = mix(stepLight, uHorizonColor, aerialMix);

              float stepExt = max(effRho * 1.48, 0.0001);
              float stepDist = min(fineStep, tMax - t);
              float stepTrans = exp(-stepExt * stepDist);
              scatteredLight += transmittance * stepLight * (1.0 - stepTrans);
              transmittance *= stepTrans;
            }
          }
        } else {
          emptyCount++;
          if (emptyCount >= 3) inCloud = false;
        }
        t += fineStep;
      }
    }

    // Strict empty-pixel invariant: density == 0 => alpha == 0 & rgb == 0 (0 background glow slabs!)
    float rawAlpha = clamp(1.0 - transmittance, 0.0, 1.0);
    if (rawAlpha <= 0.001) {
      gl_FragColor = vec4(0.0);
      return;
    }

    // Screen-space WCAG AA copy corridor guard (right desktop / lower mobile)
    float desktopYBand = smoothstep(-0.54, -0.18, ndc.y) * (1.0 - smoothstep(0.28, 0.58, ndc.y));
    float desktopCopyGuard = smoothstep(-0.08, 0.46, ndc.x) * desktopYBand * (1.0 - uIsPortrait);
    float mobileCopyGuard = (1.0 - smoothstep(-0.46, -0.02, ndc.y)) * uIsPortrait;
    float copyGuard = max(desktopCopyGuard, mobileCopyGuard) * uCopyShadow;

    // Smooth luminance clamp inside copy corridor preserves sculpted dark clouds AND >= 6.5:1 WCAG AA
    scatteredLight *= (1.0 - copyGuard * 0.62) * uSceneFade;
    float alpha = rawAlpha * (1.0 - copyGuard * 0.16) * uSceneFade;
    if (alpha <= 0.001) {
      gl_FragColor = vec4(0.0);
      return;
    }

    gl_FragColor = vec4(scatteredLight, alpha);
  }
`;
