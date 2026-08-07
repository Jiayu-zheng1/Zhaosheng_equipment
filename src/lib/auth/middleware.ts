export { auth as middleware } from '@/lib/auth/config';

// 配置哪些路径需要认证保护
export const config = {
  matcher: [
    // 保护所有 (main) 路由组下的页面
    '/home/:path*',
    '/my-warriors/:path*',
    '/my-inventory/:path*',
    '/my-teams/:path*',
    '/battle/:path*',
    '/settings/:path*',
    // 保护API路由（除了auth本身）
    '/api/users/:path*',
    '/api/lineups/:path*',
    '/api/battle/:path*',
    '/api/migrate/:path*',
  ],
};
