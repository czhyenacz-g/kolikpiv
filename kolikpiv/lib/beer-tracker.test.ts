import { test } from "node:test";
import assert from "node:assert/strict";
import {
  addDrink,
  createEmptyStorage,
  getDrinksForDay,
  getStats,
  localDateKey,
  parseStorage,
  removeLastDrinkToday,
  calcCurrentPromile,
  getPromileEstimate,
} from "./beer-tracker.ts";

test("addDrink creates a timestamp and correct drink data", () => {
  const now = new Date("2026-08-05T19:42:00.000Z");
  const storage = addDrink(createEmptyStorage(), "beer-12", now);
  assert.equal(storage.drinks.length, 1);
  assert.equal(storage.drinks[0].type, "beer-12");
  assert.equal(storage.drinks[0].label, "Pivo 12°");
  assert.equal(storage.drinks[0].volumeMl, 500);
  assert.equal(storage.drinks[0].abvPercent, 5);
  assert.equal(storage.drinks[0].consumedAt, now.toISOString());
});

test("minus removes the last drink recorded today", () => {
  let storage = createEmptyStorage();
  const now = new Date();
  storage = addDrink(storage, "beer-10", now);
  storage = addDrink(storage, "beer-12", now);
  storage = removeLastDrinkToday(storage, now);
  assert.equal(storage.drinks.length, 1);
  assert.equal(storage.drinks[0].type, "beer-10");
});

test("minus does not remove yesterday's drink", () => {
  const now = new Date();
  const yesterday = new Date(now.getTime() - 24 * 3_600_000);
  let storage = createEmptyStorage();
  storage = addDrink(storage, "beer-10", yesterday);
  storage = removeLastDrinkToday(storage, now);
  assert.equal(storage.drinks.length, 1, "yesterday's drink must remain");
});

test("minus is a no-op when there is nothing recorded today", () => {
  const now = new Date();
  const yesterday = new Date(now.getTime() - 24 * 3_600_000);
  let storage = createEmptyStorage();
  storage = addDrink(storage, "beer-10", yesterday);
  const before = storage.drinks.length;
  storage = removeLastDrinkToday(storage, now);
  assert.equal(storage.drinks.length, before);
});

test("local grouping buckets drinks by local calendar day", () => {
  const day1 = new Date(2026, 7, 5, 10, 0, 0);
  const day2 = new Date(2026, 7, 6, 10, 0, 0);
  assert.notEqual(localDateKey(day1), localDateKey(day2));
  const drinks = [
    addDrink(createEmptyStorage(), "beer-10", day1).drinks[0],
    addDrink(createEmptyStorage(), "beer-10", day2).drinks[0],
  ];
  assert.equal(getDrinksForDay(drinks, day1).length, 1);
  assert.equal(getDrinksForDay(drinks, day2).length, 1);
});

test("today/week/month stats count matching drinks", () => {
  const now = new Date(2026, 7, 5, 12, 0, 0); // Wed 2026-08-05
  const drinksTimestamps = [
    new Date(2026, 7, 5, 9, 0, 0), // today
    new Date(2026, 7, 4, 9, 0, 0), // yesterday, same week
    new Date(2026, 6, 20, 9, 0, 0), // earlier this... actually last month
  ];
  let storage = createEmptyStorage();
  for (const ts of drinksTimestamps) {
    storage = addDrink(storage, "beer-10", ts);
  }
  const stats = getStats(storage.drinks, now);
  assert.equal(stats.today, 1);
  assert.equal(stats.week, 2);
  assert.equal(stats.month, 2);
});

test("week starts on Monday", () => {
  // 2026-08-03 is a Monday, 2026-08-02 is a Sunday (previous week)
  const monday = new Date(2026, 7, 3, 8, 0, 0);
  const sundayBefore = new Date(2026, 7, 2, 20, 0, 0);
  const now = new Date(2026, 7, 3, 22, 0, 0);
  let storage = createEmptyStorage();
  storage = addDrink(storage, "beer-10", monday);
  storage = addDrink(storage, "beer-10", sundayBefore);
  const stats = getStats(storage.drinks, now);
  assert.equal(stats.week, 1, "Sunday before must not count in the Monday-starting week");
});

test("promile decreases over time", () => {
  const profile = { sex: "male" as const, weightKg: 80 };
  const drink = addDrink(createEmptyStorage(), "beer-12", new Date()).drinks[0];
  const now = new Date(drink.consumedAt);
  const soon = new Date(now.getTime() + 30 * 60_000);
  const later = new Date(now.getTime() + 3 * 3_600_000);
  const p0 = calcCurrentPromile([drink], profile, now);
  const p1 = calcCurrentPromile([drink], profile, soon);
  const p2 = calcCurrentPromile([drink], profile, later);
  assert.ok(p0 > p1);
  assert.ok(p1 > p2);
});

test("promile never drops below zero", () => {
  const profile = { sex: "female" as const, weightKg: 60 };
  const consumedAt = new Date(Date.now() - 48 * 3_600_000);
  const drink = addDrink(createEmptyStorage(), "shot", consumedAt).drinks[0];
  const promile = calcCurrentPromile([drink], profile, new Date());
  assert.equal(promile, 0);
});

test("time-to-zero estimate is consistent with current promile", () => {
  const profile = { sex: "male" as const, weightKg: 80 };
  const now = new Date();
  const drink = addDrink(createEmptyStorage(), "beer-12", now).drinks[0];
  const estimate = getPromileEstimate([drink], profile, now);
  assert.ok(estimate.currentPromile > 0);
  assert.ok(estimate.estimatedZeroAt !== null);
  const hours = (estimate.estimatedZeroAt!.getTime() - now.getTime()) / 3_600_000;
  assert.ok(Math.abs(hours - estimate.hoursToZero) < 0.001);
});

test("corrupted localStorage data yields a safe empty state", () => {
  assert.deepEqual(parseStorage("not json"), createEmptyStorage());
  assert.deepEqual(parseStorage(null), createEmptyStorage());
  assert.deepEqual(parseStorage("{}"), createEmptyStorage());
  assert.deepEqual(parseStorage(JSON.stringify({ drinks: "nope" })), createEmptyStorage());
  const partiallyBad = parseStorage(
    JSON.stringify({ drinks: [{ id: "1" }, { id: "2", type: "beer-10", label: "Pivo 10°", volumeMl: 500, abvPercent: 4, consumedAt: new Date().toISOString() }] })
  );
  assert.equal(partiallyBad.drinks.length, 1);
});
