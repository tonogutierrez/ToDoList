import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// strictPort: if 5173 is busy, show an error instead of silently jumping to 5174.
export default defineConfig({
  plugins: [react()],
  server: { port: 5173, strictPort: true },
});
