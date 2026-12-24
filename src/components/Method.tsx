import { profile } from "../data/profile";
import SectionTitle from "./SectionTitle";

// "Come lavoro": i passi stanno in profile.method. In home è una sezione, in /chi-sono segue la bio.
export default function Method({ variant }: { variant: "home" | "about" }) {
  const isHome = variant === "home";
  return (
    <section id="metodo" className={isHome ? "px-6 py-16 md:px-12" : "mt-16"}>
      <div className="mx-auto max-w-5xl">
        <SectionTitle as="h2">Come lavoro</SectionTitle>
        <p className="-mt-4 mb-10 max-w-3xl text-lg text-text-soft">{profile.methodIntro}</p>
        <ol className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {profile.method.map((step, i) => (
            <li key={step.title} className="rounded-lg border border-line bg-bg-card p-6">
              <span className="text-sm font-medium text-text-soft" aria-hidden>
                {i + 1}
              </span>
              <h3 className="mt-1 font-semibold text-text-main">{step.title}</h3>
              <p className="mt-2 text-text-soft">{step.description}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
