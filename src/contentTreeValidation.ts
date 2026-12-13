import type { ContentBlock } from './contentModel';
import { requiredParents, structuralChildren, flowParents } from './contentContainment';
import { validInlineMarkup, validContentUrl } from './inlineMarkup';
import { layoutParent } from './layout';
import { parseSpacing } from './spacingShorthand';
type ContentTree = Readonly<{ content: readonly ContentBlock[] }>;
export type ContentTreeIssue = Readonly<{ index: number; property: string; message: string }>;
type BlockIssue = (message: string, property: string) => void;
const visibilityTargets: ReadonlySet<string> = new Set(['Reveal', 'Modal', 'Offcanvas', 'Toast']);
const spacingProperties = [
    'marginSm',
    'marginMd',
    'marginLg',
    'marginXl',
    'marginXxl',
    'paddingSm',
    'paddingMd',
    'paddingLg',
    'paddingXl',
    'paddingXxl',
] as const;
function validResponsiveSpacing(value: string): boolean {
    return parseSpacing(value, 'margin').success;
}
function validEmbedSource(value: string): boolean {
    if (!validContentUrl(value)) return false;
    try {
        const url = new URL(value);
        return (
            url.protocol === 'https:' &&
            !url.hash &&
            ((url.hostname === 'www.youtube-nocookie.com' && url.pathname.startsWith('/embed/')) ||
                (url.hostname === 'player.vimeo.com' && url.pathname.startsWith('/video/')))
        );
    } catch {
        return false;
    }
}
function validateSlideButton(
    block: Extract<ContentBlock, { type: 'Button' | 'DropdownItem' }>,
    blocks: ReadonlyMap<string, ContentBlock>,
    issue: BlockIssue
): void {
    const props = block.props;
    const action = props.action ?? 'none';
    if (action === 'link') {
        if (!props.href || !validContentUrl(props.href, true))
            issue('Link actions require a safe URL.', 'href');
    } else if (props.href != null || props.newWindow)
        issue('Only link actions may use URLs or open a new window.', 'href');
    const requiresTarget = ['toggle', 'show', 'hide', 'select-tab'].includes(action);
    if (requiresTarget && !props.targetId)
        issue('This action requires a target identity.', 'targetId');
    if (!requiresTarget && props.targetId != null)
        issue('This action cannot use a target identity.', 'targetId');
    if (action !== 'select-tab' && props.targetKey != null)
        issue('Only tab actions may use a target key.', 'targetKey');
    const target = props.targetId ? blocks.get(props.targetId) : undefined;
    if (
        ['toggle', 'show', 'hide'].includes(action) &&
        (!target || !visibilityTargets.has(target.type))
    )
        issue('Visibility actions require a reveal, modal, offcanvas or toast target.', 'targetId');
    if (action === 'select-tab') validateTabAction(props, target, blocks, issue);
}
function validateTabAction(
    props: Extract<ContentBlock, { type: 'Button' | 'DropdownItem' }>['props'],
    target: ContentBlock | undefined,
    blocks: ReadonlyMap<string, ContentBlock>,
    issue: BlockIssue,
): void {
    if (target?.type !== 'Tabs') issue('Tab actions require a tabs target.', 'targetId');
    else if (
        !props.targetKey ||
        !Array.from(blocks.values()).some(
            (child) =>
                child.type === 'Tab' &&
                child.props.parentId === target.props.id &&
                child.props.eventKey === props.targetKey &&
                !child.props.disabled
        )
    )
        issue('Tab actions require an enabled direct tab key.', 'targetKey');
}
function validateInteractionBlock(
    block: ContentBlock,
    blocks: ReadonlyMap<string, ContentBlock>,
    issue: BlockIssue
): void {
    for (const property of spacingProperties) {
        const value = block.props[property];
        if (value != null && !validResponsiveSpacing(value))
            issue(
                'Responsive spacing requires one to four safe Bootstrap or length values.',
                property
            );
    }
    if (block.type === 'Button' || block.type === 'DropdownItem')
        validateSlideButton(block, blocks, issue);
    validateCompoundBlock(block, blocks, issue);
    validateRangeBlock(block, issue);
    validateOptionsBlock(block, issue);
    validateMediaBlock(block, issue);

}

function validateCompoundBlock(block: ContentBlock, blocks: ReadonlyMap<string, ContentBlock>, issue: BlockIssue): void {
    if (block.type === 'AccordionItem' || block.type === 'Tab' || block.type === 'CarouselItem') {
        if (!block.props.eventKey) issue('Interactive child keys cannot be empty.', 'eventKey');
    }
    if (block.type === 'Accordion' || block.type === 'Tabs' || block.type === 'Carousel') {
        const keys = Array.from(blocks.values()).flatMap((child) =>
            child.props.parentId === block.props.id && 'eventKey' in child.props
                ? [child.props.eventKey]
                : []
        );
        if (new Set(keys).size !== keys.length)
            issue('Interactive child keys must be unique within their parent.', 'defaultActiveKey');
        if (block.props.defaultActiveKey && !keys.includes(block.props.defaultActiveKey))
            issue('The default active key must name a direct child.', 'defaultActiveKey');
    }

}
function validateRangeBlock(block: ContentBlock, issue: BlockIssue): void {
    if (block.type === 'Progress' || block.type === 'PracticeRange' || block.type === 'FormRange') {
        const min = block.props.min ?? 0;
        const max = block.props.max ?? 100;
        const value =
            block.type === 'Progress' ? (block.props.value ?? 0) : (block.props.defaultValue ?? 0);
        if (max <= min || value < min || value > max)
            issue(
                'Value must fall between increasing minimum and maximum bounds.',
                block.type === 'Progress' ? 'value' : 'defaultValue'
            );
    }

}
function validateOptionsBlock(block: ContentBlock, issue: BlockIssue): void {
    if (block.type === 'PracticeSelect' || block.type === 'FormSelect') {
        const values = (block.props.options ?? []).map((option) => option.value);
        if (new Set(values).size !== values.length)
            issue('Practice option values must be unique.', 'options');
        if (block.props.defaultValue && !values.includes(block.props.defaultValue))
            issue('The default selection must name an option.', 'defaultValue');
    }

}
function validateMediaBlock(block: ContentBlock, issue: BlockIssue): void {
    if (block.type === 'Video' || block.type === 'Audio') {
        const sources = {
            src: block.props.src,
            captionsSrc: block.props.captionsSrc,
            ...(block.type === 'Video' ? { poster: block.props.poster } : {}),
        };
        for (const [property, source] of Object.entries(sources))
            if (source && (source.startsWith('#') || !validContentUrl(source)))
                issue('Media requires a safe web URL or local path.', property);
    }
    if (block.type === 'Embed' && block.props.src && !validEmbedSource(block.props.src))
        issue('Embeds require an approved HTTPS YouTube privacy or Vimeo player URL.', 'src');
    if (
        block.type === 'BreadcrumbItem' &&
        block.props.href &&
        !validContentUrl(block.props.href, true)
    )
        issue('Breadcrumb links require a safe URL.', 'href');
}
function validateFigure(block: ContentBlock, content: ContentTree, issue: (message: string) => void): void {

    const children = content.content.filter(
        (item) => layoutParent(item) === block.props.id
    );
    const captions = children.flatMap((item, index) =>
        item.type === 'Figcaption' ? [index] : []
    );
    if (
        captions.length > 1 ||
        (captions.length === 1 &&
            captions[0] !== 0 &&
            captions[0] !== children.length - 1)
    )
        issue(
            'Figures require at most one caption, before or after their images.'
        );

}
function validateTable(block: ContentBlock, content: ContentTree, issue: (message: string) => void): void {

    const children = content.content.filter(
        (item) => layoutParent(item) === block.props.id
    );
    const singleton = ['TableCaption', 'TableHead', 'TableFoot'];
    if (
        singleton.some(
            (type) => children.filter((item) => item.type === type).length > 1
        )
    )
        issue('Table captions, heads and feet must be unique.');
    const ranks: Readonly<Record<string, number>> = {
        TableCaption: 0,
        TableHead: 1,
        TableBody: 2,
        TableFoot: 3,
    };
    let previousRank = 0;
    if (
        children.some(item => {
            const rank = ranks[item.type] ?? 0;
            const outOfOrder = rank < previousRank;
            previousRank = rank;
            return outOfOrder;
        })
    )
        issue('Table sections must follow caption, head, body and foot order.');

}
function validateAncestors(block: ContentBlock, parent: ContentBlock | undefined, blocks: ReadonlyMap<string, ContentBlock>, issue: (message: string) => void): void {
    const ancestors = new Set([block.props.id]);
    let ancestor = parent;
    let depth = 1;
    while (ancestor) {
        if (ancestors.has(ancestor.props.id)) {
            issue('Component relationships cannot contain cycles.');
            break;
        }
        if (block.type === 'Table' && ancestor.type === 'TableCaption')
            issue('Table captions cannot contain descendant tables.');
        ancestors.add(ancestor.props.id);
        if (++depth > 12) {
            issue('Components cannot be nested more than 12 levels.');
            break;
        }
        const next = layoutParent(ancestor);
        ancestor = next ? blocks.get(next) : undefined;
    }
}
function validateBlockRelationships(
    block: ContentBlock,
    parentId: string | undefined | null,
    parent: ContentBlock | undefined,
    blocks: ReadonlyMap<string, ContentBlock>,
    content: ContentTree,
    issue: (message: string) => void,
): void {
                    const allowedParents = requiredParents[block.type];
                    if (parentId && !parent) issue('The parent component does not exist.');
                    else if (parent && allowedParents && !allowedParents.includes(parent.type))
                        issue('This component cannot belong to the selected parent.');
                    else if (!parent && allowedParents)
                        issue('This component requires an owning parent.');
                    if (
                        parent &&
                        !(
                            structuralChildren[parent.type]?.includes(block.type) ??
                            flowParents.has(parent.type)
                        )
                    )
                        issue('The selected parent cannot contain this component.');
    validateAncestors(block, parent, blocks, issue);
                    if (
                        parent?.type === 'Cite' &&
                        !('element' in block.props && block.props.element === 'span')
                    )
                        issue('Citations contain inline span text only.');
                    if (block.type === 'Figure') validateFigure(block, content, issue);
                    if (block.type === 'Table') validateTable(block, content, issue);
}

/** Common relationships, interactions and safety rules used by every authoring host. */
export function reusableContentIssues(content: readonly ContentBlock[]): ContentTreeIssue[] {
    const issues: ContentTreeIssue[] = [];
    const blocks = new Map(content.map(block => [block.props.id, block]));
    for (const [index, block] of content.entries()) {
        const issue: BlockIssue = (message, property) => issues.push({ index, property, message });
        validateInteractionBlock(block, blocks, issue);
        if ('format' in block.props && block.props.format === 'html' && 'text' in block.props && !validInlineMarkup(block.props.text)) issue('Rich text must contain balanced, supported inline markup and safe links.', 'text');
        const parentId = layoutParent(block);
        validateBlockRelationships(block, parentId, parentId ? blocks.get(parentId) : undefined, blocks, { content }, message => issue(message, 'parentId'));
    }
    return issues;
}
