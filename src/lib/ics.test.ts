import { buildIcs } from "./ics";
import { todoFromCard } from "./todos";
import { billFixture, appointmentFixture } from "@/lib/card/fixtures";

it("all-day deadline with a 2-day reminder", () => {
  const ics = buildIcs(todoFromCard(billFixture)!);
  expect(ics).toContain("DTSTART;VALUE=DATE:20270303");
  expect(ics).toContain("TRIGGER:-P2D");
  expect(ics).toContain("SUMMARY:Pay $40 to Riverside Water.");
  expect(ics.startsWith("BEGIN:VCALENDAR\r\n")).toBe(true);
});
it("appointment with a time", () => {
  expect(buildIcs(todoFromCard(appointmentFixture)!)).toContain("DTSTART:20270306T103000");
});
it("escapes commas and semicolons", () => {
  const ics = buildIcs({ ...todoFromCard(billFixture)!, title: "Pay, now; please" });
  expect(ics).toContain(String.raw`SUMMARY:Pay\, now\; please`);
});
