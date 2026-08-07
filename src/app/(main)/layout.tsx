import { redirect } from 'next/navigation';
import { auth } from '@/lib/auth/config';
import BottomNav from '@/components/layout/BottomNav';

export default async function MainLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await auth();
  if (!session?.user) {
    redirect('/login');
  }

  return (
    <div className="min-h-screen bg-[#1a1a2e]">
      {/* 主内容区 - 为 BottomNav 预留底部空间 */}
      <main className="pb-16">
        {children}
      </main>

      {/* 底部导航栏 */}
      <BottomNav />
    </div>
  );
}
