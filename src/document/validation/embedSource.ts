import { validContentUrl } from '../../rich-text/inlineMarkup';

/** Return a canonical supported player URL, or no embeddable source. */
export function embedSource(value: string): string | undefined {
    if (!validContentUrl(value)) return undefined;
    try {
        const url = new URL(value);
        return !url.username && !url.password && !url.port && !url.hash
            && url.protocol === 'https:'
            && ((url.hostname === 'www.youtube-nocookie.com' && url.pathname.startsWith('/embed/'))
                || (url.hostname === 'player.vimeo.com' && url.pathname.startsWith('/video/')))
            ? url.href : undefined;
    } catch {
        return undefined;
    }
}
