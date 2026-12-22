---
title: 贡献
outline: [2, 3]
---

# 贡献

## 仓库布局

三个 Go 仓库以**平级目录**形态 clone,仓名必须与主仓 `go.work` 的路径对应;
`daedalus-agent` 是独立模块、独立构建独立发版,不在这条桥里。

```
daedalus-core/      # 镜像编排 + core runtime + copilot 源码;go.work 在这里
daedalus-sdk/       # 公开 contract 仓
daedalus-plugins/   # 能力插件 monorepo
daedalus-agent/     # 异构被控端单二进制(独立模块)
```

`just verify-dev-layout` 守这条布局:兄弟仓就位 + `go.mod` 的模块路径匹配。

## go.work

主仓的 `go.work` 是三仓平级开发桥:`use` 各能力模块,并对 SDK 的各个 `require` 版本各钉一行
`replace` 指向 `../daedalus-sdk`。workspace 级的 replace 覆盖各模块内的 replace,
否则会撞「conflicting replacements」。

`go.work` 不入库,入库的是 `go.work.example`:clone 之后 `cp go.work.example go.work`。
每条 replace 的版本必须跟着 workspace 内某个模块的实际 `require` 走。

## just 命令

| 命令 | 做什么 |
| --- | --- |
| `just sync` | 把 `files/`、`plugin/` 同步进 vendor 树 |
| `just build` | sync + 构建镜像 |
| `just test` | 全量测试 |
| `just go-build` / `just go-test` | 只跑 Go 部分 |
| `just plugin-pack` | 构建 Go 二进制 → 同步进插件目录 → 打 zip → 解包落安装态 |
| `just copilot-plugin` | 只打 copilot 插件的安装态 |
| `just blueprint-embed` | 复制蓝图数据进 `//go:embed` 目标 |
| `just fetch-plugins` | 按钉死的 tag 取插件 release 资产 |
| `just i18n-sync` | 双向校验 manifest 的 locale 声明与 locale 文件 |
| `just verify-dev-layout` | 守四仓平级布局 |
| `just verify-image` | 断言镜像里没有源码残留 |
| `just verify-pins` | 守跨仓钉的一致性 |
| `just iso` / `just qemu` | 造 ISO / 起虚拟机验 |

## 门禁清单

| 门禁 | 守什么 |
| --- | --- |
| 注释语言门禁 | 四仓源码、脚本、配置里的注释必须是英文;标识符与字符串字面量不受约束 |
| 结构卫生门禁 | 文件行数上限(Go 非测试 / Go 测试 / shell / TypeScript 各有阈值),只许减不许增 |
| 工作流卫生门禁 | Actions 用 `uses` 钉到具体 SHA、显式持久化凭据、无 `pull_request_target` |
| 跨仓钉门禁 | 钉文件、go.mod、workspace 模板、构建工作流、取料脚本五处一致 |
| 凭据留存面取证 | 发布产物的 `.git/` 与凭据载体、Actions cache 条目形状 |
| release 同步门禁 | 插件仓 main 领先 latest release 时变红 —— 合并后必须补一次发版 |
| SDK 版本一致性门禁 | 各能力模块 `require` 的 SDK 版本与 CI 变量一致 |

注释尺子:留 why(为什么这么做、实测日期与 issue 号、不变量),删 what(复述代码)、
删现状陈述(会随时间腐烂)、删进度痕迹(计划编号、轮次)、删精确行号引用。

## 跨仓钉

`daedalus-core/files/scripts/cross-repo-pins.env` 是跨仓制品边的事实源,钉 SDK 与 plugins 两条边。
消费点:core 的 `go.mod` require、`go.work.example` 的 workspace replace、构建工作流的 SDK 检出 ref
与插件 `gh release download --tag`、取料脚本。

**没有「回退默认分支 / 取 latest」的路径** —— 同一个 commit 隔天重跑会拿到不同依赖,
证据链在最底层就断了。改钉文件 = 一次显式的跨仓升级,改完必须重跑镜像构建与实机证据。

第三条边(打包器)不钉在这个文件里:它钉在插件仓自己的 release 工作流上(打包器 commit + 精确 Go 版本),
由那条边的 owner 自己校验。

## 贡献到本站点

本仓是文档站,内容分三类,规则是硬约束:

- **机器生成**:能力清单、SDK 包索引、版本矩阵、发布资产、证据索引。
  这些只能由 `scripts/generate-facts.mjs` 生成,页面里不手写任何数量或版本号。
- **手写叙述**:概念、动机、步骤、边界。每页写明权威来源,并登记在
  [维护表](../reference/maintenance.md)。
- **只放链接**:pkg.go.dev、四仓 README 与 ARCHITECTURE、原始证据文件。

改动流程:先改手写页 → 在维护表登记 → `npm run docs:build` 本地过一遍
(内建死链检查,坏链直接红)→ 提 PR。生成物不入库,构建时现拉。
