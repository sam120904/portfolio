import { useState, useEffect } from "react";
import { useTheme } from "../context/ThemeContext";

const navLinks = [
    { label: "About", href: "#hero" },
    { label: "Skills", href: "#skills" },
    { label: "Achievements", href: "#achievements" },
    { label: "Projects", href: "#projects" },
    { label: "Journey", href: "#journey" },
    { label: "Certificates", href: "#certificates" },
];

export default function Navbar() {
    const { dark, toggle } = useTheme();
    const [scrolled, setScrolled] = useState(false);
    const [open, setOpen] = useState(false);

    useEffect(() => {
        const onScroll = () => setScrolled(window.scrollY > 30);
        window.addEventListener("scroll", onScroll);
        return () => window.removeEventListener("scroll", onScroll);
    }, []);

    return (
        <nav
            className={`fixed top-0 left-0 w-full z-50 transition-all duration-300 ${scrolled
                    ? dark
                        ? "bg-[#0B1121]/80 backdrop-blur-xl shadow-lg shadow-black/20"
                        : "bg-white/80 backdrop-blur-xl shadow-lg shadow-black/5"
                    : "bg-transparent"
                }`}
        >
            <div className="max-w-6xl mx-auto px-6 py-4 flex items-center justify-between">
                {/* Logo */}
                <a
                    href="#hero"
                    className="text-xl font-extrabold tracking-tight gradient-text"
                >
                    SS
                </a>

                {/* Desktop Links */}
                <ul className="hidden md:flex items-center gap-8">
                    {navLinks.map((link) => (
                        <li key={link.href}>
                            <a
                                href={link.href}
                                className={`text-sm font-medium transition-colors duration-200 ${dark
                                        ? "text-gray-400 hover:text-electric-light"
                                        : "text-gray-500 hover:text-electric"
                                    }`}
                            >
                                {link.label}
                            </a>
                        </li>
                    ))}

                    {/* Theme toggle */}
                    <li>
                        <button
                            onClick={toggle}
                            className={`w-10 h-10 rounded-full flex items-center justify-center transition-all duration-200 ${dark
                                    ? "bg-white/10 hover:bg-white/20 text-yellow-300"
                                    : "bg-gray-100 hover:bg-gray-200 text-gray-600"
                                }`}
                            aria-label="Toggle theme"
                        >
                            {dark ? (
                                <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                                    <path d="M12 3v1m0 16v1m9-9h-1M4 12H3m15.364 6.364l-.707-.707M6.343 6.343l-.707-.707m12.728 0l-.707.707M6.343 17.657l-.707.707M16 12a4 4 0 11-8 0 4 4 0 018 0z" />
                                </svg>
                            ) : (
                                <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                                    <path d="M20.354 15.354A9 9 0 018.646 3.646 9.003 9.003 0 0012 21a9.003 9.003 0 008.354-5.646z" />
                                </svg>
                            )}
                        </button>
                    </li>

                    <li>
                        <a
                            href="#contact"
                            className="ml-2 px-5 py-2 rounded-full bg-gradient-to-r from-electric to-electric-light text-white text-sm font-semibold hover:from-electric-dark hover:to-electric transition-all duration-200"
                        >
                            Contact
                        </a>
                    </li>
                </ul>

                {/* Mobile: toggle + hamburger */}
                <div className="md:hidden flex items-center gap-2">
                    <button
                        onClick={toggle}
                        className={`w-9 h-9 rounded-full flex items-center justify-center transition-all duration-200 ${dark
                                ? "bg-white/10 text-yellow-300"
                                : "bg-gray-100 text-gray-600"
                            }`}
                        aria-label="Toggle theme"
                    >
                        {dark ? (
                            <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                                <path d="M12 3v1m0 16v1m9-9h-1M4 12H3m15.364 6.364l-.707-.707M6.343 6.343l-.707-.707m12.728 0l-.707.707M6.343 17.657l-.707.707M16 12a4 4 0 11-8 0 4 4 0 018 0z" />
                            </svg>
                        ) : (
                            <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                                <path d="M20.354 15.354A9 9 0 018.646 3.646 9.003 9.003 0 0012 21a9.003 9.003 0 008.354-5.646z" />
                            </svg>
                        )}
                    </button>
                    <button
                        onClick={() => setOpen(!open)}
                        className="flex flex-col gap-1.5 p-2"
                        aria-label="Toggle menu"
                    >
                        <span className={`block w-6 h-0.5 transition-transform duration-300 ${dark ? "bg-white" : "bg-gray-800"} ${open ? "rotate-45 translate-y-2" : ""}`} />
                        <span className={`block w-6 h-0.5 transition-opacity duration-300 ${dark ? "bg-white" : "bg-gray-800"} ${open ? "opacity-0" : ""}`} />
                        <span className={`block w-6 h-0.5 transition-transform duration-300 ${dark ? "bg-white" : "bg-gray-800"} ${open ? "-rotate-45 -translate-y-2" : ""}`} />
                    </button>
                </div>
            </div>

            {/* Mobile Menu */}
            {open && (
                <div className={`md:hidden backdrop-blur-xl border-t shadow-lg ${dark
                        ? "bg-[#111827]/95 border-white/10"
                        : "bg-white/95 border-gray-100"
                    }`}>
                    <ul className="flex flex-col items-center gap-4 py-6">
                        {navLinks.map((link) => (
                            <li key={link.href}>
                                <a
                                    href={link.href}
                                    onClick={() => setOpen(false)}
                                    className={`text-base font-medium transition-colors ${dark
                                            ? "text-gray-300 hover:text-electric-light"
                                            : "text-gray-700 hover:text-electric"
                                        }`}
                                >
                                    {link.label}
                                </a>
                            </li>
                        ))}
                        <li>
                            <a
                                href="#contact"
                                onClick={() => setOpen(false)}
                                className="px-6 py-2 rounded-full bg-gradient-to-r from-electric to-electric-light text-white text-sm font-semibold"
                            >
                                Contact
                            </a>
                        </li>
                    </ul>
                </div>
            )}
        </nav>
    );
}
