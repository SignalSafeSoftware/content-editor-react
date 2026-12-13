import { walkTree, type ComponentData, type Config, type Data, type PuckAction, type RootData, type UiState } from '@puckeditor/core';
import { assertContentEditorInput } from './contentEditorInput';

/** Compare saved JSON semantics while ignoring object key order, as Puck's field walker does. */
function serialized(value: unknown): string | undefined {
    return JSON.stringify(value, (_key, child: unknown) => {
        if (child !== null && typeof child === 'object' && !Array.isArray(child)) {
            const entries = new Map<string, unknown>(Object.entries(child));
            // Canonical JSON uses UTF-16 key order; locale collation can equate distinct keys.
            return Object.fromEntries([...entries.keys()].sort((left, right) => Number(left > right) - Number(left < right)).map(key => [key, entries.get(key)]));
        }
        return child;
    });
}

function describe(data: Data, config: Config) {
    const nodes = new Map<string, ComponentData>();
    const slots = new Map<string, readonly string[]>();
    let unique = true;
    function addNodes(items: ComponentData[]) {
        for (const item of items) {
            if (nodes.has(item.props.id)) unique = false;
            nodes.set(item.props.id, item);
        }
        return items.map(item => JSON.stringify([item.type, item.props.id]));
    }
    // The public walker follows slots inside configured objects/arrays and supplies empty slots.
    // Returning [] isolates each node's own fields from changes in its descendants.
    const own = walkTree(data, config, (items, { parentId, propName }) => {
        slots.set(JSON.stringify([parentId, propName]), addNodes(items));
        return [];
    });
    const legacyZones = Object.fromEntries(Object.entries(own.zones ?? {}).map(([zone, items]) => [zone, addNodes(items)]));
    const { root: _root, content: _content, zones: _zones, ...metadata } = data;
    return { root: own.root, nodes, unique, shape: serialized({ slots: Object.fromEntries(slots), legacyZones, metadata }) };
}

function rootCanBeReplaced(previous: RootData, next: RootData): boolean {
    const { props: _previousProps, readOnly: _previousReadOnly, ...previousMetadata } = previous;
    const { props: _nextProps, readOnly: _nextReadOnly, ...nextMetadata } = next;
    return serialized(previousMetadata) === serialized(nextMetadata)
        && Object.keys(previous.props ?? {}).every(key => Object.hasOwn(next.props ?? {}, key));
}

function findNode(data: Data, config: Config, id: string): ComponentData | undefined {
    let found = Object.values(data.zones ?? {}).flat().find(item => item.props.id === id);
    walkTree(data, config, items => { found = items.find(item => item.props.id === id) ?? found; });
    return found;
}

/** Choose one supported engine action; a controlled synchronization never records engine history. */
export function contentEditorUpdate(
    current: Data,
    next: Data,
    config: Config,
    selectorForId: (id: string) => UiState['itemSelector'] | undefined,
): PuckAction | null {
    assertContentEditorInput(next, config);
    const before = describe(current, config), after = describe(next, config);
    if (before.unique && after.unique && before.shape === after.shape) {
        const changed = [...after.nodes].filter(([id, node]) => serialized(node) !== serialized(before.nodes.get(id)));
        const rootChanged = serialized(before.root) !== serialized(after.root);
        if (!rootChanged && changed.length === 0) return null;
        if (changed.length === 0 && rootCanBeReplaced(before.root, after.root)) {
            return { type: 'replaceRoot', root: next.root, recordHistory: false };
        }
        if (!rootChanged && changed.length === 1) {
            const update = singleNodeUpdate(changed[0], next, config, selectorForId);
            if (update) return update;
        }
    }
    // Imports, structural/history restores and multiple-node edits are one intentional bulk
    // transaction. The functional public API still walks the complete document; it is not an
    // atomic optimization. An explicit empty zones map clears previously authored legacy zones.
    return { type: 'setData', data: () => ({ ...next, zones: next.zones ?? {} }), recordHistory: false };
}

function singleNodeUpdate(entry: [string, ComponentData] | undefined, next: Data, config: Config,
    selectorForId: (id: string) => UiState['itemSelector'] | undefined): PuckAction | undefined {
    const selector = entry && selectorForId(entry[0]);
    const node = entry && findNode(next, config, entry[0]);
    if (selector && node) return { type: 'replace', destinationIndex: selector.index, destinationZone: selector.zone ?? 'root:default-zone', data: node, recordHistory: false };
    return undefined;
}
