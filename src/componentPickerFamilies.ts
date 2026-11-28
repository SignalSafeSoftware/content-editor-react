/** Family membership is shared by every host of the generic component picker. */
const FAMILIES = [
    { label: 'Grid', types: ['Row', 'Column'] },
    { label: 'Figures', types: ['Figure', 'Figcaption'] },
    { label: 'Quotations', types: ['Blockquote', 'Cite'] },
    { label: 'Lists', types: ['ContentList', 'ContentListItem'] },
    { label: 'Description lists', types: ['DescriptionList', 'DescriptionTerm', 'DescriptionDetails'] },
    { label: 'Tables', types: ['Table', 'TableCaption', 'TableHead', 'TableBody', 'TableFoot', 'TableRow', 'TableHeader', 'TableCell'] },
    { label: 'Form controls', types: ['FormLabel', 'FormControl', 'FormSelect', 'FormRange'] },
    { label: 'Input groups', types: ['InputGroup', 'InputGroupText'] },
    { label: 'Practice controls', types: ['PracticeInput', 'PracticeSelect', 'PracticeCheck', 'PracticeRange'] },
    { label: 'Accordions', types: ['Accordion', 'AccordionItem'] },
    { label: 'Breadcrumbs', types: ['Breadcrumb', 'BreadcrumbItem'] },
    { label: 'Buttons', types: ['Button', 'ButtonGroup', 'CloseButton'] },
    { label: 'Cards', types: ['Card', 'CardHeader', 'CardBody', 'CardFooter', 'CardTitle', 'CardSubtitle', 'CardText', 'CardLink', 'CardImage', 'CardImageOverlay', 'CardGroup'] },
    { label: 'Carousels', types: ['Carousel', 'CarouselItem'] },
    { label: 'Dropdowns', types: ['Dropdown', 'DropdownHeader', 'DropdownItem', 'DropdownDivider'] },
    { label: 'List groups', types: ['ListGroup', 'ListGroupItem'] },
    { label: 'Navbars', types: ['Navbar', 'NavbarBrand', 'NavbarToggle', 'NavbarCollapse'] },
    { label: 'Navigation', types: ['Nav', 'NavLink'] },
    { label: 'Pagination', types: ['Pagination', 'PaginationItem'] },
    { label: 'Progress bars', types: ['Progress', 'ProgressGroup'] },
    { label: 'Overlays', types: ['Tooltip', 'Popover'] },
    { label: 'Placeholders', types: ['Placeholder', 'PlaceholderButton'] },
    { label: 'Tabs', types: ['Tabs', 'Tab', 'TabContainer', 'TabContent', 'TabPane'] },
] as const;
const FAMILY_BY_TYPE = new Map<string, string>(FAMILIES.flatMap(family => family.types.map(type => [type, family.label] as const)));

export function componentPickerFamilies<Type extends string>(types: readonly Type[], label: (type: Type) => string) {
    const families = new Map<string, { id: string; label: string; types: Type[] }>();
    for (const type of types) {
        const family = FAMILY_BY_TYPE.get(type);
        const key = family ? `family:${family}` : `type:${type}`;
        const existing = families.get(key);
        if (existing) existing.types.push(type);
        else families.set(key, { id: key, label: family ?? label(type), types: [type] });
    }
    return [...families.values()];
}
