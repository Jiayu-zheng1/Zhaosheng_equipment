import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@/lib/auth/config';
import db from '@/lib/db';
import { teams, userWarriors, warriorsBase } from '@/lib/db/schema';
import { eq, and } from 'drizzle-orm';
import { randomUUID } from 'crypto';

/**
 * GET /api/users/[userId]/teams
 * 获取用户的队伍列表
 */
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ userId: string }> }
) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ error: '未登录' }, { status: 401 });
    }

    const { userId } = await params;

    const rows = db
      .select()
      .from(teams)
      .where(eq(teams.userId, userId))
      .all();

    // 按 teamIndex 分组
    const teamMap = new Map<number, typeof rows>();
    for (const row of rows) {
      if (!teamMap.has(row.teamIndex)) {
        teamMap.set(row.teamIndex, []);
      }
      teamMap.get(row.teamIndex)!.push(row);
    }

    // 构建队伍数据
    const result = Array.from(teamMap.entries()).map(([index, slots]) => ({
      teamIndex: index,
      warriorIds: JSON.parse(slots[0]?.warriorBaseIds || '[-1,-1,-1]'),
      id: slots[0]?.id || '',
      createdAt: slots[0]?.createdAt || '',
    }));

    return NextResponse.json({ data: result, meta: { total: result.length } });
  } catch (error) {
    console.error('获取队伍失败:', error);
    return NextResponse.json({ error: '查询失败' }, { status: 500 });
  }
}

/**
 * POST /api/users/[userId]/teams
 * 创建/保存队伍
 * Body: { warriorIds: [id1, id2, id3] }
 */
export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ userId: string }> }
) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ error: '未登录' }, { status: 401 });
    }

    const { userId } = await params;
    const body = await request.json();
    const warriorIds = body.warriorIds || body.warriorBaseIds;

    if (!Array.isArray(warriorIds) || warriorIds.length !== 3) {
      return NextResponse.json({ error: '需要3个武将槽位' }, { status: 400 });
    }

    // 获取当前最大 teamIndex
    const allTeams = db
      .select()
      .from(teams)
      .where(eq(teams.userId, userId))
      .all();

    const maxIndex = allTeams.reduce((max, t) => Math.max(max, t.teamIndex), -1);
    const teamIndex = maxIndex + 1;
    const id = randomUUID();

    for (let slot = 0; slot < 3; slot++) {
      db.insert(teams).values({
        id: randomUUID(),
        userId,
        slotOrder: slot,
        teamIndex,
        warriorBaseIds: JSON.stringify(warriorIds),
      }).run();
    }

    return NextResponse.json({
      success: true,
      data: { id, teamIndex, warriorIds },
    }, { status: 201 });
  } catch (error) {
    console.error('创建队伍失败:', error);
    return NextResponse.json({ error: '创建失败' }, { status: 500 });
  }
}

/**
 * PUT /api/users/[userId]/teams
 * 更新队伍配置
 * Body: { id, warriorIds: [id1, id2, id3] }
 */
export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ userId: string }> }
) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ error: '未登录' }, { status: 401 });
    }

    const { userId } = await params;
    const body = await request.json();
    const { id, warriorIds } = body;

    if (!id || !Array.isArray(warriorIds)) {
      return NextResponse.json({ error: '无效的数据' }, { status: 400 });
    }

    const team = db
      .select()
      .from(teams)
      .where(eq(teams.id, id))
      .get();

    if (!team || team.userId !== userId) {
      return NextResponse.json({ error: '队伍不存在' }, { status: 404 });
    }

    // 更新该 teamIndex 下所有 slot
    db.update(teams)
      .set({
        warriorBaseIds: JSON.stringify(warriorIds),
        updatedAt: new Date().toISOString(),
      })
      .where(eq(teams.id, id))
      .run();

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('更新队伍失败:', error);
    return NextResponse.json({ error: '更新失败' }, { status: 500 });
  }
}

/**
 * DELETE /api/users/[userId]/teams?teamIndex=N
 */
export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ userId: string }> }
) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ error: '未登录' }, { status: 401 });
    }

    const { userId } = await params;
    const { searchParams } = new URL(request.url);
    const teamIndex = parseInt(searchParams.get('teamIndex') || '');

    if (isNaN(teamIndex)) {
      return NextResponse.json({ error: '缺少 teamIndex' }, { status: 400 });
    }

    db.delete(teams)
      .where(and(eq(teams.userId, userId), eq(teams.teamIndex, teamIndex)))
      .run();

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('删除队伍失败:', error);
    return NextResponse.json({ error: '删除失败' }, { status: 500 });
  }
}
