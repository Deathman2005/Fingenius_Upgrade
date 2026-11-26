import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  {
    settings: {
      next: {
        rootDir: "frontend/",
      },
    },
    rules: {
      "@typescript-eslint/no-explicit-any": "off",
      "@typescript-eslint/no-unused-vars": "warn",
      "@next/next/no-html-link-for-pages": "off",
      "@next/next/no-img-element": "off",
      "@typescript-eslint/ban-ts-comment": "off",
      "react/no-unescaped-entities": "off",
      "react-hooks/exhaustive-deps": "warn",
      "react-hooks/immutability": "off",
      "react-hooks/set-state-in-effect": "off",
      "prefer-const": "warn",
    },
  },
  globalIgnores([
    ".next/**",
    "frontend/.next/**",
    "out/**",
    "build/**",
    "dist/**",
    "backend/dist/**",
    "node_modules/**",
    "frontend/node_modules/**",
    "backend/node_modules/**",
    "next-env.d.ts",
    "frontend/next-env.d.ts",
    "*.tsbuildinfo",
    "scripts/**",
  ]),
]);

export default eslintConfig;
