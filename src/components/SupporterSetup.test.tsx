import { render, screen, fireEvent } from "@testing-library/react";
import { SupporterSetup } from "./SupporterSetup";

it("asks both questions and saves trimmed names", () => {
  const onSave = vi.fn();
  render(<SupporterSetup onSave={onSave} />);
  fireEvent.change(screen.getByLabelText("Who do you trust to check your letters?"), { target: { value: " Sam " } });
  fireEvent.change(screen.getByLabelText("What's your first name?"), { target: { value: "Alex" } });
  fireEvent.click(screen.getByRole("button", { name: /save and send/i }));
  expect(onSave).toHaveBeenCalledWith({ supporter: "Sam", me: "Alex" });
});
it("does not save with a blank name", () => {
  const onSave = vi.fn();
  render(<SupporterSetup onSave={onSave} />);
  fireEvent.change(screen.getByLabelText("Who do you trust to check your letters?"), { target: { value: "Sam" } });
  fireEvent.click(screen.getByRole("button", { name: /save and send/i }));
  expect(onSave).not.toHaveBeenCalled();
});
