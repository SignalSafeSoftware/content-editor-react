import type { Config, Field } from '@puckeditor/core';

type PropertyFields = Readonly<Record<string, Field>>;
type PendingValue = Readonly<{
    value: unknown;
    path: string;
    fields: PropertyFields;
    propsRoot?: boolean;
    leaving?: boolean;
}>;

function isObject(value: unknown): value is Record<string, unknown> {
    return value !== null && typeof value === 'object' && !Array.isArray(value);
}

function assertDenseArray(value: unknown, path: string): asserts value is unknown[] {
    if (!Array.isArray(value)) {
        throw new TypeError(`Invalid content editor data at ${path}: expected an array.`);
    }
    const keys = Object.keys(value);
    if (
        keys.length !== value.length ||
        keys.some(key =>
            !Number.isInteger(Number(key)) ||
            String(Number(key)) !== key ||
            Number(key) < 0 ||
            Number(key) >= value.length
        )
    ) {
        throw new TypeError(`Invalid content editor data at ${path}: expected a dense array without named properties.`);
    }
}

/** Reject ambiguous property mappings before Puck's field paths flatten or expand them. */
export function assertContentEditorInput(data: unknown, config: Config): void {
    const ancestors = new Set<object>();
    const pending: PendingValue[] = [];
    function addNode(value: unknown, path: string, root = false) {
        if (!isObject(value) || (value.props !== undefined && !isObject(value.props))) {
            throw new TypeError(`Invalid content editor data at ${path}: expected a component with object properties.`);
        }
        const fields = root ? config.root?.fields : typeof value.type === 'string' ? config.components[value.type]?.fields : undefined;
        pending.push({ value: value.props, path: `${path}.props`, fields: fields ?? {}, propsRoot: true });
    }
    function addNodes(value: unknown, path: string) {
        assertDenseArray(value, path);
        for (const [index, node] of Object.entries(value)) addNode(node, `${path}[${index}]`);
    }
    if (!isObject(data)) throw new TypeError('Invalid content editor data: expected a document.');
    addNode(data.root, 'data.root', true);
    addNodes(data.content, 'data.content');
    if (data.zones !== undefined) {
        if (!isObject(data.zones)) throw new TypeError('Invalid content editor data at data.zones: expected a zone mapping.');
        for (const [zone, nodes] of Object.entries(data.zones)) addNodes(nodes, `data.zones[${JSON.stringify(zone)}]`);
    }
    while (pending.length) {
        const next = pending.pop();
        if (!next) continue;
        const { value, path } = next;
        if (value === null || typeof value !== 'object') continue;
        if (next.leaving) {
            ancestors.delete(value);
            continue;
        }
        const array = Array.isArray(value);
        if (!array && Object.prototype.toString.call(value) !== '[object Object]') continue;
        if (ancestors.has(value)) {
            throw new TypeError(`Invalid content editor data at ${path}: circular mapping.`);
        }
        if (array) assertDenseArray(value, path);
        ancestors.add(value);
        pending.push({ ...next, leaving: true });
        for (const key of Object.keys(value)) {
            const childPath = `${path}[${JSON.stringify(key)}]`;
            const numericKey = !Number.isNaN(Number(key));
            if (!array && (key.includes('.') || (numericKey && (!next.propsRoot || String(Number(key)) !== key)))) {
                throw new TypeError(`Invalid content editor data at ${childPath}: expected a literal, nonnumeric object key.`);
            }
            const child: unknown = Reflect.get(value, key);
            const field = array ? undefined : next.fields[key];
            if (field?.type === 'slot') {
                if (child != null) addNodes(child, childPath);
                continue;
            }
            const fields = Array.isArray(child)
                ? field?.type === 'array' ? field.arrayFields : {}
                : field?.type === 'object' ? field.objectFields : next.fields;
            pending.push({ value: child, path: childPath, fields });
        }
    }
}
