import { test as base, type ConsoleMessage, type WebError } from '@playwright/test';

type BrowserDiagnostic = Readonly<{
    event: 'console' | 'weberror';
    type: string;
    text: string;
    pageUrl: string | null;
    location: ReturnType<ConsoleMessage['location']> | null;
    stack: string | null;
}>;

/** Observe this test's context, including every page created through context.newPage(). */
export const test = base.extend({
    context: async ({ context }, provideContext, testInfo) => {
        const events: BrowserDiagnostic[] = [];
        const consoleMessage = (message: ConsoleMessage) => {
            events.push({
                event: 'console',
                type: message.type(),
                text: message.text(),
                pageUrl: message.page()?.url() ?? null,
                location: message.location(),
                stack: null,
            });
        };
        const webError = (event: WebError) => {
            const error = event.error();
            events.push({
                event: 'weberror',
                type: error.name,
                text: error.message,
                pageUrl: event.page()?.url() ?? null,
                location: null,
                stack: error.stack ?? null,
            });
        };
        context.on('console', consoleMessage);
        context.on('weberror', webError);
        try {
            await provideContext(context);
        } finally {
            context.off('console', consoleMessage);
            context.off('weberror', webError);
            await testInfo.attach('browser-diagnostics', {
                body: JSON.stringify({
                    testId: testInfo.testId,
                    title: testInfo.title,
                    scope: 'This test BrowserContext and all its pages; other contexts are not observed.',
                    events,
                }, null, 2),
                contentType: 'application/json',
            });
        }
        const unexpected = events.filter(event =>
            event.event === 'weberror' || event.type === 'error' || event.type === 'warning'
        );
        if (unexpected.length && testInfo.errors.length === 0) {
            throw new AggregateError(
                unexpected.map(event => new Error(event.stack ?? event.text)),
                'Unexpected browser console errors or warnings; see browser-diagnostics.'
            );
        }
    },
});
