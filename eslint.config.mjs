import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";
import prettier from "eslint-config-prettier/flat";

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  {
    files: ["**/*.{ts,tsx}"],
    rules: {
      "@typescript-eslint/consistent-type-imports": "error",
      "@typescript-eslint/consistent-type-definitions": ["warn", "interface"],
      "react/self-closing-comp": "error",
    },
  },
  {
    files: ["src/**/*.{ts,tsx}"],
    rules: {
      "no-restricted-imports": [
        "error",
        {
          patterns: [
            {
              regex: "(^|/)\\.\\.(/|$)",
              message: "상위 폴더는 @/ 절대 경로로 import하세요.",
            },
          ],
        },
      ],
      // no-restricted-imports는 동적 import()를 검사하지 않아 별도로 제한합니다.
      "no-restricted-syntax": [
        "error",
        {
          selector:
            "ImportExpression > Literal.source[value=/(^|\\u002F)\\.\\.(\\u002F|$)/]",
          message: "상위 폴더는 @/ 절대 경로로 import하세요.",
        },
        {
          selector:
            "ImportExpression > TemplateLiteral.source > TemplateElement:first-child[value.raw=/(^|\\u002F)\\.\\.(\\u002F|$)/]",
          message: "상위 폴더는 @/ 절대 경로로 import하세요.",
        },
      ],
    },
  },
  prettier,
  // Override default ignores of eslint-config-next.
  globalIgnores([
    // Default ignores of eslint-config-next:
    ".next/**",
    "out/**",
    "build/**",
    "storybook-static/**",
    "next-env.d.ts",
  ]),
]);

export default eslintConfig;
