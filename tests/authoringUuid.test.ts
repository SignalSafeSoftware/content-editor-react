import { describe, it, expect, vi } from 'vitest';
import { authoringUuid } from '@signalsafe/content-editor-react/authoringUuid';

describe('authoring IDs on local HTTP hosts', () => {
    it('generates distinct UUID v4 values when randomUUID is unavailable', () => {
        const getRandomValues = crypto.getRandomValues.bind(crypto);
        vi.stubGlobal('crypto', { getRandomValues });
        try {
            const first = authoringUuid();
            expect(first).toMatch(
                /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/
            );
            expect(authoringUuid()).not.toBe(first);
        } finally {
            vi.unstubAllGlobals();
        }
    });
});
