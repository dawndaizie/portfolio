'use client'

import { useEffect, useRef, useState } from 'react';
import Image from 'next/image';
import { showNotice } from './notice';
import { motion, useAnimation, useReducedMotion } from 'framer-motion';
import { useRouter } from 'next/navigation';
import Fishing from './fishing';


const FISHING_IMAGE = "/fishblackbean.png";
const TAP_NOTICES = [
    'hey, im trying to concentrate here...',
    'shh!! i think something is nibbling...',
];
const REVENGE_NOTICE = 'you made me lose the fish!! time for revenge...';
const START_DELAY = 1500;



export default function Footer() {
    const router = useRouter();
    const [copied, setCopied] = useState(false);
    const email = 'dawniqsteele@gmail.com';
    const controls = useAnimation();
    const reduceMotion = useReducedMotion();

    const [clicks, setClicks] = useState(0);
    const [playing, setPlaying] = useState(false);
    const [starting, setStarting] = useState(false);
    const startTimer = useRef<number | null>(null);

    useEffect(() => {
        return () => {
            if (startTimer.current) window.clearTimeout(startTimer.current);
        };
    }, []);

    const handleCopy = async (e: React.MouseEvent) => {
        e.preventDefault();
        e.stopPropagation();

        try {
            await navigator.clipboard.writeText(email);
            setCopied(true);
            setTimeout(() => setCopied(false), 2000);
        } catch {
            // Fallback for older browsers
            const textarea = document.createElement('textarea');
            textarea.value = email;
            document.body.appendChild(textarea);
            textarea.select();
            document.execCommand('copy');
            document.body.removeChild(textarea);
            setCopied(true);
            setTimeout(() => setCopied(false), 2000);
        }
    };

    const exitGame = () => {
        setPlaying(false);
        router.push('/');
        window.scrollTo({ top: 0 });
    };

    const shake = () => {
        controls.stop();
        controls.set({ x: 0 });

        if (reduceMotion) return;

        void controls.start({
            x: [0, -2, 2, -1, 1, 0],
            transition: { duration: 0.3, ease: 'easeInOut' },
        });
    };

    const handleFishClick = () => {
        if (starting || playing) return;

        const next = clicks + 1;

        if (next >= 3) {
            setClicks(0);
            setStarting(true);
            showNotice(REVENGE_NOTICE);
            shake();

            startTimer.current = window.setTimeout(() => {
                setStarting(false);
                setPlaying(true);
            }, START_DELAY);

            return;
        }

        setClicks(next);
        showNotice(TAP_NOTICES[next - 1]);
        shake();
    };

    return (
        <div className="footer mt-16 w-full px-4 pb-8 pt-10 font-dot tracking-[0.2em] sm:px-8">
            {playing && <Fishing onExit={exitGame} />}
            <div className="mx-auto flex w-full max-w-6xl flex-col items-center lg:flex-row md:items-center md:justify-start gap-17">
                <div className="flex w-full max-w-[200px] shrink-0 flex-col items-center justify-center px-5 ">

                    <motion.button
                        type="button"
                        animate={controls}
                        onClick={handleFishClick}
                        aria-label="Chibi me, fishing. Tap to bother me."
                        data-sound="/sounds/switch_006.ogg"
                        className="relative flex aspect-square w-full items-center justify-center p-2 transition-transform duration-150 hover:cursor-pointer active:scale-[0.97]"
                    >
                        <Image
                            src={FISHING_IMAGE}
                            alt=""
                            width={320}
                            height={320}
                            unoptimized
                            className="h-full w-full object-contain"
                            draggable={false}
                        />
                    </motion.button>

                </div>

                <div className="w-full text-sm p-6 pl-10 md:max-w-2xl md:flex-1 text-center">
                    <div className="flex-row items-end justify-between">
                        <div className="space-y-3 mb-4">

                            <h2 className="font-redact text-3xl font-semibold sm:text-4xl text-(--blackbean) pb-3">
                                interested in working together?
                            </h2>
                        </div>


                        <div className="flex flex-wrap items-center justify-center gap-2.5 sm:gap-3 text-xs sm:text-sm">
                            <a data-sound="/sounds/switch_001.ogg" className="text-(--blackbean) group flex items-center gap-1.5 rounded-lg border border-(--blackbean)/15 bg-white/70 px-4 py-2 transition-all duration-200 hover:-translate-y-0.5 hover:border-(--blackbean) hover:text-(--wisteria) hover:shadow-sm hover:font-semibold" href="https://linkedin.com/in/dawniquecasteele" target="_blank" rel="noreferrer">
                                LinkedIn
                            </a>
                            <a data-sound="/sounds/switch_001.ogg" className="text-(--blackbean) group flex items-center gap-1.5 rounded-lg border border-(--blackbean)/15 bg-white/70 px-4 py-2 transition-all duration-200 hover:-translate-y-0.5 hover:border-(--blackbean) hover:text-(--wisteria) hover:shadow-sm hover:font-semibold " href="https://github.com/dawndaizie" target="_blank" rel="noreferrer">
                                Github
                            </a>

                            <a data-sound="/sounds/switch_001.ogg" className="text-(--blackbean) group flex items-center gap-1.5 rounded-lg border border-(--blackbean)/15 bg-white/70 px-4 py-2 transition-all duration-200 hover:-translate-y-0.5 hover:border-(--blackbean) hover:text-(--wisteria) hover:shadow-sm hover:font-semibold " href="https://www.artstation.com/dawndaizie" target="_blank" rel="noreferrer">
                                Artstation
                            </a>
                            <div className="group relative flex items-center overflow-hidden rounded-lg border border-(--blackbean)/15 bg-white/80 p-0.5 transition-all duration-300 hover:border-(--blackbean) hover:bg-white hover:shadow-sm">
                                <a data-sound="/sounds/switch_001.ogg" className="text-(--blackbean) flex items-center gap-1.5 px-3.5 py-1.5 hover:font-semibold transition-colors hover:text-(--wisteria)" href={`mailto:${email}`}>
                                    Email
                                </a>


                                <button
                                    type="button"
                                    onClick={handleCopy}
                                    aria-label="Copy email address"
                                    className="max-w-0 opacity-0 overflow-hidden whitespace-nowrap rounded-lg bg-(--blackbean) px-0 py-1.5 font-dot text-[11px] tracking-wide text-(--ivory) transition-all duration-300 ease-out group-hover:max-w-[80px] group-hover:opacity-100 group-hover:px-3 hover:bg-(--wisteria) active:scale-95"
                                >
                                    {copied ? 'copied! ✓' : 'copy'}
                                </button>
                            </div>
                        </div>
                    </div>


                    <div className="mt-6 flex-row text-xs items-center sm:flex-row sm:items-center text-(--blackbean) font-dot tracking-[0.15em]">
                        <p className="">© 2026 code + design by dawniqueca steele</p>
                        <p className=""> made with love and enough coffee to crash out ⋆˚ೀ
                        </p>
                    </div>
                </div>



            </div>
        </div>

    )
}