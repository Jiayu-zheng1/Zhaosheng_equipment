'use client';

import { useState, useEffect, useCallback, useMemo } from 'react';
import TopNav from '@/components/layout/TopNav';
import { CAMP_MAP } from '@/types';
import { useSession } from 'next-auth/react';

interface WarriorBase {
  id: number; name: string; camp: string; arms: string; cost: number; imgBody: string; innateTacticId: number;
}
interface TacticBase {
  id: number; name: string; type: string; quality: string; description: string;
}
interface ArtifactBase {
  id: number; name: string; type: string; baseEffArr: Array<{ name: string; eff: unknown[] }>; forgeEffArr: Array<{ name?: string; eff?: unknown[] } | string>;
}
interface TeamSlot {
  warriorBaseId: number; tactics: number[];
  artifactId: number; artifactEffQualityIdx: number; artifactBaseChoseIdx: number; artifactForgeChoseIdx: number;
  level: number; red: number;
}
interface TeamData {
  id: string; teamIndex: number; warriorIds: number[]; createdAt: string;
}

const TYPE_LABELS: Record<string, string> = { command: '指挥', active: '主动', combo: '追击', passive: '被动' };
const POSITION_NAMES = ['大营', '中军', '前锋'];
const QUALITY_COLOR: Record<string, string> = { S: 'text-yellow-400 bg-yellow-500/10', A: 'text-purple-400 bg-purple-500/10', B: 'text-blue-400 bg-blue-500/10', C: 'text-gray-400 bg-gray-500/10' };

export default function MyTeamsPage() {
  const { data: session } = useSession();
  const [teams, setTeams] = useState<TeamData[]>([]);
  const [warriors, setWarriors] = useState<WarriorBase[]>([]);
  const [allTactics, setAllTactics] = useState<TacticBase[]>([]);
  const [allArtifacts, setAllArtifacts] = useState<ArtifactBase[]>([]);
  const [loading, setLoading] = useState(true);

  // 编辑状态
  const [editingTeamIdx, setEditingTeamIdx] = useState<number | null>(null);
  const [editingSlot, setEditingSlot] = useState(0);
  const [editingConfig, setEditingConfig] = useState<TeamSlot[]>([
    { warriorBaseId: -1, tactics: [-1, -1], artifactId: -1, artifactEffQualityIdx: 0, artifactBaseChoseIdx: 0, artifactForgeChoseIdx: 0, level: 50, red: 0 },
    { warriorBaseId: -1, tactics: [-1, -1], artifactId: -1, artifactEffQualityIdx: 0, artifactBaseChoseIdx: 0, artifactForgeChoseIdx: 0, level: 50, red: 0 },
    { warriorBaseId: -1, tactics: [-1, -1], artifactId: -1, artifactEffQualityIdx: 0, artifactBaseChoseIdx: 0, artifactForgeChoseIdx: 0, level: 50, red: 0 },
  ]);

  // 选择器状态
  const [picking, setPicking] = useState<'warrior' | 'tactic' | 'artifact' | null>(null);
  const [pickingTacticSlot, setPickingTacticSlot] = useState(0);
  const [warriorSearch, setWarriorSearch] = useState('');
  const [tacticSearch, setTacticSearch] = useState('');
  const [artifactSearch, setArtifactSearch] = useState('');

  useEffect(() => {
    if (session?.user?.id) { loadTeams(); loadWarriors(); loadTactics(); loadArtifacts(); }
  }, [session]);

  const loadTeams = async () => {
    const res = await fetch(`/api/users/${session?.user?.id}/teams`);
    setTeams((await res.json()).data || []);
  };
  const loadWarriors = async () => {
    const res = await fetch('/api/game-data/warriors?limit=500');
    setWarriors((await res.json()).data || []);
    setLoading(false);
  };
  const loadTactics = async () => {
    const res = await fetch('/api/game-data/tactics');
    setAllTactics((await res.json()).data || []);
  };
  const loadArtifacts = async () => {
    const res = await fetch('/api/game-data/artifacts');
    setAllArtifacts((await res.json()).data || []);
  };

  const getWarrior = useCallback((id: number) => warriors.find((w) => w.id === id), [warriors]);
  const getTactic = useCallback((id: number) => allTactics.find((t) => t.id === id), [allTactics]);
  const getArtifact = useCallback((id: number) => allArtifacts.find((a) => a.id === id), [allArtifacts]);

  // 搜索过滤
  const filteredWarriors = useMemo(() => {
    const q = warriorSearch.trim().toLowerCase();
    if (!q) return warriors;
    return warriors.filter((w) => w.name.toLowerCase().includes(q) || w.arms.includes(q) || CAMP_MAP[w.camp as keyof typeof CAMP_MAP]?.includes(q));
  }, [warriors, warriorSearch]);

  const filteredTactics = useMemo(() => {
    const q = tacticSearch.trim().toLowerCase();
    if (!q) return allTactics;
    return allTactics.filter((t) => t.name.toLowerCase().includes(q) || (TYPE_LABELS[t.type] || t.type).includes(q) || t.quality.toLowerCase() === q);
  }, [allTactics, tacticSearch]);

  const filteredArtifacts = useMemo(() => {
    const q = artifactSearch.trim().toLowerCase();
    if (!q) return allArtifacts;
    return allArtifacts.filter((a) => a.name.toLowerCase().includes(q) || (a.type || '').includes(q));
  }, [allArtifacts, artifactSearch]);

  const handleCreate = async () => {
    if (!session?.user?.id) return;
    const res = await fetch(`/api/users/${session.user.id}/teams`, {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ warriorBaseIds: [-1, -1, -1] }),
    });
    if (res.ok) {
      await loadTeams();
      const updated = await fetch(`/api/users/${session?.user?.id}/teams`).then((r) => r.json());
      const newTeams = updated.data || [];
      if (newTeams.length > 0) startEdit(newTeams[newTeams.length - 1]);
    }
  };
  const handleDelete = async (teamIndex: number) => {
    if (!session?.user?.id) return;
    await fetch(`/api/users/${session.user.id}/teams?teamIndex=${teamIndex}`, { method: 'DELETE' });
    await loadTeams();
  };
  const startEdit = (team: TeamData) => {
    setEditingTeamIdx(team.teamIndex);
    const slots: TeamSlot[] = (team.warriorIds || [-1, -1, -1]).map((wid: number) => ({
      warriorBaseId: wid, tactics: [-1, -1], artifactId: -1, artifactEffQualityIdx: 0, artifactBaseChoseIdx: 0, artifactForgeChoseIdx: 0, level: 50, red: 0,
    }));
    setEditingConfig(slots); setEditingSlot(0); setPicking(null);
    setWarriorSearch(''); setTacticSearch(''); setArtifactSearch('');
  };
  const pickWarrior = (warriorId: number) => {
    const nc = [...editingConfig];
    nc[editingSlot].warriorBaseId = warriorId;
    if (warriorId !== editingConfig[editingSlot].warriorBaseId) { nc[editingSlot].tactics = [-1, -1]; nc[editingSlot].artifactId = -1; nc[editingSlot].artifactEffQualityIdx = 0; nc[editingSlot].artifactBaseChoseIdx = 0; nc[editingSlot].artifactForgeChoseIdx = 0; }
    setEditingConfig(nc); setPicking(null); setWarriorSearch('');
  };
  const pickTactic = (tacticId: number) => {
    const nc = [...editingConfig];
    nc[editingSlot].tactics[pickingTacticSlot] = tacticId;
    setEditingConfig(nc); setPicking(null); setTacticSearch('');
  };
  const pickArtifact = (artifactId: number) => {
    const nc = [...editingConfig];
    nc[editingSlot].artifactId = artifactId;
    nc[editingSlot].artifactEffQualityIdx = 0;
    nc[editingSlot].artifactBaseChoseIdx = 0;
    nc[editingSlot].artifactForgeChoseIdx = 0;
    setEditingConfig(nc); setPicking(null); setArtifactSearch('');
  };
  const setArtifactEffQuality = (val: number) => {
    const nc = [...editingConfig]; nc[editingSlot].artifactEffQualityIdx = val; setEditingConfig(nc);
  };
  const setArtifactBaseChose = (val: number) => {
    const nc = [...editingConfig]; nc[editingSlot].artifactBaseChoseIdx = val; setEditingConfig(nc);
  };
  const setArtifactForgeChose = (val: number) => {
    const nc = [...editingConfig]; nc[editingSlot].artifactForgeChoseIdx = val; setEditingConfig(nc);
  };
  const changeLevel = (d: number) => {
    const nc = [...editingConfig];
    nc[editingSlot].level = Math.max(1, Math.min(50, nc[editingSlot].level + d));
    setEditingConfig(nc);
  };
  const changeRed = (d: number) => {
    const nc = [...editingConfig];
    nc[editingSlot].red = Math.max(0, Math.min(5, nc[editingSlot].red + d));
    setEditingConfig(nc);
  };
  const saveTeam = async () => {
    if (!session?.user?.id || editingTeamIdx === null) return;
    const warriorIds = editingConfig.map((s) => s.warriorBaseId);
    const team = teams.find((t) => t.teamIndex === editingTeamIdx);
    if (!team) return;
    await fetch(`/api/users/${session.user.id}/teams`, {
      method: 'PUT', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id: team.id, warriorBaseIds: warriorIds }),
    });
    setEditingTeamIdx(null); setPicking(null); await loadTeams();
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#1a1a2e]">
        <TopNav title="我的队伍" />
        <div className="flex items-center justify-center h-64 pt-14"><div className="text-gray-400 animate-pulse">加载中...</div></div>
      </div>
    );
  }

  // === 编辑模式 ===
  if (editingTeamIdx !== null) {
    const curSlot = editingConfig[editingSlot];
    const curWarrior = getWarrior(curSlot.warriorBaseId);
    const curArtifact = curSlot.artifactId > 0 ? getArtifact(curSlot.artifactId) : null;

    return (
      <div className="min-h-screen bg-[#1a1a2e] pb-4">
        <TopNav title={`队伍 ${editingTeamIdx + 1}`} />

        <div className="pt-14 px-4 mt-4">
          {/* 3槽位：大营/中军/前锋 */}
          <div className="grid grid-cols-3 gap-2 mb-4">
            {editingConfig.map((slot, i) => {
              const w = getWarrior(slot.warriorBaseId);
              const isActive = editingSlot === i;
              return (
                <button
                  key={i}
                  onClick={() => { setEditingSlot(i); setPicking(null); setWarriorSearch(''); setTacticSearch(''); setArtifactSearch(''); }}
                  className={`py-2 px-2 rounded-lg border text-left transition ${
                    isActive ? 'border-amber-500 bg-amber-500/10 shadow-lg shadow-amber-500/10' : 'border-gray-700 bg-[#16213e]/50 hover:border-gray-500'
                  }`}
                >
                  <div className={`text-[10px] mb-0.5 ${isActive ? 'text-amber-400' : 'text-gray-500'}`}>
                    {POSITION_NAMES[i]}
                  </div>
                  {w ? (
                    <>
                      <div className="text-white text-xs font-medium truncate">{w.name}</div>
                      <div className="text-gray-500 text-[10px]">{CAMP_MAP[w.camp as keyof typeof CAMP_MAP]} {w.arms}</div>
                      <div className="text-amber-400 text-[10px] mt-0.5">Lv.{slot.level} ★{slot.red}</div>
                    </>
                  ) : (
                    <div className="text-gray-600 text-xs h-8 flex items-center justify-center">空位</div>
                  )}
                </button>
              );
            })}
          </div>

          {/* 当前槽位配置面板 */}
          {picking === null && (
            <div className="space-y-3 animate-fade-in">
              <div className="bg-[#16213e]/80 rounded-xl p-3 border border-gray-700/50">
                <div className="flex items-center justify-between mb-2">
                  <div className="text-amber-400 text-xs font-medium">{POSITION_NAMES[editingSlot]} 配置</div>
                </div>

                {/* 选择武将 */}
                <button
                  onClick={() => setPicking('warrior')}
                  className="w-full mb-2 p-2 bg-[#0f3460]/50 border border-dashed border-gray-600 rounded-lg text-left hover:border-amber-500/50 transition"
                >
                  {curWarrior ? (
                    <div className="flex items-center gap-2">
                      <span className="text-lg">⚔️</span>
                      <div>
                        <div className="text-white text-xs font-medium">{curWarrior.name}</div>
                        <div className="text-gray-500 text-[10px]">{CAMP_MAP[curWarrior.camp as keyof typeof CAMP_MAP]} {curWarrior.arms} Cost {curWarrior.cost}</div>
                      </div>
                      <span className="ml-auto text-gray-600 text-[10px]">更换 →</span>
                    </div>
                  ) : (
                    <span className="text-gray-500 text-xs">+ 选择武将</span>
                  )}
                </button>

                {/* 战法配置 */}
                {curWarrior && (
                  <>
                    <div className="flex gap-2 mb-2">
                      {[0, 1].map((ti) => {
                        const t = getTactic(curSlot.tactics[ti]);
                        return (
                          <button
                            key={ti}
                            onClick={() => { setPickingTacticSlot(ti); setPicking('tactic'); setTacticSearch(''); }}
                            className="flex-1 p-1.5 bg-[#0f3460]/50 border border-dashed border-gray-600 rounded-lg text-center hover:border-blue-500/50 transition"
                          >
                            {t ? (
                              <div>
                                <div className="text-white text-[10px] font-medium leading-tight">{t.name}</div>
                                <div className="text-gray-500 text-[10px]">{TYPE_LABELS[t.type] || t.type} [{t.quality}]</div>
                              </div>
                            ) : (
                              <span className="text-gray-500 text-[10px]">战法 {ti + 1}</span>
                            )}
                          </button>
                        );
                      })}
                    </div>

                    {/* 天生战法 */}
                    {(() => {
                      const innate = getTactic(curWarrior.innateTacticId);
                      return innate ? (
                        <div className="p-1.5 bg-green-500/5 border border-green-500/20 rounded-lg mb-2">
                          <div className="text-green-400 text-[10px] font-medium">天生: {innate.name} [{innate.quality}] {TYPE_LABELS[innate.type] || innate.type}</div>
                        </div>
                      ) : null;
                    })()}
                  </>
                )}

                {/* 宝物配置 */}
                {curWarrior && (
                  <button
                    onClick={() => { setPicking('artifact'); setArtifactSearch(''); }}
                    className="w-full p-3 bg-[#0f3460]/50 border border-dashed border-gray-600 rounded-lg text-left hover:border-purple-500/50 transition mb-3"
                  >
                    {curArtifact ? (
                      <div className="flex items-center gap-2">
                        <span className="text-base">💎</span>
                        <div>
                          <div className="text-purple-400 text-xs font-medium">{curArtifact.name}</div>
                          <div className="text-gray-500 text-[10px]">
                            {curArtifact.type || '宝物'} · {['普通','稀世','极'][curSlot.artifactEffQualityIdx]}
                            {curArtifact.baseEffArr[curSlot.artifactBaseChoseIdx] && <> · {curArtifact.baseEffArr[curSlot.artifactBaseChoseIdx].name}</>}
                            {curArtifact.forgeEffArr[curSlot.artifactForgeChoseIdx] && <> · 锻造:{(() => { const f = curArtifact.forgeEffArr[curSlot.artifactForgeChoseIdx]; return typeof f === 'string' ? f : (f?.name || ''); })()}</>}
                          </div>
                        </div>
                        <span className="ml-auto text-gray-600 text-[10px]">更换 →</span>
                      </div>
                    ) : (
                      <span className="text-gray-500 text-xs">+ 装备宝物</span>
                    )}
                  </button>
                )}

                {/* 等级调整 */}
                {curWarrior && (
                  <div className="flex items-center justify-between mb-2 px-1">
                    <span className="text-gray-400 text-xs">等级</span>
                    <div className="flex items-center gap-2">
                      <button onClick={() => changeLevel(-1)} className="w-7 h-7 bg-[#0f3460] rounded-lg text-white text-xs hover:bg-[#1a4a8a] transition">−</button>
                      <span className="text-white font-mono w-10 text-center text-xs">Lv.{curSlot.level}</span>
                      <button onClick={() => changeLevel(1)} className="w-7 h-7 bg-[#0f3460] rounded-lg text-white text-xs hover:bg-[#1a4a8a] transition">+</button>
                    </div>
                  </div>
                )}
                {curWarrior && (
                  <div className="flex items-center justify-between px-1">
                    <span className="text-gray-400 text-xs">红星</span>
                    <div className="flex items-center gap-2">
                      <button onClick={() => changeRed(-1)} className="w-7 h-7 bg-[#0f3460] rounded-lg text-white text-xs hover:bg-[#1a4a8a] transition">−</button>
                      <span className="text-white font-mono w-12 text-center text-xs">{'★'.repeat(curSlot.red)}{'☆'.repeat(5 - curSlot.red)}</span>
                      <button onClick={() => changeRed(1)} className="w-7 h-7 bg-[#0f3460] rounded-lg text-white text-xs hover:bg-[#1a4a8a] transition">+</button>
                    </div>
                  </div>
                )}
              </div>

              {/* 保存 */}
              <button onClick={saveTeam} className="w-full py-3 bg-gradient-to-r from-amber-600 to-amber-500 text-white rounded-xl font-bold text-sm transition active:scale-95">
                💾 保存队伍
              </button>
            </div>
          )}

          {/* === 武将选择面板=== */}
          {picking === 'warrior' && (
            <div className="bg-[#16213e]/80 rounded-xl p-4 border border-gray-700/50 animate-fade-in">
              <div className="flex items-center justify-between mb-3">
                <h4 className="text-white text-sm font-medium">选择武将</h4>
                <button onClick={() => { setPicking(null); setWarriorSearch(''); }} className="text-gray-500 text-xs">取消</button>
              </div>
              {/* 搜索框 */}
              <input
                type="text" value={warriorSearch} onChange={(e) => setWarriorSearch(e.target.value)}
                placeholder="搜索武将..."
                className="w-full px-3 py-1.5 mb-2 bg-[#0a0a1a] border border-gray-700 rounded-lg text-white text-xs placeholder-gray-600 focus:outline-none focus:border-amber-500"
              />
              <div className="grid grid-cols-5 gap-1.5 max-h-[55vh] overflow-y-auto">
                <button onClick={() => pickWarrior(-1)} className="aspect-square rounded-lg border border-dashed border-gray-700 bg-[#0a0a1a]/50 flex items-center justify-center">
                  <span className="text-gray-600 text-[10px]">清空</span>
                </button>
                {filteredWarriors.map((w) => (
                  <button
                    key={w.id}
                    onClick={() => pickWarrior(w.id)}
                    className={`aspect-square rounded-lg border overflow-hidden transition active:scale-95 ${
                      curSlot.warriorBaseId === w.id ? 'border-amber-500 bg-amber-500/5 ring-1 ring-amber-500/50' : 'border-gray-700 hover:border-gray-500'
                    }`}
                  >
                    <div className="h-full flex flex-col items-center justify-center bg-gradient-to-b from-black/50 to-transparent p-0.5">
                      <div className="text-white text-[10px] font-medium truncate w-full">{w.name}</div>
                      <div className="text-gray-500 text-[10px]">{CAMP_MAP[w.camp as keyof typeof CAMP_MAP]}</div>
                      <div className="text-gray-600 text-[10px]">{w.arms}</div>
                    </div>
                  </button>
                ))}
                {filteredWarriors.length === 0 && (
                  <div className="col-span-4 text-gray-600 text-sm text-center py-4">无匹配武将</div>
                )}
              </div>
            </div>
          )}

          {/* === 战法选择面板 === */}
          {picking === 'tactic' && (
            <div className="bg-[#16213e]/80 rounded-xl p-4 border border-gray-700/50 animate-fade-in">
              <div className="flex items-center justify-between mb-3">
                <h4 className="text-white text-sm font-medium">选择战法 {pickingTacticSlot + 1}</h4>
                <button onClick={() => { setPicking(null); setTacticSearch(''); }} className="text-gray-500 text-xs">取消</button>
              </div>
              {/* 搜索框 */}
              <input
                type="text" value={tacticSearch} onChange={(e) => setTacticSearch(e.target.value)}
                placeholder="搜索战法..."
                className="w-full px-3 py-1.5 mb-2 bg-[#0a0a1a] border border-gray-700 rounded-lg text-white text-xs placeholder-gray-600 focus:outline-none focus:border-blue-500"
              />
              <div className="space-y-1 max-h-[55vh] overflow-y-auto">
                <button onClick={() => pickTactic(-1)} className="w-full p-1.5 bg-[#0a0a1a]/50 border border-dashed border-gray-700 rounded-lg text-gray-600 text-xs">清空战法</button>
                {filteredTactics.map((t) => (
                  <button
                    key={t.id}
                    onClick={() => pickTactic(t.id)}
                    className={`w-full p-1.5 rounded-lg border text-left transition ${
                      curSlot.tactics.includes(t.id) ? 'border-blue-500 bg-blue-500/10' : 'border-gray-700/50 bg-[#0a0a1a]/30 hover:border-gray-500'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-white text-xs">{t.name}</span>
                      <div className="flex items-center gap-1">
                        <span className={`text-[10px] px-1 py-0.5 rounded ${QUALITY_COLOR[t.quality] || ''}`}>{t.quality}</span>
                        <span className="text-gray-500 text-[10px]">{TYPE_LABELS[t.type] || t.type}</span>
                      </div>
                    </div>
                  </button>
                ))}
                {filteredTactics.length === 0 && (
                  <div className="text-gray-600 text-sm text-center py-4">无匹配战法</div>
                )}
              </div>
            </div>
          )}

          {/* === 宝物选择面板 === */}
          {picking === 'artifact' && (
            <div className="bg-[#16213e]/80 rounded-xl p-4 border border-gray-700/50 animate-fade-in">
              <div className="flex items-center justify-between mb-3">
                <h4 className="text-white text-sm font-medium">选择宝物</h4>
                <button onClick={() => { setPicking(null); setArtifactSearch(''); }} className="text-gray-500 text-xs">取消</button>
              </div>
              <input
                type="text" value={artifactSearch} onChange={(e) => setArtifactSearch(e.target.value)}
                placeholder="搜索宝物名称、类型..."
                className="w-full px-3 py-1.5 mb-2 bg-[#0a0a1a] border border-gray-700 rounded-lg text-white text-xs placeholder-gray-600 focus:outline-none focus:border-purple-500"
              />
              <div className="space-y-1.5 max-h-[35vh] overflow-y-auto mb-3">
                <button onClick={() => pickArtifact(-1)} className="w-full p-1.5 bg-[#0a0a1a]/50 border border-dashed border-gray-700 rounded-lg text-gray-600 text-xs">卸下宝物</button>
                {filteredArtifacts.map((a) => (
                  <button
                    key={a.id}
                    onClick={() => pickArtifact(a.id)}
                    className={`w-full p-2 rounded-lg border text-left transition ${
                      curSlot.artifactId === a.id ? 'border-purple-500 bg-purple-500/10 ring-1 ring-purple-500/30' : 'border-gray-700/50 bg-[#0a0a1a]/30 hover:border-purple-500/50'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-white text-xs font-medium">{a.name}</span>
                      <span className="text-gray-500 text-[10px]">{a.type || ''}</span>
                    </div>
                    <div className="flex flex-wrap gap-0.5 mt-0.5">
                      {a.baseEffArr?.filter(Boolean).slice(0, 4).map((eff, ei) => (
                        <span key={ei} className="text-gray-400 text-[10px] px-1 py-0.5 bg-gray-500/10 rounded">{eff.name || ''}</span>
                      ))}
                    </div>
                  </button>
                ))}
              </div>

              {/* 已选宝物的详细配置 */}
              {curArtifact && (
                <div className="border-t border-gray-700/50 pt-3 space-y-3">
                  <div className="text-purple-400 text-xs font-medium">📌 {curArtifact.name} 配置</div>
                  <div>
                    <div className="text-gray-500 text-[10px] mb-1.5">品质（红度）</div>
                    <div className="flex gap-2">
                      {['普通', '稀世', '极'].map((label, qi) => (
                        <button key={qi} onClick={() => setArtifactEffQuality(qi)} className={`flex-1 py-1.5 rounded-lg text-xs border transition ${
                          curSlot.artifactEffQualityIdx === qi ? 'border-purple-500 bg-purple-500/20 text-purple-300' : 'border-gray-700 bg-[#0a0a1a]/50 text-gray-500'
                        }`}>{label}</button>
                      ))}
                    </div>
                  </div>
                  {curArtifact.baseEffArr?.length > 0 && (
                    <div>
                      <div className="text-gray-500 text-[10px] mb-1.5">基础词条</div>
                      <div className="flex flex-wrap gap-1.5">
                        {curArtifact.baseEffArr.map((eff, bi) => (
                          <button key={bi} onClick={() => setArtifactBaseChose(bi)} className={`px-2 py-1 rounded-lg text-xs border transition ${
                            curSlot.artifactBaseChoseIdx === bi ? 'border-amber-500 bg-amber-500/10 text-amber-300' : 'border-gray-700 bg-[#0a0a1a]/50 text-gray-500'
                          }`}>{eff.name || `词条${bi+1}`}</button>
                        ))}
                      </div>
                    </div>
                  )}
                  {curArtifact.forgeEffArr?.length > 0 && (
                    <div>
                      <div className="text-gray-500 text-[10px] mb-1.5">锻造词条</div>
                      <div className="flex flex-wrap gap-1.5">
                        {curArtifact.forgeEffArr.map((eff, fi) => (
                          <button key={fi} onClick={() => setArtifactForgeChose(fi)} className={`px-2 py-1 rounded-lg text-xs border transition ${
                            curSlot.artifactForgeChoseIdx === fi ? 'border-blue-500 bg-blue-500/10 text-blue-300' : 'border-gray-700 bg-[#0a0a1a]/50 text-gray-500'
                          }`}>{typeof eff === 'string' ? eff : (eff?.name || `锻造${fi+1}`)}</button>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              )}
              {filteredArtifacts.length === 0 && <div className="text-gray-600 text-xs text-center py-4">无匹配宝物</div>}
            </div>
          )}
        </div>
      </div>
    );
  }

  // === 列表模式 ===
  return (
    <div className="min-h-screen bg-[#1a1a2e] pb-4">
      <TopNav title="我的队伍（阵容）" />
      <div className="pt-14 px-4">
        <div className="mt-4 mb-6">
          <button onClick={handleCreate} className="w-full py-4 bg-gradient-to-r from-amber-600 to-amber-500 text-white rounded-xl font-medium hover:from-amber-500 hover:to-amber-400 transition active:scale-95">
            + 新建队伍
          </button>
        </div>
        {teams.length === 0 ? (
          <div className="text-center text-gray-500 mt-12">
            <div className="text-4xl mb-3">📋</div><p>还没有队伍</p><p className="text-sm mt-1">创建队伍配置武将、战法、宝物和等级</p>
          </div>
        ) : (
          <div className="space-y-4">
            {teams.map((team, i) => (
              <div key={team.id} className="bg-[#16213e]/80 rounded-xl p-4 border border-gray-700/30 hover:border-gray-600 transition animate-emerge-up" style={{ animationDelay: `${i * 80}ms`, animationFillMode: 'both' }}>
                <div className="flex items-center justify-between mb-3">
                  <h3 className="text-white font-medium">队伍 {i + 1}</h3>
                  <div className="flex gap-2">
                    <button onClick={() => startEdit(team)} className="px-4 py-1.5 bg-amber-500/10 border border-amber-500/30 text-amber-400 rounded-lg text-xs font-medium hover:bg-amber-500/20 transition">编辑</button>
                    <button onClick={() => handleDelete(team.teamIndex)} className="px-3 py-1.5 bg-red-500/10 border border-red-500/30 text-red-400 rounded-lg text-xs hover:bg-red-500/20 transition">删除</button>
                  </div>
                </div>
                <div className="grid grid-cols-3 gap-2">
                  {(team.warriorIds || [-1, -1, -1]).map((wid: number, slot: number) => {
                    const warrior = getWarrior(wid);
                    return (
                      <div key={slot} className={`rounded-lg border p-2 flex flex-col items-center ${
                        warrior ? 'bg-gradient-to-b from-black/40 to-transparent border-gray-600' : 'border-dashed border-gray-700 bg-[#0a0a1a]/50'
                      }`}>
                        <div className="text-gray-500 text-xs mb-1">{POSITION_NAMES[slot]}</div>
                        {warrior ? (
                          <>
                            <div className="text-white text-xs font-medium truncate w-full text-center">{warrior.name}</div>
                            <div className="text-gray-500 text-xs">{CAMP_MAP[warrior.camp as keyof typeof CAMP_MAP]}</div>
                          </>
                        ) : (
                          <div className="text-gray-600 text-xs">空位</div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
