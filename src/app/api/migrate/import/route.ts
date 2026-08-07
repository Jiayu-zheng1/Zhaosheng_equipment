import { NextResponse } from 'next/server';
import { auth } from '@/lib/auth/config';
import db from '@/lib/db';
import { userWarriors, userTactics, teams } from '@/lib/db/schema';
import { randomUUID } from 'crypto';

/**
 * POST /api/migrate/import
 * 从旧版 localStorage 数据迁移
 *
 * Body: { app: {...}, battle: {...}, setting: {...} }
 * 旧版 localStorage key: "AssistingBorder App", "_BATTLE", "_BATTLE_SETTING"
 */
export async function POST(request: Request) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ error: '未登录' }, { status: 401 });
    }

    const body = await request.json();
    const { app } = body;

    if (!app) {
      return NextResponse.json({ error: '缺少 app 数据' }, { status: 400 });
    }

    const userId = session.user.id;
    let importedWarriors = 0;
    let importedTactics = 0;
    let importedTeams = 0;

    // 解析旧数据结构
    // app = { currentUserId, userList: [{ id, name, warriorStorage, tacticsStorage, teamStorage, artifacts }] }

    const userList = app.userList || [];
    const oldUser = userList[0]; // 取第一个用户的数据

    if (!oldUser) {
      return NextResponse.json({ error: '旧数据中没有用户记录' }, { status: 400 });
    }

    // 导入武将数据
    if (Array.isArray(oldUser.warriorStorage)) {
      for (const w of oldUser.warriorStorage) {
        if (!w.id) continue;
        try {
          // eslint-disable-next-line @typescript-eslint/no-explicit-any
          (db.insert(userWarriors) as any).values({
            id: randomUUID(),
            userId,
            warriorBaseId: w.id,
            level: w.level || 1,
            red: w.red || 0,
            isUp: Boolean(w.isUp),
            isUpWork: Boolean(w.isUpWork),
            isUpArms: Boolean(w.isUpArms),
            choseUpArmsIdx: w.choseUpArmsIdx || 0,
            choseArmsCharacterIdx: JSON.stringify(w.choseArmsCharacterIdx || [0, 1]),
            skinChoseIdx: w.skinChoseIdx || 0,
            cardBorderIdx: w.cardBorderIdx || 0,
            proficiencyAchiv: w.proficiency?.achiv || 0,
            plusAd: w.plus?.ad || 0,
            plusDe: w.plus?.de || 0,
            plusTact: w.plus?.tact || 0,
            plusSpeed: w.plus?.speed || 0,
            plusDemolition: w.plus?.demolition || 0,
            tacticsConfig: JSON.stringify(w.tacticsConfig || []),
            artifactId: w.artifact?.id || null,
            artifactEffQualityIdx: w.artifact?.effQualityIdx ?? null,
            artifactForgeChoseIdx: w.artifact?.forgeChoseIdx ?? null,
          }).run();
          importedWarriors++;
        } catch {
          // 跳过已存在的武将
        }
      }
    }

    // 导入战法数据
    if (Array.isArray(oldUser.tacticsStorage)) {
      for (const t of oldUser.tacticsStorage) {
        if (!t.id) continue;
        try {
          db.insert(userTactics).values({
            id: randomUUID(),
            userId,
            tacticsBaseId: t.id,
            isLoaded: t.isload || 0,
            sign: t.sign || null,
          }).run();
          importedTactics++;
        } catch {
          // 跳过重复
        }
      }
    }

    // 导入队伍数据
    if (Array.isArray(oldUser.teamStorage)) {
      for (let i = 0; i < oldUser.teamStorage.length; i++) {
        const team = oldUser.teamStorage[i];
        if (!Array.isArray(team)) continue;
        // team 是 [id1, id2, id3] 格式
        for (let slot = 0; slot < 3; slot++) {
          db.insert(teams).values({
            id: randomUUID(),
            userId,
            slotOrder: slot,
            teamIndex: i,
            warriorBaseIds: JSON.stringify(team),
          }).run();
        }
        importedTeams++;
      }
    }

    return NextResponse.json({
      success: true,
      data: {
        importedWarriors,
        importedTactics,
        importedTeams,
      },
      message: `成功导入 ${importedWarriors} 个武将、${importedTactics} 个战法、${importedTeams} 个队伍`,
    });
  } catch (error) {
    console.error('数据迁移失败:', error);
    return NextResponse.json({ error: '数据迁移失败' }, { status: 500 });
  }
}
