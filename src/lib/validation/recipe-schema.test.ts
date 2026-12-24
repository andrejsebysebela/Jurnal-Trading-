import { describe, expect, it } from "vitest";
import { getDictionary } from "@/lib/i18n/dictionaries";
import { daySchema, recipeSchema } from "./schemas";

const s = recipeSchema(getDictionary("sk"));
const ok = { title: "Palacinky", category: "breakfast", ingredients: [], steps: "" };

describe("recipeSchema", () => {
  it("normalises ingredients: decimal comma, empty quantity/unit → null", () => {
    const r = s.parse({ ...ok, servings: "4", ingredients: [{ name: " Múka ", quantity: "0,25", unit: "kg" }, { name: "Soľ", quantity: "", unit: "" }] });
    expect(r.servings).toBe(4);
    expect(r.ingredients).toEqual([{ name: "Múka", quantity: "0.25", unit: "kg" }, { name: "Soľ", quantity: null, unit: null }]);
  });
  it.each(["0", "-1", "1.2345", "abc"])("rejects quantity %j", (quantity) => {
    expect(s.safeParse({ ...ok, ingredients: [{ name: "Múka", quantity, unit: "g" }] }).success).toBe(false);
  });
  it("rejects a missing name, an unknown category and a non-http link", () => {
    expect(s.safeParse({ ...ok, title: "  " }).success).toBe(false);
    expect(s.safeParse({ ...ok, category: "lunch" }).success).toBe(false);
    expect(s.safeParse({ ...ok, sourceUrl: "javascript:alert(1)" }).success).toBe(false);
    expect(s.parse({ ...ok, sourceUrl: "https://www.youtube.com/watch?v=abc" }).sourceUrl).toBe("https://www.youtube.com/watch?v=abc");
  });
  it("validates real calendar days", () => {
    const d = daySchema(getDictionary("en"));
    expect(d.safeParse("2026-12-24").success).toBe(true);
    expect(d.safeParse("2026-02-30").success).toBe(false);
  });
});
