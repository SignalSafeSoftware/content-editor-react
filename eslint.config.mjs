import js from "@eslint/js";
import { defineConfig } from "eslint/config";
import globals from "globals";
import reactHooks from "eslint-plugin-react-hooks";
import jsxA11y from "eslint-plugin-jsx-a11y";
import tseslint from "typescript-eslint";
const configuration = defineConfig(
    {
        ignores: [
            "dist/**",
            "showcase/dist/**",
            "assets/public/jsoneditor/**",
            "node_modules/**",
            "coverage/**",
            "test-results/**",
            "playwright-report/**",
            "src/contracts/**",
        ],
    },
    {
        files: ["scripts/**/*.mjs", "tests/**/*.mjs", "showcase/*.mjs", "*.mjs"],
        extends: [js.configs.recommended],
        languageOptions: { globals: globals.node },
    },
    {
        files: ["**/*.{ts,tsx}"],
        extends: [
            js.configs.recommended,
            tseslint.configs.recommended,
            reactHooks.configs.flat["recommended-latest"],
            jsxA11y.flatConfigs.recommended,
        ],
        languageOptions: { globals: globals.browser },
        rules: {
            "@typescript-eslint/no-unused-vars": [
                "error",
                { argsIgnorePattern: "^_", varsIgnorePattern: "^_" },
            ],
            "no-restricted-syntax": [
                "error",
                {
                    selector:
                        "ExportAllDeclaration, ExportNamedDeclaration[source]",
                    message:
                        "Import directly from the owning module; do not add forwarding exports.",
                },
            ],
        },
    },
);

export default configuration;
