import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";
import type { ContentBlock } from "../../../../src/document/contentModel";
import { LayoutPresets } from "../../../../src/editor/inspector/LayoutPresets";

afterEach(cleanup);
const row: ContentBlock = {
    type: "Row",
    props: { id: "row", gap: 3, alignment: "start" },
};
function column(
    id: string,
    width: number,
    mobileWidth = 12,
): Extract<ContentBlock, { type: "Column" }> {
    return {
        type: "Column",
        props: { id, parentId: "row", width, mobileWidth },
    };
}
it("applies matching desktop presets and stacks only the selected row’s columns on mobile", () => {
    const first = column("first", 6),
        second = column("second", 6),
        other = {
            ...column("elsewhere", 4, 4),
            props: {
                ...column("elsewhere", 4, 4).props,
                parentId: "other-row",
            },
        };
    const initial = [row, first, second, other],
        change =
            vi.fn<(next: readonly ContentBlock[], label?: string) => void>();
    const view = render(
        <LayoutPresets selected={row} blocks={initial} onChange={change} />,
    );
    const select = screen.getByLabelText("Column layout");
    expect(select).toHaveValue("0");
    expect(screen.getByText(/2 columns · 12 of 12/)).toBeInTheDocument();
    fireEvent.change(select, { target: { value: "1" } });
    const updated = change.mock.calls[0]?.[0];
    if (!updated) throw new Error("Missing preset change");
    expect(
        updated
            .filter((block) => block.type === "Column")
            .map((block) => block.props.width),
    ).toEqual([8, 4, 4]);
    expect(change).toHaveBeenLastCalledWith(updated, "Column layout changed");
    view.rerender(
        <LayoutPresets selected={row} blocks={updated} onChange={change} />,
    );
    expect(screen.getByLabelText("Column layout")).toHaveValue("1");
    fireEvent.click(
        screen.getByRole("button", { name: "Stack columns on mobile" }),
    );
    const stacked = change.mock.calls.at(-1)?.[0];
    if (!stacked) throw new Error("Missing mobile change");
    expect(
        stacked
            .filter((block) => block.type === "Column")
            .map((block) => block.props.mobileWidth),
    ).toEqual([12, 12, 4]);
    const count = change.mock.calls.length;
    fireEvent.change(screen.getByLabelText("Column layout"), {
        target: { value: "3" },
    });
    expect(change).toHaveBeenCalledTimes(count);
});
it("shows custom widths, recognizes three-column layouts and disables arrangements for an empty row", () => {
    const change = vi.fn();
    const view = render(
        <LayoutPresets
            selected={row}
            blocks={[row, column("one", 5), column("two", 5)]}
            onChange={change}
        />,
    );
    expect(screen.getByLabelText("Column layout")).toHaveValue("");
    view.rerender(
        <LayoutPresets
            selected={row}
            blocks={[
                row,
                column("one", 4),
                column("two", 4),
                column("three", 4),
            ]}
            onChange={change}
        />,
    );
    expect(screen.getByLabelText("Column layout")).toHaveValue("3");
    fireEvent.change(screen.getByLabelText("Column layout"), {
        target: { value: "3" },
    });
    expect(change).toHaveBeenCalledOnce();
    view.rerender(
        <LayoutPresets selected={row} blocks={[row]} onChange={change} />,
    );
    expect(screen.getByLabelText("Column layout")).toBeDisabled();
    expect(
        screen.getByRole("button", { name: "Stack columns on mobile" }),
    ).toBeDisabled();
    expect(screen.getByText(/Add columns to this row/)).toBeInTheDocument();
    const heading: ContentBlock = {
        type: "Heading",
        props: { id: "heading", text: "Heading" },
    };
    view.rerender(
        <LayoutPresets
            selected={heading}
            blocks={[heading]}
            onChange={change}
        />,
    );
    expect(screen.queryByRole("combobox")).not.toBeInTheDocument();
});
it("switches a single column between custom, desktop-matched and stacked mobile widths without changing its sibling", () => {
    const selected = column("selected", 6, 8),
        sibling = column("sibling", 6),
        change =
            vi.fn<(next: readonly ContentBlock[], label?: string) => void>();
    const initial = [row, selected, sibling];
    const view = render(
        <LayoutPresets
            selected={selected}
            blocks={initial}
            onChange={change}
        />,
    );
    expect(screen.getByLabelText("Mobile layout")).toHaveValue("custom");
    fireEvent.change(screen.getByLabelText("Mobile layout"), {
        target: { value: "custom" },
    });
    expect(change).not.toHaveBeenCalled();
    fireEvent.change(screen.getByLabelText("Mobile layout"), {
        target: { value: "keep" },
    });
    const next = change.mock.calls[0]?.[0];
    if (!next) throw new Error("Missing mobile preset");
    expect(next[1]?.props).toMatchObject({ mobileWidth: 6 });
    expect(next[2]).toBe(sibling);
    const keep = next[1];
    if (!keep) throw new Error("Missing selected column");
    view.rerender(
        <LayoutPresets selected={keep} blocks={next} onChange={change} />,
    );
    expect(screen.getByLabelText("Mobile layout")).toHaveValue("keep");
    fireEvent.change(screen.getByLabelText("Mobile layout"), {
        target: { value: "stack" },
    });
    const stacked = change.mock.calls.at(-1)?.[0];
    if (!stacked) throw new Error("Missing stacked preset");
    const stack = stacked[1];
    if (!stack) throw new Error("Missing stacked column");
    view.rerender(
        <LayoutPresets selected={stack} blocks={stacked} onChange={change} />,
    );
    expect(screen.getByLabelText("Mobile layout")).toHaveValue("stack");
});
