import { createContext, forwardRef, useContext, type HTMLAttributes, type ReactNode } from 'react';
import { ProgressBar } from 'react-bootstrap';
import { useContentRuntime } from '../../runtime/ContentRuntime';
import type { BootstrapBlock } from './bootstrapRegistry';
const NestedProgress = createContext(false);
export const BootstrapProgressGroup = forwardRef<HTMLDivElement, HTMLAttributes<HTMLDivElement> & {children: ReactNode}>(function BootstrapProgressGroup({ children, ...props }, ref) {
    const { authoring } = useContentRuntime();
    return <NestedProgress.Provider value={true}><div ref={ref} {...props} data-content-edit-guide={authoring || undefined} className={`${props.className ?? ''} progress`}>{children}</div></NestedProgress.Provider>;
});
export function BootstrapProgressBlock({ block, shared }: Readonly<{block: Extract<BootstrapBlock, {type: 'Progress'}>; shared: HTMLAttributes<HTMLElement>}>) {
    const nested = useContext(NestedProgress);
    return <ProgressBar {...shared} isChild={nested} aria-label={block.props.ariaLabel || 'Progress'} {...(block.props.value === undefined ? {} : { now: block.props.value })} {...(block.props.min === undefined ? {} : { min: block.props.min })} {...(block.props.max === undefined ? {} : { max: block.props.max })} label={block.props.label} {...((block.props.variant) === undefined ? {} : { variant: (block.props.variant) })} {...((block.props.striped) === undefined ? {} : { striped: (block.props.striped) })} {...((block.props.animated) === undefined ? {} : { animated: (block.props.animated) })} />;
}
