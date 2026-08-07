'use client';

import { useState, useEffect, useMemo } from 'react';
import TopNav from '@/components/layout/TopNav';
import WarriorCard from '@/components/warriors/WarriorCard';

const CAMP_LIST = [
  { id: '', name: '全部' },
  { id: 'shu', name: '蜀' },
  { id: 'wei', name: '魏' },
  { id: 'wu', name: '吴' },
  { id: 'qun', name: '群' },
  { id: 'han', name: '汉' },
  { id: 'jin', name: '晋' },
];

const ARMS_LIST = [
  { id: '', name: '全部' },
  { id: '步', name: '步兵' },
  { id: '骑', name: '骑兵' },
  { id: '弓', name: '弓兵' },
  { id: '器械', name: '器械' },
];

interface Warrior {
  id: number;
  name: string;
  camp: string;
  arms: string;
  cost: number;
  attrAd: number;
  attrDe: number;
  attrTact: number;
  attrSpeed: number;
  attrDemolition: number;
  imgBody: string;
  imgPreview: string;
}

export default function MyWarriorsPage() {
  const [warriors, setWarriors] = useState<Warrior[]>([]);
  const [loading, setLoading] = useState(true);
  const [campFilter, setCampFilter] = useState('');
  const [armsFilter, setArmsFilter] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [showFilter, setShowFilter] = useState(false);

  useEffect(() => {
    fetchWarriors();
  }, [campFilter, armsFilter]);

  const fetchWarriors = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (campFilter) params.set('camp', campFilter);
      if (armsFilter) params.set('arms', armsFilter);
      if (searchQuery) params.set('search', searchQuery);

      const res = await fetch(`/api/game-data/warriors?${params}`);
      const json = await res.json();
      setWarriors(json.data || []);
    } catch (err) {
      console.error('加载武将失败:', err);
    } finally {
      setLoading(false);
    }
  };

  // 前端搜索结果
  const filteredWarriors = useMemo(() => {
    if (!searchQuery.trim()) return warriors;
    return warriors.filter((w) =>
      w.name.includes(searchQuery.trim())
    );
  }, [warriors, searchQuery]);

  const handleSearch = () => {
    fetchWarriors();
    setShowFilter(false);
  };

  return (
    <div className="min-h-screen bg-[#1a1a2e] pb-4">
      <TopNav title="我的武将" />

      {/* 搜索栏 */}
      <div className="px-4 pt-14">
        <div className="flex gap-2 mb-3">
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
            placeholder="搜索武将..."
            className="flex-1 px-4 py-2 bg-[#0f3460]/50 border border-gray-700 rounded-lg text-white text-sm placeholder-gray-500 focus:outline-none focus:border-amber-500"
          />
          <button
            onClick={() => setShowFilter(!showFilter)}
            className={`px-4 py-2 rounded-lg text-sm border transition ${
              showFilter || campFilter || armsFilter
                ? 'border-amber-500 text-amber-400 bg-amber-500/10'
                : 'border-gray-700 text-gray-400 bg-[#0f3460]/50'
            }`}
          >
            筛选 {(campFilter || armsFilter) && '●'}
          </button>
        </div>

        {/* 筛选面板 */}
        {showFilter && (
          <div className="bg-[#16213e] rounded-lg p-4 mb-3 border border-gray-700/50 animate-fade-in">
            {/* 阵营 */}
            <div className="mb-3">
              <div className="text-gray-400 text-xs mb-2">阵营</div>
              <div className="flex flex-wrap gap-2">
                {CAMP_LIST.map((camp) => (
                  <button
                    key={camp.id}
                    onClick={() => setCampFilter(camp.id)}
                    className={`px-3 py-1 rounded text-sm transition ${
                      campFilter === camp.id
                        ? 'bg-amber-500/20 text-amber-400 border border-amber-500/50'
                        : 'bg-[#0f3460]/30 text-gray-400 border border-gray-700/50 hover:text-white'
                    }`}
                  >
                    {camp.name}
                  </button>
                ))}
              </div>
            </div>

            {/* 兵种 */}
            <div>
              <div className="text-gray-400 text-xs mb-2">兵种</div>
              <div className="flex flex-wrap gap-2">
                {ARMS_LIST.map((arms) => (
                  <button
                    key={arms.id}
                    onClick={() => setArmsFilter(arms.id)}
                    className={`px-3 py-1 rounded text-sm transition ${
                      armsFilter === arms.id
                        ? 'bg-amber-500/20 text-amber-400 border border-amber-500/50'
                        : 'bg-[#0f3460]/30 text-gray-400 border border-gray-700/50 hover:text-white'
                    }`}
                  >
                    {arms.name}
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>

      {/* 武将列表 */}
      {loading ? (
        <div className="flex items-center justify-center h-64">
          <div className="text-gray-400 animate-pulse">加载中...</div>
        </div>
      ) : filteredWarriors.length === 0 ? (
        <div className="flex items-center justify-center h-64">
          <div className="text-gray-500">无匹配武将</div>
        </div>
      ) : (
        <div className="px-4">
          <div className="text-gray-400 text-xs mb-2">
            共 {filteredWarriors.length} 个武将
          </div>
          <div className="grid grid-cols-3 sm:grid-cols-4 gap-3">
            {filteredWarriors.map((warrior, index) => (
              <div
                key={warrior.id}
                className="animate-emerge-up"
                style={{ animationDelay: `${index * 30}ms`, animationFillMode: 'both' }}
              >
                <WarriorCard warrior={warrior} />
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
