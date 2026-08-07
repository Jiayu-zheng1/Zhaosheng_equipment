import { NextResponse } from 'next/server';
import db from '@/lib/db';
import { warriorsBase, tacticsBase, camps } from '@/lib/db/schema';
import { eq } from 'drizzle-orm';

/**
 * GET /api/game-data/warriors/[id]
 * 获取单个武将的完整信息（含天生战法）
 */
export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const warriorId = parseInt(id);

    if (isNaN(warriorId)) {
      return NextResponse.json({ error: '无效的武将ID' }, { status: 400 });
    }

    const warrior = db
      .select()
      .from(warriorsBase)
      .where(eq(warriorsBase.id, warriorId))
      .get();

    if (!warrior) {
      return NextResponse.json({ error: '武将不存在' }, { status: 404 });
    }

    // 查询天生战法
    let innateTactic = null;
    if (warrior.innateTacticId) {
      innateTactic = db
        .select()
        .from(tacticsBase)
        .where(eq(tacticsBase.id, warrior.innateTacticId))
        .get();
    }

    // 查询阵营信息
    const campInfo = db
      .select()
      .from(camps)
      .where(eq(camps.id, warrior.camp))
      .get();

    return NextResponse.json({
      data: {
        ...warrior,
        skinImages: JSON.parse(warrior.skinImages || '[]'),
        innateTactic: innateTactic || null,
        campName: campInfo?.name || warrior.camp,
      },
    });
  } catch (error) {
    console.error('查询武将详情失败:', error);
    return NextResponse.json({ error: '查询失败' }, { status: 500 });
  }
}
