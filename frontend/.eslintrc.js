export default {
  extends: [
    "eslint:recommended",
    "plugin:react/recommended",
    "plugin:react-hooks/recommended",
    "prettier", // Add this to ensure ESLint and Prettier work together
  ],
  plugins: ["react", "react-hooks", "prettier"],
  rules: {
    "prettier/prettier": "error", // Make Prettier errors show as ESLint errors
    "react/react-in-jsx-scope": "off", // Not needed for React 17+ or when using Vite
    "react/prop-types": "off", // Optional: disable prop-types validation
  },
  parserOptions: {
    ecmaVersion: "latest",
    sourceType: "module",
    ecmaFeatures: {
      jsx: true,
    },
  },
  settings: {
    react: {
      version: "detect",
    },
  },
  env: {
    browser: true,
    node: true,
    es2021: true,
  },
};
