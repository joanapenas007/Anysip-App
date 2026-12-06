import React, { useEffect, useRef, useState } from 'react';

const INTERACTIVE_SELECTOR =
  'a, button, [role="button"], input, label, [tabindex]:not([tabindex="-1"])';

interface CustomCursorProps {
  accentTheme?: 'lime' | 'blush';
}

export const CustomCursor: React.FC<CustomCursorProps> = ({ accentTheme = 'lime' }) => {
  const dotRef = useRef<HTMLDivElement>(null);
  const ringRef = useRef<HTMLDivElement>(null);
  const [enabled, setEnabled] = useState(false);
  const themeRef = useRef(accentTheme);
  themeRef.current = accentTheme;

  useEffect(() => {
    const isPointerFine = window.matchMedia('(pointer: fine)').matches;
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!isPointerFine || prefersReduced) return;

    setEnabled(true);

    let targetX = -100;
    let targetY = -100;
    let ringX = -100;
    let ringY = -100;
    let rafId = 0;
    let hovering = false;
    let pressing = false;
    let visible = false;

    const render = () => {
      const ring = ringRef.current;
      const dot = dotRef.current;
      if (!ring || !dot) return;

      const scale = (hovering ? 1.8 : 1) * (pressing ? 0.75 : 1);
      dot.style.transform = `translate3d(${targetX}px, ${targetY}px, 0) translate(-50%, -50%) scale(${
        hovering ? 0 : 1
      })`;
      ring.style.transform = `translate3d(${ringX}px, ${ringY}px, 0) translate(-50%, -50%) scale(${scale})`;
      ring.style.backgroundColor = hovering
        ? themeRef.current === 'blush'
          ? 'rgba(237, 166, 191, 0.16)'
          : 'rgba(172, 198, 83, 0.18)'
        : 'transparent';

      const opacity = visible ? '1' : '0';
      dot.style.opacity = opacity;
      ring.style.opacity = opacity;
    };

    const tick = () => {
      ringX += (targetX - ringX) * 0.18;
      ringY += (targetY - ringY) * 0.18;
      render();
      rafId = requestAnimationFrame(tick);
    };

    const onPointerMove = (e: PointerEvent) => {
      targetX = e.clientX;
      targetY = e.clientY;
      visible = true;
      hovering = !!(e.target as Element | null)?.closest?.(INTERACTIVE_SELECTOR);
    };
    const onPointerDown = () => {
      pressing = true;
    };
    const onPointerUp = () => {
      pressing = false;
    };
    const onPointerLeave = () => {
      visible = false;
    };

    window.addEventListener('pointermove', onPointerMove);
    window.addEventListener('pointerdown', onPointerDown);
    window.addEventListener('pointerup', onPointerUp);
    document.documentElement.addEventListener('pointerleave', onPointerLeave);
    rafId = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('pointerup', onPointerUp);
      document.documentElement.removeEventListener('pointerleave', onPointerLeave);
    };
  }, []);

  if (!enabled) return null;

  const isBlush = accentTheme === 'blush';

  return (
    <>
      <div
        ref={ringRef}
        aria-hidden="true"
        data-testid="cursor-ring"
        className={`pointer-events-none fixed left-0 top-0 z-[9999] h-9 w-9 rounded-full border-[1.5px] opacity-0 transition-[opacity,background-color,scale,border-color] duration-200 ${
          isBlush ? 'border-blush' : 'border-lime'
        }`}
      />
      <div
        ref={dotRef}
        aria-hidden="true"
        className={`pointer-events-none fixed left-0 top-0 z-[9999] h-2 w-2 rounded-full opacity-0 transition-[opacity,background-color] duration-200 ${
          isBlush ? 'bg-blush' : 'bg-lime'
        }`}
      />
    </>
  );
};
