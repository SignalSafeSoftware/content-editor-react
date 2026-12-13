import { createBootstrapBlock, isBootstrapBlockType } from '../../blocks/bootstrap/bootstrapRegistry';
import { authoringUuid } from '../authoringUuid';
import type { ContentBlock } from '../contentModel';
import { requiredParents } from '../tree/contentContainment';
import { reusableContentIssues } from '../validation/contentTreeValidation';
import { blockFamily, duplicateBlocks } from './authoringActions';

/** Copy a detached family, restoring required owners through the canonical containment policy. */
export function copyContentFamily(
    source: readonly ContentBlock[], target: readonly ContentBlock[], id: string,
    options: Readonly<{ maxBlocks: number }>,
): ContentBlock[] | null {
    if (!Number.isSafeInteger(options.maxBlocks) || options.maxBlocks < 0) return null;
    const family = blockFamily(source, id);
    const root = family.find(block => block.props.id === id);
    if (!root) return null;
    const owners = requiredOwnerChain(root);
    if (!owners) return null;
    const copies = duplicateBlocks(family, undefined, true);
    const copiedRoot = copies[family.indexOf(root)];
    // Structural containment is necessary but compound rendering also needs a live selection context.
    const context = copiedTabContext(copiedRoot, copies, owners);
    if (!context) return null;
    for (const owner of owners) applyOwnerContext(owner, copiedRoot, context);
    const wrappers = owners.map((owner, index) => withParent(owner, index ? owners[index - 1].props.id : undefined));
    const rootIndex = family.indexOf(root);
    const copied = copies.map((block, index) => index === rootIndex
        ? withParent(block, owners.at(-1)?.props.id) : block);
    const content: ContentBlock[] = [...target, ...wrappers.slice(0, 1), ...context, ...wrappers.slice(1), ...copied];
    return content.length > options.maxBlocks || reusableContentIssues(content).length ? null : content;
}

function requiredOwnerChain(root: ContentBlock): ContentBlock[] | null {
    const owners: ContentBlock[] = [];
    const visited = new Set<string>();
    let childType = root.type;
    while (requiredParents[childType]?.length) {
        if (visited.has(childType)) return null;
        visited.add(childType);
        const choices = requiredParents[childType];
        const type = choices.includes('TableBody') ? 'TableBody' : choices[0];
        if (!isBootstrapBlockType(type)) return null;
        const owner = createBootstrapBlock(type, authoringUuid());
        owners.unshift(owner);
        childType = owner.type;
    }
    return owners;
}

function copiedTabContext(copiedRoot: ContentBlock, copies: readonly ContentBlock[], owners: ContentBlock[]): ContentBlock[] | null {
    const context: ContentBlock[] = [];
    if (copiedRoot.type === 'TabPane' || copiedRoot.type === 'TabContent') {
        const panes = copiedRoot.type === 'TabPane' ? [copiedRoot] : copies.filter(
            (block): block is Extract<ContentBlock, { type: 'TabPane' }> => block.type === 'TabPane' && block.props.parentId === copiedRoot.props.id,
        );
        const container = createBootstrapBlock('TabContainer', authoringUuid());
        const nav = createBootstrapBlock('Nav', authoringUuid(), container.props.id);
        if (container.type !== 'TabContainer' || nav.type !== 'Nav') return null;
        container.props.defaultActiveKey = panes[0]?.props.eventKey ?? '';
        nav.props.variant = 'tabs';
        context.push(nav);
        for (const [index, pane] of panes.entries()) {
            const link = createBootstrapBlock('NavLink', authoringUuid(), nav.props.id);
            if (link.type !== 'NavLink') return null;
            link.props.eventKey = pane.props.eventKey;
            link.props.text = panes.length === 1 ? 'Copied tab' : `Copied tab ${index + 1}`;
            context.push(link);
        }
        owners.unshift(container);
    }
    return context;
}

function applyOwnerContext(owner: ContentBlock, copiedRoot: ContentBlock, context: ContentBlock[]) {

        if ((owner.type === 'Tabs' && copiedRoot.type === 'Tab') ||
            (owner.type === 'Accordion' && copiedRoot.type === 'AccordionItem') ||
            (owner.type === 'Carousel' && copiedRoot.type === 'CarouselItem'))
            owner.props.defaultActiveKey = copiedRoot.props.eventKey;
        if (owner.type === 'Navbar' && copiedRoot.type === 'NavbarCollapse')
            context.push(createBootstrapBlock('NavbarToggle', authoringUuid(), owner.props.id));
        if (owner.type === 'Navbar' && copiedRoot.type === 'NavbarToggle')
            context.push(createBootstrapBlock('NavbarCollapse', authoringUuid(), owner.props.id));

}

    function withParent<Block extends ContentBlock>(block: Block, parentId?: string): Block {
        const props = { ...block.props };
        delete props.parentId;
        return { ...block, props: { ...props, ...(parentId ? { parentId } : {}) } };
    }
