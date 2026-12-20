import { describe, expect, it } from "vitest";
import { getDictionary } from "@/lib/i18n/dictionaries";
import { payoutSchema } from "./schemas";

const s = payoutSchema(getDictionary("en"), "2026-12-20");
const ok = { accountId: "aaaaaaaa-0000-4000-8000-000000000001", amount: "2500", paidOn: "2026-12-01" };

describe("payoutSchema", () => {
  it("accepts amounts with a decimal comma and keeps them as decimal strings", () => {
    expect(s.parse({ ...ok, amount: "2 500,5" }).amount).toBe("2500.5");
  });
  it.each(["0", "0.00", "-5", "1.234", "abc", ""])("rejects amount %j", (amount) => {
    expect(s.safeParse({ ...ok, amount }).success).toBe(false);
  });
  it.each(["2026-12-21", "2026-02-30", "2026-13-01", "12/01/2026"])("rejects date %j", (paidOn) => {
    expect(s.safeParse({ ...ok, paidOn }).success).toBe(false);
  });
  it("accepts today and a leap day", () => {
    expect(s.safeParse({ ...ok, paidOn: "2026-12-20" }).success).toBe(true);
    expect(s.safeParse({ ...ok, paidOn: "2024-02-29" }).success).toBe(true);
  });
});
