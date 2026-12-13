import { cleanup, render } from '@testing-library/react';
import { afterEach, expect, it, vi } from 'vitest';
import { BootstrapBlockRenderer } from "../../../../src/blocks/bootstrap/BootstrapBlockRenderer";
import { createBootstrapBlock } from "../../../../src/blocks/bootstrap/bootstrapRegistry";
afterEach(cleanup);
it('exposes the multiple-progress surface to host selection and drag adapters', () => {
    const group = createBootstrapBlock('ProgressGroup','progress-group');
    const ref = vi.fn();
    const view = render(<BootstrapBlockRenderer block={group} elementRef={ref}><BootstrapBlockRenderer block={createBootstrapBlock('Progress','bar','progress-group')} /></BootstrapBlockRenderer>);
    expect(ref).toHaveBeenCalledWith(view.container.querySelector('.progress'));
    expect(view.container.querySelector('.progress > .progress-bar')).not.toBeNull();
});
