export type GridImportBlock = Readonly<{ type: string; props: Readonly<Record<string, unknown>> & { id: string } }>;
const classesOf = (block: GridImportBlock): string => typeof block.props.cssClasses === 'string' ? block.props.cssClasses : '';
const gridBreakpoints = [
    ['', '', 'mobile'], ['sm', 'Sm', 'small'], ['md', 'Md', 'medium'],
    ['lg', 'Lg', 'large'], ['xl', 'Xl', 'extraLarge'], ['xxl', 'Xxl', 'extraExtraLarge'],
] as const;
/** Keep grid settings in editable properties rather than opaque wrapper classes. */
function gridProperties(classes: string, type: 'Row' | 'Column'): Record<string, unknown> {
    const props: Record<string, unknown> = type === 'Row'
        ? { gap: 0, horizontalGap: 4, verticalGap: 0, alignment: 'stretch' }
        : { mobileWidth: 12, width: 12 };
    const remaining = new Set(classes.split(/\s+/).filter(Boolean));
    if (type === 'Row') remaining.delete('row');
    for (const [breakpoint, suffix, prefix] of gridBreakpoints) {
        const infix = breakpoint ? `${breakpoint}-` : '';
        for (const name of [...remaining].sort((a, b) => Number(/^g[xy]-/.test(a)) - Number(/^g[xy]-/.test(b)))) {
            if (type === 'Row') applyRowClass(name, infix, suffix, props, remaining);
            else applyColumnClass(name, breakpoint, infix, prefix, props, remaining);
        }
    }
    if (type === 'Column') {
        // The portable model's legacy width applies at md. Do not reset inherited xs/sm sizing there.
        props.width = props.mediumWidth ?? props.smallWidth ?? props.mobileWidth;
        props.widthMode = props.mediumWidthMode ?? props.smallWidthMode ?? props.mobileWidthMode ?? 'fixed';
    }
    applySpacingClasses(remaining, props);
    return { ...props, cssClasses: [...remaining].join(' ') };
}

function gutterProperty(axis: string, suffix: string): string {
    if (suffix) return `gutter${axis.toUpperCase()}${suffix}`;
    return axis === 'x' ? 'horizontalGap' : 'verticalGap';
}

function applyRowClass(name: string, infix: string, suffix: string, props: Record<string, unknown>, remaining: Set<string>) {
    const gutter = new RegExp(`^g([xy]?)-${infix}([0-5])$`).exec(name);
    if (gutter) {
        for (const axis of gutter[1] ? [gutter[1]] : ['x', 'y']) {
            props[gutterProperty(axis, suffix)] = Number(gutter[2]);
        }
        remaining.delete(name);
    }
    const count = new RegExp(`^row-cols-${infix}([1-6])$`).exec(name);
    if (count) { props[`columns${suffix}`] = Number(count[1]); remaining.delete(name); }
}

function columnWidthMode(width: string | undefined): string {
    if (width === 'auto') return 'auto';
    return width ? 'fixed' : 'equal';
}

function applyColumnClass(name: string, breakpoint: string, infix: string, prefix: string, props: Record<string, unknown>, remaining: Set<string>) {
    const breakpointSuffix = breakpoint ? `-${breakpoint}` : '';
    const width = new RegExp(`^col${breakpointSuffix}(?:-(auto|[1-9]|1[0-2]))?$`).exec(name);
    if (width) {
        props[`${prefix}WidthMode`] = columnWidthMode(width[1]);
        if (width[1] && width[1] !== 'auto') props[`${prefix}Width`] = Number(width[1]);
        remaining.delete(name);
    }
    const offset = new RegExp(`^offset-${infix}([0-9]|1[01])$`).exec(name);
    if (offset) { props[`${prefix}Offset`] = Number(offset[1]); remaining.delete(name); }
    const order = new RegExp(`^order-${infix}([0-5])$`).exec(name);
    if (order) { props[`${prefix}Order`] = Number(order[1]); remaining.delete(name); }
}

function applySpacingClasses(remaining: Set<string>, props: Record<string, unknown>) {
    const sides: Readonly<Record<string, readonly string[]>> = { t: ['Top'], b: ['Bottom'], s: ['Start'], e: ['End'], x: ['Start', 'End'], y: ['Top', 'Bottom'], '': ['Top', 'Bottom', 'Start', 'End'] };
    for (const name of remaining) {
        const spacing = /^([mp])([tbsexy]?)-([0-5])$/.exec(name);
        if (!spacing) continue;
        for (const side of sides[spacing[2]]) props[`${spacing[1] === 'm' ? 'margin' : 'padding'}${side}`] = Number(spacing[3]);
        remaining.delete(name);
    }
 }

function importedSpacingClass(spacing: unknown): string {
    if (!spacing) return '';
    if (spacing === 'compact') return 'p-1';
    return spacing === 'normal' ? 'p-3' : 'p-5';
}

const columnClass = /^col(?:-(?:sm|md|lg|xl|xxl))?(?:-(?:auto|[1-9]|1[0-2]))?$/;
const semanticWrapper = (block: GridImportBlock) => block.type === 'Group' && block.props.element && block.props.element !== 'div';
function convertedGroup(block: GridImportBlock, type: 'Row' | 'Column', parentId = block.props.parentId): GridImportBlock {
    const { element: _element, cssClasses: _classes, alignment, spacing, parentId: _parent, ...props } = block.props;
    const grid = gridProperties(classesOf(block), type);
    const classes = [grid.cssClasses, typeof alignment === 'string' && alignment ? `text-${alignment}` : '', importedSpacingClass(spacing)].filter(Boolean).join(' ');
    return { type, props: { ...grid, ...props, ...(parentId === undefined ? {} : { parentId }), ...(type === 'Row' ? { alignment: grid.alignment } : {}), cssClasses: classes } };
}
/** Pure conversion shared by the reference importer and saved-document migration. */
export function importBootstrapGrid(blocks: readonly GridImportBlock[]): readonly GridImportBlock[] {
    const rowBlocks = blocks.filter(block => block.type === 'Group' && classesOf(block).split(/\s+/).includes('row'));
    if (!rowBlocks.length) return blocks;
    const usedIds = new Set(blocks.map(block => block.props.id));
    const identity = (id: string, role: string) => {
        const prefix = `${id.slice(0, 80)}-${role}`;
        let candidate = prefix;
        let suffix = 2;
        while (usedIds.has(candidate)) { candidate = `${prefix}-${suffix}`; suffix++; }
        usedIds.add(candidate);
        return candidate;
    };
    const rows = new Map(rowBlocks.map(block => [block.props.id, semanticWrapper(block) ? identity(block.props.id, 'row') : block.props.id]));
    return blocks.flatMap((block): GridImportBlock[] => {
        const classes = classesOf(block);
        const ownRow = rows.get(block.props.id);
        if (ownRow) {
            const grid = gridProperties(classes, 'Row');
            const family: GridImportBlock[] = semanticWrapper(block)
                ? [{ ...block, props: { ...block.props, cssClasses: grid.cssClasses } },
                    { type: 'Row', props: { ...grid, id: ownRow, parentId: block.props.id, cssClasses: '' } }]
                : [convertedGroup(block, 'Row')];
            const parentRow = typeof block.props.parentId === 'string' ? rows.get(block.props.parentId) : undefined;
            const root = family[0];
            if (!parentRow || !root) return family;
            const id = identity(block.props.id, 'column');
            return [{ type: 'Column', props: { ...gridProperties('', 'Column'), id, parentId: parentRow } },
                { ...root, props: { ...root.props, parentId: id } }, ...family.slice(1)];
        }
        const parent = block.props.parentId;
        const parentId = typeof parent === 'string' ? rows.get(parent) : undefined;
        if (!parentId) return [block];
        const isColumn = classes.split(/\s+/).some(name => columnClass.test(name));
        if (block.type === 'Group' && isColumn && !semanticWrapper(block)) return [convertedGroup(block, 'Column', parentId)];
        // Keep semantic components and ordinary wrappers intact, inside a grid column.
        const id = identity(block.props.id, 'column');
        const grid = gridProperties(isColumn ? classes : '', 'Column');
        return [{ type: 'Column', props: { ...grid, id, parentId, cssClasses: '' } },
            { ...block, props: { ...block.props, parentId: id, ...(isColumn ? { cssClasses: grid.cssClasses } : {}) } }];
    });
}
