import { useTheme } from "../context/ThemeContext";

const learningItems = [
    {
        title: "Data Structures in C++",
        detail: "Solving problems daily and building a strong DSA foundation.",
        progress: 35,
    },
    {
        title: "MERN Stack",
        detail: "Building my first end-to-end application with Node, Express & MongoDB.",
        progress: 25,
    },
    {
        title: "Data Science with Python",
        detail: "Pandas, Seaborn, and Scikit-learn are next after MERN.",
        progress: 0,
        comingSoon: true,
    },
];

export default function LearningLog() {
    const { dark } = useTheme();

    return (
        <section id="journey" className={`py-24 transition-colors duration-500 ${dark ? "bg-[#0B1121]" : "bg-[#eae8f0]"}`}>
            <div className="max-w-4xl mx-auto px-6">
                <div className="text-center mb-16">
                    <span className="text-electric-light font-semibold text-sm uppercase tracking-widest">
                        Currently Leveling Up
                    </span>
                    <h2 className={`text-4xl sm:text-5xl font-extrabold mt-3 ${dark ? "text-white" : "text-gray-900"}`}>
                        The <span className="gradient-text">Learning Log</span>
                    </h2>
                    <p className={`mt-4 max-w-xl mx-auto ${dark ? "text-gray-400" : "text-gray-500"}`}>
                        Transparency over hype. Here's what I'm actively investing time into right now.
                    </p>
                </div>

                <div className="space-y-6">
                    {learningItems.map((item) => (
                        <div
                            key={item.title}
                            className={`rounded-2xl p-8 border shadow-sm transition-shadow duration-300 ${dark
                                ? "bg-[#1E293B] border-white/5 hover:shadow-electric/5"
                                : "bg-gray-50 border-gray-100 hover:shadow-lg"
                                }`}
                        >
                            <div className="flex items-start justify-between gap-4">
                                <div className="flex-1">
                                    <h3 className={`text-lg font-bold ${dark ? "text-white" : "text-gray-900"}`}>{item.title}</h3>
                                    <p className={`text-sm mt-1 ${dark ? "text-gray-400" : "text-gray-500"}`}>{item.detail}</p>
                                </div>
                                {item.comingSoon ? (
                                    <span className={`px-3 py-1 rounded-full text-xs font-semibold uppercase tracking-wider ${dark ? "bg-violet-500/15 text-violet-300" : "bg-violet-100 text-violet-700"
                                        }`}>
                                        Coming Soon
                                    </span>
                                ) : (
                                    <span className="text-electric-light font-bold text-sm whitespace-nowrap">
                                        {item.progress}%
                                    </span>
                                )}
                            </div>
                            {!item.comingSoon && (
                                <div className={`mt-4 w-full h-2 rounded-full overflow-hidden ${dark ? "bg-white/5" : "bg-gray-200"}`}>
                                    <div
                                        className="h-full bg-gradient-to-r from-electric to-electric-light rounded-full transition-all duration-700"
                                        style={{ width: `${item.progress}%` }}
                                    />
                                </div>
                            )}
                        </div>
                    ))}
                </div>

                <div className="mt-12 text-center">
                    <p className={`italic text-lg ${dark ? "text-gray-500" : "text-gray-400"}`}>
                        "The best developers aren't the ones who know everything —
                        <br className="hidden sm:block" />
                        they're the ones who never stop learning."
                    </p>
                </div>
            </div>
        </section>
    );
}
