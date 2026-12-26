import nextCoreWebVitals from "eslint-config-next/core-web-vitals";
import nextTypescript from "eslint-config-next/typescript";

/**
 * Flat ESLint config for SVG Studio.
 *
 * `eslint-config-next` v16 ships native flat-config arrays, so no `FlatCompat`
 * bridge is required. Formatting is intentionally left to Prettier
 * (`npm run format`), which keeps ESLint focused on correctness.
 */
const eslintConfig = [
  ...nextCoreWebVitals,
  ...nextTypescript,
  {
    name: "svg-studio/rules",
    rules: {
      "@typescript-eslint/consistent-type-imports": [
        "error",
        { prefer: "type-imports", fixStyle: "inline-type-imports" },
      ],
      "@typescript-eslint/no-unused-vars": [
        "error",
        {
          argsIgnorePattern: "^_",
          varsIgnorePattern: "^_",
          caughtErrorsIgnorePattern: "^_",
        },
      ],
      "no-console": ["warn", { allow: ["warn", "error"] }],
      eqeqeq: ["error", "always", { null: "ignore" }],
      "prefer-const": "error",
      "object-shorthand": "error",
    },
  },
  {
    name: "svg-studio/scripts",
    files: ["scripts/**/*.mjs"],
    rules: {
      "no-console": "off",
    },
  },
  {
    name: "svg-studio/ignores",
    ignores: [
      ".next/**",
      "out/**",
      "offline/**",
      "build/**",
      "next-env.d.ts",
      "node_modules/**",
      "coverage/**",
      "*.config.mjs",
      "*.config.ts",
    ],
  },
];

export default eslintConfig;
