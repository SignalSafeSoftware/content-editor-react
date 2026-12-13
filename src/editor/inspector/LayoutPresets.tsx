import type { ContentBlock } from "../../document/contentModel";

type Block = ContentBlock;
const COLUMN_LAYOUTS = [
    { label: "Equal columns", widths: [6, 6] },
    { label: "Wide left", widths: [8, 4] },
    { label: "Wide right", widths: [4, 8] },
    { label: "Three equal columns", widths: [4, 4, 4] },
] as const;
export function LayoutPresets({
    selected,
    blocks,
    onChange,
}: Readonly<{
    selected: Block;
    blocks: readonly ContentBlock[];
    onChange: (blocks: readonly ContentBlock[], label: string) => void;
}>) {
    if (selected.type === "Column") {
        let mobileLayout = "custom";
        if (selected.props.mobileWidth === 12) mobileLayout = "stack";
        else if (selected.props.mobileWidth === selected.props.width)
            mobileLayout = "keep";
        return (
            <label>
                Mobile layout{" "}
                <select
                    className="form-select"
                    value={mobileLayout}
                    onChange={(event) => {
                        if (event.target.value === "custom") return;
                        onChange(
                            blocks.map((block) =>
                                block === selected
                                    ? {
                                          ...selected,
                                          props: {
                                              ...selected.props,
                                              mobileWidth:
                                                  event.target.value === "stack"
                                                      ? 12
                                                      : selected.props.width,
                                          },
                                      }
                                    : block,
                            ),
                            "Mobile layout changed",
                        );
                    }}
                >
                    <option value="stack">Stack full width</option>
                    <option value="keep">Use desktop width</option>
                    <option value="custom" disabled>
                        Custom width below
                    </option>
                </select>
            </label>
        );
    }
    if (selected.type !== "Row") return null;
    const columns = blocks
        .filter((block) => block.type === "Column")
        .filter((block) => block.props.parentId === selected.props.id);
    const preset = COLUMN_LAYOUTS.findIndex(
        (layout) =>
            layout.widths.length === columns.length &&
            columns.every(
                (column, index) => column.props.width === layout.widths[index],
            ),
    );
    return (
        <>
            <label>
                Column layout{" "}
                <select
                    className="form-select"
                    value={preset < 0 ? "" : String(preset)}
                    disabled={columns.length < 2}
                    onChange={(event) => {
                        const layout =
                            COLUMN_LAYOUTS[Number(event.target.value)];
                        if (layout?.widths.length !== columns.length) return;
                        onChange(
                            blocks.map((block) => {
                                if (block.type !== "Column") return block;
                                const index = columns.indexOf(block);
                                const width = layout.widths[index];
                                return width !== undefined
                                    ? {
                                          ...block,
                                          props: { ...block.props, width },
                                      }
                                    : block;
                            }),
                            "Column layout changed",
                        );
                    }}
                >
                    <option value="" disabled>
                        Custom widths
                    </option>
                    {COLUMN_LAYOUTS.map((layout, index) => (
                        <option
                            key={layout.label}
                            value={index}
                            disabled={layout.widths.length !== columns.length}
                        >
                            {layout.label}
                        </option>
                    ))}
                </select>
            </label>
            <button
                type="button"
                className="btn btn-outline-primary"
                disabled={!columns.length}
                onClick={() =>
                    onChange(
                        blocks.map((block) =>
                            block.type === "Column" &&
                            block.props.parentId === selected.props.id
                                ? {
                                      ...block,
                                      props: {
                                          ...block.props,
                                          mobileWidth: 12,
                                      },
                                  }
                                : block,
                        ),
                        "Columns stacked on mobile",
                    )
                }
            >
                Stack columns on mobile
            </button>
            <small className="text-muted">
                {columns.length
                    ? `${columns.length} columns · ${columns.reduce((total, column) => total + column.props.width, 0)} of 12 desktop units. Columns exceeding 12 wrap to the next line.`
                    : "Add columns to this row to arrange content side by side."}
            </small>
        </>
    );
}
