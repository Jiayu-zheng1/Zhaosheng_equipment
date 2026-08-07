import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@/lib/auth/config';
import db from '@/lib/db';
import { lineups, lineupGroups, lineupGroupMembers } from '@/lib/db/schema';
import { eq } from 'drizzle-orm';
import { randomUUID } from 'crypto';

/**
 * GET /api/lineups - 获取阵容列表
 */
export async function GET(request: NextRequest) {
  try {
    const session = await auth();
    if (!session?.user?.id) return NextResponse.json({ error: '未登录' }, { status: 401 });

    const lineupsData = db.select().from(lineups)
      .where(eq(lineups.userId, session.user.id))
      .all();

    return NextResponse.json({ data: lineupsData, meta: { total: lineupsData.length } });
  } catch (err) {
    return NextResponse.json({ error: '查询失败' }, { status: 500 });
  }
}

/**
 * POST /api/lineups - 创建阵容
 */
export async function POST(request: NextRequest) {
  try {
    const session = await auth();
    if (!session?.user?.id) return NextResponse.json({ error: '未登录' }, { status: 401 });

    const body = await request.json();
    const { lineupName, describe, configJson } = body;

    if (!lineupName) return NextResponse.json({ error: '阵容名称不能为空' }, { status: 400 });

    const id = randomUUID();
    db.insert(lineups).values({
      id,
      userId: session.user.id,
      lineupName,
      describe: describe || '',
      configJson: configJson || '{}',
    }).run();

    return NextResponse.json({ success: true, data: { id } }, { status: 201 });
  } catch (err) {
    return NextResponse.json({ error: '创建失败' }, { status: 500 });
  }
}

/**
 * PUT /api/lineups/[lineupId] - 更新阵容
 */
export async function PUT(request: NextRequest) {
  try {
    const session = await auth();
    if (!session?.user?.id) return NextResponse.json({ error: '未登录' }, { status: 401 });

    const { searchParams } = new URL(request.url);
    const lineupId = searchParams.get('id');
    if (!lineupId) return NextResponse.json({ error: '缺少 lineupId' }, { status: 400 });

    const body = await request.json();

    db.update(lineups)
      .set({
        lineupName: body.lineupName,
        describe: body.describe,
        configJson: body.configJson,
        updatedAt: new Date().toISOString(),
      })
      .where(eq(lineups.id, lineupId))
      .run();

    return NextResponse.json({ success: true });
  } catch (err) {
    return NextResponse.json({ error: '更新失败' }, { status: 500 });
  }
}

/**
 * DELETE /api/lineups?id=xxx - 删除阵容
 */
export async function DELETE(request: NextRequest) {
  try {
    const session = await auth();
    if (!session?.user?.id) return NextResponse.json({ error: '未登录' }, { status: 401 });

    const { searchParams } = new URL(request.url);
    const lineupId = searchParams.get('id');
    if (!lineupId) return NextResponse.json({ error: '缺少 lineupId' }, { status: 400 });

    db.delete(lineupGroupMembers).where(eq(lineupGroupMembers.lineupId, lineupId)).run();
    db.delete(lineups).where(eq(lineups.id, lineupId)).run();

    return NextResponse.json({ success: true });
  } catch (err) {
    return NextResponse.json({ error: '删除失败' }, { status: 500 });
  }
}
