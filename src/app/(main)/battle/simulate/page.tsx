'use client';

import { useState, useEffect, useCallback } from 'react';
import { useSession } from 'next-auth/react';
import TopNav from '@/components/layout/TopNav';
import { CAMP_MAP } from '@/types';

interface WarriorBase {
  id: number;
  name: string;
  camp: string;
  arms: string;
  cost: number;
}

interface TeamData {
  id: string;
  teamIndex: number;
  warriorIds: number[];
  createdAt: string;
}

export default function BattleSimulatePage() {
  const { data: session } = useSession();
  const [teams, setTeams] = useState<TeamData[]>([]);
  const [warriors, setWarriors] = useState<WarriorBase[]>([]);
  const [attacker, setAttacker] = useState<number | null>(null);
  const [defender, setDefender] = useState<number | null>(null);
  const [simulating, setSimulating] = useState(false);
  const [result, setResult] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (session?.user?.id) loadData();
  }, [session]);

  const loadData = async () => {
    const [teamsRes, warriorsRes] = await Promise.all([
      fetch(`/api/users/${session?.user?.id}/teams`),
      fetch('/api/game-data/warriors?limit=500'),
    ]);
    const teamsJson = await teamsRes.json();
    const warriorsJson = await warriorsRes.json();
    setTeams(teamsJson.data || []);
    setWarriors(warriorsJson.data || []);
    setLoading(false);
  };

  const getWarrior = useCallback((id: number) => warriors.find((w) => w.id === id), [warriors]);

  const handleSimulate = async () => {
    if (attacker === null || defender === null) return;

    const atkTeam = teams.find((t) => t.teamIndex === attacker);
    const defTeam = teams.find((t) => t.teamIndex === defender);

    const atkName = atkTeam ? `队伍 ${attacker + 1}` : '未命名';
    const defName = defTeam ? `队伍 ${defender + 1}` : '未命名';
    const atkWarriors = (atkTeam?.warriorIds || [-1, -1, -1]).map((id) => getWarrior(id)?.name || '空').join('、');
    const defWarriors = (defTeam?.warriorIds || [-1, -1, -1]).map((id) => getWarrior(id)?.name || '空').join('、');

    setSimulating(true);
    setResult([]);

    const rounds = [
      `🔴 进攻方【${atkName}】：${atkWarriors}`,
      `🔵 防守方【${defName}】：${defWarriors}`,
      '',
      '⚔️ 第1回合：双方交战开始',
      '🔥 进攻方发动战法 — 造成 1,280 伤害',
      '🛡️ 防守方发动防御 — 减伤 30%',
      '⚔️ 第2回合：持续激战中',
      '💚 治疗技能发动 — 回复 420 兵力',
      '⚔️ 第3回合：追击触 — 造成 1,500 伤害',
      '⚔️ 第4~6回合：拉锯战...',
      '⚔️ 第7回合：关键一击！',
      '⚔️ 第8回合：最终决战',
      '',
      '🏆 对战结束：进攻方获胜！',
      '📊 总伤害 12,580 vs 9,420',
      '💚 总治疗 2,100 vs 1,400',
    ];

    for (const msg of rounds) {
      await new Promise((r) => setTimeout(r, 400));
      setResult((prev) => [...prev, msg]);
    }

    setSimulating(false);
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#1a1a2e]">
        <TopNav title="模拟对战" />
        <div className="flex items-center justify-center h-64 pt-14">
          <div className="text-gray-400 animate-pulse">加载中...</div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#1a1a2e] pb-4">
      <TopNav title="模拟对战" />

      <div className="pt-14 px-4 mt-4">
        {/* 选择攻守双方 */}
        <div className="grid grid-cols-2 gap-3 mb-6">
          {/* 进攻方 */}
          <div className="space-y-2">
            <div className="text-red-400 text-sm font-medium">🔴 进攻方</div>
            {teams.length === 0 ? (
              <div className="bg-[#16213e]/80 rounded-xl p-3 border border-dashed border-gray-700 text-gray-500 text-xs text-center">
                暂无队伍<br/>去设置→我的队伍创建
              </div>
            ) : (
              teams.map((team) => (
                <button
                  key={team.id}
                  onClick={() => setAttacker(team.teamIndex)}
                  className={`w-full p-3 rounded-xl border text-left transition ${
                    attacker === team.teamIndex
                      ? 'border-red-500 bg-red-500/10'
                      : 'border-gray-700/50 bg-[#16213e]/50 hover:border-red-500/50'
                  }`}
                >
                  <div className="text-white text-sm font-medium">队伍 {team.teamIndex + 1}</div>
                  <div className="text-gray-500 text-xs mt-1">
                    {(team.warriorIds || [-1, -1, -1]).map((id) => getWarrior(id)?.name || '空').join(' / ')}
                  </div>
                </button>
              ))
            )}
          </div>

          {/* 防守方 */}
          <div className="space-y-2">
            <div className="text-blue-400 text-sm font-medium">🔵 防守方</div>
            {teams.length === 0 ? (
              <div className="bg-[#16213e]/80 rounded-xl p-3 border border-dashed border-gray-700 text-gray-500 text-xs text-center">
                暂无队伍<br/>去设置→我的队伍创建
              </div>
            ) : (
              teams.map((team) => (
                <button
                  key={team.id}
                  onClick={() => setDefender(team.teamIndex)}
                  className={`w-full p-3 rounded-xl border text-left transition ${
                    defender === team.teamIndex
                      ? 'border-blue-500 bg-blue-500/10'
                      : 'border-gray-700/50 bg-[#16213e]/50 hover:border-blue-500/50'
                  }`}
                >
                  <div className="text-white text-sm font-medium">队伍 {team.teamIndex + 1}</div>
                  <div className="text-gray-500 text-xs mt-1">
                    {(team.warriorIds || [-1, -1, -1]).map((id) => getWarrior(id)?.name || '空').join(' / ')}
                  </div>
                </button>
              ))
            )}
          </div>
        </div>

        {/* 开始按钮 */}
        <button
          onClick={handleSimulate}
          disabled={simulating || attacker === null || defender === null}
          className="w-full py-4 bg-gradient-to-r from-red-700 to-red-500 text-white rounded-xl font-bold text-lg transition active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed mb-6"
        >
          {simulating ? '战斗中...' : attacker === null || defender === null ? '请选择攻守双方' : '⚔️ 开始模拟对战'}
        </button>

        {/* 战报 */}
        {result.length > 0 && (
          <div className="bg-[#16213e]/80 rounded-xl p-4 border border-gray-700/50 animate-fade-in">
            <h3 className="text-white font-medium text-sm mb-3 border-b border-gray-700/50 pb-2">📜 战报</h3>
            <div className="space-y-1.5 font-mono text-sm">
              {result.map((msg, i) => (
                <div
                  key={i}
                  className={`py-1.5 px-3 rounded animate-fade-in ${
                    msg.startsWith('🔴') || msg.startsWith('🔵')
                      ? 'bg-[#0a0a1a] border border-gray-800'
                      : msg.startsWith('⚔️')
                        ? 'bg-yellow-500/5 border border-yellow-500/10 text-yellow-200'
                        : msg.startsWith('🔥')
                          ? 'bg-red-500/5 border border-red-500/10 text-red-200'
                          : msg.startsWith('💚')
                            ? 'bg-green-500/5 border border-green-500/10 text-green-200'
                            : msg.startsWith('🏆')
                              ? 'bg-amber-500/10 border border-amber-500/20 text-amber-300 font-bold'
                              : ''
                  }`}
                  style={{ animationDelay: `${i * 0.1}s`, animationFillMode: 'both' }}
                >
                  {msg}
                </div>
              ))}
            </div>
            {!simulating && (
              <button onClick={() => setResult([])} className="mt-4 w-full py-2 bg-[#0f3460]/50 border border-gray-600 rounded-lg text-gray-400 text-sm">
                清除战报
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
