---
title: 常见问题
outline: [2, 3]
---

# 常见问题

## 能上生产吗

不能,当前形态是 alpha 试用镜像。理由不是功能没做完,而是三件事还没有收口:

- 能力服务器默认不由 systemd 启动,客户端直连时拿不到进程身份隔离、只读根、系统调用过滤与凭据隔离
  —— 详见 [安全与信任](./security.md)。
- 非 root 身份下的审计落点还没有在发布件里修好
  ([daedalus-core#252](https://github.com/Daedalusys/daedalus-core/issues/252))。
- 跨机的演示层、controller runtime 与评估 harness 还在 P4 / P5。

评估用的最短路径是 [快速开始](./quickstart.md):下载、校验、QEMU 起机、跑一次带回滚的事务。

## 审计日志在哪,怎么验

- root 身份写的审计落在 `/var/log/daedalus/audit.jsonl`。
- 非 root 身份的落点按写者而异:copilot 有 `$HOME` 回退,能力服务器没有
  ([daedalus-core#252](https://github.com/Daedalusys/daedalus-core/issues/252))。
- 验链:`sudo daedalus-audit verify --log-path /var/log/daedalus/audit.jsonl`。
  链是 `SHA256(timestamp + identity + tool + args_str + outcome + prev_hash)`,创世哈希为 64 个 `0`。
- 审计文件只经 `daedalus-audit` CLI 与 SDK 的审计入口写入;直接改文件一定会打断链。

## 为什么只有 alpha

alpha 指的是**形态**而不是功能清单:镜像跑在 QEMU 里、带公开口令的试用账号、策略真源在只读镜像里、
系统级变更走 bootc 而不是包管理器。把它标成 alpha 是为了让试用者不去承担生产环境的期待。
功能面的完成度见 [状态与版本](./status.md)。

## 能力插件到底是几个

以 release 里的 manifest 为准:最新发布共 <FactCount kind="caps" /> 个能力插件。
上游 `daedalus-plugins` 的 README 标题写的是「13」—— 那份 README 写在事务写通道
`daedalus.tx` 落进插件仓之前,它的索引表里也没有 `tx`,标题与表格都停在当时的状态。
站点不抄那个数字:能力清单由构建时从 `daedalus-plugins` 最新 release 的 manifest 现拉生成,
见 [能做什么](./capabilities.md)。各仓 README 与站点数字不一致的地方都记在
[维护表](../reference/maintenance.md)。

## SDK 顶层包到底几个

同样以 release 为准:最新发布共有 <FactCount kind="sdkPackages" /> 个顶级 Go 包。
口径是「顶层目录下直接放着 `.go` 文件」,与 `go list` 在模块根看到的集合一致。
上游 SDK 仓的 README 与 `ARCHITECTURE.md` 各自写的数量互不一致,以 release tag 的目录树为准;
索引见 [SDK](../dev/sdk.md)。

## 客户端自带 shell 就算没边界吗

算。客户端用自己的 shell 跑的动作一行都不进 Daedalus 的哈希链。
边界不在客户端里,在它走哪个通道:要写走 `daedalus.tx`,要读走能力服务器的工具。
完整口径见
[daedalus-core 的外部 AI 客户端接入契约](https://github.com/Daedalusys/daedalus-core/blob/main/docs/ai-client-integration.md)。

## 怎么接 Claude Code / Codex / opencode

在节点上跑 `daedalus-host mcp-config --client <claude-code|opencode|codex>` 生成配置,
不要手抄服务器路径(它是本机安装位,会变)。再把客户端自带的 shell 与写文件工具关掉 ——
留着就等于没有边界。

## 数据会被送到云端吗

只有 copilot 的语言模型调用会出网,适配器是 OpenAI 与 Anthropic 的云端接口,
也可以指向自建的 OpenAI 兼容网关(`DAEDALUS_LLM_BASE_URL`)。
密钥从环境变量或用户配置读取,不进镜像(systemd 侧用 `LoadCredential`)。
能力服务器本身不联网。

## 能自己写一个能力插件吗

能。见 [写一个新能力插件](../dev/plugin-development.md):目录布局、manifest 字段、构建与发布链、
以及它在沙箱里的位置。

## 跨机上怎么装

两种形态并存是常态:1 台 `daedalus-atomic` 当控制面,其余机器先装 `daedalus-agent`;
满意之后逐台把 agent 换成 atomic。形态语义见 [跨机控制面](../dev/fleet.md)。

> **权威来源**:`daedalus-core/docs/ai-client-integration.md`、
> `daedalus-sdk/audit/`、`daedalus-core/VISION.md`、
> `daedalus-plugins/README.md`(上游漂移的来源)
