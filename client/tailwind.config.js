import forms from "@tailwindcss/forms";

export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  darkMode: "class",
  theme: {
    extend: {
      colors: {
        primary: "#10A37F",
        primaryDark: "#0E906F",
        secondary: "#F7F7F8",
        neutral: "#111827",
        muted: "#6B7280",
        border: "#E5E7EB",
        surface: "#F7F7F8",
        surfaceDark: "#2A2B32",
        success: "#10A37F",
        warning: "#F59E0B",
        danger: "#EF4444",
      },
      boxShadow: {
        glow: "0 35px 90px rgba(16, 163, 127, 0.12)",
        soft: "0 18px 45px rgba(15, 23, 42, 0.08)",
      },
      borderRadius: {
        xl: "1rem",
        "2xl": "1.75rem",
        "4xl": "2rem",
      },
    },
  },
  plugins: [forms],
};
