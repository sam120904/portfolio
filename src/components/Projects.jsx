import { projects } from "../data/projects";
import ProjectCard from "./ProjectCard";

export default function Projects() {
    return (
        <section id="projects" className="py-24 bg-[#111827]">
            <div className="max-w-6xl mx-auto px-6">
                {/* Section header */}
                <div className="text-center mb-16">
                    <span className="text-electric-light font-semibold text-sm uppercase tracking-widest">
                        Featured Projects
                    </span>
                    <h2 className="text-4xl sm:text-5xl font-extrabold mt-3 text-white">
                        The <span className="gradient-text">Proof</span>
                    </h2>
                    <p className="text-gray-400 mt-4 max-w-xl mx-auto">
                        Real projects, real code, real outcomes. No tutorial copies.
                    </p>
                </div>

                {/* Project grid */}
                <div className="grid md:grid-cols-3 gap-8">
                    {projects.map((p) => (
                        <ProjectCard key={p.title} {...p} />
                    ))}
                </div>
            </div>
        </section>
    );
}
