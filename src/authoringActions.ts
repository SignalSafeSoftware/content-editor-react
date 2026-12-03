import { authoringUuid } from "./authoringUuid";
import type { ContentBlock } from "./contentModel";
import { layoutParent } from "./layout";
import { stripHtmlTags, stripMarkdownLinks } from './authoringText';

type Block = ContentBlock;
export function blockText(text: string): string {
    return stripMarkdownLinks(stripHtmlTags(text))
        .replace(/[#*_`\n]/g, " ")
        .trim();
}
export function blockLabel(block: Block): string {
    let text = "";
    if ("text" in block.props) text = blockText(block.props.text ?? "");
    else if (block.type === "Image") text = block.props.alt || block.props.caption;
    return text ? `${block.type} · ${text.slice(0, 48)}` : block.type;
}
export function blockFamily(blocks: readonly Block[], id: string): Block[] {
    const ids = new Set([id]);
    const visit = (parent: string) => {
        for (const block of blocks) {
            if (layoutParent(block) !== parent || ids.has(block.props.id))
                continue;
            ids.add(block.props.id);
            visit(block.props.id);
        }
    };
    visit(id);
    return blocks.filter((block) => ids.has(block.props.id));
}
export function duplicateBlocks(
    blocks: readonly Block[],
    identities?: ReadonlyMap<string, string>,
    clearExternalTargets = false,
): Block[] {
    const ids = new Map(
        blocks.map((block) => [
            block.props.id,
            identities?.get(block.props.id) ?? authoringUuid(),
        ]),
    );
    // Every lookup here belongs to the same dense source list used to construct ids.
    // Duplicate source identities deliberately share the last generated identity.
    const sourceIdentity = (id: string): string => ids.get(id) as string;
    function clone<BlockType extends Block>(block: BlockType): BlockType {
        const parent = layoutParent(block);
        const props = block.props;
        const compoundOwner = (candidate: Block): string => {
            let owner = layoutParent(candidate);
            let nav: string | undefined;
            const visited = new Set<string>();
            while (owner && !visited.has(owner)) {
                visited.add(owner);
                const parentBlock = blocks.find(item => item.props.id === owner);
                if (!parentBlock) break;
                if (['Tabs', 'Carousel', 'TabContainer'].includes(parentBlock.type)) return owner;
                if (parentBlock.type === 'Nav') nav ??= owner;
                owner = layoutParent(parentBlock);
            }
            return nav ?? candidate.props.id;
        };
        const keyFor = (owner: string, key: string) => {
            const child = blocks.find(
                (candidate) =>
                    (layoutParent(candidate) === owner || compoundOwner(candidate) === owner) &&
                    (("eventKey" in candidate.props && candidate.props.eventKey === key) || candidate.props.id === key),
            );
            return child ? sourceIdentity(child.props.id) : key;
        };
        const target =
            "targetId" in props && typeof props.targetId === "string"
                ? props.targetId
                : undefined;
        const clearTarget = Boolean(
            clearExternalTargets && target && !ids.has(target),
        );
        return {
            ...structuredClone(block),
            props: {
                ...structuredClone(block.props),
                id: sourceIdentity(block.props.id),
                ...(parent ? { parentId: ids.get(parent) ?? parent } : {}),
                ...duplicateLabelReference(block, ids, clearExternalTargets),
                ...duplicateSelectionReferences(block, compoundOwner, keyFor),
                ...(target
                    ? {
                          targetId: clearTarget
                              ? null
                              : (ids.get(target) ?? target),
                      }
                    : {}),
                ...(target && "targetKey" in props && props.targetKey
                    ? {
                          targetKey: clearTarget
                              ? null
                              : keyFor(target, props.targetKey),
                      }
                    : {}),
                ...(clearTarget ? { action: "none" } : {}),
            },
        };
    }
    return blocks.map(clone);
}

/** Reorder complete sibling families without changing identities or hierarchy. */
export function reorderBlocks(
    blocks: readonly Block[],
    sourceId: string,
    targetId: string,
    after = false,
): Block[] {
    const source = blocks.find((block) => block.props.id === sourceId);
    const target = blocks.find((block) => block.props.id === targetId);
    if (
        !source ||
        !target ||
        source === target ||
        layoutParent(source) !== layoutParent(target)
    )
        return [...blocks];
    const moving = blockFamily(blocks, sourceId);
    const movingIds = new Set(moving.map((block) => block.props.id));
    const rest = blocks.filter((block) => !movingIds.has(block.props.id));
    const targetIds = new Set(
        blockFamily(rest, targetId).map((block) => block.props.id),
    );
    const position = after
        ? rest.reduce(
              (last, block, index) =>
                  targetIds.has(block.props.id) ? index + 1 : last,
              0,
          )
        : rest.findIndex((block) => block.props.id === targetId);
    rest.splice(position, 0, ...moving);
    return rest;
}

/** Remove a subtree and neutralize references to its targets and tab keys. */
export function removeBlockFamily(blocks: readonly Block[], id: string): Block[] {
    const removed = new Set(blockFamily(blocks, id).map(block => block.props.id));
    const remaining = blocks.filter(block => !removed.has(block.props.id));
    return repairContentReferences(remaining, removed);
}

/** Structural edits repair tab selection without breaking surviving visibility targets. */
export function repairContentReferences(remaining: readonly Block[], removed: ReadonlySet<string> = new Set()): Block[] {
    return remaining.map(block => {
        if (block.type === 'FormLabel' && block.props.htmlFor && removed.has(block.props.htmlFor)) return {...block, props: {...block.props, htmlFor: null}};
        if (block.type === 'Button' || block.type === 'DropdownItem') return repairActionTarget(block, remaining, removed);
        return repairCompoundSelection(block, remaining);
    });
}

function repairCompoundSelection(block: Block, remaining: readonly Block[]): Block {
        if (block.type === 'TabContainer' && block.props.defaultActiveKey) {
            const panes = blockFamily(remaining, block.props.id).filter(item => item.type === 'TabPane');
            if (!panes.some(item => item.props.eventKey === block.props.defaultActiveKey)) return {...block, props: {...block.props, defaultActiveKey: panes[0]?.props.eventKey ?? ''}};
        }
        if (block.type === 'Nav' && block.props.defaultActiveKey) {
            const links = remaining.filter((item): item is Extract<Block, {type: 'NavLink'}> => item.type === 'NavLink' && layoutParent(item) === block.props.id);
            if (!links.some(item => (item.props.eventKey ?? item.props.id) === block.props.defaultActiveKey)) return {...block, props: {...block.props, defaultActiveKey: links[0]?.props.eventKey ?? links[0]?.props.id ?? ''}};
        }
        if ((block.type === 'Accordion' || block.type === 'Tabs' || block.type === 'Carousel') &&
            block.props.defaultActiveKey && !remaining.some(child =>
                layoutParent(child) === block.props.id && 'eventKey' in child.props && child.props.eventKey === block.props.defaultActiveKey)) {
            return {...block, props: {...block.props, defaultActiveKey: ''}};
        }
        return block;
}

/** Duplicate a subtree after its last member even when source JSON interleaves families. */
export function duplicateBlockFamily(blocks: readonly ContentBlock[], id: string): Readonly<{ content: ContentBlock[]; selectedId: string }> | undefined {
    const family = blockFamily(blocks, id);
    const rootIndex = family.findIndex(block => block.props.id === id);
    if (rootIndex < 0) return undefined;
    const copies = duplicateBlocks(family);
    const root = copies[rootIndex];
    if (!root) return undefined;
    const ids = new Set(family.map(block => block.props.id));
    const end = blocks.reduce((last, block, index) => ids.has(block.props.id) ? index : last, -1);
    return { content: [...blocks.slice(0, end + 1), ...copies, ...blocks.slice(end + 1)], selectedId: root.props.id };
}

function repairActionTarget(block: Extract<Block, {type: 'Button' | 'DropdownItem'}>, remaining: readonly Block[], removed: ReadonlySet<string>): Block {

            const target = block.props.targetId;
            const missingTarget = target && removed.has(target);
            const missingTab = block.props.action === 'select-tab' && !remaining.some(child =>
                child.type === 'Tab' && layoutParent(child) === target &&
                child.props.eventKey === block.props.targetKey && !child.props.disabled);
            if (missingTarget || missingTab) {
                const { targetId: _target, targetKey: _key, ...props } = block.props;
                return {...block, props: {...props, action: 'none'}};
            }
            return block;
}

function duplicateLabelReference(block: Block, ids: ReadonlyMap<string, string>, clearExternalTargets: boolean): Readonly<{htmlFor?: string | null}> {
    if (block.type !== 'FormLabel' || !block.props.htmlFor) return {};
    return {htmlFor: ids.get(block.props.htmlFor) ?? (clearExternalTargets ? null : block.props.htmlFor)};
}

function duplicateSelectionReferences(block: Block, compoundOwner: (block: Block) => string,
    keyFor: (owner: string, key: string) => string): Readonly<{eventKey?: string; defaultActiveKey?: string}> {
    const props = block.props;
    const references: {eventKey?: string; defaultActiveKey?: string} = {};
    if ('eventKey' in props && typeof props.eventKey === 'string' && props.eventKey) {
        references.eventKey = keyFor(compoundOwner(block), props.eventKey);
    }
    if ('defaultActiveKey' in props && props.defaultActiveKey) {
        references.defaultActiveKey = keyFor(block.type === 'Nav' ? compoundOwner(block) : props.id, props.defaultActiveKey);
    }
    return references;
}
