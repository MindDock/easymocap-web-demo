/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        ink: "#05060d",
        carbon: "#0a0c18",
        graphite: "#13162a",
        cyan: { neon: "#00f0ff" },
        magenta: { neon: "#ff3df0" },
        lime: { neon: "#9dff3d" }
      },
      fontFamily: {
        mono: ['"JetBrains Mono"', '"Fira Code"', "ui-monospace", "monospace"],
        display: ['"Space Grotesk"', "system-ui", "sans-serif"]
      },
      boxShadow: {
        "neon-cyan": "0 0 24px rgba(0, 240, 255, 0.45)",
        "neon-magenta": "0 0 24px rgba(255, 61, 240, 0.45)"
      },
      animation: {
        scan: "scan 5s linear infinite"
      },
      keyframes: {
        scan: {
          "0%": { transform: "translateY(-100%)" },
          "100%": { transform: "translateY(100%)" }
        }
      }
    }
  },
  plugins: []
};
