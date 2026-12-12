export default {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      colors: {
        obsidian: "#09090B",
        bento: "#121110",
        surface: "#1A1816",
        bone: "#F5F0E6",
        muted: "#B8B0A4",
        emeraldWin: "#00CEA8",
        amberTax: "#FF7A1A",
        brass: "#E8B86D",
      },
      fontFamily: {
        display: ['"Syne"', "sans-serif"],
        sans: ['"Plus Jakarta Sans"', "sans-serif"],
        mono: ['"JetBrains Mono"', "monospace"],
      },
    },
  },
  plugins: [],
};
