/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./src/**/*.{njk,html,md}",
    "./js/**/*.js",
  ],
  theme: {
    extend: {
      colors: {
        "brand-blue":   "#1A6BFF",
        "brand-teal":   "#0AB5A0",
        "brand-dark":   "#0F1F2E",
        "brand-darker": "#1A1A2E",
        "brand-text":   "#1A1A1A",
        "brand-light":  "#F7F8FA",
        "brand-muted":  "#6B7280",
      },
      fontFamily: {
        heading: ['"Plus Jakarta Sans"', "sans-serif"],
        body:    ["Inter", "sans-serif"],
      },
      fontSize: {
        "display": ["4.5rem", { lineHeight: "1.1", fontWeight: "800" }],
        "h2":      ["3rem",   { lineHeight: "1.15", fontWeight: "700" }],
        "h3":      ["1.5rem", { lineHeight: "1.3", fontWeight: "700" }],
        "body-lg": ["1.125rem", { lineHeight: "1.7" }],
      },
      boxShadow: {
        card:      "0 2px 12px 0 rgba(0,0,0,0.06)",
        "card-lg": "0 8px 32px 0 rgba(0,0,0,0.12)",
      },
      borderRadius: {
        card: "10px",
        btn:  "6px",
      },
    },
  },
  plugins: [],
};
