import { useEffect, useRef } from "react";
import { useTheme } from "../context/ThemeContext";

export default function Certificates() {
    const { dark } = useTheme();
    const badgeContainerRef = useRef(null);

    useEffect(() => {
        // Inject the Credly badge embed
        if (badgeContainerRef.current) {
            badgeContainerRef.current.innerHTML = "";

            const badgeDiv = document.createElement("div");
            badgeDiv.setAttribute("data-iframe-width", "150");
            badgeDiv.setAttribute("data-iframe-height", "270");
            badgeDiv.setAttribute(
                "data-share-badge-id",
                "ad3fb9e5-1b0b-4aba-93be-c999114d59dc"
            );
            badgeDiv.setAttribute(
                "data-share-badge-host",
                "https://www.credly.com"
            );
            badgeContainerRef.current.appendChild(badgeDiv);

            const script = document.createElement("script");
            script.type = "text/javascript";
            script.async = true;
            script.src = "//cdn.credly.com/assets/utilities/embed.js";
            badgeContainerRef.current.appendChild(script);
        }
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

                <div className="flex flex-wrap justify-center gap-8">
                    <div
                        className={`rounded-2xl p-8 border shadow-sm transition-all duration-300 hover:scale-[1.02] ${
                            dark
                                ? "bg-[#1E293B] border-white/5 hover:shadow-electric/10"
                                : "bg-gray-50 border-gray-100 hover:shadow-lg"
                        }`}
                    >
                        <div ref={badgeContainerRef} className="flex justify-center" />
                    </div>
                </div>
            </div>
        </section>
    );
}
