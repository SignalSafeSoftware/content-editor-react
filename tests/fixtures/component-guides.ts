import { createBootstrapFamily } from '../../src/blocks/bootstrap/bootstrapFamilies';
import { BOOTSTRAP_BLOCK_TYPES, createBootstrapBlock, isBootstrapBlock, type BootstrapBlock } from '../../src/blocks/bootstrap/bootstrapRegistry';
import { insertContentFamily } from '../../src/document/commands/contentInsertion';
import { canContainContentBlock } from '../../src/document/tree/contentContainment';
import { contentBlockSchema } from '../../src/document/validation/componentValidation';
import { reusableContentIssues } from '../../src/document/validation/contentTreeValidation';

type AppendBlock = (type: typeof BOOTSTRAP_BLOCK_TYPES[number], parent?: BootstrapBlock) => BootstrapBlock;

function appendControlVariants(append: AppendBlock) {
    const grow = append('Spinner'); if (grow.type === 'Spinner') grow.props.animation = 'grow';
    const wave = append('Placeholder'); if (wave.type === 'Placeholder') wave.props.animation = 'wave';
    const floating = append('PracticeInput'); if (floating.type === 'PracticeInput') { floating.props.floating = true; floating.props.label = 'Floating response'; }
    for (const type of ['switch', 'radio', 'checkbox'] as const) {
        const check = append('PracticeCheck');
        if (check.type === 'PracticeCheck') { check.props.type = type; check.props.label = `${type} response`; if (type === 'checkbox') check.props.cssClasses = 'btn-check btn btn-outline-primary'; }
    }
    const disabled = append('Button'); if (disabled.type === 'Button') disabled.props.disabled = true;
    const area = append('FormControl'); if (area.type === 'FormControl') area.props.type = 'textarea';
}

function appendContainerVariants(append: AppendBlock, current: () => BootstrapBlock[]) {
    const carousel = append('Carousel');
    if (carousel.type === 'Carousel') { carousel.props.fade = true; for (const child of current()) if (child.type === 'CarouselItem' && child.props.parentId === carousel.props.id) { child.props.title = 'Editable slide'; child.props.caption = 'Editable caption'; } }
    const modal = append('Modal'); if (modal.type === 'Modal') modal.props.inline = true;
    const split = append('Dropdown'); if (split.type === 'Dropdown') split.props.split = true;
    const nav = append('Nav');
    if (nav.type === 'Nav') { nav.props.variant = 'tabs'; const dropdown = append('Dropdown', nav); if (dropdown.type === 'Dropdown') dropdown.props.nav = true; }
    for (const block of current()) if (block.type === 'Progress') { block.props.value = 40; block.props.label = '40%'; }
}

function emptyContainerDescendants(blocks: BootstrapBlock[], empty: BootstrapBlock) {
    const descendants = new Set([empty.props.id]);
    for (const child of blocks) {
        if (child.props.parentId && descendants.has(child.props.parentId)) descendants.add(child.props.id);
    }
    return blocks.filter(block => block.props.id === empty.props.id || !descendants.has(block.props.id));
}

function catalogBlocks(): BootstrapBlock[] {
    let blocks: BootstrapBlock[] = [];
    const append = (type: typeof BOOTSTRAP_BLOCK_TYPES[number], parent?: BootstrapBlock) => {
        const family = createBootstrapFamily(type, parent, (id, parentId) => createBootstrapBlock('Image', id, parentId));
        const additions = family.additions.filter(isBootstrapBlock);
        if (additions.length !== family.additions.length) throw new Error(`Unsupported ${type} starter content`);
        blocks = insertContentFamily(blocks, additions, parent, type);
        return family.block;
    };
    for (const type of BOOTSTRAP_BLOCK_TYPES) if (canContainContentBlock(undefined, type)) append(type);
    for (const type of BOOTSTRAP_BLOCK_TYPES) if (!blocks.some(block => block.type === type)) {
        const parent = blocks.find(block => canContainContentBlock(block.type, type));
        if (!parent) throw new Error(`Missing catalog parent for ${type}`);
        append(type, parent);
    }
    const row = blocks.find(block => block.type === 'Row');
    if (row) append('Column', row);
    appendControlVariants(append);
    appendContainerVariants(append, () => blocks);
    for (const type of ['Group', 'Row', 'Table', 'ListGroup', 'DescriptionList', 'ContentList'] as const) {
        const empty = append(type);
        blocks = emptyContainerDescendants(blocks, empty);
    }
    const parsed = contentBlockSchema.array().parse(blocks);
    const issues = reusableContentIssues(parsed);
    if (issues.length) throw new Error(JSON.stringify(issues));
    return blocks;
}
export const componentGuideFixture = catalogBlocks();

// Keep complete component families together and bound each browser batch's rendered work.
const GUIDE_BATCH_BLOCK_LIMIT = 90;
export const componentGuideBatches: BootstrapBlock[][] = [];
for (const root of componentGuideFixture.filter(block => !block.props.parentId)) {
    const ids = new Set([root.props.id]);
    let changed = true;
    while (changed) {
        changed = false;
        for (const block of componentGuideFixture) if (block.props.parentId && ids.has(block.props.parentId) && !ids.has(block.props.id)) { ids.add(block.props.id); changed = true; }
    }
    const tree = componentGuideFixture.filter(block => ids.has(block.props.id));
    if (tree.length > GUIDE_BATCH_BLOCK_LIMIT) throw new Error('Catalog tree exceeds the shared test batch limit');
    let batch = componentGuideBatches.find(candidate => candidate.length + tree.length <= GUIDE_BATCH_BLOCK_LIMIT);
    if (!batch) { batch = []; componentGuideBatches.push(batch); }
    batch.push(...tree);
}
