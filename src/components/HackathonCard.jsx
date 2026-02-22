import { useTheme } from "../context/ThemeContext";

export default function HackathonCard({ title, result, description, tags }) {
    const { dark } = useTheme();

    return (
        <div className={`border-l-8 border-electric p-8 shadow-md rounded-r-2xl hover:shadow-2xl hover:-translate-y-1 transition-all duration-300 group ${dark
                ? "bg-[#1E293B] hover:shadow-electric/10"
                : "bg-white hover:shadow-electric/15"
            }`}>
            <span className="text-electric-light font-bold uppercase tracking-widest text-xs">
                {result}
            </span>
            <h3 className={`text-2xl font-extrabold mt-2 group-hover:text-electric-light transition-colors duration-300 ${dark ? "text-white" : "text-gray-900"
                }`}>
                {title}
            </h3>
            <p className={`mt-3 mb-5 leading-relaxed ${dark ? "text-gray-400" : "text-gray-500"}`}>{description}</p>
            <div className="flex flex-wrap gap-2">
                {tags.map((tag) => (
                    <span
                        key={tag}
                        className={`px-3 py-1 rounded-full text-sm font-medium border ${dark
                                ? "bg-electric/10 text-electric-light border-electric/20"
                                : "bg-electric/5 text-electric border-electric/15"
                            }`}
                    >
                        {tag}
                    </span>
                ))}
            </div>
        </div>
    );
}
