import { accountPhaseKey } from "@/components/accounts/labels";
import { certificateNo, payoutCertificateNo, payoutsToDate, type CertificateMonth } from "@/lib/analytics";
import type { Account, Payout } from "@/lib/db/types";
import type { Dictionary } from "@/lib/i18n/dictionaries";
import { fill } from "@/lib/i18n/config";
import type { Formatter } from "@/lib/i18n/format";
import { tone } from "@/lib/utils/format";
import { SIGNATORIES, type CertificateProps } from "./certificate";

type Ctx = { t: Dictionary; f: Formatter; account: Account; name: string };

/** Noon UTC keeps a calendar date on the same day in every display timezone. */
const day = (ymd: string) => `${ymd}T12:00:00Z`;
const longDate = (f: Formatter, ymd: string) => f.date(day(ymd), "UTC", f.locale === "sk" ? "d. MMMM yyyy" : "d MMMM yyyy");
const nextMonthStart = (month: string) => {
  const [y, m] = month.split("-").map(Number);
  return m === 12 ? `${y + 1}-01-01` : `${y}-${String(m + 1).padStart(2, "0")}-01`;
};

function common({ t, account, name }: Ctx) {
  const C = t.certificates;
  return {
    heading: C.heading, presentedTo: C.presentedTo, name, numberLabel: C.number, issuedLabel: C.issued, disclaimer: C.disclaimer,
    signatures: SIGNATORIES.map((s) => ({ name: s.name, role: C[s.roleKey] })),
    programme: t.account.phase[accountPhaseKey(account)],
  };
}

export function monthlyCertificateProps(ctx: Ctx, m: CertificateMonth): CertificateProps {
  const { t, f, account } = ctx;
  const C = t.certificates;
  const s = m.summary;
  const cur = account.currency;
  const month = f.date(day(`${m.month}-15`), "UTC", "LLLL yyyy");
  const { programme, ...base } = common(ctx);
  const gain = m.gainPct ? ` · ${C.gain} ${tone(m.gainPct) === "profit" ? "+" : ""}${f.pct(m.gainPct, 2)}` : "";
  return {
    ...base,
    subheading: C.ofMonthly,
    reason: fill(C.reasonMonthly, { month, account: account.name }),
    amount: f.money(s.netPnl, cur, { sign: true }),
    amountTone: tone(s.netPnl) === "loss" ? "loss" : "gold",
    amountCaption: `${C.netResult}${gain}`,
    facts: [
      { label: C.accountSize, value: account.starting_balance ? f.money(account.starting_balance, cur) : "—" },
      { label: C.programme, value: programme },
      { label: C.tradingDays, value: String(m.tradingDays) },
      { label: C.trades, value: String(s.closedTrades) },
      { label: C.winRate, value: f.pct(s.winRate) },
      { label: C.profitFactor, value: s.profitFactorInfinite ? "∞" : f.num(s.profitFactor, 2, 2) },
    ],
    certNo: certificateNo(account.id, m.month),
    issued: longDate(f, nextMonthStart(m.month)),
    sealTop: f.date(day(`${m.month}-15`), "UTC", "LLLL"),
    sealBottom: m.month.slice(0, 4),
  };
}

export function payoutCertificateProps(ctx: Ctx, payout: Payout, accountPayouts: Payout[]): CertificateProps {
  const { t, f, account } = ctx;
  const C = t.certificates;
  const cur = account.currency;
  const { programme, ...base } = common(ctx);
  const ordered = [...accountPayouts].sort((a, b) => `${a.paid_on}|${a.created_at}`.localeCompare(`${b.paid_on}|${b.created_at}`));
  const nth = ordered.findIndex((p) => p.id === payout.id) + 1;
  return {
    ...base,
    subheading: C.ofPayout,
    reason: fill(C.reasonPayout, { account: account.name }),
    amount: f.money(payout.amount, cur),
    amountTone: "gold",
    amountCaption: C.payoutAmount,
    facts: [
      { label: C.accountSize, value: account.starting_balance ? f.money(account.starting_balance, cur) : "—" },
      { label: C.programme, value: programme },
      { label: C.paidOnLabel, value: longDate(f, payout.paid_on) },
      { label: C.payoutNo, value: `#${nth}` },
      { label: C.totalPayouts, value: f.money(payoutsToDate(accountPayouts, payout), cur) },
    ],
    certNo: payoutCertificateNo(payout.id, payout.paid_on),
    issued: longDate(f, payout.paid_on),
    sealTop: C.payoutNo,
    sealBottom: payout.paid_on.slice(0, 4),
  };
}
