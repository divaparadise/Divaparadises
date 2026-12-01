import Image from "next/image";

import { Parallax } from "@/components/motion/parallax";
import { Reveal } from "@/components/motion/reveal";
import { ButtonLink } from "@/components/ui/button-link";
import { ArrowRightIcon } from "@/components/ui/icons";
import { SectionHeading } from "@/components/ui/section-heading";
import { featuredNovel, sectionCopy } from "@/lib/site-content";

export function FeaturedNovel() {
  return (
    <section
      id="featured-novel"
      className="relative scroll-mt-24 overflow-hidden border-t border-white/5 px-5 py-20 sm:px-8 sm:py-24"
    >
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 -z-10"
        style={{
          background:
            "radial-gradient(circle at 12% 18%, rgba(168,85,247,0.18), transparent 55%), radial-gradient(circle at 88% 82%, rgba(56,189,248,0.10), transparent 55%)",
        }}
      />

      <div className="mx-auto max-w-7xl">
        <Reveal>
          <SectionHeading
            eyebrow={sectionCopy.featuredNovel.eyebrow}
            title={sectionCopy.featuredNovel.title}
            description={sectionCopy.featuredNovel.description}
            action={sectionCopy.featuredNovel.action}
          />
        </Reveal>

        <div className="mt-12 grid items-center gap-12 lg:grid-cols-[minmax(0,320px)_1fr] lg:gap-16">
          <div className="group relative mx-auto w-full max-w-[300px] [perspective:1400px]">
            <Parallax distance={44}>
              <div className="relative aspect-[3/4] overflow-hidden rounded-2xl border border-white/10 bg-ink shadow-[0_35px_90px_-40px_rgba(139,92,246,0.8)] transition duration-500 [transform-style:preserve-3d] group-hover:[transform:rotateY(-9deg)_rotateX(4deg)_translateY(-6px)]">
                <Image
                  src={featuredNovel.cover}
                  alt={`Cover of ${featuredNovel.title}`}
                  fill
                  sizes="(max-width: 1024px) 300px, 320px"
                  className="object-cover"
                />

                <div
                  aria-hidden
                  className="absolute inset-x-0 bottom-0 h-2/3 bg-gradient-to-t from-ink via-ink/50 to-transparent"
                />
                <div
                  aria-hidden
                  className="absolute inset-y-0 left-0 w-2.5 bg-gradient-to-r from-black/70 to-transparent"
                />
                <div
                  aria-hidden
                  className="absolute inset-0 rounded-2xl ring-1 ring-inset ring-white/10"
                />

                <div className="relative flex h-full flex-col justify-between p-6">
                  <span className="text-[9px] uppercase tracking-[0.4em] text-white/70">
                    Diva Novel
                  </span>
                  <div>
                    <p className="text-[10px] uppercase tracking-[0.3em] text-gold">
                      {featuredNovel.author}
                    </p>
                    <h3 className="mt-2 font-serif text-2xl font-semibold leading-tight text-white">
                      {featuredNovel.title}
                    </h3>
                  </div>
                </div>
              </div>
            </Parallax>

            <div
              aria-hidden
              className="absolute -bottom-6 left-1/2 h-10 w-3/4 -translate-x-1/2 rounded-full bg-brand/30 blur-2xl"
            />
          </div>

          <div>
            <h3 className="text-xl font-semibold text-paper sm:text-2xl">
              {featuredNovel.title}
            </h3>
            <p className="mt-1 text-xs uppercase tracking-[0.28em] text-muted">
              by {featuredNovel.author}
            </p>

            <p className="mt-5 max-w-2xl text-sm leading-relaxed text-muted sm:text-base">
              {featuredNovel.description}
            </p>

            <div className="mt-6 flex flex-wrap items-center gap-2 text-[11px]">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-gold/40 bg-gold/10 px-3 py-1 text-gold">
                <span aria-hidden>★</span>
                {featuredNovel.rating.toFixed(1)}
              </span>
              <span className="rounded-full border border-white/10 px-3 py-1 text-muted">
                {featuredNovel.chapters} Chapters
              </span>
              {featuredNovel.genres.map((genre) => (
                <span
                  key={genre}
                  className="rounded-full border border-white/10 px-3 py-1 text-muted"
                >
                  {genre}
                </span>
              ))}
            </div>

            <div className="mt-8">
              <ButtonLink
                href={featuredNovel.cta.href}
                variant="primary"
                size="md"
              >
                {featuredNovel.cta.label}
                <ArrowRightIcon className="size-4 transition group-hover/btn:translate-x-1" />
              </ButtonLink>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
