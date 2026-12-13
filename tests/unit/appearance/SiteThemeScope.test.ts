import { expect, it } from 'vitest';
import { scopeSiteThemeCss } from "../../../src/appearance/useSiteThemeStyles";
it('keeps font imports global while stopping site component rules at canvas and portal boundaries', () => {
    const result = scopeSiteThemeCss('@charset "UTF-8";@import url(https://fonts.example/css?family=Test:wght@400;700);:root{--bs-primary:blue}.navbar{font-size:13px}');
    expect(result).toMatch(/^@import url\(https:\/\/fonts.example\/css\?family=Test:wght@400;700\);/);
    expect(result).toContain('@scope (:root) to (.content-authoring-canvas[data-canvas-theme], .mdxeditor-popup-container[class*="canvas-palette-"])');
    expect(result).not.toContain('@charset');
    expect(result).toContain('.navbar{font-size:13px}');
});

it('ignores a stale palette chunk after another site theme has loaded', async () => {
    const { renderHook, waitFor, act } = await import('@testing-library/react');
    const { useSiteThemeStyles } = await import("../../../src/appearance/useSiteThemeStyles");
    let finishDark: ((css: string) => void) | undefined;
    const dark = new Promise<string>(resolve => { finishDark = resolve; });
    const load = (theme: string) => theme === 'Darkly' ? dark : Promise.resolve(':root{--bs-body-bg:white}');
    const hook = renderHook(({theme}) => useSiteThemeStyles(theme, load, 'light'), {initialProps:{theme:'Darkly'}});
    hook.rerender({theme:'Sandstone'});
    await waitFor(() => expect(document.querySelector('style[data-site-theme="Sandstone"]')).not.toBeNull());
    await act(async () => { finishDark?.(':root{--bs-body-bg:black}'); await dark; });
    expect(document.querySelector('style[data-site-theme="Darkly"]')).toBeNull();
    hook.unmount();
    expect(document.querySelector('style[data-site-theme="Sandstone"]')).toBeNull();
});
