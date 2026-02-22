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
    return (
        <section id="journey" className="py-24 bg-[#0B1121]">
            <div className="max-w-4xl mx-auto px-6">
                {/* Section header */}
                <div className="text-center mb-16">
                    <span className="text-electric-light font-semibold text-sm uppercase tracking-widest">
                        Currently Leveling Up
                    </span>
                    <h2 className="text-4xl sm:text-5xl font-extrabold mt-3 text-white">
                        The <span className="gradient-text">Learning Log</span>
                    </h2>
                    <p className="text-gray-400 mt-4 max-w-xl mx-auto">
                        Transparency over hype. Here's what I'm actively investing time into right now.
                    </p>
                </div>

                {/* Learning items */}
                <div className="space-y-6">
                    {learningItems.map((item) => (
                        <div
                            key={item.title}
                            className="bg-[#1E293B] rounded-2xl p-8 border border-white/5 shadow-sm hover:shadow-md hover:shadow-electric/5 transition-shadow duration-300"
                        >
                            <div className="flex items-start justify-between gap-4">
                                <div className="flex-1">
                                    <h3 className="text-lg font-bold text-white">{item.title}</h3>
                                    <p className="text-gray-400 text-sm mt-1">{item.detail}</p>
                                </div>
                                {item.comingSoon ? (
                                    <span className="px-3 py-1 rounded-full bg-violet-500/15 text-violet-300 text-xs font-semibold uppercase tracking-wider">
                                        Coming Soon
                                    </span>
                                ) : (
                                    <span className="text-electric-light font-bold text-sm whitespace-nowrap">
                                        {item.progress}%
                                    </span>
                                )}
                            </div>
                            {!item.comingSoon && (
                                <div className="mt-4 w-full h-2 bg-white/5 rounded-full overflow-hidden">
                                    <div
                                        className="h-full bg-gradient-to-r from-electric to-electric-light rounded-full transition-all duration-700"
                                        style={{ width: `${item.progress}%` }}
                                    />
                                </div>
                            )}
                        </div>
                    ))}
                </div>

                {/* Quote */}
                <div className="mt-12 text-center">
                    <p className="text-gray-500 italic text-lg">
                        "The best developers aren't the ones who know everything —
                        <br className="hidden sm:block" />
                        they're the ones who never stop learning."
                    </p>
                </div>
            </div>
        </section>
    );
}
