import { z } from "zod";
import type { Dictionary } from "@/lib/i18n/dictionaries";
import { RECIPE_CATEGORIES } from "@/lib/recipes";

const DEC = /^-?(\d+\.?\d*|\.\d+)$/;
const POS_DEC = /^(\d+\.?\d*|\.\d+)$/;

/** Trim; accept a decimal comma ("12,5") as typed by Slovak users; "" → null. */
const normDec = (v: unknown) => {
  if (typeof v !== "string") return v;
  const s = v.trim().replace(/\s/g, "").replace(",", ".");
  return s === "" ? null : s;
};
const emptyToNull = (v: unknown) => (typeof v === "string" ? (v.trim() === "" ? null : v.trim()) : v);
const isZero = (v: string) => /^0*\.?0*$/.test(v);

/** "YYYY-MM-DDTHH:mm[:ss]" in the user's timezone (datetime-local input). */
export const LOCAL_DT = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}(:\d{2}(\.\d{1,3})?)?$/;

export function simpleTradeSchema(t: Dictionary) {
  const e = t.trade.errors;
  return z
    .object({
      id: z.preprocess(emptyToNull, z.string().uuid().nullable()).optional(),
      accountId: z.string({ error: e.account }).uuid(e.account),
      symbol: z.string().trim().min(1, e.pair).max(32, e.pair).transform((s) => s.toUpperCase()).refine((s) => /^[A-Z0-9._/:!-]+$/.test(s), e.pair),
      direction: z.enum(["long", "short"]),
      openedAt: z.string().regex(LOCAL_DT, e.date),
      closedAt: z.string().regex(LOCAL_DT, e.date),
      risk: z.preprocess(normDec, z.string({ error: e.risk }).regex(POS_DEC, e.risk).refine((v) => !isZero(v), e.risk)),
      result: z.preprocess(normDec, z.string({ error: e.result }).regex(DEC, e.result)),
      plannedRR: z.preprocess(normDec, z.string().regex(POS_DEC, e.rr).refine((v) => !isZero(v), e.rr).nullable()).optional(),
      emotion: z.preprocess(emptyToNull, z.string().max(48, e.tooLong).nullable()).optional(),
      psychology: z.preprocess(emptyToNull, z.string().max(5000, e.tooLong).nullable()).optional(),
      notes: z.preprocess(emptyToNull, z.string().max(20000, e.tooLong).nullable()).optional(),
      tradingviewUrl: z.preprocess(
        emptyToNull,
        z.string().max(500, e.tooLong).refine((u) => {
          try {
            const url = new URL(u);
            return url.protocol === "https:" && (url.hostname === "tradingview.com" || url.hostname.endsWith(".tradingview.com"));
          } catch {
            return false;
          }
        }, e.tradingview).nullable(),
      ).optional(),
    })
    .refine((v) => v.closedAt >= v.openedAt, { message: e.closeBeforeOpen, path: ["closedAt"] });
}
export type SimpleTradeInput = z.input<ReturnType<typeof simpleTradeSchema>>;
export type SimpleTradeData = z.output<ReturnType<typeof simpleTradeSchema>>;

export function accountSchema(t: Dictionary) {
  const e = t.accounts.errors;
  const optAmount = z.preprocess(normDec, z.string().regex(POS_DEC, e.amount).refine((v) => !isZero(v), e.amount).nullable()).optional();
  return z
    .object({
      id: z.preprocess(emptyToNull, z.string().uuid().nullable()).optional(),
      name: z.string().trim().min(1, e.name).max(80),
      kind: z.enum(["prop", "personal"]),
      phase: z.enum(["challenge", "verification", "funded", "live", "demo"]),
      propFirm: z.preprocess(emptyToNull, z.string().max(80).nullable()).optional(),
      currency: z.string().trim().toUpperCase().regex(/^[A-Z]{3}$/, e.currency),
      startingBalance: z.preprocess(normDec, z.string().regex(POS_DEC, e.nonNegative).nullable()).optional(),
      profitTarget: optAmount,
      maxDailyLoss: optAmount,
      maxTotalDrawdown: optAmount,
      drawdownType: z.enum(["static", "trailing"]).default("static"),
      isActive: z.boolean().default(true),
    })
    .transform((v) => ({
      ...v,
      // keep phase consistent with the kind
      phase: v.kind === "prop" ? (["challenge", "verification", "funded"].includes(v.phase) ? v.phase : "challenge") : (v.phase === "demo" ? "demo" : "live"),
    }));
}
export type AccountFormInput = z.input<ReturnType<typeof accountSchema>>;

export function profileSchema(t: Dictionary) {
  return z.object({
    displayName: z.preprocess(emptyToNull, z.string().max(80).nullable()).optional(),
    timezone: z.string().refine((tz) => { try { Intl.DateTimeFormat("en-US", { timeZone: tz }); return true; } catch { return false; } }, t.settings.unknownTimezone),
    baseCurrency: z.string().trim().toUpperCase().regex(/^[A-Z]{3}$/, t.accounts.errors.currency),
  });
}

/** A payout: positive amount with at most 2 decimals (numeric(20,2)), a real calendar date not after `today` ("yyyy-MM-dd"). */
export function payoutSchema(t: Dictionary, today: string) {
  const e = t.certificates.errors;
  return z.object({
    accountId: z.string({ error: e.account }).uuid(e.account),
    amount: z.preprocess(normDec, z.string({ error: e.amount }).regex(/^\d{1,18}(\.\d{1,2})?$/, e.amount).refine((v) => !isZero(v), e.amount)),
    paidOn: z.string({ error: e.date }).regex(/^\d{4}-\d{2}-\d{2}$/, e.date)
      .refine((d) => !Number.isNaN(Date.parse(`${d}T00:00:00Z`)) && new Date(`${d}T00:00:00Z`).toISOString().startsWith(d), e.date)
      .refine((d) => d <= today, e.date),
    note: z.preprocess(emptyToNull, z.string().max(500, t.trade.errors.tooLong).nullable()).optional(),
  });
}
export type PayoutInput = z.input<ReturnType<typeof payoutSchema>>;

const isDay = (d: string) => /^\d{4}-\d{2}-\d{2}$/.test(d) && new Date(`${d}T00:00:00Z`).toISOString().startsWith(d);

export function daySchema(t: Dictionary) {
  return z.string({ error: t.recipes.errors.day }).refine(isDay, t.recipes.errors.day);
}

export function recipeSchema(t: Dictionary) {
  const e = t.recipes.errors;
  const opt = (max: number) => z.preprocess(emptyToNull, z.string().max(max, t.trade.errors.tooLong).nullable()).optional();
  return z.object({
    id: z.preprocess(emptyToNull, z.string().uuid().nullable()).optional(),
    title: z.string({ error: e.title }).trim().min(1, e.title).max(200, e.title),
    category: z.enum(RECIPE_CATEGORIES, { error: e.category }),
    servings: z.preprocess((v) => (v === "" || v == null ? null : Number(v)), z.number().int().min(1).max(100).nullable()).optional(),
    ingredients: z.array(z.object({
      name: z.string({ error: e.ingredient }).trim().min(1, e.ingredient).max(200, t.trade.errors.tooLong),
      quantity: z.preprocess((v) => emptyToNull(normDec(v)), z.string().regex(/^\d{1,9}(\.\d{1,3})?$/, e.quantity).refine((v) => !isZero(v), e.quantity).nullable()),
      unit: z.preprocess(emptyToNull, z.string().max(20, t.trade.errors.tooLong).nullable()),
    })).max(60, e.tooMany),
    steps: z.string().max(20000, t.trade.errors.tooLong).transform((s) => s.trim()),
    sourceUrl: z.preprocess(emptyToNull, z.string().max(2000, e.url).regex(/^https?:\/\/\S+$/i, e.url).nullable()).optional(),
    note: opt(2000),
  });
}
export type RecipeInput = z.input<ReturnType<typeof recipeSchema>>;

export function flattenErrors(err: z.ZodError): Record<string, string> {
  const out: Record<string, string> = {};
  for (const issue of err.issues) {
    const key = issue.path.join(".");
    if (!out[key]) out[key] = issue.message;
  }
  return out;
}
