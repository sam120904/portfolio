import { useTheme } from "../context/ThemeContext";
import { skillCategories } from "../data/skills";

const colorMap = {
    dark: {
        electric: {
            border: "border-electric/30",
            bg: "bg-electric/5",
            badge: "bg-electric/15 text-electric-light",
        },
        amber: {
            border: "border-amber-400/30",
            bg: "bg-amber-400/5",
            badge: "bg-amber-400/15 text-amber-300",
        },
        violet: {
            border: "border-violet-400/30",
            bg: "bg-violet-400/5",
            badge: "bg-violet-400/15 text-violet-300",
        },
    },
    light: {
        electric: {
            border: "border-electric/20",
            bg: "bg-electric/5",
            badge: "bg-electric/10 text-electric",
        },
        amber: {
            border: "border-amber-400/20",
            bg: "bg-amber-50",
            badge: "bg-amber-100 text-amber-700",
        },
        violet: {
            border: "border-violet-400/20",
            bg: "bg-violet-50",
            badge: "bg-violet-100 text-violet-700",
        },
    },
};

export default function TechStack() {
    const { dark } = useTheme();
    const theme = dark ? "dark" : "light";

    return (
        <section id="skills" className={`py-24 transition-colors duration-500 ${dark ? "bg-[#111827]" : "bg-[#e1dfea]"}`}>
            <div className="max-w-6xl mx-auto px-6">
                <div className="text-center mb-16">
                    <span className="text-electric-light font-semibold text-sm uppercase tracking-widest">
                        Technical Stack
                    </span>
                    <h2 className={`text-4xl sm:text-5xl font-extrabold mt-3 ${dark ? "text-white" : "text-gray-900"}`}>
                        My <span className="gradient-text">Toolkit</span>
                    </h2>
                    <p className={`mt-4 max-w-xl mx-auto ${dark ? "text-gray-400" : "text-gray-500"}`}>
                        Honest about where I am. Excited about where I'm headed.
                    </p>
                </div>

                <div className="grid md:grid-cols-3 gap-8">
                    {skillCategories.map((cat) => {
                        const c = colorMap[theme][cat.color];
                        return (
                            <div
                                key={cat.title}
                                className={`rounded-2xl border ${c.border} ${c.bg} p-8 hover:shadow-xl transition-all duration-300 ${dark ? "hover:shadow-electric/5" : "hover:shadow-electric/10"
                                    }`}
                            >
                                <div className="text-4xl mb-4">{cat.emoji}</div>
                                <h3 className={`text-xl font-bold ${dark ? "text-white" : "text-gray-900"}`}>{cat.title}</h3>
                                <p className={`text-sm mt-1 mb-6 ${dark ? "text-gray-400" : "text-gray-500"}`}>{cat.description}</p>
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
