export default function HackathonCard({ title, result, description, tags }) {
    return (
        <div className="bg-[#1E293B] border-l-8 border-electric p-8 shadow-md rounded-r-2xl hover:shadow-2xl hover:shadow-electric/10 hover:-translate-y-1 transition-all duration-300 group">
            <span className="text-electric-light font-bold uppercase tracking-widest text-xs">
                {result}
            </span>
            <h3 className="text-2xl font-extrabold text-white mt-2 group-hover:text-electric-light transition-colors duration-300">
                {title}
            </h3>
            <p className="text-gray-400 mt-3 mb-5 leading-relaxed">{description}</p>
            <div className="flex flex-wrap gap-2">
                {tags.map((tag) => (
                    <span
                        key={tag}
                        className="bg-electric/10 text-electric-light px-3 py-1 rounded-full text-sm font-medium border border-electric/20"
                    >
                        {tag}
                    </span>
                ))}
            </div>
        </div>
    );
}
