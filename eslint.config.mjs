import js from "@eslint/js";
import { defineConfig } from "eslint/config";
import globals from "globals";
import reactHooks from "eslint-plugin-react-hooks";
import babelParser from "@babel/eslint-parser";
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
            reactHooks.configs.flat["recommended-latest"],
        ],
        languageOptions: {
            globals: globals.browser,
            parser: babelParser,
            parserOptions: {
                requireConfigFile: false,
                babelOptions: {
                    configFile: false,
                    babelrc: false,
                    parserOpts: { plugins: ["typescript", "jsx"] },
                },
            },
        },
        rules: {
            "constructor-super": "off",
            "getter-return": "off",
            "no-class-assign": "off",
            "no-const-assign": "off",
            "no-dupe-args": "off",
            "no-dupe-class-members": "off",
            "no-dupe-keys": "off",
            "no-func-assign": "off",
            "no-import-assign": "off",
            "no-new-native-nonconstructor": "off",
            "no-new-symbol": "off",
            "no-obj-calls": "off",
            "no-redeclare": "off",
            "no-setter-return": "off",
            "no-this-before-super": "off",
            "no-undef": "off",
            "no-unreachable": "off",
            "no-unsafe-negation": "off",
            "no-with": "off",
            "no-unused-expressions": "off",
            "no-unused-vars": "off",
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
