'use client';

import { useRouter } from 'next/navigation';
import TopNav from '@/components/layout/TopNav';

export default function BattlePage() {
  const router = useRouter();

  return (
    <div className="min-h-screen bg-[#1a1a2e] pb-4">
      <TopNav title="模拟对局" />

      <div className="pt-14 px-4">
        <div className="text-center mt-6 mb-8 animate-fade-in">
          <div className="text-4xl mb-3">🔥</div>
          <h2 className="text-xl font-bold text-white">模拟对局</h2>
          <p className="text-gray-400 text-sm mt-2">选择攻守双方队伍，模拟8回合对战，查看详细战报</p>
        </div>

        <div className="space-y-3">
          <button
            onClick={() => router.push('/battle/simulate')}
            className="w-full bg-gradient-to-r from-red-800 to-red-600 rounded-xl p-5 text-left transition active:scale-95 hover:brightness-110"
          >
            <div className="text-xl mb-1">⚔️</div>
            <div className="text-white font-medium">开始模拟对战</div>
            <div className="text-red-200 text-xs mt-1">选择队伍作为攻守双方，开始8回合模拟</div>
          </button>

          <button
            onClick={() => router.push('/battle/reports')}
            className="w-full bg-[#16213e]/80 rounded-xl p-5 border border-gray-700/50 text-left transition active:scale-95 hover:border-gray-500"
          >
            <div className="text-xl mb-1">📜</div>
            <div className="text-white font-medium">战报历史</div>
            <div className="text-gray-500 text-xs mt-1">查看历史对战记录和统计数据</div>
          </button>
        </div>

        <div className="mt-8 text-center text-gray-600 text-xs">
          <p>提示：在 设置 → 我的队伍 中配置和管理阵容</p>
        </div>
      </div>
    </div>
  );
}
