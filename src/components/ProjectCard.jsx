import { useTheme } from "../context/ThemeContext";

export default function ProjectCard({ title, description, tags, status }) {
    const { dark } = useTheme();

    return (
        <div className={`group relative rounded-2xl border overflow-hidden hover:shadow-2xl hover:-translate-y-1 transition-all duration-300 ${dark
                ? "bg-[#1E293B] border-white/5 hover:shadow-electric/10"
                : "bg-white border-gray-100 hover:shadow-electric/15"
            }`}>
            <div className="h-1.5 bg-gradient-to-r from-electric to-violet-500" />
            <div className="p-8">
                <span
                    className={`inline-block px-3 py-1 rounded-full text-xs font-semibold uppercase tracking-wider mb-4 ${status === "completed"
                            ? dark ? "bg-green-500/15 text-green-400" : "bg-green-100 text-green-700"
                            : dark ? "bg-amber-500/15 text-amber-400" : "bg-amber-100 text-amber-700"
                        }`}
                >
                    {status === "completed" ? "Successfully Created ✓" : "In Progress"}
                </span>

                <h3 className={`text-xl font-bold group-hover:text-electric-light transition-colors duration-300 ${dark ? "text-white" : "text-gray-900"
                    }`}>
                    {title}
                </h3>

                <p className={`mt-3 mb-6 leading-relaxed text-sm ${dark ? "text-gray-400" : "text-gray-500"}`}>
                    {description}
                </p>

                <div className="flex flex-wrap gap-2">
                    {tags.map((tag) => (
                        <span
                            key={tag}
                            className={`px-3 py-1 rounded-lg text-xs font-medium border ${dark
                                    ? "bg-white/5 text-gray-300 border-white/10"
                                    : "bg-gray-50 text-gray-600 border-gray-200"
                                }`}
                        >
                            {tag}
                        </span>
                    ))}
                </div>
            </div>
        </div>
    );
}
