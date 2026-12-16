'use client'

import { useCallback, useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import Image from 'next/image';
import MovingBG from './movingBG';

const FISH_ICON = '/fishblackbean.png';
const CHIBI_IMAGE = '/fishblackbean.png';
const TRACK_HEIGHT = 'min(42vh, 320px)';
const CAUGHT_PAUSE = 1500;
const LOST_PAUSE = 1200;

const CATCHES = [
    'a little blackbean fish',
    'a sleepy wisteria koi',
    'a tea-colored carp',
    'an ivory trout',
    'a very smug minnow',
];

type Phase = 'waiting' | 'bite' | 'reeling' | 'caught' | 'lost' | 'done';

type Result = {
    caught: boolean;
    message: string;
};

export default function Fishing({ onExit }: { onExit: () => void }) {
    const [phase, setPhase] = useState<Phase>('waiting');
    const [result, setResult] = useState<Result | null>(null);

    const phaseRef = useRef<Phase>('waiting');
    const holdRef = useRef(false);

    const dialogRef = useRef<HTMLDivElement>(null);
    const trackRef = useRef<HTMLDivElement>(null);
    const barRef = useRef<HTMLDivElement>(null);
    const fishRef = useRef<HTMLDivElement>(null);
    const fillRef = useRef<HTMLDivElement>(null);

    const changePhase = useCallback((next: Phase) => {
        phaseRef.current = next;
        setPhase(next);
    }, []);

    const press = useCallback(() => {
        if (phaseRef.current === 'bite') {
            holdRef.current = true;
            changePhase('reeling');
        } else if (phaseRef.current === 'reeling') {
            holdRef.current = true;
        }
    }, [changePhase]);

    const release = useCallback(() => {
        holdRef.current = false;
    }, []);

    useEffect(() => {
        const previous = document.body.style.overflow;
        document.body.style.overflow = 'hidden';
        dialogRef.current?.focus();

        return () => {
            document.body.style.overflow = previous;
        };
    }, []);

    useEffect(() => {
        const down = (event: KeyboardEvent) => {
            if (event.key === 'Escape') {
                onExit();
                return;
            }

            if (event.code === 'Space' || event.key === 'ArrowUp') {
                event.preventDefault();
                if (!event.repeat) press();
            }
        };

        const up = (event: KeyboardEvent) => {
            if (event.code === 'Space' || event.key === 'ArrowUp') release();
        };

        window.addEventListener('keydown', down);
        window.addEventListener('keyup', up);

        return () => {
            window.removeEventListener('keydown', down);
            window.removeEventListener('keyup', up);
        };
    }, [onExit, press, release]);

    useEffect(() => {
        if (phase !== 'waiting') return;

        const timer = window.setTimeout(
            () => changePhase('bite'),
            1500 + Math.random() * 2500
        );

        return () => window.clearTimeout(timer);
    }, [phase, changePhase]);

    useEffect(() => {
        if (phase !== 'bite') return;

        const timer = window.setTimeout(() => {
            setResult({
                caught: false,
                message: 'too slow... it swam away.',
            });
            changePhase('done');
        }, 1400);

        return () => window.clearTimeout(timer);
    }, [phase, changePhase]);

    useEffect(() => {
        if (phase !== 'caught' && phase !== 'lost') return;

        const timer = window.setTimeout(
            () => changePhase('done'),
            phase === 'caught' ? CAUGHT_PAUSE : LOST_PAUSE
        );

        return () => window.clearTimeout(timer);
    }, [phase, changePhase]);

    useEffect(() => {
        if (phase !== 'reeling') return;

        const track = trackRef.current;
        const bar = barRef.current;
        const fishEl = fishRef.current;
        const fill = fillRef.current;
        if (!track || !bar || !fishEl || !fill) return;

        const H = track.clientHeight;
        const BH = bar.offsetHeight;
        const FS = fishEl.offsetHeight;
        const s = H / 360;

        const barState = { y: H - BH, v: 0 };
        const fish = { y: H / 2, v: 0, target: H / 2, timer: 0.6 };
        let progress = 0.3;
        let last = performance.now();
        let frame = 0;
        let finished = false;

        const finish = (caught: boolean) => {
            finished = true;
            holdRef.current = false;

            if (caught) {
                fill.style.height = '100%';

                setResult({
                    caught: true,
                    message: `you caught ${CATCHES[Math.floor(Math.random() * CATCHES.length)]
                        }!`,
                });

                changePhase('caught');
                return;
            }

            fill.style.height = '0%';

            setResult({
                caught: false,
                message: 'it got away... next time!',
            });

            changePhase('lost');
        };

        const tick = (now: number) => {
            if (finished) return;

            const dt = Math.min(0.033, (now - last) / 1000);
            last = now;

            barState.v += (holdRef.current ? -1000 : 900) * s * dt;
            barState.v = Math.max(-450 * s, Math.min(450 * s, barState.v));
            barState.y += barState.v * dt;

            if (barState.y < 0) {
                barState.y = 0;
                barState.v = 0;
            }

            if (barState.y > H - BH) {
                barState.y = H - BH;
                barState.v = Math.abs(barState.v) > 60 * s ? -barState.v * 0.5 : 0;
            }

            fish.timer -= dt;

            if (fish.timer <= 0) {
                fish.timer = 0.5 + Math.random() * 0.9;

                fish.target =
                    Math.random() < 0.35
                        ? FS + Math.random() * (H - FS * 2)
                        : Math.max(
                            FS,
                            Math.min(H - FS, fish.y + (Math.random() - 0.5) * H * 0.5)
                        );
            }

            fish.v += ((fish.target - fish.y) * 45 - fish.v * 9) * dt;
            fish.y += fish.v * dt;
            fish.y = Math.max(FS / 2, Math.min(H - FS / 2, fish.y));

            const inBar = fish.y >= barState.y && fish.y <= barState.y + BH;

            progress += (inBar ? 0.18 : -0.14) * dt;
            progress = Math.min(1, progress);

            bar.style.transform = `translateY(${barState.y}px)`;
            bar.style.backgroundColor = inBar
                ? 'rgba(110, 190, 110, 0.85)'
                : 'rgba(110, 190, 110, 0.45)';
            fishEl.style.transform = `translateY(${fish.y - FS / 2}px)`;
            fill.style.height = `${Math.max(0, progress) * 100}%`;

            if (progress >= 1) return finish(true);
            if (progress <= 0) return finish(false);

            frame = requestAnimationFrame(tick);
        };

        bar.style.transform = `translateY(${barState.y}px)`;
        frame = requestAnimationFrame(tick);

        return () => {
            finished = true;
            cancelAnimationFrame(frame);
        };
    }, [phase, changePhase]);

    const hint =
        phase === 'waiting'
            ? 'waiting for a bite...'
            : phase === 'bite'
                ? 'click / tap / space!'
                : phase === 'reeling'
                    ? 'hold to rise, release to fall'
                    : phase === 'caught'
                        ? 'nice!!'
                        : phase === 'lost'
                            ? 'oh no...'
                            : '';

    const showReel =
        phase === 'reeling' || phase === 'caught' || phase === 'lost';

    return createPortal(
        <div
            ref={dialogRef}
            role="dialog"
            aria-modal="true"
            aria-label="Fishing game"
            tabIndex={-1}
            onPointerDown={press}
            onPointerUp={release}
            onPointerCancel={release}
            onContextMenu={(event) => event.preventDefault()}
            style={{ touchAction: 'none' }}
            className="fishing-overlay-in fixed inset-0 z-[200] flex select-none items-center justify-center bg-(--ivory) p-4 font-dot text-(--blackbean) outline-none"
        >
            <MovingBG />

            <button
                type="button"
                onPointerDown={(event) => event.stopPropagation()}
                onClick={onExit}
                aria-label="Exit fishing game"
                className="absolute top-4 right-4 z-10 flex h-11 w-11 items-center justify-center rounded-full border border-(--blackbean)/40 bg-(--ivory) text-lg shadow-[0_2px_0_rgba(53,23,16,0.2)] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-(--wisteria) active:bg-(--tea)"
            >
                <span aria-hidden="true">✕</span>
            </button>

            <div
                className={`relative z-10 w-full max-w-sm rounded-xl border border-(--blackbean)/20 bg-(--ivory) p-6 text-center shadow-[5px_6px_0_rgba(53,23,16,0.10)] ${phase === 'caught'
                        ? 'fishing-shake'
                        : phase === 'lost'
                            ? 'fishing-lose'
                            : ''
                    }`}
            >
                <p className="text-[10px] uppercase tracking-[0.2em] text-(--wisteria)">
                    gone fishing
                </p>

                <div
                    key={phase === 'caught' || phase === 'lost' ? 'reeling' : phase}
                    className="fishing-slide-in"
                >
                    {phase === 'waiting' && (
                        <div className="py-12">
                            <div
                                aria-hidden="true"
                                className="mx-auto h-5 w-5 animate-bounce rounded-full border border-(--blackbean)/40 bg-red-400 motion-reduce:animate-none"
                            />
                        </div>
                    )}

                    {phase === 'bite' && (
                        <p
                            aria-hidden="true"
                            className="py-8 text-7xl font-bold text-red-500"
                        >
                            !
                        </p>
                    )}

                    {showReel && (
                        <div className="mt-5 flex items-end justify-center gap-4">
                            <div className="flex w-28 shrink-0 flex-col items-center">
                                <div className="relative mb-3 rounded-lg border border-(--blackbean)/30 bg-white px-2.5 py-1.5 text-[10px] leading-4">
                                    {phase === 'caught'
                                        ? 'got it!!'
                                        : phase === 'lost'
                                            ? 'noooo!!'
                                            : 'catch me a new one!!!'}

                                    <span
                                        aria-hidden="true"
                                        className="absolute -bottom-1.5 left-1/2 h-3 w-3 -translate-x-1/2 rotate-45 border-r border-b border-(--blackbean)/30 bg-white"
                                    />
                                </div>

                                <div
                                    className={
                                        phase === 'caught'
                                            ? 'fishing-chibi-shake'
                                            : phase === 'lost'
                                                ? 'fishing-chibi-sad'
                                                : ''
                                    }
                                >
                                    <Image
                                        src={CHIBI_IMAGE}
                                        alt=""
                                        width={96}
                                        height={96}
                                        unoptimized
                                        draggable={false}
                                        className="h-24 w-24 object-contain"
                                    />
                                </div>
                            </div>

                            <div
                                className="flex items-stretch gap-3"
                                style={{ height: TRACK_HEIGHT }}
                            >
                                <div
                                    ref={trackRef}
                                    className="relative h-full w-16 overflow-hidden rounded-md border-2 border-(--blackbean)/60 bg-white/60"
                                >
                                    <div
                                        ref={barRef}
                                        className="absolute inset-x-0.5 top-0 rounded-sm border border-(--blackbean)/40"
                                        style={{ height: '26%' }}
                                    />

                                    <div
                                        ref={fishRef}
                                        className="absolute top-0 left-1/2 h-7 w-7 -translate-x-1/2"
                                    >
                                        <Image
                                            src={FISH_ICON}
                                            alt=""
                                            width={28}
                                            height={28}
                                            unoptimized
                                            draggable={false}
                                            className={`h-full w-full object-contain ${phase === 'lost' ? 'fishing-fish-away' : ''
                                                }`}
                                        />
                                    </div>
                                </div>

                                <div className="relative h-full w-4 overflow-hidden rounded-md border-2 border-(--blackbean)/60 bg-white/60">
                                    <div
                                        ref={fillRef}
                                        className="absolute inset-x-0 bottom-0 bg-(--wisteria)"
                                        style={{ height: '30%' }}
                                    />
                                </div>
                            </div>
                        </div>
                    )}

                    {phase === 'done' && result && (
                        <div className="py-8">
                            <p className="text-lg" role="status">
                                {result.message}
                            </p>

                            <button
                                type="button"
                                onPointerDown={(event) => event.stopPropagation()}
                                onClick={onExit}
                                className="mt-6 rounded-lg bg-(--ivory) px-8 py-2 tracking-[0.15em] ring-1 ring-(--wisteria) transition hover:scale-105 hover:bg-(--wisteria) hover:text-(--ivory)"
                            >
                                back to home
                            </button>
                        </div>
                    )}
                </div>

                {hint && (
                    <p className="mt-4 text-[11px] tracking-[0.1em]" role="status">
                        {hint}
                    </p>
                )}
            </div>
        </div>,
        document.body
    );
}