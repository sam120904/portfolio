export default function ProjectCard({ title, description, tags, status }) {
    return (
        <div className="group relative bg-white rounded-2xl border border-gray-100 overflow-hidden hover:shadow-2xl hover:-translate-y-1 transition-all duration-300">
            {/* Top accent gradient bar */}
            <div className="h-1.5 bg-gradient-to-r from-electric to-violet-500" />

            <div className="p-8">
                {/* Status badge */}
                <span
                    className={`inline-block px-3 py-1 rounded-full text-xs font-semibold uppercase tracking-wider mb-4 ${status === "completed"
                        ? "bg-green-100 text-green-700"
                        : "bg-amber-100 text-amber-700"
                        }`}
                >
                    {status === "completed" ? "Successfully Created ✓" : "In Progress"}
                </span>

                <h3 className="text-xl font-bold text-dark group-hover:text-electric transition-colors duration-300">
                    {title}
                </h3>

                <p className="text-muted mt-3 mb-6 leading-relaxed text-sm">
                    {description}
                </p>

                <div className="flex flex-wrap gap-2">
                    {tags.map((tag) => (
                        <span
                            key={tag}
                            className="bg-tag-bg text-dark/70 px-3 py-1 rounded-lg text-xs font-medium"
                        >
                            {tag}
                        </span>
                    ))}
                </div>
            </div>
        </div>
    );
}
