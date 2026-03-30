/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./src/**/*.{js,jsx,ts,tsx}"],
  theme: {
    extend: {
      fontFamily: {
        hand: ["'Caveat'", "cursive"],
        body: ["'Nunito'", "sans-serif"],
      },
      colors: {
        terra: {
          DEFAULT: "#C1440E",
          light: "#E8724A",
          pale: "#F5D5C8",
          deep: "#7A2908",
        },
        moss: {
          DEFAULT: "#4A6741",
          light: "#7A9E72",
          pale: "#D4E8C8",
          deep: "#2A4025",
        },
        bark: {
          DEFAULT: "#5C3D1E",
          light: "#8B6240",
          pale: "#E8D8C0",
        },
        sand: {
          DEFAULT: "#C8A96E",
          light: "#E8D4A0",
        },
        cream: {
          DEFAULT: "#FAF4E8",
          dark: "#F0E4CC",
          deeper: "#DDD0B4",
        },
        parchment: "#EAE0C8",
        ink: "#1A0F00",
        muted: "#7A5C3A",
      },
      animation: {
        float: "float 3.5s ease-in-out infinite",
        wiggle: "wiggle 8s ease-in-out infinite 2s",
        "slide-up": "slideUp 0.4s ease both",
        "fade-in": "fadeIn 0.3s ease both",
        "bounce-in": "bounceIn 0.5s ease both",
        "spin-slow": "spin 0.8s linear infinite",
      },
      keyframes: {
        float: {
          "0%, 100%": { transform: "translateY(0)" },
          "50%": { transform: "translateY(-8px)" },
        },
        wiggle: {
          "0%, 100%": { transform: "rotate(-4deg)" },
          "50%": { transform: "rotate(4deg)" },
        },
        slideUp: {
          from: { transform: "translateY(28px)", opacity: "0" },
          to: { transform: "translateY(0)", opacity: "1" },
        },
        fadeIn: {
          from: { opacity: "0" },
          to: { opacity: "1" },
        },
        bounceIn: {
          "0%": { transform: "scale(0.4)", opacity: "0" },
          "70%": { transform: "scale(1.1)" },
          "100%": { transform: "scale(1)", opacity: "1" },
        },
      },
      borderRadius: {
        "2xl": "1rem",
        "3xl": "1.5rem",
        "4xl": "2rem",
      },
    },
  },
  plugins: [],
};
