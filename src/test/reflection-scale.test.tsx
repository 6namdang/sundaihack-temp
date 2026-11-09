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
    expect(screen.getByText("Slide to answer")).toBeInTheDocument();
    expect(screen.getByRole("slider", { name: "Answer" })).toHaveAttribute("aria-valuetext", "No answer selected");
  });
  it("maps all five involvement values to the specified meanings", () => {
    render(<Scale />);
    const slider = screen.getByRole("slider", { name: "Answer" });
    ["Not at all", "A little", "Somewhat", "Quite a bit", "Very much"].forEach((meaning, index) => {
      fireEvent.change(slider, { target: { value: String(index + 1) } });
      expect(screen.getByTestId("answer")).toHaveTextContent(String(index + 1));
      expect(slider).toHaveAttribute("aria-valuetext", `${index + 1} of 5, ${meaning}`);
    });
  });
  it("maps all five connection values to the specified meanings", () => {
    render(<Scale connection />);
    const slider = screen.getByRole("slider", { name: "Answer" });
    ["Much less", "A little less", "About the same", "A little more", "Much more"].forEach((meaning, index) => {
      fireEvent.change(slider, { target: { value: String(index + 1) } });
      expect(screen.getByTestId("answer")).toHaveTextContent(String(index + 1));
    });
  });
  it("keeps alternatives distinct from numeric and unanswered values", () => {
    render(<Scale connection />);
    const slider = screen.getByRole("slider", { name: "Answer" });
    fireEvent.change(slider, { target: { value: "3" } });
    fireEvent.click(screen.getByRole("radio", { name: "Not sure" }));
    expect(screen.getByTestId("answer")).toHaveTextContent('"not-sure"');
    fireEvent.click(screen.getByRole("radio", { name: "Not part of this session" }));
    expect(screen.getByTestId("answer")).toHaveTextContent('"not-part"');
    fireEvent.click(screen.getByRole("button", { name: "Clear answer: Answer" }));
    expect(screen.getByTestId("answer")).toHaveTextContent("null");
  });
});
