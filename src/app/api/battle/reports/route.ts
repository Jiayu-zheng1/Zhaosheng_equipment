import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@/lib/auth/config';
import db from '@/lib/db';
import { battleReports } from '@/lib/db/schema';
import { eq, desc } from 'drizzle-orm';
import { randomUUID } from 'crypto';

/**
 * GET /api/battle/reports - 获取战报历史
 */
export async function GET(request: NextRequest) {
  try {
    const session = await auth();
    if (!session?.user?.id) return NextResponse.json({ error: '未登录' }, { status: 401 });

    const { searchParams } = new URL(request.url);
    const limit = Math.min(parseInt(searchParams.get('limit') || '20'), 100);
    const offset = parseInt(searchParams.get('offset') || '0');

    const reports = db.select().from(battleReports)
      .where(eq(battleReports.userId, session.user.id))
      .orderBy(desc(battleReports.createdAt))
      .limit(limit)
      .offset(offset)
      .all();

    const total = db.select().from(battleReports)
      .where(eq(battleReports.userId, session.user.id))
      .all().length;

    const parsed = reports.map((r) => ({
      ...r,
      reportJson: JSON.parse(r.reportJson || '{}'),
    }));

    return NextResponse.json({ data: parsed, meta: { total, limit, offset } });
  } catch (err) {
    return NextResponse.json({ error: '查询失败' }, { status: 500 });
  }
}

/**
 * POST /api/battle/reports - 保存战报
 */
export async function POST(request: NextRequest) {
  try {
    const session = await auth();
    if (!session?.user?.id) return NextResponse.json({ error: '未登录' }, { status: 401 });

    const body = await request.json();
    const id = randomUUID();
    db.insert(battleReports).values({
      id,
      userId: session.user.id,
      attackerName: body.attackerName || '',
      defenderName: body.defenderName || '',
      reportJson: body.reportJson || '{}',
      rounds: body.rounds || 0,
      totalDamageA: body.totalDamageA || 0,
      totalDamageB: body.totalDamageB || 0,
      totalHealA: body.totalHealA || 0,
      totalHealB: body.totalHealB || 0,
      winner: body.winner || null,
    }).run();

    return NextResponse.json({ success: true, data: { id } }, { status: 201 });
  } catch (err) {
    return NextResponse.json({ error: '保存失败' }, { status: 500 });
  }
}
