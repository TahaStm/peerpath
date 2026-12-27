/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      colors: {
        primary: "#5B4CE6",
        primaryDark: "#4A3CD1",
        navy: "#1E1E3F",
        accent: "#2596FF",
        accentDark: "#1C7FE0", // accent for text, dark enough for WCAG AA
        receipt: "#25262B",
        fab: "#F5A623",
        bgLight: "#F9F9FC",
      },
      fontFamily: {
        sans: ["Inter", "system-ui", "sans-serif"],
      },
    },
  },
  plugins: [],
};
