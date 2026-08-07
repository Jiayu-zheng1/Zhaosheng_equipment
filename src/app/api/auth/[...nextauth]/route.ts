import { handlers } from '@/lib/auth/config';
import { NextRequest } from 'next/server';

/**
 * 修正反向代理（ngrok 等）场景下 Next.js 生成的请求 URL。
 * dev server 会用内部 hostname 拼接 URL（如 https://localhost:3000），
 * 导致 NextAuth 生成的回调/重定向指向错误地址。
 * 这里用代理传入的 x-forwarded-host / x-forwarded-proto 重建 URL。
 */
function fixProxyUrl(req: NextRequest): NextRequest {
  const forwardedHost = req.headers.get('x-forwarded-host');
  const host = forwardedHost ?? req.headers.get('host');
  if (!host) {
    return req;
  }

  const url = new URL(req.url);
  const forwardedProto = req.headers.get('x-forwarded-proto');
  const protocol = forwardedProto ? `${forwardedProto.replace(/:$/, '')}:` : url.protocol;
  if (url.host === host && url.protocol === protocol) {
    return req;
  }

  // 注意：Node 的 URL.host setter 会保留原端口，需分别设置 hostname 并清空 port
  const target = new URL(`${protocol}//${host}`);
  url.protocol = target.protocol;
  url.hostname = target.hostname;
  url.port = target.port;
  return new NextRequest(url, req);
}

export const GET = (req: NextRequest) => handlers.GET(fixProxyUrl(req));
export const POST = (req: NextRequest) => handlers.POST(fixProxyUrl(req));
