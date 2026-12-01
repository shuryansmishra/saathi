import type { Config } from "tailwindcss";

export default {
  content: ["./app/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        paper: "var(--paper)", ink: "var(--ink)", accent: "var(--accent)",
        sage: "var(--sage)", soft: "var(--accent-soft)",
      },
      fontFamily: {
        display: ["Fraunces", "serif"],
        body: ["var(--font-body)"],
      },
      borderRadius: { xl2: "var(--radius-lg)" },
    },
  },
  plugins: [],
} satisfies Config;
