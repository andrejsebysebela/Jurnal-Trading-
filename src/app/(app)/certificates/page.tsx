import { parseISO, format } from "date-fns";
import { formatInTimeZone } from "date-fns-tz";
import { Award } from "lucide-react";
import Link from "next/link";
import { accountPhase } from "@/components/accounts/labels";
import { EmptyState } from "@/components/shared/empty-state";
import { PageHeader } from "@/components/shared/page-header";
import { ProgressBar } from "@/components/shared/progress-bar";
import { Card } from "@/components/ui/card";
import { CERT_MIN_TRADING_DAYS } from "@/lib/analytics";
import { requireUser } from "@/lib/db/session";
import { fill } from "@/lib/i18n/config";
import { getI18n } from "@/lib/i18n/server";
import { cn } from "@/lib/utils/cn";
import { tone, toneClass } from "@/lib/utils/format";
import { loadCertificates } from "@/server/services/certificate-service";

export async function generateMetadata() {
  return { title: (await getI18n()).t.certificates.title };
}

export default async function CertificatesPage() {
  const ctx = await requireUser();
  const { t, f } = await getI18n();
  const C = t.certificates;
  const data = await loadCertificates(ctx);
  const monthName = (m: string) => format(parseISO(`${m}-01`), "LLLL yyyy", { locale: f.dfLocale });
  const days = CERT_MIN_TRADING_DAYS;
  const curMonth = formatInTimeZone(new Date(), ctx.profile.timezone, "yyyy-MM");
  const anyEarned = data.some((d) => d.months.some((m) => m.earned));

  return (
    <>
      <PageHeader title={C.title} description={fill(C.subtitle, { days })} />
      {!anyEarned && <EmptyState icon={Award} title={C.empty} description={fill(C.emptyBody, { days })} className="mb-6" />}
      <div className="space-y-6">
        {data.map(({ account, months }) => {
          const doneNow = months.find((m) => m.month === curMonth)?.tradingDays ?? 0;
          const earned = months.filter((m) => m.earned);
          return (
            <section key={account.id} aria-labelledby={`acc-${account.id}`}>
              <div className="mb-3 flex flex-wrap items-baseline justify-between gap-2">
                <h2 id={`acc-${account.id}`} className="text-base font-semibold">{account.name} <span className="ml-1 text-sm font-normal text-fg-2">{accountPhase(account, t)}</span></h2>
                <div className="w-full max-w-xs">
                  <p className="mb-1 text-xs text-fg-2"><span className="capitalize">{fill(C.inProgress, { month: monthName(curMonth) })}</span>: {fill(C.progress, { done: Math.min(doneNow, days), days })}</p>
                  <ProgressBar value={(doneNow / days) * 100} label={fill(C.progress, { done: Math.min(doneNow, days), days })} />
                </div>
              </div>
              {earned.length ? (
                <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
                  {earned.map((m) => (
                    <Link key={m.month} href={`/certificates/${account.id}/${m.month}`}
                      className="group rounded-[var(--radius-card)] border border-line/70 bg-card p-4 transition-colors hover:border-gold/50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-gold">
                      <div className="flex items-center justify-between">
                        <p className="font-semibold capitalize">{monthName(m.month)}</p>
                        <Award className="size-4 text-gold" aria-hidden />
                      </div>
                      <p className={cn("num mt-2 text-lg font-semibold", toneClass[tone(m.summary.netPnl)])}>
                        {f.money(m.summary.netPnl, account.currency, { sign: true, kpi: true })}
                      </p>
                      <p className="mt-1 text-xs text-fg-2">{t.stats.winRate} {f.pct(m.summary.winRate)} · {C.tradingDays} {m.tradingDays}</p>
                      <p className="mt-3 text-xs font-medium text-gold group-hover:underline">{C.open}</p>
                    </Link>
                  ))}
                </div>
              ) : (
                <Card className="p-4 text-sm text-fg-2">{fill(C.emptyBody, { days })}</Card>
              )}
            </section>
          );
        })}
      </div>
    </>
  );
}
