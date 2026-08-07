import { db } from '@/lib/db';
import { users, userProfiles, battleSettings } from '@/lib/db/schema';
import { eq } from 'drizzle-orm';
import bcrypt from 'bcryptjs';
import { randomUUID } from 'crypto';
import { NextResponse } from 'next/server';

export async function POST(request: Request) {
  try {
    const { username, password } = await request.json();

    // 验证输入
    if (!username || !password) {
      return NextResponse.json({ error: '用户名和密码不能为空' }, { status: 400 });
    }

    if (username.length < 2 || username.length > 20) {
      return NextResponse.json({ error: '用户名长度需在2-20个字符之间' }, { status: 400 });
    }

    if (password.length < 6) {
      return NextResponse.json({ error: '密码长度不能少于6位' }, { status: 400 });
    }

    // 检查用户名是否已存在
    const existing = db.select().from(users).where(eq(users.username, username)).get();
    if (existing) {
      return NextResponse.json({ error: '用户名已存在' }, { status: 409 });
    }

    // 创建用户
    const userId = randomUUID();
    const passwordHash = await bcrypt.hash(password, 10);

    db.insert(users).values({
      id: userId,
      username,
      passwordHash,
    }).run();

    // 创建用户资料
    db.insert(userProfiles).values({
      id: randomUUID(),
      userId,
      coin: 0,
      describe: '',
    }).run();

    // 创建默认战斗设置
    db.insert(battleSettings).values({
      id: randomUUID(),
      userId,
      warriorDefLevel: 50,
      sideOverrideJson: '{}',
    }).run();

    return NextResponse.json({ success: true, message: '注册成功' }, { status: 201 });
  } catch (error) {
    console.error('注册失败:', error);
    return NextResponse.json({ error: '注册失败，请稍后重试' }, { status: 500 });
  }
}
