import { forwardRef } from 'react';
import { Button } from 'react-bootstrap';
import type { ButtonProps } from 'react-bootstrap/Button';
import { useDropdownContrast, useDropdownElementRef } from './useDropdownContrast';

const TEXT_STATES = [
    ['--bs-btn-color', '--bs-btn-bg'],
    ['--bs-btn-hover-color', '--bs-btn-hover-bg'],
    ['--bs-btn-active-color', '--bs-btn-active-bg'],
] as const;

export const ReadableDropdownToggle = forwardRef<HTMLButtonElement, ButtonProps>(function ReadableDropdownToggle(props, forwardedRef) {
    const {element, ref} = useDropdownElementRef(forwardedRef);
    const { as, ...buttonProps } = props;
    useDropdownContrast(element, true, TEXT_STATES);
    return <Button data-editor-contrast-owned="true" {...buttonProps} {...(as === undefined ? {} : { as })} className={`editor-readable-dropdown-toggle ${props.className ?? ''}`} ref={ref} />;
});
