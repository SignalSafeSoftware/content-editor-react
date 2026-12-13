import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, expect, it, vi } from 'vitest';
import { ColumnContent } from "../../../../src/editor/canvas/ColumnContent";
afterEach(cleanup);
it('uses the same empty placeholder and forwards slot attributes and insertion', () => {
    const add = vi.fn();
    const { container, rerender } = render(<ColumnContent empty onAdd={add} data-puck-dropzone="column" className="native-slot" />);
    expect(container.firstChild).toHaveClass('content-column-content', 'native-slot');
    expect(container.firstChild).toHaveAttribute('data-puck-dropzone', 'column');
    fireEvent.click(screen.getByRole('button', { name: 'Add content to Column' }));
    expect(add).toHaveBeenCalledOnce();
    rerender(<ColumnContent empty={false}><p>Authored child</p></ColumnContent>);
    expect(screen.queryByRole('button')).not.toBeInTheDocument();
    expect(screen.getByText('Authored child')).toBeInTheDocument();
});
