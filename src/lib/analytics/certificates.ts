import { formatInTimeZone } from "date-fns-tz";
import { D, type DecimalString } from "@/lib/engine";
import { summarize } from "./metrics";
import { dayKey } from "./series";
import type { AnalyticsTrade, Summary } from "./types";

/** A month earns a certificate once it is over and the account traded on at least this many days (prop-firm style "minimum trading days"). */
export const CERT_MIN_TRADING_DAYS = 4;

export interface CertificateMonth {
  /** "yyyy-MM" in the profile timezone. */
  month: string;
  tradingDays: number;
  earned: boolean;
  /** Balance at the start of the month (starting balance + earlier realized P&L); null without a starting balance. */
  startBalance: DecimalString | null;
  /** Net result ÷ start balance × 100; null without a positive start balance. */
  gainPct: DecimalString | null;
  summary: Summary;
}

/**
 * Per-month certificate status for ONE account (one currency), newest first.
 * Trades are bucketed by close time in `timeZone`; the current month is included as "in progress" (never earned).
 */
export function certificateMonths(trades: AnalyticsTrade[], startingBalance: string | null, timeZone: string, now: Date = new Date()): CertificateMonth[] {
  const current = formatInTimeZone(now, timeZone, "yyyy-MM");
  const byMonth = new Map<string, AnalyticsTrade[]>();
  for (const t of trades) {
    if (t.status !== "closed" || !t.closedAt) continue;
    const m = formatInTimeZone(t.closedAt, timeZone, "yyyy-MM");
    byMonth.set(m, [...(byMonth.get(m) ?? []), t]);
  }
  let balance = startingBalance ? new D(startingBalance) : null;
  const out: CertificateMonth[] = [];
  for (const month of [...byMonth.keys()].sort()) {
    const monthTrades = byMonth.get(month)!.sort((a, b) => a.closedAt!.localeCompare(b.closedAt!));
    const summary = summarize(monthTrades, { startingBalance: balance?.toString() ?? null });
    const tradingDays = new Set(monthTrades.map((t) => dayKey(t.closedAt!, timeZone))).size;
    out.push({
      month,
      tradingDays,
      earned: month < current && tradingDays >= CERT_MIN_TRADING_DAYS,
      startBalance: balance?.toString() ?? null,
      gainPct: balance?.gt(0) ? new D(summary.netPnl).div(balance).mul(100).toDecimalPlaces(4).toString() : null,
      summary,
    });
    if (balance) balance = balance.plus(summary.netPnl);
  }
  return out.reverse();
}

/** Stable, human-readable certificate number: EL-202611-<first 6 of account id>. */
export const certificateNo = (accountId: string, month: string) => `EL-${month.replace("-", "")}-${accountId.replace(/-/g, "").slice(0, 6).toUpperCase()}`;
