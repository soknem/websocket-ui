import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        setec: {
          DEFAULT: "#00923F", // primary brand green (from SETEC Institute logo)
          dark: "#006428",
          light: "#EAF7EF",
        },
      },
    },
  },
  plugins: [],
};

export default config;
