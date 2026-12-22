---
title: 架构总览
outline: [2, 3]
---

# 架构总览

Daedalus 由四层构成、四仓承载,边界是三道。下面给出分层与拓扑,以及一条变更从入口到审计的完整走位。

## 四层结构

| 层 | 位置 | 内容 |
| --- | --- | --- |
| 代码逻辑层 | `daedalus-core/` | Go 模块根(`cmd/` 下的 core runtime 二进制 + `internal/` 契约包) |
| 插件层(源码侧) | `daedalus-core/plugin/`(copilot 插件)+ `daedalus-plugins/`(能力插件) | 官方预置插件定义:manifest + 源码 + 二进制 |
| SDK 层 | `daedalus-sdk/` | 安全核心包 + Provider/Slot 契约包,独立仓根 |
| 镜像构建层 | `daedalus-core/files/` | rootfs 落位(构建产物,非源码) |

镜像内 `opt/daedalus/plugins/` 是**安装态**(构建产物),与源码侧定义绝不同步混用。

## 四仓拓扑

| 仓 | 职责 |
| --- | --- |
| `daedalus-core` | 镜像编排 + core runtime + copilot 插件源码 + 契约缝;`daedalus-atomic` 节点上跑 |
| `daedalus-sdk` | 公开 contract 仓:对象模型、安全策略、哈希链审计、观测缓存、Provider/Slot 契约 |
| `daedalus-plugins` | 能力插件 monorepo,每个能力一个独立 Go 模块 |
| `daedalus-agent` | 单 Go 二进制,装在任意 Linux 上,做异构被控端 |

制品链:`just plugin-pack` 编译打包 → 解压校验落安装态 → `just sync` 同步 vendor 树 → `just build` 出镜像。
release zip 是分发载体,没有运行时联网安装。

## 三道安全边界

```
AI 客户端 / copilot
      │  JSON-RPC over stdio(MCP)
      ▼
[ 1 ] 模型与能力边界:类型化参数 + 只读标注 + 零裸 shell 字符串插值
      ▼
[ 2 ] 强制与沙箱边界:策略网关 + 白名单 + systemd 硬化 + 凭据隔离
      ▼
[ 3 ] 证据与验证边界:哈希链审计 + 插件 sha256 + 只读根 + 原子部署与回滚
```

每道边界的细节与当前缺口见 [安全与信任](../guide/security.md)。

<ArchitectureDiagram />

## 一条变更的走位

1. **入口**:AI 客户端调用能力服务器的工具,或 copilot 把自然语言翻译成白名单内的命令提案。
   提案由本地静态分类器定级 —— 模型不参与自标注。
2. **提案校验**:参数按 schema 校验;命令再过一次白名单与路径规则。
3. **决策**:按档位表落到 `auto` / `confirm` / `human`;需要人的档位只产出待办与将要执行的 argv。
4. **执行**:写型变更走事务通道(`begin → propose → apply → rollback`),
   每步落 journal、盖哈希链审计;需要回滚的变更带前后快照与逆序回滚计划。
5. **证据**:每次工具调用、拒绝、确认、编辑与宿主操作都进同一条哈希链,可用 `daedalus-audit verify` 复算。

跨机上,这条走位前面多一层:控制面把意图组装成 Plan,Plan 在控制面**先批审再下推**,
各机本地事务,失败分桶(瞬时失败可重试、持久失败转 dirty),落地后任何机器不自动滚后续批。

## 架构图与设计原文

- 架构图(取自 daedalus-core release):上面那张图。
- 设计原文:[daedalus-core/VISION.md](https://github.com/Daedalusys/daedalus-core/blob/main/VISION.md)、
  [daedalus-core/AGENTS.md](https://github.com/Daedalusys/daedalus-core/blob/main/AGENTS.md)、
  [daedalus-sdk/ARCHITECTURE.md](https://github.com/Daedalusys/daedalus-sdk/blob/main/ARCHITECTURE.md)、
  [daedalus-plugins/ARCHITECTURE.md](https://github.com/Daedalusys/daedalus-plugins/blob/main/ARCHITECTURE.md)、
  [daedalus-agent/README.md](https://github.com/Daedalusys/daedalus-agent/blob/main/README.md)。

> **权威来源**:`daedalus-core/plugin/README.md`(四层结构)、
> `daedalus-core/VISION.md` §3(三面架构 / 拓扑)、`daedalus-core/AGENTS.md`(三道边界)
