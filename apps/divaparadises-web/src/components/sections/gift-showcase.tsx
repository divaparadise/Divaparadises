import Image from "next/image";

import { Parallax } from "@/components/motion/parallax";
import { Reveal } from "@/components/motion/reveal";
import { GiftChip } from "@/components/ui/gift-chip";
import { SectionHeading } from "@/components/ui/section-heading";
import { giftFeatureImage, giftItems, sectionCopy } from "@/lib/site-content";

export function GiftShowcase() {
  return (
    <section
      id="gifts"
      className="relative scroll-mt-24 overflow-hidden border-t border-white/5 px-5 py-20 sm:px-8 sm:py-24"
    >
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 -z-10"
        style={{
          background:
            "radial-gradient(circle at 78% 30%, rgba(245,201,122,0.14), transparent 55%), radial-gradient(circle at 12% 78%, rgba(244,63,94,0.12), transparent 55%)",
        }}
      />

      <div className="mx-auto max-w-7xl">
        <Reveal>
          <SectionHeading
            eyebrow={sectionCopy.gifts.eyebrow}
            title={sectionCopy.gifts.title}
            description={sectionCopy.gifts.description}
            action={sectionCopy.gifts.action}
          />
        </Reveal>

        <div className="mt-12 grid items-center gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,400px)] lg:gap-14">
          <div className="order-2 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:order-1">
            {giftItems.map((gift, index) => (
              <GiftChip key={gift.id} gift={gift} index={index} />
            ))}
          </div>

          <div className="order-1 mx-auto w-full max-w-[400px] lg:order-2">
            <Parallax distance={38}>
              <div className="relative aspect-square overflow-hidden rounded-3xl border border-white/10 shadow-[0_35px_100px_-45px_rgba(244,63,94,0.65)]">
                <Image
                  src={giftFeatureImage}
                  alt="A red dragon guarding a golden gift box"
                  fill
                  sizes="(max-width: 1024px) 90vw, 400px"
                  className="object-cover"
                />
                <div
                  aria-hidden
                  className="absolute inset-0 bg-gradient-to-t from-ink via-ink/10 to-transparent"
                />
                <div className="absolute inset-x-0 bottom-0 p-6">
                  <p className="text-[10px] uppercase tracking-[0.35em] text-gold">
                    Live gift stream
                  </p>
                  <p className="mt-2 text-sm text-paper">
                    Dragon Egg · 1,204 sent today
                  </p>
                </div>
              </div>
            </Parallax>
          </div>
        </div>
      </div>
    </section>
  );
}
