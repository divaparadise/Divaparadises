import type {
  AuthLink,
  FeaturedMusicData,
  FeaturedNovelData,
  FooterLink,
  GiftItem,
  HeroContent,
  NavLink,
  NovelCard,
  PlatformFooterRule,
  PlatformStat,
  QuickAccessItem,
  SectionCopy,
} from "@/types/site";

export const SITE_NAME = "DIVAPARADISES";
export const SITE_TAGLINE = "Creative Universe Platform";

/**
 * ป้ายบทบาทของผู้ใช้บน UI — DIVAPARADISES ใช้ "Account" สำหรับ Authentication Identity
 * (แบบแผนใหม่: Account / User / Profile — สอดคล้องกับฟิลด์ `account_name` และหน้า register)
 */
export const ACCOUNT_ROLE_LABEL = "Account";

/**
 * ปีลิขสิทธิ์ — ใช้ค่าคงที่เพราะหน้า Homepage ถูก prerender แบบ static
 * (Cache Components ของ Next 16 ไม่อนุญาตให้อ่านเวลาปัจจุบันตอน prerender)
 */
export const COPYRIGHT_YEAR = 2026;

/** เจ้าของลิขสิทธิ์ — แสดงในบรรทัดลิขสิทธิ์ของ Footer */
export const COPYRIGHT_HOLDER = "Sonya'z Grace Divaparadise";

/** ชื่อค่ายเพลง/เรคคอร์ด — แสดงเป็นป้าย (badge) ใน Footer */
export const RECORDS_LABEL = "Divaparadises Records";

/** คำอธิบายแบรนด์ใน Footer — แสดงเฉพาะ variant "full" (หน้าแรก) */
export const FOOTER_DESCRIPTION =
  "Music, novels, community and digital ecosystems — one creative universe for creators and fans.";

/** เครดิตเทคโนโลยีบรรทัดล่างสุด — แสดงเฉพาะ variant "full" (หน้าแรก) */
export const FOOTER_CREDIT = "Built with Next.js · Tailwind CSS";

export const navLinks: NavLink[] = [
  { label: "Home", href: "#top" },
  { label: "Novels", href: "#novel-shelf" },
  { label: "Music", href: "#featured-music" },
  { label: "Community", href: "#quick-access" },
  { label: "About", href: "#statistics" },
];

export const authLinks: AuthLink[] = [
  { label: "Login", href: "/auth/login" },
  { label: "Register", href: "/register", emphasis: true },
];

export const heroContent: HeroContent = {
  badge: "Creative Universe Platform",
  title: "DIVAPARADISES",
  subtitle:
    "Creative Platform for Music, Novels, Community and Digital Ecosystems",
  highlights: ["Music", "Novels", "Community", "Digital Ecosystem"],
  actions: [
    { label: "Explore Universe", href: "#quick-access", variant: "primary" },
    { label: "Join Now", href: "/register", variant: "secondary" },
  ],
};

export const quickAccessItems: QuickAccessItem[] = [
  {
    id: "music",
    title: "Music",
    description:
      "Stream original tracks and albums from creators across the universe.",
    href: "#featured-music",
    accent: "from-fuchsia-500/25 via-violet-500/10 to-transparent",
  },
  {
    id: "novels",
    title: "Novels",
    description:
      "Dive into serialised fiction — cosmic fantasy, romance and everything between.",
    href: "#featured-novel",
    accent: "from-violet-500/25 via-indigo-500/10 to-transparent",
  },
  {
    id: "community",
    title: "Community",
    description:
      "Meet readers, listeners and creators in live rooms and discussion halls.",
    href: "#statistics",
    accent: "from-rose-500/25 via-pink-500/10 to-transparent",
  },
  {
    id: "wallet",
    title: "Wallet",
    description:
      "One balance for unlocks, subscriptions and supporting the creators you love.",
    href: "#statistics",
    accent: "from-amber-400/25 via-orange-500/10 to-transparent",
  },
];

export const featuredNovel: FeaturedNovelData = {
  title: "The Last Diva of the Multiverse",
  author: "Divaparadise",
  genres: ["Cosmic Fantasy", "Romance"],
  rating: 4.9,
  chapters: 128,
  description:
    "Seven gates open above the city and every story ever written starts bleeding into the sky. Aria, the last songstress of the old world, has one night to choose which universe survives — and which one she is willing to let go.",
  cover: "/novel-covers/dragon-01.jpg",
  cta: { label: "Read Chapter 1", href: "#featured-novel" },
};

export const featuredMusic: FeaturedMusicData = {
  albumTitle: "Neon Dynasty",
  artist: "Sonya Grace",
  year: 2026,
  tracks: [
    { title: "Neon Dynasty", duration: "3:42" },
    { title: "Starlit Kingdom", duration: "4:05" },
    { title: "Glass Horizon", duration: "3:18" },
  ],
  cta: { label: "Play Album", href: "#featured-music" },
};

export const platformStats: PlatformStat[] = [
  { id: "users", value: "1.2M+", label: "Users", hint: "Creators & readers" },
  { id: "songs", value: "480K+", label: "Songs", hint: "Streaming library" },
  { id: "novels", value: "18K+", label: "Novels", hint: "Published stories" },
  {
    id: "transactions",
    value: "9.6M+",
    label: "Transactions",
    hint: "Wallet activity",
  },
];

/** ปกนิยายบนชั้น — ภาพจาก /public/novel-covers */
export const novelShelf: NovelCard[] = [
  {
    id: "dragon-01",
    title: "The Last Diva of the Multiverse",
    author: "Divaparadise",
    genre: "Cosmic Fantasy",
    cover: "/novel-covers/dragon-01.jpg",
    href: "#featured-novel",
    rating: 4.9,
    chapters: 128,
  },
  {
    id: "naga-girl-01",
    title: "Naga of the Sakura Pond",
    author: "Maliwan Ink",
    genre: "Romance",
    cover: "/novel-covers/naga-girl-01.jpg",
    href: "#novel-shelf",
    rating: 4.8,
    chapters: 96,
  },
  {
    id: "ai-girl-01",
    title: "Synthetic Heartbeat",
    author: "K. Vela",
    genre: "Sci-Fi",
    cover: "/novel-covers/ai-girl-01.jpg",
    href: "#novel-shelf",
    rating: 4.7,
    chapters: 74,
  },
  {
    id: "timecafe-01",
    title: "Timecafe: Yesterday Blend",
    author: "Niran Blue",
    genre: "Slice of Life",
    cover: "/novel-covers/timecafe-01.jpg",
    href: "#novel-shelf",
    rating: 4.6,
    chapters: 61,
  },
  {
    id: "ghost-chef-01",
    title: "The Ghost Chef's Midnight Menu",
    author: "Ploy S.",
    genre: "Supernatural",
    cover: "/novel-covers/ghost-chef-01.jpg",
    href: "#novel-shelf",
    rating: 4.5,
    chapters: 52,
  },
  {
    id: "cat-01",
    title: "Nine Lives of the Moon Cat",
    author: "Dao Dao",
    genre: "Fantasy",
    cover: "/novel-covers/cat-01.jpg",
    href: "#novel-shelf",
    rating: 4.8,
    chapters: 88,
  },
  {
    id: "robot-01",
    title: "Rust & Stardust",
    author: "Unit-9",
    genre: "Mecha",
    cover: "/novel-covers/robot-01.jpg",
    href: "#novel-shelf",
    rating: 4.4,
    chapters: 47,
  },
  {
    id: "star-video-01",
    title: "Signal from Andromeda",
    author: "Aria Nova",
    genre: "Space Opera",
    cover: "/novel-covers/star-video-01.jpg",
    href: "#novel-shelf",
    rating: 4.7,
    chapters: 112,
  },
];

/** ของขวัญ 6 แบบ — ภาพ 3D จาก /public/gifts */
export const giftItems: GiftItem[] = [
  {
    id: "crown",
    name: "Royal Crown",
    price: "250",
    icon: "/gifts/crown-3d.jpg",
    glow: "group-hover:shadow-[0_25px_60px_-25px_rgba(245,201,122,0.85)]",
  },
  {
    id: "dragon",
    name: "Dragon Egg",
    price: "500",
    icon: "/gifts/dragon-3d.jpg",
    glow: "group-hover:shadow-[0_25px_60px_-25px_rgba(244,63,94,0.8)]",
  },
  {
    id: "fairy",
    name: "Pixie Dust",
    price: "120",
    icon: "/gifts/fairy-3d.jpg",
    glow: "group-hover:shadow-[0_25px_60px_-25px_rgba(168,85,247,0.8)]",
  },
  {
    id: "flower",
    name: "Moon Blossom",
    price: "60",
    icon: "/gifts/flower-3d.jpg",
    glow: "group-hover:shadow-[0_25px_60px_-25px_rgba(244,114,182,0.8)]",
  },
  {
    id: "heart",
    name: "Diva Heart",
    price: "90",
    icon: "/gifts/heart-3d.jpg",
    glow: "group-hover:shadow-[0_25px_60px_-25px_rgba(236,72,153,0.8)]",
  },
  {
    id: "star",
    name: "Falling Star",
    price: "180",
    icon: "/gifts/star-3d.jpg",
    glow: "group-hover:shadow-[0_25px_60px_-25px_rgba(56,189,248,0.8)]",
  },
];

/** Cinematic banner — ภาพ scene-02 จาก /public/gifts */
export const cinematicBanner = {
  eyebrow: "Now streaming",
  title: "Enter the burning sky",
  description:
    "When seven gates open above the temple city, one songstress holds the last key to the multiverse — and one night to choose which world survives.",
  image: "/gifts/scene-02.jpg",
  primaryCta: { label: "Start reading", href: "#featured-novel" },
  secondaryCta: { label: "Listen to the album", href: "#featured-music" },
};

/** ภาพหลักของ section ของขวัญ */
export const giftFeatureImage = "/gifts/scene-01.jpg";

export const footerLinks: FooterLink[] = [
  { label: "About", href: "/#statistics" },
  { label: "Support", href: "/support" },
  { label: "Privacy Policy", href: "/privacy" },
  { label: "Terms of Service", href: "/terms" },
];

/**
 * แม่แบบ Footer ระดับแพลตฟอร์ม — จับคู่ pathname → รูปแบบ / ธีม / ระยะขอบ
 * ---------------------------------------------------------------------------
 * ใช้โดย <PlatformFooter /> ที่ mount ครั้งเดียวใน `src/app/layout.tsx`
 * เรียงจากเฉพาะเจาะจง → ทั่วไป (rule แรกที่ตรงจะถูกใช้)
 * เพิ่มหน้าใหม่ที่ไม่ต้องใช้ค่าเริ่มต้น ให้เพิ่ม rule ที่นี่ที่เดียว
 */
export const platformFooterRules: PlatformFooterRule[] = [
  // หน้าแรก — footer แบบเต็ม
  { match: "/", exact: true, variant: "full", tone: "default" },
  // กลุ่มหน้า auth — ธีม Iridescent Fantasy
  { match: "/auth", variant: "compact", tone: "iri" },
  // หลังบ้านสมาชิก — เยื้องขวาของ sidebar (md: rail 80px · lg: 256px)
  {
    match: "/dashboard",
    variant: "compact",
    tone: "default",
    className: "px-4 sm:px-6 md:pl-20 lg:pl-64 lg:pr-10",
  },
  {
    match: "/profile",
    exact: true,
    variant: "compact",
    tone: "default",
    className: "px-4 sm:px-6 md:pl-20 lg:pl-64 lg:pr-10",
  },
];

/** ค่าเริ่มต้นของแพลตฟอร์ม เมื่อไม่มี rule ไหนตรง */
export const platformFooterDefault: PlatformFooterRule = {
  match: "",
  variant: "compact",
  tone: "default",
};

export const sectionCopy: {
  quickAccess: SectionCopy;
  novelShelf: SectionCopy;
  featuredNovel: SectionCopy;
  featuredMusic: SectionCopy;
  gifts: SectionCopy;
  statistics: SectionCopy;
} = {
  quickAccess: {
    eyebrow: "Quick Access",
    title: "Enter the universe",
    description:
      "Four doors into the platform — pick a world and start exploring.",
  },
  novelShelf: {
    eyebrow: "Novel Shelf",
    title: "Fresh chapters, every day",
    description:
      "Hand-picked serials from the Diva Novel library — tap a cover to jump straight into chapter one.",
    action: { label: "All novels", href: "#novel-shelf" },
  },
  featuredNovel: {
    eyebrow: "Featured Novel",
    title: "This week in fiction",
    description:
      "A hand-picked story from the Diva Novel library, updated every week.",
    action: { label: "All novels", href: "#quick-access" },
  },
  featuredMusic: {
    eyebrow: "Featured Music",
    title: "On repeat right now",
    description: "The album the community cannot stop streaming this week.",
    action: { label: "All music", href: "#quick-access" },
  },
  gifts: {
    eyebrow: "Gifts",
    title: "Light up your favourite creator",
    description:
      "Send a 3D gift to a writer or artist — it appears live in their stream and unlocks badges for you.",
    action: { label: "Gift store", href: "#gifts" },
  },
  statistics: {
    eyebrow: "Platform Statistics",
    title: "The universe by numbers",
    description:
      "A live-feeling snapshot of the platform. Values are mock data for layout preview.",
  },
};
