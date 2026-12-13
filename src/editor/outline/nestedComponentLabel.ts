/** Remove only complete leading words already supplied by a containing component. */
export function nestedComponentLabel(label: string, ancestorLabels: readonly string[]): string {
    const words = label.split(' ');
    let omitted = 0;
    for (const ancestor of ancestorLabels) {
        const context = ancestor.split(' ');
        let common = 0;
        while (common < words.length && common < context.length && words[common].toLowerCase() === context[common].toLowerCase()) common++;
        if (common < words.length) omitted = Math.max(omitted, common);
    }
    if (!omitted) return label;
    const remaining = words.slice(omitted).join(' ');
    return remaining.charAt(0).toUpperCase() + remaining.slice(1);
}
