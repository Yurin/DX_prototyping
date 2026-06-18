/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        moss: "#e40a72",
        leaf: "#f4e4e4",
        skysoft: "#d5e9e9",
        coral: "#ef7191",
        ink: "#4f3b17",
        paper: "#f9f6f4"
      },
      boxShadow: {
        soft: "0 12px 30px rgba(79, 59, 23, 0.09)"
      }
    }
  },
  plugins: []
};
