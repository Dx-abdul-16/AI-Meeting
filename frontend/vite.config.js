import { defineConfig } from "vite";

export default defineConfig({
  plugins: [],
  define: {
    global: "globalThis"
  },
  optimizeDeps: {
    esbuildOptions: {
      define: {
        global: "globalThis"
      }
    }
  },
  esbuild: {
    jsx: "automatic"
  },
  server: {
    port: 5173
  }
});
