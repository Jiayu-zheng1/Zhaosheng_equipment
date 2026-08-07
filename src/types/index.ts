// 武将基础数据类型
export interface WarriorAttr {
  ad: number;       // 攻击
  de: number;       // 防御
  tact: number;     // 谋略
  speed: number;    // 速度
  demolition: number; // 攻城
}

export interface WarriorGrow {
  ad: number;
  de: number;
  tact: number;
  speed: number;
  demolition: number;
}

export interface WarriorImg {
  body: string;
  preview: string;
  head: string;
}

export interface WarriorBase {
  id: number;
  name: string;
  camp: CampType;
  arms: ArmsType;
  cost: number;
  gender?: string;
  attr: WarriorAttr;
  grow: WarriorGrow;
  innateTacticId?: number;
  img: WarriorImg;
  skinImages: string[];
  sign?: string;
}

export interface UserWarrior {
  id: string;
  userId: string;
  warriorBaseId: number;
  level: number;           // 1-50
  red: number;             // 0-5 红星
  isUp: boolean;           // 是否进阶
  isUpWork: boolean;       // 是否进阶二段
  isUpArms: boolean;       // 是否兵种进阶
  choseUpArmsIdx: number;
  choseArmsCharacterIdx: number[];
  skinChoseIdx: number;
  cardBorderIdx: number;
  proficiency: {
    achiv: number;
    record: number;
    time: number;
  };
  plus: WarriorAttr;       // 加点
  tacticsConfig: Array<{ id: number; sign: string | null }>; // 装备的战法 [slot1, slot2]
  artifact?: UserArtifact; // 装备的宝物
}

// 战法类型
export type TacticType = 'command' | 'active' | 'combo' | 'passive';
export type TacticQuality = 'S' | 'A' | 'B' | 'C';

export interface TacticBase {
  id: number;
  name: string;
  type: TacticType;
  quality: TacticQuality;
  sign?: string;
  odds?: number;
  range?: number;
  prepareTurns?: number;
  effectData: Record<string, unknown>;
  description?: string;
}

export interface UserTactic {
  id: string;
  userId: string;
  tacticsBaseId: number;
  isLoaded: number;
  sign?: string;
}

// 宝物
export interface ArtifactBase {
  id: number;
  name: string;
  type?: string;
  effQualityIdx: number;  // 0=基础, 1=高级, 2=特级
  baseEffArr: Array<{ name: string; eff: unknown }>;
  forgeEffArr: Array<{ name: string; eff: unknown[] }>;
}

export interface UserArtifact {
  id: string;
  userId: string;
  artifactBaseId: number;
  effQualityIdx: number;
  forgeChoseIdx: number;
  warriorId?: string;
}

// 阵营
export type CampType = 'wei' | 'shu' | 'wu' | 'qun' | 'han' | 'jin';
export const CAMP_MAP: Record<CampType, string> = {
  wei: '魏',
  shu: '蜀',
  wu: '吴',
  qun: '群',
  han: '汉',
  jin: '晋',
};

// 兵种
export type ArmsType = '步兵' | '骑兵' | '弓兵' | '器械';

// 队伍
export interface Team {
  id: string;
  userId: string;
  teamIndex: number;
  warriorBaseIds: number[]; // [-1, id, id]  -1表示空槽
}

// 阵容
export interface Lineup {
  id: string;
  userId: string;
  lineupName: string;
  describe: string;
  configJson: string; // 完整阵容配置JSON
  createdAt: string;
  updatedAt: string;
}

export interface LineupGroup {
  gid: string;
  userId: string;
  groupName: string;
  groupDescribe: string;
  groupColor: string;
  inScoredGroup: boolean;
  createdAt: string;
}

// 战斗
export interface BattleSetting {
  id: string;
  userId: string;
  warriorDefLevel: number;
  sideOverrideJson: string;
}

export interface BattleReport {
  id: string;
  userId: string;
  attackerName?: string;
  defenderName?: string;
  reportJson: string;
  rounds: number;
  totalDamageA: number;
  totalDamageB: number;
  totalHealA: number;
  totalHealB: number;
  winner?: 'attacker' | 'defender' | 'draw';
  createdAt: string;
}
