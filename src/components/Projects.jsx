import { useTheme } from "../context/ThemeContext";
import { projects } from "../data/projects";
import ProjectCard from "./ProjectCard";

export default function Projects() {
    const { dark } = useTheme();

    return (
        <section id="projects" className={`py-24 transition-colors duration-500 ${dark ? "bg-[#111827]" : "bg-[#e1dfea]"}`}>
            <div className="max-w-6xl mx-auto px-6">
                <div className="text-center mb-16">
                    <span className="text-electric-light font-semibold text-sm uppercase tracking-widest">
                        Featured Projects
                    </span>
                    <h2 className={`text-4xl sm:text-5xl font-extrabold mt-3 ${dark ? "text-white" : "text-gray-900"}`}>
                        The <span className="gradient-text">Proof</span>
                    </h2>
                    <p className={`mt-4 max-w-xl mx-auto ${dark ? "text-gray-400" : "text-gray-500"}`}>
                        Real projects, real code, real outcomes. No tutorial copies.
                    </p>
                </div>

                <div className="grid md:grid-cols-3 gap-8">
                    {projects.map((p) => (
                        <ProjectCard key={p.title} {...p} />
                    ))}
                </div>
            </div>
        </section>
    );
}
