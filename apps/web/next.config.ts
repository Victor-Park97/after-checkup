import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  transpilePackages: ["@bodylog/ui"],
  cacheComponents: true,
  partialPrefetching: true,
  // 끊긴 동안 누른 화면을 브라우저 오류로 바꾸지 않고, 다시 연결되면 이어서 연다(S2-5).
  experimental: { useOffline: true },
  // 네이버가 돌려준 일회용 code와 state가 주소에 있어 기록하지 않는다.
  logging: { incomingRequests: { ignore: [/^\/login\/naver\/callback/] } },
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
