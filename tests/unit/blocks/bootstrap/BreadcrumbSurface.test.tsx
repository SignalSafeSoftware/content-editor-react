import { cleanup, render, screen } from '@testing-library/react';
import { afterEach, expect, it } from 'vitest';
import { BootstrapBlockRenderer } from "../../../../src/blocks/bootstrap/BootstrapBlockRenderer";
import { ContentInteractionProvider } from "../../../../src/runtime/ContentInteractionProvider";
afterEach(cleanup);
it.each([true, false])('applies the breadcrumb skin once with authoring=%s', authoring => {
    const { container } = render(<ContentInteractionProvider authoring={authoring}>
        <BootstrapBlockRenderer block={{ type: 'Breadcrumb', props: { id: 'path', cssClasses: 'breadcrumb custom-path', ariaLabel: 'Location' } }}>
            <BootstrapBlockRenderer block={{ type: 'BreadcrumbItem', props: { id: 'home', parentId: 'path', text: 'Home', active: true } }} />
        </BootstrapBlockRenderer>
    </ContentInteractionProvider>);
    const navigation = screen.getByRole('navigation', { name: 'Location' });
    expect(navigation).not.toHaveClass('breadcrumb');
    expect(navigation).toHaveClass('custom-path');
    expect(navigation.querySelector('ol')).toHaveClass('breadcrumb');
    expect(container.querySelectorAll('.breadcrumb')).toHaveLength(1);
    expect(screen.getByText('Home')).toBeVisible();
});
