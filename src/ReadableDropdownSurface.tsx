import { forwardRef, type HTMLAttributes } from 'react';
import type { DropdownMenuProps } from 'react-bootstrap/DropdownMenu';
import { useDropdownContrast, useDropdownElementRef } from './useDropdownContrast';

const TEXT_STATES = [
    ['--bs-dropdown-link-color', '--bs-dropdown-bg'],
    ['--bs-dropdown-link-hover-color', '--bs-dropdown-link-hover-bg'],
    ['--bs-dropdown-link-active-color', '--bs-dropdown-link-active-bg'],
    ['--bs-dropdown-header-color', '--bs-dropdown-bg'],
    ['--bs-dropdown-link-disabled-color', '--bs-dropdown-bg', 3],
] as const;
type SurfaceProps = HTMLAttributes<HTMLDivElement> & Pick<DropdownMenuProps, 'show' | 'align'> & {close?: () => void};

/** Keep React Bootstrap's menu metadata off the native element. */
export const ReadableDropdownSurface = forwardRef<HTMLDivElement, SurfaceProps>(function ReadableDropdownSurface({className, show, close: _close, align: _align, ...props}, forwardedRef) {
    const {element, ref} = useDropdownElementRef(forwardedRef);
    useDropdownContrast(element, Boolean(show), TEXT_STATES);
    return <div data-editor-contrast-owned="true" {...props} className={className} ref={ref} />;
});
