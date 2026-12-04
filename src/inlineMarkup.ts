/** Strict authoring policy. The display sanitizer separately protects untrusted rendering. */
export const INLINE_ELEMENTS: ReadonlySet<string> = new Set([
    'a',
    'abbr',
    'b',
    'bdi',
    'bdo',
    'br',
    'cite',
    'code',
    'del',
    'dfn',
    'em',
    'i',
    'ins',
    'kbd',
    'mark',
    'q',
    's',
    'samp',
    'small',
    'span',
    'strong',
    'sub',
    'sup',
    'time',
    'u',
    'var',
    'wbr',
]);
const INLINE_TEXT_COLORS = ['primary', 'secondary', 'success', 'danger', 'warning', 'info', 'light', 'dark', 'body', 'muted', 'white'];
const INLINE_CLASS_TOKENS: ReadonlySet<string> = new Set([
    'alert-link', 'visually-hidden', 'fw-bold', 'fw-normal', 'fst-italic', 'small',
    ...INLINE_TEXT_COLORS.flatMap(color => ['', '-emphasis', '-secondary', '-tertiary'].map(suffix => `text-${color}${suffix}`)),
]);
export function validInlineClasses(value: string): boolean {
    return value.length <= 1024 && value.split(/\s+/).filter(Boolean).every(token => INLINE_CLASS_TOKENS.has(token));
}

function invalidUrlCharacters(value: string): boolean {
    return /\s/u.test(value) || value.includes('\u0085') || value.includes('\\');
}
export function validContentUrl(value: string, allowContact = false): boolean {
    if (
        !value ||
        invalidUrlCharacters(value) ||
        Array.from(value).some((char) => {
            // String iteration yields a nonempty code-point substring at every position.
            const codePoint = char.codePointAt(0) as number;
            return codePoint < 32 || codePoint === 127;
        }) ||
        value.startsWith('//')
    )
        return false;
    const scheme = /^([a-z][a-z\d+.-]*):/i.exec(value)?.[1]?.toLowerCase();
    if (!scheme) return value.startsWith('/') || value.startsWith('#');
    if (allowContact && (scheme === 'mailto' || scheme === 'tel'))
        return !value.slice(scheme.length + 1).startsWith('//') && value.length > scheme.length + 1;
    if (
        (scheme !== 'http' && scheme !== 'https') ||
        !/^https?:\/\//i.test(value) ||
        value
            .slice(value.indexOf('://') + 3)
            .split(/[/?#]/, 1)[0]
            ?.includes('@')
    )
        return false;
    try {
        const url = new URL(value);
        return Boolean(url.hostname) && !url.username && !url.password;
    } catch {
        return false;
    }
}
function decoded(value: string): string {
    const textarea = document.createElement('textarea');
    textarea.innerHTML = value;
    return textarea.value;
}
const TAG_ATTRIBUTES = new Map<string, readonly string[]>([
    ['a', ['href', 'target', 'rel']],
    ['q', ['cite']],
    ['time', ['datetime']],
]);
function attributeToken(source: string, offset: number) {
    const names = /\s+([^\s=/>]+)/y;
    names.lastIndex = offset;
    const name = names.exec(source)?.[1];
    if (!name) return undefined;
    const assignment = /\s*=\s*/y;
    assignment.lastIndex = names.lastIndex;
    if (!assignment.exec(source)) return undefined;
    const values = /"([^"]*)"|'([^']*)'|[^\s>]+/y;
    values.lastIndex = assignment.lastIndex;
    const match = values.exec(source);
    if (!match) return undefined;
    return { name: name.toLowerCase(), raw: match[1] ?? match[2] ?? match[0], end: values.lastIndex };
}
function validAttributeValue(name: string, value: string): boolean {
    if (name === "class") return validInlineClasses(value);
    if (Array.from(value).length > 2048) return false;
    if (name === 'href') return validContentUrl(value, true);
    if (name === 'cite') return validContentUrl(value);
    if (name === 'dir') return ['ltr', 'rtl', 'auto'].includes(value);
    if (name === 'target') return ['_self', '_blank'].includes(value);
    if (name === 'rel') return value === 'noopener noreferrer';
    return true;
}
function validAttributes(tag: string, source: string): boolean {
    const allowed = new Set(['title', 'lang', 'dir', 'class', ...(TAG_ATTRIBUTES.get(tag) ?? [])]);
    const names = new Set<string>();
    let offset = 0;
    while (source.slice(offset).trim()) {
        const attribute = attributeToken(source, offset);
        if (!attribute) return false;
        offset = attribute.end;
        const { name, raw } = attribute;
        if (!allowed.has(name) || names.has(name)) return false;
        names.add(name);
        const value = decoded(raw);
        if (!validAttributeValue(name, value)) return false;
    }
    return true;
}
function acceptInlineTag(token: string, stack: string[]): boolean {
        const match = /^<(\/)?([a-z][a-z\d]*)/i.exec(token);
        if (!match) return false;
        const closing = Boolean(match[1]),
            tag = match[2]!.toLowerCase();
        let attributes = token.slice(match[0].length, -1);
        if (!INLINE_ELEMENTS.has(tag)) return false;
        if (closing) {
            if (attributes.trim() || stack.pop() !== tag) return false;
            return true;
        }
        const selfClosing = attributes.endsWith('/');
        if (selfClosing) attributes = attributes.slice(0, -1);
        if (
            (selfClosing && !['br', 'wbr'].includes(tag)) ||
            !validAttributes(tag, attributes) ||
            (tag === 'a' && stack.includes('a'))
        )
            return false;
        if (!['br', 'wbr'].includes(tag)) stack.push(tag);
    return true;
}
/** Tokenize authored source before a DOM parser can repair malformed nesting or duplicate attrs. */
export function validInlineMarkup(value: string): boolean {
    const stack: string[] = [];
    const tags = /<(?:[^>"']|"[^"]*"|'[^']*')*>/y;
    let opening = value.indexOf('<');
    while (opening !== -1) {
        tags.lastIndex = opening;
        const token = tags.exec(value);
        if (!token) return false;
        const offset = tags.lastIndex;
        if (!acceptInlineTag(token[0], stack)) return false;
        opening = value.indexOf('<', offset);
    }
    return stack.length === 0;
}
