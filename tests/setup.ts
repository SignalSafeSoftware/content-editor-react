import failOnConsole from 'vitest-fail-on-console';
/**
 * Shared test environment for the standalone content editor.
 */
import { vi } from 'vitest';
import '@testing-library/jest-dom/vitest';

vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true);

Object.defineProperty(globalThis, 'matchMedia', {
    writable: true,
    value: (query: string) => ({
        matches: false,
        media: query,
        onchange: null,
        addListener: () => {},
        removeListener: () => {},
        addEventListener: () => {},
        removeEventListener: () => {},
        dispatchEvent: () => false,
    }),
});

vi.stubGlobal('ResizeObserver', class { observe = vi.fn(); unobserve = vi.fn(); disconnect = vi.fn(); });

failOnConsole();
