import { forwardRef, type HTMLAttributes } from 'react';
import { EmptyContent } from './EmptyContent';

/** One empty-slot surface for native content and Puck-managed column children. */
export const ColumnContent = forwardRef<HTMLDivElement, HTMLAttributes<HTMLDivElement> & {
    empty: boolean;
    onAdd?: () => void;
}>(function ColumnContent({ empty, onAdd, children, className = '', ...props }, ref) {
    return <div {...props} ref={ref} className={`content-column-content ${className}`} data-empty={empty}>
        {children}
        {empty && <EmptyContent type="Column" className="content-column-placeholder" onClick={onAdd} />}
    </div>;
});
