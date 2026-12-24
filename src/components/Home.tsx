import { profile } from "../data/profile";

export default function Home() {
  return (
    <section id="home" className="flex min-h-[70vh] items-center px-6 py-24 md:px-12">
      <div className="mx-auto w-full max-w-5xl">
        <h1 className="max-w-3xl text-4xl font-semibold tracking-tight text-text-main md:text-6xl">{profile.name}</h1>
        <p className="mt-4 text-xl font-medium text-skin-text md:text-2xl">{profile.role}</p>
        <p className="mt-6 max-w-2xl text-lg leading-relaxed text-text-soft">{profile.tagline}</p>
        <div className="mt-10 flex flex-wrap gap-4">
          <a href="#portfolio" className="rounded-md bg-skin-fill px-6 py-3 font-medium text-white transition hover:brightness-90">
            Vedi i progetti
          </a>
          <a
            href="#contact"
            className="rounded-md border border-line bg-bg-card px-6 py-3 font-medium text-text-main transition hover:border-skin"
          >
            Contattami
          </a>
        </div>
      </div>
    </section>
  );
}
