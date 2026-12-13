import type { ContentBlock } from '../contentModel';
import { layoutParent } from '../tree/layout';

// Content selectors describe the published elements, excluding authoring wrappers,
// generated Bootstrap classes and editor IDs. An ancestor is already represented by its tree row.
const SELECTORS: Readonly<Record<ContentBlock['type'], string>> = {
    FormLabel: 'label', FormControl: 'input', FormSelect: 'select', FormRange: 'input',
    Navbar: 'nav', NavbarBrand: 'a', NavbarToggle: 'button', NavbarCollapse: 'div',
    Nav: 'div', NavLink: 'a', Pagination: 'ul', PaginationItem: 'li', InputGroup: 'div', InputGroupText: 'span',
    ProgressGroup: 'div', DropdownDivider: 'hr', DropdownHeader: 'div', TabContainer: 'div', TabContent: 'div', TabPane: 'div',
    Heading: 'h2', Paragraph: 'div', Callout: 'aside', Image: 'figure', Row: 'div', Column: 'div',
    Group: 'div', Ratio: 'div', Accordion: 'div', AccordionItem: 'div',
    Tabs: 'div', Tab: 'div', Button: 'button', ButtonGroup: 'div', Reveal: 'div',
    Tooltip: 'div', Popover: 'div', Carousel: 'div', CarouselItem: 'fieldset', Progress: 'div',
    Modal: 'div', Offcanvas: 'div', Dropdown: 'div', DropdownItem: 'a', Toast: 'div',
    PracticeInput: 'div', PracticeSelect: 'div', PracticeCheck: 'div', PracticeRange: 'div',
    Breadcrumb: 'nav', BreadcrumbItem: 'li', Video: 'video', Audio: 'audio', Embed: 'iframe',
    Stack: 'div', Divider: 'hr', Alert: 'div', ContentList: 'ul', ContentListItem: 'li',
    DescriptionList: 'dl', DescriptionTerm: 'dt', DescriptionDetails: 'dd', Container: 'div', Text: 'p', Figure: 'figure',
    Blockquote: 'blockquote', Figcaption: 'figcaption', Cite: 'cite',
    Table: 'table', TableHead: 'thead', TableBody: 'tbody', TableFoot: 'tfoot', TableRow: 'tr', TableHeader: 'th', TableCell: 'td', TableCaption: 'caption',
    CloseButton: 'button', Placeholder: 'div', PlaceholderButton: 'div', Spinner: 'div', Indicator: 'span', Badge: 'span', ListGroup: 'ul', ListGroupItem: 'li',
    Card: 'div', CardHeader: 'div', CardBody: 'div', CardFooter: 'div',
    CardTitle: 'h5', CardSubtitle: 'h6', CardText: 'p', CardLink: 'a', CardImage: 'img', CardImageOverlay: 'div', CardGroup: 'div',
};

function selector(block: ContentBlock): string {
    switch (block.type) {
        case 'FormControl': return block.props.type === 'textarea' ? 'textarea' : 'input';
        case 'Heading': return `h${block.props.level ?? 2}`;
        case 'Text': return block.props.element === 'lead' ? 'p' : block.props.element ?? 'p';
        case 'CardTitle': case 'CardSubtitle': return block.props.element ?? 'div';
        case 'Group': return block.props.element ?? 'div';
        case 'ContentList': return block.props.ordered ? 'ol' : 'ul';
        case 'ListGroup': return block.props.numbered ? 'ol' : 'ul';
        case 'Badge': case 'Indicator': return block.props.element ?? 'span';
        case 'Button': return block.props.action === 'link' && block.props.href ? 'a' : 'button';
        default: return SELECTORS[block.type];
    }
}
function segment(block: ContentBlock, blocks: readonly ContentBlock[]): string {
    const own = selector(block);
    // Only table rows/cells have a direct, schema-owned sibling element list.
    // Other components can render internal wrappers; their selectors stay general.
    if (!['TableRow', 'TableHeader', 'TableCell'].includes(block.type)) return own;
    const siblings = blocks.filter(item => layoutParent(item) === layoutParent(block) && selector(item) === own);
    return siblings.length > 1 ? `${own}:nth-of-type(${siblings.findIndex(item => item.props.id === block.props.id) + 1})` : own;
}
export function contentCssPath(block: ContentBlock, blocks: readonly ContentBlock[]): Readonly<{ segment: string; path: string }> {
    const own = segment(block, blocks);
    const path = [own];
    const visited = new Set([block.props.id]);
    let parent = layoutParent(block);
    while (parent && !visited.has(parent)) {
        visited.add(parent);
        const owner = blocks.find(item => item.props.id === parent);
        if (!owner) break;
        path.unshift(segment(owner, blocks));
        parent = layoutParent(owner);
    }
    return { segment: own, path: path.join(' ') };
}
