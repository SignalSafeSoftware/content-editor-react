import {
    bootstrapBlockDefinition,
    bootstrapBlockGroups,
    isBootstrapBlockType,
    type BootstrapBlockType,
    type BootstrapPropertyDefinition,
} from './bootstrapRegistry';
import { canContainContentBlock } from './contentContainment';

/** A host chooses its palette and may narrow the properties of each supported component. */
export function createComponentPolicy<Type extends string>({
    types,
    properties = {},
}: Readonly<{
    types: readonly Type[];
    properties?: Partial<Record<BootstrapBlockType, readonly BootstrapPropertyDefinition[]>>;
}>) {
    const supported = new Set<string>(types);
    return {
        types,
        allows: (type: string): type is Type => supported.has(type),
        canContain: (parent: string | undefined, child: string) =>
            supported.has(child) && (!parent || supported.has(parent)) && canContainContentBlock(parent, child),
        groups: bootstrapBlockGroups.map((group) => ({
            label: group.label,
            types: group.types.filter((type) => supported.has(type)),
        })).filter((group) => group.types.length > 0),
        definition: (type: BootstrapBlockType) => {
            if (!supported.has(type) || !isBootstrapBlockType(type))
                throw new Error(`Unsupported content component: ${type}`);
            const definition = bootstrapBlockDefinition(type);
            return {
                ...definition,
                properties: properties[type] ?? definition.properties,
                allowedChildren: types.filter((child) => canContainContentBlock(type, child)),
            };
        },
    };
}
