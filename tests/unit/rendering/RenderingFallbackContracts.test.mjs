import { createElement } from 'react';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, expect, it, vi } from 'vitest';
import { Navbar } from 'react-bootstrap';
import { BootstrapBlockRenderer } from "../../../src/blocks/bootstrap/BootstrapBlockRenderer";
import { BootstrapNavigationBlock } from "../../../src/blocks/bootstrap/BootstrapNavigationBlocks";
import { BootstrapProgressBlock, BootstrapProgressGroup } from "../../../src/blocks/bootstrap/BootstrapProgressGroup";
import { ContentRuntimeProvider } from "../../../src/runtime/ContentRuntime";
import { ContentImage, IMAGE_DEFAULT_PROPS } from "../../../src/blocks/bootstrap/ContentImage";
import { createBootstrapBlock } from "../../../src/blocks/bootstrap/bootstrapRegistry";
import { sanitizeBootstrapHtml } from "../../../src/rich-text/BootstrapInlineText";

afterEach(cleanup);
const runtime = { authoring: false, playbackActive: false, scopeId: 'scope', state: {}, blockOrder: [], update: () => {}, execute: () => {} };

it('preserves portable inline classes when sanitizing HTML', () => {
    expect(sanitizeBootstrapHtml('<span class="fw-bold text-primary">Kept</span>')).toBe('<span class="fw-bold text-primary">Kept</span>');
});

it('forwards image and row refs and preserves native authored list actions and button sizes', () => {
    const imageRef = vi.fn();
    const rowRef = vi.fn();
    const clicked = vi.fn();
    const image = { type: 'Image', props: { ...IMAGE_DEFAULT_PROPS, id: 'image', src: '/image.png' } };
    const placeholder = createBootstrapBlock('PlaceholderButton', 'placeholder'); placeholder.props.size = 'lg';
    const item = createBootstrapBlock('ListGroupItem', 'item'); item.props.variant = 'primary';
    render(createElement('div', null,
        createElement(BootstrapBlockRenderer, { block: image, elementRef: imageRef }),
        createElement(BootstrapBlockRenderer, { block: createBootstrapBlock('Row', 'row'), elementRef: rowRef }),
        createElement(BootstrapBlockRenderer, { block: placeholder }),
        createElement('ul', null, createElement(BootstrapBlockRenderer, { block: item, surfaceProps: { onClick: clicked } }, 'Action')),
    ));
    expect(imageRef).toHaveBeenCalledWith(expect.any(globalThis.HTMLElement));
    expect(rowRef).toHaveBeenCalledWith(expect.any(globalThis.HTMLElement));
    expect(globalThis.document.getElementById('content-placeholder').querySelector('.placeholder-lg')).toBeInTheDocument();
    fireEvent.click(screen.getByText('Action'));
    expect(clicked).toHaveBeenCalledOnce();
    expect(screen.getByText('Action')).toHaveClass('list-group-item-primary');
});

it.each(['0', 'circle'])('handles image rounding=%s without requiring an object-fit override', rounded => {
    render(createElement(ContentImage, { ...IMAGE_DEFAULT_PROPS, src: '/photo.png', alt: 'Photo', caption: 'Photo caption', rounded, thumbnail: true, aspectRatio: '16x9' }));
    const image = screen.getByRole('img');
    expect(image).toHaveClass('img-thumbnail');
    expect(image.style.objectFit).toBe('cover');
    expect(screen.getByText('Photo caption').tagName).toBe('FIGCAPTION');
});

it('keeps a bare progress group styled and labels its nested progress', () => {
    render(createElement(BootstrapProgressGroup, null,
        createElement(BootstrapProgressBlock, { block: createBootstrapBlock('Progress', 'progress'), shared: {} }),
    ));
    expect(globalThis.document.querySelector('.progress')).toBeInTheDocument();
    expect(globalThis.document.querySelector('.progress-bar')).toBeInTheDocument();
});

it('scopes form labels, supports Bootstrap sizes and omits unsafe navigation URLs', () => {
    const label = createBootstrapBlock('FormLabel', 'label'); Object.assign(label.props, { htmlFor: 'control', cssClasses: 'col-form-label', text: 'Field' });
    const brand = createBootstrapBlock('NavbarBrand', 'brand'); Object.assign(brand.props, { href: 'javascript:alert(1)', text: 'Brand' });
    const nav = createBootstrapBlock('Nav', 'nav'); Object.assign(nav.props, { vertical: true, defaultActiveKey: 'one' });
    const link = createBootstrapBlock('NavLink', 'link'); Object.assign(link.props, { href: 'javascript:alert(1)', text: 'Link' });
    const input = createBootstrapBlock('InputGroup', 'input'); input.props.size = 'lg';
    const pagination = createBootstrapBlock('Pagination', 'pagination'); pagination.props.size = 'lg';
    render(createElement(ContentRuntimeProvider, { value: runtime },
        createElement(BootstrapBlockRenderer, { block: label }),
        createElement(Navbar, null, createElement(BootstrapBlockRenderer, { block: brand }),
            createElement(BootstrapNavigationBlock, { block: createBootstrapBlock('NavbarCollapse', 'collapse'), shared: {} })),
        createElement(BootstrapBlockRenderer, { block: nav }, createElement(BootstrapBlockRenderer, { block: link })),
        createElement(BootstrapBlockRenderer, { block: input }),
        createElement(BootstrapBlockRenderer, { block: pagination }),
    ));
    expect(screen.getByText('Field')).toHaveAttribute('for', 'scope-control');
    expect(screen.getByText('Field')).toHaveClass('col-form-label');
    expect(screen.getByText('Brand')).not.toHaveAttribute('href');
    expect(screen.getByText('Link')).toHaveAttribute('href', '#');
    expect(globalThis.document.querySelector('.nav')).toHaveClass('flex-column');
    expect(globalThis.document.querySelector('.input-group')).toHaveClass('input-group-lg');
    expect(globalThis.document.querySelector('.pagination')).toHaveClass('pagination-lg');
});
