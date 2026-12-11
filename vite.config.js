import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import path from "path";

const sfSymbolsPath = path.resolve(__dirname, "src/components/AppleSfSymbols.jsx");

export default defineConfig({
  base: "./",
  plugins: [react()],
  resolve: {
    alias: {
      "@hugeicons/react": sfSymbolsPath,
      "@hugeicons/core-free-icons": sfSymbolsPath
    }
  },
  esbuild: {
    drop: ["console", "debugger"]
  },
  build: {
    sourcemap: false,
    minify: "esbuild",
    rollupOptions: {
      output: {
        manualChunks: {
          "vendor-react": ["react", "react-dom"],
          "vendor-motion": ["motion"]
        }
      }
    }
  }
});
