import { expect, type Locator } from '@playwright/test';

/** Composite translucent ancestors so contrast is measured against the painted menu surface. */
async function expectReadableColor(target: Locator, property: string, minimum: number) {
    await target.evaluate(element => Promise.all(element.getAnimations().map(animation => animation.finished.catch(() => undefined))));
    const ratio = await target.evaluate((element, property) => {
        const canvas = document.createElement('canvas');
        canvas.width = canvas.height = 1;
        const context = canvas.getContext('2d', { willReadFrequently: true });
        if (!context) throw new Error('Missing color measurement context');
        function rgba(color: string) {
            if (!context) throw new Error('Missing color measurement context');
            context.clearRect(0, 0, 1, 1);
            context.fillStyle = color;
            context.fillRect(0, 0, 1, 1);
            return Array.from(context.getImageData(0, 0, 1, 1).data);
        }
        const ancestors: Element[] = [];
        for (let node: Element | null = element; node; node = node.parentElement) ancestors.unshift(node);
        const colors = ancestors.map(node => rgba(getComputedStyle(node).backgroundColor));
        const background = colors.reduce((back, front) => {
            const alpha = (front[3] ?? 0) / 255;
            return [0, 1, 2].map(index => (front[index] ?? 0) * alpha + (back[index] ?? 0) * (1 - alpha)).concat(255);
        }, [255, 255, 255, 255]);
        const ink = rgba(getComputedStyle(element).getPropertyValue(property));
        const alpha = (ink[3] ?? 0) / 255;
        const foreground = [0, 1, 2].map(index => (ink[index] ?? 0) * alpha + (background[index] ?? 0) * (1 - alpha));
        const [a = 0, b = 0] = [foreground, background].map(color => {
            const linear = color.slice(0, 3).map(value => {
                const channel = value / 255;
                return channel <= 0.04045 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4;
            });
            return (linear[0] ?? 0) * 0.2126 + (linear[1] ?? 0) * 0.7152 + (linear[2] ?? 0) * 0.0722;
        });
        return (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
    }, property);
    expect(ratio, `${property} contrast for ${await target.textContent()}`).toBeGreaterThanOrEqual(minimum);
}

export async function expectReadableText(target: Locator) { await expectReadableColor(target, 'color', 4.5); }
export async function expectReadableBorder(target: Locator) { await expectReadableColor(target, 'border-top-color', 3); }
