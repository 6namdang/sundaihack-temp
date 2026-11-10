import { fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { emptyReflection } from "@/lib/reflection";
const mocks = vi.hoisted(() => ({ prepare: vi.fn(async (_entries: { session: { id: string } }[], _font: ArrayBuffer) => new Uint8Array([37, 80, 68, 70])), download: vi.fn() }));
vi.mock("@tanstack/react-router", () => ({ createFileRoute: () => (options: unknown) => options, Link: ({ children }: { children: React.ReactNode }) => <a>{children}</a> }));
vi.mock("@/components/zk/Header", () => ({ Header: () => null }));
vi.mock("@/lib/reflection-pdf", async (importOriginal) => ({ ...await importOriginal<object>(), createReflectionPdf: mocks.prepare, deliverReflectionPdf: mocks.download }));
import { Route } from "@/routes/reflections";
import { StoreProvider } from "@/lib/store";

describe("PDF preview and confirmation", () => {
  it("does not prepare or download until the user previews selected answers and confirms", async () => {
    mocks.prepare.mockClear(); mocks.download.mockClear();
    vi.stubGlobal("fetch", vi.fn(async () => ({ ok: true, arrayBuffer: async () => new ArrayBuffer(0) })));
    const record = (id: string) => ({ order: { idea: id }, session: { id, createdAt: 1, messages: [], reflection: { ...emptyReflection(), completed: true, usefulnessComment: `${id} saved answer` } } });
    localStorage.setItem("zikelato-prototype-v1", JSON.stringify({ past: [record("chosen"), record("other")] }));
    const Component = (Route as unknown as { component: React.ComponentType }).component;
    render(<StoreProvider><Component /></StoreProvider>);
    fireEvent.click(await screen.findByLabelText("Select reflection: chosen"));
    fireEvent.click(screen.getByRole("button", { name: "Preview selected PDF" }));
    const dialog = screen.getByRole("dialog");
    expect(within(dialog).getByText("chosen saved answer")).toBeInTheDocument();
    expect(within(dialog).queryByText("other saved answer")).toBeNull();
    expect(mocks.prepare).not.toHaveBeenCalled(); expect(mocks.download).not.toHaveBeenCalled();
    fireEvent.click(within(dialog).getByRole("button", { name: "Cancel" }));
    expect(mocks.download).not.toHaveBeenCalled();
    fireEvent.click(screen.getByRole("button", { name: "Preview selected PDF" }));
    fireEvent.click(screen.getByRole("button", { name: "Confirm and prepare PDF" }));
    await waitFor(() => expect(mocks.prepare).toHaveBeenCalledTimes(1));
    expect(mocks.prepare.mock.calls[0]?.[0]?.map((entry) => entry.session.id)).toEqual(["chosen"]);
    expect(mocks.download).not.toHaveBeenCalled();
    fireEvent.click(await screen.findByRole("button", { name: "Confirm and download PDF" }));
    expect(mocks.download).toHaveBeenCalledTimes(1);
    vi.unstubAllGlobals();
  });
});