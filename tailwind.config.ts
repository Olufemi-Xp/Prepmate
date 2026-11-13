import type { Config } from "tailwindcss";

const config: Config = {
  darkMode: ["class"],
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/providers/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        canvas: "var(--bg-canvas)",
        surface: {
          DEFAULT: "var(--bg-surface)",
          hover: "var(--bg-surface-hover)",
        },
        overlay: "var(--bg-modal-overlay)",
        content: {
          primary: "var(--text-primary)",
          secondary: "var(--text-secondary)",
          muted: "var(--text-muted)",
          inverted: "var(--text-inverted)",
        },
        brand: {
          DEFAULT: "var(--accent-primary)",
          hover: "var(--accent-primary-hover)",
          active: "var(--accent-primary-active)",
          secondary: "var(--accent-secondary)",
        },
        border: {
          DEFAULT: "var(--border-subtle)",
          focus: "var(--border-focus)",
        },
        status: {
          success: {
            bg: "var(--status-success-bg)",
            border: "var(--status-success-border)",
            text: "var(--status-success-text)",
          },
          warning: {
            bg: "var(--status-warning-bg)",
            border: "var(--status-warning-border)",
            text: "var(--status-warning-text)",
          },
          danger: {
            bg: "var(--status-danger-bg)",
            border: "var(--status-danger-border)",
            text: "var(--status-danger-text)",
          },
          info: {
            bg: "var(--status-info-bg)",
            border: "var(--status-info-border)",
            text: "var(--status-info-text)",
          },
        },
      },
      fontFamily: {
        heading: ["var(--font-heading)", "Outfit", "-apple-system", "BlinkMacSystemFont", "sans-serif"],
        body: ["var(--font-body)", "Inter", "-apple-system", "BlinkMacSystemFont", "Segoe UI", "sans-serif"],
      },
      borderRadius: {
        sm: "6px",
        md: "10px",
        lg: "16px",
      },
      boxShadow: {
        floating: "0 4px 12px rgba(0, 0, 0, 0.06)",
        modal: "0 20px 40px rgba(0, 0, 0, 0.15)",
      },
    },
  },
  plugins: [],
};

export default config;
