import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { ChooseCup } from "@/components/zk/OrderSteps";
import { StoreProvider, useStore } from "@/lib/store";

function Probe() {
  const { order } = useStore();
  return <p data-testid="probe">{`${order.cup ?? "-"}:${order.ai ?? "-"}`}</p>;
}

function renderStep() {
  return render(
    <StoreProvider>
      <ChooseCup />
      <Probe />
    </StoreProvider>,
  );
}

describe("one button per colour", () => {
  it("picking the medium cup also picks Explore together", () => {
    renderStep();
    fireEvent.click(screen.getByRole("radio", { name: /Medium/ }));
    expect(screen.getByTestId("probe")).toHaveTextContent("medium:together");
  });

  it("picking the large cup also picks AI first", () => {
    renderStep();
    fireEvent.click(screen.getByRole("radio", { name: /Large/ }));
    expect(screen.getByTestId("probe")).toHaveTextContent("large:first");
  });

  it("there is one button per colour, not a separate AI row", () => {
    renderStep();
    expect(screen.getAllByRole("radio")).toHaveLength(3);
    expect(screen.queryByRole("radiogroup", { name: "AI contribution" })).toBeNull();
  });
});
