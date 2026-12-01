import { defineConfig, type Plugin } from "vite";
import react from "@vitejs/plugin-react-swc";
import path from "path";
import fs from "fs";
import { componentTagger } from "lovable-tagger";
import { SEO_PAGES, buildRouteHtml } from "./src/lib/seoPages";

// Writes dist/<route>/index.html for every public page, each with its own
// title, description and canonical, so crawlers don't see copies of the home page.
const routeHtml = (): Plugin => {
  let dist = path.resolve(__dirname, "dist");
  return {
    name: "kogti-route-html",
    apply: "build",
    configResolved(config) {
      dist = path.resolve(config.root, config.build.outDir);
    },
    closeBundle() {
      const indexFile = path.join(dist, "index.html");
      if (!fs.existsSync(indexFile)) return;
      const indexHtml = fs.readFileSync(indexFile, "utf8");
      for (const page of Object.values(SEO_PAGES)) {
        const dir = path.join(dist, page.path.replace(/^\//, ""));
        fs.mkdirSync(dir, { recursive: true });
        fs.writeFileSync(
          path.join(dir, "index.html"),
          buildRouteHtml(indexHtml, page),
        );
      }
    },
  };
};

// https://vitejs.dev/config/
export default defineConfig(({ mode }) => ({
  server: {
    host: "::",
    port: 8080,
  },
  plugins: [
    react(),
    mode === "development" && componentTagger(),
    routeHtml(),
  ].filter(Boolean),
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
  },
  build: {
    rollupOptions: {
      output: {
        manualChunks: {
          vendor: ["react", "react-dom", "react-router-dom"],
          ui: [
            "@radix-ui/react-dialog",
            "@radix-ui/react-avatar",
            "@radix-ui/react-separator",
          ],
          query: ["@tanstack/react-query", "@supabase/supabase-js"],
        },
      },
    },
    chunkSizeWarningLimit: 1000,
  },
}));
