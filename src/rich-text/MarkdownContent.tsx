import ReactMarkdown, { type Components } from 'react-markdown';
import rehypeRaw from 'rehype-raw';
import rehypeSanitize, { defaultSchema } from 'rehype-sanitize';
import remarkGfm from 'remark-gfm';

const contentSchema = {
    ...defaultSchema,
    tagNames: [...new Set(defaultSchema.tagNames).add('u')],
};

/** Match the rich-text editor's Markdown while sanitizing all embedded HTML. */
export function MarkdownContent({
    children,
    components,
}: Readonly<{
    children: string;
    components?: Components;
}>) {
    return (
        <ReactMarkdown
            components={components}
            remarkPlugins={[remarkGfm]}
            rehypePlugins={[rehypeRaw, [rehypeSanitize, contentSchema]]}
        >
            {children}
        </ReactMarkdown>
    );
}
