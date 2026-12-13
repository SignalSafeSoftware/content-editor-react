import { authoringUuid } from '../../document/authoringUuid';
import type { ContentBlock } from '../../document/contentModel';
import { createBootstrapBlock, type BootstrapBlock, type BootstrapBlockType } from './bootstrapRegistry';
export type ImageFactory = (id: string, parentId: string) => Extract<ContentBlock, { type: 'Image' }>;
type BootstrapChildFactory = <Type extends BootstrapBlockType>(
    kind: Type,
    owner: ContentBlock,
) => Extract<BootstrapBlock, { type: Type }>;
const COMPOUND_ITEM_TYPES = {
    Accordion: 'AccordionItem',
    Tabs: 'Tab',
    Carousel: 'CarouselItem',
} as const;
const TEXT_CONTAINER_TYPES: ReadonlySet<BootstrapBlockType> = new Set([
    'Group',
    'Reveal',
    'Modal',
    'Offcanvas',
    'Tooltip',
    'Popover',
    'Toast',
    'AccordionItem',
    'Tab',
    'CarouselItem',
    'Stack',
    'Alert',
    'ContentListItem',
    'DescriptionTerm',
    'DescriptionDetails',
    'Container',
    'Blockquote',
    'Figcaption',
    'TableCaption',
    'TableHeader',
    'TableCell',
    'ListGroupItem',
    'CardHeader',
    'CardBody',
    'CardFooter',
    'CardImageOverlay',
]);
function appendBootstrapChildren(
    block: BootstrapBlock,
    child: BootstrapChildFactory,
    addImage: () => void,
): void {
    switch (block.type) {
        case 'Navbar': {
            child('NavbarBrand', block); child('NavbarToggle', block);
            const nav = child('Nav', child('NavbarCollapse', block));
            nav.props.navbar = true;
            child('NavLink', nav); child('NavLink', nav); return;
        }
        case 'Nav': child('NavLink', block); child('NavLink', block); return;
        case 'Pagination': child('PaginationItem', block); child('PaginationItem', block); return;
        case 'InputGroup': child('InputGroupText', block); child('FormControl', block); return;
        case 'ProgressGroup': child('Progress', block); child('Progress', block); return;
        case 'TabContainer': {
            const nav = child('Nav', block); nav.props.variant = 'tabs';
            const content = child('TabContent', block);
            for (const key of ['home', 'profile']) {
                const link = child('NavLink', nav); link.props.eventKey = key; link.props.text = key;
                const pane = child('TabPane', content); pane.props.eventKey = key; child('Text', pane);
            }
            return;
        }
        case 'Accordion':
        case 'Tabs':
        case 'Carousel':
            for (let position = 0; position < 2; position += 1)
                child('Text', child(COMPOUND_ITEM_TYPES[block.type], block));
            return;
        case 'ButtonGroup':
            child('Button', block);
            child('Button', block);
            return;
        case 'Dropdown':
            child('DropdownItem', block);
            return;
        case 'Breadcrumb':
            child('BreadcrumbItem', block);
            return;
        case 'Ratio':
            addImage();
            return;
        case 'Table': {
            const headRow = child('TableRow', child('TableHead', block));
            child('Text', child('TableHeader', headRow));
            child('Text', child('TableHeader', headRow));
            const row = child('TableRow', child('TableBody', block));
            child('Text', child('TableCell', row));
            child('Text', child('TableCell', row));
            return;
        }
        case 'ContentList':
            child('Text', child('ContentListItem', block));
            return;
        case 'DescriptionList':
            child('Text', child('DescriptionTerm', block));
            child('Text', child('DescriptionDetails', block));
            return;
        case 'Card': {
            const body = child('CardBody', block);
            child('CardTitle', body);
            child('CardText', body);
            return;
        }
        case 'CardGroup':
            child('CardText', child('CardBody', child('Card', block)));
            return;
        case 'ListGroup':
            child('Text', child('ListGroupItem', block));
            return;
        case 'Figure':
            addImage();
            child('Text', child('Figcaption', block));
            return;
        case 'Cite':
            child('Text', block).props.element = 'span';
            return;
        default:
            if (TEXT_CONTAINER_TYPES.has(block.type)) child('Text', block);
    }
}
export function createBootstrapFamily(type: BootstrapBlockType, parent: ContentBlock | undefined, image: ImageFactory,
    policy?: Readonly<{ canContain: (parent: string | undefined, child: string) => boolean }>) {
    if (policy && !policy.canContain(parent?.type, type))
        throw new Error(`Cannot insert ${type} into ${parent?.type ?? 'the root'} with this component policy.`);
    const block = createBootstrapBlock(type, authoringUuid(), parent?.props.id);
    if (block.type === 'Text' && parent?.type === 'Cite') block.props.element = 'span';
    const additions: ContentBlock[] = [block];
    const included = new Set([block.props.id]);
    const child: BootstrapChildFactory = (kind, owner) => {
        const item = createBootstrapBlock(kind, authoringUuid(), owner.props.id);
        if (included.has(owner.props.id) && (!policy || policy.canContain(owner.type, kind))) {
            additions.push(item);
            included.add(item.props.id);
        }
        return item;
    };
    appendBootstrapChildren(block, child, () => {
        if (!policy || policy.canContain(type, 'Image')) additions.push(image(authoringUuid(), block.props.id));
    });
    return { block, additions };
}
