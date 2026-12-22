---
title: 维护表
outline: [2, 3]
---

# 维护表

这一页是站点内容的账本:**每一页手写内容的权威来源是什么、什么时候要跟着改、谁来改**。
发版时照着走一遍,页面的口径就不会各说各话。

## 三类内容

| 类 | 内容 | 谁维护 | 防漂移 |
| --- | --- | --- | --- |
| 机器生成 | 能力清单、SDK 包索引、版本矩阵、跨仓钉、发布资产、证据索引 | CI 每次构建现拉 | 生成物不入库;数字永远来自当下的 release |
| 手写叙述 | 概念、动机、操作步骤、边界说明 | 站点作者 | 每页写明权威来源;本表钉死 |
| 只放链接 | pkg.go.dev、四仓 README / ARCHITECTURE、原始证据文件 | 无 | 不复制正文 |

规则是硬约束:**机器生成的数字只能来自生成器;手写页只写叙述不写数量;只放链接的页面不复制正文。**

## 页面维护表

| 页面 | 权威来源(仓 + 文件路径) | 何时要改 | 谁改 |
| --- | --- | --- | --- |
| [首页](../index.md) | `daedalus-core/VISION.md`(定位与宣言) | 产品定位或边界变了 | 站点作者 |
| [快速开始](../guide/quickstart.md) | `daedalus-core/docs/quickstart.md`、`daedalus-core/cmd/daedalus-tx/` | 试用镜像的起机方式、默认账号、事务命令变了 | core 维护者 |
| [能做什么](../guide/capabilities.md) | `daedalus-plugins/<cap>/daedalus.plugin.json`(生成)、`daedalus-plugins/README.md`(命名语义) | 新增或下线一个能力;命名语义改动 | 插件仓维护者 |
| [安全与信任](../guide/security.md) | `daedalus-core/AGENTS.md`、`daedalus-sdk/audit/`、`daedalus-sdk/shellpolicy/`、`daedalus-sdk/pathguard/`、`daedalus-core/docs/ai-client-integration.md` | 沙箱基线、档位表、审计落点或白名单规则变了 | core 与 SDK 维护者 |
| [状态与版本](../guide/status.md) | `daedalus-core/VISION.md`(路线)、各仓 release(生成)、`daedalus-core/files/scripts/cross-repo-pins.env` | 发版;阶段推进;已知缺口关闭 | 站点作者 |
| [跨机 5 分钟 demo](../guide/fleet-demo.md) | `daedalus-core/tests/fleet/EVIDENCE/`、`daedalus-core#294` | 演示层合入;新的跨机证据入库 | core 维护者 |
| [常见问题](../guide/faq.md) | `daedalus-core/docs/ai-client-integration.md`、`daedalus-sdk/audit/`、`daedalus-core/VISION.md`、`daedalus-plugins/README.md` | 上面的来源变了,或已知缺口的结论变了 | 站点作者 |
| [架构总览](../dev/architecture.md) | `daedalus-core/VISION.md` §3、`daedalus-core/AGENTS.md`、`daedalus-core/docs/architecture.svg` | 分层、拓扑或三道边界变了 | core 维护者 |
| [SDK](../dev/sdk.md) | `daedalus-sdk/ARCHITECTURE.md`、`daedalus-sdk/README.md`(职责列) | 新增、删除或改名一个包 | SDK 维护者 |
| [插件参考](../dev/plugins.md) | `daedalus-plugins/<cap>/daedalus.plugin.json`(生成)、`daedalus-core/AGENTS.md`(manifest 字段) | manifest 字段集变了;打包或发布链变了 | 插件仓与 core 维护者 |
| [写一个新能力插件](../dev/plugin-development.md) | `daedalus-plugins/README.md`、`daedalus-plugins/AGENTS.md`、`daedalus-core/AGENTS.md` | 目录约定、manifest schema、发布流程变了 | 插件仓维护者 |
| [跨机控制面](../dev/fleet.md) | `daedalus-core/VISION.md` §3/§7/§8、`daedalus-core/internal/fleet/` | Plan 生命周期、停住语义、节点 kind 语义变了 | core 维护者 |
| [贡献](../dev/contributing.md) | `daedalus-core/AGENTS.md`、`daedalus-core/files/scripts/cross-repo-pins.env`、`daedalus-core/justfile` | 仓库布局、`just` 命令、门禁清单、跨仓钉变了 | core 维护者 |
| [维护表](../reference/maintenance.md) | 本表自身 | 页面增删或权威来源变化 | 站点作者 |
| [证据索引](../reference/evidence.md) | `daedalus-core/tests/**/EVIDENCE*.md`(生成) | 发版(证据集变化) | 站点作者 |

## 上游口径漂移记录

上游四仓各自的 README 与 ARCHITECTURE 里写死的数字已经漂了。站点不抄它们 —— 生成器现拉,
下面只记录漂移本身,供上游修。

| 上游位置 | 上游写的 | release 实测 | 处理 |
| --- | --- | --- | --- |
| `daedalus-plugins/README.md` 标题与索引表 | 能力插件数量写作 13(表里没有事务写通道那一行) | 14 | 上游待修;站点以 release 的 manifest 为准 |
| `daedalus-plugins/ARCHITECTURE.md` | 同上,写作 13 | 14 | 上游待修 |
| `daedalus-plugins/AGENTS.md` | 写作 14 | 14 | 一致 |
| `daedalus-sdk/README.md` | 安全核心包数量写作 15(另有 slot 词汇包、契约包与占位目录未计入) | 顶级 Go 包 21 | 上游待修;站点以 release 的 git tree 为准 |
| `daedalus-sdk/ARCHITECTURE.md` | 顶级 Go 包写作 21 | 21 | 一致 |
| `daedalus-core/docs/quickstart.md` | 下载链接写死一个已过期的 release 版本号 | release 资产名随 release 变 | 站点改为指向「最新 release」 |

口径说明:

- 能力插件的计数口径 = `daedalus-plugins` release 里形如 `<cap>/daedalus.plugin.json` 的文件数。
- SDK 顶级包的计数口径 = `daedalus-sdk` release 的 git tree 里,顶层目录下**直接**放着 `.go` 文件的目录数
  (与 `go list` 在模块根看到的集合一致;嵌套子包不计入)。
- 证据文件的计数口径 = `daedalus-core` release 里 `tests/` 下形如 `EVIDENCE*.md` 的文件数。

## 改站点的流程

1. 改对应的手写页;数量与版本号不写,交给生成器。
2. 在上面的页面维护表里登记(或确认)权威来源。
3. 本地跑 `npm run docs:build` —— VitePress 的内建死链检查会当场拦下坏链。
4. 提 PR;CI 会再跑一遍生成 + 构建 + 凭据扫描。
