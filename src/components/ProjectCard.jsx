export default function ProjectCard({ title, description, tags, status }) {
    return (
        <div className="group relative bg-[#1E293B] rounded-2xl border border-white/5 overflow-hidden hover:shadow-2xl hover:shadow-electric/10 hover:-translate-y-1 transition-all duration-300">
            {/* Top accent gradient bar */}
            <div className="h-1.5 bg-gradient-to-r from-electric to-violet-500" />

            <div className="p-8">
                {/* Status badge */}
                <span
                    className={`inline-block px-3 py-1 rounded-full text-xs font-semibold uppercase tracking-wider mb-4 ${status === "completed"
                            ? "bg-green-500/15 text-green-400"
                            : "bg-amber-500/15 text-amber-400"
                        }`}
                >
                    {status === "completed" ? "Successfully Created ✓" : "In Progress"}
                </span>

                <h3 className="text-xl font-bold text-white group-hover:text-electric-light transition-colors duration-300">
                    {title}
                </h3>

                <p className="text-gray-400 mt-3 mb-6 leading-relaxed text-sm">
                    {description}
                </p>

                <div className="flex flex-wrap gap-2">
                    {tags.map((tag) => (
                        <span
                            key={tag}
                            className="bg-white/5 text-gray-300 px-3 py-1 rounded-lg text-xs font-medium border border-white/10"
                        >
                            {tag}
                        </span>
                    ))}
                </div>
            </div>
        </div>
    );
}
