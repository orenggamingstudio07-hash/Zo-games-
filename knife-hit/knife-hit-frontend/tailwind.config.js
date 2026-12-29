/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      colors: {
        forestGreen: "#123D27",
        deepGreen: "#09251A",
        woodBrown: "#9B6838",
        lightWood: "#D8B77D",
        knifeSilver: "#D7E2EA",
        goldAccent: "#F7C94A",
        dangerRed: "#F0445E"
      },
      fontFamily: {
        display: ["Fredoka", "Poppins", "sans-serif"],
        sans: ["Poppins", "Inter", "sans-serif"]
      }
    }
  },
  plugins: []
}
