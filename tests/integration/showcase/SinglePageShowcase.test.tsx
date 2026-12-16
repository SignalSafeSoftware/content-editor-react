import { createBootstrapBlock } from '@signalsafe/content-editor-react/bootstrapRegistry';
import { cleanup, fireEvent, render, screen, within } from '@testing-library/react';
import { afterEach, expect, it, vi } from 'vitest';
import { App } from "../../../showcase/src/app/App";
import { contentDocumentSchema, createContentDocument } from "../../../src/page-editor/contentDocument";
import { loadContentDraft, saveContentDraft } from "../../../showcase/src/drafts/contentDraft";
import { EXAMPLES } from '../../../showcase/src/editor/catalog';
import { validTree } from '../../../src/page-editor/pageEditorBlocks';
import { SANDSTONE_EXAMPLE } from "../../../showcase/src/examples/sandstoneExample";
vi.mock('@signalsafe/content-editor-react/MarkdownEditor', () => ({ MarkdownEditor: () => null }));
afterEach(() => { cleanup(); localStorage.clear(); });
it('combines every example into one valid page with unique identities and repaired interaction targets', () => {
    const blocks = SANDSTONE_EXAMPLE.create();
    expect(blocks.length).toBeGreaterThan(100);
    expect(validTree(blocks)).toBe(true);
    expect(contentDocumentSchema.safeParse(createContentDocument(blocks)).success).toBe(true);
    for (const title of ['Navbars', 'Buttons', 'Typography', 'Tables', 'Forms', 'Navs', 'Indicators', 'Progress', 'Containers', 'Dialogs']) expect(blocks.some(block => 'text' in block.props && block.props.text === title)).toBe(true);
    for (const block of blocks) if ('targetId' in block.props && block.props.targetId) { const targetId = block.props.targetId; expect(blocks.some(target => target.props.id === targetId)).toBe(true); }
});
it('keeps prior authored drafts untouched while loading the clean reference document', () => {
    const blocks = EXAMPLES[0].create();
    const button = blocks.find(block => block.type === 'Button');
    if (!button) throw new Error('Missing button');
    button.props.text = 'Retained authored text';
    saveContentDraft('buttons', createContentDocument(blocks), { activePageId: 'page-1', selectedId: '' });
    const combined = SANDSTONE_EXAMPLE.create();
    expect(combined.some(block => 'text' in block.props && block.props.text === 'Retained authored text')).toBe(false);
    expect(loadContentDraft('buttons').kind).toBe('saved');
});
it('renders a single editor without example navigation or the saved-status banner', () => {
    saveContentDraft(SANDSTONE_EXAMPLE.id, createContentDocument([
        { type: 'Text', props: { id: 'chrome-toasts', text: 'Toasts', element: 'h2', format: 'plain' } },
    ]), { activePageId: 'page-1', selectedId: '' });
    render(<App />);
    expect(screen.queryByRole('navigation', { name: 'Component examples' })).toBeNull();
    expect(screen.getByRole('navigation', { name: 'Elements tree' })).toBeVisible();
    expect(screen.getByRole('heading', { name: 'Content Editor' })).toBeVisible();
    expect(screen.getByRole('heading', { name: 'Toasts' })).toBeInTheDocument();
    expect(screen.queryByText('Saving draft…')).not.toBeInTheDocument();
    expect(screen.queryByText('Unsaved changes')).not.toBeInTheDocument();
    expect(screen.queryByText('Saved locally in this browser')).not.toBeInTheDocument();
});

it('can duplicate content in a page beyond the old 100-component limit', () => {
    const blocks = Array.from({length: 101}, (_, index) => createBootstrapBlock('Text', `capacity-${index}`));
    saveContentDraft(SANDSTONE_EXAMPLE.id, createContentDocument(blocks), {activePageId: 'page-1', selectedId: ''});
    render(<App />);
    const outline = screen.getByRole('navigation', { name: 'Elements tree' });
    const before = outline.querySelectorAll('[data-outline-block]').length;
    expect(before).toBeGreaterThan(100);
    const row = outline.querySelector('[data-outline-block="capacity-0"]');
    if (!row) throw new Error('Missing heading row');
    fireEvent.click(row);
    const duplicate = within(outline).getByRole('button', { name: 'Duplicate component' });
    expect(duplicate).toBeEnabled();
    fireEvent.click(duplicate);
    expect(outline.querySelectorAll('[data-outline-block]')).toHaveLength(before + 1);
});
