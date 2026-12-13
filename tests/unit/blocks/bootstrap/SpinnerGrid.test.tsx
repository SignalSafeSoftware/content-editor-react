import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, expect, it, vi } from 'vitest';
import { createContentDocument, parseContentDocument } from "../../../../showcase/src/document/contentDocument";
import { BootstrapBlockRenderer } from "../../../../src/blocks/bootstrap/BootstrapBlockRenderer";
import { bootstrapBlockGroups, createBootstrapBlock } from "../../../../src/blocks/bootstrap/bootstrapRegistry";
import { canContainContentBlock } from "../../../../src/document/tree/contentContainment";
import { contentBlockSchema } from "../../../../src/document/validation/componentValidation";
import { BootstrapProperties } from "../../../../src/editor/inspector/BootstrapProperties";
afterEach(cleanup);
it('renders accessible spinner variants and edits their shared validated properties', () => {
    const block = createBootstrapBlock('Spinner', 'spinner');
    block.props.animation = 'grow'; block.props.variant = 'success'; block.props.size = 'sm'; block.props.label = 'Saving';
    expect(contentBlockSchema.parse(block)).toEqual(block);
    const {container} = render(<BootstrapBlockRenderer block={block} />);
    expect(screen.getByRole('status')).toHaveTextContent('Saving');
    expect(container.querySelector('.spinner-grow.spinner-grow-sm.text-success')).toBeInTheDocument();
    cleanup();
    const change = vi.fn();
    render(<BootstrapProperties block={block} onChange={change} />);
    fireEvent.change(screen.getByLabelText('Animation'), {target:{value:'border'}});
    expect(change).toHaveBeenCalledWith({animation:'border'});
    expect(screen.getByLabelText('Loading text')).toHaveValue('Saving');
    expect(contentBlockSchema.safeParse({...block,props:{...block.props,animation:'pulse'}}).success).toBe(false);
});
it('offers grid under Layout and uses the same responsive fields and native row/col surfaces', () => {
    expect(bootstrapBlockGroups.find(group=>group.label==='Layout')?.types).toEqual(expect.arrayContaining(['Row','Column']));
    expect(canContainContentBlock(undefined,'Column')).toBe(false);
    expect(canContainContentBlock('Row','Column')).toBe(true);
    const row = createBootstrapBlock('Row','row');
    const column = createBootstrapBlock('Column','column','row');
    const {container} = render(<BootstrapBlockRenderer block={row}><BootstrapBlockRenderer block={column}>Content</BootstrapBlockRenderer></BootstrapBlockRenderer>);
    expect(container.querySelector('.row > .col.lesson-layout-column')).toHaveTextContent('Content');
    cleanup();
    const change = vi.fn();
    render(<BootstrapProperties block={column} onChange={change} />);
    fireEvent.change(screen.getByLabelText('Desktop width (out of 12)'),{target:{value:'8'}});
    expect(change).toHaveBeenCalledWith({width:8});
    expect(screen.getByLabelText('Column sizing (xxl)')).toBeInTheDocument();
});

it('round trips grid children and spinner settings through page JSON', () => {
    const row=createBootstrapBlock('Row','row');
    const column=createBootstrapBlock('Column','column','row');
    const spinner=createBootstrapBlock('Spinner','spinner','column');
    spinner.props.animation='grow';spinner.props.variant='danger';spinner.props.size='sm';spinner.props.label='Please wait';
    const document=createContentDocument([row,column,spinner]);
    expect(parseContentDocument(JSON.parse(JSON.stringify(document))).data).toEqual(document);
    expect(parseContentDocument({...document,pages:[{...document.pages[0],blocks:[column]}]}).success).toBe(false);
});
