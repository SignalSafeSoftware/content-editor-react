/** Layout wrappers are stored by identity, preserving existing flat slide documents. */
export function layoutParent(block: { props: { id: string } }): string | undefined {
    return 'parentId' in block.props && typeof block.props.parentId === 'string'
        ? block.props.parentId
        : undefined;
}
export function orderedSlideBlocks<Block extends { props: { id: string } }>(
    blocks: readonly Block[]
): Block[] {
    const seen = new Set<string>();
    const visit = (parent?: string): Block[] =>
        blocks
            .filter((block) => layoutParent(block) === parent && !seen.has(block.props.id))
            .flatMap((block) => {
                if (seen.has(block.props.id)) return [];
                seen.add(block.props.id);
                return [block, ...visit(block.props.id)];
            });
    // Invalid detached/cyclic input must never hang or silently discard authored blocks.
    const ordered = visit();
    for (const block of blocks) {
        if (seen.has(block.props.id)) continue;
        seen.add(block.props.id);
        ordered.push(block, ...visit(block.props.id));
    }
    return ordered;
}

/** Parent identities in traversal order, including detached owners and stopping safely at cycles. */
export function layoutAncestorIds<Block extends { props: { id: string } }>(
    block: Block,
    blocks: readonly Block[]
): string[] {
    const ancestors = new Set<string>();
    let parent = layoutParent(block);
    while (parent && !ancestors.has(parent)) {
        ancestors.add(parent);
        const owner = blocks.find((item) => item.props.id === parent);
        parent = owner ? layoutParent(owner) : undefined;
    }
    return [...ancestors];
}

/** One cycle-safe, root-to-selection path for outlines, breadcrumbs and insertion ownership. */
export function layoutSelectionPath<Block extends { props: { id: string } }>(
    selected: Block | undefined,
    blocks: readonly Block[],
): Block[] {
    if (!selected) return [];
    const ancestors = layoutAncestorIds(selected, blocks).reverse().flatMap(id => {
        const owner = blocks.find(block => block.props.id === id);
        return owner && owner.props.id !== selected.props.id ? [owner] : [];
    });
    return [...ancestors, selected];
}
