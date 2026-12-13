import type { ContentBlock } from '../contentModel';
import { layoutParent, orderedSlideBlocks } from '../tree/layout';

const SECTION_ORDER: Readonly<Record<string, number>> = { TableCaption: 0, TableHead: 1, TableBody: 2, TableFoot: 3, CardHeader: 0, CardBody: 1, CardFooter: 2 };
/** Insert a complete family in document order, including structural section ordering. */
export function insertContentFamily<Block extends ContentBlock>(blocks: readonly Block[], family: readonly Block[], parent: ContentBlock | undefined, type: string): Block[] {
    const result = [...blocks];
    const orderedSections = parent?.type === 'Table' || parent?.type === 'Card';
    const rank = SECTION_ORDER[type];
    const before = orderedSections && rank !== undefined
        ? result.findIndex(block => layoutParent(block) === parent.props.id && (SECTION_ORDER[block.type] ?? rank) > rank)
        : -1;
    result.splice(before < 0 ? result.length : before, 0, ...family);
    // Preserve invalid identity collisions so the host validator rejects the edit.
    if (new Set(result.map(block => block.props.id)).size !== result.length) return result;
    return orderedSlideBlocks(result);
}
