'use client';

import { useState, useEffect } from 'react';
import TopNav from '@/components/layout/TopNav';

interface Tactic {
  id: number;
  name: string;
  type: string;
  quality: string;
  sign: string;
  odds: number;
  range: number;
  description: string;
}

const TYPE_NAMES: Record<string, string> = {
  command: '指挥',
  active: '主动',
  combo: '追击',
  passive: '被动',
};

const TYPE_COLORS: Record<string, string> = {
  command: 'border-l-green-500',
  active: 'border-l-red-500',
  combo: 'border-l-purple-500',
  passive: 'border-l-blue-500',
};

const QUALITY_COLORS: Record<string, string> = {
  S: 'text-yellow-400 bg-yellow-500/10',
  A: 'text-purple-400 bg-purple-500/10',
  B: 'text-blue-400 bg-blue-500/10',
  C: 'text-gray-400 bg-gray-500/10',
};

export default function MyInventoryPage() {
  const [tactics, setTactics] = useState<Tactic[]>([]);
  const [groupedTactics, setGroupedTactics] = useState<Record<string, Tactic[]>>({});
  const [loading, setLoading] = useState(true);
  const [filterType, setFilterType] = useState<string>('');
  const [filterQuality, setFilterQuality] = useState<string>('');
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    fetchTactics();
  }, []);

  const fetchTactics = async () => {
    try {
      const res = await fetch('/api/game-data/tactics');
      const json = await res.json();
      setTactics(json.data || []);
      setGroupedTactics(json.grouped || {});
    } catch (err) {
      console.error('加载战法失败:', err);
    } finally {
      setLoading(false);
    }
  };

  const filteredTactics = () => {
    let result = tactics;
    if (filterType) {
      result = result.filter((t) => t.type === filterType);
    }
    if (filterQuality) {
      result = result.filter((t) => t.quality === filterQuality);
    }
    if (searchQuery.trim()) {
      result = result.filter((t) => t.name.includes(searchQuery.trim()));
    }
    return result;
  };

  const displayTactics = filteredTactics();

  if (loading) {
    return (
      <div className="min-h-screen bg-[#1a1a2e]">
        <TopNav title="战法仓库" />
        <div className="flex items-center justify-center h-64 pt-14">
          <div className="text-gray-400 animate-pulse">加载中...</div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#1a1a2e] pb-4">
      <TopNav title="战法仓库" />

      <div className="pt-14 px-4">
        {/* 搜索 */}
        <div className="mb-3">
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="搜索战法..."
            className="w-full px-4 py-2 bg-[#0f3460]/50 border border-gray-700 rounded-lg text-white text-sm placeholder-gray-500 focus:outline-none focus:border-amber-500"
          />
        </div>

        {/* 类型筛选 */}
        <div className="flex flex-wrap gap-2 mb-3">
          {['', 'command', 'active', 'combo', 'passive'].map((type) => (
            <button
              key={type}
              onClick={() => setFilterType(type)}
              className={`px-3 py-1 rounded text-xs transition ${
                filterType === type
                  ? 'bg-amber-500/20 text-amber-400 border border-amber-500/50'
                  : 'bg-[#0f3460]/30 text-gray-400 border border-gray-700/50 hover:text-white'
              }`}
            >
              {type ? TYPE_NAMES[type] : '全部'}
            </button>
          ))}
        </div>

        {/* 品质筛选 */}
        <div className="flex flex-wrap gap-2 mb-4">
          {['', 'S', 'A', 'B', 'C'].map((quality) => (
            <button
              key={quality}
              onClick={() => setFilterQuality(quality)}
              className={`px-3 py-1 rounded text-xs transition ${
                filterQuality === quality
                  ? 'bg-amber-500/20 text-amber-400 border border-amber-500/50'
                  : 'bg-[#0f3460]/30 text-gray-400 border border-gray-700/50 hover:text-white'
              }`}
            >
              {quality || '全部品质'}
            </button>
          ))}
        </div>

        {/* 战法列表 */}
        <div className="text-gray-400 text-xs mb-2">
          共 {displayTactics.length} 个战法
        </div>

        <div className="space-y-2">
          {displayTactics.map((tactic, index) => (
            <div
              key={tactic.id}
              className={`bg-[#16213e]/80 rounded-lg p-3 border border-gray-700/30 border-l-4 ${TYPE_COLORS[tactic.type] || 'border-l-gray-600'} animate-emerge-up`}
              style={{ animationDelay: `${index * 20}ms`, animationFillMode: 'both' }}
            >
              <div className="flex items-center justify-between mb-1">
                <div className="flex items-center gap-2">
                  <span className="text-white font-medium text-sm">{tactic.name}</span>
                  {tactic.sign && (
                    <span className="text-xs text-amber-400">{tactic.sign}</span>
                  )}
                </div>
                <div className="flex items-center gap-2">
                  <span className={`text-xs px-1.5 py-0.5 rounded ${QUALITY_COLORS[tactic.quality] || ''}`}>
                    {tactic.quality}
                  </span>
                  <span className="text-gray-500 text-xs">{TYPE_NAMES[tactic.type] || tactic.type}</span>
                </div>
              </div>
              <div className="flex items-center gap-3 text-xs text-gray-500">
                {tactic.odds && <span>发动率 {tactic.odds}%</span>}
                {tactic.range && <span>距离 {tactic.range}</span>}
              </div>
              {tactic.description && (
                <div className="text-gray-400 text-xs mt-1 line-clamp-2">
                  {tactic.description}
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
