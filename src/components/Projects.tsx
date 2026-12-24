import { ArrowRight } from "lucide-react";
import { Link } from "react-router";
import useProjects from "../hooks/useProjects";
import ProjectCard from "./ProjectCard";
import SectionTitle from "./SectionTitle";

// Progetti in evidenza: anteprima in home e contenuto della pagina /progetti
export default function Projects({ variant }: { variant: "home" | "page" }) {
  const isHome = variant === "home";
  const { projects, pending } = useProjects();
  return (
    <section id="portfolio" className={`px-6 py-16 md:px-12 ${isHome ? "" : "min-h-screen"}`}>
      <div className="mx-auto max-w-5xl">
        <SectionTitle as={isHome ? "h2" : "h1"}>{isHome ? "Progetti in evidenza" : "Progetti"}</SectionTitle>
        {!isHome && (
          <p className="-mt-4 mb-12 max-w-3xl text-lg text-text-soft">
            I miei progetti personali più completi. Quelli con il link si provano dal vivo; negli altri trovi stack, funzionalità e cosa ho imparato.
          </p>
        )}
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3" aria-busy={pending}>
          {(isHome ? projects.slice(0, 6) : projects).map((project) => (
            <ProjectCard key={project.slug} project={project} headingLevel={isHome ? "h3" : "h2"} compact={isHome} pending={pending} />
          ))}
        </div>
        <div className="mt-12 flex flex-wrap gap-4">
          {isHome && (
            <Link
              to="/progetti"
              className="rounded-md border border-line bg-bg-card px-6 py-3 font-medium text-text-main transition hover:border-skin"
            >
              Tutti i progetti
            </Link>
          )}
          <Link
            to="/percorso"
            className="inline-flex items-center gap-2 rounded-md bg-skin-fill px-6 py-3 font-medium text-white transition hover:brightness-90"
          >
            Vedi tutto il mio percorso <ArrowRight className="h-5 w-5" />
          </Link>
        </div>
      </div>
    </section>
  );
}
