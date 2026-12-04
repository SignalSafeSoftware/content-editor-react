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
        const fields = componentFields(value, root, config);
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
        if (next) visitPropertyValue(next, ancestors, pending, addNodes);
    }
}

function componentFields(value: Record<string, unknown>, root: boolean, config: Config) {
    if (root) return config.root?.fields;
    if (typeof value.type === 'string') return config.components[value.type]?.fields;
    return undefined;
}

function nestedFields(child: unknown, field: Field | undefined, inherited: PropertyFields): PropertyFields {
    if (Array.isArray(child)) return field?.type === 'array' ? field.arrayFields : {};
    return field?.type === 'object' ? field.objectFields : inherited;
}

function assertLiteralKey(key: string, array: boolean, propsRoot: boolean | undefined, path: string) {
    const numericKey = !Number.isNaN(Number(key));
    if (!array && (key.includes('.') || (numericKey && (!propsRoot || String(Number(key)) !== key)))) {
        throw new TypeError(`Invalid content editor data at ${path}: expected a literal, nonnumeric object key.`);
    }
}

type AddNodes = (value: unknown, path: string) => void;

function visitPropertyChildren(next: PendingValue, value: object, array: boolean, pending: PendingValue[], addNodes: AddNodes) {
    for (const key of Object.keys(value)) {
        const childPath = `${next.path}[${JSON.stringify(key)}]`;
        assertLiteralKey(key, array, next.propsRoot, childPath);
        const child: unknown = Reflect.get(value, key);
        const field = array ? undefined : next.fields[key];
        if (field?.type === 'slot') {
            if (child != null) addNodes(child, childPath);
            continue;
        }
        pending.push({ value: child, path: childPath, fields: nestedFields(child, field, next.fields) });
    }
}

function visitPropertyValue(next: PendingValue, ancestors: Set<object>, pending: PendingValue[], addNodes: AddNodes) {
    const {value, path} = next;
    if (value === null || typeof value !== 'object') return;
    if (next.leaving) {
        ancestors.delete(value);
        return;
    }
    const array = Array.isArray(value);
    if (!array && Object.prototype.toString.call(value) !== '[object Object]') return;
    if (ancestors.has(value)) throw new TypeError(`Invalid content editor data at ${path}: circular mapping.`);
    if (array) assertDenseArray(value, path);
    ancestors.add(value);
    pending.push({...next, leaving: true});
    visitPropertyChildren(next, value, array, pending, addNodes);
}
