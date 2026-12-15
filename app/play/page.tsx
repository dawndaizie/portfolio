'use client'

import React, { useState, useRef, useEffect, useCallback } from 'react';
import Image from 'next/image';

type PlayPiece = {
  id: string;
  name: string;
  image: string;
  descriptor: string;
  initialX: number;
  initialY: number;
  width: number;
  aspectRatio: string;
  rotation: number;
};

const works: PlayPiece[] = [
  {
    id: 'inyourthoughts',
    name: 'inyourthoughts',
    image: '/playSection/inyourthoughts.jpg',
    descriptor: '18 x 24, acrylic, painting for exhibit',
    initialX: 0,
    initialY: 20,
    width: 250,
    aspectRatio: 'aspect-[4/3]',
    rotation: -4,
  },
  {
    id: 'meow',
    name: 'meow',
    image: '/playSection/meow.jpg',
    descriptor: '12 x 12, acrylic, commissioned painting',
    initialX: 30,
    initialY: 20,
    width: 250,
    aspectRatio: 'aspect-[1/1]',
    rotation: 3,
  },
  {
    id: 'scary tree',
    name: 'scary tree',
    image: '/playSection/scaryTree.png',
    descriptor: 'procreate illustration for halloween',
    initialX: 60,
    initialY: 20,
    width: 250,
    aspectRatio: 'aspect-[5/7]',
    rotation: -2,
  },
  {
    id: 'meiji jingu',
    name: 'entrance to meiji jingu',
    image: '/playSection/meijijingu.jpg',
    descriptor: '12 x 24, acrylic, based on trip to japan',
    initialX: 95,
    initialY: 20,
    width: 350,
    aspectRatio: 'aspect-[2/1]',
    rotation: -2,
  },
  {
    id: 'cloth',
    name: 'cloth',
    image: '/playSection/cloth.jpg',
    descriptor: 'charcoal drawing of cloth',
    initialX: -5,
    initialY: 400,
    width: 350,
    aspectRatio: 'aspect-[4/3]',
    rotation: 2,
  },
  {
    id: 'lady',
    name: 'lady',
    image: '/playSection/lady.jpg',
    descriptor: 'graphite drawing of bust still-life',
    initialX: 30,
    initialY: 400,
    width: 250,
    aspectRatio: 'aspect-[3/4]',
    rotation: -2,
  },
  {
    id: 'natural texture',
    name: 'natural textures',
    image: '/playSection/Steele Natural Texture.jpg',
    descriptor: 'charcoal drawing of nature still life',
    initialX: 65,
    initialY: 500,
    width: 350,
    aspectRatio: 'aspect-[4/3]',
    rotation: 2,
  },
  {
    id: 'still life',
    name: 'bottle still life',
    image: '/playSection/still life.jpg',
    descriptor: 'graphite drawing, still life',
    initialX: 95,
    initialY: 400,
    width: 250,
    aspectRatio: 'aspect-[3/4]',
    rotation: -2,
  },
  {
    id: 'b master layout',
    name: 'Layout Design',
    image: '/playSection/B Master Layout.png',
    descriptor: 'Layout Design for cafe-themed presentation',
    initialX: 0,
    initialY: 800,
    width: 350,
    aspectRatio: 'aspect-[4/3]',
    rotation: -2,
  },
];

type ItemPos = {
  x: number;
  y: number;
  rotation: number;
};

type DragSession = {
  id: string;
  pointerId: number;
  startPointerX: number;
  startPointerY: number;
  startX: number;
  startY: number;
};

const BOARD_PADDING = 24;
const BOTTOM_SPACE = 120;

const MAX_DEPTH = 3;

type Sending = {
  id: string;
  x: number;
  y: number;
  phase: 'out' | 'back';
};

type PointerTrack = {
  pointerId: number;
  startX: number;
  startY: number;
  lastX: number;
  lastY: number;
  lastT: number;
  vx: number;
  vy: number;
};

const getRatio = (piece: PlayPiece) => {
  const match = piece.aspectRatio.match(/\[(\d+)\/(\d+)\]/);
  return match ? Number(match[1]) / Number(match[2]) : 1;
};

function PlayStack({ pieces }: { pieces: PlayPiece[] }) {
  const count = pieces.length;
  const [index, setIndex] = useState(0);
  const [drag, setDrag] = useState({ x: 0, y: 0 });
  const [isDragging, setIsDragging] = useState(false);
  const [sending, setSending] = useState<Sending | null>(null);

  const pointerRef = useRef<PointerTrack | null>(null);
  const timersRef = useRef<number[]>([]);

  const clearTimers = useCallback(() => {
    timersRef.current.forEach((timer) => window.clearTimeout(timer));
    timersRef.current = [];
  }, []);

  useEffect(() => clearTimers, [clearTimers]);

  const sendToBack = useCallback(
    (dx: number, dy: number) => {
      if (count < 2) return;

      let length = Math.hypot(dx, dy);
      if (length < 1) {
        dx = -1;
        dy = 0;
        length = 1;
      }

      const distance = Math.max(length * 1.2, 150);
      const x = (dx / length) * distance;
      const y = (dy / length) * distance;

      clearTimers();

      setSending({ id: pieces[index].id, x, y, phase: 'out' });
      setIndex((current) => (current + 1) % count);

      timersRef.current.push(
        window.setTimeout(() => {
          setSending((current) =>
            current ? { ...current, phase: 'back' } : current
          );
        }, 200),
        window.setTimeout(() => setSending(null), 700)
      );
    },
    [count, index, pieces, clearTimers]
  );

  const bringBack = useCallback(() => {
    if (count < 2) return;

    clearTimers();
    setSending(null);
    setIndex((current) => (current - 1 + count) % count);
  }, [count, clearTimers]);

  const handlePointerDown = (event: React.PointerEvent<HTMLDivElement>) => {
    if (!event.isPrimary || pointerRef.current || count < 2) return;

    pointerRef.current = {
      pointerId: event.pointerId,
      startX: event.clientX,
      startY: event.clientY,
      lastX: event.clientX,
      lastY: event.clientY,
      lastT: performance.now(),
      vx: 0,
      vy: 0,
    };

    event.currentTarget.setPointerCapture(event.pointerId);
    setIsDragging(true);
  };

  const handlePointerMove = (event: React.PointerEvent<HTMLDivElement>) => {
    const track = pointerRef.current;
    if (!track || event.pointerId !== track.pointerId) return;

    const now = performance.now();
    const dt = Math.max(1, now - track.lastT);

    track.vx = (event.clientX - track.lastX) / dt;
    track.vy = (event.clientY - track.lastY) / dt;
    track.lastX = event.clientX;
    track.lastY = event.clientY;
    track.lastT = now;

    setDrag({
      x: event.clientX - track.startX,
      y: event.clientY - track.startY,
    });
  };

  const endDrag = (event: React.PointerEvent<HTMLDivElement>) => {
    const track = pointerRef.current;
    if (!track || event.pointerId !== track.pointerId) return;

    const dx = event.clientX - track.startX;
    const dy = event.clientY - track.startY;
    const length = Math.hypot(dx, dy);
    const speed = Math.hypot(track.vx, track.vy);

    pointerRef.current = null;
    setIsDragging(false);
    setDrag({ x: 0, y: 0 });

    if (event.type === 'pointercancel') return;

    if (length > 80 || (speed > 0.6 && length > 25)) {
      sendToBack(dx, dy);
    }
  };

  const handleKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
    if (event.key === 'ArrowRight') sendToBack(-1, 0);
    if (event.key === 'ArrowLeft') bringBack();
  };

  const slotTransform = (piece: PlayPiece, depth: number) => {
    const d = Math.min(depth, MAX_DEPTH);
    const side = d % 2 === 1 ? 1 : -1;
    const rotation = piece.rotation + (d ? side * d * 2 : 0);

    return `translate(${side * d * 16}px, ${d * 14}px) scale(${1 - d * 0.04
      }) rotate(${rotation}deg)`;
  };

  const getCardStyle = (piece: PlayPiece, i: number): React.CSSProperties => {
    const depth = (i - index + count) % count;
    const isSending = sending?.id === piece.id;

    if (isSending && sending.phase === 'out') {
      return {
        transform: `translate(${sending.x}px, ${sending.y}px) rotate(${piece.rotation + sending.x / 12
          }deg)`,
        zIndex: count + 2,
        ['--dur' as string]: '200ms',
      };
    }

    if (isSending && sending.phase === 'back') {
      return {
        transform: slotTransform(piece, depth),
        zIndex: count - depth,
        ['--dur' as string]: '450ms',
      };
    }

    if (depth === 0) {
      return isDragging
        ? {
          transform: `translate(${drag.x}px, ${drag.y}px) rotate(${piece.rotation + drag.x / 20
            }deg)`,
          zIndex: count + 1,
          ['--dur' as string]: '0ms',
        }
        : {
          transform: slotTransform(piece, 0),
          zIndex: count + 1,
          ['--dur' as string]: '300ms',
        };
    }

    return {
      transform: slotTransform(piece, depth),
      zIndex: count - depth,
      ['--dur' as string]: '300ms',
    };
  };

  const current = pieces[index];

  return (
    <section
      aria-roledescription="carousel"
      aria-label="Play gallery"
      className="mt-8 flex w-full flex-col items-center"
    >
      <div
        tabIndex={0}
        onKeyDown={handleKeyDown}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={endDrag}
        onPointerCancel={endDrag}
        style={{
          touchAction: 'none',
          ['--stage-w' as string]: 'min(72vw, 20rem)',
          width: 'var(--stage-w)',
          height: 'calc(var(--stage-w) * 1.25)',
        }}
        className="relative cursor-grab select-none focus-visible:outline-2 focus-visible:outline-offset-8 focus-visible:outline-(--wisteria) active:cursor-grabbing"
      >
        {pieces.map((piece, i) => {
          const ratio = getRatio(piece);

          return (
            <div
              key={piece.id}
              aria-hidden={i !== index}
              style={getCardStyle(piece, i)}
              className="absolute inset-0 flex items-center justify-center transition-transform duration-(--dur) ease-out motion-reduce:duration-0"
            >
              <div
                className="relative shadow-[0_4px_12px_rgba(53,23,16,0.22)]"
                style={{
                  aspectRatio: ratio,
                  width: `min(100%, calc(var(--stage-w) * 1.25 * ${ratio}))`,
                }}
              >
                <Image
                  src={piece.image}
                  alt={piece.name}
                  fill
                  draggable={false}
                  priority={i === 0}
                  sizes="(max-width: 639px) 72vw, 320px"
                  className="object-contain"
                />
              </div>
            </div>
          );
        })}
      </div>

      <div className="mx-auto mt-16 w-full max-w-sm text-center" aria-live="polite">
        <p className="font-dot text-[10px] uppercase tracking-[0.15em] text-(--wisteria)">
          {String(index + 1).padStart(2, '0')} / {String(count).padStart(2, '0')}
        </p>

        <h2 className="mt-2 font-dot text-lg">{current.name}</h2>

        <p className="mx-auto mt-1 max-w-xs text-xs leading-6">
          {current.descriptor}
        </p>
      </div>

      <div className="mt-6 flex items-center gap-6">
        <button
          type="button"
          onClick={bringBack}
          aria-label="Previous piece"
          className="flex h-11 w-11 items-center justify-center rounded-full border border-(--blackbean)/40 bg-(--ivory) text-xl shadow-[0_2px_0_rgba(53,23,16,0.2)] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-(--wisteria) active:bg-(--tea)"
        >
          <span aria-hidden="true">‹</span>
        </button>

        <button
          type="button"
          onClick={() => sendToBack(-1, 0)}
          aria-label="Next piece"
          className="flex h-11 w-11 items-center justify-center rounded-full border border-(--blackbean)/40 bg-(--ivory) text-xl shadow-[0_2px_0_rgba(53,23,16,0.2)] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-(--wisteria) active:bg-(--tea)"
        >
          <span aria-hidden="true">›</span>
        </button>
      </div>
    </section>
  );
}

export default function PlayPage() {
  const containerRef = useRef<HTMLDivElement>(null);
  const itemRefs = useRef<Map<string, HTMLDivElement>>(new Map());
  const positionsRef = useRef<Map<string, ItemPos>>(new Map());

  const dragRef = useRef<DragSession | null>(null);
  const highestZRef = useRef(20);

  const [desktopMode, setDesktopMode] = useState(false);
  const [isReady, setIsReady] = useState(false);
  const [activeTooltip, setActiveTooltip] = useState<string | null>(null);

  useEffect(() => {
    const query = window.matchMedia(
      '(min-width: 900px) and (hover: hover) and (pointer: fine)'
    );

    const updateMode = () => {
      setDesktopMode(query.matches);
    };

    updateMode();
    query.addEventListener('change', updateMode);

    return () => {
      query.removeEventListener('change', updateMode);
    };
  }, []);

  const applyPosition = useCallback((id: string, position: ItemPos) => {
    const element = itemRefs.current.get(id);
    if (!element) return;

    element.style.transform = `
        translate3d(${position.x}px, ${position.y}px, 0)
        rotate(${position.rotation}deg)
      `;
  }, []);

  const bringToFront = useCallback((id: string) => {
    const element = itemRefs.current.get(id);
    if (!element) return;

    highestZRef.current += 1;
    element.style.zIndex = `${highestZRef.current}`;
  }, []);

  const finishDrag = useCallback(() => {
    const drag = dragRef.current;
    if (!drag) return;

    dragRef.current = null;

    const element = itemRefs.current.get(drag.id);

    if (element) {
      element.classList.remove('is-dragging');

      if (element.hasPointerCapture(drag.pointerId)) {
        element.releasePointerCapture(drag.pointerId);
      }
    }
  }, []);

  const initializePositions = useCallback(() => {
    const container = containerRef.current;
    if (!container) return;

    finishDrag();
    setActiveTooltip(null);

    positionsRef.current.clear();
    highestZRef.current = works.length + 20;

    if (!desktopMode) {
      container.style.removeProperty('height');

      itemRefs.current.forEach((element) => {
        element.style.removeProperty('transform');
        element.style.removeProperty('z-index');
      });

      setIsReady(true);
      return;
    }

    const boardWidth = container.clientWidth;
    let bottomEdge = 0;

    works.forEach((piece, index) => {
      const element = itemRefs.current.get(piece.id);
      if (!element) return;

      const availableWidth = Math.max(
        0,
        boardWidth - element.offsetWidth - BOARD_PADDING * 2
      );

      const position: ItemPos = {
        x: BOARD_PADDING + (piece.initialX / 100) * availableWidth,
        y: BOARD_PADDING + piece.initialY,
        rotation: piece.rotation,
      };

      positionsRef.current.set(piece.id, position);

      element.style.zIndex = `${index + 10}`;

      applyPosition(piece.id, position);
      bottomEdge = Math.max(
        bottomEdge,
        position.y + element.offsetHeight + BOTTOM_SPACE
      );
    });

    container.style.height = `${Math.ceil(bottomEdge)}px`;

    setIsReady(true);
  }, [desktopMode, applyPosition, finishDrag]);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    initializePositions();

    let previousWidth = container.clientWidth;
    let frame: number | null = null;

    const observer = new ResizeObserver(() => {
      const nextWidth = container.clientWidth;

      if (Math.abs(nextWidth - previousWidth) < 1) return;

      previousWidth = nextWidth;

      if (frame !== null) cancelAnimationFrame(frame);

      frame = requestAnimationFrame(initializePositions);
    });

    observer.observe(container);

    return () => {
      observer.disconnect();

      if (frame !== null) cancelAnimationFrame(frame);

      finishDrag();
    };
  }, [initializePositions, finishDrag]);

  useEffect(() => {
    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setActiveTooltip(null);
        finishDrag();
      }
    };

    window.addEventListener('keydown', handleEscape);
    window.addEventListener('blur', finishDrag);

    return () => {
      window.removeEventListener('keydown', handleEscape);
      window.removeEventListener('blur', finishDrag);
    };
  }, [finishDrag]);

  const showTooltip = (id: string) => {
    if (!desktopMode) return;

    setActiveTooltip(id);
    bringToFront(id);
  };

  const clampPosition = (element: HTMLDivElement, x: number, y: number) => {
    const container = containerRef.current;

    if (!container) return { x, y };

    const containerRect = container.getBoundingClientRect();
    const minX = -containerRect.left + BOARD_PADDING;

    const maxX = Math.max(
      minX,
      document.documentElement.clientWidth -
      containerRect.left -
      element.offsetWidth -
      BOARD_PADDING
    );

    return {
      x: Math.max(minX, Math.min(x, maxX)),
      y,
    };
  };

  const handlePointerDown = (
    event: React.PointerEvent<HTMLDivElement>,
    id: string
  ) => {
    if (
      !desktopMode ||
      event.pointerType === 'touch' ||
      event.button !== 0 ||
      !event.isPrimary ||
      dragRef.current
    ) {
      return;
    }

    const position = positionsRef.current.get(id);
    if (!position) return;

    event.preventDefault();

    bringToFront(id);
    setActiveTooltip(null);

    dragRef.current = {
      id,
      pointerId: event.pointerId,
      startPointerX: event.clientX,
      startPointerY: event.clientY,
      startX: position.x,
      startY: position.y,
    };

    event.currentTarget.classList.add('is-dragging');
    event.currentTarget.setPointerCapture(event.pointerId);
  };

  const handlePointerMove = (event: React.PointerEvent<HTMLDivElement>) => {
    const drag = dragRef.current;

    if (!drag || event.pointerId !== drag.pointerId) return;

    const position = positionsRef.current.get(drag.id);
    if (!position) return;

    const next = clampPosition(
      event.currentTarget,
      drag.startX + event.clientX - drag.startPointerX,
      drag.startY + event.clientY - drag.startPointerY
    );

    position.x = next.x;
    position.y = next.y;

    applyPosition(drag.id, position);
  };

  return (
    <main className="playPage artPage font-space py-40 ">
      <div className="artPage__container">
        <header className="artPage__header playPage__header">
          <div>
            <h1 className="artPage__title font-redact text-6xl sm:text-6xl md:text-7xl ">
              playground
            </h1>

            <p className="playPage__instructions font-dot text-xs tracking-[0.15em] uppercase text-(--wisteria) mb-2 mt-7">
              {desktopMode
                ? 'Click and drag to rearrange!'
                : 'Swipe through the stack!'}
            </p>
          </div>

          {desktopMode && (
            <button
              type="button"
              onClick={initializePositions}
              className="mt-5 rounded-lg px-10 py-1.5 font-dot tracking-[0.15em]  transition font-dot bg-(--ivory) ring-1 ring-(--wisteria) hover:bg-(--wisteria) hover:text-(--ivory) text-(--blackbean) hover:scale-105"
            >
              <span aria-hidden="true">↺ </span>
              Reset arrangement
            </button>
          )}
        </header>

        {desktopMode ? (
          <div
            ref={containerRef}
            className={`playBoard is-desktop ${isReady ? 'is-ready' : ''}`}
          >
            {works.map((piece, index) => {
              const tooltipId = `play-description-${index}`;
              const isTooltipOpen = activeTooltip === piece.id;

              return (
                <div
                  key={piece.id}
                  ref={(node) => {
                    if (node) {
                      itemRefs.current.set(piece.id, node);
                    } else {
                      itemRefs.current.delete(piece.id);
                    }
                  }}
                  aria-label={piece.name}
                  aria-describedby={tooltipId}
                  onPointerEnter={(event) => {
                    if (event.pointerType !== 'touch') {
                      showTooltip(piece.id);
                    }
                  }}
                  onPointerLeave={(event) => {
                    if (
                      !event.currentTarget.contains(document.activeElement)
                    ) {
                      setActiveTooltip((current) =>
                        current === piece.id ? null : current
                      );
                    }
                  }}
                  onPointerDown={(event) =>
                    handlePointerDown(event, piece.id)
                  }
                  onPointerMove={handlePointerMove}
                  onPointerUp={finishDrag}
                  onPointerCancel={finishDrag}
                  onLostPointerCapture={finishDrag}
                  style={
                    {
                      '--poster-width': `${piece.width}px`,
                    } as React.CSSProperties
                  }
                  className="playPoster"
                >
                  <div className="playPoster__art">
                    <div
                      className={`playPoster__image ${piece.aspectRatio}`}
                    >
                      <Image
                        src={piece.image}
                        alt={piece.name}
                        fill
                        draggable={false}
                        sizes="(max-width: 639px) 85vw, 350px"
                        className="object-contain"
                      />
                    </div>
                  </div>

                  <div
                    id={tooltipId}
                    role="tooltip"
                    className={`playTooltip ${isTooltipOpen ? 'is-visible' : ''
                      }`}
                  >
                    <div className="playTooltip__label">
                      <span
                        className="playTooltip__marker"
                        aria-hidden="true"
                      >
                        ⋆.𐙚 ̊
                      </span>

                      <p className="playTooltip__text font-space">
                        {piece.descriptor}
                      </p>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <PlayStack pieces={works} />
        )}
      </div>
    </main>
  );
}