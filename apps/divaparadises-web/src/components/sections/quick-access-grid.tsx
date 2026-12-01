import { Reveal } from "@/components/motion/reveal";
import { QuickAccessCard } from "@/components/ui/quick-access-card";
import { SectionHeading } from "@/components/ui/section-heading";
import { quickAccessItems, sectionCopy } from "@/lib/site-content";

export function QuickAccessGrid() {
  return (
    <section
      id="quick-access"
      className="relative scroll-mt-24 border-t border-white/5 px-5 py-20 sm:px-8 sm:py-24"
    >
      <div className="mx-auto max-w-7xl">
        <Reveal>
          <SectionHeading
            eyebrow={sectionCopy.quickAccess.eyebrow}
            title={sectionCopy.quickAccess.title}
            description={sectionCopy.quickAccess.description}
            align="center"
          />
        </Reveal>

        <div className="mt-12 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {quickAccessItems.map((item, index) => (
            <QuickAccessCard key={item.id} item={item} index={index} />
          ))}
        </div>
      </div>
    </section>
  );
}
