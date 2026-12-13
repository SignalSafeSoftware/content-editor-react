import { expect, it } from 'vitest';
import { convertSandstone } from '../../showcase/reference/convert.mjs';

const section = content => `<section class="bs-docs-section"><h1>Example</h1>${content}</section>`;
const blocks = content => convertSandstone(section(content)).blocks;

it('strips unknown inline wrappers and event attributes while retaining permitted semantic attributes', () => {
    const result = blocks('<label><mark><strong onclick="throw 1" title="Meaning">Safe</strong></mark><button>Discard button</button></label>');
    expect(result.find(block => block.type === 'FormLabel').props.text).toBe('<strong title="Meaning">Safe</strong>');
    expect(blocks('<a class="dropdown-header">Label</a>').find(block => block.props.text === 'Label').props.element).toBe('span');
    expect(blocks('<div><strong></strong></div>').some(block => block.type === 'Text' && block.props.text === '')).toBe(false);
});

it('imports semantic lists, plain line breaks and table header defaults', () => {
    const result = blocks('<ol class="list-unstyled"><li>First</li><li>Second</li></ol><br class="dropdown-header"><table><tr><th>Header</th></tr></table>');
    expect(result.find(block => block.type === 'ContentList').props).toMatchObject({ ordered: true, unstyled: true });
    expect(result.filter(block => block.type === 'ContentListItem')).toHaveLength(2);
    expect(result.find(block => block.type === 'Text' && block.props.text === '<br>')).toBeDefined();
    expect(result.find(block => block.type === 'TableHeader').props.scope).toBe('col');
});

it('supports controls without labels, range defaults and labels encountered before their checkbox', () => {
    const result = blocks('<label for="check">Remember</label><input id="check" type="checkbox"><input type="radio"><input type="range"><input type="range" min="10" max="30" step="2" value="14"><label for="absent">Unbound label</label>');
    expect(result.filter(block => block.type === 'FormLabel').map(block => block.props.text)).toEqual(['Unbound label']);
    expect(result.filter(block => block.type === 'PracticeCheck').map(block => block.props.label)).toEqual(['Remember', '']);
    expect(result.filter(block => block.type === 'FormRange').map(block => block.props)).toEqual([
        expect.objectContaining({ min: 0, max: 100, step: 1, defaultValue: 50 }),
        expect.objectContaining({ min: 10, max: 30, step: 2, defaultValue: 14 }),
    ]);
});

it('handles navigation and tabs without an active item, an inner container or an href', () => {
    const result = blocks('<nav class="navbar"><a class="navbar-brand">Brand</a></nav><nav class="nav"><a class="nav-link">Link</a></nav><nav class="nav"><a class="nav-link active">Current</a></nav><div class="bs-component"><nav class="nav nav-tabs"><a class="nav-link" href="#pane">Tab</a></nav><div class="tab-content"><div id="pane" class="tab-pane">Contents</div></div></div>');
    expect(result.find(block => block.type === 'NavbarBrand').props.href).toBe('#');
    expect(result.find(block => block.type === 'TabContainer').props.defaultActiveKey).toBe('home');
    const current = result.find(block => block.type === 'NavLink' && block.props.active);
    expect(result.find(block => block.props.id === current.props.parentId).props.defaultActiveKey).toBe(current.props.id);
});

it('preserves dropdown actions without event keys and safe empty progress containers', () => {
    const result = blocks('<div class="dropdown"><button data-bs-toggle="dropdown">Open</button><button class="dropdown-item">Action</button><a class="dropdown-item" href="#details">Details</a></div><div class="progress"></div><a class="card-link">Card link</a>');
    expect(result.find(block => block.type === 'DropdownItem').props).not.toHaveProperty('eventKey');
    expect(result.find(block => block.type === 'DropdownItem' && block.props.text === 'Details').props.eventKey).toBe('details');
    expect(result.some(block => block.type === 'Progress')).toBe(false);
    expect(result.find(block => block.type === 'CardLink').props.href).toBe('#');
    expect(() => blocks('<div class="dropdown"><span>Missing toggle</span></div>')).toThrow('Dropdown has no toggle');
});

it('retains structured accordion bodies and defaults optional tooltip presentation', () => {
    const result = blocks('<div class="accordion"><div class="accordion-item"><button class="accordion-button">Details</button><div class="accordion-body"><p>First</p><p>Second</p></div></div></div><button data-bs-toggle="tooltip">Help</button>');
    const item = result.find(block => block.type === 'AccordionItem');
    expect(result.filter(block => block.props.parentId === item.props.id).map(block => block.props.text)).toEqual(['First', 'Second']);
    expect(result.find(block => block.type === 'Tooltip').props).toMatchObject({ placement: 'top', text: '' });
});

it('fails closed for unknown elements and unresolved action targets', () => {
    expect(() => blocks('<article>Unsupported structure</article>')).toThrow('Unmapped reference element');
    expect(() => blocks('<button data-bs-toggle="offcanvas" data-bs-target="#missing">Open</button>')).toThrow('Missing trigger target missing');
});
