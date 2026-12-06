import React, { useCallback, useEffect, useRef, useState } from 'react';
import { ArrowRight } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { AnysipLogo } from './AnysipLogo';

const EASE_OUT_EXPO = [0.16, 1, 0.3, 1] as const;

const RIPLEY_ENTRY_SRC =
  '/assets/aistudio/pexels-anhdanghihi-28907971_f0662ba6.jpg';

const OTHER_INTRO_IMAGES = [
  '/assets/intro/kobby-mendez-xBFTjrMIC0c-unsplash_dc495358.webp',
  '/assets/intro/abdelkader1001-QJ4i91Pxm4o-unsplash_b7bc0408.webp',
  '/assets/intro/ripley-elisabeth-brown-pz1Kuh2wOrE-unsplash_a6511750.webp',
  '/assets/intro/pexels-trammese-2155968833-34888792_d3321c34.webp',
  '/assets/intro/pexels-anhdanghihi-16392272_27370b4d.webp',
  '/assets/intro/sandra-seitamaa-uEmNbhiZWNY-unsplash_682863c6.webp',
  '/assets/intro/pexels-makeyourday-12119029_966cd2fa.webp',
  '/assets/intro/pexels-makeyourday-16887784_b5c2ea2e.webp',
];

const ALL_INTRO_IMAGES = [RIPLEY_ENTRY_SRC, ...OTHER_INTRO_IMAGES];

const ALL_INTRO_CREDITS = [
  'pexels · anhdanghihi',
  'unsplash · kobby mendez',
  'unsplash · abdelkader1001',
  'unsplash · ripley elisabeth brown',
  'pexels · trammese',
  'pexels · anhdanghihi',
  'unsplash · sandra seitamaa',
  'pexels · makeyourday',
  'pexels · makeyourday',
];

// Exact cubic-bezier evaluator matching herasymenkox.com preloader curves
function createCubicBezier(x1: number, y1: number, x2: number, y2: number) {
  const cx = 3 * x1;
  const bx = 3 * (x2 - x1) - cx;
  const ax = 1 - cx - bx;

  const cy = 3 * y1;
  const by = 3 * (y2 - y1) - cy;
  const ay = 1 - cy - by;

  const sampleX = (t: number) => ((ax * t + bx) * t + cx) * t;
  const sampleY = (t: number) => ((ay * t + by) * t + cy) * t;
  const sampleDerivX = (t: number) => (3 * ax * t + 2 * bx) * t + cx;

  return (x: number): number => {
    if (x <= 0) return 0;
    if (x >= 1) return 1;
    let t = x;
    for (let i = 0; i < 6; i++) {
      const err = sampleX(t) - x;
      if (Math.abs(err) < 1e-5) break;
      const d = sampleDerivX(t);
      if (Math.abs(d) < 1e-6) break;
      t -= err / d;
    }
    if (t < 0) t = 0;
    if (t > 1) t = 1;
    return sampleY(t);
  };
}

const easeInColumns = createCubicBezier(0.8, 0, 0.1, 1);
const easeZoomCenter = createCubicBezier(0.72, 0, 0.11, 1);

const clamp01 = (v: number) => (v < 0 ? 0 : v > 1 ? 1 : v);
const iLerp = (a: number, b: number, v: number) => clamp01((v - a) / (b - a));
const lerp = (a: number, b: number, t: number) => a * (1 - t) + b * t;

const PSD_WIDTH = 1600;
const ANIM_DURATION_MS = 4600;

interface CellLayout {
  t: number;
  isCenter: boolean;
  startYOffset: number;
  lerpX: number;
  lerpY: number;
  fromX: number;
  fromY: number;
  ratio0: number;
  fullW: number;
  fullH: number;
  imgStartExtraScale: number;
  imageIndex: number;
}

function getCellImageIndex(t: number): number {
  if (t === 12) return 0; // RIPLEY_ENTRY_SRC is index 0
  const col = Math.floor(t / 5);
  const row = t % 5;
  const otherIdx =
    (((col * 3 + row * 5) % OTHER_INTRO_IMAGES.length) +
      OTHER_INTRO_IMAGES.length) %
    OTHER_INTRO_IMAGES.length;
  return 1 + otherIdx;
}

function computePreloaderLayout(W: number, H: number): CellLayout[] {
  const isMobile = W < 640;
  const s = isMobile ? (18 * W) / 375 : (30 * W) / PSD_WIDTH;
  const r = isMobile ? (W - 2.4 * s) / 2.2 : (W - 4 * s) / 4;
  const fullW = W + 2;
  const fullH = H + 2;
  const ratio0 = r / fullW;
  const a = fullH * ratio0;

  const h = a + s;
  const l = r + s;
  const o = 0.5 * h;
  const n = H + 0.5 * (5 * a + 4 * s - H);
  const p = 12 * a;

  const sZoomed = s / ratio0;
  const g = fullH + sZoomed;
  const u = fullW + sZoomed;

  const cells: CellLayout[] = [];

  for (let t = 0; t < 25; t++) {
    const colIdx = Math.floor(t / 5);
    const isOddCol = colIdx % 2 === 1;
    const v = colIdx - 2;
    const R = Math.abs(v);
    const rowIdx = t % 5;
    const w = rowIdx - 2;
    const isCenter = t === 12;

    const startYOffset = isOddCol
      ? -(n - o + (4 - rowIdx) * p + R * a + 20)
      : n + rowIdx * p + R * a + 20;

    const cellX = 0.5 * (W - r) + v * l;
    const lerpX = 0.5 * (W - fullW) + v * u;
    const lerpY = 0.5 * (H - fullH) + w * g - (isOddCol ? 0.5 * g : 0);

    const fromX = cellX - lerpX;
    const fromY = 0.5 * (H - a) + w * h - (isOddCol ? o : 0) - lerpY;

    cells.push({
      t,
      isCenter,
      startYOffset,
      lerpX,
      lerpY,
      fromX,
      fromY,
      ratio0,
      fullW,
      fullH,
      imgStartExtraScale: isCenter ? 0.36 : 0,
      imageIndex: getCellImageIndex(t),
    });
  }

  return cells;
}

function drawCoverImage(
  ctx: CanvasRenderingContext2D,
  img: HTMLImageElement,
  dx: number,
  dy: number,
  dw: number,
  dh: number,
  zoom: number
) {
  const iw = img.naturalWidth;
  const ih = img.naturalHeight;
  if (!iw || !ih) return;

  const boxAspect = dw / dh;
  const imgAspect = iw / ih;
  let sw = iw;
  let sh = ih;

  if (imgAspect > boxAspect) {
    sw = ih * boxAspect;
  } else {
    sh = iw / boxAspect;
  }

  sw /= zoom;
  sh /= zoom;
  const sx = (iw - sw) * 0.5;
  const sy = (ih - sh) * 0.5;

  ctx.drawImage(img, sx, sy, sw, sh, dx, dy, dw, dh);
}

interface IntroGateProps {
  onEnterComplete: () => void;
}

type IntroPhase = 'loading' | 'animating' | 'ready' | 'exiting';

export const IntroGate: React.FC<IntroGateProps> = ({ onEnterComplete }) => {
  const completedRef = useRef(false);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const loadedImagesRef = useRef<HTMLImageElement[]>([]);

  const [viewport, setViewport] = useState(() => ({
    w: typeof window !== 'undefined' ? window.innerWidth : 1440,
    h: typeof window !== 'undefined' ? window.innerHeight : 900,
  }));

  const [loadPct, setLoadPct] = useState(0);
  const [phase, setPhase] = useState<IntroPhase>(() => {
    if (
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    ) {
      return 'ready';
    }
    return 'loading';
  });

  useEffect(() => {
    const onResize = () => {
      setViewport({ w: window.innerWidth, h: window.innerHeight });
    };
    window.addEventListener('resize', onResize, { passive: true });
    return () => window.removeEventListener('resize', onResize);
  }, []);

  const phaseRef = useRef(phase);
  phaseRef.current = phase;

  // Phase 1: Decode all 9 WebP assets once on mount into memory before starting canvas animation
  useEffect(() => {
    if (phaseRef.current !== 'loading') {
      // Reduced motion starts directly at 'ready'; still populate image refs cleanly
      loadedImagesRef.current = ALL_INTRO_IMAGES.map((src) => {
        const img = new Image();
        img.src = src;
        return img;
      });
      return;
    }

    let cancelled = false;
    const imgs: HTMLImageElement[] = [];
    let loadedCount = 0;
    const total = ALL_INTRO_IMAGES.length;
    const startTime = performance.now();

    const finishLoading = () => {
      if (cancelled) return;
      setLoadPct(100);
      window.setTimeout(() => {
        if (!cancelled && phaseRef.current === 'loading') {
          setPhase('animating');
        }
      }, 120);
    };

    const promises = ALL_INTRO_IMAGES.map(
      (src, idx) =>
        new Promise<void>((resolve) => {
          const img = new Image();
          img.decoding = 'async';
          imgs[idx] = img;
          const done = () => {
            loadedCount += 1;
            if (!cancelled) {
              setLoadPct((prev) =>
                Math.max(prev, Math.round((loadedCount / total) * 100))
              );
            }
            resolve();
          };
          img.onload = () => {
            if (typeof img.decode === 'function') {
              img.decode().catch(() => {}).finally(done);
            } else {
              done();
            }
          };
          img.onerror = done;
          img.src = src;
          if (img.complete && img.naturalWidth > 0) done();
        })
    );

    loadedImagesRef.current = imgs;

    const minDisplayTimer = new Promise<void>((resolve) =>
      window.setTimeout(resolve, 320)
    );
    const maxWaitTimer = new Promise<void>((resolve) =>
      window.setTimeout(resolve, 2000)
    );

    const pctInterval = window.setInterval(() => {
      const elapsed = performance.now() - startTime;
      const synthetic = Math.min(96, Math.round((elapsed / 300) * 100));
      setLoadPct((prev) => Math.max(prev, synthetic));
    }, 30);

    Promise.race([Promise.all([...promises, minDisplayTimer]), maxWaitTimer]).then(() => {
      window.clearInterval(pctInterval);
      finishLoading();
    });

    return () => {
      cancelled = true;
      window.clearInterval(pctInterval);
    };
  }, []);

  // Phase 2: Buttery 60/120fps Canvas 2D waterfall + center zoom onto Ripley-Elisabeth
  useEffect(() => {
    if (phase !== 'animating') return;

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d', { alpha: false });
    if (!ctx) return;

    const W = viewport.w;
    const H = viewport.h;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(W * dpr);
    canvas.height = Math.round(H * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';

    const layout = computePreloaderLayout(W, H);
    const imgs = loadedImagesRef.current;
    let elapsedMs = 0;
    let lastNow = performance.now();
    let rafId = 0;

    const renderFrame = (t: number) => {
      ctx.fillStyle = '#0b0b0b';
      ctx.fillRect(0, 0, W, H);

      const e = easeInColumns(iLerp(0, 0.65, t));
      const i = easeZoomCenter(iLerp(0.38, 1, t));

      for (let idx = 0; idx < layout.length; idx++) {
        const cell = layout[idx];
        if (!cell) continue;
        const x = cell.lerpX + lerp(cell.fromX, 0, i);
        const y = cell.lerpY + lerp(cell.fromY, 0, i) + lerp(cell.startYOffset, 0, e);
        const scale = lerp(cell.ratio0, 1, i);
        const w = cell.fullW * scale;
        const h = cell.fullH * scale;

        if (x > W + 4 || x + w < -4 || y > H + 4 || y + h < -4 || w <= 0 || h <= 0) {
          continue;
        }

        const img = imgs[cell.imageIndex];
        if (!img || !img.complete || img.naturalWidth === 0) {
          ctx.fillStyle = '#151811';
          ctx.fillRect(x, y, w, h);
          continue;
        }

        const innerZoom =
          cell.imgStartExtraScale > 0
            ? 1 + lerp(cell.imgStartExtraScale, 0, i)
            : 1;

        drawCoverImage(ctx, img, x, y, w, h, innerZoom);

        // Whisper-quiet source credit (unsplash / pexels) on surrounding gallery tiles only (not on entry image)
        const creditFade = 1 - iLerp(0.08, 0.38, i);
        if (!cell.isCenter && creditFade > 0.02 && w >= 120 && h >= 80) {
          const credit = ALL_INTRO_CREDITS[cell.imageIndex];
          if (credit) {
            ctx.save();
            ctx.globalAlpha = 0.35 * creditFade;
            ctx.font = '400 8px "IBM Plex Mono", ui-monospace, monospace';
            ctx.textAlign = 'right';
            ctx.textBaseline = 'bottom';
            ctx.fillStyle = '#faf3ec';
            ctx.fillText(credit, x + w - 7, y + h - 6);
            ctx.restore();
          }
        }
      }
    };

    renderFrame(0);

    const tick = (now: number) => {
      // Clamp frame delta so slow initial frames never skip the glide
      const dt = Math.min(32, Math.max(0, now - lastNow));
      lastNow = now;
      elapsedMs += dt;

      const t = clamp01(elapsedMs / ANIM_DURATION_MS);
      renderFrame(t);

      if (t < 1) {
        rafId = window.requestAnimationFrame(tick);
      } else {
        setPhase('ready');
      }
    };

    rafId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(rafId);
  }, [phase, viewport.h, viewport.w]);

  const enterApp = useCallback(() => {
    if (phase === 'ready') {
      setPhase('exiting');
    } else if (phase === 'animating') {
      setPhase('ready');
    }
  }, [phase]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        enterApp();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [enterApp]);

  const showSettledBg = phase === 'ready' || phase === 'exiting';
  const showTypography = phase === 'ready';

  return (
    <motion.div
      role="dialog"
      aria-label="Entrada anysip"
      initial={{ opacity: 1 }}
      exit={{ opacity: 0, transition: { duration: 0.55, ease: EASE_OUT_EXPO } }}
      className="fixed inset-0 z-50 overflow-hidden bg-[#0b0b0b] text-[#faf3ec] select-none"
    >
      {/* Pre-mounted fullscreen Ripley-Elisabeth backdrop kept opaque behind canvas for zero-flash handoff */}
      <motion.div
        aria-hidden="true"
        initial={false}
        animate={{
          scale: phase === 'exiting' ? 1.07 : 1,
        }}
        transition={{ duration: 0.95, ease: EASE_OUT_EXPO }}
        className="pointer-events-none fixed inset-0 z-10 overflow-hidden will-change-transform"
      >
        <img
          src={RIPLEY_ENTRY_SRC}
          alt="Tabuleiro com bebida vermelha de frutos silvestres, matcha gelado e copos de água"
          draggable={false}
          decoding="sync"
          className="w-full h-full object-cover object-center"
        />
        <motion.div
          initial={false}
          animate={{ opacity: showSettledBg ? 1 : 0 }}
          transition={{ duration: 0.9, ease: EASE_OUT_EXPO }}
          className="absolute inset-0 bg-gradient-to-b from-black/55 via-black/35 to-black/75"
        />
      </motion.div>

      {/* High-FPS Canvas 2D waterfall + center zoom onto Ripley-Elisabeth */}
      {phase !== 'ready' && phase !== 'exiting' && (
        <canvas
          ref={canvasRef}
          aria-hidden="true"
          className="pointer-events-none fixed inset-0 z-20 w-full h-full block"
        />
      )}

      {/* Initial percentage counter matching herasymenkox.com */}
      <AnimatePresence>
        {(phase === 'loading' || phase === 'animating') && (
          <motion.div
            initial={{ opacity: 1, filter: 'blur(0px)' }}
            animate={{
              opacity: phase === 'loading' ? 1 : 0,
              filter: phase === 'loading' ? 'blur(0px)' : 'blur(8px)',
              y: phase === 'loading' ? 0 : -8,
            }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.55, ease: EASE_OUT_EXPO }}
            className="pointer-events-none fixed inset-0 z-30 flex items-center justify-center"
          >
            <span className="font-mono text-[13px] md:text-[14px] font-medium tracking-[0.06em] text-[#acc653] tabular-nums">
              {loadPct}%
            </span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Fixed fullscreen entry UI with smooth blur-in / blur-out typography reveal */}
      {showSettledBg && (
        <div className="fixed inset-0 z-30 flex flex-col justify-between p-6 md:p-12">
          {/* Top mono bar — same color & typography as 01 · Entrada */}
          <motion.div
            initial={{ opacity: 0, filter: 'blur(10px)', y: -6 }}
            animate={
              showTypography
                ? { opacity: 1, filter: 'blur(0px)', y: 0 }
                : { opacity: 0, filter: 'blur(10px)', y: -6 }
            }
            transition={{ duration: 0.85, delay: showTypography ? 0.06 : 0, ease: EASE_OUT_EXPO }}
            className="relative z-30 flex items-center justify-between gap-4 font-mono text-[11px] uppercase tracking-[0.08em] text-lime/90"
          >
            <span>Smoothies · Matcha · Cafés · Cocktails</span>
            <span className="hidden sm:inline tabular-nums shrink-0">01 · Entrada</span>
          </motion.div>

          {/* Center identity, smaller subtitle, and Entrar CTA */}
          <div className="relative z-30 my-auto max-w-[780px] mx-auto w-full flex flex-col items-center text-center px-2">
            <motion.div
              initial={{ opacity: 0, filter: 'blur(14px)', scale: 0.96 }}
              animate={
                showTypography
                  ? { opacity: 1, filter: 'blur(0px)', scale: 1 }
                  : { opacity: 0, filter: 'blur(12px)', scale: 0.98 }
              }
              transition={{ duration: 0.9, delay: showTypography ? 0.1 : 0, ease: EASE_OUT_EXPO }}
              className="mb-5 md:mb-7"
            >
              <AnysipLogo size="xl" variant="canvas" />
            </motion.div>

            <motion.h1
              initial={{ opacity: 0, filter: 'blur(16px)', y: 12 }}
              animate={
                showTypography
                  ? { opacity: 1, filter: 'blur(0px)', y: 0 }
                  : { opacity: 0, filter: 'blur(12px)', y: -8 }
              }
              transition={{ duration: 0.95, delay: showTypography ? 0.18 : 0, ease: EASE_OUT_EXPO }}
              className="font-display text-[clamp(2.1rem,5.4vw,4.4rem)] font-bold leading-[0.95] tracking-[-0.035em] text-canvas headline-balance"
            >
              Cada gole nasce{' '}
              <em className="font-serif italic font-medium text-[1.12em] tracking-[-0.015em] text-blush">
                do que já tens
              </em>{' '}
              em casa.
            </motion.h1>

            <motion.p
              initial={{ opacity: 0, filter: 'blur(12px)', y: 10 }}
              animate={
                showTypography
                  ? { opacity: 1, filter: 'blur(0px)', y: 0 }
                  : { opacity: 0, filter: 'blur(10px)', y: -6 }
              }
              transition={{ duration: 0.9, delay: showTypography ? 0.26 : 0, ease: EASE_OUT_EXPO }}
              className="mt-3.5 md:mt-4 text-[12px] md:text-[13px] text-canvas/75 max-w-[38ch] leading-relaxed"
            >
              Escolhe ingredientes reais da tua cozinha e descobre receitas imediatas em ml e g.
            </motion.p>

            <motion.div
              initial={{ opacity: 0, filter: 'blur(10px)', y: 10 }}
              animate={
                showTypography
                  ? { opacity: 1, filter: 'blur(0px)', y: 0 }
                  : { opacity: 0, filter: 'blur(10px)', y: -6 }
              }
              transition={{ duration: 0.85, delay: showTypography ? 0.34 : 0, ease: EASE_OUT_EXPO }}
              className="mt-8 md:mt-9"
            >
              <motion.button
                type="button"
                onClick={enterApp}
                whileHover={{ scale: 1.04 }}
                whileTap={{ scale: 0.96 }}
                className="group min-h-[52px] px-8 md:px-10 rounded-full bg-lime text-olive text-[15px] md:text-[16px] font-semibold inline-flex items-center gap-3.5 cursor-pointer transition-colors duration-200 hover:bg-blush shadow-[0_18px_45px_rgba(0,0,0,0.45)]"
              >
                <span>Entrar no anysip</span>
                <span className="w-8 h-8 rounded-full bg-olive text-canvas flex items-center justify-center transition-transform duration-200 group-hover:translate-x-1">
                  <ArrowRight className="w-4 h-4" strokeWidth={2.2} />
                </span>
              </motion.button>
            </motion.div>
          </div>

          {/* Bottom mono bar */}
          <motion.div
            initial={{ opacity: 0, filter: 'blur(10px)', y: 6 }}
            animate={
              showTypography
                ? { opacity: 1, filter: 'blur(0px)', y: 0 }
                : { opacity: 0, filter: 'blur(10px)', y: 6 }
            }
            transition={{ duration: 0.85, delay: showTypography ? 0.38 : 0, ease: EASE_OUT_EXPO }}
            className="relative z-30 flex items-center justify-center font-mono text-[11px] uppercase tracking-[0.08em] text-lime/90"
          >
            <span>Toca em entrar ou prime Enter</span>
          </motion.div>
        </div>
      )}

      {/* Smooth olive veil dissolve after clicking Entrar */}
      <AnimatePresence>
        {phase === 'exiting' && (
          <motion.div
            aria-hidden="true"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.48, delay: 0.12, ease: EASE_OUT_EXPO }}
            onAnimationComplete={() => {
              if (!completedRef.current) {
                completedRef.current = true;
                onEnterComplete();
              }
            }}
            className="fixed inset-0 z-[60] bg-[#0b0b0b] flex items-center justify-center pointer-events-none"
          >
            <motion.div
              initial={{ opacity: 0, filter: 'blur(10px)', scale: 0.96 }}
              animate={{ opacity: 1, filter: 'blur(0px)', scale: 1 }}
              transition={{ duration: 0.38, delay: 0.2, ease: EASE_OUT_EXPO }}
            >
              <AnysipLogo size="lg" variant="canvas" />
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
};
