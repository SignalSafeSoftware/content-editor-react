import type { Config, Data } from '@puckeditor/core';
import { act, cleanup, render, screen } from '@testing-library/react';
import { readFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { afterEach, expect, it } from 'vitest';
import { ContentEditor } from "../../../../src/editor/canvas/ContentEditor";

const config: Config = { components: {} };
const data: Data = { root: { props: {} }, content: [] };
function Canvas() {
    return <ContentEditor config={config} data={data} selectedId="" onSelect={() => {}} onChange={() => {}} />;
}
afterEach(cleanup);
const styleSelector = 'style[data-puck-style-source="puck"][data-puck-style-id="ui-default"]';

it('lets Puck own its base stylesheet while retaining the content styles', () => {
    const styles = readFileSync(resolve(dirname(fileURLToPath(import.meta.url)), "../../../../src/content-editor.css"), 'utf8');
    expect(styles).not.toContain('@puckeditor/core/puck.css');
    expect(styles).toContain("@import './content-workspace.css'");
    expect(styles).toContain('.content-text-editor');
});

it('loads one runtime stylesheet for multiple canvases and releases it after the last unmount', async () => {
    let first: ReturnType<typeof render> | undefined;
    let second: ReturnType<typeof render> | undefined;
    await act(async () => {
        first = render(<Canvas />);
        second = render(<Canvas />);
    });
    expect(document.head.querySelectorAll(styleSelector)).toHaveLength(1);
    const stylesheet = document.head.querySelector(styleSelector);
    expect(stylesheet?.textContent).toContain('--_puck-styles-loaded');
    expect(stylesheet?.textContent).toContain('box-sizing: border-box');
    expect(screen.getAllByTestId('dropzone:root:default-zone')).toHaveLength(2);
    await act(async () => { first?.unmount(); });
    expect(document.head.querySelector(styleSelector)).toBe(stylesheet);
    await act(async () => { second?.unmount(); });
    expect(document.head.querySelector(styleSelector)).toBeNull();
    const remounted = render(<Canvas />);
    expect(document.head.querySelectorAll(styleSelector)).toHaveLength(1);
    await act(async () => { remounted.unmount(); });
    expect(document.head.querySelector(styleSelector)).toBeNull();
});
