import type { SlideImageProps } from '../../../contracts/types.gen';

/** Create independent, portable image defaults without importing a renderer. */
export function createImageDefaultProps() {
    return {
        src: '',
        alt: '',
        caption: '',
        size: 'full',
        alignment: 'center',
    } as const satisfies Omit<SlideImageProps, 'id' | 'parentId'>;
}
