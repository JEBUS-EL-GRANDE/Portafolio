/*Componente interactivo en Preact que renderiza un cursor personalizado con estela suave cuando el dispositivo
 tiene puntero fino y no prefiere movimiento reducido. */
import { useEffect, useRef, useState } from 'preact/hooks';

export default function Cursor() {
  const [enabled, setEnabled] = useState(false);
  const [visible, setVisible] = useState(false);
  const leadRef = useRef<HTMLDivElement>(null);
  const trailRef = useRef<HTMLDivElement>(null);
  const ringRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const finePointer = window.matchMedia('(pointer: fine)');
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

    const evaluate = () => {
      const shouldEnable = finePointer.matches && !reducedMotion.matches;
      setEnabled(shouldEnable);
      document.documentElement.classList.toggle('has-custom-cursor', shouldEnable);
    };

    evaluate();
    finePointer.addEventListener('change', evaluate);
    reducedMotion.addEventListener('change', evaluate);

    return () => {
      finePointer.removeEventListener('change', evaluate);
      reducedMotion.removeEventListener('change', evaluate);
      document.documentElement.classList.remove('has-custom-cursor');
    };
  }, []);

  useEffect(() => {
    if (!enabled) return;

    const target = { x: -100, y: -100 };
    const lead = { x: -100, y: -100 };
    const trail = { x: -100, y: -100 };
    let isHovering = false;
    let isPressed = false;
    let rafId = 0;

    const interactiveSelector =
      'a, button, [role="button"], input, textarea, select, [data-cursor="expand"]';

    const onPointerMove = (e: PointerEvent) => {
      target.x = e.clientX;
      target.y = e.clientY;
      setVisible(true);

      const el = e.target as Element | null;
      isHovering = Boolean(el?.closest(interactiveSelector));
    };

    const onPointerDown = () => {
      isPressed = true;
    };

    const onPointerUp = () => {
      isPressed = false;
    };

    const onMouseLeave = () => {
      setVisible(false);
    };

    window.addEventListener('pointermove', onPointerMove, { passive: true });
    window.addEventListener('pointerdown', onPointerDown, { passive: true });
    window.addEventListener('pointerup', onPointerUp, { passive: true });
    document.documentElement.addEventListener('mouseleave', onMouseLeave);

    const tick = () => {
      rafId = requestAnimationFrame(tick);
      if (document.hidden) return;

      lead.x += (target.x - lead.x) * 0.38;
      lead.y += (target.y - lead.y) * 0.38;
      trail.x += (lead.x - trail.x) * 0.2;
      trail.y += (lead.y - trail.y) * 0.2;

      const scale = isPressed ? 0.78 : isHovering ? 1.85 : 1;
      const trailScale = isPressed ? 0.7 : isHovering ? 1.45 : 0.85;
      const ringScale = isPressed ? 0.85 : isHovering ? 1.7 : 1;

      if (leadRef.current) {
        leadRef.current.style.transform = `translate3d(${lead.x}px, ${lead.y}px, 0) translate(-50%, -50%) scale(${scale})`;
      }
      if (trailRef.current) {
        trailRef.current.style.transform = `translate3d(${trail.x}px, ${trail.y}px, 0) translate(-50%, -50%) scale(${trailScale})`;
      }
      if (ringRef.current) {
        ringRef.current.style.transform = `translate3d(${lead.x}px, ${lead.y}px, 0) translate(-50%, -50%) scale(${ringScale})`;
        ringRef.current.style.opacity = isHovering ? '0.85' : '0.35';
      }
    };

    rafId = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('pointerup', onPointerUp);
      document.documentElement.removeEventListener('mouseleave', onMouseLeave);
    };
  }, [enabled]);

  if (!enabled) return null;

  return (
    <div
      aria-hidden="true"
      class={`pointer-events-none fixed inset-0 z-[9999] transition-opacity duration-200 ${visible ? 'opacity-100' : 'opacity-0'
        }`}
    >
      <svg class="absolute h-0 w-0" focusable="false">
        <defs>
          <filter id="gooey-cursor-filter">
            <feGaussianBlur in="SourceGraphic" stdDeviation="5" result="blur" />
            <feColorMatrix
              in="blur"
              mode="matrix"
              values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 22 -9"
              result="goo"
            />
            <feComposite in="SourceGraphic" in2="goo" operator="atop" />
          </filter>
        </defs>
      </svg>

      {/* Gooey liquid core */}
      <div
        class="absolute inset-0"
        style="filter: url(#gooey-cursor-filter);"
      >
        <div
          ref={trailRef}
          class="fixed left-0 top-0 h-5 w-5 rounded-full will-change-transform"
          style="background: linear-gradient(135deg, var(--accent-violet), var(--accent-cyan)); opacity: 0.78;"
        />
        <div
          ref={leadRef}
          class="fixed left-0 top-0 h-5 w-5 rounded-full will-change-transform"
          style="background: linear-gradient(135deg, var(--accent-cyan), var(--accent-magenta)); opacity: 0.92;"
        />
      </div>

      {/* Crisp subtle outer ring */}
      <div
        ref={ringRef}
        class="fixed left-0 top-0 h-10 w-10 rounded-full border border-white/40 will-change-transform transition-opacity duration-200"
      />
    </div>
  );
}
