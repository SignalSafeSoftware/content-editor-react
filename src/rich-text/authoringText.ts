/** Remove complete tags without repeatedly rescanning malformed opening brackets. */
export function stripHtmlTags(value: string): string {
    const parts: string[] = [];
    let copiedThrough = 0;
    let opening = value.indexOf('<');
    while (opening !== -1) {
        const closing = value.indexOf('>', opening + 1);
        if (closing === -1) break;
        parts.push(value.slice(copiedThrough, opening));
        copiedThrough = closing + 1;
        opening = value.indexOf('<', copiedThrough);
    }
    parts.push(value.slice(copiedThrough));
    return parts.join('');
}

/** Retain link/image labels with the existing simple Markdown delimiter semantics. */
export function stripMarkdownLinks(value: string): string {
    const parts: string[] = [];
    let copiedThrough = 0;
    let searchFrom = 0;
    while (searchFrom < value.length) {
        const opening = value.indexOf('[', searchFrom);
        if (opening === -1) break;
        const closing = value.indexOf(']', opening + 1);
        if (closing === -1) break;
        if (value[closing + 1] !== '(') {
            searchFrom = closing + 1;
            continue;
        }
        const end = value.indexOf(')', closing + 2);
        if (end === -1) break;
        const start = opening > copiedThrough && value[opening - 1] === '!'
            ? opening - 1
            : opening;
        parts.push(value.slice(copiedThrough, start), value.slice(opening + 1, closing));
        copiedThrough = end + 1;
        searchFrom = copiedThrough;
    }
    parts.push(value.slice(copiedThrough));
    return parts.join('');
}
