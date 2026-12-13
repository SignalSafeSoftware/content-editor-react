import { afterEach, expect, it, vi } from 'vitest';
import { createContentDocument, createContentPage } from "../../../showcase/src/document/contentDocument";
import { draftStorageKey, loadContentDraft, loadEditorPreferences, saveContentDraft, saveEditorPreferences } from "../../../showcase/src/drafts/contentDraft";
import { createBootstrapBlock } from "../../../src/blocks/bootstrap/bootstrapRegistry";

afterEach(() => { vi.restoreAllMocks(); localStorage.clear(); });
it('stores and validates the complete pages document and active selection', () => {
    const document = createContentDocument(); document.pages.push(createContentPage('second', 'Second'));
    const selection = { activePageId: 'second', selectedId: '' };
    expect(saveContentDraft('buttons', document, selection).kind).toBe('saved');
    const loaded = loadContentDraft('buttons');
    expect(loaded.kind === 'saved' && loaded.draft.document).toEqual(document);
    expect(loaded.kind === 'saved' && loaded.draft.selection).toEqual(selection);
    expect(loadContentDraft('tables')).toEqual({ kind: 'empty' });
});
it('retains malformed and incompatible saved data without replacing it with defaults', () => {
    for (const raw of ['{broken', '{"version":99}', '{"version":1,"document":{"pages":[]}}']) {
        localStorage.setItem(draftStorageKey('buttons'), raw);
        expect(loadContentDraft('buttons')).toEqual({ kind: 'invalid', raw });
        expect(localStorage.getItem(draftStorageKey('buttons'))).toBe(raw);
    }
});
it('normalizes stale selection without discarding valid authored content', () => {
    saveContentDraft('buttons', createContentDocument(), { activePageId: 'removed', selectedId: 'removed' });
    const loaded = loadContentDraft('buttons');
    expect(loaded.kind === 'saved' && loaded.draft.selection).toEqual({ activePageId: 'page-1', selectedId: '' });
});
it('reports denied storage and quota failures while retaining the last saved draft', () => {
    saveContentDraft('buttons', createContentDocument(), { activePageId: 'page-1', selectedId: '' });
    const previous = localStorage.getItem(draftStorageKey('buttons'));
    const write = vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => { throw new Error('quota'); });
    expect(saveContentDraft('buttons', createContentDocument(), { activePageId: 'page-1', selectedId: '' })).toEqual({ kind: 'unavailable' });
    expect(localStorage.getItem(draftStorageKey('buttons'))).toBe(previous);
    write.mockRestore();
    vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => { throw new Error('blocked'); });
    expect(loadContentDraft('buttons')).toEqual({ kind: 'unavailable' });
    expect(loadEditorPreferences().theme).toBe('Sandstone');
});
it('scopes storage to a Pages project path and persists theme/example preferences', () => {
    const base = vi.spyOn(document, 'baseURI', 'get').mockReturnValue('https://example.github.io/content-editor/');
    const key = draftStorageKey('buttons');
    saveEditorPreferences('tables', 'Bootstrap');
    expect(loadEditorPreferences()).toMatchObject({ exampleId: 'tables', theme: 'Bootstrap' });
    base.mockReturnValue('https://example.github.io/another-project/');
    expect(draftStorageKey('buttons')).not.toBe(key);
    expect(loadEditorPreferences()).toMatchObject({ exampleId: 'buttons', theme: 'Sandstone' });
});

it('restores legacy Sandstone inline code without changing IDs, selection or authored text', () => {
    const accordion = createBootstrapBlock('Accordion', 'accordion');
    const item = createBootstrapBlock('AccordionItem', 'sandstone-878', 'accordion');
    const text = createBootstrapBlock('Text', 'sandstone-881', 'sandstone-878');
    text.props.text = '.accordion-body'; text.props.element = 'span'; text.props.format = 'html';
    const document = createContentDocument([accordion, item, text]);
    const selection = { activePageId: 'page-1', selectedId: text.props.id };
    saveContentDraft('sandstone-reference-v3', document, selection);
    const loaded = loadContentDraft('sandstone-reference-v3');
    expect(loaded.kind === 'saved' && loaded.draft.document.pages[0]?.blocks[2]).toMatchObject({props:{id:text.props.id,text:'<code>.accordion-body</code>',format:'html'}});
    expect(loaded.kind === 'saved' && loaded.draft.selection).toEqual(selection);
    text.props.text = 'My edited selector';
    const authored = createContentDocument([accordion, item, text]);
    saveContentDraft('sandstone-reference-v3', authored, selection);
    const edited = loadContentDraft('sandstone-reference-v3');
    expect(edited.kind === 'saved' && edited.draft.document).toEqual(authored);
    text.props.text = '.accordion-body';
    saveContentDraft('other-example', document, selection);
    const other = loadContentDraft('other-example');
    expect(other.kind === 'saved' && other.draft.document).toEqual(document);
});
it('joins the four legacy accordion fragments into one rich-text paragraph preserving edits', () => {
    const accordion = createBootstrapBlock('Accordion', 'accordion');
    const item = createBootstrapBlock('AccordionItem', 'sandstone-878', 'accordion');
    const contents = ["This is the first item's accordion body.", 'My edited explanation within the', '<code>.accordion-body</code>', ', though the transition does limit overflow.'];
    const parts = contents.map((text, index) => {
        const block = createBootstrapBlock('Text', `sandstone-${879 + index}`, item.props.id);
        block.props.text = text; block.props.element = 'span'; block.props.format = 'html';
        return block;
    });
    saveContentDraft('sandstone-reference-v3', createContentDocument([accordion, item, ...parts]), {activePageId:'page-1',selectedId:''});
    const loaded = loadContentDraft('sandstone-reference-v3');
    expect(loaded.kind).toBe('saved');
    if (loaded.kind !== 'saved') throw new Error('Missing draft');
    expect(loaded.draft.document.pages[0]?.blocks).toHaveLength(3);
    expect(loaded.draft.document.pages[0]?.blocks[2]).toMatchObject({type:'Text',props:{id:'sandstone-879',format:'html',text:"<strong>This is the first item's accordion body.</strong> My edited explanation within the <code>.accordion-body</code>, though the transition does limit overflow."}});
});
it('repairs untouched saved navbar labels while retaining their accessible text', () => {
    const nav = createBootstrapBlock('Nav', 'nav');
    const link = createBootstrapBlock('NavLink', 'sandstone-12', nav.props.id);
    link.props.text = 'Home (current)';
    saveContentDraft('sandstone-reference-v3', createContentDocument([nav,link]), {activePageId:'page-1',selectedId:link.props.id});
    const loaded = loadContentDraft('sandstone-reference-v3');
    expect(loaded.kind === 'saved' && loaded.draft.document.pages[0]?.blocks[1]).toMatchObject({props:{text:'Home',ariaLabel:'Home (current)'}});
    link.props.text = 'My home link';
    const authored = createContentDocument([nav,link]);
    saveContentDraft('sandstone-reference-v3', authored, {activePageId:'page-1',selectedId:link.props.id});
    const edited = loadContentDraft('sandstone-reference-v3');
    expect(edited.kind === 'saved' && edited.draft.document).toEqual(authored);
});

it('upgrades every saved page on reopening while retaining authored values and selection', () => {
    const row = createBootstrapBlock('Group', 'authored-row'); row.props.cssClasses = 'row gx-2';
    const column = createBootstrapBlock('Group', 'authored-column', row.props.id); column.props.cssClasses = 'col-sm-6 col-lg-4';
    const text = createBootstrapBlock('Text', 'authored-text', column.props.id); text.props.text = 'Keep my <em>edited</em> text'; text.props.format = 'html';
    const wrapper = createBootstrapBlock('Group', 'ordinary'); wrapper.props.cssClasses = 'content-wrapper';
    const document = { version: 1, pages: ['first', 'second'].map(id => ({ id, title: `My ${id} page`, width: 'fixed', padding: 2, background: 'light', blocks: [row, column, text, wrapper] })) };
    const selection = { activePageId: 'second', selectedId: text.props.id };
    const raw = JSON.stringify({ version: 1, savedAt: '2026-11-26T12:00:00.000Z', document, selection });
    localStorage.setItem(draftStorageKey('authored-pages'), raw);
    const loaded = loadContentDraft('authored-pages');
    if (loaded.kind !== 'saved') throw new Error('Missing saved document');
    expect(loaded.draft.selection).toEqual(selection);
    for (const page of loaded.draft.document.pages) {
        expect(page).toMatchObject({ width: 'fixed', padding: 2, background: 'light' });
        expect(page.blocks[0]).toMatchObject({ type: 'Row', props: { id: row.props.id, horizontalGap: 2 } });
        expect(page.blocks[1]).toMatchObject({ type: 'Column', props: { id: column.props.id, parentId: row.props.id, smallWidth: 6, largeWidth: 4 } });
        expect(page.blocks[2]).toEqual(text);
        expect(page.blocks[3]).toEqual(wrapper);
    }
    expect(saveContentDraft('authored-pages', loaded.draft.document, selection).kind).toBe('saved');
    const reopened = loadContentDraft('authored-pages');
    expect(reopened.kind === 'saved' && reopened.draft.document).toEqual(loaded.draft.document);
});
