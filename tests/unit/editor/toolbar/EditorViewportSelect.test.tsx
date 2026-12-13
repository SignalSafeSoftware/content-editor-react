import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, expect, it, vi } from 'vitest';
import { EditorViewportSelect } from "../../../../src/editor/chrome/EditorViewportSelect";
afterEach(cleanup);
it('offers only the named dropdown and preserves host preset identifiers', () => {
    const change = vi.fn();
    render(<EditorViewportSelect label="Canvas width" value="full" options={[{id:'full',label:'Available'},{id:'mobile',label:'xs (<576px)',width:375}]} onChange={change} />);
    fireEvent.change(screen.getByRole('combobox', {name:'Canvas width'}), {target:{value:'mobile'}});
    expect(change).toHaveBeenCalledExactlyOnceWith('mobile');
    expect(screen.queryByRole('spinbutton')).not.toBeInTheDocument();
    expect(screen.queryByText('Canvas width')).not.toBeInTheDocument();
});
