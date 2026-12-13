import { BOOTSTRAP_BLOCK_TYPES, type BootstrapBlockType } from './bootstrapRegistry';
type PortableCanvasType = Exclude<BootstrapBlockType, 'Row' | 'Column' | 'Image'>;
function portable(type: BootstrapBlockType): type is PortableCanvasType {
    return type !== 'Row' && type !== 'Column' && type !== 'Image';
}
/** Register every portable component from its canonical inventory; hosts own the three structural renderers. */
export function bootstrapCanvasConfig<Render>(render: Render) {
    const entries = BOOTSTRAP_BLOCK_TYPES.filter(portable).map(type => [type, { inline: true, render }] as const);
    // Object.fromEntries loses the keys of a total mapped inventory. Filtering above exhaustively defines these keys.
    return Object.fromEntries(entries) as { [Type in PortableCanvasType]: { inline: true; render: Render } };
}
