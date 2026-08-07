import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@/lib/auth/config';
import db from '@/lib/db';
import { userWarriors, warriorsBase } from '@/lib/db/schema';
import { eq, and } from 'drizzle-orm';
import { randomUUID } from 'crypto';

/**
 * GET /api/users/[userId]/warriors
 * 获取用户拥有的武将列表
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

    // 查询用户武将 + 联表获取基础数据
    const rows = db
      .select()
      .from(userWarriors)
      .where(eq(userWarriors.userId, userId))
      .all();

    // 联表查询每个武将的基础信息
    const enriched = rows.map((uw) => {
      const base = db
        .select()
        .from(warriorsBase)
        .where(eq(warriorsBase.id, uw.warriorBaseId))
        .get();

      return {
        id: uw.id,
        warriorBaseId: uw.warriorBaseId,
        level: uw.level,
        red: uw.red,
        isUp: Boolean(uw.isUp),
        isUpArms: Boolean(uw.isUpArms),
        isUpWork: Boolean(uw.isUpWork),
        plusAd: uw.plusAd,
        plusDe: uw.plusDe,
        plusTact: uw.plusTact,
        plusSpeed: uw.plusSpeed,
        plusDemolition: uw.plusDemolition,
        proficiencyAchiv: uw.proficiencyAchiv,
        skinChoseIdx: uw.skinChoseIdx,
        cardBorderIdx: uw.cardBorderIdx,
        tacticsConfig: JSON.parse(uw.tacticsConfig || '[]'),
        artifactId: uw.artifactId,
        artifactEffQualityIdx: uw.artifactEffQualityIdx,
        artifactForgeChoseIdx: uw.artifactForgeChoseIdx,
        base: base || null,
        createdAt: uw.createdAt,
        updatedAt: uw.updatedAt,
      };
    });

    return NextResponse.json({ data: enriched, meta: { total: enriched.length } });
  } catch (error) {
    console.error('获取用户武将失败:', error);
    return NextResponse.json({ error: '查询失败' }, { status: 500 });
  }
}

/**
 * POST /api/users/[userId]/warriors
 * 添加用户拥有的武将
 * Body: { warriorBaseId, level?, red?, plusAd?, ... }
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
    const { warriorBaseId } = body;

    if (!warriorBaseId) {
      return NextResponse.json({ error: '缺少 warriorBaseId' }, { status: 400 });
    }

    // 检查是否已存在
    const existing = db
      .select()
      .from(userWarriors)
      .where(and(eq(userWarriors.userId, userId), eq(userWarriors.warriorBaseId, warriorBaseId)))
      .get();

    if (existing) {
      return NextResponse.json({ error: '该武将已在列表中' }, { status: 409 });
    }

    const id = randomUUID();
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    ;(db.insert(userWarriors) as any).values({
      id,
      userId,
      warriorBaseId,
      level: body.level || 1,
      red: body.red || 0,
      plusAd: body.plusAd || 0,
      plusDe: body.plusDe || 0,
      plusTact: body.plusTact || 0,
      plusSpeed: body.plusSpeed || 0,
      plusDemolition: body.plusDemolition || 0,
      isUp: Boolean(body.isUp),
      isUpArms: Boolean(body.isUpArms),
      isUpWork: Boolean(body.isUpWork),
      tacticsConfig: JSON.stringify(body.tacticsConfig || []),
    }).run();

    return NextResponse.json({
      success: true,
      data: { id, warriorBaseId },
    }, { status: 201 });
  } catch (error) {
    console.error('添加用户武将失败:', error);
    return NextResponse.json({ error: '添加失败' }, { status: 500 });
  }
}

/**
 * PUT /api/users/[userId]/warriors
 * 批量更新用户武将（保存加点、等级等）
 * Body: { warriors: [{ id, level, red, plusAd, ... }] }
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
    const { warriors } = body;

    if (!Array.isArray(warriors)) {
      return NextResponse.json({ error: '无效的数据格式' }, { status: 400 });
    }

    for (const w of warriors) {
      if (!w.id) continue;

      db.update(userWarriors)
        .set({
          level: w.level,
          red: w.red,
          plusAd: w.plusAd,
          plusDe: w.plusDe,
          plusTact: w.plusTact,
          plusSpeed: w.plusSpeed,
          plusDemolition: w.plusDemolition,
          isUp: Boolean(w.isUp),
          isUpArms: Boolean(w.isUpArms),
          isUpWork: Boolean(w.isUpWork),
          tacticsConfig: JSON.stringify(w.tacticsConfig || []),
          artifactId: w.artifactId || null,
          artifactEffQualityIdx: w.artifactEffQualityIdx ?? null,
          artifactForgeChoseIdx: w.artifactForgeChoseIdx ?? null,
          updatedAt: new Date().toISOString(),
        })
        .where(eq(userWarriors.id, w.id))
        .run();
    }

    return NextResponse.json({ success: true, updated: warriors.length });
  } catch (error) {
    console.error('更新武将失败:', error);
    return NextResponse.json({ error: '更新失败' }, { status: 500 });
  }
}
