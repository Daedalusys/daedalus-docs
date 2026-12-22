# daedalus-docs

Daedalus 的文档站:试用层与开发者层两个入口,外加一个参考层。
站点上的每个数量与版本号都在构建时从 Daedalus 四个仓库的最新 release 现拉,叙述部分由人手写并逐页登记权威来源。

- **试用层** —— 快速开始、能做什么、安全与信任、状态与版本、跨机 demo、常见问题。
- **开发者层** —— 架构总览、SDK、插件参考与开发、跨机控制面、贡献。
- **参考层** —— 维护表、证据索引。

站点地址:<https://daedalusys.github.io/daedalus-docs/>

## 本地跑

```bash
npm ci
npm run docs:dev      # 起本地预览(先现拉事实,再起 VitePress)
npm run docs:build    # 构建到 docs/.vitepress/dist
npm run docs:preview  # 预览已构建的产物
```

事实生成器只读公开的 GitHub API,不需要 clone 任何 Daedalus 仓库。
本地若已登录 `gh`,带上 `GH_TOKEN` 能避开匿名调用的速率限制:

```bash
GH_TOKEN=$(gh auth token) npm run docs:build
```

## 内容规则

| 类 | 内容 | 维护方式 |
| --- | --- | --- |
| 机器生成 | 能力清单、SDK 包索引、版本矩阵、跨仓钉、发布资产、证据索引 | `scripts/generate-facts.mjs` 在构建时现拉;生成物不入库 |
| 手写叙述 | 概念、动机、步骤、边界说明 | 手写;每页写明权威来源,并登记在维护表 |
| 只放链接 | pkg.go.dev、四仓 README 与 ARCHITECTURE、原始证据文件 | 只放链接,不复制正文 |

硬约束:**页面正文不手写数量与版本号**。需要数字的地方放组件
(`<CapabilityTable />`、`<PackageTable />`、`<VersionMatrix />`、`<EvidenceIndex />`、`<PinsTable />`、
`<FactCount />`),由组件从生成的事实里取。

生成器拉不到数据时**直接失败**,不静默回退到旧数据 —— 缓存兜底会变成新的漂移源。

## 每页的权威来源

页面与权威来源、修改时机、责任人一一对应,见
[维护表](https://daedalusys.github.io/daedalus-docs/reference/maintenance)。
改页面先看那张表。

## 部署

`main` 上的提交触发 `.github/workflows/pages.yml`:装依赖 → 现拉事实 → 构建 → 部署到 GitHub Pages。
PR 与推送另有一条 `.github/workflows/check.yml`:构建(含内建死链检查)+ 凭据扫描。

## 许可

MIT,见 [LICENSE](LICENSE)。
