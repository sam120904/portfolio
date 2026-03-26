import { useEffect, useRef } from "react";
import { useTheme } from "../context/ThemeContext";

const credlyBadges = [
    "ad3fb9e5-1b0b-4aba-93be-c999114d59dc",
    "cdab6edb-29a9-4036-9077-f4a0fba3eb93",
];

export default function Certificates() {
    const { dark } = useTheme();
    const badgeRefs = useRef([]);

    useEffect(() => {
        badgeRefs.current.forEach((container, i) => {
            if (!container) return;
            container.innerHTML = "";

            const badgeDiv = document.createElement("div");
            badgeDiv.setAttribute("data-iframe-width", "150");
            badgeDiv.setAttribute("data-iframe-height", "270");
            badgeDiv.setAttribute("data-share-badge-id", credlyBadges[i]);
            badgeDiv.setAttribute("data-share-badge-host", "https://www.credly.com");
            container.appendChild(badgeDiv);
        });

        // Load the Credly embed script once
        const script = document.createElement("script");
        script.type = "text/javascript";
        script.async = true;
        script.src = "//cdn.credly.com/assets/utilities/embed.js";
        document.body.appendChild(script);

        return () => {
            document.body.removeChild(script);
        };
    }, []);

    return (
        <section
            id="certificates"
            className={`py-24 transition-colors duration-500 ${dark ? "bg-[#111827]" : "bg-[#e1dfea]"}`}
        >
            <div className="max-w-6xl mx-auto px-6">
                <div className="text-center mb-16">
                    <span className="text-electric-light font-semibold text-sm uppercase tracking-widest">
                        Verified Achievements
                    </span>
                    <h2
                        className={`text-4xl sm:text-5xl font-extrabold mt-3 ${dark ? "text-white" : "text-gray-900"}`}
                    >
                        Certificates &{" "}
                        <span className="gradient-text">Credentials</span>
                    </h2>
                    <p
                        className={`mt-4 max-w-xl mx-auto ${dark ? "text-gray-400" : "text-gray-500"}`}
                    >
                        Industry-recognized certifications that validate my
                        skills and commitment to continuous learning.
                    </p>
                </div>

                <div className="flex flex-wrap justify-center items-stretch gap-8">
                    {credlyBadges.map((id, i) => (
                        <div
                            key={id}
                            className={`rounded-2xl p-8 border shadow-sm transition-all duration-300 hover:scale-[1.02] ${
                                dark
                                    ? "bg-[#1E293B] border-white/5 hover:shadow-electric/10"
                                    : "bg-gray-50 border-gray-100 hover:shadow-lg"
                            }`}
                        >
                            <div ref={(el) => (badgeRefs.current[i] = el)} className="flex justify-center" />
                        </div>
                    ))}

                    <a
                        href="https://credsverse.com/credentials/13561b3e-143b-4381-8cfc-6ed94d29a7fa"
                        target="_blank"
                        rel="noopener noreferrer"
                        className={`rounded-2xl p-8 border shadow-sm transition-all duration-300 hover:scale-[1.02] flex items-center justify-center ${
                            dark
                                ? "bg-[#1E293B] border-white/5 hover:shadow-electric/10"
                                : "bg-gray-50 border-gray-100 hover:shadow-lg"
                        }`}
                    >
                        <img
                            src="https://cdn.certifier.io/8839b4bb-0893-4a48-a012-c378fc0f361d/credentials/01kgfsb39n45jveg2bnbj0e1ps/designs/01kgfkfq1t638jrqfpz06fdwdy/6cDD-7OxO_.png"
                            alt="Certificate"
                            className="max-w-[200px] rounded-lg"
                        />
                    </a>
                </div>
            </div>
        </section>
    );
}
