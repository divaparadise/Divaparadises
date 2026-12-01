import type { Metadata } from "next";
import { Suspense } from "react";

import {
  SectionFallback,
  SectionPlaceholder,
} from "@/components/dashboard/SectionPlaceholder";

export const metadata: Metadata = {
  title: "Settings — DIVAPARADISES",
  description: "ตั้งค่าบัญชีและความปลอดภัย",
};

export default function SettingsPage() {
  return (
    <Suspense fallback={<SectionFallback />}>
      <SectionPlaceholder section="settings" />
    </Suspense>
  );
}
