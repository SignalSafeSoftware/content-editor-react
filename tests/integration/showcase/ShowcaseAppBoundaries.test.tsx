import type { BootstrapProperties } from '@signalsafe/content-editor-react/BootstrapProperties';
import { createBootstrapBlock } from '@signalsafe/content-editor-react/bootstrapRegistry';
import type { EditorSidebarLayout } from '@signalsafe/content-editor-react/EditorSidebarLayout';
import { act, cleanup, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import type { ComponentProps } from 'react';
import { afterEach, expect, it, vi } from 'vitest';
import { App, ExampleEditor } from "../../../showcase/src/app/App";
import { createContentDocument } from "../../../showcase/src/document/contentDocument";
import { loadEditorPreferences, saveContentDraft } from "../../../showcase/src/drafts/contentDraft";
import { SANDSTONE_EXAMPLE } from "../../../showcase/src/examples/sandstoneExample";

vi.mock('@signalsafe/content-editor-react/EditorSidebarLayout', () => ({
    EditorSidebarLayout: ({ children, siteTheme }: ComponentProps<typeof EditorSidebarLayout>) => <div>
        {siteTheme && <fieldset aria-label="Site appearance adapter">
            <output aria-label="Selected site theme">{siteTheme.theme}</output>
            <output aria-label="Selected site mode">{siteTheme.mode}</output>
            <button type="button" onClick={() => siteTheme.onThemeChange('Unknown theme')}>Request unknown theme</button>
            <button type="button" onClick={() => siteTheme.onThemeChange('Darkly')}>Request Darkly</button>
            <button type="button" onClick={() => siteTheme.onModeChange('dark')}>Request dark mode</button>
        </fieldset>}
        {children}
    </div>,
}));
vi.mock('@signalsafe/content-editor-react/MarkdownEditor', () => ({ MarkdownEditor: () => null }));
vi.mock('@signalsafe/content-editor-react/BootstrapProperties', () => ({
    BootstrapProperties: ({ blocks, onBlocksChange }: ComponentProps<typeof BootstrapProperties>) => <button type="button" onClick={() => {
        const changed = blocks?.map(block => block.type === 'Text' ? { ...block, props: { ...block.props, text: 'Host property commit' } } : block) ?? [];
        onBlocksChange?.(changed, 'Host properties edited');
    }}>Commit inspector blocks</button>,
}));

afterEach(() => {
    cleanup();
    localStorage.clear();
    document.getElementById('showcase-theme')?.remove();
    delete document.documentElement.dataset.bsTheme;
    delete document.documentElement.dataset.editorColorScheme;
});

it('updates the fallback stylesheet and saved appearance only for supported site themes', async () => {
    saveContentDraft(SANDSTONE_EXAMPLE.id, createContentDocument(), { activePageId: 'page-1', selectedId: '' });
    const stylesheet = document.createElement('link');
    stylesheet.id = 'showcase-theme';
    stylesheet.rel = 'stylesheet';
    document.head.append(stylesheet);
    await act(async () => { render(<App />); });
    expect(stylesheet.media).toBe('not all');
    expect(stylesheet.href).toBe(new URL('sandstone.min.css', document.baseURI).href);
    const initialHref = stylesheet.href;
    fireEvent.click(screen.getByRole('button', { name: 'Request unknown theme' }));
    expect(screen.getByLabelText('Selected site theme')).toHaveTextContent('Sandstone');
    expect(stylesheet.href).toBe(initialHref);
    expect(loadEditorPreferences().theme).toBe('Sandstone');

    await act(async () => { fireEvent.click(screen.getByRole('button', { name: 'Request Darkly' })); });
    expect(screen.getByLabelText('Selected site theme')).toHaveTextContent('Darkly');
    expect(stylesheet.href).toBe(new URL('darkly.min.css', document.baseURI).href);
    expect(stylesheet.media).toBe('not all');
    expect(loadEditorPreferences().theme).toBe('Darkly');
    await act(async () => { fireEvent.click(screen.getByRole('button', { name: 'Request dark mode' })); });
    expect(screen.getByLabelText('Selected site mode')).toHaveTextContent('dark');
    expect(localStorage.getItem('signalsafe.content-editor.site-color-mode')).toBe('dark');
    await waitFor(() => expect(document.documentElement.dataset.bsTheme).toBe('dark'));
});

it('labels a blank-title page and clears component selection through its canvas toolbar', () => {
    const block = createBootstrapBlock('Text', 'page-text');
    const document = createContentDocument([block]);
    document.pages[0].title = '';
    const example = { id: 'blank-page-boundary', title: 'Blank title', category: 'Typography' as const, description: '', create: () => [block] };
    saveContentDraft(example.id, document, { activePageId: 'page-1', selectedId: block.props.id });
    render(<ExampleEditor example={example} sessions={new Map()} />);
    const toolbar = screen.getByRole('navigation', { name: 'Component selection' });
    const row = within(screen.getByRole('navigation', { name: 'Elements tree' })).getByRole('button', { name: '1. Text' });
    expect(row).toHaveAttribute('aria-pressed', 'true');
    fireEvent.click(within(toolbar).getByRole('button', { name: 'Page' }));
    expect(row).toHaveAttribute('aria-pressed', 'false');
    expect(within(toolbar).getByRole('button', { name: 'Page' })).toHaveAttribute('aria-current', 'location');
});

it('accepts inspector block commits and dismisses insertion through the modal header', async () => {
    const block = createBootstrapBlock('Text', 'inspected');
    const example = { id: 'inspector-boundary', title: 'Inspector', category: 'Typography' as const, description: '', create: () => [block] };
    saveContentDraft(example.id, createContentDocument([block]), { activePageId: 'page-1', selectedId: block.props.id });
    render(<ExampleEditor example={example} sessions={new Map()} />);
    fireEvent.click(screen.getByRole('button', { name: 'Commit inspector blocks' }));
    expect(screen.getByLabelText('Live component preview')).toHaveTextContent('Host property commit');
    expect(screen.getByRole('button', { name: 'Undo' })).toBeEnabled();
    fireEvent.click(within(screen.getByRole('navigation', { name: 'Elements tree' })).getByRole('button', { name: 'Add element' }));
    const dialog = await screen.findByRole('dialog', { name: 'Add element' });
    fireEvent.click(within(dialog).getByRole('button', { name: 'Close' }));
    await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull());
    expect(screen.getByLabelText('Live component preview')).toHaveTextContent('Host property commit');
});
