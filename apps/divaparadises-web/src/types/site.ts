/** Types ที่ใช้ร่วมกันในหน้า Homepage — DIVAPARADISES Creative Universe Portal */

export type QuickAccessIconKey = "music" | "novels" | "community" | "wallet";

export type NavLink = {
  label: string;
  href: string;
};

export type AuthLink = {
  label: string;
  href: string;
  emphasis?: boolean;
};

export type ButtonVariant = "primary" | "secondary" | "ghost";

export type HeroAction = {
  label: string;
  href: string;
  variant: ButtonVariant;
};

export type HeroContent = {
  badge: string;
  title: string;
  subtitle: string;
  highlights: string[];
  actions: HeroAction[];
};

export type QuickAccessItem = {
  id: QuickAccessIconKey;
  title: string;
  description: string;
  href: string;
  /** Tailwind gradient classes (พื้นหลังตอน hover) */
  accent: string;
};

export type FeaturedNovelData = {
  title: string;
  author: string;
  genres: string[];
  rating: number;
  chapters: number;
  description: string;
  /** path ของภาพปกใน /public */
  cover: string;
  cta: { label: string; href: string };
};

export type MusicTrack = {
  title: string;
  duration: string;
};

export type FeaturedMusicData = {
  albumTitle: string;
  artist: string;
  year: number;
  tracks: MusicTrack[];
  cta: { label: string; href: string };
};

export type PlatformStat = {
  id: string;
  value: string;
  label: string;
  hint: string;
};

/** การ์ดนิยายบนชั้น (ใช้ภาพปกจาก /public/novel-covers) */
export type NovelCard = {
  id: string;
  title: string;
  author: string;
  genre: string;
  /** path ของภาพปกใน /public */
  cover: string;
  href: string;
  rating: number;
  chapters: number;
};

/** ของขวัญที่ส่งให้ครีเอเตอร์ (ใช้ภาพ 3D จาก /public/gifts) */
export type GiftItem = {
  id: string;
  name: string;
  price: string;
  /** path ของภาพใน /public */
  icon: string;
  /** Tailwind classes สำหรับ glow ตอน hover */
  glow: string;
};

export type FooterLink = {
  label: string;
  href: string;
};

export type SectionCopy = {
  eyebrow: string;
  title: string;
  description: string;
  action?: { label: string; href: string };
};

/** ธีมสีของ Footer */
export type FooterTone = "default" | "iri";

/** รูปแบบ Footer: full = หน้าแรก · compact = footer เล็กของหน้าอื่น */
export type FooterVariant = "full" | "compact";

/** กติกาการแสดง Footer ระดับแพลตฟอร์ม — จับคู่จาก pathname */
export type PlatformFooterRule = {
  /** path ที่ใช้จับคู่ (ค่าเริ่มต้นของแพลตฟอร์มใช้ match: "") */
  match: string;
  /** true = ต้องตรงทั้ง path · ไม่ระบุ = ขึ้นต้นด้วย match ก็ถือว่าตรง */
  exact?: boolean;
  variant: FooterVariant;
  tone: FooterTone;
  /** class เสริม เช่น padding ให้ตรงกับ layout ของหน้านั้น */
  className?: string;
};
