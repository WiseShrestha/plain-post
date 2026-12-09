import { todoFromCard, loadTodos, saveTodo, markDone, removeTodo, type Todo } from "./todos";
import { billFixture, infoOnlyFixture, unreadableFixture } from "@/lib/card/fixtures";

afterEach(() => localStorage.clear());

it("info-only letter → no to-do", () => expect(todoFromCard(infoOnlyFixture)).toBeNull());
it("unreadable letter → no to-do", () => expect(todoFromCard(unreadableFixture)).toBeNull());
it("bill → to-do from the first action and the deadline", () =>
  expect(todoFromCard(billFixture)).toMatchObject({
    title: "Pay ₹840 to Sahyadri Water.", icon: "pay", date: "2027-03-03", time: null, plain: "Wednesday 3 March", done: false,
  }));

const t = (id: string, date: string, done = false): Todo =>
  ({ id, title: id, icon: "pay", date, time: null, plain: date, done });

it("orders by date, done items last", () => {
  saveTodo(t("late", "2027-05-01"));
  saveTodo(t("done", "2027-01-01", true));
  saveTodo(t("soon", "2027-02-01"));
  expect(loadTodos().map((x) => x.id)).toEqual(["soon", "late", "done"]);
});
it("markDone and removeTodo", () => {
  saveTodo(t("a", "2027-02-01"));
  saveTodo(t("b", "2027-02-02"));
  markDone("a");
  removeTodo("b");
  expect(loadTodos()).toEqual([{ ...t("a", "2027-02-01"), done: true }]);
});
it("saving the same id again replaces it", () => {
  saveTodo(t("a", "2027-02-01"));
  saveTodo({ ...t("a", "2027-02-01"), shareId: "s1" });
  expect(loadTodos()).toHaveLength(1);
  expect(loadTodos()[0].shareId).toBe("s1");
});
it("survives corrupt storage", () => {
  localStorage.setItem("pp:todos", "{not json");
  expect(loadTodos()).toEqual([]);
});

import { scamFixture } from "@/lib/card/fixtures";
it("flagged letter → no to-do until cleared", () => {
  expect(todoFromCard(scamFixture)).toBeNull();
  expect(todoFromCard({ ...billFixture, scam: { level: "be_careful", reasons: [] } })).toBeNull();
  expect(todoFromCard(scamFixture, { cleared: true })).not.toBeNull();
});
