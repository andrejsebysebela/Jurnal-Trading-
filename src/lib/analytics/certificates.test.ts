import { describe, expect, it } from "vitest";
import { certificateMonths, certificateNo, payoutCertificateNo, payoutsToDate, type AnalyticsTrade } from "./index";

let n = 0;
const tr = (closedAt: string, netPnl: string): AnalyticsTrade => ({
  id: `c${++n}`, accountId: "a1", symbol: "EURUSD", assetClass: "forex", direction: "long", status: "closed",
  openedAt: closedAt, closedAt, netPnl, grossPnl: netPnl, fees: "0", rMultiple: null, holdingSeconds: 60,
  outcome: netPnl.startsWith("-") ? "loss" : "win", strategyId: null, strategyName: null, session: null,
  tags: [], mistakes: [], ruleCompliant: null, disciplineRating: null,
});

const trades = [
  tr("2024-01-02T10:00:00Z", "100"), tr("2024-01-03T10:00:00Z", "-50"), tr("2024-01-04T10:00:00Z", "200"), tr("2024-01-05T10:00:00Z", "250"),
  tr("2024-01-31T23:30:00Z", "-300"), // 1 Feb 00:30 in Bratislava
  tr("2024-02-02T10:00:00Z", "100"),
  ...["01", "04", "05", "06", "07"].map((d) => tr(`2024-03-${d}T10:00:00Z`, "10")),
  { ...tr("2024-03-08T10:00:00Z", "999"), status: "open" as const, closedAt: null },
];

describe("certificateMonths", () => {
  const months = certificateMonths(trades, "10000", "Europe/Bratislava", new Date("2024-03-10T12:00:00Z"));
  it("buckets by local close month, newest first", () => {
    expect(months.map((m) => [m.month, m.tradingDays, m.earned])).toEqual([["2024-03", 5, false], ["2024-02", 2, false], ["2024-01", 4, true]]);
  });
  it("carries the balance forward and computes gain exactly", () => {
    const [mar, feb, jan] = months;
    expect([jan.startBalance, jan.summary.netPnl, jan.gainPct]).toEqual(["10000", "500", "5"]);
    expect([feb.startBalance, feb.summary.netPnl, feb.gainPct]).toEqual(["10500", "-200", "-1.9048"]);
    expect(mar.startBalance).toBe("10300");
  });
  it("has no balance-based figures without a starting balance", () => {
    expect(certificateMonths(trades, null, "UTC", new Date("2024-03-10T12:00:00Z"))[2].gainPct).toBeNull();
  });
  it("formats the certificate number", () => {
    expect(certificateNo("ab12cd34-0000-0000-0000-000000000000", "2024-01")).toBe("VQ-202401-AB12CD");
    expect(payoutCertificateNo("ff00aa11-0000-0000-0000-000000000000", "2024-02-29")).toBe("VQ-P-20240229-FF00AA");
  });
});

describe("payoutsToDate", () => {
  const p = (id: string, account_id: string, amount: string, paid_on: string, created_at = "2024-01-01T00:00:00Z") => ({ id, account_id, amount, paid_on, created_at });
  const all = [p("1", "a", "1000.10", "2024-01-15"), p("2", "a", "2500.25", "2024-02-15"), p("3", "b", "999", "2024-01-10"),
    p("4", "a", "0.65", "2024-02-15", "2024-02-15T10:00:00Z"), p("5", "a", "400", "2024-03-01")];
  it("sums only this account's payouts up to this one, exactly", () => {
    expect(payoutsToDate(all, all[0])).toBe("1000.1");
    expect(payoutsToDate(all, all[1])).toBe("3500.35"); // same day, created earlier
    expect(payoutsToDate(all, all[3])).toBe("3501");    // 1000.10 + 2500.25 + 0.65
    expect(payoutsToDate(all, all[4])).toBe("3901");
    expect(payoutsToDate(all, all[2])).toBe("999");
  });
});
