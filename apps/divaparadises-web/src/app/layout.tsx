import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { Analytics } from "@vercel/analytics/next";
import { PlatformFooter } from "@/components/layout/platform-footer";
import { MotionProvider } from "@/components/motion/motion-provider";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "DIVAPARADISES — Creative Universe Platform",
  description:
    "Creative Platform for Music, Novels, Community and Digital Ecosystems.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="flex min-h-full flex-col bg-ink font-sans text-paper antialiased">
        <MotionProvider>
          {/* คอลัมน์กลางของแพลตฟอร์ม — หน้าไหนก็ได้ footer นี้โดยไม่ต้องประกาศเอง */}
          <div className="flex min-h-dvh flex-1 flex-col">
            {children}
            <PlatformFooter />
          </div>
        </MotionProvider>
        {/* Vercel Analytics — เก็บสถิติการเข้าชมบน production */}
        <Analytics />
      </body>
    </html>
  );
}
