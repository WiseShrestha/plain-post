import { render, screen, fireEvent } from "@testing-library/react";
import { ReadAloud } from "./ReadAloud";

afterEach(() => vi.unstubAllGlobals());

it("is hidden when speech is not available", () => {
  vi.stubGlobal("speechSynthesis", undefined);
  const { container } = render(<ReadAloud sentences={["One."]} onSentence={() => {}} />);
  expect(container).toBeEmptyDOMElement();
});

it("queues one utterance per sentence at rate 0.9 and reports each sentence", () => {
  const spoken: any[] = [];
  vi.stubGlobal("speechSynthesis", { speak: (u: any) => spoken.push(u), cancel: vi.fn() });
  vi.stubGlobal("SpeechSynthesisUtterance", function (this: any, text: string) { this.text = text; });
  const onSentence = vi.fn();
  render(<ReadAloud sentences={["One.", "Two."]} onSentence={onSentence} />);
  fireEvent.click(screen.getByRole("button", { name: /read it/i }));
  expect(spoken.map((u) => u.text)).toEqual(["One.", "Two."]);
  expect(spoken[0].rate).toBe(0.9);
  spoken[1].onstart();
  expect(onSentence).toHaveBeenCalledWith(1);
  expect(screen.getByRole("button", { name: /stop/i })).toBeInTheDocument();
});

it("stop cancels speech and clears the highlight", () => {
  const cancel = vi.fn();
  vi.stubGlobal("speechSynthesis", { speak: () => {}, cancel });
  vi.stubGlobal("SpeechSynthesisUtterance", function (this: any, text: string) { this.text = text; });
  const onSentence = vi.fn();
  render(<ReadAloud sentences={["One."]} onSentence={onSentence} />);
  fireEvent.click(screen.getByRole("button", { name: /read it/i }));
  fireEvent.click(screen.getByRole("button", { name: /stop/i }));
  expect(cancel).toHaveBeenCalled();
  expect(onSentence).toHaveBeenLastCalledWith(null);
});

it("speaks Hindi with a hi-IN voice and Hindi labels", () => {
  const spoken: any[] = [];
  vi.stubGlobal("speechSynthesis", { speak: (u: any) => spoken.push(u), cancel: vi.fn() });
  vi.stubGlobal("SpeechSynthesisUtterance", function (this: any, text: string) { this.text = text; });
  render(<ReadAloud sentences={["एक।"]} onSentence={() => {}} lang="hi" />);
  fireEvent.click(screen.getByRole("button", { name: "पढ़कर सुनाइए" }));
  expect(spoken[0].lang).toBe("hi-IN");
  expect(screen.getByRole("button", { name: "रोकिए" })).toBeInTheDocument();
});
