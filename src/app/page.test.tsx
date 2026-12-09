import { render, screen, fireEvent } from "@testing-library/react";

vi.mock("next/navigation", () => ({ useRouter: () => ({ push: vi.fn() }) }));
import Home from "./page";

const NOTICE = "Your letter is sent to an AI to read it. We don't keep it unless you share it.";
afterEach(() => localStorage.clear());

it("shows the first-use notice word for word until dismissed", () => {
  const { unmount } = render(<Home />);
  expect(screen.getByText(NOTICE)).toBeInTheDocument();
  fireEvent.click(screen.getByRole("button", { name: "OK" }));
  expect(screen.queryByText(NOTICE)).not.toBeInTheDocument();
  expect(localStorage.getItem("pp:notice")).toBe("1");
  unmount();
  render(<Home />);
  expect(screen.queryByText(NOTICE)).not.toBeInTheDocument();
});

it("offers both sample letters", () => {
  render(<Home />);
  expect(screen.getByRole("button", { name: /try a sample letter: water bill/i })).toBeInTheDocument();
  expect(screen.getByRole("button", { name: /try a sample letter: electricity cut-off/i })).toBeInTheDocument();
});
