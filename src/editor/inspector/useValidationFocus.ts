import { useEffect, useReducer, useRef } from 'react';

/** Explicit host validation failures move focus after their message has rendered. */
export function useValidationFocus<T extends HTMLElement = HTMLParagraphElement>() {
    const validationRef = useRef<T>(null);
    const [attempt, requestValidationFocus] = useReducer((value: number) => value + 1, 0);
    useEffect(() => {
        if (attempt === 0) return;
        const target = validationRef.current;
        if (!target || target.closest('[hidden],[inert],[aria-hidden="true"]')) return;
        const dialog = Array.from(document.querySelectorAll('[role="dialog"]')).at(-1);
        if (!dialog || dialog.contains(target)) target.focus();
    }, [attempt]);
    return { validationRef, requestValidationFocus };
}
