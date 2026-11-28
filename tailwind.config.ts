import type { Config } from "tailwindcss";

export default {
  darkMode: "class",
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        background: "var(--background)",
        foreground: "var(--foreground)",
        beige: {
          50: "#FAF8F5",
          100: "#F5F2EB", // Fond beige apaisant anti-éblouissement
          200: "#EBE5D8",
          300: "#DDD4C1",
          400: "#C7BBA2",
          500: "#AC9E83",
        },
        card: {
          DEFAULT: "var(--card-bg)",
          foreground: "var(--foreground)",
        },
        primary: {
          DEFAULT: "#1E3A8A", // Bleu profond confiance et gestion
          hover: "#172554",
          light: "#DBEAFE",
        },
        accent: {
          DEFAULT: "#0D9488", // Vert émeraude gestion/paiement
          hover: "#0F766E",
        },
        warning: "#F59E0B",
        danger: "#DC2626",
      },
      fontFamily: {
        sans: ["var(--font-sans)", "Inter", "system-ui", "sans-serif"],
      },
    },
  },
  plugins: [],
} satisfies Config;
