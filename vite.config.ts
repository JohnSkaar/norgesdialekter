import { readFileSync } from "node:fs";
import { fileURLToPath, URL } from "node:url";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

const config = JSON.parse(readFileSync(new URL("./site.config.json", import.meta.url), "utf8")) as {
  siteUrl: string;
  cloudflareBeaconToken: string;
};
const token = (process.env.CF_BEACON_TOKEN || config.cloudflareBeaconToken || "").trim();

export default defineConfig({
  plugins: [
    react(),
    {
      name: "cloudflare-web-analytics",
      transformIndexHtml(html) {
        if (!token) return html;
        const tag = `<script type="module" src="https://static.cloudflareinsights.com/beacon.min.js" data-cf-beacon='${JSON.stringify({ token })}'></script>`;
        return html.replace("</head>", `    ${tag}\n  </head>`);
      },
    },
  ],
  define: {
    __CF_ANALYTICS__: JSON.stringify(Boolean(token)),
  },
  resolve: {
    alias: { "@": fileURLToPath(new URL("./src", import.meta.url)) },
  },
  build: { target: "es2022", assetsInlineLimit: 0 },
});
