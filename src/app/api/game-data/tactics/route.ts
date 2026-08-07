import { NextRequest, NextResponse } from 'next/server';
import db from '@/lib/db';
import { tacticsBase } from '@/lib/db/schema';
import { eq, like, and } from 'drizzle-orm';

/**
 * GET /api/game-data/tactics
 * 查询战法列表
 *
 * 查询参数:
 *   type?     - 类型筛选 (command/active/combo/passive)
 *   quality?  - 品质筛选 (S/A/B/C)
 *   search?   - 名称搜索
 */
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const type = searchParams.get('type');
    const quality = searchParams.get('quality');
    const search = searchParams.get('search');

    const conditions = [];

    if (type) {
      conditions.push(eq(tacticsBase.type, type));
    }

    if (quality) {
      conditions.push(eq(tacticsBase.quality, quality));
    }

    if (search) {
      conditions.push(like(tacticsBase.name, `%${search}%`));
    }

    const whereClause = conditions.length > 0 ? and(...conditions) : undefined;

    const tactics = db
      .select()
      .from(tacticsBase)
      .where(whereClause)
      .all();

    // 按品质排序 S > A > B > C
    const qualityOrder: Record<string, number> = { S: 0, A: 1, B: 2, C: 3 };
    tactics.sort((a, b) => {
      const qDiff = (qualityOrder[a.quality] || 0) - (qualityOrder[b.quality] || 0);
      if (qDiff !== 0) return qDiff;
      return a.id - b.id;
    });

    // 按类型分组
    const grouped: Record<string, typeof tactics> = {
      command: [],
      active: [],
      combo: [],
      passive: [],
    };

    for (const t of tactics) {
      if (grouped[t.type]) {
        grouped[t.type].push(t);
      }
    }

    return NextResponse.json({
      data: tactics,
      grouped,
      meta: { total: tactics.length },
    });
  } catch (error) {
    console.error('查询战法失败:', error);
    return NextResponse.json({ error: '查询失败' }, { status: 500 });
  }
}
