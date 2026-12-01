type WalletSummaryProps = {
  walletId: string | null;
  balance: number;
  currency: string;
};

/** Wallet summary — ยอดเงินที่จัดรูปแบบแล้ว + currency + wallet id */
export function WalletSummary({ walletId, balance, currency }: WalletSummaryProps) {
  const formatted = new Intl.NumberFormat("en-US", {
    style: "currency",
    currency,
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(balance);

  return (
    <section
      aria-labelledby="wallet-heading"
      className="relative overflow-hidden rounded-3xl border border-white/10 bg-gradient-to-br from-brand/20 via-surface/60 to-ink p-6"
    >
      <div
        aria-hidden
        className="pointer-events-none absolute -right-10 -top-10 size-32 rounded-full bg-gold/20 blur-3xl"
      />

      <p className="text-[10px] uppercase tracking-[0.4em] text-brand-soft">
        Wallet
      </p>
      <h2 id="wallet-heading" className="mt-2 text-[11px] uppercase tracking-[0.28em] text-muted">
        Current balance
      </h2>

      <p className="mt-3 text-3xl font-semibold tracking-tight text-paper sm:text-4xl">
        {formatted}
      </p>

      <dl className="mt-6 flex flex-wrap gap-x-8 gap-y-3 text-[11px]">
        <div>
          <dt className="uppercase tracking-[0.28em] text-muted">Currency</dt>
          <dd className="mt-1 text-sm text-paper">{currency}</dd>
        </div>
        <div className="min-w-0">
          <dt className="uppercase tracking-[0.28em] text-muted">Wallet ID</dt>
          <dd className="mt-1 truncate font-mono text-xs text-muted" title={walletId ?? undefined}>
            {walletId ?? "—"}
          </dd>
        </div>
      </dl>
    </section>
  );
}
