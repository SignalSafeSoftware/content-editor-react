/** Canonical palette inventory consumed by runtime selection and scoped CSS generation. */
export function editorThemeDefinitions() {
    return {
        names: ['Sandstone', 'Bootstrap', 'Flatly', 'Darkly', 'Litera', 'Lux', 'Minty', 'Slate', 'Superhero', 'Cyborg'] as const,
        dark: ['Darkly', 'Slate', 'Superhero', 'Cyborg'] as const,
    };
}
