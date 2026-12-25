import assert from "node:assert/strict";
import test from "node:test";
import { sortActivities, sortPublications } from "../src/lib/content-order.ts";

const activity = (id, period) => ({ id, category: "project", title: id, period });
const publication = (id, fields = {}) => ({ id, category: "intl-paper", title: id, ...fields });
const ids = (items) => items.map(({ id }) => id);

test("new projects appear first by start date, not end date or sheet position", () => {
  const rows = [activity("rail", "2026.05 ~ 2030.05"), activity("nrf", "2026.09 ~ 2029.09"), activity("ax", "2026.12 ~ 2027.03")];
  assert.deepEqual(ids(sortActivities(rows, true)), ["ax", "nrf", "rail"]);
  assert.deepEqual(ids(rows), ["rail", "nrf", "ax"]);
});

test("activity dates sort with partial precision, later live rows break ties, invalid dates last", () => {
  const rows = [activity("first", "2026.11.25"), activity("year", "2026"), activity("invalid", "2026.02.30"), activity("second", "2026-11-25"), activity("month", "2026.11")];
  assert.deepEqual(ids(sortActivities(rows, true)), ["second", "first", "month", "year", "invalid"]);
  assert.deepEqual(ids(sortActivities(rows)), ["first", "second", "month", "year", "invalid"]);
});

test("publication dates fall back to citation year, book date and patent year", () => {
  const rows = [publication("old", { title: "Author (2024). Paper" }), publication("paper", { title: "Author (2026). Paper" }), publication("book", { category: "book", meta: "Publisher · Author · 2026.09.12" }), publication("patent", { category: "patent", meta: "10-2025-0179449 · Inventor" }), publication("new", { publishedAt: "2026-12-01" }), publication("missing"), publication("later", { title: "Author (2026). Paper" })];
  assert.deepEqual(ids(sortPublications(rows, true)), ["new", "book", "later", "paper", "patent", "old", "missing"]);
  assert.deepEqual(ids(sortPublications(rows)), ["new", "book", "paper", "later", "patent", "old", "missing"]);
});
