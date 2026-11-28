const styles = import.meta.glob<string>('./public/*.min.css', { query: '?raw', import: 'default' });
export function loadSiteTheme(theme: string): Promise<string> {
    const load = styles[`./public/${theme.toLowerCase()}.min.css`];
    if (!load) return Promise.reject(new Error('Unknown site theme'));
    return load();
}
