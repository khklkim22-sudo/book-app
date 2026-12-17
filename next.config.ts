import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  cacheComponents: true,
  partialPrefetching: true,
  experimental: {
    // 백업 파일 되살리기(PRD F21): 화면이 Server Action으로 보내는 백업 내용(파일 4MB까지)을 받을 수 있게.
    // 기본 1MB. Vercel 서버가 받는 한도 4.5MB에 맞춤
    serverActions: { bodySizeLimit: "4.5mb" },
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
