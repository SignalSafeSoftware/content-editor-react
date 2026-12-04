import { slideAppearance, spacingStyles } from './slideAppearance';
import { useState } from 'react';
import type { HTMLAttributes } from 'react';
import { Image } from 'react-bootstrap';
import type { SlideImageProps } from './contracts/types.gen';

export const IMAGE_DEFAULT_PROPS = {
    src: '',
    alt: '',
    caption: '',
    size: 'full',
    alignment: 'center',
} as const satisfies Omit<SlideImageProps, 'id' | 'parentId'>;
const IMAGE_WIDTHS = { small: '25%', medium: '50%', large: '75%', full: '100%' } as const;
const IMAGE_ALIGNMENT = { start: 'me-auto', center: 'mx-auto', end: 'ms-auto' } as const;

/** Sources remain editable text in draft JSON; only supported URLs reach an img. */
export function imageSource(value: string): string | null {
    if (!value || /[\\\s]/.test(value)) return null;
    if (!/^https?:\/\//i.test(value) && !/^\/[^/]/.test(value)) return null;
    try {
        const url = new URL(value, 'https://lesson.invalid');
        return ['http:', 'https:'].includes(url.protocol) && !url.username && !url.password
            ? value
            : null;
    } catch {
        return null;
    }
}

function imageFitClass(objectFit: SlideImageProps['objectFit']): string {
    return objectFit ? `object-fit-${objectFit}` : '';
}
function imagePlaceholder(src: string, source: string | null): string {
    if (!src) return 'Choose an image';
    if (source) return 'Image could not be loaded';
    return 'Enter an HTTP(S) URL or site-relative path';
}

/** Canvas and learner playback deliberately share this exact presentation. */
export function ContentImage({
    src,
    alt,
    caption,
    size,
    alignment,
    objectFit,
    aspectRatio,
    thumbnail,
    rounded, roundedCircle, surfaceProps, elementRef,
    objectPosition,
    ...appearance
}: Readonly<Omit<SlideImageProps, 'id' | 'parentId'> & { surfaceProps?: HTMLAttributes<HTMLElement>; elementRef?: (node: HTMLElement | null) => void }>) {
    const [failedSource, setFailedSource] = useState<string | null>(null);
    const source = imageSource(src);
    const roundingClass = rounded ? `rounded-${rounded}` : "";
    return (
        <figure
            {...surfaceProps}
            ref={elementRef}
            aria-label={appearance.ariaLabel ?? surfaceProps?.["aria-label"]}
            className={`lesson-image figure d-block ${IMAGE_ALIGNMENT[alignment]} ${slideAppearance(appearance)} ${surfaceProps?.className ?? ""}`}
            style={{ ...surfaceProps?.style, width: IMAGE_WIDTHS[size], ...spacingStyles(appearance) }}
        >
            {source && failedSource !== src ? (
                <Image
                    rounded={Boolean(rounded && rounded !== "0")} roundedCircle={roundedCircle === true || rounded === "circle"}
                    key={src}
                    className={`figure-img img-fluid w-100 ${thumbnail ? 'img-thumbnail' : ''} ${imageFitClass(objectFit)} ${roundingClass}`}
                    style={{ objectPosition: objectPosition ?? undefined, ...(aspectRatio ? { aspectRatio: aspectRatio.replace('x', ' / '), objectFit: objectFit ?? 'cover' } : {}) }}
                    src={source}
                    alt={alt}
                    referrerPolicy="no-referrer"
                    decoding="async"
                    onError={() => setFailedSource(src)}
                />
            ) : (
                <div
                    className="lesson-image-placeholder bg-body-tertiary border rounded text-body-secondary p-3 text-center"
                    role="img"
                    aria-label={alt || 'Image placeholder'}
                >
                    <i className="bi bi-image d-block fs-2 mb-2" aria-hidden="true" />
                    <span>
                        {imagePlaceholder(src, source)}
                    </span>
                </div>
            )}
            {caption && <figcaption className="figure-caption">{caption}</figcaption>}
        </figure>
    );
}
