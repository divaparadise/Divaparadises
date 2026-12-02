import { Footer } from "@/components/layout/footer";
import { Navbar } from "@/components/layout/navbar";
import { AuthSection } from "@/components/sections/auth-section";
import { CinematicBanner } from "@/components/sections/cinematic-banner";
import { FeaturedMusic } from "@/components/sections/featured-music";
import { FeaturedNovel } from "@/components/sections/featured-novel";
import { GiftShowcase } from "@/components/sections/gift-showcase";
import { HeroBanner } from "@/components/sections/hero-banner";
import { NovelShelf } from "@/components/sections/novel-shelf";
import { QuickAccessGrid } from "@/components/sections/quick-access-grid";
import { Statistics } from "@/components/sections/statistics";

export default function HomePage() {
  return (
    <div className="flex min-h-dvh flex-col">
      <Navbar />

      <main className="flex-1">
        <HeroBanner />
        <QuickAccessGrid />
        <NovelShelf />
        <FeaturedNovel />
        <CinematicBanner />
        <FeaturedMusic />
        <GiftShowcase />
        <Statistics />
        <AuthSection />
      </main>

      <Footer />
    </div>
  );
}


