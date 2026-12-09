import { render, screen } from "@testing-library/react";
import { TodoList } from "./TodoList";
import type { Todo } from "@/lib/todos";

const todo = (over: Partial<Todo>): Todo => ({
  id: "1", title: "Pay $40 to Riverside Water.", icon: "pay", date: "2027-03-03", time: null, plain: "Wednesday 3 March", done: false, ...over,
});

it("shows each to-do with its deadline", () => {
  render(<TodoList todos={[todo({})]} supporterName="Sam" />);
  expect(screen.getByText("Pay $40 to Riverside Water.")).toBeInTheDocument();
  expect(screen.getByText("By Wednesday 3 March")).toBeInTheDocument();
});
it("shows when the supporter checked it", () => {
  render(<TodoList todos={[todo({ checked: true })]} supporterName="Sam" />);
  expect(screen.getByText("✓ Sam checked this")).toBeInTheDocument();
});
it("marks done items", () => {
  render(<TodoList todos={[todo({ done: true })]} supporterName="Sam" />);
  expect(screen.getByText("Done")).toBeInTheDocument();
});
it("empty list says so", () => {
  render(<TodoList todos={[]} />);
  expect(screen.getByText("Nothing to do right now.")).toBeInTheDocument();
});
