import { useEffect, useLayoutEffect, useRef } from 'react';

/** Site styles stop at independently themed canvases and their text-editor portals. */
export function scopeSiteThemeCss(css: string): string {
    const imports: string[] = [];
    const rules = css.replace(/@charset\s+"[^"]*"\s*;/g, '').replace(/@import\s+(?:url\([^)]*\)|"[^"]*"|'[^']*')[^;]*;/g, statement => { imports.push(statement); return ''; });
    return `${imports.join('\n')}\n@scope (:root) to (.content-authoring-canvas[data-canvas-theme], .mdxeditor-popup-container[class*="canvas-palette-"]) {${rules.replace(/:root\b/g, ':scope').replace(/\[data-bs-theme=(["']?)(light|dark)\1\]/g, ':is(:where(:scope)[data-bs-theme=$2], [data-bs-theme=$2])')}}`;
}
export function useSiteThemeStyles(theme: string, load: (theme: string) => Promise<string>, colorScheme: 'light' | 'dark', colorMode: 'light' | 'dark' = 'light') {
    const stylesheet = useRef<HTMLStyleElement | null>(null);
    useLayoutEffect(() => {
        const style = document.createElement('style');
        document.head.prepend(style);
        stylesheet.current = style;
        return () => { style.remove(); stylesheet.current = null; };
    }, []);
    useEffect(() => {
        let cancelled = false;
        void load(theme).then(css => {
            if (cancelled || !stylesheet.current) return;
            stylesheet.current.textContent = scopeSiteThemeCss(css);
            stylesheet.current.dataset.siteTheme = theme;
            document.documentElement.dataset.bsTheme = colorMode;
            document.documentElement.dataset.editorColorScheme = colorMode === 'dark' ? 'dark' : colorScheme;
        }).catch(() => {
            // Retain the last successfully loaded site palette if a chunk cannot load.
        });
        return () => { cancelled = true; };
    }, [theme, load, colorScheme, colorMode]);
}
