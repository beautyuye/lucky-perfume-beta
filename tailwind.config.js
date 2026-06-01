/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      fontFamily: {
        sans: ["Inter", "ui-sans-serif", "system-ui", "PingFang SC", "Microsoft YaHei", "sans-serif"],
        serif: ["Noto Serif SC", "Songti SC", "serif"],
      },
      boxShadow: {
        soft: "0 18px 60px rgba(47, 61, 56, 0.12)",
      },
    },
  },
  plugins: [],
};
