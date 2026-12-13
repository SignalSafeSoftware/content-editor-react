import { createElement } from 'react';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, expect, it, vi } from 'vitest';
import { BootstrapNavigationBlock } from "../../../../src/blocks/bootstrap/BootstrapNavigationBlocks";
import { ContentRuntimeProvider } from "../../../../src/runtime/ContentRuntime";
import { createBootstrapBlock } from "../../../../src/blocks/bootstrap/bootstrapRegistry";

vi.mock('react-bootstrap', async original => {
    const bootstrap = await original();
    return {
        ...bootstrap,
        Tab: {
            ...bootstrap.Tab,
            // React Bootstrap's public SelectCallback permits a nullable event key.
            Container: ({ activeKey, onSelect, children }) => createElement('section', { 'data-active-key': activeKey },
                createElement('button', { onClick: event => onSelect(null, event) }, 'External deselection'),
                createElement('button', { onClick: event => onSelect('next', event) }, 'External selection'),
                children,
            ),
        },
    };
});

afterEach(cleanup);

it('retains the current tab on nullable external selection events and forwards concrete keys', () => {
    const update = vi.fn();
    const runtime = { authoring: false, playbackActive: false, scopeId: 'host', blockOrder: [],
        state: { tabs: { selected: 'saved' } }, update, execute: vi.fn() };
    const block = createBootstrapBlock('TabContainer', 'tabs');
    const view = render(createElement(ContentRuntimeProvider, { value: runtime },
        createElement(BootstrapNavigationBlock, { block, shared: {} }, 'Current tab content')));
    fireEvent.click(screen.getByRole('button', { name: 'External deselection' }));
    expect(update).not.toHaveBeenCalled();
    expect(view.container.querySelector('[data-active-key]')).toHaveAttribute('data-active-key', 'saved');
    expect(screen.getByText('Current tab content')).toBeVisible();
    fireEvent.click(screen.getByRole('button', { name: 'External selection' }));
    expect(update).toHaveBeenCalledExactlyOnceWith('tabs', { selected: 'next' });
});
