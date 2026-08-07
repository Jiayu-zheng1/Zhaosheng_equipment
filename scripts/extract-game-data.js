/**
 * 从原项目编译后的 JS 中提取游戏种子数据
 *
 * 使用方式: node scripts/extract-game-data.js
 * 输出: scripts/output/ 目录下的 JSON 文件
 */

const fs = require('fs');
const path = require('path');

const JS_FILE = path.join(__dirname, '../../js/app.29fe9c06.js');
const OUTPUT_DIR = path.join(__dirname, 'output');

if (!fs.existsSync(OUTPUT_DIR)) {
  fs.mkdirSync(OUTPUT_DIR, { recursive: true });
}

console.log('读取编译后的 JS 文件...');
const jsContent = fs.readFileSync(JS_FILE, 'utf-8');
console.log(`文件大小: ${(jsContent.length / 1024 / 1024).toFixed(1)} MB`);

/**
 * 从 JS 代码中提取所有 JSON.parse('...') 和 JSON.parse("[...]") 内容
 */
function extractJsonParseCalls(code) {
  const results = [];
  const patterns = [
    /JSON\.parse\('([^']*(?:\\'[^']*)*)'\)/g,   // 单引号
    /JSON\.parse\("([^"]*(?:\\"[^"]*)*)"\)/g,   // 双引号
  ];

  for (const pattern of patterns) {
    let match;
    while ((match = pattern.exec(code)) !== null) {
      try {
        const jsonStr = match[1].replace(/\\'/g, "'").replace(/\\"/g, '"').replace(/\\\\/g, '\\');
        const parsed = JSON.parse(jsonStr);
        results.push({
          raw: match[0],
          data: parsed,
          length: jsonStr.length,
        });
      } catch (e) {
        // 跳过无效的 JSON
      }
    }
  }

  return results;
}

/**
 * 从 JS 代码中提取 var X = JSON.parse('...') 形式的赋值
 */
function extractNamedVariables(code) {
  const namedResults = {};

  // 匹配: var VAR_NAME = JSON.parse(...)
  const varPattern = /var\s+(\w+)\s*=\s*JSON\.parse\(('[^']*'|"[^"]*")\)/g;
  let match;
  while ((match = varPattern.exec(code)) !== null) {
    const varName = match[1];
    const jsonStr = match[2].slice(1, -1).replace(/\\'/g, "'").replace(/\\"/g, '"');
    try {
      namedResults[varName] = JSON.parse(jsonStr);
    } catch (e) {
      // 跳过
    }
  }

  return namedResults;
}

/**
 * 智能识别数据数组：
 * 1. 长度 > 10 的数组 → 可能是武将/战法列表
 * 2. 包含 'id', 'name', 'camp' 字段 → 武将数据
 * 3. 包含 'type', 'quality' 字段 → 战法数据
 * 4. 包含 'forge_eff_arr' 或 'base_eff_arr' → 宝物数据
 */
function classifyData(data) {
  if (!Array.isArray(data) || data.length === 0) {
    if (data && typeof data === 'object' && !Array.isArray(data)) {
      // 可能是配置对象 (arms map 等)
      return { type: 'config', size: Object.keys(data).length };
    }
    return { type: 'unknown' };
  }

  const first = data[0];
  if (!first || typeof first !== 'object') {
    return { type: 'unknown' };
  }

  // 判断武将数据
  if (first.attr && first.grow && first.camp) {
    return { type: 'warriors', size: data.length };
  }

  // 判断战法数据 (quality, type, odds, describe 等字段)
  if (first.type && first.quality && first.describe !== undefined) {
    return { type: 'tactics', size: data.length };
  }

  // 判断宝物数据 (base_effect, forge_effect, 或 quality为稀世/普通)
  if (first.base_effect !== undefined || first.forge_effect !== undefined) {
    return { type: 'artifacts', size: data.length };
  }

  // 判断宝物效果词条列表 (name + eff 数组)
  if (first.eff !== undefined && Array.isArray(first.eff) && !first.id && !first.camp) {
    return { type: 'artifact_effects', size: data.length };
  }

  // 判断兵种特性数据
  if (first.arm_belong !== undefined && first.arm_type !== undefined) {
    return { type: 'arms_specs', size: data.length };
  }

  // 判断阵容加成 (member 字段)
  if (first.member !== undefined) {
    return { type: 'lineup_bonus', size: data.length };
  }

  // 判断阵容组相关
  if (first.gid !== undefined || first.lineupName !== undefined) {
    return { type: 'lineup_config', size: data.length };
  }

  return { type: 'other', size: data.length };
}

// 执行提取
console.log('\n=== 提取所有 JSON.parse 调用 ===');
const allParses = extractJsonParseCalls(jsContent);
console.log(`找到 ${allParses.length} 个 JSON.parse 调用`);

// 按类型分类
const classified = {
  warriors: [],
  tactics: [],
  artifacts: [],
  artifact_effects: [],
  arms_specs: [],
  lineup_bonus: [],
  config: [],
  lineup_config: [],
  other: [],
};

for (const item of allParses) {
  const { type } = classifyData(item.data);
  if (classified[type]) {
    classified[type].push(item.data);
  } else {
    classified.other.push(item.data);
  }
}

// 输出分类统计
console.log('\n=== 数据分类结果 ===');
for (const [type, items] of Object.entries(classified)) {
  if (items.length > 0) {
    const totalSize = items.reduce((sum, arr) => sum + (Array.isArray(arr) ? arr.length : 1), 0);
    console.log(`  ${type}: ${items.length} 个片段, 共 ${totalSize} 条记录`);
  }
}

// 保存提取的数据
console.log('\n=== 保存提取数据 ===');

// 1. 武将数据
const allWarriors = [];
for (const arr of classified.warriors) {
  allWarriors.push(...arr);
}
if (allWarriors.length > 0) {
  // 去重 (按 id)
  const uniqueWarriors = [];
  const seenIds = new Set();
  for (const w of allWarriors) {
    if (!seenIds.has(w.id)) {
      seenIds.add(w.id);
      uniqueWarriors.push(w);
    }
  }
  fs.writeFileSync(
    path.join(OUTPUT_DIR, 'warriors.json'),
    JSON.stringify(uniqueWarriors, null, 2)
  );
  console.log(`武将: ${uniqueWarriors.length} 个 (去重后) → warriors.json`);
}

// 2. 战法数据
const allTactics = [];
for (const arr of classified.tactics) {
  allTactics.push(...arr);
}
if (allTactics.length > 0) {
  const uniqueTactics = [];
  const seenIds = new Set();
  for (const t of allTactics) {
    if (t.id !== undefined && !seenIds.has(t.id)) {
      seenIds.add(t.id);
      uniqueTactics.push(t);
    } else if (t.id === undefined) {
      uniqueTactics.push(t);
    }
  }
  fs.writeFileSync(
    path.join(OUTPUT_DIR, 'tactics.json'),
    JSON.stringify(uniqueTactics, null, 2)
  );
  console.log(`战法: ${uniqueTactics.length} 个 → tactics.json`);
}

// 3. 宝物数据
const allArtifacts = [];
for (const arr of classified.artifacts) {
  allArtifacts.push(...arr);
}
if (allArtifacts.length > 0) {
  fs.writeFileSync(
    path.join(OUTPUT_DIR, 'artifacts.json'),
    JSON.stringify(allArtifacts, null, 2)
  );
  console.log(`宝物: ${allArtifacts.length} 个 → artifacts.json`);
}

// 4. 兵种数据
const allArmSpecs = [];
for (const arr of classified.arms_specs) {
  allArmSpecs.push(...arr);
}
if (allArmSpecs.length > 0) {
  fs.writeFileSync(
    path.join(OUTPUT_DIR, 'arms_specs.json'),
    JSON.stringify(allArmSpecs, null, 2)
  );
  console.log(`兵种特性: ${allArmSpecs.length} 个 → arms_specs.json`);
}

// 5. 配置数据
if (classified.config.length > 0) {
  fs.writeFileSync(
    path.join(OUTPUT_DIR, 'config.json'),
    JSON.stringify(classified.config, null, 2)
  );
  console.log(`配置: ${classified.config.length} 个片段 → config.json`);
}

// 6. 保存原始完整提取结果
fs.writeFileSync(
  path.join(OUTPUT_DIR, 'all_extracts.json'),
  JSON.stringify(allParses.map(p => p.data), null, 2)
);
console.log(`\n完整提取数据 → all_extracts.json`);

// 7. 提取命名变量
console.log('\n=== 命名变量提取 ===');
const namedVars = extractNamedVariables(jsContent);
console.log(`找到 ${Object.keys(namedVars).length} 个命名变量`);
for (const [name, data] of Object.entries(namedVars)) {
  const { type, size } = classifyData(data);
  console.log(`  ${name}: ${type} ${size ? `(${size} 条)` : ''}`);
  fs.writeFileSync(
    path.join(OUTPUT_DIR, `var_${name}.json`),
    JSON.stringify(data, null, 2)
  );
}

console.log('\n✅ 数据提取完成！');
console.log(`输出目录: ${OUTPUT_DIR}`);
