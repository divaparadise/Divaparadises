import { Reveal } from "@/components/motion/reveal";
import { NovelCoverCard } from "@/components/ui/novel-cover-card";
import { SectionHeading } from "@/components/ui/section-heading";
import { novelShelf, sectionCopy } from "@/lib/site-content";

export function NovelShelf() {
  return (
    <section
      id="novel-shelf"
      className="relative scroll-mt-24 overflow-hidden border-t border-white/5 px-5 py-20 sm:px-8 sm:py-24"
    >
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 -z-10"
        style={{
          background:
            "radial-gradient(ellipse 55% 45% at 88% 8%, rgba(168,85,247,0.16), transparent 65%), radial-gradient(ellipse 45% 40% at 6% 92%, rgba(244,114,182,0.12), transparent 65%)",
        }}
      />

      <div className="mx-auto max-w-7xl">
        <Reveal>
          <SectionHeading
            eyebrow={sectionCopy.novelShelf.eyebrow}
            title={sectionCopy.novelShelf.title}
            description={sectionCopy.novelShelf.description}
            action={sectionCopy.novelShelf.action}
          />
        </Reveal>

        <div className="mt-12 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
          {novelShelf.map((novel, index) => (
            <NovelCoverCard key={novel.id} novel={novel} index={index} />
          ))}
        </div>
      </div>
    </section>
  );
}
