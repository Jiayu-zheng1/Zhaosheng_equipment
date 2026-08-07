# 佐胜之具 · 率土之滨模拟助手

> 网易《率土之滨》游戏爱好者的模拟助手:武将 / 战法数据记录、模拟配队、宝物锻造、模拟对局与图像化战报。

程序内对局数据为作者自行收集,不保证完全正确,仅供参考。

## ✨ 功能特性

- **武将数据与画像** — 收录 194 名武将(主力、赛季、特殊武将)的基础属性、成长率、天生战法;支持多画像 / 皮肤切换,图像由服务端按需提供
- **战法记录** — 收录 320+ 战法(常规战法 + 典藏 / 赛季战法),区分指挥 / 主动 / 追击 / 被动类型与 S/A/B/C 品质
- **多用户存档** — 账号注册登录(NextAuth v5,credentials + JWT),可在任意用户存档之间切换,数据互不干扰
- **模拟配队** — 自由搭配武将、战法,保存队伍模板(加点、兵种特性、宝物选择),后续模拟对局一键导入
- **宝物配置** — 35 种宝物,基础词条与锻造词条齐备,自由配置宝物属性
- **兵种与锻造** — 完善 16 个高级兵种的特性加成,30+ 种宝物的全部锻造效果
- **阵容对抗演习** — 阵容分组保存,灵活配置进行对抗演练
- **模拟对局** — 自定义对战设置,支持连续对战
- **图像化战报** — 战报主页一目了然,伤害 / 治疗效果数字高亮显示,高额伤害突出展示,点击伤害处可查看增减伤详情
- **数据迁移** — 设置页支持旧存档数据导入迁移

## 🛠 技术栈

| 层 | 技术 |
| --- | --- |
| 框架 | Next.js 16(App Router) |
| UI | React 19、TailwindCSS 4 |
| 语言 | TypeScript 5 |
| 数据库 | SQLite(better-sqlite3)+ Drizzle ORM 0.45 |
| 认证 | NextAuth v5(credentials + JWT) |
| 状态管理 | Zustand 5 |
| 校验 | zod 4 |

## 🚀 快速开始

### 环境要求

- Node.js **20+**(推荐 20 LTS 及以上)
- npm(随 Node.js 附带)

### 安装依赖

```bash
npm install
```

### 配置环境变量

复制以下内容到项目根目录的 `.env.local`(该文件已被 git 忽略,不会提交):

```bash
# NextAuth 密钥,生产环境请更换为强随机字符串
# 可用 `openssl rand -base64 32` 生成
AUTH_SECRET=your-strong-random-secret

# 信任请求 Host(局域网 / ngrok 等公网或反代访问时需要)
AUTH_TRUST_HOST=true
```

### 初始化数据库

首次运行需要建表并导入种子数据(游戏基础数据):

```bash
mkdir -p data
npx drizzle-kit push --force   # 按 src/lib/db/schema.ts 创建表结构
npx tsx scripts/seed-database.ts  # 导入武将 / 战法 / 宝物 / 兵种特性种子数据
```

> 说明:`data/` 目录下的 `border-helper.db` 是运行时数据库(含你的用户数据),已被 `.gitignore` 忽略,不会进入版本库。

### 启动开发服务器

```bash
npm run dev
```

浏览器打开 http://localhost:3000,注册账号即可开始使用。

### 生产构建

```bash
npm run build
npm start
```

## 📱 多端访问

- **局域网访问**:同一 Wi-Fi 下的手机 / 平板可通过 `http://<电脑IP>:3000` 访问(需设置 `AUTH_TRUST_HOST=true`)
- **公网访问**:使用 [ngrok](https://ngrok.com) 等隧道工具将本地端口暴露到公网,`AUTH_TRUST_HOST=true` 已支持动态域名,无需修改代码配置
- 界面为移动端优先设计,手机浏览器体验最佳

## 📁 目录结构

```
border-helper-next/
├── src/
│   ├── app/                  # App Router 页面与 API 路由
│   │   ├── (auth)/           # 登录 / 注册
│   │   ├── (main)/           # 主界面(home、my-warriors、my-inventory、my-teams、battle、settings)
│   │   └── api/              # 认证、游戏数据、阵容、战报、数据迁移等接口
│   ├── components/           # 组件(布局、武将卡片、战报、宝物等)
│   ├── lib/
│   │   ├── auth/             # NextAuth v5 配置与中间件
│   │   └── db/               # Drizzle schema 与数据库连接
│   └── types/                # 类型定义
├── scripts/
│   ├── extract-game-data.js  # 游戏数据提取脚本
│   ├── seed-database.ts      # 种子数据导入脚本
│   └── output/               # 提取的游戏数据 JSON
├── drizzle.config.ts         # Drizzle Kit 配置
└── demonstration/            # 演示截图
```

### 数据模型

- 基础数据(种子,只读):`camps` 阵营、`arms_types` 兵种、`warriors_base` 武将、`tactics_base` 战法、`artifacts_base` 宝物、`arms_specs` 兵种特性
- 用户数据:`users` / `user_profiles` 账号与画像,`user_warriors` / `user_tactics` / `user_artifacts` 用户持有
- 队伍:`teams` 队伍、`lineups` 阵容、`lineup_groups` / `lineup_group_members` 阵容分组
- 战斗:`battle_settings` 对战设置、`battle_reports` 战报

## 📸 项目截图

| 武将 | 模拟配队 |
| --- | --- |
| ![武将](demonstration/warrior.png) | ![配队](demonstration/team.png) |

| 宝物配置 | 模拟对局 |
| --- | --- |
| ![宝物](demonstration/artifact.png) | ![模拟对局](demonstration/battle.png) |

| 图像化战报 | 主页 |
| --- | --- |
| ![战报](demonstration/report.png) | ![主页](demonstration/home.png) |

## ⚠️ 免责声明

本项目为个人学习 / 兴趣项目,程序内对局数据由作者自行收集整理,**不保证完全正确,仅供参考**;与网易《率土之滨》官方无任何关联。

## 📄 许可

项目内未附带 LICENSE 文件,代码仅供学习交流,**未经授权请勿用于商业用途 原项目地址：https://github.com/zzbChina/BorderHelper **。
