import { render, screen } from "@testing-library/react";
import { LetterCard } from "./LetterCard";
import { allFixtures, billFixture, scamFixture, infoOnlyFixture, unreadableFixture, appointmentFixture } from "@/lib/card/fixtures";

it("unreadable → retry message only", () => {
  render(<LetterCard card={unreadableFixture} />);
  expect(screen.getByText("I can't read this photo. Try again in better light.")).toBeInTheDocument();
  expect(screen.queryByRole("button", { name: /show/i })).not.toBeInTheDocument();
});
it("no actions → nothing-to-do line", () => {
  render(<LetterCard card={infoOnlyFixture} />);
  expect(screen.getByText("You don't need to do anything.")).toBeInTheDocument();
});
it("likely_scam → alert banner first", () => {
  const { container } = render(<LetterCard card={scamFixture} />);
  const alert = screen.getByRole("alert");
  expect(alert).toHaveTextContent("This might be a scam. Do not pay yet.");
  expect(container.querySelector("article")!.firstElementChild).toBe(alert);
});
it("no_signs → small no-warning line", () => {
  render(<LetterCard card={billFixture} />);
  expect(screen.getByText("No warning signs found.")).toBeInTheDocument();
});
it("never renders the word safe", () => {
  for (const f of allFixtures) {
    const { container, unmount } = render(<LetterCard card={f} onShare={() => {}} onDone={() => {}} onCalendar={() => {}} />);
    expect(container.textContent).not.toMatch(/\bsafe\b/i);
    unmount();
  }
});
it("unsure items shown", () => {
  render(<LetterCard card={appointmentFixture} />);
  expect(screen.getByText(/I could not read the room number\. Ask someone about this part\./)).toBeInTheDocument();
});
it("phone becomes a tel: link", () => {
  render(<LetterCard card={billFixture} />);
  expect(screen.getByRole("link", { name: /call 020 5550 0100/i })).toHaveAttribute("href", "tel:020 5550 0100");
});
it("money or scam → Show supporter is the primary (first) button", () => {
  render(<LetterCard card={billFixture} supporterName="Sam" onShare={() => {}} onDone={() => {}} onCalendar={() => {}} />);
  const buttons = screen.getAllByRole("button");
  expect(buttons[0]).toHaveTextContent("Show Sam");
  expect(buttons[0]).toHaveAttribute("data-primary", "true");
});
it("without a supporter name the share button says someone you trust", () => {
  render(<LetterCard card={infoOnlyFixture} onShare={() => {}} />);
  expect(screen.getByRole("button", { name: /show someone you trust/i })).toBeInTheDocument();
});

import { bannerFor } from "@/lib/share/verdicts";

it("scam verdict replaces the AI banner and hides the call link", () => {
  const b = bannerFor({ verdict: "scam" }, "Sam");
  render(<LetterCard card={scamFixture} banner={b.banner} bannerNotes={b.notes} hideCall={b.hideCall} />);
  expect(screen.getByRole("alert")).toHaveTextContent("Sam says: this is a scam. Don't pay. Throw it away.");
  expect(screen.queryByText("This might be a scam. Do not pay yet.")).not.toBeInTheDocument();
  expect(screen.queryByRole("link", { name: /call/i })).not.toBeInTheDocument();
});
it("waiting keeps the AI banner and shows waiting", () => {
  const b = bannerFor("waiting", "Sam");
  render(<LetterCard card={scamFixture} banner={b.banner} bannerNotes={b.notes} />);
  expect(screen.getByRole("alert")).toHaveTextContent("This might be a scam. Do not pay yet.");
  expect(screen.getByRole("alert")).toHaveTextContent("Waiting for Sam…");
});

it("flagged card stays neutral until cleared", () => {
  const { unmount } = render(<LetterCard card={scamFixture} />);
  expect(screen.queryByText("Pay by Tuesday 12 January.")).not.toBeInTheDocument();
  unmount();
  render(<LetterCard card={scamFixture} cleared />);
  expect(screen.getByText("Pay by Tuesday 12 January.")).toBeInTheDocument();
});

it("a Hindi card has Hindi buttons and lang=hi for screen readers", () => {
  const { container } = render(
    <LetterCard card={{ ...billFixture, lang: "hi" }} supporterName="राहुल" onShare={() => {}} onDone={() => {}} onCalendar={() => {}} />,
  );
  expect(container.querySelector("article")!.getAttribute("lang")).toBe("hi");
  expect(screen.getByRole("button", { name: "राहुल को दिखाइए" })).toBeInTheDocument();
  expect(screen.getByRole("button", { name: "मैंने यह कर दिया" })).toBeInTheDocument();
  expect(screen.getByRole("button", { name: "मेरे कैलेंडर में जोड़िए" })).toBeInTheDocument();
  expect(screen.getByText("धोखे के कोई संकेत नहीं मिले।")).toBeInTheDocument();
});
it("an unreadable Hindi card says so in Hindi", () => {
  render(<LetterCard card={{ ...unreadableFixture, lang: "hi" }} />);
  expect(screen.getByText("यह फ़ोटो पढ़ी नहीं जा सकी। अच्छी रोशनी में फिर से कोशिश कीजिए।")).toBeInTheDocument();
});
