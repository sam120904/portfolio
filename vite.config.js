import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";

// https://vite.dev/config/
export default defineConfig({
  server: {
    fs: {
      deny: [
        ".env",
        ".env.*",
        "**/.env*",
        "**/*.pem",
        "**/*.key",
        "**/*firebase-adminsdk*.json",
        "**/*service-account*.json",
        "**/.git/**",
        "**/*debug*.log",
      ],
    },
  },
  resolve: { dedupe: ["@firebase/app"] },
  plugins: [
    react(),
    tailwindcss(),
    {
      name: "portfolio-api",
      async configureServer(server) {
        const { default: handle } = await import("./api/content.js");
        server.middlewares.use(async (req, res, next) => {
          if (req.url.split("?")[0] !== "/api/content") return next();
          if (req.method === "POST") {
            req.setEncoding("utf8");
            let raw = "";
            for await (const chunk of req) {
              raw += chunk;
              if (raw.length > 4100000) {
                res.statusCode = 413;
                return res.end();
              }
            }
            try {
              req.body = JSON.parse(raw);
            } catch {
              res.statusCode = 400;
              return res.end();
            }
          }
          await handle(req, res);
        });
      },
    },
  ],
  build: {
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (id.endsWith("/three/build/three.core.js")) return "three-core";
          if (id.endsWith("/three/build/three.module.js"))
            return "three-renderer";
        },
      },
    },
  },
});
