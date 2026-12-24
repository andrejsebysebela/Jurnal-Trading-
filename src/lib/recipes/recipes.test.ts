import { describe, expect, it } from "vitest";
import { itemKey, randomPlan, shoppingList } from ".";

describe("shoppingList", () => {
  it("sums the same ingredient and unit across meals with decimal math", () => {
    const list = shoppingList([
      { title: "Palacinky", ingredients: [{ name: "Múka", quantity: "250", unit: "g" }, { name: "Mlieko", quantity: "0.1", unit: "l" }, { name: "Soľ", quantity: null, unit: null }] },
      { title: "Lievance", ingredients: [{ name: " múka ", quantity: "200.5", unit: "G" }, { name: "Mlieko", quantity: "0.2", unit: "l" }, { name: "Vajce", quantity: "2", unit: "ks" }] },
    ]);
    expect(list.map((i) => [i.name, i.quantity, i.unit])).toEqual([
      ["Mlieko", "0.3", "l"], // 0.1 + 0.2 exactly, no float error
      ["Múka", "450.5", "g"],
      ["Soľ", null, null],
      ["Vajce", "2", "ks"],
    ]);
    expect(list.find((i) => i.name === "Múka")!.recipes).toEqual(["Palacinky", "Lievance"]);
  });

  it("keeps different units apart and flags lines that are partly 'to taste'", () => {
    const list = shoppingList([
      { title: "A", ingredients: [{ name: "Cukor", quantity: "1", unit: "lyžica" }, { name: "Cukor", quantity: "100", unit: "g" }] },
      { title: "B", ingredients: [{ name: "Cukor", quantity: null, unit: "g" }] },
    ]);
    expect(list).toHaveLength(2);
    expect(list.find((i) => i.unit === "g")).toMatchObject({ quantity: "100", partial: true });
    expect(itemKey(" Cukor ", "G")).toBe("cukor|g");
  });
});

describe("randomPlan", () => {
  const recipes = [
    { id: "b1", category: "breakfast" as const }, { id: "b2", category: "breakfast" as const },
    { id: "m1", category: "main" as const }, { id: "m2", category: "main" as const }, { id: "m3", category: "main" as const },
    { id: "s1", category: "soup" as const },
  ];
  const week = ["2026-12-21", "2026-12-22", "2026-12-23", "2026-12-24", "2026-12-25", "2026-12-26", "2026-12-27"];

  it("fills breakfast, lunch and dinner for every day from fitting categories", () => {
    const plan = randomPlan(week, recipes, () => 0.42);
    expect(plan).toHaveLength(21);
    for (const p of plan.filter((x) => x.slot === "breakfast")) expect(p.recipeId).toMatch(/^b/);
    // no dinner recipes → dinner falls back to mains; lunch prefers mains over soup
    for (const p of plan.filter((x) => x.slot !== "breakfast")) expect(p.recipeId).toMatch(/^m/);
  });

  it("uses every recipe once before repeating", () => {
    const lunches = randomPlan(week, recipes, Math.random).filter((x) => x.slot === "lunch").map((x) => x.recipeId);
    expect(new Set(lunches.slice(0, 3)).size).toBe(3);
    expect(new Set(lunches.slice(3, 6)).size).toBe(3);
  });

  it("skips a slot with no recipes and plans nothing for an empty cookbook", () => {
    expect(randomPlan(week, [{ id: "d1", category: "dessert" }])).toEqual([]);
    expect(randomPlan(week, [{ id: "b1", category: "breakfast" }]).every((p) => p.slot === "breakfast")).toBe(true);
  });
});
