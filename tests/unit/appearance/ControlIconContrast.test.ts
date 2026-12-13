import { afterEach, expect, it, vi } from 'vitest';
import { correctControlBackgroundIcon } from "../../../src/appearance/contrast/controlBackgroundIconContrast";
import { installCanvasRasterizer } from '../../support/appearance/canvasRasterizer';

afterEach(()=>{vi.restoreAllMocks();vi.unstubAllGlobals();document.body.replaceChildren();});
function control(svg = '<svg><path fill="#fff" /></svg>') {
    const element = document.createElement('button');
    element.className='btn-close'; element.style.filter='none'; element.style.opacity='1';
    element.style.backgroundImage=`url("data:image/svg+xml,${encodeURIComponent(svg)}")`;
    document.body.append(element);
    return element;
}
it('repairs invisible native SVG ink without changing geometry or disabling the control',()=>{
    const context=installCanvasRasterizer();const element=control();
    correctControlBackgroundIcon(element,[255,255,255],context);
    expect(decodeURIComponent(element.style.backgroundImage)).toContain('rgb(');
    expect(element).not.toHaveAttribute('disabled'); expect(element.style.filter).toBe('none');
});
it.each(['none','invert(1)'])('raises low icon opacity only as far as required with filter %s', filter=>{
    const context=installCanvasRasterizer();const element=control('<svg><path stroke="white" /></svg>');
    element.style.filter=filter;element.style.opacity='0.1';
    correctControlBackgroundIcon(element,[255,255,255],context);
    expect(Number(element.style.opacity)).toBeGreaterThan(0.1);
    expect(Number(element.style.opacity)).toBeLessThan(1);
    expect(element.style.filter).toBe(filter);
});
it('leaves readable, disabled, malformed and unsupported author icons untouched',()=>{
    const context=installCanvasRasterizer();
    for(const svg of ['<svg><path fill="#000" /></svg>','<svg><path fill="currentColor" /></svg>']) {
        const element=control(svg);const before=element.style.backgroundImage;
        correctControlBackgroundIcon(element,[255,255,255],context);expect(element.style.backgroundImage).toBe(before);
    }
    const disabled=control();disabled.disabled=true;const before=disabled.style.backgroundImage;
    correctControlBackgroundIcon(disabled,[255,255,255],context);expect(disabled.style.backgroundImage).toBe(before);
    const malformed=control();malformed.style.backgroundImage='url("data:image/svg+xml,%ZZ")';
    expect(()=>correctControlBackgroundIcon(malformed,[255,255,255],context)).not.toThrow();
    malformed.style.backgroundImage='none';correctControlBackgroundIcon(malformed,[255,255,255],context);
    correctControlBackgroundIcon(document.createElement('div'),[255,255,255],context);
});
