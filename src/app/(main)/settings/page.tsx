'use client';

import { useRouter } from 'next/navigation';
import { signOut } from 'next-auth/react';
import TopNav from '@/components/layout/TopNav';

export default function SettingsPage() {
  const router = useRouter();

  return (
    <div className="min-h-screen bg-[#1a1a2e] pb-4">
      <TopNav title="设置" />

      <div className="pt-14 px-4 space-y-3 mt-4">
        {/* 我的队伍 - 核心入口 */}
        <button
          onClick={() => router.push('/my-teams')}
          className="w-full bg-gradient-to-r from-amber-800 to-amber-700 rounded-xl p-5 text-left transition active:scale-95 hover:brightness-110"
        >
          <div className="text-xl mb-1">📋</div>
          <div className="text-white font-medium text-base">我的队伍（阵容）</div>
          <div className="text-amber-200/70 text-xs mt-1">
            管理队伍配置：选择武将、配置战法、装备宝物、调整等级和红星。配置完成后可在模拟对局中选用。
          </div>
        </button>

        {/* 功能列表 */}
        <div className="space-y-2">
          <button
            onClick={() => router.push('/my-warriors')}
            className="w-full bg-[#16213e]/80 rounded-lg p-4 border border-gray-700/50 text-left hover:border-gray-500 transition active:scale-95"
          >
            <div className="text-white text-sm font-medium">⚔️ 我的武将</div>
            <div className="text-gray-500 text-xs mt-1">浏览和筛选194个武将</div>
          </button>

          <button
            onClick={() => router.push('/my-inventory')}
            className="w-full bg-[#16213e]/80 rounded-lg p-4 border border-gray-700/50 text-left hover:border-gray-500 transition active:scale-95"
          >
            <div className="text-white text-sm font-medium">📜 战法仓库</div>
            <div className="text-gray-500 text-xs mt-1">浏览322个战法</div>
          </button>

          <button
            onClick={() => router.push('/battle')}
            className="w-full bg-[#16213e]/80 rounded-lg p-4 border border-gray-700/50 text-left hover:border-gray-500 transition active:scale-95"
          >
            <div className="text-white text-sm font-medium">🔥 模拟对局</div>
            <div className="text-gray-500 text-xs mt-1">选择队伍进行对战，查看战报</div>
          </button>

          <button
            onClick={() => router.push('/battle/reports')}
            className="w-full bg-[#16213e]/80 rounded-lg p-4 border border-gray-700/50 text-left hover:border-gray-500 transition active:scale-95"
          >
            <div className="text-white text-sm font-medium">📊 战报历史</div>
            <div className="text-gray-500 text-xs mt-1">查看历史对战记录</div>
          </button>
        </div>

        {/* 数据迁移 */}
        <div className="bg-[#16213e]/80 rounded-xl p-4 border border-gray-700/50">
          <h3 className="text-white font-medium text-sm mb-2">📦 数据迁移</h3>
          <p className="text-gray-400 text-xs mb-3">从旧版本（localStorage）导入数据</p>
          <button
            onClick={() => router.push('/settings/migrate')}
            className="px-4 py-2 bg-blue-600/20 border border-blue-500/50 text-blue-400 rounded-lg text-sm hover:bg-blue-600/30 transition"
          >
            导入旧数据
          </button>
        </div>

        {/* Bot/Profile info */}
        <div className="bg-[#16213e]/80 rounded-xl p-4 border border-gray-700/50">
          <p className="text-gray-400 text-xs">
            武将数据、战法数据来源于游戏内收集，仅供参考。游戏版本更新可能导致数据差异。
          </p>
        </div>

        {/* 退出 */}
        <button
          onClick={() => signOut({ callbackUrl: '/login' })}
          className="w-full py-3 text-gray-500 text-sm hover:text-red-400 transition"
        >
          退出登录
        </button>

        <div className="text-center text-gray-600 text-xs mt-4">
          <p>佐胜之具 v6.0.0 | Next.js 重构版</p>
        </div>
      </div>
    </div>
  );
}
