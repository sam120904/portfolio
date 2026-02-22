import { hackathons, stats } from "../data/hackathons";
import HackathonCard from "./HackathonCard";

export default function TrophyRoom() {
    return (
        <section id="achievements" className="py-24 bg-off-white">
            <div className="max-w-6xl mx-auto px-6">
                {/* Section header */}
                <div className="text-center mb-16">
                    <span className="text-electric font-semibold text-sm uppercase tracking-widest">
                        The Trophy Room
                    </span>
                    <h2 className="text-4xl sm:text-5xl font-extrabold mt-3">
                        Competition <span className="gradient-text">Wins</span>
                    </h2>
                    <p className="text-muted mt-4 max-w-xl mx-auto">
                        10 hackathons. 2 podium finishes. Proof that I can ship under pressure.
                    </p>
                </div>

                {/* Stats bar */}
                <div className="grid grid-cols-2 md:grid-cols-4 gap-6 mb-14">
                    {stats.map((stat) => (
                        <div
                            key={stat.label}
                            className="text-center bg-white rounded-2xl p-6 shadow-sm border border-gray-100 hover:shadow-md transition-shadow duration-300"
                        >
                            <div className="text-3xl sm:text-4xl font-black gradient-text">
                                {stat.value}
                            </div>
                            <div className="text-muted text-sm font-medium mt-1">
                                {stat.label}
                            </div>
                        </div>
                    ))}
                </div>

                {/* Hackathon cards */}
                <div className="grid md:grid-cols-2 gap-8">
                    {hackathons.map((h) => (
                        <HackathonCard key={h.title} {...h} />
                    ))}
                </div>
            </div>
        </section>
    );
}
