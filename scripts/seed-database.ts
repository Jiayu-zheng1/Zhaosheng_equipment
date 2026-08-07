/**
 * 将提取的游戏数据种子导入 SQLite 数据库
 *
 * 使用方式: npx tsx scripts/seed-database.ts
 *
 * 数据来源: scripts/output/all_extracts.json
 * 索引映射:
 *   [0] len=168: Tactics - 常规战法 (batch 1)
 *   [1] len=153: Tactics - 典藏/赛季战法 (batch 2)
 *   [2] len=28:  Arms specs - 兵种特性
 *   [3]:          Config - 兵种分类映射 {步/骑/弓/器械}
 *   [4] len=42:  Artifact base effects - 宝物基础词条
 *   [5] len=162: Warriors - 主力武将 (batch 1)
 *   [6] len=14:  Warriors - 赛季武将 (batch 2, id 5008+)
 *   [7] len=18:  Warriors - 特殊武将 (batch 3, id 10001+)
 *   [8] len=35:  Artifacts - 宝物数据
 *   [9] len=36:  Artifact forge effects - 锻造词条
 *   [10] len=19: Lineup bonuses - 阵容加成配置
 */

import Database from 'better-sqlite3';
import path from 'path';
import fs from 'fs';

const DATA_DIR = path.join(__dirname, 'output');
const DB_PATH = path.join(__dirname, '..', 'data', 'border-helper.db');

console.log('=== 种子数据导入 ===');
console.log(`数据库: ${DB_PATH}`);

const sqlite = new Database(DB_PATH);
sqlite.pragma('journal_mode = WAL');
sqlite.pragma('foreign_keys = ON');

// 读取提取的数据
const rawData = JSON.parse(
  fs.readFileSync(path.join(DATA_DIR, 'all_extracts.json'), 'utf-8')
);

console.log(`读取到 ${rawData.length} 个数据片段`);

// 索引映射
const TACTICS_1 = rawData[0];     // len=168, 常规战法
const TACTICS_2 = rawData[1];     // len=153, 典藏/赛季战法
const ARMS_SPECS = rawData[2];    // len=28, 兵种特性
const ARMS_CONFIG = rawData[3];   // 兵种配置
const ART_EFFECTS_1 = rawData[4]; // len=42, 基础词条
const WARRIORS_1 = rawData[5];    // len=162, 主力武将
const WARRIORS_2 = rawData[6];    // len=14, 赛季武将
const WARRIORS_3 = rawData[7];    // len=18, 特殊武将
const ARTIFACTS = rawData[8];     // len=35, 宝物
const ART_EFFECTS_2 = rawData[9]; // len=36, 锻造词条
const LINEUP_BONUS = rawData[10]; // len=19, 阵容加成

// ==========================================
// 1. 导入阵营数据
// ==========================================
console.log('\n--- 导入阵营 ---');
const campMap: Record<string, string> = {
  '魏': 'wei', '蜀': 'shu', '吴': 'wu',
  '群': 'qun', '汉': 'han', '晋': 'jin',
};
const camps = [
  { id: 'wei', name: '魏' },
  { id: 'shu', name: '蜀' },
  { id: 'wu', name: '吴' },
  { id: 'qun', name: '群' },
  { id: 'han', name: '汉' },
  { id: 'jin', name: '晋' },
];

const insertCamp = sqlite.prepare('INSERT OR IGNORE INTO camps (id, name) VALUES (?, ?)');
for (const camp of camps) {
  insertCamp.run(camp.id, camp.name);
}
console.log(`导入 ${camps.length} 个阵营`);

// ==========================================
// 2. 导入兵种类型数据
// ==========================================
console.log('\n--- 导入兵种类型 ---');
// 从 ARMS_CONFIG 提取兵种类型
const armsTypeIds = new Set<string>();
if (ARMS_CONFIG && typeof ARMS_CONFIG === 'object') {
  for (const key of Object.keys(ARMS_CONFIG)) {
    armsTypeIds.add(key);
  }
}
// 添加常见兵种
for (const arm of ['步', '骑', '弓', '器械']) {
  armsTypeIds.add(arm);
}

const insertArmType = sqlite.prepare('INSERT OR IGNORE INTO arms_types (id, name) VALUES (?, ?)');
for (const armId of armsTypeIds) {
  insertArmType.run(armId, armId);
}
console.log(`导入 ${armsTypeIds.size} 个兵种类型`);

// ==========================================
// 3. 导入武将基础数据
// ==========================================
console.log('\n--- 导入武将数据 ---');
const insertWarrior = sqlite.prepare(`
  INSERT OR REPLACE INTO warriors_base
    (id, name, camp, arms, cost, gender, attr_ad, attr_de, attr_tact, attr_speed, attr_demolition,
     grow_ad, grow_de, grow_tact, grow_speed, grow_demolition,
     innate_tactic_id, img_body, sign, skin_images)
  VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
`);

const allWarriors = [...WARRIORS_1, ...WARRIORS_2, ...WARRIORS_3];
let warriorCount = 0;

for (const w of allWarriors) {
  if (!w.id || !w.name) continue;

  const campId = campMap[w.camp] || 'qun';
  const armsId = (w.arms === '步' || w.arms === '骑' || w.arms === '弓') ? w.arms : '器械';

  insertWarrior.run(
    w.id,
    w.name,
    campId,
    armsId,
    w.cost || 3.0,
    w.gender || null,
    w.attr?.ad || 0,
    w.attr?.de || 0,
    w.attr?.tact || 0,
    w.attr?.speed || 0,
    w.attr?.demolition || 0,
    w.grow?.ad || 0,
    w.grow?.de || 0,
    w.grow?.tact || 0,
    w.grow?.speed || 0,
    w.grow?.demolition || 0,
    w.tactics_idx || null,
    (typeof w.img === 'string') ? w.img : JSON.stringify(w.img || ''),
    w.sign || null,
    JSON.stringify(w.skin || []),
  );
  warriorCount++;
}
console.log(`导入 ${warriorCount} 个武将`);

// ==========================================
// 4. 导入战法数据
// ==========================================
console.log('\n--- 导入战法数据 ---');
const insertTactic = sqlite.prepare(`
  INSERT OR REPLACE INTO tactics_base
    (id, name, type, quality, sign, odds, range, prepare_turns, effect_data, description)
  VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
`);

// 策略：常规战法保持原ID，赛季战法(第2批) ID + 20000 以避免冲突
// 因为两个批次有重叠ID但代表不同战法（常规 vs 典藏/赛季）
const allTactics = [
  ...TACTICS_1.map((t: Record<string, unknown>) => ({ ...t, _batch: 1 })),
  ...TACTICS_2.map((t: Record<string, unknown>) => ({ ...t, _batch: 2, id: (t.id as number) + 20000 })),
];
const tacticSeen = new Set<string>();
let tacticCount = 0;

for (const t of allTactics) {
  if (t.name === undefined || t.type === undefined) continue;

  // 使用 id+sign 组合去重
  const dedupKey = `${t.id || 0}_${t.sign || ''}`;
  if (tacticSeen.has(dedupKey)) continue;
  tacticSeen.add(dedupKey);

  // 映射type值
  let type = t.type as string;
  if (type === '指挥' || type === 'command') type = 'command';
  else if (type === '主动' || type === 'active') type = 'active';
  else if (type === '追击' || type === 'combo') type = 'combo';
  else if (type === '被动' || type === 'passive') type = 'passive';

  insertTactic.run(
    t.id || null,
    t.name || '',
    type,
    t.quality || 'C',
    t.sign || null,
    typeof t.odds === 'number' ? t.odds : null,
    typeof t.range === 'number' ? t.range : null,
    t.prepare_turns || 0,
    JSON.stringify(t.describe || []),
    Array.isArray(t.describe) ? t.describe.join('；') : (t.describe || ''),
  );
  tacticCount++;
}
console.log(`导入 ${tacticCount} 个战法 (batch1=${TACTICS_1.length} + batch2=${TACTICS_2.length}, 去重后)`);

// ==========================================
// 5. 导入宝物数据
// ==========================================
console.log('\n--- 导入宝物数据 ---');
const insertArtifact = sqlite.prepare(`
  INSERT OR REPLACE INTO artifacts_base
    (id, name, type, eff_quality_idx, base_eff_arr, forge_eff_arr)
  VALUES (?, ?, ?, ?, ?, ?)
`);

let artifactCount = 0;
for (const a of ARTIFACTS) {
  if (!a.name) continue;
  insertArtifact.run(
    a.id || 0,
    a.name,
    a.type || null,
    0, // default quality
    JSON.stringify(a.base_effect || []),
    JSON.stringify(a.forge_effect || []),
  );
  artifactCount++;
}
console.log(`导入 ${artifactCount} 个宝物`);

// ==========================================
// 6. 导入兵种特性数据
// ==========================================
console.log('\n--- 导入兵种特性 ---');
const insertArmSpec = sqlite.prepare(`
  INSERT OR IGNORE INTO arms_specs
    (arm_name, arm_type, arm_belong, name, describe, spec_type)
  VALUES (?, ?, ?, ?, ?, ?)
`);

let armSpecCount = 0;
for (const s of ARMS_SPECS) {
  if (!s.name) continue;
  try {
    insertArmSpec.run(
      s.arm_belong || '',
      s.arm_type || '',
      s.arm_belong || '',
      s.name,
      s.describe || '',
      'characteristic',
    );
    armSpecCount++;
  } catch (e) {
    // 跳过重复
  }
}
console.log(`导入 ${armSpecCount} 个兵种特性`);

// ==========================================
// 导出阵容加成到独立的JSON文件
// ==========================================
console.log('\n--- 保存额外配置 ---');
fs.writeFileSync(
  path.join(DATA_DIR, 'lineup_bonuses.json'),
  JSON.stringify(LINEUP_BONUS, null, 2)
);
fs.writeFileSync(
  path.join(DATA_DIR, 'arms_config.json'),
  JSON.stringify(ARMS_CONFIG, null, 2)
);
fs.writeFileSync(
  path.join(DATA_DIR, 'artifact_base_effects.json'),
  JSON.stringify(ART_EFFECTS_1, null, 2)
);
fs.writeFileSync(
  path.join(DATA_DIR, 'artifact_forge_effects.json'),
  JSON.stringify(ART_EFFECTS_2, null, 2)
);
console.log('阵容加成、兵种配置、宝物效果已保存');

// ==========================================
// 显示导入统计
// ==========================================
console.log('\n=== 导入完成 ===');
const tables = ['camps', 'arms_types', 'warriors_base', 'tactics_base', 'artifacts_base', 'arms_specs'];
for (const table of tables) {
  const result = sqlite.prepare(`SELECT COUNT(*) as cnt FROM ${table}`).get() as { cnt: number };
  console.log(`  ${table}: ${result.cnt} 条记录`);
}

sqlite.close();
console.log('\n✅ 种子数据导入完成！');
