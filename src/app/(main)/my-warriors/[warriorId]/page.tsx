'use client';

import { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import TopNav from '@/components/layout/TopNav';
import { CAMP_MAP } from '@/types';

interface WarriorDetail {
  id: number;
  name: string;
  camp: string;
  campName: string;
  arms: string;
  cost: number;
  gender: string;
  sign: string;
  attrAd: number;
  attrDe: number;
  attrTact: number;
  attrSpeed: number;
  attrDemolition: number;
  growAd: number;
  growDe: number;
  growTact: number;
  growSpeed: number;
  growDemolition: number;
  imgBody: string;
  imgPreview: string;
  skinImages: string[];
  innateTacticId: number;
  innateTactic: {
    id: number;
    name: string;
    type: string;
    quality: string;
    description: string;
  } | null;
}

const ATTR_LABELS: Record<string, string> = {
  ad: '攻击',
  de: '防御',
  tact: '谋略',
  speed: '速度',
  demolition: '攻城',
};

export default function WarriorDetailPage() {
  const params = useParams();
  const router = useRouter();
  const warriorId = params.warriorId as string;
  const [warrior, setWarrior] = useState<WarriorDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'info' | 'tactics' | 'level'>('info');

  useEffect(() => {
    fetchWarriorDetail();
  }, [warriorId]);

  const fetchWarriorDetail = async () => {
    try {
      const res = await fetch(`/api/game-data/warriors/${warriorId}`);
      const json = await res.json();
      setWarrior(json.data);
    } catch (err) {
      console.error('加载武将详情失败:', err);
    } finally {
      setLoading(false);
    }
  };

  const calculateAttr = (base: number, grow: number, level: number) => {
    return Math.floor(base + grow * (level - 1));
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#1a1a2e] flex items-center justify-center">
        <div className="text-gray-400 animate-pulse">加载中...</div>
      </div>
    );
  }

  if (!warrior) {
    return (
      <div className="min-h-screen bg-[#1a1a2e] flex items-center justify-center">
        <div className="text-gray-400">武将不存在</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#1a1a2e] pb-20">
      <TopNav title={warrior.name} />

      <div className="pt-14">
        {/* 武将头图 */}
        <div className="relative mx-4 mt-4 rounded-xl overflow-hidden bg-gradient-to-b from-[#16213e] to-[#0a0a1a] aspect-[16/9]">
          {warrior.imgBody ? (
            <img
              src={`/img/${warrior.imgBody}`}
              alt={warrior.name}
              className="w-full h-full object-contain"
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center text-6xl text-gray-700">
              ?
            </div>
          )}

          {/* 营地标 */}
          <div className={`absolute top-3 right-3 px-3 py-1 rounded-full text-xs font-medium bg-black/60 text-white`}>
            {warrior.campName}
          </div>

          {/* 名称和基本信息 */}
          <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/90 to-transparent p-4">
            <div className="flex items-center gap-2">
              <h1 className="text-xl font-bold text-white">{warrior.name}</h1>
              {warrior.sign && (
                <span className="px-2 py-0.5 bg-amber-500/30 text-amber-400 text-xs rounded">
                  {warrior.sign}
                </span>
              )}
            </div>
            <div className="flex gap-3 text-sm text-gray-300 mt-1">
              <span>{warrior.arms}</span>
              <span>Cost {warrior.cost}</span>
              {warrior.gender && <span>{warrior.gender}</span>}
            </div>
          </div>
        </div>

        {/* Tab切换 */}
        <div className="flex border-b border-gray-700/50 mx-4 mt-4">
          {([
            ['info', '属性'],
            ['tactics', '战法'],
            ['level', '升级'],
          ] as const).map(([key, label]) => (
            <button
              key={key}
              onClick={() => setActiveTab(key)}
              className={`flex-1 py-3 text-sm font-medium transition border-b-2 ${
                activeTab === key
                  ? 'border-amber-500 text-amber-400'
                  : 'border-transparent text-gray-500 hover:text-gray-300'
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        {/* Tab内容 */}
        <div className="px-4 mt-4">
          {activeTab === 'info' && (
            <div className="space-y-3 animate-fade-in">
              <h3 className="text-white font-medium mb-3">基础属性 (1级)</h3>
              {Object.entries(ATTR_LABELS).map(([key, label]) => {
                const baseKey = `attr${key.charAt(0).toUpperCase() + key.slice(1)}` as keyof WarriorDetail;
                const growKey = `grow${key.charAt(0).toUpperCase() + key.slice(1)}` as keyof WarriorDetail;
                const baseVal = (warrior[baseKey] as number) || 0;
                const growVal = (warrior[growKey] as number) || 0;
                const at50 = calculateAttr(baseVal, growVal, 50);

                return (
                  <div key={key} className="bg-[#16213e]/80 rounded-lg p-3 border border-gray-700/30">
                    <div className="flex justify-between items-center">
                      <span className="text-gray-300 text-sm">{label}</span>
                      <div className="text-right">
                        <span className="text-white font-medium">{baseVal}</span>
                        <span className="text-green-400 text-sm ml-1">(+{growVal})</span>
                        <span className="text-gray-500 text-xs ml-2">→ 50级: {at50}</span>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {activeTab === 'tactics' && (
            <div className="space-y-3 animate-fade-in">
              <h3 className="text-white font-medium mb-3">天生战法</h3>
              {warrior.innateTactic ? (
                <div className="bg-[#16213e]/80 rounded-lg p-4 border border-gray-700/30">
                  <div className="flex items-center gap-2 mb-2">
                    <span className={`text-xs px-2 py-0.5 rounded ${
                      warrior.innateTactic.quality === 'S' ? 'bg-yellow-500/20 text-yellow-400' :
                      warrior.innateTactic.quality === 'A' ? 'bg-purple-500/20 text-purple-400' :
                      'bg-blue-500/20 text-blue-400'
                    }`}>
                      {warrior.innateTactic.quality}
                    </span>
                    <span className="text-white font-medium">{warrior.innateTactic.name}</span>
                    <span className="text-gray-400 text-xs">{warrior.innateTactic.type}</span>
                  </div>
                  <p className="text-gray-400 text-sm">{warrior.innateTactic.description}</p>
                </div>
              ) : (
                <div className="text-gray-500 text-sm">无天生战法</div>
              )}

              <h3 className="text-white font-medium mt-6 mb-3">可学习战法 (2个槽位)</h3>
              <div className="grid grid-cols-2 gap-3">
                <button
                  onClick={() => router.push(`/my-warriors/${warriorId}/tactics`)}
                  className="bg-[#16213e]/80 rounded-lg p-4 border border-dashed border-gray-600 text-gray-500 hover:text-gray-300 hover:border-gray-400 transition text-sm"
                >
                  + 战法槽位1
                </button>
                <button
                  onClick={() => router.push(`/my-warriors/${warriorId}/tactics`)}
                  className="bg-[#16213e]/80 rounded-lg p-4 border border-dashed border-gray-600 text-gray-500 hover:text-gray-300 hover:border-gray-400 transition text-sm"
                >
                  + 战法槽位2
                </button>
              </div>

              <h3 className="text-white font-medium mt-6 mb-3">宝物</h3>
              <button
                onClick={() => router.push(`/my-warriors/${warriorId}/artifact`)}
                className="bg-[#16213e]/80 rounded-lg p-4 border border-dashed border-gray-600 text-gray-500 hover:text-gray-300 hover:border-gray-400 transition text-sm w-full text-left"
              >
                + 装备宝物
              </button>
            </div>
          )}

          {activeTab === 'level' && (
            <div className="space-y-3 animate-fade-in">
              <h3 className="text-white font-medium mb-3">等级与进阶</h3>
              <div className="bg-[#16213e]/80 rounded-lg p-4 border border-gray-700/30 space-y-4">
                <div>
                  <div className="flex justify-between text-sm mb-2">
                    <span className="text-gray-400">等级</span>
                    <span className="text-white">Lv.50</span>
                  </div>
                  <input
                    type="range"
                    min="1"
                    max="50"
                    defaultValue="50"
                    className="w-full accent-amber-500"
                  />
                </div>
                <div>
                  <div className="flex justify-between text-sm mb-2">
                    <span className="text-gray-400">红星</span>
                    <span className="text-white">0</span>
                  </div>
                  <input
                    type="range"
                    min="0"
                    max="5"
                    defaultValue="0"
                    className="w-full accent-amber-500"
                  />
                </div>
                <div className="text-gray-500 text-sm text-center pt-3 border-t border-gray-700/50">
                  加点、进阶、兵种特性配置功能即将开放
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
