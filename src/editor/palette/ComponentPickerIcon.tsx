const shapes = {
    layout: ['M3 3h18v18H3zM3 9h18M9 9v12'],
    row: ['M3 4h18v6H3zM3 14h18v6H3z'],
    column: ['M3 4h7v16H3zM14 4h7v16h-7z'],
    text: ['M4 5h16M4 10h16M4 15h16M4 20h10'],
    heading: ['M5 4v16M19 4v16M5 12h14'],
    table: ['M3 4h18v16H3zM3 9h18M3 14h18M9 4v16M15 4v16'],
    input: ['M3 6h18v12H3zM7 9v6M11 12h6'],
    select: ['M3 6h18v12H3zM15 11l2 2 2-2M6 12h5'],
    check: ['M4 4h16v16H4zM7 12l3 3 7-7'],
    range: ['M3 12h6M15 12h6M15 12a3 3 0 1 1-6 0 3 3 0 0 1 6 0'],
    tabs: ['M3 8V4h6v4M9 8V4h6v4M15 8V4h6v16H3V8zM7 13h10M7 16h6'],
    menu: ['M4 5h16M4 12h16M4 19h16'],
    button: ['M3 6h18v12H3zM8 12h8'],
    accordion: ['M3 3h18v7H3zM3 14h18v7H3zM15 6l2 2 2-2M15 17l2 2 2-2'],
    list: ['M9 5h12M9 12h12M9 19h12M3 5h1M3 12h1M3 19h1'],
    image: ['M3 3h18v18H3zM3 17l5-6 4 4 3-3 6 7M15 7h.01'],
    video: ['M3 4h18v16H3zM10 8l6 4-6 4z'],
    audio: ['M3 9h4l5-5v16l-5-5H3zM16 8q4 4 0 8M19 5q7 7 0 14'],
    phone: ['M7 2h10v20H7zM10 5h4M11 19h2'],
    card: ['M3 3h18v18H3zM3 9h18M7 13h10M7 17h6'],
    message: ['M3 4h18v13H9l-6 4zM7 8h10M7 12h7'],
    close: ['M5 5l14 14M19 5L5 19'],
    placeholder: ['M3 4h18v5H3zM3 13h12v5H3z'],
    spinner: ['M12 3a9 9 0 1 1-9 9'],
    progress: ['M3 8h18v8H3zM3 8h10v8'],
};
type Icon = keyof typeof shapes;
const families: readonly Readonly<{ icon: Icon; types: readonly string[] }>[] = [
    {icon:'close',types:['CloseButton']}, {icon:'placeholder',types:['Placeholder','PlaceholderButton']},
    {icon:'spinner',types:['Spinner']},
    {icon:'row',types:['Row','Stack']}, {icon:'column',types:['Column']},
    {icon:'heading',types:['Heading','CardTitle','CardSubtitle','DescriptionTerm']},
    {icon:'text',types:['Text','Paragraph','Cite','Blockquote','Figcaption','CardText','FormLabel','DescriptionDetails','DropdownHeader']},
    {icon:'table',types:['Table','TableCaption','TableHead','TableBody','TableFoot','TableRow','TableHeader','TableCell']},
    {icon:'input',types:['FormControl','PracticeInput','InputGroup','InputGroupText']},
    {icon:'select',types:['FormSelect','PracticeSelect']}, {icon:'check',types:['PracticeCheck']},
    {icon:'range',types:['FormRange','PracticeRange']},
    {icon:'tabs',types:['Tabs','Tab','TabContainer','TabContent','TabPane','Navbar','NavbarBrand','NavbarCollapse','Nav','NavLink','Pagination','PaginationItem','Breadcrumb','BreadcrumbItem']},
    {icon:'menu',types:['NavbarToggle','Dropdown','DropdownItem','DropdownDivider']},
    {icon:'button',types:['Button','ButtonGroup']}, {icon:'accordion',types:['Accordion','AccordionItem','Reveal']},
    {icon:'list',types:['ContentList','ContentListItem','DescriptionList','ListGroup','ListGroupItem']},
    {icon:'image',types:['Image','Figure','Carousel','CarouselItem']}, {icon:'video',types:['Video','Embed']},
    {icon:'audio',types:['Audio']}, {icon:'phone',types:['Simulator']},
    {icon:'card',types:['Card','CardBody','CardHeader','CardFooter','CardGroup']},
    {icon:'message',types:['Callout','Alert','Badge','Toast','Tooltip','Popover','Modal','Offcanvas']},
    {icon:'progress',types:['Progress','ProgressGroup']},
];
export function ComponentPickerIcon({ type }: Readonly<{ type: string }>) {
    const icon = families.find(family => family.types.includes(type))?.icon ?? 'layout';
    return <svg aria-hidden="true" width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
        {shapes[icon].map(path => <path key={path} d={path} />)}
    </svg>;
}
