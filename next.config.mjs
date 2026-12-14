/** @type {import('next').NextConfig} */
const nextConfig = {
  agentRules: false,
  images: {
    // 博客封面/头像来自任意外部地址，统一用原生 img，避免域名白名单限制
    unoptimized: true,
  },
  experimental: {
    serverActions: {
      bodySizeLimit: "8mb",
    },
    agentUpgrade: false,
  },
};

export default nextConfig;
