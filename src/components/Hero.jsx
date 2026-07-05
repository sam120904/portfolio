import { useState, useEffect } from "react";
import { useTheme } from "../context/ThemeContext";

const name = "Samarth Sharma";

export default function Hero() {
    const { dark } = useTheme();
    const [visibleCount, setVisibleCount] = useState(0);

    useEffect(() => {
        if (visibleCount < name.length) {
            const timeout = setTimeout(() => {
                setVisibleCount((c) => c + 1);
            }, 90);
            return () => clearTimeout(timeout);
        }
    }, [visibleCount]);

    return (
        <section
            id="hero"
            className={`relative min-h-screen flex flex-col items-center justify-center overflow-hidden pt-24 transition-colors duration-500 ${dark ? "" : "bg-gradient-to-br from-[#e1dfea] via-[#eae8f0] to-[#e1dfea]"
                }`}
        >
            {/* Animated gradient background (dark only) */}
            {dark && (
                <div className="absolute inset-0 -z-10">
                    <div className="absolute inset-0 bg-gradient-to-br from-[#0B1121] via-[#111827] to-[#0F172A]" />
                    <div className="absolute top-1/4 -left-32 w-96 h-96 bg-electric/15 rounded-full blur-3xl animate-pulse" />
                    <div className="absolute bottom-1/4 -right-32 w-96 h-96 bg-violet-500/15 rounded-full blur-3xl animate-pulse" style={{ animationDelay: "1s" }} />
                </div>
            )}
            {!dark && (
                <div className="absolute inset-0 -z-10">
                    <div className="absolute top-1/4 -left-32 w-96 h-96 bg-electric/10 rounded-full blur-3xl animate-pulse" />
                    <div className="absolute bottom-1/4 -right-32 w-96 h-96 bg-violet-500/10 rounded-full blur-3xl animate-pulse" style={{ animationDelay: "1s" }} />
                </div>
            )}

            <div className="max-w-4xl mx-auto px-6 text-center">
                {/* Animated Name */}
                <div className="mb-8 animate-fade-in-up">
                    <h1 className="text-4xl sm:text-6xl lg:text-7xl font-black tracking-tight leading-tight flex flex-wrap justify-center gap-x-4">
                        {name.split(" ").reduce((acc, word, wordIdx) => {
                            const charOffset = name.indexOf(word, wordIdx === 0 ? 0 : name.indexOf(" ") + 1);
                            return [...acc,
                            <span key={wordIdx} className="inline-flex whitespace-nowrap">
                                {word.split("").map((letter, letterIdx) => {
                                    const i = charOffset + letterIdx;
                                    return (
                                        <span
                                            key={i}
                                            className="inline-block transition-all duration-500"
                                            style={{
                                                opacity: i < visibleCount ? 1 : 0,
                                                transform: i < visibleCount ? "translateY(0)" : "translateY(30px)",
                                                transitionDelay: `${i * 60}ms`,
                                                color: i < 7 ? "#3B82F6" : "#8B5CF6",
                                            }}
                                        >
                                            {letter}
                                        </span>
                                    );
                                })}
                            </span>
                            ];
                        }, [])}
                    </h1>
                </div>

                {/* Profile Image */}
                <div className="mb-8 flex justify-center animate-fade-in-up-delay-1">
                    <div className="w-36 h-36 sm:w-44 sm:h-44 rounded-full overflow-hidden border-4 border-electric/40 shadow-2xl shadow-electric/20">
                        <img
                            src="/profile.png"
                            alt="Samarth Sharma"
                            className="w-full h-full object-cover"
                        />
                    </div>
                </div>

                {/* Badge */}
                <div className="animate-fade-in-up-delay-1">
                    <span className={`inline-block px-4 py-1.5 rounded-full text-sm font-semibold mb-6 border ${dark
                        ? "bg-electric/15 text-electric-light border-electric/30"
                        : "bg-electric/10 text-electric border-electric/20"
                        }`}>
                        Open to Internships & Collaborations
                    </span>
                </div>

                {/* Tagline */}
                <h2 className={`text-3xl sm:text-4xl lg:text-5xl font-extrabold leading-tight tracking-tight animate-fade-in-up-delay-2 ${dark ? "text-white" : "text-gray-900"
                    }`}>
                    Building the Future,
                    <br />
                    <span className="gradient-text">One Commit at a Time.</span>
                </h2>

                {/* Sub-headline */}
                <p className={`mt-6 text-lg sm:text-xl max-w-2xl mx-auto leading-relaxed animate-fade-in-up-delay-2 ${dark ? "text-gray-400" : "text-gray-500"
                    }`}>
                    Final Year CSE Student at AKTU&nbsp;·&nbsp;Hackathon Winner&nbsp;·&nbsp;Full-Stack Developer.
                    <br className="hidden sm:block" />
                    Turning ideas into shipped products with speed and purpose.
                </p>

                {/* CTAs */}
                <div className="mt-10 flex flex-col sm:flex-row items-center justify-center gap-4 animate-fade-in-up-delay-3">
                    <a
                        href="#projects"
                        className="px-8 py-3.5 rounded-full bg-gradient-to-r from-electric to-electric-light text-white font-semibold text-base hover:from-electric-dark hover:to-electric transition-all duration-200 animate-pulse-glow"
                    >
                        View My Work
                    </a>
                    <a
                        href={`/Samarth_Sharma_Resume.pdf?v=${Date.now()}`}
                        download="Samarth_Sharma_Resume.pdf"
                        className={`px-8 py-3.5 rounded-full border-2 font-semibold text-base transition-colors duration-200 inline-flex items-center gap-2 ${dark
                            ? "border-electric/40 text-electric-light hover:bg-electric/10 hover:border-electric"
                            : "border-electric/30 text-electric hover:bg-electric/5 hover:border-electric"
                            }`}
                    >
                        <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                        </svg>
                        Download Resume
                    </a>
                    <a
                        href="#contact"
                        className={`px-8 py-3.5 rounded-full border-2 font-semibold text-base transition-colors duration-200 ${dark
                            ? "border-white/20 text-white hover:border-electric hover:text-electric"
                            : "border-gray-300 text-gray-700 hover:border-electric hover:text-electric"
                            }`}
                    >
                        Get in Touch
                    </a>
                </div>

                {/* Scroll indicator */}
                <div className="mt-16 animate-bounce">
                    <svg
                        className={`w-6 h-6 mx-auto ${dark ? "text-gray-500" : "text-gray-400"}`}
                        fill="none"
                        strokeWidth="2"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                    >
                        <path d="M19 14l-7 7m0 0l-7-7m7 7V3" />
                    </svg>
                </div>
            </div>
        </section>
    );
}
