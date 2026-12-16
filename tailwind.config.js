/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      colors: {
        paper: {
          DEFAULT: "#F3EEE2",
          light: "#FBF7EE",
          deep: "#E9E1D0",
          shade: "#EDE6D6",
        },
        ink: {
          DEFAULT: "#131820",
          soft: "#3F4753",
          faint: "#5B6470",
        },
        vermilion: {
          DEFAULT: "#E2542C",
          deep: "#B83A18",
        },
        peacock: {
          DEFAULT: "#0C7C75",
          bright: "#14A89E",
          deep: "#075E59",
        },
        marigold: {
          DEFAULT: "#F0B429",
          deep: "#8A5A00",
        },
        night: {
          DEFAULT: "#0E141B",
          2: "#151E28",
          ink: "#F3EEE2",
          soft: "#A8A294",
        },
      },
      fontFamily: {
        display: ['"Fraunces"', "Georgia", "serif"],
        sans: ['"Archivo"', "system-ui", "sans-serif"],
        mono: ['"IBM Plex Mono"', "ui-monospace", "monospace"],
      },
    },
  },
  plugins: [],
};
