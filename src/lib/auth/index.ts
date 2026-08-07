import { auth } from './config';
import { redirect } from 'next/navigation';

/**
 * 获取当前登录用户，未登录则重定向到登录页
 * 用于 Server Components 和 API Routes
 */
export async function getCurrentUser() {
  const session = await auth();
  if (!session?.user?.id) {
    return null;
  }
  return session.user;
}

/**
 * 要求登录，否则重定向
 */
export async function requireAuth() {
  const user = await getCurrentUser();
  if (!user) {
    redirect('/login');
  }
  return user;
}
