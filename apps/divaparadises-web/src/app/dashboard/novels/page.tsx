import type { Metadata } from "next";
import { Suspense } from "react";

import {
  SectionFallback,
  SectionPlaceholder,
} from "@/components/dashboard/SectionPlaceholder";

export const metadata: Metadata = {
  title: "Novel Dashboard — DIVAPARADISES",
  description: "จัดการนิยายและฉบับร่างของคุณ",
};

export default function NovelsPage() {
  return (
    <Suspense fallback={<SectionFallback />}>
      <SectionPlaceholder section="novels" />
    </Suspense>
  );
}
