import { useState, useEffect } from "react";

const name = "Samarth Sharma";

export default function Hero() {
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
            className="relative min-h-screen flex items-center justify-center overflow-hidden"
        >
            {/* Animated gradient background */}
            <div className="absolute inset-0 -z-10">
                <div className="absolute inset-0 bg-gradient-to-br from-[#0B1121] via-[#111827] to-[#0F172A]" />
                <div className="absolute top-1/4 -left-32 w-96 h-96 bg-electric/15 rounded-full blur-3xl animate-pulse" />
                <div className="absolute bottom-1/4 -right-32 w-96 h-96 bg-violet-500/15 rounded-full blur-3xl animate-pulse" style={{ animationDelay: "1s" }} />
            </div>

            <div className="max-w-4xl mx-auto px-6 text-center">
                {/* Profile Image */}
                <div className="mb-6 flex justify-center animate-fade-in-up">
                    <div className="w-32 h-32 sm:w-40 sm:h-40 rounded-full overflow-hidden border-4 border-electric/40 shadow-xl shadow-electric/20">
                        <img
                            src="/profile.png"
                            alt="Samarth Sharma"
                            className="w-full h-full object-cover"
                        />
                    </div>
                </div>

                {/* Animated Name */}
                <div className="mb-6 h-16 sm:h-20 flex items-center justify-center">
                    <h2 className="text-4xl sm:text-5xl lg:text-6xl font-black tracking-tight">
                        {name.split("").map((letter, i) => (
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
                                {letter === " " ? "\u00A0" : letter}
                            </span>
                        ))}
                    </h2>
                </div>

                {/* Badge */}
                <div className="animate-fade-in-up-delay-1">
                    <span className="inline-block px-4 py-1.5 rounded-full bg-electric/15 text-electric-light text-sm font-semibold mb-8 border border-electric/30">
                        Open to Internships & Collaborations
                    </span>
                </div>

                {/* Headline */}
                <h1 className="text-4xl sm:text-5xl lg:text-6xl font-black leading-tight tracking-tight animate-fade-in-up-delay-2">
                    Building the Future,
                    <br />
                    <span className="gradient-text">One Commit at a Time.</span>
                </h1>

                {/* Sub-headline */}
                <p className="mt-6 text-lg sm:text-xl text-muted max-w-2xl mx-auto leading-relaxed animate-fade-in-up-delay-3">
                    3rd Year CSE Student at AKTU&nbsp;·&nbsp;Hackathon Winner&nbsp;·&nbsp;Full-Stack Developer.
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
                        href="#contact"
                        className="px-8 py-3.5 rounded-full border-2 border-white/20 text-white font-semibold text-base hover:border-electric hover:text-electric transition-colors duration-200"
                    >
                        Get in Touch
                    </a>
                </div>

                {/* Scroll indicator */}
                <div className="mt-16 animate-bounce">
                    <svg
                        className="w-6 h-6 mx-auto text-muted"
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
