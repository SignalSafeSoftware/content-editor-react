import { describe, expect, it } from 'vitest';
import { contentDocumentSchema, createContentDocument } from "../../../showcase/src/document/contentDocument";
import { SANDSTONE_EXAMPLE } from "../../../showcase/src/examples/sandstoneExample";
import { EDITOR_THEMES } from "../../../src/appearance/editorThemes";
import { duplicateBlocks, removeBlockFamily } from "../../../src/document/commands/authoringActions";
import { contentBlockSchema } from "../../../src/document/validation/componentValidation";
import { reusableContentIssues } from "../../../src/document/validation/contentTreeValidation";

describe('official Sandstone reference', () => {
    it('preserves all ten reference sections as valid editable components', () => {
        const blocks = SANDSTONE_EXAMPLE.create();
        expect(blocks.length).toBeGreaterThan(800);
        expect(reusableContentIssues(blocks)).toEqual([]);
        expect(() => contentDocumentSchema.parse(createContentDocument(blocks))).not.toThrow();
        expect(blocks.flatMap(block => block.type === 'Text' && block.props.element === 'h1' ? [block.props.text] : [])).toEqual(expect.arrayContaining(['Navbars', 'Buttons', 'Typography', 'Tables', 'Forms', 'Navs', 'Indicators', 'Progress', 'Containers', 'Dialogs']));
    });
    it('includes the missing native navigation, form and compound examples', () => {
        const types = new Set(SANDSTONE_EXAMPLE.create().map(block => block.type));
        for (const type of ['Navbar', 'NavbarBrand', 'NavbarToggle', 'NavbarCollapse', 'Nav', 'NavLink', 'Pagination', 'PaginationItem', 'InputGroup', 'InputGroupText', 'ProgressGroup', 'Accordion', 'AccordionItem', 'TabContainer', 'TabContent', 'TabPane'] as const) expect(types.has(type)).toBe(true);
    });
    it('offers ten local themes', () => { expect(EDITOR_THEMES).toHaveLength(10); });
});

it('keeps form label and tab relationships inside a duplicated reference page', () => {
    const original = SANDSTONE_EXAMPLE.create();
    const copied = duplicateBlocks(original);
    const identities = new Set(copied.map(block => block.props.id));
    expect(copied.every(block => !original.some(source => source.props.id === block.props.id))).toBe(true);
    for (const block of copied) {
        if (block.type === 'FormLabel' && block.props.htmlFor) expect(identities.has(block.props.htmlFor)).toBe(true);
        if (block.type === 'NavLink' && block.props.eventKey) expect(copied.some(pane => pane.type === 'TabPane' && pane.props.eventKey === block.props.eventKey)).toBe(true);
    }
    expect(reusableContentIssues(copied)).toEqual([]);
});
it('clears a label association when its control is removed', () => {
    const blocks = SANDSTONE_EXAMPLE.create();
    const label = blocks.find(block => block.type === 'FormLabel' && block.props.htmlFor);
    if (!label || label.type !== 'FormLabel' || !label.props.htmlFor) throw new Error('Missing label association');
    const remaining = removeBlockFamily(blocks, label.props.htmlFor);
    expect(remaining.find(block => block.props.id === label.props.id)?.props).toMatchObject({htmlFor: null});
});

it('does not insert new appearance or control defaults into existing documents', () => {
    const container = contentBlockSchema.parse({type: 'Container', props: {id: 'old', fluid: true, padding: 3}});
    expect(container.props).not.toHaveProperty('cssClasses');
    expect(container.props).not.toHaveProperty('colorMode');
    const input = contentBlockSchema.parse({type: 'PracticeInput', props: {id: 'old-input', label: 'Email', type: 'email', placeholder: '', defaultValue: '', required: false, disabled: false}});
    expect(input.props).not.toHaveProperty('controlOnly');
    expect(input.props).not.toHaveProperty('readOnly');
    const item = contentBlockSchema.parse({type: 'DropdownItem', props: {id: 'old-menu-item'}});
    expect(item.props).not.toHaveProperty('eventKey');
});
