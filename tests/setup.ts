/**
 * Vitest setup for frontend/shared tests (vitest.shared.config.ts).
 */
import { vi } from 'vitest';
import '@testing-library/jest-dom/vitest';
import { installOffsetParentFixture } from './offsetParentFixture';

if (typeof HTMLElement !== 'undefined') installOffsetParentFixture();

vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true);
globalThis.IS_REACT_ACT_ENVIRONMENT = true;

function shouldSuppressConsoleLine(msg: string): boolean {
    if (msg.includes('The current testing environment is not configured to support act'))
        return true;
    if (msg.includes('was not wrapped in act')) return true;
    if (msg.includes('React Router Future Flag Warning')) return true;
    if (msg.includes('⚠️ React Router')) return true;
    return false;
}

const origError = console.error.bind(console);
console.error = (...args: unknown[]) => {
    const line = args.map((a) => (typeof a === 'string' ? a : String(a))).join(' ');
    if (shouldSuppressConsoleLine(line)) return;
    origError(...args);
};

const origWarn = console.warn.bind(console);
console.warn = (...args: unknown[]) => {
    const line = args.map((a) => (typeof a === 'string' ? a : String(a))).join(' ');
    if (shouldSuppressConsoleLine(line)) return;
    origWarn(...args);
};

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
