/*Fondo WebGL (usando ogl y shaders GLSL con ruido Simplex) que crea un efecto líquido reactivo al movimiento del cursor y al tema claro/oscuro. */
import { useEffect, useRef, useState } from 'preact/hooks';
import { Mesh, Program, Renderer, Triangle } from 'ogl';

const VERTEX_SHADER = /* glsl */ `
  attribute vec2 uv;
  attribute vec2 position;
  varying vec2 vUv;

  void main() {
    vUv = uv;
    gl_Position = vec4(position, 0.0, 1.0);
  }
`;

const FRAGMENT_SHADER = /* glsl */ `
  precision highp float;

  uniform float uTime;
  uniform vec2 uResolution;
  uniform vec2 uMouse;
  uniform float uLightMode;
  varying vec2 vUv;

  // Ashima 2D Simplex Noise
  vec3 mod289(vec3 x) { return x - floor(x * (1.0 / 289.0)) * 289.0; }
  vec2 mod289(vec2 x) { return x - floor(x * (1.0 / 289.0)) * 289.0; }
  vec3 permute(vec3 x) { return mod289(((x * 34.0) + 1.0) * x); }

  float snoise(vec2 v) {
    const vec4 C = vec4(
      0.211324865405187,
      0.366025403784439,
      -0.577350269189626,
      0.024390243902439
    );
    vec2 i  = floor(v + dot(v, C.yy));
    vec2 x0 = v - i + dot(i, C.xx);
    vec2 i1 = (x0.x > x0.y) ? vec2(1.0, 0.0) : vec2(0.0, 1.0);
    vec4 x12 = x0.xyxy + C.xxzz;
    x12.xy -= i1;
    i = mod289(i);
    vec3 p = permute(
      permute(i.y + vec3(0.0, i1.y, 1.0)) + i.x + vec3(0.0, i1.x, 1.0)
    );
    vec3 m = max(
      0.5 - vec3(dot(x0, x0), dot(x12.xy, x12.xy), dot(x12.zw, x12.zw)),
      0.0
    );
    m = m * m;
    m = m * m;
    vec3 x = 2.0 * fract(p * C.www) - 1.0;
    vec3 h = abs(x) - 0.5;
    vec3 ox = floor(x + 0.5);
    vec3 a0 = x - ox;
    m *= 1.79284291400159 - 0.85373472095314 * (a0 * a0 + h * h);
    vec3 g;
    g.x  = a0.x  * x0.x  + h.x  * x0.y;
    g.yz = a0.yz * x12.xz + h.yz * x12.yw;
    return 130.0 * dot(m, g);
  }

  float blobField(vec2 uv, vec2 center, float radius, float warp) {
    float dist = length(uv - center + warp);
    return smoothstep(radius, 0.0, dist);
  }

  void main() {
    float aspect = uResolution.x / max(uResolution.y, 1.0);
    vec2 uv = (vUv - 0.5) * vec2(aspect, 1.0);
    vec2 mouse = (uMouse - 0.5) * vec2(aspect, 1.0);

    float t = uTime * 0.14;

    // Domain warping with layered simplex noise
    float n1 = snoise(uv * 1.35 + vec2(t, -t * 0.7));
    float n2 = snoise(uv * 2.1 - vec2(t * 0.6, t * 0.9) + n1 * 0.35);
    float warp = (n1 * 0.18 + n2 * 0.11);

    // Subtle cursor attraction
    vec2 cursorPull = (mouse - uv) * 0.12 * smoothstep(1.1, 0.0, length(mouse - uv));

    vec2 cViolet = vec2(-0.38 * aspect * 0.6, 0.24) + vec2(sin(t * 1.1), cos(t * 0.8)) * 0.18 + cursorPull;
    vec2 cCyan   = vec2(0.42 * aspect * 0.6, -0.18) + vec2(cos(t * 0.9), sin(t * 1.2)) * 0.20 + cursorPull * 0.8;
    vec2 cMagenta = vec2(0.08, 0.32) + vec2(sin(t * 0.7 + 1.5), cos(t * 1.0)) * 0.22 - cursorPull * 0.5;
    vec2 cDeep   = vec2(-0.22, -0.34) + vec2(cos(t * 0.8 + 2.1), sin(t * 0.6)) * 0.16;

    float b1 = blobField(uv, cViolet,  0.76, warp);
    float b2 = blobField(uv, cCyan,    0.70, -warp * 0.9);
    float b3 = blobField(uv, cMagenta, 0.64, warp * 1.15);
    float b4 = blobField(uv, cDeep,    0.58, n2 * 0.14);

    vec3 darkBase = vec3(0.027, 0.027, 0.039); // #07070a
    vec3 lightBase = vec3(0.955, 0.96, 0.985);
    vec3 base = mix(darkBase, lightBase, uLightMode);

    vec3 colViolet  = mix(vec3(0.49, 0.23, 0.93), vec3(0.68, 0.53, 0.98), uLightMode);
    vec3 colCyan    = mix(vec3(0.05, 0.72, 0.85), vec3(0.32, 0.82, 0.94), uLightMode);
    vec3 colMagenta = mix(vec3(0.86, 0.19, 0.56), vec3(0.94, 0.52, 0.75), uLightMode);
    vec3 colIndigo  = mix(vec3(0.24, 0.22, 0.72), vec3(0.58, 0.60, 0.96), uLightMode);

    float intensity = mix(0.42, 0.24, uLightMode);
    vec3 color = base;
    color = mix(color, colViolet,  b1 * intensity);
    color = mix(color, colCyan,    b2 * intensity * 0.9);
    color = mix(color, colMagenta, b3 * intensity * 0.75);
    color = mix(color, colIndigo,  b4 * intensity * 0.65);

    // Subtle vignette in dark mode
    float vignette = smoothstep(1.35, 0.25, length(uv));
    color *= mix(mix(0.75, 1.0, vignette), 1.0, uLightMode);

    gl_FragColor = vec4(color, 1.0);
  }
`;

export default function LiquidBackground() {
  const containerRef = useRef<HTMLDivElement>(null);
  const [webglActive, setWebglActive] = useState(false);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    if (motionQuery.matches) {
      setWebglActive(false);
      return;
    }

    let renderer: Renderer | null = null;
    let rafId = 0;
    let resizeObserver: ResizeObserver | null = null;
    let themeObserver: MutationObserver | null = null;

    try {
      renderer = new Renderer({
        dpr: Math.min(window.devicePixelRatio || 1, 1.25),
        alpha: false,
        antialias: false,
        powerPreference: 'low-power',
      });
    } catch {
      setWebglActive(false);
      return;
    }

    const gl = renderer.gl;
    if (!gl) {
      setWebglActive(false);
      return;
    }

    const canvas = gl.canvas as HTMLCanvasElement;
    canvas.style.width = '100%';
    canvas.style.height = '100%';
    canvas.style.display = 'block';
    canvas.setAttribute('aria-hidden', 'true');
    container.appendChild(canvas);

    const getLightFactor = () =>
      document.documentElement.getAttribute('data-theme') === 'light' ? 1 : 0;

    const uniforms = {
      uTime: { value: 0 },
      uResolution: { value: [window.innerWidth, window.innerHeight] },
      uMouse: { value: [0.5, 0.45] },
      uLightMode: { value: getLightFactor() },
    };

    const geometry = new Triangle(gl);
    const program = new Program(gl, {
      vertex: VERTEX_SHADER,
      fragment: FRAGMENT_SHADER,
      uniforms,
      depthTest: false,
      depthWrite: false,
    });
    const mesh = new Mesh(gl, { geometry, program });

    const targetMouse = { x: 0.5, y: 0.45 };
    const currentMouse = { x: 0.5, y: 0.45 };

    const handlePointerMove = (e: PointerEvent) => {
      targetMouse.x = e.clientX / Math.max(window.innerWidth, 1);
      targetMouse.y = 1 - e.clientY / Math.max(window.innerHeight, 1);
    };

    const handleResize = () => {
      if (!renderer) return;
      const w = container.clientWidth || window.innerWidth;
      const h = container.clientHeight || window.innerHeight;
      renderer.setSize(w, h);
      uniforms.uResolution.value = [gl.drawingBufferWidth, gl.drawingBufferHeight];
    };

    handleResize();
    setWebglActive(true);

    resizeObserver = new ResizeObserver(handleResize);
    resizeObserver.observe(container);
    window.addEventListener('pointermove', handlePointerMove, { passive: true });

    themeObserver = new MutationObserver(() => {
      uniforms.uLightMode.value = getLightFactor();
    });
    themeObserver.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['data-theme'],
    });

    let lastTime = performance.now();
    let lastRender = 0;
    const frameInterval = 1000 / 30; // Lightweight shader: cap at 30 FPS.
    const renderFrame = (now: number) => {
      rafId = requestAnimationFrame(renderFrame);
      if (document.hidden) {
        lastTime = now;
        return;
      }
      if (now - lastRender < frameInterval) return;
      lastRender = now;
      const delta = Math.min((now - lastTime) * 0.001, 0.05);
      lastTime = now;

      uniforms.uTime.value += delta;
      currentMouse.x += (targetMouse.x - currentMouse.x) * 0.05;
      currentMouse.y += (targetMouse.y - currentMouse.y) * 0.05;
      uniforms.uMouse.value = [currentMouse.x, currentMouse.y];

      renderer?.render({ scene: mesh });
    };

    rafId = requestAnimationFrame(renderFrame);

    const handleMotionChange = (e: MediaQueryListEvent) => {
      if (e.matches) {
        cancelAnimationFrame(rafId);
        setWebglActive(false);
        canvas.remove();
      }
    };
    motionQuery.addEventListener('change', handleMotionChange);

    return () => {
      cancelAnimationFrame(rafId);
      resizeObserver?.disconnect();
      themeObserver?.disconnect();
      window.removeEventListener('pointermove', handlePointerMove);
      motionQuery.removeEventListener('change', handleMotionChange);
      if (canvas.parentNode === container) {
        container.removeChild(canvas);
      }
      gl.getExtension('WEBGL_lose_context')?.loseContext();
    };
  }, []);

  return (
    <div
      class="fixed inset-0 z-0 overflow-hidden pointer-events-none select-none"
      aria-hidden="true"
    >
      {/* CSS Fallback & instant paint layer */}
      <div
        class={`absolute inset-0 transition-opacity duration-700 ${webglActive ? 'opacity-0' : 'opacity-100'
          }`}
      >
        <div
          class="fallback-blob-1 absolute -top-32 -left-24 h-[38rem] w-[38rem] rounded-full opacity-35 blur-[110px]"
          style="background: radial-gradient(circle, oklch(0.62 0.25 292 / 0.75), transparent 70%);"
        />
        <div
          class="fallback-blob-2 absolute top-1/4 -right-24 h-[34rem] w-[34rem] rounded-full opacity-30 blur-[110px]"
          style="background: radial-gradient(circle, oklch(0.76 0.16 205 / 0.7), transparent 70%);"
        />
        <div
          class="fallback-blob-3 absolute -bottom-32 left-1/3 h-[36rem] w-[36rem] rounded-full opacity-25 blur-[120px]"
          style="background: radial-gradient(circle, oklch(0.65 0.25 348 / 0.65), transparent 70%);"
        />
      </div>

      {/* WebGL OGL Canvas container */}
      <div
        ref={containerRef}
        class={`absolute inset-0 transition-opacity duration-700 ${webglActive ? 'opacity-100' : 'opacity-0'
          }`}
      />
    </div>
  );
}
