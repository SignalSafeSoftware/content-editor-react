import type { Page } from '@playwright/test';
import { selectCanvasChoice } from './canvas-menu.js';
export async function selectCanvasWidth(page: Page, width: number) {
    const labels: Readonly<Record<number, string>> = {375: 'xs (<576px)', 576: 'sm (576px)', 768: 'md (768px)', 992: 'lg (992px)', 1200: 'xl (1200px)', 1400: 'xxl (1400px)'};
    const label = labels[width];
    if (!label) throw new Error(`Missing Bootstrap canvas size ${width}`);
    await selectCanvasChoice(page, 'Width', label);
}
