import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { useState } from "react";
import { afterEach, expect, it } from "vitest";
import { createBootstrapBlock } from "../../../../src/blocks/bootstrap/bootstrapRegistry";
import type { ContentBlock } from "../../../../src/document/contentModel";
import { BootstrapProperties } from "../../../../src/editor/inspector/BootstrapProperties";

afterEach(cleanup);
it("applies row presets atomically to direct children without changing other rows or mobile widths", () => {
    const row = createBootstrapBlock("Row", "row");
    const left = createBootstrapBlock("Column", "left", "row");
    const right = createBootstrapBlock("Column", "right", "row");
    const unrelated = createBootstrapBlock("Column", "other", "other-row");
    let saved: readonly ContentBlock[] = [row, left, right, unrelated];
    function Host() {
        const [blocks, setBlocks] = useState(saved);
        return (
            <BootstrapProperties
                block={row}
                blocks={blocks}
                onChange={() => undefined}
                onBlocksChange={(next) => {
                    saved = next;
                    setBlocks(next);
                }}
            />
        );
    }
    render(<Host />);
    fireEvent.change(screen.getByLabelText("Column layout"), {
        target: { value: "1" },
    });
    expect(saved[1]?.props).toMatchObject({ width: 8, mobileWidth: 12 });
    expect(saved[2]?.props).toMatchObject({ width: 4, mobileWidth: 12 });
    expect(saved[3]).toBe(unrelated);
    fireEvent.click(
        screen.getByRole("button", { name: "Stack columns on mobile" }),
    );
    expect(saved[1]?.props).toMatchObject({ width: 8, mobileWidth: 12 });
    expect(saved[3]).toBe(unrelated);
});
it("changes only the selected column mobile layout and disables unavailable row layouts", () => {
    const row = createBootstrapBlock("Row", "row");
    const column = createBootstrapBlock("Column", "column", "row");
    let saved: readonly ContentBlock[] = [row, column];
    const view = render(
        <BootstrapProperties
            block={column}
            blocks={saved}
            onChange={() => undefined}
            onBlocksChange={(next) => {
                saved = next;
            }}
        />,
    );
    fireEvent.change(screen.getByLabelText("Mobile layout"), {
        target: { value: "keep" },
    });
    expect(saved[1]?.props).toMatchObject({ width: 6, mobileWidth: 6 });
    expect(saved[0]).toBe(row);
    view.rerender(
        <BootstrapProperties
            block={row}
            blocks={[row]}
            onChange={() => undefined}
            onBlocksChange={() => undefined}
        />,
    );
    expect(screen.getByLabelText("Column layout")).toBeDisabled();
    expect(
        screen.getByRole("button", { name: "Stack columns on mobile" }),
    ).toBeDisabled();
});
