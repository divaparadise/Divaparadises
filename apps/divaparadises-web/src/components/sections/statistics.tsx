import { Parallax } from "@/components/motion/parallax";
import { Reveal } from "@/components/motion/reveal";
import { SectionHeading } from "@/components/ui/section-heading";
import { StatCard } from "@/components/ui/stat-card";
import { platformStats, sectionCopy } from "@/lib/site-content";

export function Statistics() {
  return (
    <section
      id="statistics"
      className="relative scroll-mt-24 overflow-hidden border-t border-white/5 px-5 py-20 sm:px-8 sm:py-24"
    >
      <Parallax
        distance={70}
        className="pointer-events-none absolute inset-0 -z-10"
      >
        <div
          aria-hidden
          className="absolute inset-0"
          style={{
            background:
              "radial-gradient(ellipse 70% 60% at 50% 50%, rgba(168,85,247,0.16), transparent 70%)",
          }}
        />
      </Parallax>

      <div className="mx-auto max-w-7xl">
        <Reveal>
          <SectionHeading
            eyebrow={sectionCopy.statistics.eyebrow}
            title={sectionCopy.statistics.title}
            description={sectionCopy.statistics.description}
            align="center"
          />
        </Reveal>

        <div className="mt-12 grid grid-cols-2 gap-4 lg:grid-cols-4">
          {platformStats.map((stat, index) => (
            <StatCard key={stat.id} stat={stat} index={index} />
          ))}
        </div>

        <p className="mt-8 text-center text-[11px] uppercase tracking-[0.3em] text-muted/60">
          Mock data · for layout preview only
        </p>
      </div>
    </section>
  );
}
