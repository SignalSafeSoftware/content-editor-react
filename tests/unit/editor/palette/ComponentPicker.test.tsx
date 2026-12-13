import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, expect, it, vi } from 'vitest';
import { ComponentPicker } from "../../../../src/editor/palette/ComponentPicker";
afterEach(cleanup);
it('uses category tabs with keyboard navigation, valid panel relationships, and labeled icon tiles', () => {
    const insert = vi.fn();
    render(<ComponentPicker groups={[{label:'Text and media',types:['Text','Video']},{label:'Tables',types:['Table','TableRow']}]} label={type=>type} canInsert={type=>type!=='TableRow'} full={false} onInsert={insert} />);
    const first = screen.getByRole('tab',{name:'Text and media'});
    expect(first).toHaveAttribute('aria-selected','true');
    expect(screen.getByRole('button',{name:'Text'}).querySelector('svg')).toHaveAttribute('aria-hidden','true');
    expect(screen.queryByRole('button',{name:'Table'})).not.toBeInTheDocument();
    const panel = screen.getByRole('tabpanel');
    expect(first).toHaveAttribute('aria-controls',panel.id);
    expect(panel.id).not.toMatch(/\s/);
    fireEvent.keyDown(first,{key:'ArrowRight'});
    const tab = screen.getByRole('tab',{name:'Tables'});
    expect(tab).toHaveFocus();
    expect(tab).toHaveAttribute('aria-selected','true');
    expect(screen.getByRole('button',{name:'TableRow'})).toBeDisabled();
    expect(screen.getByRole('button',{name:'TableRow'})).toHaveAttribute('title','Select an owning component in the outline first');
    fireEvent.click(screen.getByRole('button',{name:'Table'}));
    expect(insert).toHaveBeenCalledExactlyOnceWith('Table');
    fireEvent.keyDown(tab,{key:'Home'});
    expect(first).toHaveFocus();
    expect(screen.getByRole('button',{name:'Text'})).toBeVisible();
});
it('keeps host capacity exceptions while blocking full component families', () => {
    render(<ComponentPicker groups={[{label:'Lesson',types:['Heading','Simulator']}]} label={type=>type} canInsert={()=>true} full={type=>type!=='Simulator'} onInsert={vi.fn()} />);
    expect(screen.getByRole('button',{name:'Heading'})).toBeDisabled();
    expect(screen.getByRole('button',{name:'Heading'})).toHaveAttribute('title','Component limit reached');
    expect(screen.getByRole('button',{name:'Simulator'})).toBeEnabled();
});

it('groups families under accessible headings while preserving host filtering and insertion', () => {
    const insert = vi.fn();
    render(<ComponentPicker groups={[{label:'Components',types:['Accordion','AccordionItem','Tabs','TabPane','Dropdown','DropdownItem','Custom']}]} label={type=>type} canInsert={type=>type!=='AccordionItem'} full={false} onInsert={insert} />);
    expect(screen.getAllByRole('heading').map(heading=>heading.textContent)).toEqual(['Accordions','Tabs','Dropdowns','Custom']);
    const accordion = screen.getByRole('region',{name:'Accordions'});
    expect(accordion.querySelectorAll('button')).toHaveLength(2);
    expect(screen.getByRole('button',{name:'AccordionItem'})).toBeDisabled();
    expect(screen.getByRole('region',{name:'Tabs'}).querySelectorAll('button')).toHaveLength(2);
    expect(screen.queryByRole('button',{name:'Tab'})).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole('button',{name:'Dropdown'}));
    expect(insert).toHaveBeenCalledExactlyOnceWith('Dropdown');
});
