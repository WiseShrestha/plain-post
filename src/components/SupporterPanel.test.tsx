import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import { SupporterPanel } from "./SupporterPanel";
import { billFixture, scamFixture } from "@/lib/card/fixtures";
import type { Share } from "@/lib/share/types";

const share = (over: Partial<Share> = {}): Share => ({
  card: scamFixture, imageBase64: "AAAA", supporterName: "Sam", personName: "Alex", response: null, ...over,
});
const names = () => screen.getAllByRole("button").map((b) => b.textContent?.trim());

afterEach(() => vi.unstubAllGlobals());

it("scam-flagged letter → scam, real, wait buttons", () => {
  render(<SupporterPanel id="x" share={share()} />);
  expect(names()).toEqual(["🚫 It's a scam — don't pay", "✓ It's real — go ahead", "✋ Wait — talk to me first"]);
});
it("normal letter → go ahead, wait buttons", () => {
  render(<SupporterPanel id="x" share={share({ card: billFixture })} />);
  expect(names()).toEqual(["✓ The card is right — go ahead", "✋ Wait — talk to me first"]);
});
it("already answered → message, no buttons", () => {
  render(<SupporterPanel id="x" share={share({ response: { verdict: "scam", at: "2027-01-09T00:00:00Z" } })} />);
  expect(screen.getByText("Sam already answered.")).toBeInTheDocument();
  expect(screen.queryAllByRole("button")).toHaveLength(0);
});
it("shows the AI's scam reasons and the heading", () => {
  render(<SupporterPanel id="x" share={share()} />);
  expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent("Alex asked you to check this letter.");
  expect(screen.getByText("Real power companies do not ask you to pay a personal UPI ID.")).toBeInTheDocument();
});
it("shows the original photo", () => {
  render(<SupporterPanel id="x" share={share()} />);
  expect(screen.getByRole("img", { name: /the letter alex photographed/i })).toHaveAttribute("src", "data:image/jpeg;base64,AAAA");
});
it("expired link → friendly message", () => {
  render(<SupporterPanel id="x" share={null} />);
  expect(screen.getByText("This link has expired. Ask the person who sent it to send it again.")).toBeInTheDocument();
});
it("tapping a verdict sends it with the note and thanks the supporter", async () => {
  const fetchMock = vi.fn().mockResolvedValue(new Response(JSON.stringify({ result: "ok" }), { status: 200 }));
  vi.stubGlobal("fetch", fetchMock);
  render(<SupporterPanel id="abc" share={share()} />);
  fireEvent.change(screen.getByLabelText("Add a note (optional)"), { target: { value: "Bin it" } });
  fireEvent.click(screen.getByRole("button", { name: /it's a scam/i }));
  await waitFor(() => expect(screen.getByText("Thank you. Alex will see your answer.")).toBeInTheDocument());
  expect(fetchMock).toHaveBeenCalledWith("/api/share/abc/respond", expect.objectContaining({ method: "POST" }));
  expect(JSON.parse(fetchMock.mock.calls[0][1].body)).toEqual({ verdict: "scam", note: "Bin it" });
});
it("a 409 means someone already answered", async () => {
  vi.stubGlobal("fetch", vi.fn().mockResolvedValue(new Response("{}", { status: 409 })));
  render(<SupporterPanel id="abc" share={share()} />);
  fireEvent.click(screen.getByRole("button", { name: /wait/i }));
  await waitFor(() => expect(screen.getByText("Sam already answered.")).toBeInTheDocument());
});
it("a flagged letter shows no Call link to the supporter either", () => {
  render(<SupporterPanel id="x" share={share()} />);
  expect(screen.queryByRole("link", { name: /call/i })).not.toBeInTheDocument();
});
it("a normal letter keeps its Call link for the supporter", () => {
  render(<SupporterPanel id="x" share={share({ card: billFixture })} />);
  expect(screen.getByRole("link", { name: /call/i })).toBeInTheDocument();
});
