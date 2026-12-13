import { duplicateBlocks } from "@signalsafe/content-editor-react/authoringActions";
import { describe, expect, it } from "vitest";
import type { ContentBlock } from "../../../src/document/contentModel";

type Block = ContentBlock;
describe("interaction copying", () => {
    it("remaps internal targets, tab keys, and selected keys as a family", () => {
        const blocks: Block[] = [
            { type: "Tabs", props: { id: "tabs", defaultActiveKey: "one" } },
            {
                type: "Tab",
                props: {
                    id: "pane",
                    parentId: "tabs",
                    eventKey: "one",
                    title: "One",
                },
            },
            {
                type: "Button",
                props: {
                    id: "button",
                    text: "Open",
                    action: "select-tab",
                    targetId: "tabs",
                    targetKey: "one",
                },
            },
        ];
        const copies = duplicateBlocks(
            blocks,
            new Map([
                ["tabs", "new-tabs"],
                ["pane", "new-pane"],
                ["button", "new-button"],
            ]),
        );
        expect(copies[0]?.props).toMatchObject({
            id: "new-tabs",
            defaultActiveKey: "new-pane",
        });
        expect(copies[1]?.props).toMatchObject({
            id: "new-pane",
            parentId: "new-tabs",
            eventKey: "new-pane",
        });
        expect(copies[2]?.props).toMatchObject({
            targetId: "new-tabs",
            targetKey: "new-pane",
        });
    });
    it("clears external targets when copying between slides", () => {
        const blocks: Block[] = [
            {
                type: "Button",
                props: {
                    id: "button",
                    text: "Open",
                    action: "show",
                    targetId: "outside",
                },
            },
        ];
        expect(
            duplicateBlocks(blocks, undefined, true)[0]?.props,
        ).toMatchObject({ action: "none", targetId: null });
        expect(duplicateBlocks(blocks)[0]?.props).toMatchObject({
            action: "show",
            targetId: "outside",
        });
    });
});
