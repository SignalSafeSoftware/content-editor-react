import { vi } from 'vitest';

/** JSDOM has no rasterizer; Chromium checks exercise the real CSS/filter implementation. */
export function installCanvasRasterizer() {
    vi.stubGlobal('CanvasRenderingContext2D', class {});
    const sampling = {
        fillStyle: 'rgb(0, 0, 0)', filter: 'none', clearRect: vi.fn(), fillRect: vi.fn(),
        getImageData: (): ImageData => {
            const css = sampling.fillStyle;
            let channels = css.match(/[\d.]+/g)?.map(Number) ?? [];
            if (css === 'white') channels = [255,255,255];
            else if (css === 'black') channels = [0,0,0];
            else if (css.startsWith('#')) {
                const hex = css.slice(1);
                const full = hex.length === 3 ? [...hex].map(value => value + value).join('') : hex;
                channels = [0,2,4].map(offset => Number.parseInt(full.slice(offset, offset + 2),16));
            }
            const rgb = [channels[0] ?? 0, channels[1] ?? 0, channels[2] ?? 0];
            return {width:1,height:1,colorSpace:'srgb',data:new Uint8ClampedArray([
                ...rgb.map(value => sampling.filter === 'invert(1)' ? 255 - value : value),
                css === 'transparent' ? 0 : (channels[3] ?? 1) * 255,
            ])};
        },
    };
    // The hook consumes only these sampling operations, not a browser rendering context.
    const context = sampling as unknown as CanvasRenderingContext2D;
    vi.spyOn(HTMLCanvasElement.prototype,'getContext').mockReturnValue(context);
    return context;
}
