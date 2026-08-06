/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        ink: "#1f2933",
        canvas: "#f8fafc",
        route: "#0f766e",
        sunset: "#f97316",
      },
    },
  },
  plugins: [],
};
