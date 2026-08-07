'use client';

import { useRouter, usePathname } from 'next/navigation';

interface TopNavProps {
  title: string;
  showBack?: boolean;
}

export default function TopNav({ title, showBack }: TopNavProps) {
  const router = useRouter();
  const pathname = usePathname();
  const isHome = pathname === '/home';

  if (isHome) return null;

  return (
    <nav className="fixed top-0 left-0 right-0 z-50 bg-gradient-to-b from-[#16213e] to-[#0f3460] border-b border-gray-700/50 safe-area-top">
      <div className="flex items-center justify-between h-12 px-4">
        {showBack !== false ? (
          <button
            onClick={() => router.back()}
            className="text-gray-300 hover:text-white px-2 py-1 text-sm transition active:scale-85"
          >
            ← 返回
          </button>
        ) : (
          <div className="w-14" />
        )}

        <h1 className="text-white text-base font-medium truncate max-w-[60vw]">
          {title}
        </h1>

        <div className="w-14" />
      </div>
    </nav>
  );
}
