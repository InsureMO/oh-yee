# oh-yee (Yee) 开发规范

> 本文件是 oh-yee 仓库的特有规范。系统所有者的跨仓库公共约定（`knowledge/coding-standards.md`）在其私有中央仓库，外部贡献者不可见——**关键红线在本文件自含**。
> 校对状态：初稿 2026-12-24，待所有者校对。

开源 MIT monorepo（**pnpm** workspace），发布到公共 npm：

| 包 | 内容 |
|---|---|
| `@rainbow-oh/yee-c` | 65+ 基础 UI 组件（father 构建，dumi 文档站） |
| `@rainbow-oh/yee-x` | AI 会话组件 |
| `@rainbow-oh/yee-tools` | TS 工具函数 |

**下游消费方**：li-pd-ui / li-pdtmp-ui / li-formula-ui（私有项目）——每次发版都波及它们，公共 API 变更须评估下游升级成本。

## 包管理器与命令

- **pnpm**（lockfile 是 pnpm-lock.yaml）——不要用 npm/yarn 装依赖。
- 根命令按包透传：`pnpm build` / `pnpm dev` / `pnpm lint` / `pnpm test`；单包工作用 `pnpm --filter @rainbow-oh/yee-c <cmd>` 或进包目录。
- yee-c：构建 father，文档站 dumi（`dev`/`docs:build`），测试 vitest。

## 质量门

- `pnpm lint` 是三合一：lint:es（eslint）+ lint:css（stylelint）+ **lint:tokens**（`scripts/check-token-naming.js`，设计 token 命名检查——新增样式 token 前先读这个脚本了解命名纪律）。
- 提交前：对应包 lint + test 过，prettier 已 format。
- 【硬】组件代码不使用超出 peerDependencies（react >=18）范围的 API。

## 发布纪律（changesets）——细节见 `./release-step.md`，此处只写红线

- 【硬】**每个改变包行为的 commit 必须随身携带 changeset 文件**：改完代码跑 `pnpm changeset` 生成 `.changeset/*.md`，与代码**同一 commit** 提交——不先提交代码后补 changeset。
- 【硬】发版（`changeset version` → commit → push main → tag → push tag）的顺序约束与两道 CI 守卫，见 release-step.md 的两个真实踩坑案例——顺序错了 workflow 会挂。
- 发版动作（推 tag 触发 release.yml 发 npm + 建 GitHub Release）由所有者执行；**agent 的终点 = 代码 + changeset 文件就绪**。
- semver 由 changeset 声明决定：动公共组件 props/导出 = major 候选。

## 下游影响

- 新组件 / 新增可选 props → minor，下游可选升级。
- 改已有组件行为或 props 语义 → 评估 li-pd-* 三项目受影响面，在 changeset 描述里写明。
- 【硬】本仓库**开源公开**：组件与文档里禁止出现公司内部环境信息（租户名、内网地址、内部系统名）。

## Commit

- conventional 建议格式，scope 用包名：`feat(yee-c): ...` / `fix(yee-tools): ...`（无 husky 强制——现状）。

## 雷区

- `dist/` `lib/` `es/` 是构建产物，禁止手改。
- `.changeset/` 已有的说明文件是发版输入，只新增自己的，不改别人的。
- 禁止用 `--no-verify` 或移除 CI 守卫的方式绕过发布校验。
