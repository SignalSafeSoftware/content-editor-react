import { version } from 'react';
import { expect, vi } from 'vitest';

/** React 18 also replays render failures through the window and the component console. */
export function expectRenderError(action: () => void, expected: Error, component: string) {
    const reported = vi.spyOn(console, 'error').mockImplementation(() => {});
    const onError = (event: ErrorEvent) => {
        expect(event.error).toBeInstanceOf(expected.constructor);
        expect(event.error.message).toContain(expected.message);
        event.preventDefault();
    };
    window.addEventListener('error', onError);
    try {
        expect(action).toThrow(expect.objectContaining({
            name: expected.name,
            message: expect.stringContaining(expected.message),
        }));
        if (version.startsWith('18.')) expect(reported).toHaveBeenCalled();
        else expect(reported).not.toHaveBeenCalled();
        for (const [message] of reported.mock.calls) {
            if (message instanceof Error) {
                expect(message).toBeInstanceOf(expected.constructor);
                expect(message.message).toContain(expected.message);
            } else {
                expect(message).toEqual(expect.stringContaining(`The above error occurred in the <${component}> component:`));
            }
        }
    } finally {
        window.removeEventListener('error', onError);
        reported.mockRestore();
    }
}
