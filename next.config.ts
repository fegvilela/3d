import type { NextConfig } from "next";

// App interno e 100% por usuário: todas as páginas leem a sessão, então não usamos
// Cache Components / Partial Prefetching (que exigem Suspense em toda leitura de cookie).
const nextConfig: NextConfig = {
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
  images: {
    remotePatterns: [{ protocol: "https", hostname: "*.supabase.co" }],
  },
};

export default nextConfig;
