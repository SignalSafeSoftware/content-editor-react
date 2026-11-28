/** Supply only AG Grid's popup anchor; other elements retain jsdom's no-layout behavior. */
export function installOffsetParentFixture(): void {
    const nativeGetter = Object.getOwnPropertyDescriptor(
        HTMLElement.prototype,
        'offsetParent'
    )?.get;
    Object.defineProperty(HTMLElement.prototype, 'offsetParent', {
        configurable: true,
        get(this: HTMLElement): Element | null {
            const nativeParent: unknown = nativeGetter?.call(this);
            if (nativeParent instanceof Element) return nativeParent;
            if (!this.isConnected || !this.classList.contains('ag-root-wrapper')) return null;
            const style = getComputedStyle(this);
            if (style.position === 'fixed' || style.display === 'none') return null;
            for (
                let element: Element | null = this.parentElement;
                element;
                element = element.parentElement
            ) {
                if (getComputedStyle(element).display === 'none') return null;
            }
            return this.ownerDocument.body;
        },
    });
}
