import { cleanup, render, screen } from '@testing-library/react';
import { afterEach, expect, it, vi } from 'vitest';
import { bootstrapBlockDefinition, createBootstrapBlock, isBootstrapBlock } from "../../../../src/blocks/bootstrap/bootstrapRegistry";
import type { ContentBlock } from "../../../../src/document/contentModel";
import { ContentOutline } from "../../../../src/editor/outline/ContentOutline";
import { ComponentPickerIcon } from "../../../../src/editor/palette/ComponentPickerIcon";
afterEach(cleanup);
it('reuses picker icons and removes repeated family words only with ancestor context', () => {
    const blocks: ContentBlock[] = [
        createBootstrapBlock('Navbar', 'navbar'),
        createBootstrapBlock('NavbarBrand', 'brand', 'navbar'),
        createBootstrapBlock('NavbarToggle', 'toggle', 'navbar'),
        createBootstrapBlock('NavbarCollapse', 'collapse', 'navbar'),
        createBootstrapBlock('NavbarBrand', 'detached'),
        createBootstrapBlock('Card', 'card'),
        createBootstrapBlock('CardBody', 'body', 'card'),
        createBootstrapBlock('CardTitle', 'title', 'body'),
    ];
    render(<ContentOutline visibleBlocks={blocks} orderedBlocks={blocks} blocks={blocks} selected={undefined} selectionPath={[]} collapsedBlocks={new Set()}
        componentLabel={block => isBootstrapBlock(block) ? bootstrapBlockDefinition(block.type).label : block.type}
        toggleBranch={vi.fn()} selectionKey={vi.fn()} selectBlock={vi.fn()} moveBlock={vi.fn()} duplicateBlock={vi.fn()} deleteBlock={vi.fn()} />);
    for (const [full, short] of [['2. Navbar brand', 'Brand'], ['3. Navbar toggle', 'Toggle'], ['4. Navbar collapse', 'Collapse'], ['5. Navbar brand', 'Navbar brand'], ['7. Card body', 'Body'], ['8. Card title', 'Title']]) {
        const row = screen.getByRole('button', { name: full });
        expect(row).toHaveTextContent(short);
        expect(row.querySelector('.content-outline-selector')).toHaveTextContent(new RegExp(`^${short}$`));
        expect(row.querySelector('svg')).toHaveAttribute('aria-hidden', 'true');
    }
    const picker = render(<ComponentPickerIcon type="NavbarBrand" />);
    expect(screen.getByRole('button', { name: '2. Navbar brand' }).querySelector('svg')?.innerHTML).toBe(picker.container.querySelector('svg')?.innerHTML);
});
