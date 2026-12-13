import type { Fields, PuckContext, SlotComponent } from '@puckeditor/core';
import { createContext, forwardRef, useContext, type HTMLAttributes, type ReactNode } from 'react';
import { Col } from 'react-bootstrap';
import { BootstrapBlockRenderer } from '../../blocks/bootstrap/BootstrapBlockRenderer';
import { bootstrapBlockDefinition, isBootstrapBlock, type BootstrapBlock } from '../../blocks/bootstrap/bootstrapRegistry';
import type { BootstrapProps } from '../../contracts/types.gen';
import { columnLayoutStyle } from '../../document/appearance/responsiveLayout';
import { headingAppearance, slideAppearance, spacingStyles } from '../../document/appearance/slideAppearance';
import type { ContentBlock } from '../../document/contentModel';
import { layoutParent as parentId } from '../../document/tree/layout';
import { BootstrapInlineCanvasEditor, hasBootstrapInlineTextContent, isBootstrapInlineTextBlock } from '../../rich-text/BootstrapInlineCanvasEditor';
import { InlineCanvasEditor } from '../../rich-text/InlineCanvasEditor';
import { MarkdownContent } from '../../rich-text/MarkdownContent';
import { headingMarkdown } from '../../rich-text/headingMarkdown';
import { ColumnContent } from './ColumnContent';
import { EmptyContent } from './EmptyContent';
type Components = { [Block in ContentBlock as Block['type']]: Omit<Block['props'],'id'> };
export type ContentCanvasRendering = Readonly<{
 blocks:readonly ContentBlock[]; editing:boolean;timeMs:number;selectedId?:string;
 inline?:{id:string;change:(id:string,text:string)=>void;close:()=>void};
 onAdd?:(id:string)=>void;renderColumnTools?:(id:string)=>ReactNode;
}>;
const Rendering = createContext<ContentCanvasRendering | null>(null);
export function ContentCanvasRenderingProvider({value,children}:Readonly<{value:ContentCanvasRendering;children:ReactNode}>) {
 return <Rendering.Provider value={value}>{children}</Rendering.Provider>;
}
function useContentCanvasRendering(): ContentCanvasRendering {
 const rendering=useContext(Rendering);
 if(!rendering) throw new Error('Content canvas renderers require ContentCanvasRenderingProvider.');
 return rendering;
}
export const rowFields = {
    gap: { type: 'number', label: 'Spacing', min: 0, max: 5 },
    horizontalGap: { type: 'number', label: 'Horizontal gap', min: 0, max: 5 },
    verticalGap: { type: 'number', label: 'Vertical gap', min: 0, max: 5 },
    alignment: {
        type: 'select',
        label: 'Vertical alignment',
        options: ['start', 'center', 'end', 'stretch'].map((value) => ({ label: value, value })),
    },
} satisfies Fields<Components['Row']>;
export const columnFields = {
    smallWidth: { type: 'number', label: 'Small width (out of 12)', min: 1, max: 12 },
    mediumWidth: { type: 'number', label: 'Medium width (out of 12)', min: 1, max: 12 },
    largeWidth: { type: 'number', label: 'Large width (out of 12)', min: 1, max: 12 },
    extraLargeWidth: { type: 'number', label: 'Extra large width (out of 12)', min: 1, max: 12 },
    offset: { type: 'number', label: 'Column offset', min: 0, max: 11 },
    order: { type: 'number', label: 'Column order', min: 0, max: 5 },
    width: { type: 'number', label: 'Desktop width (out of 12)', min: 1, max: 12 },
    mobileWidth: { type: 'number', label: 'Mobile width (out of 12)', min: 1, max: 12 },
} satisfies Fields<Omit<Components['Column'], 'parentId'>>;

export function CanvasText({
    id,
    text,
    type,
    children,
    headingLevel,
}: Readonly<{
    id: string;
    text: string;
    type: string;
    children: ReactNode;
    headingLevel?: number;
}>) {
    const inline = useContentCanvasRendering().inline;
    const layout = useContentCanvasRendering();
    if (inline?.id === id)
        return (
            <InlineCanvasEditor
                type={type}
                {...(headingLevel === undefined ? {} : { headingLevel: headingLevel })}
                text={text}
                onChange={(next) => inline.change(id, next)}
                onClose={inline.close}
            />
        );
    if (layout.editing && !text.trim())
        return <span className="content-empty-text">Add {type.toLowerCase()} text</span>;
    return children;
}

const SPACING_CLASSES = { compact: 'mb-2', normal: 'mb-3', relaxed: 'mb-4' } as const;
export function textAppearance(
    props: Pick<Components['Paragraph'], 'alignment' | 'spacing'> & Partial<BootstrapProps>,
): string {
    return [
        slideAppearance(props),
        props.alignment ? `text-${props.alignment}` : '',
        props.spacing ? `lesson-text-spacing ${SPACING_CLASSES[props.spacing]}` : '',
    ]
        .filter(Boolean)
        .join(' ');
}

export function TimedCallout({
    id,
    text,
    showAfterSeconds,
    hideAfterSeconds,
    alignment,
    spacing,
    variant,
    editing,
    selectedId,
    ...appearance
}: Readonly<
    Components['Callout'] & {
        id: string;
        editing: boolean;
        selectedId: string;
    }
>) {
    const timeMs = useContentCanvasRendering().timeMs;
    const variantClass = variant ? `alert alert-${variant}` : 'slide-callout';
    return (
        <aside
            data-block-id={id}
            data-authoring-text-boundary={editing ? true : undefined}
            data-selected={editing && id === selectedId ? true : undefined}
            data-narration-segment="timed"
            data-narration-id={id}
            aria-label={appearance.ariaLabel ?? undefined}
            style={spacingStyles(appearance)}
            className={`${variantClass} ${textAppearance({ alignment, spacing })} ${slideAppearance(appearance)}`}
            hidden={
                !editing && (timeMs < showAfterSeconds * 1000 || timeMs >= hideAfterSeconds * 1000)
            }
        >
            <CanvasText id={id} text={text} type="Callout">
                <MarkdownContent>{text}</MarkdownContent>
            </CanvasText>
        </aside>
    );
}

type BootstrapSurfaceProps = HTMLAttributes<HTMLElement> & {
    block: BootstrapBlock;
    canvasDragRef?: PuckContext['dragRef'];
};
export const BootstrapSurface = forwardRef<HTMLElement, BootstrapSurfaceProps>(function BootstrapSurface(
    { block, children, canvasDragRef, ...surfaceProps },
    ref,
) {
    const inline = useContentCanvasRendering().inline;
    const layout = useContentCanvasRendering();
    const tools = useContentCanvasRendering();
    const empty = layout.editing && !isBootstrapInlineTextBlock(block) && bootstrapBlockDefinition(block.type).allowedChildren.length > 0
        && !layout.blocks.some(item => item.props.parentId === block.props.id);
    const editable =
        isBootstrapInlineTextBlock(block) && inline?.id === block.props.id;
    return (
        <BootstrapBlockRenderer
            block={block}
            surfaceProps={surfaceProps}
            elementRef={(node) => {
                canvasDragRef?.(node);
                // Private callers supply Puck's drag callback/null; DropZoneEdit forwards
                // its setRefs callback, while read-only rendering supplies no ref.
                if (typeof ref === 'function') ref(node); else if (ref) ref.current = node;
            }}
        >
            {renderBootstrapCanvasContent(block, inline, editable, empty, tools.onAdd, children)}
        </BootstrapBlockRenderer>
    );
});
export function BootstrapCanvasBlock({ id, puck, childBlocks: renderChildren }: Readonly<{ id: string; puck: PuckContext; childBlocks?: SlotComponent }>) {
    const { dragRef } = puck;
    const layout = useContentCanvasRendering();
    const tools = useContentCanvasRendering();
    const block = layout.blocks.find((item) => item.props.id === id);
    if (!block || !isBootstrapBlock(block)) return <></>;
    const appearance = {
        'data-block-id': id,
        'data-narration-segment': 'text' in block.props ? 'intro' : undefined,
        'data-selected': tools.selectedId === id ? true : undefined,
    };
    if (layout.editing && renderChildren)
        return <>{renderChildren({
            as: BootstrapSurface,
            block,
            canvasDragRef: dragRef,
            ...appearance,
        })}</>;
    return <BootstrapSurface block={block} ref={dragRef} {...appearance} />;
}

export function CanvasColumn({ id, width, mobileWidth, puck, childBlocks: renderChildren, ...appearance }: Readonly<Components['Column'] & { id: string; puck: PuckContext; childBlocks?: SlotComponent }>) {
    const { dragRef } = puck;
    const layout = useContentCanvasRendering();
    const tools = useContentCanvasRendering();
    const empty = !layout.blocks.some(block => block.props.parentId === id);
    return <Col ref={dragRef} data-block-id={id} data-selected={id === tools.selectedId ? true : undefined}
        aria-label={appearance.ariaLabel ?? undefined} data-bs-theme={appearance.colorMode ?? undefined} className={`lesson-layout-column ${slideAppearance(appearance)} ${appearance.cssClasses ?? ""}`}
        style={{ ...spacingStyles(appearance), ...columnLayoutStyle({ ...appearance, mobileWidth, width }) }}>
        {renderChildren?.({ as: ColumnContent, empty, onAdd: () => tools.onAdd?.(id) })}
        {layout.renderColumnTools?.(id)}
    </Col>;
}

export function ReadOnlyContentBlock({ block }: Readonly<{ block: ContentBlock }>) {
    const layout = useContentCanvasRendering();
    const descendants = layout.blocks.filter((item) => parentId(item) === block.props.id);
    const children = descendants.map((item) => <ReadOnlyContentBlock key={item.props.id} block={item} />);
    if (isBootstrapBlock(block))
        return (
            <BootstrapSurface
                block={block}
                data-block-id={block.props.id}
                data-narration-segment={'text' in block.props ? 'intro' : undefined}
            >
                {bootstrapBlockDefinition(block.type).allowedChildren.length ? children : undefined}
            </BootstrapSurface>
        );
    switch (block.type) {
        case 'Heading':
            return (
                <div
                    data-block-id={block.props.id}
                    data-narration-segment="intro"
                    aria-label={block.props.ariaLabel ?? undefined}
                    style={spacingStyles(block.props)}
                    className={textAppearance(block.props)}
                >
                    <CanvasText id={block.props.id} text={block.props.text} type="Heading" {...(block.props.level == null ? {} : { headingLevel: block.props.level })}><MarkdownContent
                        components={headingMarkdown(
                            block.props.level ?? undefined,
                            headingAppearance(block.props),
                        )}
                    >
                        {block.props.text}
                    </MarkdownContent></CanvasText>
                </div>
            );
        case 'Paragraph':
            return (
                <div
                    data-block-id={block.props.id}
                    data-narration-segment="intro"
                    aria-label={block.props.ariaLabel ?? undefined}
                    style={spacingStyles(block.props)}
                    className={`slide-paragraph ${textAppearance(block.props)}`}
                >
                    <CanvasText id={block.props.id} text={block.props.text} type="Paragraph"><MarkdownContent>{block.props.text}</MarkdownContent></CanvasText>
                </div>
            );
        case 'Callout':
            return <TimedCallout {...block.props} editing={layout.editing} selectedId={layout.selectedId ?? ''} />;
    }
}

function renderBootstrapCanvasContent(block: BootstrapBlock, inline: ContentCanvasRendering['inline'], editable: boolean,
    empty: boolean, onAdd: ContentCanvasRendering['onAdd'], children: ReactNode): ReactNode {
    if (editable && isBootstrapInlineTextBlock(block)) return (
        <BootstrapInlineCanvasEditor text={block.props.text} format={block.props.format}
            onChange={text => inline?.change(block.props.id, text)} onClose={() => inline?.close()} />
    );
    if (inline && isBootstrapInlineTextBlock(block) && !hasBootstrapInlineTextContent(block)) return <span className="content-empty-text">Add text</span>;
    if (empty) return <EmptyContent type={block.type} onClick={() => onAdd?.(block.props.id)} />;
    return children;
}
