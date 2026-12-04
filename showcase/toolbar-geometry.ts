import { expect, type Page } from '@playwright/test';

const COMMAND_LABELS = ['Layout', 'Preview', 'Templates', 'Undo', 'Redo', 'Review', 'Save draft', 'Cancel', 'Data'] as const;

export const COMMAND_HEIGHT = 36;

export async function expectToolbarGeometry(page: Page, height: number) {
    const toolbar = page.getByRole('toolbar', { name: 'Content actions', exact: true });
    const heights: number[] = [];
    for (const label of COMMAND_LABELS) {
        const button = toolbar.getByRole('button', { name: label, exact: true });
        await expect(button).toHaveClass(/btn-outline-secondary/);
        await expect(button.locator('svg')).toHaveAttribute('aria-hidden', 'true');
        const geometry = await button.evaluate(element => {
            const style = getComputedStyle(element);
            return {
                height: element.getBoundingClientRect().height,
                borders: [style.borderTopWidth, style.borderRightWidth, style.borderBottomWidth, style.borderLeftWidth],
            };
        });
        expect(geometry.height, label).toBeCloseTo(height, 1);
        expect(geometry.borders, label).toEqual(['1px', '1px', '1px', '1px']);
        heights.push(geometry.height);
    }
    expect(Math.max(...heights) - Math.min(...heights)).toBeLessThan(0.1);
}

export async function expectTabRow(page: Page, dark: boolean) {
    const row = page.locator('.editor-workspace-tabs');
    const controls = row.locator('button');
    await expect(controls).toHaveCount(3);
    const metrics = await controls.evaluateAll(elements => elements.map(element => {
        const rect = element.getBoundingClientRect();
        return {name: element.getAttribute('aria-label') ?? element.textContent, left: rect.left, right: rect.right, top: rect.top, height: rect.height, background: getComputedStyle(element).backgroundColor};
    }));
    expect(metrics.map(item => item.name)).toEqual(['Canvas', 'Settings', 'Source']);
    const first = metrics[0];
    if (!first) throw new Error('Canvas tab is required');
    for (const item of metrics) {
        expect(item.top).toBeCloseTo(first.top, 0);
        expect(item.height).toBeCloseTo(first.height, 0);
    }
    for (let index = 1; index < metrics.length; index++) {
        const previous = metrics[index - 1];
        const current = metrics[index];
        if (previous && current) expect(Math.abs(current.left - previous.right)).toBeLessThanOrEqual(1);
    }
    const baseline = await row.evaluate(element => {
        const style = getComputedStyle(element);
        return {actual: Number.parseFloat(style.borderBottomWidth), theme: Number.parseFloat(style.getPropertyValue('--bs-nav-tabs-border-width'))};
    });
    expect(baseline.actual).toBe(baseline.theme);
    expect(new Set(metrics.filter(item => item.name !== 'Canvas').map(item => item.background)).size).toBe(1);
    if (dark) {
        for (const item of metrics.filter(item => item.name !== 'Canvas')) {
            const channels = item.background.match(/[\d.]+/g)?.slice(0, 3).map(Number);
            expect(channels?.length).toBe(3);
            expect(Math.max(...(channels ?? []))).toBeLessThan(180);
        }
    }
}
