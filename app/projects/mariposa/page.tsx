'use client'

import Link from "next/link";
import ProjectNav from "../../../components/projectNav";

const navSections = [
    { id: "overview", label: "Overview" },
    { id: "attempt1", label: "Attempt 1" },
    { id: "attempt2", label: "Attempt 2" },
    { id: "attempt3", label: "Attempt 3" },
    { id: "reflection", label: "Reflection" },
];

export default function Mariposa() {
    return (
        <main className="font-space relative flex w-full flex-col items-center">
            <section id="hero" className="mx-auto mt-12 w-full max-w-6xl px-4 pb-12 pt-8 text-(--blackbean) sm:mt-16 sm:px-6 md:pb-16 md:pt-12">
                <div className="flex flex-col md:flex-row gap-12 items-center py-20 md:py-10">

                    <div className="min-w-0 lg:col-span-6">
                        <div className="mb-5 flex flex-wrap gap-2">
                            <span className="inline-flex items-center rounded-md border bg-(--blackbean) px-3 py-1.5 font-dot text-[10px] uppercase tracking-[0.1em] text-(--ivory) sm:text-xs">
                                Software Development
                            </span>
                        </div>

                        <h1 className="break-words font-redact text-5xl font-normal leading-[1.05] tracking-tight sm:text-6xl xl:text-7xl">
                            mariposa
                        </h1>

                        <p className="mt-5 max-w-[38ch] font-dot text-base leading-relaxed tracking-[0.06em] sm:text-lg">
                            An interactive music transposer and scale visualization utility.
                        </p>

                        <dl className="mt-7 grid grid-cols-1 gap-5 border-t border-(--blackbean)/15 pt-5 sm:grid-cols-[minmax(0,1fr)_auto] sm:gap-8">
                            <div className="min-w-0">
                                <dt className="mb-1.5 font-dot text-[10px] uppercase tracking-[0.15em] text-(--wisteria)">
                                    Role
                                </dt>

                                <dd className="m-0 font-space text-xs leading-relaxed sm:text-sm">
                                    Solo Developer
                                </dd>
                            </div>

                            <div>
                                <dt className="mb-1.5 font-dot text-[10px] uppercase tracking-[0.15em] text-(--wisteria)">
                                    Est.
                                </dt>

                                <dd className="m-0 font-space text-xs leading-relaxed sm:text-sm">
                                    2026
                                </dd>
                            </div>
                        </dl>
                    </div>
                    <div className="mx-auto w-full min-w-0 max-w-[32rem] lg:col-span-6 lg:justify-self-end">

                        <div className="aspect-square w-full overflow-hidden rounded-lg ring ring-(--blackbean) duration-400 hover:-rotate-2">
                            <img
                                src="/banner.png"
                                alt="Mariposa project artwork"
                                width={1000}
                                height={1000}
                                loading="eager"
                                fetchPriority="high"
                                decoding="async"
                                className="block h-full w-full object-contain"
                            />
                        </div>

                    </div>
                </div>
            </section>

            <section id="tools" className="w-full max-w-6xl px-4 pb-14 sm:px-6">
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 rounded-2xl border border-(--blackbean)/15 bg-(--ivory)/60 p-6 sm:p-8 shadow-sm">
                    <div className="flex flex-col justify-start">
                        <h3 className="font-dot text-xs font-bold tracking-[0.15em] uppercase text-(--wisteria)">
                            Tools
                        </h3>
                        <p className="mt-2 text-sm sm:text-base leading-relaxed text-(--blackbean)/90">
                            Visual Studio Code · TypeScript/Vite ·Rust · WebAssembly
                        </p>
                    </div>


                    <div className="flex flex-col justify-start border-t border-(--blackbean)/10 pt-4 sm:border-t-0 sm:pt-0 sm:border-l sm:pl-6">
                        <h3 className="font-dot text-xs font-bold tracking-[0.15em] uppercase text-(--wisteria)">
                            Deliverables
                        </h3>
                        <p className="mt-2 text-sm sm:text-base leading-relaxed text-(--blackbean)/90">
                            Web Application
                        </p>
                    </div>


                    <div className="flex flex-col justify-start border-t border-(--blackbean)/10 pt-4 lg:border-t-0 lg:pt-0 lg:border-l lg:pl-6">
                        <h3 className="font-dot text-xs font-bold tracking-[0.15em] uppercase text-(--wisteria)">
                            Key Skills
                        </h3>
                        <p className="mt-2 text-sm sm:text-base leading-relaxed text-(--blackbean)/90">
                            Web Audio API ·
                        </p>
                    </div>
                </div>
            </section>



            <ProjectNav
                tags={navSections} />


            <section id="overview" className="min-h-screen max-w-screen items-center text-center w-[80%]">
                <h1 className="text-4xl font-space m-2">OVERVIEW</h1>
                If you ever been around me for more than five minutes, you'd realize that I tend to be a little quirky.
                And one of those quirks is that I like to meow to songs. Weird, yes. But haven't you ever seen the videos of people making
                "meow covers" of popular songs? Or even using the oiia spinning cat to replicate a song's melody? It's a... thing!
                So, I thought, hey, what if there was something that could automatically do that? And thus, the plan for mariposa was born.

                Scope:
                - multiple modules - meowing, animal crossing, tomadachi
                - User can upload and download files
            </section>


            <section id="attempt1" className="min-h-screen max-w-screen items-center text-center w-[80%]">
                <h1 className="text-4xl font-space m-2">attempt1</h1>
                solamente using ts and web audio API - first product that changed song into pitched beeps.


            </section>

            <section id="attempt2" className="min-h-screen max-w-screen items-center text-center w-[80%]">
                implementation of rust/wasm , using different modules for different types of audio transposition
                Keeps current constraints of songs under 60 sec

                When it was coming out too wonky,
                I attempted a blend of the original song and the transposition - adding three sliders: original song, character voice, and character transpose (Explain each one)
                


            </section>

            <section id="attempt3" className="min-h-screen max-w-screen items-center text-center w-[80%]">
                Complexity of rust/wasm, looking at prior research and new equations to understand...
                Researching key works :
                "An Effective Approach for Vocal Melody Extraction from Polyphonic Music on GPU" by Yao et al (2013)
                "Vocality-Sensitive Melody Extraction from Popular Songs" by Chien and Wang (2009)
            </section>

            <section id="reflection" className="min-h-screen max-w-screen items-center text-center w-[80%]">
                <h1 className="text-4xl font-space m-2">REFLECTION</h1>
            </section>

        </main>
    )
}