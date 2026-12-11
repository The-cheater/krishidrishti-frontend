import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./app/**/*.{js,ts,jsx,tsx,mdx}", "./components/**/*.{js,ts,jsx,tsx,mdx}"],
  theme: {
    extend: {
      colors: {
        cream: "#FFF9F5",
        coral: "#FF6B6B",
        sunshine: "#FFD93D",
        grass: "#6BCB77",
        ink: "#2D2D2D",
        muted: "#757575",
      },
    },
  },
  plugins: [],
};

export default config;
