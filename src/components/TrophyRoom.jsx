import { useTheme } from "../context/ThemeContext";
import { hackathons, stats } from "../data/hackathons";
import HackathonCard from "./HackathonCard";

export default function TrophyRoom() {
    const { dark } = useTheme();

    return (
        <section id="achievements" className={`py-24 transition-colors duration-500 ${dark ? "bg-[#0B1121]" : "bg-[#eae8f0]"}`}>
            <div className="max-w-6xl mx-auto px-6">
                <div className="text-center mb-16">
                    <span className="text-electric-light font-semibold text-sm uppercase tracking-widest">
                        The Trophy Room
                    </span>
                    <h2 className={`text-4xl sm:text-5xl font-extrabold mt-3 ${dark ? "text-white" : "text-gray-900"}`}>
                        Competition <span className="gradient-text">Wins</span>
                    </h2>
                    <p className={`mt-4 max-w-xl mx-auto ${dark ? "text-gray-400" : "text-gray-500"}`}>
                        10 hackathons. 2 podium finishes. Proof that I can ship under pressure.
                    </p>
                </div>

                <div className="grid grid-cols-2 md:grid-cols-4 gap-6 mb-14">
                    {stats.map((stat) => (
                        <div
                            key={stat.label}
                            className={`text-center rounded-2xl p-6 shadow-sm border transition-shadow duration-300 ${dark
                                ? "bg-[#1E293B] border-white/5 hover:shadow-electric/5"
                                : "bg-gray-50 border-gray-100 hover:shadow-lg"
                                }`}
                        >
                            <div className="text-3xl sm:text-4xl font-black gradient-text">
                                {stat.value}
                            </div>
                            <div className={`text-sm font-medium mt-1 ${dark ? "text-gray-400" : "text-gray-500"}`}>
                                {stat.label}
                            </div>
                        </div>
                    ))}
                </div>

                <div className="grid md:grid-cols-2 gap-8">
                    {hackathons.map((h) => (
                        <HackathonCard key={h.title} {...h} />
                    ))}
                </div>
            </div>
        </section>
    );
}
