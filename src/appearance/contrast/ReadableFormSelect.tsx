import { forwardRef, type SelectHTMLAttributes } from 'react';
import { useDropdownContrast, useDropdownElementRef } from './useDropdownContrast';
const TEXT_STATES = [['color', 'background-color']] as const;

/** Keep native theme fields, correcting their ink only when its contrast is insufficient. */
export const ReadableFormSelect = forwardRef<HTMLSelectElement, SelectHTMLAttributes<HTMLSelectElement>>(function ReadableFormSelect(props, forwardedRef) {
    const {element, ref} = useDropdownElementRef(forwardedRef);
    useDropdownContrast(element, true, TEXT_STATES);
    return <select data-editor-contrast-owned="true" {...props} ref={ref} />;
});
