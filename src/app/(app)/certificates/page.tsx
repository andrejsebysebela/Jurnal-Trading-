import { formatInTimeZone } from "date-fns-tz";
import { Award, Banknote, Plus, Trash2 } from "lucide-react";
import Link from "next/link";
import { accountPhase } from "@/components/accounts/labels";
import { PayoutDialog } from "@/components/certificates/payout-dialog";
import { ConfirmButton } from "@/components/shared/confirm-button";
import { EmptyState } from "@/components/shared/empty-state";
import { PageHeader } from "@/components/shared/page-header";
import { ProgressBar } from "@/components/shared/progress-bar";
import { Button } from "@/components/ui/button";
import { CERT_MIN_TRADING_DAYS } from "@/lib/analytics";
import { requireUser } from "@/lib/db/session";
import { fill } from "@/lib/i18n/config";
import { getI18n } from "@/lib/i18n/server";
import { cn } from "@/lib/utils/cn";
import { tone, toneClass } from "@/lib/utils/format";
import { deletePayout } from "@/server/actions/payouts";
import { loadCertificates } from "@/server/services/certificate-service";

export async function generateMetadata() {
  return { title: (await getI18n()).t.certificates.title };
}

const tile = "group rounded-[var(--radius-card)] border border-line/70 bg-card p-4 transition-colors hover:border-gold/50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-gold";

export default async function CertificatesPage() {
  const ctx = await requireUser();
  const { t, f } = await getI18n();
  const C = t.certificates;
  const data = await loadCertificates(ctx);
  const days = CERT_MIN_TRADING_DAYS;
  const curMonth = formatInTimeZone(new Date(), ctx.profile.timezone, "yyyy-MM");
  const monthName = (m: string) => f.date(`${m}-15T12:00:00Z`, "UTC", "LLLL yyyy");
  const longDate = (d: string) => f.date(`${d}T12:00:00Z`, "UTC", f.locale === "sk" ? "d. MMMM yyyy" : "d MMMM yyyy");
  const nothingYet = !data.some((d) => d.months.some((m) => m.earned) || d.payouts.length);

  return (
    <>
      <PageHeader title={C.title} description={fill(C.subtitle, { days })} />
      {nothingYet && <EmptyState icon={Award} title={C.empty} description={fill(C.emptyBody, { days })} className="mb-6" />}
      <div className="space-y-8">
        {data.map(({ account, months, payouts }) => {
          const doneNow = Math.min(months.find((m) => m.month === curMonth)?.tradingDays ?? 0, days);
          const earned = months.filter((m) => m.earned);
          return (
            <section key={account.id} aria-labelledby={`acc-${account.id}`} className="rounded-[var(--radius-card)] border border-line/60 bg-sidebar/40 p-4 sm:p-5">
              <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
                <div>
                  <h2 id={`acc-${account.id}`} className="text-base font-semibold">{account.name}</h2>
                  <p className="text-sm text-fg-2">{accountPhase(account, t)}</p>
                </div>
                <div className="w-full max-w-xs">
                  <p className="mb-1 text-xs text-fg-2"><span className="capitalize">{fill(C.inProgress, { month: monthName(curMonth) })}</span>: {fill(C.progress, { done: doneNow, days })}</p>
                  <ProgressBar value={(doneNow / days) * 100} label={fill(C.progress, { done: doneNow, days })} />
                </div>
              </div>

              <h3 className="mb-2 text-sm font-medium text-fg-2">{C.monthly}</h3>
              {earned.length ? (
                <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
                  {earned.map((m) => (
                    <Link key={m.month} href={`/certificates/${account.id}/${m.month}`} className={tile}>
                      <div className="flex items-center justify-between"><p className="font-semibold capitalize">{monthName(m.month)}</p><Award className="size-4 text-gold" aria-hidden /></div>
                      <p className={cn("num mt-2 text-lg font-semibold", toneClass[tone(m.summary.netPnl)])}>{f.money(m.summary.netPnl, account.currency, { sign: true, kpi: true })}</p>
                      <p className="mt-1 text-xs text-fg-2">{C.tradingDays} {m.tradingDays} · {C.winRate} {f.pct(m.summary.winRate)}</p>
                      <p className="mt-3 text-xs font-medium text-gold group-hover:underline">{C.open}</p>
                    </Link>
                  ))}
                </div>
              ) : (
                !nothingYet && <p className="text-sm text-muted">{fill(C.emptyBody, { days })}</p>
              )}

              <div className="mb-2 mt-5 flex items-center justify-between gap-2">
                <h3 className="text-sm font-medium text-fg-2">{C.payouts}</h3>
                <PayoutDialog accountId={account.id} currency={account.currency} trigger={<Button variant="secondary" size="sm"><Plus />{C.recordPayout}</Button>} />
              </div>
              {payouts.length ? (
                <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
                  {payouts.map((p) => (
                    <div key={p.id} className="relative">
                      <Link href={`/certificates/payout/${p.id}`} className={cn(tile, "block")}>
                        <div className="flex items-center justify-between pr-8"><p className="font-semibold">{longDate(p.paid_on)}</p><Banknote className="size-4 text-gold" aria-hidden /></div>
                        <p className="num mt-2 text-lg font-semibold text-gold">{f.money(p.amount, account.currency, { kpi: true })}</p>
                        {p.note && <p className="mt-1 truncate text-xs text-fg-2">{p.note}</p>}
                        <p className="mt-3 text-xs font-medium text-gold group-hover:underline">{C.open}</p>
                      </Link>
                      <ConfirmButton variant="ghost" size="icon" aria-label={C.deletePayout} className="absolute right-2 top-2 size-7"
                        action={deletePayout.bind(null, p.id)} title={C.deletePayout} description={C.deletePayoutBody} success={C.payoutDeleted}>
                        <Trash2 className="size-3.5" />
                      </ConfirmButton>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-sm text-muted">{C.noPayouts}</p>
              )}
            </section>
          );
        })}
      </div>
    </>
  );
}
