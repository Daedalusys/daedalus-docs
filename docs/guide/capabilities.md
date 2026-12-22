---
title: 能做什么
outline: [2, 3]
---

# 能做什么

Daedalus 的能力面由一组官方能力插件(capability plugin)构成:每个插件是一个独立的 Go 静态二进制,
以 MCP stdio 服务器形态被宿主发现、校验、启动,并受同一个策略网关约束。这一页列出最新发布里的
能力清单(生成数据)以及三类能力的边界。

<CapabilityTable />

## 三类能力

| 类型 | 做什么 | 典型插件 | 边界 |
| --- | --- | --- | --- |
| **读** | 只读观测:文件、进程、系统信息、审计回放 | `daedalus.fs`(读工具)、`daedalus.proc`、`daedalus.sysinfo`、`daedalus.osstate`、`daedalus.trace`、`daedalus.dupe`、`daedalus.snapshot` | 路径越界返回 `Access denied`;不落任何状态变更 |
| **查** | 面向某类资源的只读查询 | `daedalus.pkg`、`daedalus.service`、`daedalus.blueprint`(list/inspect) | 只观测不改状态;状态变更一律移交事务通道 |
| **改** | 会改变系统状态的操作 | `daedalus.tx`、`daedalus.shell`、`daedalus.fs`(写工具)、`daedalus.blueprint`(apply/remove)、`daedalus.diskclean`、`daedalus.organize` | 经策略网关、档位表与确认令牌;每次副作用都进哈希链审计 |

### 改的三种通道

- **事务通道**(`daedalus.tx`):对 `service` / `task` / `container` 三类资源的状态变更,MCP 侧唯一写入口。
  `tx_apply` 提交事务,真正的执行由 core 的事务 CLI `daedalus-tx` 落地(`begin → propose → apply → rollback`),
  失败可回滚。
- **确认令牌通道**(`daedalus.blueprint`、`daedalus.diskclean`、`daedalus.organize`):
  先 `render` / `plan` 生成单次有效、带过期时间的 `confirm_token`,再用令牌执行。
  `diskclean` 与 `organize` 的副作用最终仍经 `daedalus-tx` 的适配器落地。
- **受限直写**(`daedalus.fs` 的写工具、`daedalus.shell`):路径与命令白名单是硬边界,
  白名单外一律拒绝(命令越界返回 rc 126,超时返回 rc 124,不是静默失败)。

## 命名语义:目录名不是系统组件

插件目录名 / `id` 是**稳定技术标识符**(被 systemd 单元、CI、import 路径与 copilot 硬编码引用锁定),
`name` 字段是**人类可读显示名**。两者分离,改显示名不影响任何机器行为。

| 插件 | 它是「提供某能力的插件」 | 它不是 |
| --- | --- | --- |
| `daedalus.shell` | 受控命令执行能力(命令白名单沙箱) | 不是 shell 解释器 |
| `daedalus.service` | 只读服务状态查询能力 | 不是 systemd 服务,也不改服务状态(状态变更走 `daedalus.tx`) |
| `daedalus.pkg` | dnf/rpm 只读包查询能力 | 不是包管理器 |
| `daedalus.fs` | 路径作用域文件读写能力 | 不是文件系统本身 |
| `daedalus.dupe` | 大文件与重复文件只读扫描 | 不是删除工具(删除走 `daedalus.diskclean`) |
| `daedalus.proc` | 进程只读侦察 | 不是进程控制(`kill` / `signal` 走 `daedalus.tx`) |
| `daedalus.snapshot` | 快照后端探测与列举 | 不是快照工具,不创建 / 不删除 / 不回滚 |
| `daedalus.trace` | 审计链回放只读视图 | 不是重放执行,也不做链完整性校验(`daedalus-audit verify`) |

## 边界之外

- 宿主绝不 spawn,也不是任何 MCP 服务器的父进程:它只发现、校验、**打印**启动命令,真正执行者是 systemd
  或用户自己。
- 插件随镜像内建,没有运行时联网安装。
- 能力清单以 `daedalus-plugins` 最新 release 的 manifest 为准;上表由构建时现拉生成,不手写。

> **权威来源**:`daedalus-plugins/<cap>/daedalus.plugin.json`(生成)、
> `daedalus-plugins/README.md`(命名语义)、`daedalus-core/AGENTS.md`(三类边界)
