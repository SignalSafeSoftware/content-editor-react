import {
    type ReactNode
} from 'react';
import {
    Breadcrumb
} from 'react-bootstrap';
import { embedSource } from '../../../document/validation/embedSource';
import { safeBootstrapUrl } from '../../../rich-text/BootstrapInlineText';
import type { BlockSurface, InteractiveBlock, InteractiveRuntime } from './contracts';

export function MediaContentBlock({
    block,
    children,
    shared,
    runtime,
    attachMedia,
}: Readonly<{
    block: Extract<
        InteractiveBlock,
        { type: 'Breadcrumb' | 'BreadcrumbItem' | 'Video' | 'Audio' | 'Embed' }
    >;
    children: ReactNode;
    shared: BlockSurface;
    runtime: InteractiveRuntime;
    attachMedia: (node: HTMLMediaElement | null) => void;
}>) {
    switch (block.type) {
        case 'Breadcrumb':
            return (
                <Breadcrumb
                    {...shared}
                    className={shared.className
                        ?.split(/\s+/)
                        .filter((name) => name !== 'breadcrumb')
                        .join(' ')}
                >
                    {children}
                </Breadcrumb>
            );
        case 'BreadcrumbItem': {
            const href = runtime.authoring ? undefined : safeBootstrapUrl(block.props.href ?? '');
            return (
                <Breadcrumb.Item
                    {...shared}
                    {...(href === undefined ? {} : { href })}
                    {...(block.props.active === undefined ? {} : { active: block.props.active })}
                >
                    {block.props.text}
                </Breadcrumb.Item>
            );
        }
        case 'Video':
        case 'Audio': {
            const MediaElement = block.type === 'Video' ? 'video' : 'audio';
            return (
                <MediaElement
                    key={runtime.revision}
                    {...shared}
                    className={`${shared.className ?? ''} lesson-slide-${MediaElement}`}
                    ref={(node) => {
                        attachMedia(node);
                        shared.ref?.(node);
                    }}
                    src={safeBootstrapUrl(block.props.src ?? '', false)}
                    poster={
                        block.type === 'Video'
                            ? safeBootstrapUrl(block.props.poster ?? '', false)
                            : undefined
                    }
                    controls={block.props.controls}
                    autoPlay={!runtime.authoring && runtime.playbackActive && block.props.autoPlay}
                    muted={block.props.muted}
                    loop={block.props.loop}
                    preload="metadata"
                    aria-label={block.props.ariaLabel || block.type}
                >
                    <track
                        kind="captions"
                        src={safeBootstrapUrl(block.props.captionsSrc ?? '', false)}
                        srcLang={block.props.captionsLanguage}
                        label={block.props.captionsLabel}
                    />
                </MediaElement>
            );
        }
        case 'Embed': {
            const embedUrl = embedSource(block.props.src ?? '');
            if (!embedUrl)
                return (
                    <div
                        {...shared}
                        className={`${shared.className ?? ''} border`}
                        title={block.props.title}
                        role={shared.role ?? 'img'}
                        aria-label={shared['aria-label'] ?? block.props.title}
                        style={{
                            display: 'inline-block',
                            width: DEFAULT_EMBED_WIDTH,
                            height: DEFAULT_EMBED_HEIGHT,
                            maxWidth: '100%',
                            ...shared.style,
                        }}
                    />
                );
            return (
                <iframe
                    {...shared}
                    src={embedUrl}
                    title={block.props.title}
                    allowFullScreen={block.props.allowFullScreen}
                    sandbox="allow-scripts allow-same-origin allow-presentation"
                    referrerPolicy="no-referrer"
                    loading="lazy"
                />
            );
        }
    }
}

export const DEFAULT_EMBED_WIDTH = 300;

export const DEFAULT_EMBED_HEIGHT = 150;
