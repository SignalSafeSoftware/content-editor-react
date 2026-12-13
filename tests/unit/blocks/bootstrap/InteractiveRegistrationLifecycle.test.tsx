import { createBootstrapBlock } from '@signalsafe/content-editor-react/bootstrapRegistry';
import { InteractiveBootstrapBlock } from '@signalsafe/content-editor-react/InteractiveBootstrapBlocks';
import {
    cleanup,
    fireEvent,
    render,
    screen,
    waitFor,
} from '@testing-library/react';
import { useState } from 'react';
import { afterEach, expect, it } from 'vitest';
import { ContentInteractionProvider } from "../../../../src/runtime/ContentInteractionProvider";

afterEach(cleanup);

it('unregisters a removed selected tab while its parent stays mounted and registers it again on restore', async () => {
    const tabs = createBootstrapBlock('Tabs', 'tabs');
    tabs.props.defaultActiveKey = 'first';
    const first = createBootstrapBlock('Tab', 'first', 'tabs');
    first.props.eventKey = 'first';
    first.props.title = 'First';
    const second = createBootstrapBlock('Tab', 'second', 'tabs');
    second.props.eventKey = 'second';
    second.props.title = 'Second';
    function Host() {
        const [includeFirst, setIncludeFirst] = useState(true);
        return (
            <ContentInteractionProvider>
                <button onClick={() => setIncludeFirst(false)}>
                    Remove first tab
                </button>
                <button onClick={() => setIncludeFirst(true)}>
                    Restore first tab
                </button>
                <InteractiveBootstrapBlock block={tabs} shared={{}}>
                    {includeFirst && (
                        <InteractiveBootstrapBlock block={first} shared={{}}>
                            First content
                        </InteractiveBootstrapBlock>
                    )}
                    <InteractiveBootstrapBlock block={second} shared={{}}>
                        Second content
                    </InteractiveBootstrapBlock>
                </InteractiveBootstrapBlock>
            </ContentInteractionProvider>
        );
    }
    const view = render(<Host />);
    expect(await screen.findByRole('tab', { name: 'First' })).toHaveAttribute(
        'aria-selected',
        'true',
    );
    expect(screen.getByRole('tabpanel', { name: 'First' })).toHaveTextContent(
        'First content',
    );
    fireEvent.click(screen.getByRole('button', { name: 'Remove first tab' }));
    await waitFor(() =>
        expect(
            screen.queryByRole('tab', { name: 'First' }),
        ).not.toBeInTheDocument(),
    );
    expect(screen.getAllByRole('tab')).toHaveLength(1);
    expect(screen.getByRole('tab', { name: 'Second' })).toHaveAttribute(
        'aria-selected',
        'true',
    );
    expect(screen.getByRole('tabpanel', { name: 'Second' })).toHaveTextContent(
        'Second content',
    );
    expect(screen.queryByText('First content')).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Restore first tab' }));
    await waitFor(() => expect(screen.getAllByRole('tab')).toHaveLength(2));
    expect(screen.getByRole('tab', { name: 'First' })).toHaveAttribute(
        'aria-selected',
        'true',
    );
    expect(screen.getByRole('tabpanel', { name: 'First' })).toHaveTextContent(
        'First content',
    );
    fireEvent.click(screen.getByRole('tab', { name: 'Second' }));
    expect(screen.getByRole('tab', { name: 'Second' })).toHaveAttribute(
        'aria-selected',
        'true',
    );
    expect(screen.getByRole('tabpanel', { name: 'Second' })).toBeVisible();
    expect(
        screen.queryByRole('tabpanel', { name: 'First' }),
    ).not.toBeInTheDocument();
    view.unmount();
    expect(screen.queryByRole('tablist')).not.toBeInTheDocument();
});
