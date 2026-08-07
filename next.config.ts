import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  // 从父项目目录提供游戏图片
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: '**',
      },
    ],
  },
  // 将 /img 请求重定向到父项目的 img 目录
  async rewrites() {
    return [
      {
        source: '/img/:path*',
        destination: '/api/static/img/:path*',
      },
    ];
  },
  // 开发服务器配置
  serverExternalPackages: ['better-sqlite3'],
  // Host 头信任由 .env.local 的 AUTH_TRUST_HOST=true 提供（NextAuth v5 标准方式），
  // 保证 ngrok 等反向代理场景下生成的 URL 使用公网域名
};

export default nextConfig;
