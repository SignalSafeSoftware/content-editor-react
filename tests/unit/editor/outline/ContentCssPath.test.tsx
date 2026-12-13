import { cleanup, render, screen } from '@testing-library/react';
import { afterEach, expect, it, vi } from 'vitest';
import { BootstrapBlockRenderer } from "../../../../src/blocks/bootstrap/BootstrapBlockRenderer";
import { BOOTSTRAP_BLOCK_TYPES, createBootstrapBlock } from "../../../../src/blocks/bootstrap/bootstrapRegistry";
import { contentCssPath } from "../../../../src/document/appearance/contentCssPath";
import type { ContentBlock } from "../../../../src/document/contentModel";
import { ContentOutline } from "../../../../src/editor/outline/ContentOutline";
afterEach(cleanup);

it('shows the component name in the outline and tooltip', () => {
    const blocks: ContentBlock[] = [
        createBootstrapBlock('Table', 'table'),
        { ...createBootstrapBlock('TableHead', 'head'), props: { id: 'head', parentId: 'table' } },
        { ...createBootstrapBlock('TableRow', 'row'), props: { id: 'row', parentId: 'head' } },
        { ...createBootstrapBlock('TableHeader', 'first'), props: { id: 'first', parentId: 'row' } },
        { ...createBootstrapBlock('TableHeader', 'second'), props: { id: 'second', parentId: 'row' } },
    ];
    expect(contentCssPath(blocks[4], blocks)).toEqual({ segment: 'th:nth-of-type(2)', path: 'table thead tr th:nth-of-type(2)' });
    render(<ContentOutline blocks={blocks} orderedBlocks={blocks} visibleBlocks={blocks} selected={undefined} selectionPath={[]} collapsedBlocks={new Set()} componentLabel={block => block.type} toggleBranch={vi.fn()} selectionKey={vi.fn()} selectBlock={vi.fn()} moveBlock={vi.fn()} duplicateBlock={vi.fn()} deleteBlock={vi.fn()} />);
    const row = screen.getByRole('button', { name: '5. TableHeader' });
    expect(row).toHaveTextContent(/^TableHeader$/);
    expect(row).toHaveAttribute('title', 'TableHeader');
    expect(row.querySelector('code')).toBeNull();
    expect(row.querySelector('small')).toBeNull();
});
it('uses the published element without generated Bootstrap classes rather than the text or generated identity', () => {
    const table = createBootstrapBlock('Table', 'generated-table');
    const striped = { ...table, props: { ...table.props, striped: true, bordered: true, hover: true } };
    expect(contentCssPath(striped, [striped]).segment).toBe('table');
    const columns = { ...table, props: { ...table.props, stripedColumns: true } };
    expect(contentCssPath(columns, [columns]).segment).toBe('table');
    for (const block of [striped, columns, createBootstrapBlock('Text', 'text'), createBootstrapBlock('CardBody', 'body'), createBootstrapBlock('Container', 'container')]) {
        const view = render(<BootstrapBlockRenderer block={block} />);
        expect(view.container.querySelector(contentCssPath(block, [block]).segment)).not.toBeNull();
        view.unmount();
    }
    const heading: ContentBlock = { type: 'Heading', props: { id: 'heading', text: 'Private text', level: 3 } };
    expect(contentCssPath(heading, [heading]).segment).toBe('h3');
    expect(contentCssPath({ type: 'Heading', props: { id: 'empty', text: '' } }, []).segment).toBe('h2');
});
it('covers every registered family and updates selectors when element changes, while ignoring appearance classes', () => {
    for (const type of BOOTSTRAP_BLOCK_TYPES) {
        const block = createBootstrapBlock(type, type, type==='Column'?'row':undefined);
        const css = contentCssPath(block, [block]);
        expect(css.segment).toMatch(/^[a-z][a-z0-9-]*(?:\.|$)/);
        expect(css.segment).not.toContain(type);
    }
    const cases: readonly [ContentBlock, string][] = [
        [{type:'Text',props:{format: "plain", text: "Text", id:'a',element:'lead'}}, 'p'],
        [{type:'Text',props:{format: "plain", text: "Text", id:'a',element:'h1',textColor:'primary'}}, 'h1'],
        [{type:'CardTitle',props:{format: "plain", text: "Card title", id:'a',element:'h3'}}, 'h3'],
        [{type:'CardTitle',props:{format: "plain", text: "Card title", id:'a'}}, 'div'],
        [{type:'CardSubtitle',props:{format: "plain", text: "Card subtitle", id:'a',element:'h4'}}, 'h4'],
        [{type:'CardSubtitle',props:{format: "plain", text: "Card subtitle", id:'a'}}, 'div'],
        [{type:'Group',props:{id:'a',element:'section'}}, 'section'],
        [{type:'Group',props:{id:'a'}}, 'div'],
        [{type:'ContentList',props:{id:'a',ordered:true}}, 'ol'],
        [{type:'ListGroup',props:{id:'a',numbered:true}}, 'ol'],
        [{type:'Container',props:{id:'a',fluid:true}}, 'div'],
        [{type:'Container',props:{id:'a',fluid:'md'}}, 'div'],
        [{type:'Container',props:{id:'a'}}, 'div'],
        [{type:'Stack',props:{id:'a',direction:'horizontal'}}, 'div'],
        [{type:'Button',props:{id:'a',variant:'danger',outline:true}}, 'button'],
        [{type:'Button',props:{id:'a',action:'link',href:'https://example.com'}}, 'a'],
        [{type:'Callout',props:{text:'',showAfterSeconds:0,hideAfterSeconds:0,id:'a',variant:'warning'}}, 'aside'],
        [{type:'Callout',props:{text:'',showAfterSeconds:0,hideAfterSeconds:0,id:'a'}}, 'aside'],
        [{type:'Badge',props:{text: "Label", id:'a'}}, 'span'],
    ];
    for (const [block, expected] of cases) expect(contentCssPath(block, [block]).segment).toBe(expected);
});
it('keeps sibling positions local and tolerates incomplete ancestry without looping', () => {
    const blocks: ContentBlock[] = [{type:'Group',props:{id:'a',parentId:'b'}},{type:'Group',props:{id:'b',parentId:'a'}},{type:'Paragraph',props:{id:'missing',parentId:'absent',text:'hidden'}}];
    expect(contentCssPath(blocks[0], blocks).path).toBe('div div');
    expect(contentCssPath(blocks[2], blocks).path).toBe('div');
});
