import { createBootstrapBlock, isBootstrapBlock, type BootstrapBlock, type BootstrapBlockType, type BootstrapPropertyValue } from '@signalsafe/content-editor-react/bootstrapRegistry';
import { contentBlockSchema } from '@signalsafe/content-editor-react/componentValidation';
import { reusableContentIssues } from '@signalsafe/content-editor-react/contentTreeValidation';

export const VARIANTS = ['primary', 'secondary', 'success', 'info', 'warning', 'danger', 'light', 'dark'] as const;
export const CATEGORIES = ['Buttons', 'Typography', 'Tables', 'Forms', 'Navigation', 'Indicators', 'Containers', 'Dialogs'] as const;
export type Category = typeof CATEGORIES[number];
export type Example = Readonly<{ id: string; title: string; category: Category; description: string; create: () => BootstrapBlock[] }>;

function builder() {
    const blocks: BootstrapBlock[] = [];
    function add<Type extends BootstrapBlockType>(type: Type, parent?: BootstrapBlock) {
        const block = createBootstrapBlock(type, `example-${blocks.length + 1}`, parent?.props.id);
        blocks.push(block);
        return block;
    }
    function text(value: string, parent?: BootstrapBlock) {
        const block = add('Text', parent);
        block.props.text = value;
        return block;
    }
    return { blocks, add, text };
}
function buttons(outline = false): BootstrapBlock[] {
    const { blocks, add } = builder();
    const stack = add('Stack'); stack.props.direction = 'horizontal'; stack.props.wrap = true;
    for (const variant of VARIANTS) {
        const button = add('Button', stack);
        button.props.variant = variant; button.props.outline = outline; button.props.text = variant;
    }
    const disabled = add('Button', stack); disabled.props.text = 'Disabled'; disabled.props.disabled = true;
    return blocks;
}
function typography(): BootstrapBlock[] {
    const { blocks, text, add } = builder();
    for (const element of ['h1', 'h2', 'h3', 'h4', 'h5', 'h6'] as const) text(`Heading ${element.slice(1)}`).props.element = element;
    text('A clear introduction in Sandstone’s warm, readable typography.').props.element = 'lead';
    text('Edit this example to explore content, color, spacing and responsive appearance.');
    const quote = add('Blockquote'); text('Good content makes the next step clear.', quote);
    const cite = add('Cite', quote); text('Content editor showcase', cite).props.element = 'span';
    return blocks;
}
function table(): BootstrapBlock[] {
    const { blocks, add, text } = builder();
    const table = add('Table'); table.props.striped = true; table.props.hover = true;
    const head = add('TableHead', table); const row = add('TableRow', head);
    for (const value of ['Component', 'Purpose', 'Status']) text(value, add('TableHeader', row));
    const body = add('TableBody', table);
    for (const values of [['Button', 'Start an action', 'Ready'], ['Card', 'Group related content', 'Ready'], ['Tabs', 'Explore related topics', 'Ready']]) {
        const row = add('TableRow', body);
        for (const value of values) text(value, add('TableCell', row));
    }
    return blocks;
}
function forms(): BootstrapBlock[] {
    const { blocks, add } = builder();
    const input = add('PracticeInput'); input.props.label = 'Email address'; input.props.type = 'email'; input.props.placeholder = 'name@example.com';
    const disabled = add('PracticeInput'); disabled.props.label = 'Disabled input'; disabled.props.disabled = true;
    const select = add('PracticeSelect'); select.props.label = 'Example select'; select.props.options = [{ label: 'Choose an option', value: '' }, { label: 'First option', value: 'first' }, { label: 'Second option', value: 'second' }];
    const check = add('PracticeCheck'); check.props.label = 'Remember this choice';
    const range = add('PracticeRange'); range.props.label = 'Example range'; range.props.defaultValue = 50;
    return blocks;
}
function tabs(): BootstrapBlock[] {
    const { blocks, add, text } = builder(); const tabs = add('Tabs');
    for (const title of ['Overview', 'Details', 'Next steps']) {
        const tab = add('Tab', tabs); tab.props.title = title; text(`${title}: select a tab to explore its content.`, tab);
    }
    return blocks;
}
function breadcrumb(): BootstrapBlock[] {
    const { blocks, add } = builder(); const breadcrumb = add('Breadcrumb');
    for (const [index, label] of ['Home', 'Library', 'Components'].entries()) {
        const item = add('BreadcrumbItem', breadcrumb); item.props.text = label; item.props.active = index === 2;
    }
    return blocks;
}
function dropdown(): BootstrapBlock[] {
    const { blocks, add } = builder(); const dropdown = add('Dropdown'); dropdown.props.text = 'Explore options';
    for (const label of ['First action', 'Another action']) add('DropdownItem', dropdown).props.text = label;
    return blocks;
}
function indicators(): BootstrapBlock[] {
    const { blocks, add, text } = builder();
    for (const variant of VARIANTS) {
        const alert = add('Alert'); alert.props.variant = variant; text(`${variant}: a contextual message for your audience.`, alert);
        const badge = add('Badge'); badge.props.variant = variant; badge.props.text = variant;
    }
    return blocks;
}
function progress(): BootstrapBlock[] {
    const { blocks, add } = builder();
    for (const [index, variant] of VARIANTS.entries()) {
        const progress = add('Progress'); progress.props.variant = variant; progress.props.value = 20 + index * 10; progress.props.label = `${progress.props.value}%`; progress.props.striped = index % 2 === 1;
    }
    return blocks;
}
function cards(): BootstrapBlock[] {
    const { blocks, add, text } = builder();
    for (const variant of ['primary', 'success', 'warning'] as const) {
        const card = add('Card'); card.props.borderColor = variant;
        text(`${variant} card`, add('CardHeader', card));
        const body = add('CardBody', card); add('CardTitle', body).props.text = 'A place for your content';
        add('CardText', body).props.text = 'Compose a card from editable header, body, title, text and footer components.';
        text('Card footer', add('CardFooter', card));
    }
    return blocks;
}
function list(): BootstrapBlock[] {
    const { blocks, add, text } = builder(); const list = add('ListGroup');
    for (const [index, value] of ['Start with an idea', 'Build your content', 'Try the result'].entries()) {
        const item = add('ListGroupItem', list); item.props.active = index === 0; text(value, item);
    }
    return blocks;
}
function dialog(type: 'Modal' | 'Offcanvas'): BootstrapBlock[] {
    const { blocks, add, text } = builder(); const dialog = add(type); dialog.props.title = type === 'Modal' ? 'Example dialog' : 'More details';
    text('This is a real interactive component. Close it to return to the showcase.', dialog);
    const trigger = add('Button'); trigger.props.text = `Open ${type.toLowerCase()}`; trigger.props.action = 'show'; trigger.props.targetId = dialog.props.id;
    return blocks;
}
function tooltip(type: 'Tooltip' | 'Popover'): BootstrapBlock[] {
    const { blocks, add, text } = builder(); const tooltip = add(type); tooltip.props.text = 'Helpful context for this component'; text(type === 'Tooltip' ? 'Hover or focus for a tooltip' : 'Click for a popover', tooltip);
    return blocks;
}
function toast(): BootstrapBlock[] {
    const { blocks, add, text } = builder(); const toast = add('Toast'); toast.props.title = 'Example notification'; text('Your content is ready to explore.', toast); return blocks;
}
const exampleDefinitions: readonly Example[] = [
    { id: 'buttons', title: 'Button variants', category: 'Buttons', description: 'Semantic colors and disabled state.', create: () => buttons() },
    { id: 'outline-buttons', title: 'Outline buttons', category: 'Buttons', description: 'The same palette with outline styling.', create: () => buttons(true) },
    { id: 'typography', title: 'Headings and body text', category: 'Typography', description: 'Heading levels, lead text, paragraphs and quotations.', create: typography },
    { id: 'tables', title: 'Striped table', category: 'Tables', description: 'A responsive table with editable sections, rows and cells.', create: table },
    { id: 'forms', title: 'Practice controls', category: 'Forms', description: 'Inputs, selects, checks and ranges. Demo values stay in this browser session.', create: forms },
    { id: 'tabs', title: 'Tabs', category: 'Navigation', description: 'Switch between nested content panels.', create: tabs },
    { id: 'breadcrumbs', title: 'Breadcrumbs', category: 'Navigation', description: 'Show context with editable breadcrumb items.', create: breadcrumb },
    { id: 'dropdown', title: 'Dropdown', category: 'Navigation', description: 'Open a menu with nested actions.', create: dropdown },
    { id: 'alerts-badges', title: 'Alerts and badges', category: 'Indicators', description: 'Contextual messages and compact labels.', create: indicators },
    { id: 'progress', title: 'Progress bars', category: 'Indicators', description: 'Contextual colors, percentages and striped variants.', create: progress },
    { id: 'cards', title: 'Cards', category: 'Containers', description: 'Compose headers, titles, body content and footers.', create: cards },
    { id: 'list-groups', title: 'List groups', category: 'Containers', description: 'Related items with an active state.', create: list },
    { id: 'modal', title: 'Modal', category: 'Dialogs', description: 'A triggered dialog with focus management and a close action.', create: () => dialog('Modal') },
    { id: 'offcanvas', title: 'Offcanvas', category: 'Dialogs', description: 'A triggered side panel.', create: () => dialog('Offcanvas') },
    { id: 'tooltip', title: 'Tooltip', category: 'Dialogs', description: 'Context on hover and keyboard focus.', create: () => tooltip('Tooltip') },
    { id: 'popover', title: 'Popover', category: 'Dialogs', description: 'Additional information on click.', create: () => tooltip('Popover') },
    { id: 'toast', title: 'Toast', category: 'Dialogs', description: 'A dismissible notification.', create: toast },
];

export const EXAMPLES: readonly Example[] = exampleDefinitions.map(example => ({ ...example, create: () => example.create() }));

/** The gallery accepts edits only through canonical component schemas and ownership rules. */
export function patchBlocks(blocks: readonly BootstrapBlock[], id: string, patch: Readonly<Record<string, BootstrapPropertyValue>>): BootstrapBlock[] | undefined {
    if (!validTree(blocks) || !blocks.some(block => block.props.id === id)) return undefined;
    const next: BootstrapBlock[] = [];
    for (const block of blocks) {
        const candidate = block.props.id === id ? { ...block, props: { ...block.props, ...patch } } : block;
        const parsed = contentBlockSchema.safeParse(candidate);
        if (!parsed.success || !isBootstrapBlock(parsed.data)) return undefined;
        next.push(parsed.data);
    }
    return validTree(next) ? next : undefined;
}
export function validTree(blocks: readonly BootstrapBlock[]): boolean {
    const parsed = contentBlockSchema.array().safeParse(blocks);
    return parsed.success && new Set(blocks.map(block => block.props.id)).size === blocks.length && reusableContentIssues(parsed.data).length === 0;
}
