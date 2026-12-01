import { isHttpUrl, toSafeBackgroundUrl } from "@/lib/profile/validation";

type ProfileCardProps = {
  displayName: string;
  memberCode: string;
  email: string;
  role: string;
  status: string;
  emailVerified: boolean;
  joinedAt: string;
  /** วันที่แก้โปรไฟล์ล่าสุด (จาก Profile.updatedAt) */
  profileUpdatedAt?: string | null;
  avatarUrl?: string | null;
  country?: string | null;
  bio?: string | null;
};

/** Profile card — ข้อมูลจาก Member + Profile + Role */
export function ProfileCard({
  displayName,
  memberCode,
  email,
  role,
  status,
  emailVerified,
  joinedAt,
  profileUpdatedAt = null,
  avatarUrl = null,
  country = null,
  bio = null,
}: ProfileCardProps) {
  const hasAvatar = Boolean(avatarUrl && isHttpUrl(avatarUrl));

  const rows = [
    { label: "Member Code", value: memberCode },
    { label: "Email", value: email },
    { label: "Role", value: role },
    { label: "Status", value: status },
    { label: "Email Verified", value: emailVerified ? "Verified" : "Not verified" },
    ...(country ? [{ label: "Country", value: country }] : []),
    { label: "Joined", value: joinedAt },
    ...(profileUpdatedAt
      ? [{ label: "Profile Updated", value: profileUpdatedAt }]
      : []),
  ];

  return (
    <section
      aria-labelledby="profile-heading"
      className="rounded-3xl border border-white/10 bg-surface/40 p-6 backdrop-blur"
    >
      <div className="flex items-start gap-4">
        <span
          aria-hidden
          className="relative grid size-14 shrink-0 place-items-center overflow-hidden rounded-2xl border border-white/15 bg-gradient-to-br from-brand/40 via-accent/25 to-transparent text-lg font-semibold text-paper"
        >
          {hasAvatar ? (
            <span
              className="absolute inset-0 bg-cover bg-center"
              style={{ backgroundImage: toSafeBackgroundUrl(avatarUrl as string) }}
            />
          ) : (
            displayName.slice(0, 1).toUpperCase()
          )}
        </span>

        <div className="min-w-0 flex-1">
          <h2
            id="profile-heading"
            className="truncate text-lg font-semibold tracking-tight text-paper"
          >
            {displayName}
          </h2>
          <p className="mt-1 text-[11px] uppercase tracking-[0.3em] text-muted">
            {memberCode}
          </p>
        </div>

        <span
          className={`shrink-0 rounded-full border px-2.5 py-1 text-[10px] uppercase tracking-[0.2em] ${
            emailVerified
              ? "border-emerald-400/40 bg-emerald-400/10 text-emerald-200"
              : "border-amber-400/40 bg-amber-400/10 text-amber-100"
          }`}
        >
          {emailVerified ? "Verified" : "Unverified"}
        </span>
      </div>

      <dl className="mt-6 grid gap-3 sm:grid-cols-2">
        {rows.map((row) => (
          <div
            key={row.label}
            className="rounded-2xl border border-white/5 bg-white/[0.02] px-4 py-3"
          >
            <dt className="text-[10px] uppercase tracking-[0.28em] text-muted">
              {row.label}
            </dt>
            <dd className="mt-1 break-words text-sm text-paper">{row.value}</dd>
          </div>
        ))}
      </dl>

      {bio ? (
        <div className="mt-4 rounded-2xl border border-white/5 bg-white/[0.02] px-4 py-3">
          <p className="text-[10px] uppercase tracking-[0.28em] text-muted">Bio</p>
          <p className="mt-1 line-clamp-3 whitespace-pre-line break-words text-sm leading-relaxed text-paper">
            {bio}
          </p>
        </div>
      ) : null}
    </section>
  );
}
