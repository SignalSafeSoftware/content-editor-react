import { readFile } from 'node:fs/promises';

export type ReferenceBlock = Readonly<{
    type: string;
    props: Readonly<Record<string, unknown>> & { id: string; parentId?: string };
}>;

function isReferenceBlock(value: unknown): value is ReferenceBlock {
    return typeof value === 'object' && value !== null &&
        'type' in value && typeof value.type === 'string' &&
        'props' in value && typeof value.props === 'object' && value.props !== null &&
        'id' in value.props && typeof value.props.id === 'string' &&
        (!('parentId' in value.props) || value.props.parentId === undefined || typeof value.props.parentId === 'string');
}

export async function readReferenceBlocks(): Promise<readonly ReferenceBlock[]> {
    const reference: unknown = JSON.parse(await readFile(new URL('../../showcase/reference/sandstone.json', import.meta.url), 'utf8'));
    if (typeof reference !== 'object' || reference === null || !('blocks' in reference) || !Array.isArray(reference.blocks)) throw new Error('Missing reference blocks');
    const blocks: unknown[] = reference.blocks;
    if (!blocks.every(isReferenceBlock)) throw new Error('Invalid reference blocks');
    return blocks;
}
