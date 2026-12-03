import { isHttpUrl, toSafeBackgroundUrl } from "@/lib/profile/validation";

/**
 * ส่วนแสดงผลของหน้า /profile (แบบแผนใหม่: Account)
 * ---------------------------------------------------------------------------
 * - presentational ล้วน (ไม่มี hook / state) ใช้ได้ทั้ง Server Component
 * - ฟิลด์ที่ยังไม่มีคอลัมน์ใน Supabase (cover_url, date_of_birth,
 *   date_of_birth_visibility, level, exp, points) แสดงสถานะ "ยังไม่เปิดใช้งาน"
 *   หรือค่าเริ่มต้นเท่านั้น — ไม่ใช้ข้อมูลจำลอง
 */

const CARD_CLASS =
  "rounded-3xl border border-white/10 bg-surface/40 p-6 backdrop-blur";
const LABEL_CLASS = "text-[10px] uppercase tracking-[0.28em] text-muted";
const FIELD_CLASS = "rounded-2xl border border-white/5 bg-white/[0.02] px-4 py-3";
const PILL_CLASS =
  "shrink-0 rounded-full border px-2.5 py-1 text-[10px] uppercase tracking-[0.2em]";

type ProfileCoverProps = {
  displayName: string;
  avatarUrl: string | null;
  coverUrl?: string | null;
};

/**
 * Cover + Avatar
 * - `coverUrl` = ภาพปกจาก Supabase Storage (แสดงด้วย CSS background)
 * - ยังไม่มีภาพปก → แสดงพื้นหลังไล่สีพร้อมป้าย "ยังไม่เปิดใช้งาน"
 * - avatar ใช้เฉพาะ URL ที่ผ่าน validation (กัน CSS injection)
 */
export function ProfileCover({ displayName, avatarUrl, coverUrl = null }: ProfileCoverProps) {
  const safeAvatar = avatarUrl && isHttpUrl(avatarUrl) ? avatarUrl : null;
  const safeCover = coverUrl && isHttpUrl(coverUrl) ? coverUrl : null;
  const initial = displayName.slice(0, 1).toUpperCase();

  return (
    <section aria-label="Cover and avatar" className="relative pb-14 sm:pb-16">
      <div className="relative h-40 w-full overflow-hidden rounded-3xl border border-white/10 bg-gradient-to-br from-brand/50 via-accent/25 to-ink-soft sm:h-52">
        {safeCover ? (
          <span
            aria-hidden
            className="absolute inset-0 bg-cover bg-center"
            style={{ backgroundImage: toSafeBackgroundUrl(safeCover) }}
          />
        ) : (
          <span className="absolute right-4 top-4 rounded-full border border-white/15 bg-ink/60 px-3 py-1 text-[10px] uppercase tracking-[0.25em] text-muted">
            Cover · ยังไม่เปิดใช้งาน
          </span>
        )}
      </div>

      <div
        role="img"
        aria-label={`รูปโปรไฟล์ของ ${displayName}`}
        className="absolute bottom-0 left-6 grid size-24 place-items-center overflow-hidden rounded-3xl border-4 border-ink bg-gradient-to-br from-brand/40 via-accent/25 to-ink-soft text-2xl font-semibold text-paper sm:left-10 sm:size-28"
      >
        {safeAvatar ? (
          <span
            aria-hidden
            className="absolute inset-0 bg-cover bg-center"
            style={{ backgroundImage: toSafeBackgroundUrl(safeAvatar) }}
          />
        ) : (
          <span aria-hidden>{initial}</span>
        )}
      </div>
    </section>
  );
}

type ProfileIdentityProps = {
  displayName: string;
  username: string | null;
  bio: string | null;
  country: string | null;
};

/** Display Name · Username · Country · Bio — ค่าจริงจาก public.profiles */
export function ProfileIdentity({
  displayName,
  username,
  bio,
  country,
}: ProfileIdentityProps) {
  return (
    <section aria-labelledby="profile-identity-heading" className={CARD_CLASS}>
      <p id="profile-identity-heading" className={LABEL_CLASS}>
        Profile
      </p>

      <div className="mt-5 flex flex-col gap-4">
        <div className={FIELD_CLASS}>
          <p className={LABEL_CLASS}>Display Name</p>
          <p className="mt-1 break-words text-xl font-semibold tracking-tight text-paper">
            {displayName}
          </p>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div className={FIELD_CLASS}>
            <p className={LABEL_CLASS}>Username</p>
            <p
              className={`mt-1 break-all text-sm ${
                username ? "text-paper" : "text-muted/70"
              }`}
            >
              {username ? `@${username}` : "ยังไม่ได้ตั้ง username"}
            </p>
          </div>

          <div className={FIELD_CLASS}>
            <p className={LABEL_CLASS}>Country</p>
            <p
              className={`mt-1 break-words text-sm ${
                country ? "text-paper" : "text-muted/70"
              }`}
            >
              {country ?? "ยังไม่ได้ระบุประเทศ"}
            </p>
          </div>
        </div>

        <div className={FIELD_CLASS}>
          <p className={LABEL_CLASS}>Bio</p>
          <p
            className={`mt-1 whitespace-pre-line break-words text-sm leading-relaxed ${
              bio ? "text-paper" : "text-muted/70"
            }`}
          >
            {bio ?? "ยังไม่มี bio"}
          </p>
        </div>
      </div>
    </section>
  );
}

/**
 * Birthday + Privacy Settings
 * ---------------------------------------------------------------------------
 * Supabase ยังไม่มีคอลัมน์ date_of_birth / date_of_birth_visibility
 * → แสดงค่าเริ่มต้นตามสเปก (private) และปิดการแก้ไขไว้จนกว่าระบบรองรับ
 */
export function ProfileBirthdayPrivacy() {
  return (
    <section aria-labelledby="profile-privacy-heading" className={CARD_CLASS}>
      <div className="flex items-start justify-between gap-4">
        <div className="min-w-0">
          <p className={LABEL_CLASS}>Birthday</p>
          <p className="mt-1 text-sm text-muted/70">ยังไม่ได้ตั้งค่าวันเกิด</p>
        </div>
        <span className={`${PILL_CLASS} border-white/15 bg-white/5 text-muted`}>
          Private
        </span>
      </div>

      <div className="mt-6 border-t border-white/5 pt-5">
        <p id="profile-privacy-heading" className={LABEL_CLASS}>
          Privacy Settings
        </p>

        <div
          role="radiogroup"
          aria-labelledby="profile-privacy-heading"
          aria-describedby="profile-privacy-hint"
          className="mt-3 grid grid-cols-2 gap-2"
        >
          <button
            type="button"
            role="radio"
            aria-checked="true"
            disabled
            className="rounded-xl border border-brand/40 bg-brand/10 px-4 py-2.5 text-sm text-paper disabled:cursor-not-allowed"
          >
            Private (ค่าเริ่มต้น)
          </button>
          <button
            type="button"
            role="radio"
            aria-checked="false"
            disabled
            className="rounded-xl border border-white/10 bg-white/[0.03] px-4 py-2.5 text-sm text-muted disabled:cursor-not-allowed"
          >
            Public
          </button>
        </div>

        <p id="profile-privacy-hint" className="mt-3 text-[11px] text-muted/70">
          การแสดงวันเกิดต่อสาธารณะจะเปิดใช้งานเมื่อระบบรองรับ date_of_birth_visibility
        </p>
      </div>
    </section>
  );
}

type ProfileStatsCardProps = {
  level: number;
  exp: number;
  points: number;
  joinedSince: string;
};

/** Level · EXP · Points · Joined DIVAPARADISES — ฟิลด์ที่ระบบจัดการ (อ่านอย่างเดียว) */
export function ProfileStatsCard({
  level,
  exp,
  points,
  joinedSince,
}: ProfileStatsCardProps) {
  const stats = [
    { label: "Level", value: level },
    { label: "EXP", value: exp },
    { label: "Points", value: points },
  ];

  return (
    <section aria-labelledby="profile-stats-heading" className={CARD_CLASS}>
      <p id="profile-stats-heading" className={LABEL_CLASS}>
        Account Stats
      </p>

      <dl className="mt-4 grid grid-cols-3 gap-3">
        {stats.map((item) => (
          <div
            key={item.label}
            className="rounded-2xl border border-white/5 bg-white/[0.02] px-3 py-3 text-center"
          >
            <dt className="text-[10px] uppercase tracking-[0.25em] text-muted">
              {item.label}
            </dt>
            <dd className="mt-1 text-lg font-semibold text-paper">
              {item.value.toLocaleString("en-US")}
            </dd>
          </div>
        ))}
      </dl>

      <div className={`${FIELD_CLASS} mt-4`}>
        <p className={LABEL_CLASS}>Joined DIVAPARADISES</p>
        <p className="mt-1 text-sm text-paper">{joinedSince}</p>
      </div>

      <p className="mt-4 text-[11px] text-muted/70">
        Level / EXP / Points เป็นค่าที่ระบบจัดการ (อ่านอย่างเดียว)
      </p>
    </section>
  );
}
