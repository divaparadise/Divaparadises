import Image from "next/image";

import { Parallax } from "@/components/motion/parallax";
import { Reveal } from "@/components/motion/reveal";
import { ButtonLink } from "@/components/ui/button-link";
import { ArrowRightIcon, PlayIcon } from "@/components/ui/icons";
import { cinematicBanner } from "@/lib/site-content";

/** แบนเนอร์ภาพยนตร์เต็มจอ — ภาพ scene-02 จาก /public/gifts + parallax */
export function CinematicBanner() {
  return (
    <section
      id="cinematic"
      className="relative isolate scroll-mt-24 overflow-hidden border-t border-white/5"
    >
      <div aria-hidden className="absolute inset-0 -z-10">
        <Parallax mode="page" distance={80} className="absolute inset-0 scale-110">
          <Image
            src={cinematicBanner.image}
            alt=""
            fill
            sizes="(max-width: 1024px) 100vw, 1280px"
            quality={72}
            className="object-cover object-center"
          />
        </Parallax>

        <div className="absolute inset-0 bg-gradient-to-r from-ink via-ink/85 to-ink/25" />
        <div className="absolute inset-0 bg-gradient-to-t from-ink via-transparent to-ink/70" />
      </div>

      <div className="mx-auto flex min-h-[72svh] max-w-7xl flex-col justify-center px-5 py-24 sm:px-8">
        <Reveal className="max-w-xl">
          <span className="inline-flex items-center gap-3 text-[10px] font-medium uppercase tracking-[0.4em] text-brand-soft">
            <span className="h-px w-8 bg-gradient-to-r from-transparent to-gold" />
            {cinematicBanner.eyebrow}
          </span>

          <h2 className="mt-5 text-balance text-3xl font-semibold tracking-tight text-paper sm:text-4xl lg:text-5xl">
            {cinematicBanner.title}
          </h2>

          <p className="mt-5 max-w-lg text-sm leading-relaxed text-muted sm:text-base">
            {cinematicBanner.description}
          </p>

          <div className="mt-9 flex flex-col gap-3 sm:flex-row sm:items-center">
            <ButtonLink
              href={cinematicBanner.primaryCta.href}
              variant="primary"
              size="lg"
              className="w-full sm:w-auto"
            >
              {cinematicBanner.primaryCta.label}
              <ArrowRightIcon className="size-4 transition group-hover/btn:translate-x-1" />
            </ButtonLink>

            <ButtonLink
              href={cinematicBanner.secondaryCta.href}
              variant="secondary"
              size="lg"
              className="w-full sm:w-auto"
            >
              <PlayIcon className="size-3.5" />
              {cinematicBanner.secondaryCta.label}
            </ButtonLink>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
