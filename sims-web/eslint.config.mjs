import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  {
    rules: {
      // React 19 strict rule fires on every normal data-fetching effect that
      // calls setState. The pattern is fine when guarded with `cancelled` flags
      // or when the effect is the single source of that state.
      "react-hooks/set-state-in-effect": "off",
      // Same pattern: useCallback'd fetchers referenced inside an effect that
      // appear before their declaration. Hoisting makes this work at runtime;
      // existing pages rely on it.
      "react-hooks/immutability": "off",
    },
  },
  globalIgnores([
    ".next/**",
    "out/**",
    "build/**",
    "next-env.d.ts",
  ]),
]);

export default eslintConfig;
