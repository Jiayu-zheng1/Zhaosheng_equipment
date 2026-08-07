import { NextRequest, NextResponse } from 'next/server';
import db from '@/lib/db';
import { warriorsBase, camps, armsTypes } from '@/lib/db/schema';
import { eq, like, and } from 'drizzle-orm';

/**
 * GET /api/game-data/warriors
 * 查询武将列表，支持筛选
 *
 * 查询参数:
 *   camp?    - 阵营筛选 (wei/shu/wu/qun/han/jin)
 *   arms?    - 兵种筛选
 *   search?  - 名称搜索
 *   limit?   - 返回数量限制 (默认200)
 *   offset?  - 分页偏移
 */
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const camp = searchParams.get('camp');
    const arms = searchParams.get('arms');
    const search = searchParams.get('search');
    const limit = Math.min(parseInt(searchParams.get('limit') || '200'), 500);
    const offset = parseInt(searchParams.get('offset') || '0');

    // 构建查询条件
    const conditions = [];

    if (camp) {
      conditions.push(eq(warriorsBase.camp, camp));
    }

    if (arms) {
      conditions.push(eq(warriorsBase.arms, arms));
    }

    if (search) {
      conditions.push(like(warriorsBase.name, `%${search}%`));
    }

    const whereClause = conditions.length > 0 ? and(...conditions) : undefined;

    // 查询武将
    const warriors = db
      .select()
      .from(warriorsBase)
      .where(whereClause)
      .limit(limit)
      .offset(offset)
      .all();

    // 查询总数
    const countResult = db
      .select()
      .from(warriorsBase)
      .where(whereClause)
      .all();

    return NextResponse.json({
      data: warriors.map((w) => ({
        ...w,
        skinImages: JSON.parse(w.skinImages || '[]'),
      })),
      meta: {
        total: countResult.length,
        limit,
        offset,
      },
    });
  } catch (error) {
    console.error('查询武将失败:', error);
    return NextResponse.json({ error: '查询失败' }, { status: 500 });
  }
}
