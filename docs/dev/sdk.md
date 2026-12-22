---
title: SDK
outline: [2, 3]
---

# SDK

`daedalus-sdk` 是四层结构中的 SDK 层:公开的 contract 仓,承载对象模型、安全策略、哈希链审计、
观测缓存与 Provider/Slot 契约。本仓没有 `main.go`,不产二进制、不产镜像,只产 Go 包。
包原先住在 core 的 `internal/`,迁出后成为公开面 —— 安全边界因此从编译期转移到消费方进程的沙箱。

## 顶级包索引

<PackageTable />

上表由构建时读取 `daedalus-sdk` 最新 release 的 git tree 生成:口径是「顶层目录下直接放着 `.go` 文件」,
与 `go list` 在模块根看到的集合一致。

## 各包职责

| 包 | 职责 |
| --- | --- |
| `audit` | SHA-256 哈希链审计日志;金样向量钉住字段顺序与序列化字节 |
| `autonomy` | 档位表(`auto` / `confirm` / `human`)判定内核与出厂预设 |
| `blueprint` | 蓝图类型定义、schema 校验、渲染与确认令牌 |
| `confirmation` | 显式确认令牌契约:单次有效、带过期、成功即消费 |
| `dirs` | XDG 目录解析,state 与 tx 根路径的统一解析链 |
| `grant` | 预授权条子:作用域匹配、绑定执行者、按执行者分文件的用量账本 |
| `i18n` | locale 文件与 `t(key, ...args)`;Go 侧的能力服务器尚未接线 |
| `memoryprovider` | MemoryProvider 契约(跨会话记忆),scope 封闭枚举 + TTL |
| `objectmodel` | 对象模型 schema 单一事实源:`Kind`、`Resource`、`Object`、`Condition` |
| `pathguard` | 文件系统路径沙箱:前缀边界 + `realpath` 防逃逸 |
| `pending` | 第三档人工闸门的跨仓 wire 契约(形状、解析、id 派生、argv 指纹) |
| `pkgquery` | 包管理器抽象:rpm 优先、dnf repoquery 兜底 |
| `plugin` | 插件 manifest 解析与校验、Pack / Extract / Verify、zip-slip 防线 |
| `policy` | 策略引擎:`policy.toml` 严格加载,fail-closed,提供出厂默认值 |
| `sandbox` | Landlock 自加约束:规则解析、ABI 分档、施加与自检;**只约束调用方自己** |
| `secretprovider` | SecretProvider 契约:`secret://` 引用不持明文 |
| `shellpolicy` | 命令白名单权威实现:允许的命令、二进制目录、按命令的拒绝参数表 |
| `slot` | Provider/Slot 词汇与 Swappability 等级枚举 |
| `state` | JSONL 观测缓存:追加式、最新值、按上下文隔离 |
| `sysinfo` | 系统信息采集:os-release、cpuinfo、meminfo、网络 |
| `version` | 语义版本与构建信息 |

职责列取自 `daedalus-sdk/ARCHITECTURE.md` 的 Package Index;新增包后本表要与之一并更新,
见 [维护表](../reference/maintenance.md)。

## 仓内依赖

仓内依赖极少且全部单向,装配与接线由消费方完成:

```
objectmodel  ──>  plugin            dirs  ──>  state
policy       ──>  shellpolicy       slot  ──>  secretprovider / memoryprovider
```

规则层(`policy` / `objectmodel` / `slot`)不得反向 import 使用它们的包。

## 怎么引

消费方在 `go.mod` 里 `require` 对应版本并 `replace` 到本地检出;三仓平级时由主仓的
`daedalus-core/go.work` 统一解析。跨仓钉的版本由 core 的 `cross-repo-pins.env` 决定,见
[安全与信任](../guide/security.md) 的钉表。

SDK 只定义规则,不强制规则:运行时强制归消费方进程的 systemd drop-in。
`sandbox/` 是个例外 —— 它改变的是调用方进程自己的运行时可见面(路径白名单),
一旦施加不可撤销,因此必须一次给全。

> **权威来源**:`daedalus-sdk/ARCHITECTURE.md`、`daedalus-sdk/README.md`、
> `daedalus-sdk/<pkg>/`(包索引由 release tree 生成)
