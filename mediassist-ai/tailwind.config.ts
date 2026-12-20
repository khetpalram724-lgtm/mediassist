import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./app/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}", "./lib/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        ink: { DEFAULT: "#11221E", soft: "#43564F", faint: "#5F716A" },
        pine: { DEFAULT: "#0E5A4A", dark: "#093F34", light: "#1B7A65" },
        mist: "#EAF2EE",
        paper: "#F6F9F7",
        line: "#D8E3DD",
        mint: "#CDE7DC",
        signal: { DEFAULT: "#B42E25", soft: "#FBE4E1" },
        caution: { DEFAULT: "#7A4F00", soft: "#F8EAC6" },
        urgent: { DEFAULT: "#9A3F0B", soft: "#FADFCB" },
      },
      fontFamily: {
        display: ["var(--font-display)", "system-ui", "sans-serif"],
        body: ["var(--font-body)", "system-ui", "sans-serif"],
      },
    },
  },
  plugins: [],
};
export default config;
