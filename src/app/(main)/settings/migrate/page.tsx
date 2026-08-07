'use client';

import { useState } from 'react';
import TopNav from '@/components/layout/TopNav';

export default function MigratePage() {
  const [jsonData, setJsonData] = useState('');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleImport = async () => {
    setError(null);
    setResult(null);

    if (!jsonData.trim()) {
      setError('请粘贴旧版数据');
      return;
    }

    try {
      // 验证JSON
      const parsed = JSON.parse(jsonData);
      if (!parsed.app && !parsed.App) {
        setError('数据格式不正确：缺少 app 字段。请确认已正确复制旧版 localStorage 数据');
        return;
      }

      setLoading(true);

      const res = await fetch('/api/migrate/import', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          app: parsed.app || parsed.App,
          battle: parsed.battle || parsed.Lineup,
          setting: parsed.setting || parsed.Setting,
        }),
      });

      const data = await res.json();

      if (res.ok) {
        setResult(data.message || '数据导入成功！');
        setJsonData('');
      } else {
        setError(data.error || '导入失败');
      }
    } catch (e) {
      setError('JSON 解析失败，请检查数据格式');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#1a1a2e] pb-4">
      <TopNav title="数据迁移" />

      <div className="pt-14 px-4 mt-4 space-y-4">
        {/* 说明 */}
        <div className="bg-[#16213e]/80 rounded-xl p-4 border border-gray-700/50 animate-fade-in">
          <h3 className="text-white font-medium mb-2">📦 从旧版本迁移数据</h3>
          <div className="text-gray-400 text-sm space-y-2">
            <p>如果你使用过旧版本（本地 HTML 应用），可以按以下步骤迁移数据：</p>
            <ol className="list-decimal list-inside space-y-1 text-xs">
              <li>在旧应用中打开浏览器开发者工具 (F12)</li>
              <li>进入 Console (控制台) 标签</li>
              <li>粘贴并运行以下脚本：</li>
            </ol>
            <pre className="bg-[#0a0a1a] p-3 rounded-lg text-xs text-green-400 mt-2 overflow-x-auto">
{`const data = {
  app: JSON.parse(localStorage.getItem("AssistingBorder App")),
  battle: JSON.parse(localStorage.getItem("AssistingBorder App_BATTLE")),
  setting: JSON.parse(localStorage.getItem("AssistingBorder App_BATTLE_SETTING"))
};
console.log(JSON.stringify(data));
// 复制控制台输出的完整JSON`}
            </pre>
            <ol className="list-decimal list-inside space-y-1 text-xs" start={4}>
              <li>复制输出的完整 JSON 数据</li>
              <li>粘贴到下方输入框中</li>
              <li>点击"开始迁移"</li>
            </ol>
          </div>
        </div>

        {/* 输入区 */}
        <div className="bg-[#16213e]/80 rounded-xl p-4 border border-gray-700/50">
          <label className="block text-white text-sm font-medium mb-3">
            📋 粘贴旧版数据
          </label>
          <textarea
            value={jsonData}
            onChange={(e) => setJsonData(e.target.value)}
            placeholder='{"app":{"currentUserId":...,"userList":[...]},...}'
            rows={10}
            className="w-full px-4 py-3 bg-[#0a0a1a] border border-gray-700 rounded-lg text-white text-sm placeholder-gray-600 focus:outline-none focus:border-amber-500 resize-none font-mono"
          />
        </div>

        {/* 操作按钮 */}
        <button
          onClick={handleImport}
          disabled={loading}
          className="w-full py-4 bg-gradient-to-r from-blue-600 to-blue-500 text-white rounded-xl font-medium transition active:scale-95 disabled:opacity-50"
        >
          {loading ? '迁移中...' : '📤 开始迁移'}
        </button>

        {/* 结果 */}
        {error && (
          <div className="bg-red-500/10 border border-red-500/30 rounded-xl p-4 text-red-400 text-sm">
            ❌ {error}
          </div>
        )}

        {result && (
          <div className="bg-green-500/10 border border-green-500/30 rounded-xl p-4 text-green-400 text-sm animate-fade-in">
            ✅ {result}
          </div>
        )}
      </div>
    </div>
  );
}
