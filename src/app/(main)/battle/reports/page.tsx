'use client';

import { useState, useEffect } from 'react';
import { useSession } from 'next-auth/react';
import TopNav from '@/components/layout/TopNav';

interface BattleReport {
  id: string;
  attackerName: string;
  defenderName: string;
  rounds: number;
  totalDamageA: number;
  totalDamageB: number;
  totalHealA: number;
  totalHealB: number;
  winner: string;
  createdAt: string;
}

export default function BattleReportsPage() {
  const { data: session } = useSession();
  const [reports, setReports] = useState<BattleReport[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (session?.user?.id) loadReports();
  }, [session]);

  const loadReports = async () => {
    try {
      const res = await fetch('/api/battle/reports');
      const json = await res.json();
      setReports(json.data || []);
    } catch (err) {
      console.error('加载战报失败:', err);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#1a1a2e]">
        <TopNav title="战报历史" />
        <div className="flex items-center justify-center h-64 pt-14">
          <div className="text-gray-400 animate-pulse">加载中...</div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#1a1a2e] pb-4">
      <TopNav title="战报历史" />

      <div className="pt-14 px-4 mt-4">
        {reports.length === 0 ? (
          <div className="text-center text-gray-500 mt-20">
            <div className="text-5xl mb-4">📜</div>
            <p>暂无战报记录</p>
            <p className="text-sm mt-1">完成模拟对战将自动保存到这里</p>
          </div>
        ) : (
          <div className="space-y-3">
            {reports.map((report, i) => (
              <div
                key={report.id}
                className="bg-[#16213e]/80 rounded-xl p-4 border border-gray-700/30 animate-emerge-up"
                style={{ animationDelay: `${i * 80}ms`, animationFillMode: 'both' }}
              >
                <div className="flex items-center justify-between mb-3">
                  <span className="text-white font-medium text-sm">
                    {report.attackerName} vs {report.defenderName}
                  </span>
                  <span className={`text-xs px-2 py-0.5 rounded ${
                    report.winner === 'attacker' ? 'bg-green-500/20 text-green-400' :
                    report.winner === 'defender' ? 'bg-red-500/20 text-red-400' :
                    'bg-yellow-500/20 text-yellow-400'
                  }`}>
                    {report.winner === 'attacker' ? '进攻胜' :
                     report.winner === 'defender' ? '防守胜' : '平局'}
                  </span>
                </div>
                <div className="flex gap-4 text-xs text-gray-400">
                  <span>{report.rounds} 回合</span>
                  <span className="text-red-400">伤害 {report.totalDamageA.toLocaleString()}</span>
                  <span className="text-green-400">治疗 {report.totalHealA.toLocaleString()}</span>
                </div>
                <div className="text-gray-600 text-xs mt-2">
                  {new Date(report.createdAt).toLocaleString('zh-CN')}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
