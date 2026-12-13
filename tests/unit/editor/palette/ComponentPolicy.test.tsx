import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, expect, it, vi } from 'vitest';
import { createBootstrapFamily } from "../../../../src/blocks/bootstrap/bootstrapFamilies";
import { BOOTSTRAP_BLOCK_TYPES, bootstrapBlockGroups, createBootstrapBlock } from "../../../../src/blocks/bootstrap/bootstrapRegistry";
import { createComponentPolicy } from "../../../../src/document/validation/componentPolicy";
import { BootstrapProperties } from "../../../../src/editor/inspector/BootstrapProperties";
import { ComponentPicker } from "../../../../src/editor/palette/ComponentPicker";

afterEach(cleanup);
it('limits insertion, nesting and properties to the embedding editor configuration', () => {
    const policy = createComponentPolicy({ types: ['Card', 'CardBody', 'Text'] as const,
        properties: { Text: [{ name: 'text', label: 'Text', kind: 'text' }] } });
    expect(policy.allows('Button')).toBe(false);
    expect(policy.canContain('Card', 'CardBody')).toBe(true);
    expect(policy.canContain('CardBody', 'Text')).toBe(true);
    expect(policy.canContain('CardBody', 'Button')).toBe(false);
    expect(policy.canContain('Tabs', 'Text')).toBe(false);
    expect(policy.definition('Card').allowedChildren).toEqual(['CardBody']);
    expect(() => policy.definition('Button')).toThrow('Unsupported content component');
    const insert = vi.fn();
    render(<ComponentPicker groups={policy.groups} label={(type) => policy.definition(type).label}
        canInsert={() => true} full={false} onInsert={insert} />);
    expect(screen.queryByRole('button', { name: 'Button' })).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole('tab', { name: 'Components' }));
    fireEvent.click(screen.getByRole('button', { name: 'Card' }));
    expect(insert).toHaveBeenCalledWith('Card');
    cleanup();
    render(<BootstrapProperties block={createBootstrapBlock('Text', 'text')}
        properties={policy.definition('Text').properties} acceptsValue={() => true} onChange={vi.fn()} />);
    expect(screen.queryByRole('combobox')).not.toBeInTheDocument();
});
it('creates compound families with supplied image defaults and retains local text semantics', () => {
    for (const type of ['Accordion', 'Tabs', 'Carousel', 'ButtonGroup', 'Dropdown', 'Breadcrumb', 'Ratio', 'Table', 'ContentList', 'DescriptionList', 'Card', 'CardGroup', 'ListGroup', 'Figure', 'Cite', 'Group', 'Button'] as const) {
        const family = createBootstrapFamily(type, undefined, (id, parentId) => ({type:'Image', props:{id,parentId,src:'/host-image',alt:'Host image',caption:'',size:'full',alignment:'center'}}));
        expect(new Set(family.additions.map((block) => block.props.id)).size).toBe(family.additions.length);
        expect(family.additions[0]).toBe(family.block);
        if (type === 'Ratio') expect(family.additions[1]).toMatchObject({type:'Image',props:{src:'/host-image'}});
        if (type === 'Cite') expect(family.additions[1]).toMatchObject({type:'Text',props:{element:'span'}});
    }
    const cite = createBootstrapBlock('Cite','cite');
    expect(createBootstrapFamily('Text', cite, () => {throw new Error('Unexpected image');}).block.props).toMatchObject({element:'span',parentId:'cite'});
});

it('uses documentation categories and keeps every component in one family location', () => {
    expect(bootstrapBlockGroups.map(group => group.label)).toEqual(['Layout', 'Content', 'Forms', 'Components']);
    const types = bootstrapBlockGroups.flatMap(group => [...group.types]);
    expect(new Set(types).size).toBe(types.length);
    expect([...types].sort()).toEqual([...BOOTSTRAP_BLOCK_TYPES].sort());
    for (const family of [
        ['Accordion', 'AccordionItem'],
        ['Tabs', 'Tab', 'TabContainer', 'TabContent', 'TabPane'],
        ['Dropdown', 'DropdownHeader', 'DropdownItem', 'DropdownDivider'],
        ['Navbar', 'NavbarBrand', 'NavbarToggle', 'NavbarCollapse'],
        ['InputGroup', 'InputGroupText'],
        ['Table', 'TableCaption', 'TableHead', 'TableBody', 'TableFoot', 'TableRow', 'TableHeader', 'TableCell'],
        ['Card', 'CardHeader', 'CardBody', 'CardFooter', 'CardTitle', 'CardSubtitle', 'CardText', 'CardLink', 'CardImage', 'CardImageOverlay', 'CardGroup'],
    ]) {
        const positions = family.map(type => types.findIndex(candidate => candidate === type));
        expect(positions.every(index => index >= 0)).toBe(true);
        expect(positions).toEqual(Array.from({length: family.length}, (_, index) => (positions[0] ?? -1) + index));
    }
});

it('constructs restricted starters without excluded descendants or orphaned grandchildren', () => {
    const policy = createComponentPolicy({ types: ['Card', 'CardBody', 'CardText', 'Table', 'TableRow', 'Ratio'] as const });
    const image = vi.fn((): never => { throw new Error('Excluded image factory called'); });
    const card = policy.createFamily('Card', undefined, image);
    expect(card.additions.map(block => block.type)).toEqual(['Card', 'CardBody', 'CardText']);
    expect(card.additions[2].props.parentId).toBe(card.additions[1].props.id);
    expect(policy.createFamily('Table', undefined, image).additions).toHaveLength(1);
    expect(policy.createFamily('Ratio', undefined, image).additions).toHaveLength(1);
    expect(() => policy.createFamily('CardBody', undefined, image)).toThrow(/Cannot insert CardBody/);
    expect(() => policy.createFamily('Button', undefined, image)).toThrow(/component policy/);
    expect(image).not.toHaveBeenCalled();
});
