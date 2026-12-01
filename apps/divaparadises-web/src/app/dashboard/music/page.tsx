import type { Metadata } from "next";
import { Suspense } from "react";

import {
  SectionFallback,
  SectionPlaceholder,
} from "@/components/dashboard/SectionPlaceholder";

export const metadata: Metadata = {
  title: "Music Dashboard — DIVAPARADISES",
  description: "จัดการเพลงและอัลบั้มของคุณ",
};

export default function MusicPage() {
  return (
    <Suspense fallback={<SectionFallback />}>
      <SectionPlaceholder section="music" />
    </Suspense>
  );
}
