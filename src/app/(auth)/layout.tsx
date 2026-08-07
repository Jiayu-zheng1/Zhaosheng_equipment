import Link from 'next/link';

export default function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-gradient-to-b from-[#1a1a2e] to-[#0f3460] p-4">
      {/* Logo/标题 */}
      <div className="mb-8 text-center animate-fade-in">
        <h1 className="text-3xl font-bold text-amber-400 mb-2">佐胜之具</h1>
        <p className="text-gray-400 text-sm">率土之滨 模拟助手</p>
      </div>

      {children}

      <p className="mt-8 text-gray-500 text-xs">
        武将数据、战法数据为游戏内收集，仅供参考
      </p>
    </div>
  );
}
