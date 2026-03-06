/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      colors: {
        brand: {
          50: "#f5faf8",
          100: "#deefe8",
          500: "#198f6d",
          600: "#117a5d",
          700: "#0f644d",
          900: "#073828"
        }
      }
    }
  },
  plugins: []
};
