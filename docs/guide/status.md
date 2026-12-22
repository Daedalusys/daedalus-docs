---
title: 状态与版本
outline: [2, 3]
---

# 状态与版本

这一页回答两个问题:现在成熟到哪一步,以及跑的是哪一版。
版本矩阵由构建时现拉生成,不手写。

## 版本矩阵

<VersionMatrix />

四个仓库各自独立发版,发版节奏不同步。跨仓制品边由 core 的钉文件固定,发布件不会在隔天重跑时拿到不同依赖:

<PinsTable />

## 五层成熟度

| 层 | 现状 | 边界 |
| --- | --- | --- |
| **镜像** | alpha 试用镜像可下载、校验、QEMU 起机;bootc 原子部署,一键回滚;镜像内自带端到端自检 | 试用凭据是公开口令;ISO 那条腿因 guest 拉不到镜像仓库而记为外部阻塞,不晋级到 release |
| **插件** | 官方能力插件以 zip + 逐条目 sha256 分发,构建期交叉核对 manifest 的工具列表与二进制自报的 `tools/list`,以及 `resources[].kind` 是否在启用的 kind 集合内 | 插件随镜像内建,没有运行时联网安装;外部作者的插件各自维护在各自仓库 |
| **安全** | 哈希链审计、策略 fail-closed 加载、三档人在环、systemd 硬化配置齐备 | 非 root 审计落点的 `$HOME` 回退在发布件里尚未生效;能力服务器默认不由 systemd 启动,进程外硬化常常不在场 |
| **跨机** | 跨机 Plan 的引擎在真机与进程内规模两处验过;节点注册表、失败分桶、整批停住语义已落地 | 演示层未合入(见 [跨机 5 分钟 demo](./fleet-demo.md));Plan 调度器与 RPC 服务端属于 P4,尚未接上 reconcile |
| **产品化** | alpha 试用形态可跑;文档站自身上线 | controller runtime(reconcile / list-watch)、示例与评估 harness 仍排在 P4 / P5 |

## 未完成项

| 项 | 归属 | 说明 |
| --- | --- | --- |
| [daedalus-core#294](https://github.com/Daedalusys/daedalus-core/issues/294) | 跨机 | 跨机 5 分钟 demo 的演示层未合入:引擎验过,但没有固定夹具 + 一条命令 + 可粘贴摘要 |
| [daedalus-core#2](https://github.com/Daedalusys/daedalus-core/issues/2) | 产品化 | VISION 的 P4 —— reconcile 循环 / list-watch / 动态注册 / events 流 |
| [daedalus-core#3](https://github.com/Daedalusys/daedalus-core/issues/3) | 产品化 | VISION 的 P5 —— 文档 / 示例 / 评估 harness 运营化 |
| [daedalus-core#252](https://github.com/Daedalusys/daedalus-core/issues/252) | 安全 | 能力服务器的审计写入没有 `$HOME` 回退;修复已在 SDK 发布,发布件尚未带上 |
| [daedalus-core#188](https://github.com/Daedalusys/daedalus-core/issues/188) | 安全 | atomic 节点上策略真源在只读 composefs 上,`policy.set` 恒失败 —— 设计上的 fail-closed,策略变更走镜像重建 |
| SDK 侧 Go 字符串翻译 | 插件 | manifest 声明的 locale 尚未在 Go 侧的能力服务器生效 |
| `blueprint.write` 事务适配器 | 插件 | 蓝图应用走自己的确认令牌通道,未进 `daedalus-tx` 适配器注册表 |

## 证据

实机证据的判据是命令原文与退出码,不是结论转述。完整索引见 [证据索引](../reference/evidence.md);
跨机那条线的证据目录是
[daedalus-core/tests/fleet/EVIDENCE/](https://github.com/Daedalusys/daedalus-core/tree/main/tests/fleet/EVIDENCE)。

> **权威来源**:`daedalus-core/VISION.md`(路线与阶段)、
> `daedalus-core/files/scripts/cross-repo-pins.env`(跨仓钉)、
> `daedalus-core/tests/fleet/EVIDENCE/`(跨机证据)、各仓 release 资产(生成)
