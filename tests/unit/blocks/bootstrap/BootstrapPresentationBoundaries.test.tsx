import { BootstrapBlockRenderer } from '@signalsafe/content-editor-react/BootstrapBlockRenderer';
import { createBootstrapBlock } from '@signalsafe/content-editor-react/bootstrapRegistry';
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { afterEach, expect, it, vi } from 'vitest';
import { ContentInteractionProvider } from "../../../../src/runtime/ContentInteractionProvider";
afterEach(cleanup);

it('keeps authored presentation overrides, list semantics and dismissible-alert state', async () => {
    const stack = createBootstrapBlock('Stack', 'stack');
    Object.assign(stack.props, {
        alignment: 'center',
        spacing: 'relaxed',
        background: 'dark',
        wrap: true,
        ariaLabel: 'Authored stack',
    });
    const list = createBootstrapBlock('ContentList', 'list');
    Object.assign(list.props, { ordered: true, unstyled: true, inline: true });
    const alert = createBootstrapBlock('Alert', 'alert');
    alert.props.dismissible = true;
    render(
        <ContentInteractionProvider blocks={[stack, list, alert]}>
            <BootstrapBlockRenderer
                block={stack}
                surfaceProps={{
                    className: 'host-class',
                    'aria-label': 'Host fallback',
                    style: { color: 'red' },
                }}
            >
                Stack content
            </BootstrapBlockRenderer>
            <BootstrapBlockRenderer block={list}>
                <li>Authored list</li>
            </BootstrapBlockRenderer>
            <BootstrapBlockRenderer block={alert}>Dismissible content</BootstrapBlockRenderer>
        </ContentInteractionProvider>,
    );
    expect(screen.getByLabelText('Authored stack')).toHaveClass(
        'host-class',
        'p-5',
        'bg-dark',
        'text-center',
        'flex-wrap',
    );
    expect(screen.getByText('Authored list').parentElement?.tagName).toBe('OL');
    expect(screen.getByText('Authored list').parentElement).toHaveClass(
        'list-inline',
        'list-unstyled',
    );
    fireEvent.click(screen.getByRole('button', { name: 'Close alert' }));
    await waitFor(() => expect(screen.queryByText('Dismissible content')).not.toBeInTheDocument());
});

it('renders lead prose and explicit child slots without discarding semantic card text', () => {
    const lead = createBootstrapBlock('Text', 'lead');
    lead.props.element = 'lead';
    lead.props.text = 'Lead prose';
    const title = createBootstrapBlock('CardTitle', 'title');
    title.props.text = 'Fallback title';
    const subtitle = createBootstrapBlock('CardSubtitle', 'subtitle');
    subtitle.props.text = 'Fallback subtitle';
    const text = createBootstrapBlock('CardText', 'text');
    text.props.text = 'Fallback text';
    render(
        <>
            <BootstrapBlockRenderer block={lead} />
            <BootstrapBlockRenderer block={title}>Title slot</BootstrapBlockRenderer>
            <BootstrapBlockRenderer block={subtitle}>Subtitle slot</BootstrapBlockRenderer>
            <BootstrapBlockRenderer block={text}>Text slot</BootstrapBlockRenderer>
        </>,
    );
    expect(screen.getByText('Lead prose')).toHaveClass('lead');
    expect(screen.getByText('Title slot')).toHaveClass('card-title');
    expect(screen.getByText('Subtitle slot')).toHaveClass('card-subtitle');
    expect(screen.getByText('Text slot')).toHaveClass('card-text');
    expect(screen.queryByText(/Fallback/)).not.toBeInTheDocument();
});

it('honors column stripes, compact responsive tables and numbered horizontal list groups', () => {
    const table = createBootstrapBlock('Table', 'table');
    Object.assign(table.props, {
        stripedColumns: true,
        compact: true,
        captionTop: true,
        responsive: true,
        responsiveBreakpoint: 'md',
        variant: 'dark',
        borderless: true,
    });
    const list = createBootstrapBlock('ListGroup', 'list');
    Object.assign(list.props, { numbered: true, horizontalBreakpoint: 'lg' });
    const flush = createBootstrapBlock('ListGroup', 'flush-list');
    flush.props.flush = true;
    render(
        <>
            <BootstrapBlockRenderer block={table}>
                <tbody>
                    <tr>
                        <td>Table value</td>
                    </tr>
                </tbody>
            </BootstrapBlockRenderer>
            <BootstrapBlockRenderer block={list}>
                <li>List value</li>
            </BootstrapBlockRenderer>
            <BootstrapBlockRenderer block={flush}><li>Flush list value</li></BootstrapBlockRenderer>
        </>,
    );
    expect(screen.getByRole('table')).toHaveClass(
        'table-striped-columns',
        'table-sm',
        'caption-top',
        'table-dark',
        'table-borderless',
    );
    expect(screen.getByRole('table').parentElement).toHaveClass('table-responsive-md');
    expect(screen.getByText('List value').parentElement).toHaveClass(
        'list-group-numbered',
        'list-group-horizontal-lg',
    );
    expect(screen.getByText('List value').parentElement?.tagName).toBe('OL');
    expect(screen.getByText('Flush list value').parentElement).toHaveClass('list-group-flush');
});

it('keeps image placeholders inert and applies explicit aspect ratios without requiring an object-fit override', () => {
    const image = createBootstrapBlock('CardImage', 'image');
    Object.assign(image.props, {
        src: '#unresolved',
        alt: 'Unavailable asset',
        aspectRatio: '4x3',
        objectFit: null,
        thumbnail: true,
    });
    render(<BootstrapBlockRenderer block={image} />);
    expect(screen.getByRole('img', { name: 'Unavailable asset' })).not.toHaveAttribute('src');
    expect(screen.getByRole('img')).toHaveClass('img-thumbnail');
    expect(screen.getByRole('img')).toHaveStyle({ aspectRatio: '4 / 3', objectFit: 'cover' });
});

it.each([
    ['https://www.youtube-nocookie.com/embed/video', true],
    ['https://player.vimeo.com/video/123', true],
    ['https://username@www.youtube-nocookie.com/embed/video', false],
    ['https://:password@www.youtube-nocookie.com/embed/video', false],
    ['https://www.youtube-nocookie.com:444/embed/video', false],
    ['https://www.youtube-nocookie.com/embed/video#fragment', false],
    ['http://www.youtube-nocookie.com/embed/video', false],
    ['https://www.youtube-nocookie.com/watch/video', false],
    ['https://player.vimeo.com/profile/123', false],
    ['https://evil.test/embed/video', false],
    ['invalid URL', false],
    ['', false],
])('keeps the embed allowlist boundary for %s', (src, allowed) => {
    const embed = createBootstrapBlock('Embed', 'embed');
    embed.props.src = src;
    embed.props.title = 'External media';
    render(<BootstrapBlockRenderer block={embed} />);
    const frame = screen.getByTitle('External media');
    if (allowed) {
        expect(frame.tagName).toBe('IFRAME');
        expect(frame).toHaveAttribute('src', src);
        expect(frame).toHaveAttribute('sandbox', 'allow-scripts allow-same-origin allow-presentation');
        expect(frame).toHaveAttribute('referrerpolicy', 'no-referrer');
    } else {
        expect(frame).toBe(screen.getByRole('img', { name: 'External media' }));
        expect(frame).toHaveStyle({ width: '300px', height: '150px', maxWidth: '100%' });
        expect(frame).not.toHaveAttribute('src');
        expect(document.querySelector('iframe')).toBeNull();
    }
});

it('preserves authored labels and interactive surface overrides on an empty embed', () => {
    const embed = createBootstrapBlock('Embed', 'empty-media');
    embed.props.ariaLabel = 'Authored media';
    const select = vi.fn();
    const elementRef = vi.fn();
    render(
        <BootstrapBlockRenderer block={embed} elementRef={elementRef} surfaceProps={{
            role: 'button', tabIndex: 0, className: 'custom-media',
            style: { width: 220, height: 100 }, onClick: select,
        }} />
    );
    const placeholder = screen.getByRole('button', { name: 'Authored media' });
    expect(placeholder).toHaveClass('custom-media', 'border');
    expect(placeholder).toHaveStyle({ width: '220px', height: '100px' });
    expect(placeholder).toHaveAttribute('tabindex', '0');
    expect(elementRef).toHaveBeenCalledWith(placeholder);
    fireEvent.click(placeholder);
    expect(select).toHaveBeenCalledOnce();
});

it('preserves native default presentation for omitted padding, unconstrained image fit and nonwrapping layouts', () => {
    const stack = createBootstrapBlock('Stack', 'nowrap');
    stack.props.wrap = false;
    const divider = createBootstrapBlock('Divider', 'vertical');
    divider.props.direction = 'vertical';
    const container = createBootstrapBlock('Container', 'padding');
    delete container.props.padding;
    const image = createBootstrapBlock('CardImage', 'unconstrained');
    image.props.src = '/image.png';
    delete image.props.objectFit;
    const table = createBootstrapBlock('Table', 'plain');
    table.props.responsive = false;
    render(
        <>
            <BootstrapBlockRenderer block={stack}>No wrapping</BootstrapBlockRenderer>
            <BootstrapBlockRenderer block={divider} />
            <BootstrapBlockRenderer block={container}>Default padding</BootstrapBlockRenderer>
            <BootstrapBlockRenderer block={image} />
            <BootstrapBlockRenderer block={table}>
                <tbody>
                    <tr>
                        <td>Unwrapped table</td>
                    </tr>
                </tbody>
            </BootstrapBlockRenderer>
        </>,
    );
    expect(screen.getByText('No wrapping')).toHaveClass('flex-nowrap');
    expect(screen.getByRole('separator')).toHaveAttribute('aria-orientation', 'vertical');
    expect(screen.getByText('Default padding')).toHaveClass('p-3');
    expect(screen.getByAltText('')).not.toHaveClass('object-fit-cover');
    expect(screen.getByRole('table').parentElement).not.toHaveClass('table-responsive');
});

it('applies an explicitly authored image fitting class', () => {
    const image = createBootstrapBlock('CardImage', 'contained');
    image.props.src = '/contained.png';
    image.props.alt = 'Contained image';
    image.props.objectFit = 'contain';
    render(<BootstrapBlockRenderer block={image} />);
    expect(screen.getByRole('img', { name: 'Contained image' })).toHaveClass('object-fit-contain');
});

it.each([true, 'sm', 'lg'] as const)('gives authored horizontal layout %s precedence over flush without changing saved data', horizontal => {
    const list = createBootstrapBlock('ListGroup', 'authored-list');
    Object.assign(list.props, { flush: true, horizontal: horizontal === true, horizontalBreakpoint: horizontal === true ? null : horizontal });
    const saved = JSON.stringify(list);
    render(<BootstrapBlockRenderer block={list}><li>Horizontal item</li></BootstrapBlockRenderer>);
    const surface = screen.getByText('Horizontal item').parentElement;
    expect(surface).toHaveClass(horizontal === true ? 'list-group-horizontal' : `list-group-horizontal-${horizontal}`);
    expect(surface).not.toHaveClass('list-group-flush');
    expect(JSON.stringify(list)).toBe(saved);
});

it.each(['CardTitle', 'CardSubtitle'] as const)(
    'preserves omitted %s typography in reading and authoring modes',
    (type) => {
        const block = createBootstrapBlock(type, 'default-card-heading');
        delete block.props.element;
        const headingClass = type === 'CardTitle' ? 'h5' : 'h6';
        const view = render(<BootstrapBlockRenderer block={block} />);
        expect(screen.getByText(block.props.text)).toHaveClass(headingClass);
        expect(screen.getByText(block.props.text).tagName).toBe('DIV');
        view.rerender(
            <ContentInteractionProvider authoring blocks={[block]}>
                <BootstrapBlockRenderer block={block} />
            </ContentInteractionProvider>,
        );
        expect(screen.getByRole('heading', { level: type === 'CardTitle' ? 5 : 6 })).toHaveClass(headingClass);
    },
);
