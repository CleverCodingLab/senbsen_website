import { defineConfig, type PreviewServer } from "vite";
import react from "@vitejs/plugin-react-swc";
import path from "path";
import fs from "fs";
import { componentTagger } from "lovable-tagger";

// https://vitejs.dev/config/
export default defineConfig(({ mode }) => ({
  server: {
    host: "::",
    port: 8080,
    hmr: {
      overlay: false,
    },
  },
  plugins: [
    react(),
    mode === "development" && componentTagger(),
    {
      name: "preview-trailing-slash-redirect",
      configurePreviewServer(server: PreviewServer) {
        server.middlewares.use((req, res, next) => {
          if (!req.url) return next();
          const url = new URL(req.url, `http://${req.headers.host || "localhost"}`);
          const pathname = url.pathname;

          if (!pathname.includes(".") && !pathname.endsWith("/")) {
            const targetDir = path.join(__dirname, "dist", pathname.replace(/^\/+/, ""));
            const targetIndexHtml = path.join(targetDir, "index.html");
            if (fs.existsSync(targetIndexHtml)) {
              res.writeHead(301, {
                Location: pathname + "/" + url.search,
              });
              res.end();
              return;
            }
          }
          next();
        });
      },
    },
  ].filter(Boolean),
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
  },
  build: {
    // Production optimizations
    target: 'es2015',
    minify: 'terser',
    terserOptions: {
      compress: {
        drop_console: mode === 'production',
        drop_debugger: mode === 'production',
      },
    },
    rollupOptions: {
      output: {
        manualChunks: {
          // Split vendor chunks for better caching
          vendor: ['react', 'react-dom'],
          ui: ['@radix-ui/react-dialog', '@radix-ui/react-dropdown-menu'],
          utils: ['clsx', 'tailwind-merge', 'date-fns'],
        },
      },
    },
    // Generate source maps for production debugging
    sourcemap: mode === 'production' ? false : true,
    // Chunk size warnings
    chunkSizeWarningLimit: 1000,
  },
  // Optimize dependencies
  optimizeDeps: {
    include: [
      'react',
      'react-dom',
      'react-router-dom',
      '@tanstack/react-query',
      'framer-motion',
    ],
  },
}));
