import next from "eslint-config-next";

const base = Array.isArray(next) ? next : [next];

const config = [
  { ignores: [".next/**", "node_modules/**", "next-env.d.ts", "coverage/**"] },
  ...base,
  {
    rules: {
      "react/no-unescaped-entities": "off",
    },
  },
];

export default config;
