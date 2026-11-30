import {act, cleanup, fireEvent, render, screen, within} from '@testing-library/react';
import {afterEach, beforeEach, expect, it, vi} from 'vitest';
import {App} from '../showcase/App';
import {createBootstrapBlock} from '../src/bootstrapRegistry';
import {createContentDocument, contentDocumentSchema} from '../showcase/contentDocument';
import {draftStorageKey, loadContentCheckpoint, loadContentDraft, saveContentCheckpoint, saveContentDraft} from '../showcase/contentDraft';
import {SANDSTONE_EXAMPLE} from '../showcase/sandstoneExample';
import {createPageTemplate, PAGE_TEMPLATES} from '../showcase/pageTemplates';
vi.mock('@signalsafe/content-editor-react/MarkdownEditor',()=>({MarkdownEditor:()=>null}));
// Workflow storage guards need a valid document, not the full kitchen-sink render.
beforeEach(()=>vi.spyOn(SANDSTONE_EXAMPLE,'create').mockImplementation(()=>[createBootstrapBlock('Text','example-text')]));
afterEach(()=>{cleanup();localStorage.clear();vi.restoreAllMocks();});
function openEditor() {
    saveContentDraft(SANDSTONE_EXAMPLE.id,createContentDocument([createBootstrapBlock('Text','authored')]),{activePageId:'page-1',selectedId:''});
    return render(<App />);
}
function settings() {fireEvent.click(screen.getByRole('tab',{name:'Settings',exact:true}));}
function rename(value: string) {settings();fireEvent.change(screen.getByRole('textbox',{name:'Page name',exact:true}),{target:{value}});}
it('keeps explicit checkpoints separate from autosave and restores content and page layout after reopening',()=>{
    openEditor();
    expect(screen.getByRole('button',{name:'Cancel',exact:true})).toBeDisabled();
    rename('Saved checkpoint');
    fireEvent.change(screen.getByRole('combobox',{name:'Page container',exact:true}),{target:{value:'md'}});
    fireEvent.change(screen.getByRole('combobox',{name:'Page padding',exact:true}),{target:{value:'4'}});
    fireEvent.click(screen.getByRole('button',{name:'Save draft',exact:true}));
    expect(loadContentCheckpoint(SANDSTONE_EXAMPLE.id).kind).toBe('saved');
    rename('Automatic work in progress');
    fireEvent.change(screen.getByRole('combobox',{name:'Page padding',exact:true}),{target:{value:'1'}});
    act(()=>window.dispatchEvent(new Event('pagehide')));
    const automatic=loadContentDraft(SANDSTONE_EXAMPLE.id);
    expect(automatic.kind==='saved' && automatic.draft.document.pages[0]?.title).toBe('Automatic work in progress');
    cleanup();render(<App />);settings();
    expect(screen.getByRole('textbox',{name:'Page name',exact:true})).toHaveValue('Automatic work in progress');
    vi.spyOn(window,'confirm').mockReturnValue(true);
    fireEvent.click(screen.getByRole('button',{name:'Cancel',exact:true}));settings();
    expect(screen.getByRole('textbox',{name:'Page name',exact:true})).toHaveValue('Saved checkpoint');
    expect(screen.getByRole('combobox',{name:'Page container',exact:true})).toHaveValue('md');
    expect(screen.getByRole('combobox',{name:'Page padding',exact:true})).toHaveValue('4');
    expect(screen.getByRole('button',{name:'Undo',exact:true})).toBeEnabled();
    expect(screen.getByRole('button',{name:'Cancel',exact:true})).toBeDisabled();
    cleanup();render(<App />);settings();
    expect(screen.getByRole('textbox',{name:'Page name',exact:true})).toHaveValue('Saved checkpoint');
});
it('keeps edits when cancellation is declined and preserves the previous checkpoint if saving fails',()=>{
    openEditor();rename('Checkpoint');fireEvent.click(screen.getByRole('button',{name:'Save draft',exact:true}));
    rename('Keep my work');vi.spyOn(window,'confirm').mockReturnValue(false);
    fireEvent.click(screen.getByRole('button',{name:'Cancel',exact:true}));
    expect(screen.getByRole('textbox',{name:'Page name',exact:true})).toHaveValue('Keep my work');
    const write=vi.spyOn(Storage.prototype,'setItem').mockImplementation(()=>{throw new Error('quota');});
    fireEvent.click(screen.getByRole('button',{name:'Save draft',exact:true}));write.mockRestore();
    const saved=loadContentCheckpoint(SANDSTONE_EXAMPLE.id);
    expect(saved.kind==='saved' && saved.draft.document.pages[0]?.title).toBe('Checkpoint');
    expect(screen.getAllByRole('alert').some(node=>node.textContent?.includes('checkpoint'))).toBe(true);
});
it.each(PAGE_TEMPLATES)('creates an independent valid $label page with fresh element identities',({id})=>{
    const first=createPageTemplate(id),second=createPageTemplate(id);
    expect(contentDocumentSchema.safeParse({version:1,pages:[first,second]}).success).toBe(true);
    expect(first.id).not.toBe(second.id);
    expect(second.blocks.every(block=>!first.blocks.some(old=>old.props.id===block.props.id))).toBe(true);
    for (const column of first.blocks.filter(block=>block.type==='Column')) expect(column.props).toMatchObject({width:6,mobileWidth:12});
});
it('adds a template without replacing the current page and previews it from Review',()=>{
    openEditor();fireEvent.click(screen.getByRole('button',{name:'Templates',exact:true}));
    fireEvent.click(screen.getByRole('menuitem',{name:'Two column',exact:true}));
    expect(screen.getByRole('tab',{name:'Canvas',exact:true})).toHaveAttribute('aria-selected','true');
    settings();expect(screen.getByRole('combobox',{name:'Current page',exact:true})).toBeVisible();
    expect(screen.queryByRole('toolbar',{name:'Page actions',exact:true})).toBeNull();
    expect(screen.getByRole('textbox',{name:'Page name',exact:true})).toHaveValue('Two column');
    fireEvent.click(screen.getByRole('button',{name:'Review',exact:true}));
    const review=screen.getByRole('dialog',{name:'Review content',exact:true});
    expect(review).toHaveTextContent('Page structure is valid');
    fireEvent.click(within(review).getByRole('button',{name:'Preview Two column',exact:true}));
    expect(screen.getByRole('button',{name:'Back to editing',exact:true})).toBeVisible();
    expect(screen.getByRole('button',{name:'Undo',exact:true})).toBeDisabled();
});

it('requires Source edits to be applied before Save or Review and discards them when restoring a checkpoint',()=>{
    openEditor();fireEvent.click(screen.getByRole('button',{name:'Save draft',exact:true}));
    fireEvent.click(screen.getByRole('tab',{name:'Source',exact:true}));
    fireEvent.change(screen.getByRole('textbox',{name:'Component JSON',exact:true}),{target:{value:'{unfinished'}});
    expect(screen.getByRole('button',{name:'Save draft',exact:true})).toBeDisabled();
    expect(screen.getByRole('button',{name:'Review',exact:true})).toBeDisabled();
    expect(screen.getByRole('button',{name:'Cancel',exact:true})).toBeEnabled();
    vi.spyOn(window,'confirm').mockReturnValue(true);
    fireEvent.click(screen.getByRole('button',{name:'Cancel',exact:true}));
    fireEvent.click(screen.getByRole('tab',{name:'Source',exact:true}));
    expect(screen.getByRole('textbox',{name:'Component JSON',exact:true})).not.toHaveValue('{unfinished');
    expect(screen.queryByRole('button',{name:'Apply JSON',exact:true})).toBeNull();
    expect(screen.getByRole('button',{name:'Save draft',exact:true})).toBeEnabled();
});

it('keeps an invalid recovery draft untouched even when a checkpoint and unapplied Source changes exist',()=>{
    saveContentCheckpoint(SANDSTONE_EXAMPLE.id,createContentDocument(),{activePageId:'page-1',selectedId:''});
    const raw='{unreadable recovery data';localStorage.setItem(draftStorageKey(SANDSTONE_EXAMPLE.id),raw);
    render(<App />);fireEvent.click(screen.getByRole('tab',{name:'Source',exact:true}));
    fireEvent.change(screen.getByRole('textbox',{name:'Component JSON',exact:true}),{target:{value:'{new source draft'}});
    expect(screen.getByRole('button',{name:'Save draft',exact:true})).toBeDisabled();
    expect(screen.getByRole('button',{name:'Cancel',exact:true})).toBeDisabled();
    act(()=>window.dispatchEvent(new Event('pagehide')));
    expect(localStorage.getItem(draftStorageKey(SANDSTONE_EXAMPLE.id))).toBe(raw);
});

it('switches directly between pages in editing mode and retains edits and selection scope', async () => {
    openEditor();
    expect(screen.queryByRole('combobox', { name: 'Current page' })).toBeNull();
    await act(async () => { fireEvent.click(screen.getByRole('button', { name: 'Templates' })); });
    await act(async () => { fireEvent.click(screen.getByRole('menuitem', { name: 'Two column' })); });
    const switcher = screen.getByRole('combobox', { name: 'Current page' });
    const second = switcher.querySelectorAll('option')[1].value;
    rename('Second page');
    fireEvent.change(switcher, { target: { value: 'page-1' } });
    expect(screen.getByLabelText('Page name')).toHaveValue('Page 1');
    rename('First page');
    fireEvent.change(switcher, { target: { value: second } });
    expect(screen.getByLabelText('Page name')).toHaveValue('Second page');
    expect(screen.getByRole('button', { name: 'Save draft' })).toBeEnabled();
    expect(screen.queryByRole('button', { name: 'Back to editing' })).toBeNull();
});
