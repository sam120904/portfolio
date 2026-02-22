export default function HackathonCard({ title, result, description, tags }) {
    return (
        <div className="bg-white border-l-8 border-electric p-8 shadow-md rounded-r-2xl hover:shadow-2xl hover:-translate-y-1 transition-all duration-300 group">
            <span className="text-electric font-bold uppercase tracking-widest text-xs">
                {result}
            </span>
            <h3 className="text-2xl font-extrabold text-dark mt-2 group-hover:text-electric transition-colors duration-300">
                {title}
            </h3>
            <p className="text-muted mt-3 mb-5 leading-relaxed">{description}</p>
            <div className="flex flex-wrap gap-2">
                {tags.map((tag) => (
                    <span
                        key={tag}
                        className="bg-tag-bg text-electric px-3 py-1 rounded-full text-sm font-medium border border-electric/20"
                    >
                        {tag}
                    </span>
                ))}
            </div>
        </div>
    );
}
