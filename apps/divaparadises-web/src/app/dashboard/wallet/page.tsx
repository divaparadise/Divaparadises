import type { Metadata } from "next";
import { Suspense } from "react";

import {
  SectionFallback,
  SectionPlaceholder,
} from "@/components/dashboard/SectionPlaceholder";

export const metadata: Metadata = {
  title: "Wallet — DIVAPARADISES",
  description: "กระเป๋าเงินสมาชิก Divaparadises",
};

export default function WalletPage() {
  return (
    <Suspense fallback={<SectionFallback />}>
      <SectionPlaceholder section="wallet" />
    </Suspense>
  );
}
