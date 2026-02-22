import { skillCategories } from "../data/skills";

const colorMap = {
    electric: {
        border: "border-electric/30",
        bg: "bg-electric/5",
        badge: "bg-electric/15 text-electric-light",
        dot: "bg-electric",
    },
    amber: {
        border: "border-amber-400/30",
        bg: "bg-amber-400/5",
        badge: "bg-amber-400/15 text-amber-300",
        dot: "bg-amber-400",
    },
    violet: {
        border: "border-violet-400/30",
        bg: "bg-violet-400/5",
        badge: "bg-violet-400/15 text-violet-300",
        dot: "bg-violet-500",
    },
};

export default function TechStack() {
    return (
        <section id="skills" className="py-24 bg-[#111827]">
            <div className="max-w-6xl mx-auto px-6">
                {/* Section header */}
                <div className="text-center mb-16">
                    <span className="text-electric-light font-semibold text-sm uppercase tracking-widest">
                        Technical Stack
                    </span>
                    <h2 className="text-4xl sm:text-5xl font-extrabold mt-3 text-white">
                        My <span className="gradient-text">Toolkit</span>
                    </h2>
                    <p className="text-gray-400 mt-4 max-w-xl mx-auto">
                        Honest about where I am. Excited about where I'm headed.
                    </p>
                </div>

                {/* Skill columns */}
                <div className="grid md:grid-cols-3 gap-8">
                    {skillCategories.map((cat) => {
                        const c = colorMap[cat.color];
                        return (
                            <div
                                key={cat.title}
                                className={`rounded-2xl border ${c.border} ${c.bg} p-8 hover:shadow-xl hover:shadow-electric/5 transition-all duration-300`}
                            >
                                <div className="text-4xl mb-4">{cat.emoji}</div>
                                <h3 className="text-xl font-bold text-white">{cat.title}</h3>
                                <p className="text-gray-400 text-sm mt-1 mb-6">{cat.description}</p>
                                <div className="flex flex-wrap gap-2">
                                    {cat.skills.map((skill) => (
                                        <span
                                            key={skill}
                                            className={`px-3 py-1.5 rounded-lg text-sm font-medium ${c.badge}`}
                                        >
                                            {skill}
                                        </span>
                                    ))}
                                </div>
                            </div>
                        );
                    })}
                </div>
            </div>
        </section>
    );
}
