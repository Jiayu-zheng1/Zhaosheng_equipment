'use client';

import { useRouter } from 'next/navigation';
import { CAMP_MAP } from '@/types';

interface WarriorCardProps {
  warrior: {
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
  };
  owned?: boolean;
}

const CAMP_GRADIENT: Record<string, string> = {
  wei: 'from-blue-950 to-blue-900',
  shu: 'from-green-950 to-green-900',
  wu: 'from-red-950 to-red-900',
  qun: 'from-gray-800 to-gray-700',
  han: 'from-purple-950 to-purple-900',
  jin: 'from-teal-950 to-teal-900',
};

export default function WarriorCard({ warrior, owned }: WarriorCardProps) {
  const router = useRouter();
  const campClass = CAMP_GRADIENT[warrior.camp] || CAMP_GRADIENT.qun;

  return (
    <button
      onClick={() => router.push(`/my-warriors/${warrior.id}`)}
      className={`relative w-full bg-gradient-to-br ${campClass} rounded-lg overflow-hidden border border-gray-700/50 transition active:scale-95 hover:brightness-110`}
    >
      {/* 武将图 */}
      <div className="aspect-[3/4] overflow-hidden">
        {warrior.imgBody ? (
          <img
            src={`/img/${warrior.imgBody}`}
            alt={warrior.name}
            className="w-full h-full object-cover"
            loading="lazy"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-4xl text-gray-600">
            ?
          </div>
        )}
      </div>

      {/* 底部信息栏 */}
      <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/90 via-black/60 to-transparent p-2">
        <div className="text-white font-medium text-sm truncate">{warrior.name}</div>
        <div className="flex items-center justify-between text-xs mt-0.5">
          <span className="text-gray-300">{CAMP_MAP[warrior.camp as keyof typeof CAMP_MAP] || warrior.camp}</span>
          <span className="text-gray-400">Cost {warrior.cost}</span>
        </div>
        <div className="text-gray-500 text-xs">{warrior.arms}</div>
      </div>

      {/* 未拥有的锁标记 */}
      {owned === false && (
        <div className="absolute inset-0 bg-black/50 flex items-center justify-center">
          <span className="text-gray-400 text-2xl">🔒</span>
        </div>
      )}
    </button>
  );
}
