import { createContext, useContext, forwardRef, type HTMLAttributes, type ReactNode } from 'react';
import { useContentRuntime } from './ContentRuntime';
import { ProgressBar } from 'react-bootstrap';
import type { BootstrapBlock } from './bootstrapRegistry';
const NestedProgress = createContext(false);
export const BootstrapProgressGroup = forwardRef<HTMLDivElement, HTMLAttributes<HTMLDivElement> & {children: ReactNode}>(function BootstrapProgressGroup({ children, ...props }, ref) {
    const { authoring } = useContentRuntime();
    return <NestedProgress.Provider value={true}><div ref={ref} {...props} data-content-edit-guide={authoring || undefined} className={`${props.className ?? ''} progress`}>{children}</div></NestedProgress.Provider>;
});
export function BootstrapProgressBlock({ block, shared }: Readonly<{block: Extract<BootstrapBlock, {type: 'Progress'}>; shared: HTMLAttributes<HTMLElement>}>) {
    const nested = useContext(NestedProgress);
    return <ProgressBar {...shared} isChild={nested} aria-label={block.props.ariaLabel || 'Progress'} now={block.props.value} min={block.props.min} max={block.props.max} label={block.props.label} variant={block.props.variant} striped={block.props.striped} animated={block.props.animated} />;
}
