const SOFTWARE_RENDERER_PATTERNS = [
  'swiftshader',
  'llvmpipe',
  'softpipe',
  'mesa offscreen',
  'microsoft basic render',
] as const;

/**
 * Fast (<1ms) client-side hardware-GPU capability probe.
 * Uses WebGL `failIfMajorPerformanceCaveat: true` and inspects `WEBGL_debug_renderer_info`
 * for known CPU software rasterizers, releasing the probe context immediately.
 */
export function probeHardwareWebgl(): boolean {
  if (typeof document === 'undefined') {
    return false;
  }

  let gl: WebGL2RenderingContext | WebGLRenderingContext | null = null;
  try {
    const canvas = document.createElement('canvas');
    const attrs: WebGLContextAttributes = {
      failIfMajorPerformanceCaveat: true,
      powerPreference: 'high-performance',
    };
    gl =
      (canvas.getContext('webgl2', attrs) as WebGL2RenderingContext | null) ||
      (canvas.getContext('webgl', attrs) as WebGLRenderingContext | null);

    if (!gl) {
      return false;
    }

    const debugInfo = gl.getExtension('WEBGL_debug_renderer_info');
    if (debugInfo) {
      const renderer = String(
        gl.getParameter(debugInfo.UNMASKED_RENDERER_WEBGL) ?? '',
      ).toLowerCase();
      for (let i = 0; i < SOFTWARE_RENDERER_PATTERNS.length; i++) {
        const pattern = SOFTWARE_RENDERER_PATTERNS[i];
        if (pattern && renderer.includes(pattern)) {
          return false;
        }
      }
    }

    return true;
  } catch {
    return false;
  } finally {
    try {
      gl?.getExtension('WEBGL_lose_context')?.loseContext();
    } catch {
      // Ignore cleanup failures on torn-down probe contexts
    }
  }
}
