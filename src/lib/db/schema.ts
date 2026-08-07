import { sqliteTable, text, integer, real, uniqueIndex, index } from 'drizzle-orm/sqlite-core';
import { relations } from 'drizzle-orm';

// ============================================================
// 认证 & 用户
// ============================================================

export const users = sqliteTable('users', {
  id: text('id').primaryKey(), // UUID
  username: text('username').notNull().unique(),
  passwordHash: text('password_hash').notNull(),
  createdAt: text('created_at').notNull().default('CURRENT_TIMESTAMP'),
  updatedAt: text('updated_at').notNull().default('CURRENT_TIMESTAMP'),
});

export const userProfiles = sqliteTable('user_profiles', {
  id: text('id').primaryKey(),
  userId: text('user_id').notNull().references(() => users.id, { onDelete: 'cascade' }).unique(),
  coin: integer('coin').notNull().default(0),
  describe: text('describe').default(''),
});

// ============================================================
// 游戏基础数据表（种子数据，只读）
// ============================================================

export const camps = sqliteTable('camps', {
  id: text('id').primaryKey(), // 'wei','shu','wu','qun','han','jin'
  name: text('name').notNull(), // '魏','蜀','吴','群','汉','晋'
});

export const armsTypes = sqliteTable('arms_types', {
  id: text('id').primaryKey(),
  name: text('name').notNull(), // '步兵','骑兵','弓兵'
});

export const warriorsBase = sqliteTable('warriors_base', {
  id: integer('id').primaryKey(),
  name: text('name').notNull(),
  camp: text('camp').notNull().references(() => camps.id),
  arms: text('arms').notNull().references(() => armsTypes.id),
  cost: real('cost').notNull().default(3.0),
  gender: text('gender'),
  // 基础属性 (1级)
  attrAd: integer('attr_ad').notNull().default(0),
  attrDe: integer('attr_de').notNull().default(0),
  attrTact: integer('attr_tact').notNull().default(0),
  attrSpeed: integer('attr_speed').notNull().default(0),
  attrDemolition: integer('attr_demolition').notNull().default(0),
  // 成长率
  growAd: real('grow_ad').notNull().default(0),
  growDe: real('grow_de').notNull().default(0),
  growTact: real('grow_tact').notNull().default(0),
  growSpeed: real('grow_speed').notNull().default(0),
  growDemolition: real('grow_demolition').notNull().default(0),
  // 天生战法
  innateTacticId: integer('innate_tactic_id'),
  // 图片
  imgBody: text('img_body').default(''),
  imgPreview: text('img_preview').default(''),
  imgHead: text('img_head').default(''),
  skinImages: text('skin_images').default('[]'), // JSON 字符串
  // 赛季标识
  sign: text('sign'),
  createdAt: text('created_at').notNull().default('CURRENT_TIMESTAMP'),
});

export const tacticsBase = sqliteTable('tactics_base', {
  id: integer('id').primaryKey(),
  name: text('name').notNull(),
  type: text('type').notNull(), // 'command','active','combo','passive'
  quality: text('quality').notNull(), // 'S','A','B','C'
  sign: text('sign'), // 's2','s3','sp','xp'
  odds: integer('odds'), // 发动率(%)
  range: integer('range'), // 有效距离
  prepareTurns: integer('prepare_turns').default(0),
  effectData: text('effect_data').notNull().default('{}'), // JSON: 复杂效果定义
  description: text('description').default(''),
  createdAt: text('created_at').notNull().default('CURRENT_TIMESTAMP'),
});

export const artifactsBase = sqliteTable('artifacts_base', {
  id: integer('id').primaryKey(),
  name: text('name').notNull(),
  type: text('type'),
  effQualityIdx: integer('eff_quality_idx').notNull().default(0), // 0=基础, 1=高级, 2=特级
  baseEffArr: text('base_eff_arr').notNull().default('[]'), // JSON: 基础效果列表
  forgeEffArr: text('forge_eff_arr').notNull().default('[]'), // JSON: 锻造效果列表
  createdAt: text('created_at').notNull().default('CURRENT_TIMESTAMP'),
});

export const armsSpecs = sqliteTable('arms_specs', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  armName: text('arm_name').notNull(),
  armType: text('arm_type').notNull(),
  armBelong: text('arm_belong').notNull(), // 所属高级兵种
  name: text('name').notNull(), // 特性名称
  describe: text('describe').notNull(), // 特性描述
  specType: text('spec_type').notNull(), // 'characteristic' | 'common'
});

// ============================================================
// 用户游戏数据
// ============================================================

export const userWarriors = sqliteTable('user_warriors', {
  id: text('id').primaryKey(),
  userId: text('user_id').notNull().references(() => users.id, { onDelete: 'cascade' }),
  warriorBaseId: integer('warrior_base_id').notNull().references(() => warriorsBase.id),
  level: integer('level').notNull().default(1),
  red: integer('red').notNull().default(0), // 红星 0-5
  isUp: integer('is_up', { mode: 'boolean' }).notNull().default(false),
  isUpWork: integer('is_up_work', { mode: 'boolean' }).notNull().default(false),
  isUpArms: integer('is_up_arms', { mode: 'boolean' }).notNull().default(false),
  choseUpArmsIdx: integer('chose_up_arms_idx').notNull().default(0),
  choseArmsCharacterIdx: text('chose_arms_character_idx').default('[0,1]'), // JSON 数组
  skinChoseIdx: integer('skin_chose_idx').notNull().default(0),
  cardBorderIdx: integer('card_border_idx').notNull().default(0),
  proficiencyAchiv: integer('proficiency_achiv').notNull().default(0),
  proficiencyRecord: integer('proficiency_record').notNull().default(0),
  proficiencyTime: integer('proficiency_time').notNull().default(0),
  plusAd: integer('plus_ad').notNull().default(0),
  plusDe: integer('plus_de').notNull().default(0),
  plusTact: integer('plus_tact').notNull().default(0),
  plusSpeed: integer('plus_speed').notNull().default(0),
  plusDemolition: integer('plus_demolition').notNull().default(0),
  tacticsConfig: text('tactics_config').default('[]'), // JSON: [{id, sign}, {id, sign}]
  artifactId: integer('artifact_id'), // 装备的宝物 base id
  artifactEffQualityIdx: integer('artifact_eff_quality_idx'),
  artifactForgeChoseIdx: integer('artifact_forge_chose_idx'),
  createdAt: text('created_at').notNull().default('CURRENT_TIMESTAMP'),
  updatedAt: text('updated_at').notNull().default('CURRENT_TIMESTAMP'),
}, (table) => ({
  userWarriorIdx: uniqueIndex('user_warrior_idx').on(table.userId, table.warriorBaseId),
}));

export const userTactics = sqliteTable('user_tactics', {
  id: text('id').primaryKey(),
  userId: text('user_id').notNull().references(() => users.id, { onDelete: 'cascade' }),
  tacticsBaseId: integer('tactics_base_id').notNull().references(() => tacticsBase.id),
  isLoaded: integer('is_loaded').default(0), // 0=未装载, >0=装载在某个武将上
  sign: text('sign'),
  createdAt: text('created_at').notNull().default('CURRENT_TIMESTAMP'),
}, (table) => ({
  userTacticIdx: uniqueIndex('user_tactic_idx').on(table.userId, table.tacticsBaseId),
}));

export const userArtifacts = sqliteTable('user_artifacts', {
  id: text('id').primaryKey(),
  userId: text('user_id').notNull().references(() => users.id, { onDelete: 'cascade' }),
  artifactBaseId: integer('artifact_base_id').notNull().references(() => artifactsBase.id),
  effQualityIdx: integer('eff_quality_idx').notNull().default(0),
  forgeChoseIdx: integer('forge_chose_idx').notNull().default(0),
  warriorId: text('warrior_id'), // 装备在哪个武将上
  createdAt: text('created_at').notNull().default('CURRENT_TIMESTAMP'),
}, (table) => ({
  userArtifactIdx: uniqueIndex('user_artifact_idx').on(table.userId, table.artifactBaseId),
}));

// ============================================================
// 队伍 & 阵容
// ============================================================

export const teams = sqliteTable('teams', {
  id: text('id').primaryKey(),
  userId: text('user_id').notNull().references(() => users.id, { onDelete: 'cascade' }),
  slotOrder: integer('slot_order').notNull(), // 0, 1, 2 在大部队中的位置
  teamIndex: integer('team_index').notNull().default(0), // 第几队
  warriorBaseIds: text('warrior_base_ids').notNull().default('[-1,-1,-1]'), // JSON: [id1, id2, id3]
  createdAt: text('created_at').notNull().default('CURRENT_TIMESTAMP'),
  updatedAt: text('updated_at').notNull().default('CURRENT_TIMESTAMP'),
});

export const lineups = sqliteTable('lineups', {
  id: text('id').primaryKey(),
  userId: text('user_id').notNull().references(() => users.id, { onDelete: 'cascade' }),
  lineupName: text('lineup_name').notNull(),
  describe: text('describe').default(''),
  configJson: text('config_json').notNull().default('{}'), // JSON: 完整阵容配置
  createdAt: text('created_at').notNull().default('CURRENT_TIMESTAMP'),
  updatedAt: text('updated_at').notNull().default('CURRENT_TIMESTAMP'),
});

export const lineupGroups = sqliteTable('lineup_groups', {
  gid: text('gid').primaryKey(), // 客户端生成的唯一ID
  userId: text('user_id').notNull().references(() => users.id, { onDelete: 'cascade' }),
  groupName: text('group_name').notNull(),
  groupDescribe: text('group_describe').default(''),
  groupColor: text('group_color').default(''),
  inScoredGroup: integer('in_scored_group', { mode: 'boolean' }).notNull().default(true),
  createdAt: text('created_at').notNull().default('CURRENT_TIMESTAMP'),
});

export const lineupGroupMembers = sqliteTable('lineup_group_members', {
  lineupId: text('lineup_id').notNull().references(() => lineups.id, { onDelete: 'cascade' }),
  groupGid: text('group_gid').notNull().references(() => lineupGroups.gid, { onDelete: 'cascade' }),
}, (table) => ({
  pk: uniqueIndex('lineup_group_pk').on(table.lineupId, table.groupGid),
}));

// ============================================================
// 战斗
// ============================================================

export const battleSettings = sqliteTable('battle_settings', {
  id: text('id').primaryKey(),
  userId: text('user_id').notNull().references(() => users.id, { onDelete: 'cascade' }).unique(),
  warriorDefLevel: integer('warrior_def_level').notNull().default(50),
  sideOverrideJson: text('side_override_json').default('{}'), // JSON
});

export const battleReports = sqliteTable('battle_reports', {
  id: text('id').primaryKey(),
  userId: text('user_id').notNull().references(() => users.id, { onDelete: 'cascade' }),
  attackerName: text('attacker_name'),
  defenderName: text('defender_name'),
  reportJson: text('report_json').notNull().default('{}'), // JSON: 完整战报
  rounds: integer('rounds').notNull(),
  totalDamageA: integer('total_damage_a').notNull().default(0),
  totalDamageB: integer('total_damage_b').notNull().default(0),
  totalHealA: integer('total_heal_a').notNull().default(0),
  totalHealB: integer('total_heal_b').notNull().default(0),
  winner: text('winner'), // 'attacker','defender','draw'
  createdAt: text('created_at').notNull().default('CURRENT_TIMESTAMP'),
});

// ============================================================
// Drizzle Relations（用于联表查询）
// ============================================================

export const usersRelations = relations(users, ({ one, many }) => ({
  profile: one(userProfiles, { fields: [users.id], references: [userProfiles.userId] }),
  warriors: many(userWarriors),
  tactics: many(userTactics),
  artifacts: many(userArtifacts),
  teams: many(teams),
  lineups: many(lineups),
  lineupGroups: many(lineupGroups),
  battleReports: many(battleReports),
  battleSetting: one(battleSettings, { fields: [users.id], references: [battleSettings.userId] }),
}));

export const warriorsBaseRelations = relations(warriorsBase, ({ one }) => ({
  campData: one(camps, { fields: [warriorsBase.camp], references: [camps.id] }),
  armsType: one(armsTypes, { fields: [warriorsBase.arms], references: [armsTypes.id] }),
}));

export const userWarriorsRelations = relations(userWarriors, ({ one }) => ({
  user: one(users, { fields: [userWarriors.userId], references: [users.id] }),
  base: one(warriorsBase, { fields: [userWarriors.warriorBaseId], references: [warriorsBase.id] }),
}));

export const lineupsRelations = relations(lineups, ({ one, many }) => ({
  user: one(users, { fields: [lineups.userId], references: [users.id] }),
  groupMembers: many(lineupGroupMembers),
}));

export const lineupGroupsRelations = relations(lineupGroups, ({ one, many }) => ({
  user: one(users, { fields: [lineupGroups.userId], references: [users.id] }),
  members: many(lineupGroupMembers),
}));
