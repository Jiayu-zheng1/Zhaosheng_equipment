'use client';

import { useRouter } from 'next/navigation';
import { signOut } from 'next-auth/react';

const MENU_ITEMS = [
  {
    path: '/my-warriors',
    name: '我的武将',
    desc: '武将数据记录、战法配置、进阶加点',
    icon: '⚔️',
    gradient: 'from-emerald-800 to-emerald-600',
  },
  {
    path: '/my-inventory',
    name: '战法仓库',
    desc: '常规战法 & 赛季战法一览',
    icon: '📜',
    gradient: 'from-blue-800 to-blue-600',
  },
  {
    path: '/battle',
    name: '模拟对局',
    desc: '模拟配队对战、阵容管理、战报查看',
    icon: '🔥',
    gradient: 'from-red-800 to-red-600',
  },
  {
    path: '/settings',
    name: '设置',
    desc: '队伍配置、数据管理、用户切换',
    icon: '⚙️',
    gradient: 'from-purple-800 to-purple-600',
  },
];

export default function HomePage() {
  const router = useRouter();

  return (
    <div className="min-h-screen flex flex-col items-center p-4 pt-8">
      {/* 标题区 */}
      <div className="text-center mb-8 animate-fade-in">
        <h1 className="text-2xl font-bold text-amber-400 mb-1">佐胜之具</h1>
        <p className="text-gray-400 text-sm">率土之滨 模拟助手</p>
      </div>

      {/* 菜单网格 */}
      <div className="grid grid-cols-2 gap-4 w-full max-w-md">
        {MENU_ITEMS.map((item, index) => (
          <button
            key={item.path}
            onClick={() => router.push(item.path)}
            className={`bg-gradient-to-br ${item.gradient} rounded-xl p-4 text-left transition active:scale-95 hover:brightness-110 animate-emerge-up`}
            style={{ animationDelay: `${index * 100}ms`, animationFillMode: 'both' }}
          >
            <div className="text-3xl mb-2">{item.icon}</div>
            <div className="text-white font-medium text-base">{item.name}</div>
            <div className="text-gray-300/70 text-xs mt-1 leading-relaxed">
              {item.desc}
            </div>
          </button>
        ))}
      </div>

      {/* 底部操作 */}
      <div className="mt-8 w-full max-w-md space-y-3">
        <button
          onClick={() => router.push('/my-teams')}
          className="w-full py-3 bg-[#16213e] border border-gray-700 rounded-xl text-gray-300 hover:text-white hover:border-gray-500 transition active:scale-95"
        >
          📋 我的队伍
        </button>

        <button
          onClick={() => signOut({ callbackUrl: '/login' })}
          className="w-full py-2 text-gray-500 text-sm hover:text-red-400 transition"
        >
          退出登录
        </button>
      </div>
    </div>
  );
}
