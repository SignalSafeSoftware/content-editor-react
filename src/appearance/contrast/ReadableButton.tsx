import { forwardRef, type ButtonHTMLAttributes } from 'react';
import { useDropdownContrast, useDropdownElementRef } from './useDropdownContrast';

export const BUTTON_TEXT_STATES = [
    ['--bs-btn-color', '--bs-btn-bg'],
    ['--bs-btn-hover-color', '--bs-btn-hover-bg'],
    ['--bs-btn-active-color', '--bs-btn-active-bg'],
    ['--bs-btn-disabled-color', '--bs-btn-disabled-bg'],
] as const;
export const BUTTON_OUTLINE_STATES = [
    ...BUTTON_TEXT_STATES,
    ['border-color', '--bs-btn-bg', 3],
] as const;

/** Correct only unreadable theme ink and resting outline borders; keep native surfaces and focus. */
export const ReadableButton = forwardRef<HTMLButtonElement, ButtonHTMLAttributes<HTMLButtonElement>>(function ReadableButton(props, forwardedRef) {
    const {element, ref} = useDropdownElementRef(forwardedRef);
    const outlined = props.className?.split(/\s+/).some(name => name.startsWith('btn-outline-'));
    useDropdownContrast(element, true, outlined ? BUTTON_OUTLINE_STATES : BUTTON_TEXT_STATES);
    return <button data-editor-contrast-owned="true" {...props} className={`editor-readable-button ${props.className ?? ''}`} ref={ref} />;
});
