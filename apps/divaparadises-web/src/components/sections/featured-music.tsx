import { Parallax } from "@/components/motion/parallax";
import { Reveal } from "@/components/motion/reveal";
import { ButtonLink } from "@/components/ui/button-link";
import { PlayIcon } from "@/components/ui/icons";
import { SectionHeading } from "@/components/ui/section-heading";
import { featuredMusic, sectionCopy } from "@/lib/site-content";

const BAR_HEIGHTS = [18, 28, 14, 34, 22, 30, 16];

export function FeaturedMusic() {
  return (
    <section
      id="featured-music"
      className="relative scroll-mt-24 overflow-hidden border-t border-white/5 px-5 py-20 sm:px-8 sm:py-24"
    >
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 -z-10"
        style={{
          background:
            "radial-gradient(circle at 85% 20%, rgba(244,114,182,0.16), transparent 55%)",
        }}
      />

      <div className="mx-auto max-w-7xl">
        <Reveal>
          <SectionHeading
            eyebrow={sectionCopy.featuredMusic.eyebrow}
            title={sectionCopy.featuredMusic.title}
            description={sectionCopy.featuredMusic.description}
            action={sectionCopy.featuredMusic.action}
          />
        </Reveal>

        <div className="mt-12 grid items-center gap-12 lg:grid-cols-2 lg:gap-16">
          <div className="group relative mx-auto w-full max-w-[420px]">
            <Parallax distance={38}>
              <div className="relative aspect-square overflow-hidden rounded-3xl border border-white/10 bg-gradient-to-br from-fuchsia-600/70 via-violet-700/50 to-ink shadow-[0_35px_100px_-45px_rgba(244,114,182,0.75)]">
                <div
                  aria-hidden
                  className="absolute inset-0"
                  style={{
                    background:
                      "radial-gradient(circle at 30% 22%, rgba(255,255,255,0.35), transparent 45%)",
                  }}
                />

                <div
                  aria-hidden
                  className="absolute left-1/2 top-1/2 size-[64%] -translate-x-1/2 -translate-y-1/2 rounded-full border border-white/10 bg-black/50 [animation-duration:38s] motion-safe:animate-orbit"
                  style={{
                    backgroundImage:
                      "repeating-radial-gradient(circle at center, rgba(255,255,255,0.10) 0 2px, transparent 2px 8px)",
                  }}
                />
                <div
                  aria-hidden
                  className="absolute left-1/2 top-1/2 size-[18%] -translate-x-1/2 -translate-y-1/2 rounded-full border border-white/20 bg-gradient-to-br from-fuchsia-500/60 to-violet-700/60"
                />

                <div className="absolute inset-x-0 bottom-6 flex items-end justify-center gap-1.5">
                  {BAR_HEIGHTS.map((height, index) => (
                    <span
                      key={index}
                      className="w-1.5 origin-bottom rounded-full bg-gold/80 motion-safe:animate-equalize"
                      style={{ height, animationDelay: `${index * 0.12}s` }}
                    />
                  ))}
                </div>

                <div className="absolute inset-x-0 top-0 p-6">
                  <p className="text-[9px] uppercase tracking-[0.4em] text-white/70">
                    Album
                  </p>
                  <p className="mt-2 font-serif text-2xl font-semibold text-white">
                    {featuredMusic.albumTitle}
                  </p>
                </div>
              </div>
            </Parallax>
          </div>

          <div>
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div>
                <p className="text-xs uppercase tracking-[0.28em] text-muted">
                  {featuredMusic.artist}
                </p>
                <h3 className="mt-2 text-xl font-semibold text-paper sm:text-2xl">
                  {featuredMusic.albumTitle}
                </h3>
              </div>
              <span className="rounded-full border border-white/10 px-3 py-1 text-[11px] text-muted">
                {featuredMusic.year}
              </span>
            </div>

            <ol className="mt-6 divide-y divide-white/5 overflow-hidden rounded-2xl border border-white/10 bg-surface/40">
              {featuredMusic.tracks.map((track, index) => (
                <li key={track.title}>
                  <button
                    type="button"
                    className="group flex w-full items-center gap-4 px-4 py-3.5 text-left transition hover:bg-white/5"
                  >
                    <span className="w-5 text-xs text-muted">
                      {String(index + 1).padStart(2, "0")}
                    </span>
                    <span className="grid size-8 place-items-center rounded-full border border-white/10 text-muted transition group-hover:border-gold/50 group-hover:text-gold">
                      <PlayIcon className="size-3" />
                    </span>
                    <span className="min-w-0 flex-1 truncate text-sm text-paper">
                      {track.title}
                    </span>
                    <span className="text-xs text-muted">{track.duration}</span>
                  </button>
                </li>
              ))}
            </ol>

            <div className="mt-8">
              <ButtonLink
                href={featuredMusic.cta.href}
                variant="secondary"
                size="md"
              >
                <PlayIcon className="size-3.5" />
                {featuredMusic.cta.label}
              </ButtonLink>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
