import { NextRequest, NextResponse } from 'next/server';
import db from '@/lib/db';
import { artifactsBase } from '@/lib/db/schema';
import { like } from 'drizzle-orm';

/**
 * GET /api/game-data/artifacts
 * 查询宝物列表
 */
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const search = searchParams.get('search');
    const type = searchParams.get('type');

    // 使用条件构建 where
    const artifacts = db
      .select()
      .from(artifactsBase)
      .where(
        search ? like(artifactsBase.name, `%${search}%`) : undefined
      )
      .all();

    // 解析 JSON 字段
    const parsed = artifacts.map((a) => ({
      ...a,
      baseEffArr: JSON.parse(a.baseEffArr || '[]'),
      forgeEffArr: JSON.parse(a.forgeEffArr || '[]'),
    }));

    // 按类型筛选（在JS层做）
    const filtered = type
      ? parsed.filter((a) => a.type === type)
      : parsed;

    return NextResponse.json({
      data: filtered,
      meta: { total: filtered.length },
    });
  } catch (error) {
    console.error('查询宝物失败:', error);
    return NextResponse.json({ error: '查询失败' }, { status: 500 });
  }
}
