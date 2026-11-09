import { useState } from "react";
import { fireEvent, render, screen, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { ReflectionScale } from "@/components/zk/ReflectionScale";
import { CONNECTION_MEANINGS, INVOLVEMENT_MEANINGS, type Rating } from "@/lib/reflection";

function Scale({ connection = false }) {
  const [value, setValue] = useState<Rating | null>(null);
  return <><ReflectionScale label="Answer" value={value} onChange={setValue} meanings={connection ? CONNECTION_MEANINGS : INVOLVEMENT_MEANINGS} connection={connection} /><output data-testid="answer">{JSON.stringify(value)}</output></>;
}
describe("reflection scale answers", () => {
  it("starts unanswered", () => {
    render(<Scale />);
    expect(screen.getByTestId("answer")).toHaveTextContent("null");
    expect(screen.getAllByRole("radio").every((input) => !(input as HTMLInputElement).checked)).toBe(true);
  });
  it("maps all five involvement values to the specified meanings", () => {
    render(<Scale />);
    ["Not at all", "A little", "Somewhat", "Quite a bit", "Very much"].forEach((meaning, index) => {
      fireEvent.click(screen.getByRole("radio", { name: `${index + 1} of 5, ${meaning}` }));
      expect(screen.getByTestId("answer")).toHaveTextContent(String(index + 1));
    });
  });
  it("maps all five connection values to the specified meanings", () => {
    render(<Scale connection />);
    ["Much less", "A little less", "About the same", "A little more", "Much more"].forEach((meaning, index) => {
      fireEvent.click(screen.getByRole("radio", { name: `${index + 1} of 5, ${meaning}` }));
      expect(screen.getByTestId("answer")).toHaveTextContent(String(index + 1));
    });
  });
  it("keeps alternatives distinct from numeric and unanswered values", () => {
    render(<Scale connection />);
    const group = within(screen.getByRole("radiogroup", { name: "Answer" }));
    fireEvent.click(group.getByRole("radio", { name: "3 of 5, About the same" }));
    fireEvent.click(group.getByRole("radio", { name: "Not sure" }));
    expect(screen.getByTestId("answer")).toHaveTextContent('"not-sure"');
    expect(group.getByRole("radio", { name: "3 of 5, About the same" })).not.toBeChecked();
    fireEvent.click(group.getByRole("radio", { name: "Not part of this session" }));
    expect(screen.getByTestId("answer")).toHaveTextContent('"not-part"');
    fireEvent.click(group.getByRole("button", { name: "Clear answer: Answer" }));
    expect(screen.getByTestId("answer")).toHaveTextContent("null");
  });
});