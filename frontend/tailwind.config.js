/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,jsx,ts,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        primary: "#05227a",
        "primary-dark": "#05227a",
        success: "#198754",
        warning: "#ffc107",
        danger: "#dc3545",
        muted: "#6c757d",
      },
    },
  },
  plugins: [],
};
