import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { afterEach, expect, it } from 'vitest';
import { CanvasThemeProvider, useCanvasTheme } from "../../../../src/appearance/CanvasTheme";
import { EditorCanvasMenu } from "../../../../src/editor/chrome/EditorCanvasMenu";
import { EditorCanvasSettings } from "../../../../src/editor/chrome/EditorCanvasSettings";
import { EditorIssuesPanel } from "../../../../src/editor/chrome/EditorIssuesPanel";

afterEach(() => { cleanup(); localStorage.clear(); });
function CurrentPreferences() {
    const state = useCanvasTheme();
    return <output aria-label="Saved canvas">{JSON.stringify({theme:state?.theme, mode:state?.colorMode,width:state?.width})}</output>;
}
it.each(['content', 'lesson'] as const)('restores independent %s canvas fields after reopening', editor => {
    document.documentElement.dataset.bsTheme = 'light';
    const view = () => <CanvasThemeProvider editor={editor}><EditorCanvasSettings /><CurrentPreferences /></CanvasThemeProvider>;
    const first = render(view());
    fireEvent.change(screen.getByRole('combobox', {name:'Canvas theme'}), {target:{value:'Darkly'}});
    fireEvent.change(screen.getByRole('combobox', {name:'Canvas variant'}), {target:{value:'dark'}});
    fireEvent.change(screen.getByRole('combobox', {name:'Canvas width'}), {target:{value:'1200'}});
    expect(screen.getByLabelText('Saved canvas')).toHaveTextContent('"width":1200');
    expect(document.documentElement.dataset.bsTheme).toBe('light');
    first.unmount(); render(view());
    expect(screen.getByRole('combobox', {name:'Canvas theme'})).toHaveValue('Darkly');
    expect(screen.getByRole('combobox', {name:'Canvas variant'})).toHaveValue('dark');
    expect(screen.getByRole('combobox', {name:'Canvas width'})).toHaveValue('1200');
    fireEvent.change(screen.getByRole('combobox', {name:'Canvas width'}), {target:{value:'fluid'}});
    expect(screen.getByLabelText('Saved canvas')).toHaveTextContent('"width":null');
});
it('retains custom widths and the standalone host width field', () => {
    function CustomWidth() {
        const state = useCanvasTheme();
        return <button onClick={() => state?.setWidth(1030)}>Custom width</button>;
    }
    const view = render(<CanvasThemeProvider><CustomWidth /><EditorCanvasSettings /></CanvasThemeProvider>);
    fireEvent.click(screen.getByRole('button', {name:'Custom width'}));
    expect(screen.getByRole('option', {name:'Custom (1030px)'})).toBeInTheDocument();
    view.unmount();
    render(<EditorCanvasSettings fallbackWidth={<select aria-label="Host width"><option>Available</option></select>} />);
    expect(screen.getByRole('combobox', {name:'Host width'})).toBeVisible();
});
it('uses one Issues disclosure for empty and populated results', () => {
    const view = render(<EditorIssuesPanel count={0} />);
    expect(screen.getByLabelText('Issues')).toHaveAttribute('open');
    expect(screen.getByText('Issues (0)')).toBeVisible();
    expect(screen.getByText('No issues')).toBeVisible();
    view.rerender(<EditorIssuesPanel count={1}><button>Fix heading</button></EditorIssuesPanel>);
    expect(screen.getByText('Issues (1)')).toBeVisible();
    expect(screen.getByRole('button', {name:'Fix heading'})).toBeVisible();
    expect(screen.queryByText('No issues')).not.toBeInTheDocument();
});

it('portals canvas preferences outside clipping panels and keeps fields usable until Escape closes the menu', async () => {
    render(<CanvasThemeProvider editor="lesson"><EditorCanvasMenu /><CurrentPreferences /></CanvasThemeProvider>);
    const toggle = screen.getByRole('button', {name: 'Canvas settings'});
    expect(toggle).toHaveClass('nav-link');
    expect(toggle).not.toHaveClass('btn');
    expect(toggle).toHaveAttribute('title', 'Canvas settings');
    expect(screen.queryByRole('combobox', {name: 'Canvas theme'})).not.toBeInTheDocument();
    fireEvent.click(toggle);
    fireEvent.change(screen.getByRole('combobox', {name: 'Canvas theme'}), {target: {value: 'Flatly'}});
    fireEvent.change(screen.getByRole('combobox', {name: 'Canvas width'}), {target: {value: '1200'}});
    expect(toggle).toHaveAttribute('aria-expanded', 'true');
    const menu = screen.getByRole('combobox', {name:'Canvas width'}).closest('.editor-canvas-menu-fields');
    expect(menu?.parentElement).toBe(document.body);
    expect(screen.getByLabelText('Saved canvas')).toHaveTextContent('"theme":"Flatly"');
    expect(screen.getByLabelText('Saved canvas')).toHaveTextContent('"width":1200');
    fireEvent.keyDown(screen.getByRole('combobox', {name:'Canvas width'}), {key:'Escape', code:'Escape'});
    await waitFor(()=>expect(toggle).toHaveAttribute('aria-expanded','false'));
});
