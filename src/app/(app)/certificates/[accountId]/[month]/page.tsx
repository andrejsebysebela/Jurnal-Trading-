import { addMonths, format, parseISO } from "date-fns";
import { ArrowLeft } from "lucide-react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { accountPhase } from "@/components/accounts/labels";
import { Certificate } from "@/components/certificates/certificate";
import { PrintButton } from "@/components/certificates/print-button";
import { certificateNo } from "@/lib/analytics";
import { requireUser } from "@/lib/db/session";
import { fill } from "@/lib/i18n/config";
import { getI18n } from "@/lib/i18n/server";
import { tone } from "@/lib/utils/format";
import { loadCertificates } from "@/server/services/certificate-service";

type Params = Promise<{ accountId: string; month: string }>;

export async function generateMetadata() {
  return { title: (await getI18n()).t.certificates.heading };
}

export default async function CertificatePage({ params }: { params: Params }) {
  const { accountId, month } = await params;
  if (!/^[0-9a-f-]{36}$/.test(accountId) || !/^\d{4}-(0[1-9]|1[0-2])$/.test(month)) notFound();
  const ctx = await requireUser();
  const { t, f } = await getI18n();
  const C = t.certificates;
  const [entry] = await loadCertificates(ctx, accountId);
  const m = entry?.months.find((x) => x.month === month && x.earned);
  if (!entry || !m) notFound();
  const { account } = entry;
  const cur = account.currency;
  const s = m.summary;
  const first = parseISO(`${month}-01`);
  const monthLabel = format(first, "LLLL yyyy", { locale: f.dfLocale });

  return (
    <>
      <div className="no-print mb-5 flex flex-wrap items-center justify-between gap-3">
        <Link href="/certificates" className="inline-flex items-center gap-1 text-sm text-fg-2 hover:text-fg"><ArrowLeft className="size-4" />{C.back}</Link>
        <PrintButton label={C.print} />
      </div>
      <div className="print-area mx-auto max-w-6xl">
        <Certificate
          heading={C.heading}
          awardedTo={C.awardedTo}
          name={ctx.profile.display_name || ctx.user.email || t.topbar.trader}
          reason={fill(C.reason, { month: monthLabel })}
          accountLabel={C.account}
          account={`${account.name} · ${accountPhase(account, t)}`}
          netLabel={C.netResult}
          net={f.money(s.netPnl, cur, { sign: true })}
          netTone={tone(s.netPnl)}
          gainLabel={C.gain}
          gain={m.gainPct ? `${tone(m.gainPct) === "profit" ? "+" : ""}${f.pct(m.gainPct, 2)}` : null}
          stats={[
            { label: C.trades, value: String(s.closedTrades) },
            { label: C.tradingDays, value: String(m.tradingDays) },
            { label: C.winRate, value: f.pct(s.winRate) },
            { label: C.profitFactor, value: s.profitFactorInfinite ? "∞" : f.num(s.profitFactor, 2, 2) },
            { label: C.avgR, value: f.r(s.avgR) },
            { label: C.maxDrawdown, value: s.maxDrawdownPct ? f.pct(s.maxDrawdownPct, 2) : f.money(s.maxDrawdown, cur) },
            { label: C.bestTrade, value: s.largestWinner ? f.money(s.largestWinner, cur, { sign: true }) : "—" },
          ]}
          issuedLabel={C.issued}
          issued={format(addMonths(first, 1), f.locale === "sk" ? "d. MMMM yyyy" : "d MMMM yyyy", { locale: f.dfLocale })}
          numberLabel={C.number}
          certNo={certificateNo(account.id, month)}
          signature={C.signature}
          note={C.note}
          sealMonth={format(first, "LLLL", { locale: f.dfLocale })}
          sealYear={format(first, "yyyy")}
        />
      </div>
    </>
  );
}
