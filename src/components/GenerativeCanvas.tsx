/* Lienzo <canvas> en Preact que dibuja animaciones matemáticas de 20,000 puntos con dos modos (hero y contact). */
import { useEffect, useRef } from 'preact/hooks';

export type CanvasPreset = 'hero' | 'contact';

interface LayoutMetrics {
  scale: number;
  centerX: number;
  centerY: number;
}

interface PresetConfig {
  baseStep: number;
  darkAlpha: { desktop: number; mobile: number };
  lightAlpha: { desktop: number; mobile: number };
  getLayout: (width: number, height: number, isMobile: boolean) => LayoutMetrics;
  drawPoints: (ctx: CanvasRenderingContext2D, t: number) => void;
}

const POINT_COUNT = 20_000;
const LOGICAL_SIZE = 400;
const POINT_SIZE = 0.8;
const POINT_HALF = POINT_SIZE * 0.5;

const PRESETS: Record<CanvasPreset, PresetConfig> = {
  hero: {
    baseStep: Math.PI / 60,
    darkAlpha: { desktop: 96 / 255, mobile: 0.24 },
    lightAlpha: { desktop: 0.34, mobile: 0.24 },
    getLayout: (width, height, isMobile) => {
      const w = isMobile
        ? Math.min(width, height) * 0.92
        : Math.min(width, height) * 1.15;
      const scale = w / LOGICAL_SIZE;
      const halfExtent = 115 * scale;
      const centerX = isMobile
        ? width * 0.5
        : Math.min(width - halfExtent - 24, width * 0.5 + Math.min(width * 0.25, 380));
      const centerY = isMobile ? height * 0.45 : height * 0.52;
      return { scale, centerX, centerY };
    },
    drawPoints: (ctx, t) => {
      for (let i = POINT_COUNT; i--;) {
        const y = i / 99;
        const k = 8 * Math.cos(y < 59 ? i % 9 : i * 4);
        const e = y / 7 - 16;
        const d = (Math.hypot(k, e) ** 2) / 89 + 1.1;
        const q =
          (k / d) * 3 -
          e * Math.sin(k) +
          (k / d / 3) * (9 - d * 4 * Math.sin(d * d - t + Math.sin(e) / 2)) +
          70;
        const c = d / 1.5 - t / 12 + (i % 2) * 3;
        const px = q * Math.sin(c) + 200;
        const py = q * Math.cos(c) + e + 200;

        ctx.fillRect(px - POINT_HALF, py - POINT_HALF, POINT_SIZE, POINT_SIZE);
      }
    },
  },
  contact: {
    baseStep: Math.PI / 80,
    darkAlpha: { desktop: 110 / 255, mobile: 0.26 },
    lightAlpha: { desktop: 0.36, mobile: 0.24 },
    getLayout: (width, height, isMobile) => {
      const w = isMobile
        ? Math.min(width, height) * 0.72
        : Math.min(width * 0.42, height * 0.58);
      const scale = w / LOGICAL_SIZE;
      const halfExtent = 155 * scale;
      const centerX = isMobile
        ? width * 0.5
        : Math.max(halfExtent + 24, width * 0.5 - Math.min(width * 0.22, 340));
      const centerY = isMobile
        ? Math.max(halfExtent + 12, height * 0.18)
        : Math.max(halfExtent + 20, height * 0.23);
      return { scale, centerX, centerY };
    },
    drawPoints: (ctx, t) => {
      for (let i = POINT_COUNT; i--;) {
        const y = i / 470;
        const k = (5 + Math.sin(y - t) * 2) * Math.cos(i / 40);
        const e = y / 6 - 13;
        const d = Math.hypot(k, e) / 4;
        const c = d - t / 3;
        const px = (99 + k * k) * Math.cos(c) + 200;
        const invK = Math.abs(k) > 1e-3 ? 0.2 / k : 0;
        const py =
          3 * Math.sin(k * 2) +
          invK +
          (y / 9) * k * (2 + Math.sin(e * 9 - d * 6 + t)) +
          59 * Math.sin(c) +
          200 +
          d ** 3 * Math.cos(t * 3 - d * d);

        if (py >= -40 && py <= 440) {
          ctx.fillRect(px - POINT_HALF, py - POINT_HALF, POINT_SIZE, POINT_SIZE);
        }
      }
    },
  },
};

interface Props {
  preset: CanvasPreset;
}

export default function GenerativeCanvas({ preset }: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d', { alpha: true });
    if (!ctx) return;

    const config = PRESETS[preset];
    const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');

    let dpr = 1;
    let scale = 1;
    let offsetX = 0;
    let offsetY = 0;
    let isMobile = false;

    let rafId = 0;
    let isVisible = true;
    let t = 0;
    let lastTime = performance.now();

    const getStrokeColor = () => {
      const isLight = document.documentElement.getAttribute('data-theme') === 'light';
      if (isLight) {
        const a = isMobile ? config.lightAlpha.mobile : config.lightAlpha.desktop;
        return `rgba(24, 22, 48, ${a})`;
      }
      const a = isMobile ? config.darkAlpha.mobile : config.darkAlpha.desktop;
      return `rgba(255, 255, 255, ${a})`;
    };

    let strokeColor = getStrokeColor();

    const updateLayout = () => {
      const parent = canvas.parentElement;
      const width = parent?.clientWidth || window.innerWidth;
      const height = parent?.clientHeight || window.innerHeight;
      dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      isMobile = width < 768;

      canvas.width = Math.max(1, Math.floor(width * dpr));
      canvas.height = Math.max(1, Math.floor(height * dpr));

      const metrics = config.getLayout(width, height, isMobile);
      scale = metrics.scale;
      offsetX = metrics.centerX - 200 * scale;
      offsetY = metrics.centerY - 200 * scale;
      strokeColor = getStrokeColor();
    };

    const drawFrame = () => {
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      ctx.setTransform(scale * dpr, 0, 0, scale * dpr, offsetX * dpr, offsetY * dpr);
      ctx.fillStyle = strokeColor;
      config.drawPoints(ctx, t);
    };

    const renderLoop = (now: number) => {
      rafId = requestAnimationFrame(renderLoop);
      if (!isVisible || document.hidden) {
        lastTime = now;
        return;
      }

      const deltaMs = Math.min(now - lastTime, 50);
      lastTime = now;
      t += config.baseStep * (deltaMs / 16.6667);

      drawFrame();
    };

    updateLayout();

    const resizeObserver = new ResizeObserver(() => {
      updateLayout();
      if (motionQuery.matches) drawFrame();
    });
    if (canvas.parentElement) {
      resizeObserver.observe(canvas.parentElement);
    }

    const themeObserver = new MutationObserver(() => {
      strokeColor = getStrokeColor();
      if (motionQuery.matches) drawFrame();
    });
    themeObserver.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['data-theme'],
    });

    const intersectionObserver = new IntersectionObserver(
      (entries) => {
        isVisible = entries[0]?.isIntersecting ?? true;
      },
      { threshold: 0 }
    );
    intersectionObserver.observe(canvas);

    if (motionQuery.matches) {
      t = Math.PI / 2;
      drawFrame();
    } else {
      t = config.baseStep;
      drawFrame();
      rafId = requestAnimationFrame(renderLoop);
    }

    const handleMotionChange = (e: MediaQueryListEvent) => {
      cancelAnimationFrame(rafId);
      if (e.matches) {
        drawFrame();
      } else {
        lastTime = performance.now();
        rafId = requestAnimationFrame(renderLoop);
      }
    };
    motionQuery.addEventListener('change', handleMotionChange);

    return () => {
      cancelAnimationFrame(rafId);
      resizeObserver.disconnect();
      themeObserver.disconnect();
      intersectionObserver.disconnect();
      motionQuery.removeEventListener('change', handleMotionChange);
    };
  }, [preset]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      class="pointer-events-none absolute inset-0 z-0 h-full w-full select-none"
    />
  );
}
