import tsPlugin from "@typescript-eslint/eslint-plugin";
import tsParser from "@typescript-eslint/parser";
import js from "@eslint/js";
import { fixupConfigRules } from "@eslint/compat";
import react from "eslint-plugin-react";
import vitest from "@vitest/eslint-plugin";
import nextPlugin from "@next/eslint-plugin-next";
import jsxA11y from "eslint-plugin-jsx-a11y";
import reactHooks from "eslint-plugin-react-hooks";
import prettier from "eslint-config-prettier";
import globals from "globals";

/** @type {import("eslint").Linter.Config[]} */
const config = [
    // Ignore generated folders
    {
        // .agents/skills (linked from .claude/skills): installed by `npx skills`, byte-identical with upstream (.agents/skills/README.md)
        ignores: [
            "**/node_modules/",
            "**/.next/",
            "**/out/",
            ".source/",
            "coverage/",
            ".agents/skills/",
            ".claude/skills/",
            // Other checkouts of this repository, left by agents
            ".claude/worktrees/",
        ],
    },
    // Base ESLint recommended
    js.configs.recommended,
    // Use Next.js rules directly so lint works before the application is installed.
    nextPlugin.configs.recommended,
    reactHooks.configs.flat.recommended,
    ...fixupConfigRules([{ ...react.configs.flat.recommended, files: ["**/*.{jsx,tsx}"] }, jsxA11y.flatConfigs.recommended]),
    {
        files: ["**/*.{jsx,tsx}"],
        settings: {
            react: { version: "detect" },
        },
        rules: {
            "react/jsx-uses-react": "off",
            "react/react-in-jsx-scope": "off",
            "react/prop-types": "off",
        },
    },
    // TypeScript — single source of the @typescript-eslint plugin
    ...tsPlugin.configs["flat/recommended"],
    // Vitest — co-located and shared test suites
    {
        ...vitest.configs.recommended,
        files: ["**/*.test.{ts,tsx}"],
    },
    // Prettier — disables conflicting formatting rules (must come before the overrides)
    { rules: prettier.rules },
    // Project overrides
    {
        languageOptions: {
            globals: {
                ...globals.browser,
                ...globals.node,
            },
            parser: tsParser,
            ecmaVersion: "latest",
            sourceType: "module",
            parserOptions: {
                ecmaFeatures: {
                    jsx: true,
                },
            },
        },

        rules: {
            "@next/next/no-img-element": "warn",
            "@next/next/no-html-link-for-pages": "off", // only applies to the Pages Router; this project uses the App Router
            "@typescript-eslint/no-empty-object-type": "off",

            "@typescript-eslint/no-unused-vars": [
                "warn",
                {
                    argsIgnorePattern: "^_",
                    varsIgnorePattern: "^_",
                },
            ],

            "no-undef": "off", // TypeScript handles undefined variables via tsc
            eqeqeq: ["warn", "always", { null: "ignore" }],
            "no-const-assign": "error",
            "no-duplicate-imports": "error",
            "no-useless-escape": "error",
        },
    },
];

export default config;
