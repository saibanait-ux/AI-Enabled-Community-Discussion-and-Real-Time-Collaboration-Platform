
import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./src/**/*.{js,ts,jsx,tsx}"
  ],
  theme: {
    extend: {
      colors: {
        brand: "#635BFF",
        dark: "#101828"
      }
    }
  },
  plugins: []
};

export default config;
