import { BootstrapBlockRenderer } from '@signalsafe/content-editor-react/BootstrapBlockRenderer';
import {
    BOOTSTRAP_BLOCK_TYPES,
    bootstrapBlockDefinition,
    bootstrapBlockGroups,
    bootstrapPropertyValue,
    createBootstrapBlock,
    isBootstrapBlock,
} from '@signalsafe/content-editor-react/bootstrapRegistry';
import { cleanup, render, screen } from '@testing-library/react';
import { afterEach, expect, it, vi } from 'vitest';
import { contentBlockSchema as zPortableBootstrapBlock } from "../../../../src/document/validation/componentValidation";
afterEach(cleanup);
it.each(BOOTSTRAP_BLOCK_TYPES)(
    'creates strict generated %s defaults with discoverable properties',
    (type) => {
        const block = createBootstrapBlock(type, 'block-1', 'parent-1');
        expect(zPortableBootstrapBlock.parse(block)).toMatchObject({
            type,
            props: { id: 'block-1', parentId: 'parent-1' },
        });
        expect(isBootstrapBlock(block)).toBe(true);
        const definition = bootstrapBlockDefinition(type);
        expect(definition.label).not.toBe('');
        expect(new Set(definition.properties.map((property) => property.name)).size).toBe(
            definition.properties.length
        );
        for (const property of definition.properties)
            expect(['string', 'number', 'boolean', 'object']).toContain(
                typeof bootstrapPropertyValue(block, property.name)
            );
    }
);
it('groups every component exactly once and restricts semantic child placements', () => {
    const types = bootstrapBlockGroups.flatMap((group) => [...group.types]);
    expect(new Set(types).size).toBe(BOOTSTRAP_BLOCK_TYPES.length);
    expect(bootstrapBlockDefinition('Table').allowedChildren).toContain('TableBody');
    expect(bootstrapBlockDefinition('TableBody').allowedChildren).toEqual(['TableRow']);
    expect(bootstrapBlockDefinition('TableRow').allowedChildren).toEqual([
        'TableHeader',
        'TableCell',
    ]);
    expect(bootstrapBlockDefinition('CardGroup').allowedChildren).toEqual(['Card']);
    expect(bootstrapBlockDefinition('Badge').allowedChildren).toEqual([]);
});
it('renders a native semantic table and forwards editor attributes/ref to its actual cell', () => {
    const cell = vi.fn();
    const { container } = render(
        <BootstrapBlockRenderer block={createBootstrapBlock('Table', 'table')}>
            <BootstrapBlockRenderer block={createBootstrapBlock('TableCaption', 'caption')}>
                Results
            </BootstrapBlockRenderer>
            <BootstrapBlockRenderer block={createBootstrapBlock('TableHead', 'head')}>
                <BootstrapBlockRenderer block={createBootstrapBlock('TableRow', 'header-row')}>
                    <BootstrapBlockRenderer block={createBootstrapBlock('TableHeader', 'header')}>
                        Topic
                    </BootstrapBlockRenderer>
                </BootstrapBlockRenderer>
            </BootstrapBlockRenderer>
            <BootstrapBlockRenderer block={createBootstrapBlock('TableBody', 'body')}>
                <BootstrapBlockRenderer block={createBootstrapBlock('TableRow', 'row')}>
                    <BootstrapBlockRenderer
                        block={createBootstrapBlock('TableCell', 'cell')}
                        elementRef={cell}
                        surfaceProps={{ 'aria-label': 'Editable topic', className: 'selected' }}
                    >
                        Phishing
                    </BootstrapBlockRenderer>
                </BootstrapBlockRenderer>
            </BootstrapBlockRenderer>
            <BootstrapBlockRenderer block={createBootstrapBlock('TableFoot', 'foot')}>
                <BootstrapBlockRenderer block={createBootstrapBlock('TableRow', 'footer-row')}>
                    <BootstrapBlockRenderer block={createBootstrapBlock('TableCell', 'footer')}>
                        End
                    </BootstrapBlockRenderer>
                </BootstrapBlockRenderer>
            </BootstrapBlockRenderer>
        </BootstrapBlockRenderer>
    );
    expect(container.querySelector('table > caption')).toHaveTextContent('Results');
    expect(container.querySelector('thead > tr > th')).toHaveAttribute('scope', 'col');
    const element = screen.getByRole('cell', { name: 'Editable topic' });
    expect(element).toHaveClass('selected');
    expect(cell).toHaveBeenCalledWith(element);
    expect(container.querySelector('tbody > tr > td')).toBe(element);
    expect(container.querySelector('tfoot > tr > td')).toHaveTextContent('End');
});
it('uses Bootstrap card/list structures and preserves semantic rich text', () => {
    const { container } = render(
        <BootstrapBlockRenderer block={createBootstrapBlock('CardGroup', 'group')}>
            <BootstrapBlockRenderer block={createBootstrapBlock('Card', 'card')}>
                <BootstrapBlockRenderer block={createBootstrapBlock('CardHeader', 'header')}>
                    Header
                </BootstrapBlockRenderer>
                <BootstrapBlockRenderer block={createBootstrapBlock('CardBody', 'body')}>
                    <BootstrapBlockRenderer
                        block={{
                            type: 'CardTitle',
                            props: {
                                id: 'title',
                                text: '<strong>Title</strong>',
                                format: 'html',
                                element: 'h3',
                            },
                        }}
                    />
                    <BootstrapBlockRenderer block={createBootstrapBlock('ListGroup', 'list')}>
                        <BootstrapBlockRenderer
                            block={createBootstrapBlock('ListGroupItem', 'item')}
                        >
                            Item
                        </BootstrapBlockRenderer>
                    </BootstrapBlockRenderer>
                </BootstrapBlockRenderer>
                <BootstrapBlockRenderer block={createBootstrapBlock('CardFooter', 'footer')}>
                    Footer
                </BootstrapBlockRenderer>
            </BootstrapBlockRenderer>
        </BootstrapBlockRenderer>
    );
    expect(
        container.querySelector('.card-group > .card > .card-body h3.card-title > strong')
    ).toHaveTextContent('Title');
    expect(container.querySelector('.list-group > .list-group-item')).toHaveTextContent('Item');
    expect(container.querySelector('.card-header')).toHaveTextContent('Header');
    expect(container.querySelector('.card-footer')).toHaveTextContent('Footer');
});
it('supports semantic text elements and a host-owned editable inline slot', () => {
    const { rerender } = render(
        <BootstrapBlockRenderer
            block={{
                type: 'Text',
                props: { id: 'text', text: 'Original', format: 'plain', element: 'h2' },
            }}
        />
    );
    expect(screen.getByRole('heading', { level: 2 })).toHaveTextContent('Original');
    rerender(
        <BootstrapBlockRenderer block={createBootstrapBlock('Text', 'text')}>
            <em>Editing slot</em>
        </BootstrapBlockRenderer>
    );
    expect(screen.getByText('Editing slot').tagName).toBe('EM');
    expect(screen.queryByText('Original')).not.toBeInTheDocument();
});
it('renders numbered and unnumbered list groups with native list semantics', () => {
    const { container, rerender } = render(
        <BootstrapBlockRenderer
            block={{ type: 'ListGroup', props: { id: 'list', numbered: true } }}
        >
            <BootstrapBlockRenderer block={createBootstrapBlock('ListGroupItem', 'item')}>
                First
            </BootstrapBlockRenderer>
        </BootstrapBlockRenderer>
    );
    expect(
        container.querySelector('ol.list-group-numbered > li.list-group-item')
    ).toHaveTextContent('First');
    rerender(
        <BootstrapBlockRenderer
            block={{ type: 'ListGroup', props: { id: 'list', numbered: false } }}
        >
            <BootstrapBlockRenderer block={createBootstrapBlock('ListGroupItem', 'item')}>
                First
            </BootstrapBlockRenderer>
        </BootstrapBlockRenderer>
    );
    expect(container.querySelector('ul.list-group > li.list-group-item')).toHaveTextContent(
        'First'
    );
});
