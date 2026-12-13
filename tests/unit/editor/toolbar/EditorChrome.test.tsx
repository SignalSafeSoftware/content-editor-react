import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { createRef } from 'react';
import { afterEach, expect, it, vi } from 'vitest';
import { EditorCanvasToolbar } from "../../../../src/editor/canvas/EditorCanvasToolbar";
import { EditorPanel } from "../../../../src/editor/chrome/EditorPanel";
import { EditorTabs } from "../../../../src/editor/chrome/EditorTabs";
import { EditorCollectionRow } from "../../../../src/editor/collection/EditorCollectionRow";
afterEach(cleanup);
it('keeps panel actions independent of native disclosure and supports unwrapped tree bodies', () => {
    const add = vi.fn();
    const view = render(<EditorPanel title="Pages" actions={<button onClick={add}>Add</button>}><input aria-label="Name" /></EditorPanel>);
    expect(view.container.querySelector('details')).toHaveAttribute('open');
    fireEvent.click(screen.getByRole('button', { name: 'Add' }));
    expect(add).toHaveBeenCalledOnce();
    expect(view.container.querySelector('details')).toHaveAttribute('open');
    fireEvent.click(screen.getByText('Pages'));
    view.rerender(<EditorPanel title="Slides" fields={false} className="tree" label="Slides"><p>Tree</p></EditorPanel>);
    expect(view.container.querySelector('.editor-panel-fields')).toBeNull();
    expect(view.container.querySelector('details')).toHaveAccessibleName('Slides');
});
it('shares tab relationships, pointer activation and complete roving keyboard focus', () => {
    const change = vi.fn();
    const view = render(<EditorTabs id="views" label="Views" items={['Canvas', 'Settings', 'Source']} value="Canvas" onChange={change} />);
    const tabs = screen.getAllByRole('tab');
    expect(tabs[0]).toHaveAttribute('aria-controls', 'views-panel-Canvas');
    fireEvent.click(tabs[2]); expect(change).toHaveBeenLastCalledWith('Source');
    for (const [index, key, target] of [[0, 'ArrowLeft', 2], [2, 'ArrowRight', 0], [0, 'End', 2], [2, 'Home', 0]] as const) {
        fireEvent.keyDown(tabs[index], { key });
        expect(tabs[target]).toHaveFocus();
    }
    change.mockClear(); fireEvent.keyDown(tabs[0], { key: 'Tab' }); expect(change).not.toHaveBeenCalled();
    view.rerender(<EditorTabs id="views" panelId="shared-panel" label="Views" items={['Canvas', 'Source']} value="Source" onChange={change} />);
    expect(screen.getByRole('tab', { name: 'Source' })).toHaveAttribute('aria-controls', 'shared-panel');
    expect(screen.getByRole('tab', { name: 'Source' })).toHaveAttribute('tabindex', '0');
    view.rerender(<EditorTabs id="views" label="Views" items={[]} value="Canvas" onChange={change} />);
    expect(screen.queryByRole('tab')).toBeNull();
});
it('routes root and nested breadcrumb selection while keeping viewport/help controls separate', () => {
    const select = vi.fn();
    const view = render(<EditorCanvasToolbar title="Page" selectedId="text" path={[{ id: 'card', type: 'Card', label: 'Card' }, { id: 'text', type: 'CardText', label: 'Card text' }]} onSelect={select} viewport={<select aria-label="Canvas width"><option>Available</option></select>} actions={<button>Help</button>} />);
    expect(screen.getByRole('button', { name: 'Card text' })).toHaveAttribute('aria-current', 'location');
    expect(screen.getByRole('button', { name: 'Card text' })).toHaveTextContent(/^Text$/);
    expect(screen.getByRole('button', { name: 'Card text' }).querySelector('svg')).toHaveAttribute('aria-hidden', 'true');
    fireEvent.click(screen.getByRole('button', { name: 'Page' })); expect(select).toHaveBeenLastCalledWith('');
    fireEvent.click(screen.getByRole('button', { name: 'Card' })); expect(select).toHaveBeenLastCalledWith('card');
    view.rerender(<EditorCanvasToolbar title="Slide" selectedId="" path={[]} onSelect={select} viewport={null} actions={null} label="Canvas controls" />);
    expect(screen.getByRole('button', { name: 'Slide' })).toHaveAttribute('aria-current', 'location');
});
it('preserves collection selection, expansion, keyboard callbacks and focus refs', () => {
    const select = vi.fn(), toggle = vi.fn(), key = vi.fn(); const ref = createRef<HTMLButtonElement>();
    const props = { id: 'page', index: 0, title: 'Introduction', selected: true, toggleLabel: 'Collapse page', onToggle: toggle, onSelect: select };
    const view = render(<EditorCollectionRow {...props} expanded selectRef={ref} onKeyDown={key} handle={<span>Drag</span>} actions={<button>Duplicate</button>} />);
    fireEvent.click(screen.getByRole('button', { name: 'Collapse page' })); expect(toggle).toHaveBeenCalledOnce();
    fireEvent.click(screen.getByRole('button', { name: '01 Introduction' })); expect(select).toHaveBeenCalledOnce();
    fireEvent.keyDown(ref.current ?? screen.getByRole('button', { name: '01 Introduction' }), { key: 'ArrowDown' }); expect(key).toHaveBeenCalledOnce();
    expect(ref.current).toHaveAttribute('data-outline-collection', 'page');
    view.rerender(<EditorCollectionRow {...props} selected={false} expanded={false} label="1. Introduction" current="step" />);
    expect(screen.getByRole('button', { name: 'Collapse page' })).toHaveAttribute('aria-expanded', 'false');
    view.rerender(<EditorCollectionRow {...props} />); expect(screen.queryByRole('button', { name: 'Collapse page' })).toBeNull();
});

it('collapses deep ancestors while keeping every ancestor selectable', () => {
    const select = vi.fn();
    render(<EditorCanvasToolbar title="Page 1" selectedId="item" path={[{ id: 'section', label: 'Section' }, { id: 'group', label: 'Group' }, { id: 'dropdown', label: 'Dropdown' }, { id: 'item', label: 'Dropdown item' }]} onSelect={select} viewport={null} actions={null} />);
    expect(screen.getByRole('button', { name: 'Section' })).not.toBeVisible();
    expect(screen.getByRole('button', { name: 'Dropdown' })).toBeVisible();
    fireEvent.click(screen.getByLabelText('Show ancestor components'));
    fireEvent.click(screen.getByRole('button', { name: 'Section' }));
    expect(select).toHaveBeenLastCalledWith('section');
});
it('keeps close actions separate from tab selection and preserves wrapped tab keyboard navigation', () => {
    const change = vi.fn();
    const close = vi.fn();
    render(<EditorTabs id="closable" label="Views" items={['Canvas', 'Customers', 'Orders']} value="Customers" onChange={change} onClose={close} closeLabel={name => name === 'Canvas' ? undefined : `Close ${name}`} />);
    fireEvent.click(screen.getByRole('button', {name: 'Close Orders'}));
    expect(close).toHaveBeenCalledWith('Orders');
    expect(change).not.toHaveBeenCalled();
    expect(screen.getByRole('tab', {name: 'Orders'})).not.toContainElement(screen.getByRole('button', {name: 'Close Orders'}));
    fireEvent.keyDown(screen.getByRole('tab', {name: 'Customers'}), {key: 'ArrowRight'});
    expect(change).toHaveBeenCalledWith('Orders');
    expect(screen.getByRole('tab', {name: 'Orders'})).toHaveFocus();
    expect(screen.queryByRole('button', {name: 'Close Canvas'})).not.toBeInTheDocument();
});

it.each([
    ['same-named tables', ['table:public', 'table:archive'], 'Content / course'],
    ['referenced rows', ['table:reference:id', 'table:reference:legacy'], 'Content / course [4]'],
    ['fixed-view labels', ['SQL', 'table:sql'], 'SQL'],
])('uses stable identities when %s display the same label', (_description, items, label) => {
    const change = vi.fn();
    const close = vi.fn();
    render(<EditorTabs id="identities" label="Views" items={items} value={items[1]} getLabel={() => label}
        onChange={change} onClose={close} closeLabel={id => id.startsWith('table:') ? `Close ${label}` : undefined}
        panelId={id => `panel-${id}`} />);
    const tabs = screen.getAllByRole('tab', { name: label });
    expect(tabs).toHaveLength(2);
    expect(tabs[0]).toHaveAttribute('aria-selected', 'false');
    expect(tabs[1]).toHaveAttribute('aria-selected', 'true');
    expect(tabs[0]).toHaveAttribute('aria-controls', `panel-${items[0]}`);
    expect(tabs[1]).toHaveAttribute('aria-controls', `panel-${items[1]}`);
    fireEvent.click(tabs[1]);
    expect(change).toHaveBeenLastCalledWith(items[1]);
    fireEvent.keyDown(tabs[1], { key: 'ArrowLeft' });
    expect(change).toHaveBeenLastCalledWith(items[0]);
    expect(tabs[0]).toHaveFocus();
    const closeButtons = screen.getAllByRole('button', { name: `Close ${label}` });
    fireEvent.click(closeButtons[closeButtons.length - 1]);
    expect(close).toHaveBeenLastCalledWith(items[1]);
});
