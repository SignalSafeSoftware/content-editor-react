import { MAX_PAGE_COMPONENTS } from './contentDocument';
import { contentBlockSchema } from '@signalsafe/content-editor-react/componentValidation';
import { insertContentFamily } from '@signalsafe/content-editor-react/contentInsertion';
import { blockFamily, repairContentReferences } from '@signalsafe/content-editor-react/authoringActions';
import { createBootstrapBlock, BOOTSTRAP_BLOCK_TYPES, isBootstrapBlock, type BootstrapBlock, type BootstrapBlockType } from '@signalsafe/content-editor-react/bootstrapRegistry';
import { createComponentPolicy } from '@signalsafe/content-editor-react/componentPolicy';
import { createBootstrapFamily } from '@signalsafe/content-editor-react/bootstrapFamilies';
import { layoutAncestorIds } from '@signalsafe/content-editor-react/layout';
import type { ContentBlock } from '@signalsafe/content-editor-react/contentModel';
import { validTree } from './catalog';

export const MAX_COMPONENTS = MAX_PAGE_COMPONENTS;
export const showcasePolicy = createComponentPolicy({ types: BOOTSTRAP_BLOCK_TYPES });
export function canonicalBlocks(blocks: readonly ContentBlock[]): BootstrapBlock[] | undefined {
    const supported = blocks.filter(isBootstrapBlock);
    return supported.length === blocks.length && supported.length <= MAX_COMPONENTS && validTree(supported) ? supported : undefined;
}
export function selectionPath(blocks: readonly BootstrapBlock[], id: string): BootstrapBlock[] {
    const block = blocks.find(item => item.props.id === id);
    if (!block) return [];
    return [...layoutAncestorIds(block, blocks)].reverse().flatMap(parent => blocks.filter(item => item.props.id === parent)).concat(block);
}
export function insertionParent(blocks: readonly BootstrapBlock[], selectedId: string, type: BootstrapBlockType) {
    return selectionPath(blocks, selectedId).reverse().find(block => showcasePolicy.canContain(block.type, type));
}
export function canInsert(blocks: readonly BootstrapBlock[], selectedId: string, type: BootstrapBlockType): boolean {
    if (!showcasePolicy.allows(type)) return false;
    const owner = insertionParent(blocks, selectedId, type);
    if (!showcasePolicy.canContain(owner?.type, type)) return false;
    return !(['TableCaption', 'TableHead', 'TableFoot', 'Figcaption'].includes(type) && blocks.some(block => block.type === type && block.props.parentId === owner?.props.id));
}
export function addComponent(blocks: readonly BootstrapBlock[], selectedId: string, type: BootstrapBlockType) {
    if (!canInsert(blocks, selectedId, type)) return undefined;
    const owner = insertionParent(blocks, selectedId, type);
    const family = createBootstrapFamily(type, owner, (id, parentId) => createBootstrapBlock('Image', id, parentId));
    const next = canonicalBlocks(insertContentFamily<ContentBlock>(blocks, family.additions, owner, type));
    return next ? { blocks: next, selectedId: family.block.props.id } : undefined;
}

/** Host validation also applies to moving a complete subtree to another compatible owner. */
export function relocateComponent(blocks: readonly BootstrapBlock[], id: string, ownerId: string) {
    const block = blocks.find(item => item.props.id === id);
    const owner = blocks.find(item => item.props.id === ownerId);
    if (!block || (ownerId && !owner) || block.props.parentId === (owner?.props.id)) return undefined;
    const family = blockFamily(blocks, id);
    const ids = new Set(family.map(item => item.props.id));
    if ((owner && ids.has(owner.props.id)) || !showcasePolicy.canContain(owner?.type, block.type)) return undefined;
    const rest = blocks.filter(item => !ids.has(item.props.id));
    if (['TableCaption', 'TableHead', 'TableFoot', 'Figcaption'].includes(block.type) && rest.some(item => item.type === block.type && item.props.parentId === ownerId)) return undefined;
    const moved = contentBlockSchema.array().safeParse(family.map(item => item.props.id === id ? { ...item, props: { ...item.props, parentId: owner?.props.id } } : item));
    if (!moved.success) return undefined;
    const next = insertContentFamily<ContentBlock>(rest, moved.data, owner, block.type);
    return canonicalBlocks(repairContentReferences(next));
}
