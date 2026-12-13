import type { ContentBlock } from "../../document/contentModel";
import { canContainContentBlock } from "../../document/tree/contentContainment";
import { bootstrapBlockFactories } from './definitions/blockFactories';
import { bootstrapProperties } from './definitions/propertyDefinitions';

const LAYOUT_TYPES = ["Container", "Row", "Column", "Group", "Stack", "Ratio", "Divider"] as const;
const CONTENT_TYPES = [
    "Text", "Image", "Figure", "Figcaption", "Blockquote", "Cite",
    "ContentList", "ContentListItem", "DescriptionList", "DescriptionTerm", "DescriptionDetails",
    "Table", "TableCaption", "TableHead", "TableBody", "TableFoot", "TableRow", "TableHeader", "TableCell",
    "Video", "Audio", "Embed",
] as const;
const FORM_TYPES = [
    "FormLabel", "FormControl", "FormSelect", "FormRange", "InputGroup", "InputGroupText",
    "PracticeInput", "PracticeSelect", "PracticeCheck", "PracticeRange",
] as const;
const COMPONENT_TYPES = [
    "Accordion", "AccordionItem", "Alert", "Badge", "Breadcrumb", "BreadcrumbItem",
    "Button", "ButtonGroup", "CloseButton",
    "Card", "CardHeader", "CardBody", "CardFooter", "CardTitle", "CardSubtitle", "CardText",
    "CardLink", "CardImage", "CardImageOverlay", "CardGroup",
    "Carousel", "CarouselItem",
    "Dropdown", "DropdownHeader", "DropdownItem", "DropdownDivider",
    "Indicator", "ListGroup", "ListGroupItem", "Modal",
    "Navbar", "NavbarBrand", "NavbarToggle", "NavbarCollapse", "Nav", "NavLink",
    "Offcanvas", "Pagination", "PaginationItem", "Popover", "Progress", "ProgressGroup", "Reveal",
    "Tabs", "Tab", "TabContainer", "TabContent", "TabPane", "Toast", "Tooltip", "Spinner", "Placeholder", "PlaceholderButton",
] as const;
export const BOOTSTRAP_BLOCK_TYPES = [
    ...LAYOUT_TYPES, ...CONTENT_TYPES, ...FORM_TYPES, ...COMPONENT_TYPES,
] as const;
export type BootstrapBlockType = (typeof BOOTSTRAP_BLOCK_TYPES)[number];
type SlideBlock = ContentBlock;
export type BootstrapBlock = Extract<SlideBlock, { type: BootstrapBlockType }>;
export type BootstrapPropertyValue =
    | string
    | number
    | boolean
    | null
    | readonly Readonly<{ value: string; label: string; disabled?: boolean }>[];
export type BootstrapPropertyDefinition = Readonly<{
    name: string;
    label: string;
    kind: "text" | "number" | "select" | "boolean" | "richText";
    options?: readonly Readonly<{ label: string; value: string }>[];
    min?: number;
    max?: number;
    step?: number;
}>;
const TYPES: ReadonlySet<string> = new Set(BOOTSTRAP_BLOCK_TYPES);
export function isBootstrapBlock(block: SlideBlock): block is BootstrapBlock {
    return TYPES.has(block.type);
}
export function isBootstrapBlockType(type: string): type is BootstrapBlockType {
    return TYPES.has(type);
}
export const bootstrapBlockGroups = [
    { label: "Layout", types: LAYOUT_TYPES },
    { label: "Content", types: CONTENT_TYPES },
    { label: "Forms", types: FORM_TYPES },
    { label: "Components", types: COMPONENT_TYPES },
] as const;
const LABELS: Record<BootstrapBlockType, string> = {
 FormLabel: "Form label", FormControl: "Form control", FormSelect: "Form select", FormRange: "Form range",
 TabContainer: "Tab container", TabContent: "Tab content", TabPane: "Tab pane",
    Navbar: "Navbar",
    NavbarBrand: "Navbar brand",
    NavbarToggle: "Navbar toggle",
    NavbarCollapse: "Navbar collapse",
    Nav: "Navigation",
    NavLink: "Navigation link",
    Pagination: "Pagination",
    PaginationItem: "Pagination item",
    InputGroup: "Input group",
    InputGroupText: "Input addon",
    ProgressGroup: "Multiple progress bars",
    DropdownDivider: "Dropdown divider",
    DropdownHeader: "Dropdown header",

    Group: "Group",
    Ratio: "Ratio",
    Accordion: "Accordion",
    AccordionItem: "Accordion item",
    Tabs: "Tabs",
    Tab: "Tab",
    Button: "Button",
    ButtonGroup: "Button group",
    Reveal: "Reveal",
    Tooltip: "Tooltip",
    Popover: "Popover",
    Carousel: "Carousel",
    CarouselItem: "Carousel item",
    Progress: "Progress",
    Modal: "Modal",
    Offcanvas: "Offcanvas",
    Dropdown: "Dropdown",
    DropdownItem: "Dropdown item",
    Toast: "Toast",
    PracticeInput: "Practice input",
    PracticeSelect: "Practice select",
    PracticeCheck: "Practice check",
    PracticeRange: "Practice range",
    Breadcrumb: "Breadcrumb",
    BreadcrumbItem: "Breadcrumb item",
    Video: "Video",
    Audio: "Audio",
    Embed: "Embed",

    Stack: "Stack",
    Divider: "Divider",
    Alert: "Alert",
    ContentList: "List",
    ContentListItem: "List item",
    DescriptionList: "Description list",
    DescriptionTerm: "Term",
    DescriptionDetails: "Definition",
    Container: "Container",
    Text: "Text",
    Figure: "Figure",
    Blockquote: "Blockquote",
    Figcaption: "Figure caption",
    Cite: "Citation",
    Table: "Table",
    TableHead: "Table head",
    TableBody: "Table body",
    TableFoot: "Table foot",
    TableRow: "Table row",
    TableHeader: "Table header cell",
    TableCell: "Table cell",
    TableCaption: "Table caption",
    Indicator: "Indicator",
    Badge: "Badge",
    ListGroup: "List group",
    ListGroupItem: "List item",
    Image: "Image", CloseButton: "Close button", Placeholder: "Placeholder", PlaceholderButton: "Placeholder button",
    Spinner: "Spinner",
    Row: "Row",
    Column: "Column",
    Card: "Card",
    CardHeader: "Card header",
    CardBody: "Card body",
    CardFooter: "Card footer",
    CardTitle: "Card title",
    CardSubtitle: "Card subtitle",
    CardText: "Card text",
    CardLink: "Card link",
    CardImage: "Card image",
    CardImageOverlay: "Card image overlay",
    CardGroup: "Card group",
};
export const CONTENT_BLOCK_TYPES: readonly SlideBlock["type"][] = [
    "Heading",
    "Paragraph",
    ...BOOTSTRAP_BLOCK_TYPES,
];
export function bootstrapBlockDefinition(type: BootstrapBlockType) {
    return {
        type,
        label: LABELS[type],
        allowedChildren: CONTENT_BLOCK_TYPES.filter((child) => canContainContentBlock(type, child)),
        properties: bootstrapProperties(type),
    };
}
export function bootstrapPropertyValue(
    block: { props: { id: string } },
    name: string,
): string | number | boolean | null {
    const value = Object.entries(block.props).find(([key]) => key === name)?.[1];
    return typeof value === "string" || typeof value === "number" || typeof value === "boolean"
        ? value
        : null;
}




export function createBootstrapBlock<Type extends BootstrapBlockType>(
    type: Type,
    id: string,
    parentId?: string,
): Extract<BootstrapBlock, {type: Type}> {
    if (!isBootstrapBlockType(type)) throw new TypeError(`Unsupported Bootstrap block type "${String(type)}". Choose a supported BootstrapBlockType.`);
    const props = { id, ...(parentId ? { parentId } : {}) };
    return bootstrapBlockFactories()[type](props, id);
}
