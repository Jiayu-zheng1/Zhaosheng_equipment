import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@/lib/auth/config';
import db from '@/lib/db';
import { lineupGroups, lineupGroupMembers, lineups } from '@/lib/db/schema';
import { eq } from 'drizzle-orm';

/**
 * GET /api/lineups/groups - 获取阵容分组列表
 */
export async function GET() {
  try {
    const session = await auth();
    if (!session?.user?.id) return NextResponse.json({ error: '未登录' }, { status: 401 });

    const groups = db.select().from(lineupGroups)
      .where(eq(lineupGroups.userId, session.user.id))
      .all();

    // 注入每个分组的阵容列表
    const enriched = groups.map((g) => {
      const members = db.select().from(lineupGroupMembers)
        .where(eq(lineupGroupMembers.groupGid, g.gid))
        .all();
      const groupLineups = members.map((m) =>
        db.select().from(lineups).where(eq(lineups.id, m.lineupId)).get()
      ).filter(Boolean);
      return { ...g, lineups: groupLineups };
    });

    return NextResponse.json({ data: enriched });
  } catch (err) {
    return NextResponse.json({ error: '查询失败' }, { status: 500 });
  }
}

/**
 * POST /api/lineups/groups - 创建分组
 */
export async function POST(request: NextRequest) {
  try {
    const session = await auth();
    if (!session?.user?.id) return NextResponse.json({ error: '未登录' }, { status: 401 });

    const body = await request.json();
    const { groupName, groupDescribe, groupColor } = body;

    if (!groupName) return NextResponse.json({ error: '分组名称不能为空' }, { status: 400 });

    const gid = Date.now().toString(36) + Math.floor(Math.random() * 9999999).toString(36);
    db.insert(lineupGroups).values({
      gid,
      userId: session.user.id,
      groupName,
      groupDescribe: groupDescribe || '',
      groupColor: groupColor || 'cyan',
      inScoredGroup: true,
    }).run();

    return NextResponse.json({ success: true, data: { gid } }, { status: 201 });
  } catch (err) {
    return NextResponse.json({ error: '创建失败' }, { status: 500 });
  }
}

/**
 * DELETE /api/lineups/groups?gid=xxx - 删除分组
 */
export async function DELETE(request: NextRequest) {
  try {
    const session = await auth();
    if (!session?.user?.id) return NextResponse.json({ error: '未登录' }, { status: 401 });

    const { searchParams } = new URL(request.url);
    const gid = searchParams.get('gid');
    if (!gid) return NextResponse.json({ error: '缺少 gid' }, { status: 400 });

    db.delete(lineupGroupMembers).where(eq(lineupGroupMembers.groupGid, gid)).run();
    db.delete(lineupGroups).where(eq(lineupGroups.gid, gid)).run();

    return NextResponse.json({ success: true });
  } catch (err) {
    return NextResponse.json({ error: '删除失败' }, { status: 500 });
  }
}
