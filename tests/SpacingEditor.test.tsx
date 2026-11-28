import { useState } from "react";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, expect, it } from "vitest";
import { SpacingEditor } from "@signalsafe/content-editor-react/SpacingEditor";
import { formatSpacing, parseSpacing } from "@signalsafe/content-editor-react/spacingShorthand";
import type { BootstrapPropertyValue } from "@signalsafe/content-editor-react/bootstrapRegistry";
afterEach(cleanup);
it.each([
    ["1", [1, 1, 1, 1]],
    ["0,1,1,0", [0, 1, 1, 0]],
    ["1.2rem,1.2rem", ["1.2rem", "1.2rem", "1.2rem", "1.2rem"]],
    ["3px, 0, 0, 3px", ["3px", 0, 0, "3px"]],
    ["1 2 3", [1, 2, 3, 2]],
    ["", [null, null, null, null]],
    ["1, default, 1, default", [1, null, 1, null]],
    [".5rem 02px 0% 3em", [".5rem", "02px", "0%", "3em"]],
])("expands shorthand %s without changing Bootstrap levels", (text, values) => {
    expect(parseSpacing(text, "padding")).toEqual({
        success: true,
        patch: {
            paddingTop: values[0],
            paddingEnd: values[1],
            paddingBottom: values[2],
            paddingStart: values[3],
        },
    });
});
it.each([
    "6",
    "1.2",
    "-1px",
    "1,,2",
    "1 2 3 4 5",
    "url(x)",
    "1px;display:none",
    "calc(1rem + 1px)",
    "١px",
    "１rem",
    "1px\u0000",
    "1px\ntrailing",
])("rejects invalid shorthand %s", (text) => {
    expect(parseSpacing(text, "margin").success).toBe(false);
});
it("formats default and mixed shorthand without changing authored unit strings", () => {
    expect(formatSpacing([null, null, null, null])).toBe("");
    expect(formatSpacing([0, null, 0, null])).toBe("0, default");
    expect(formatSpacing([".5rem", "02px", "3em", "02px"])).toBe(".5rem, 02px, 3em");
});
it("commits valid input, keeps invalid drafts out of saved content, and clears to defaults", () => {
    let current: Record<string, BootstrapPropertyValue> = {
        marginTop: 1,
        marginBottom: 1,
    };
    function Editor() {
        const [props, setProps] = useState(current);
        return (
            <SpacingEditor
                block={{ props: { id: "block", ...props } }}
                onChange={(patch) => {
                    current = { ...current, ...patch };
                    setProps(current);
                }}
            />
        );
    }
    render(<Editor />);
    const margin = screen.getByRole("textbox", { name: "Margin" });
    expect(margin).toHaveValue("1, default");
    fireEvent.change(margin, { target: { value: "1.2rem, 3px" } });
    expect(current.marginTop).toBe(1);
    fireEvent.blur(margin);
    expect(current).toMatchObject({
        marginTop: "1.2rem",
        marginEnd: "3px",
        marginBottom: "1.2rem",
        marginStart: "3px",
    });
    fireEvent.change(margin, { target: { value: "bad" } });
    fireEvent.blur(margin);
    expect(margin).toHaveAttribute("aria-invalid", "true");
    expect(current.marginTop).toBe("1.2rem");
    fireEvent.keyDown(margin, { key: "Escape" });
    expect(margin).toHaveValue("1.2rem, 3px");
    fireEvent.change(margin, { target: { value: "" } });
    fireEvent.blur(margin);
    expect(current).toMatchObject({
        marginTop: null,
        marginEnd: null,
        marginBottom: null,
        marginStart: null,
    });
});
