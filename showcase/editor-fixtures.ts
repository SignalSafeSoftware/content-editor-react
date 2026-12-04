import { Buffer } from 'node:buffer';
import { expect, type Page } from '@playwright/test';
type FixturePage = Readonly<Record<string,unknown>> & {blocks: unknown[]};
type FixtureDocument = Readonly<Record<string,unknown>> & {pages: FixturePage[]};
function isFixtureDocument(value: unknown): value is FixtureDocument {
    return typeof value==='object' && value!==null && 'pages' in value && Array.isArray(value.pages) &&
        value.pages.every(entry=>typeof entry==='object' && entry!==null && 'blocks' in entry && Array.isArray(entry.blocks));
}
function blockIds(blocks: readonly unknown[]): unknown[] {
    return blocks.map(block=>typeof block==='object' && block!==null && 'props' in block && typeof block.props==='object' && block.props!==null && 'id' in block.props ? block.props.id : undefined);
}

/** Load authored fixtures through the gallery's real JSON import, preserving readonly Source. */
export async function appendFixture(page: Page, family: readonly {type:string;props:Readonly<Record<string,unknown>>}[], replace = false) {
    const current = await readEditorSource(page);
    if (!isFixtureDocument(current)) throw new Error('The gallery must expose a valid content document.');
    const payload = {
        ...current,
        pages: current.pages.map((entry, index) => index === 0
            ? {...entry, blocks: replace ? family : [...entry.blocks, ...family]}
            : entry),
    };
    await page.getByLabel('Import JSON file', {exact:true}).setInputFiles({
        name:'browser-fixture.json', mimeType:'application/json', buffer:Buffer.from(JSON.stringify(payload)),
    });
    const expectedIds=blockIds(payload.pages[0]?.blocks ?? []);
    await expect.poll(async()=>{
        const imported=await readEditorSource(page);
        return isFixtureDocument(imported) ? blockIds(imported.pages[0]?.blocks ?? []) : [];
    }).toEqual(expectedIds);
}

export async function readEditorSource(page: Page): Promise<unknown> {
    await page.getByRole('tab',{name:'Source',exact:true}).click();
    const raw = await page.locator('.ace_editor:visible').evaluate(node => {
        // Ace exposes its documented editor API on the DOM host used by JSONEditor.
        const host = node as HTMLElement & {env?: {editor?: {getValue: () => string}}};
        if (!host.env?.editor) throw new Error('Missing Ace editor API');
        return host.env.editor.getValue();
    });
    const value: unknown = JSON.parse(raw);
    await page.getByRole('tab',{name:'Canvas',exact:true}).click();
    return value;
}
