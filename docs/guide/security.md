---
title: 安全与信任
outline: [2, 3]
---

# 安全与信任

Daedalus 的边界分三段:模型与能力的边界、强制与沙箱的边界、证据与验证的边界。
本页说明每一段由什么强制,以及**目前还没有守住的地方**。

## 哈希链审计

每一次 MCP 工具调用、copilot 翻译、安全拒绝、确认、用户编辑与宿主操作都进同一条哈希链:

- 创世哈希为 64 个 `0`;条目哈希 = `SHA256(timestamp + identity + tool + args_str + outcome + prev_hash)`。
- 追加时对文件加排他 `flock`,并以 `sort_keys` 的紧凑 JSON 序列化参数,保证字节级可复算。
- 写入路径唯一:Go 侧经 SDK 的 `audit.LogAudit`,copilot 经 `daedalus-audit` CLI。任何直接改写审计文件的行为都会打断链。

验链:

```bash
sudo daedalus-audit verify --log-path /var/log/daedalus/audit.jsonl
```

## 人在环档位

受控变更分三档,档位表在 `/etc/daedalus/agent-autonomy.toml`(root 可改,AI 改不了;服务启动时读一次):

| 档位 | 语义 |
| --- | --- |
| `auto` | AI 自己执行 |
| `confirm` | 需要一张匹配作用域的预授权条子(grant) |
| `human` | 需要人批准一条待办,AI 只拿到提案与将执行的 argv |

危险名单复用策略里的 `high_risk_services`(裸名前缀语义,对所有 kind 生效);
`high_risk_tasks` / `high_risk_containers` 是可选的 kind 维度列表。**名单读不到或损坏,服务器拒绝启动** ——
不按「名单为空」继续跑。

## 路径与命令白名单

- **路径**:`policy.toml` 的 `fs.allowed_dirs` 决定可读可写的根;路径校验拒绝相对路径、空字节与 `..`,
  并对 `realpath` 结果做前缀边界检查(`/home` 不匹配 `/home2`)。
- **命令**:白名单只允许固定几个二进制目录里的固定命令,带参数规则;直接以 argv 执行,不经 shell 包装,
  环境变量清空,超时有上限,拒绝返回 rc 126、超时返回 rc 124。
- 白名单是**全量替换**语义:`ALLOW_COMMANDS` 环境变量是整体替换,不是追加。

## 两段沙箱边界

| 边界 | 谁提供 | 客户端直连(stdio spawn)时 |
| --- | --- | --- |
| 路径边界 | `policy.toml` + `pathguard` | **在** |
| 命令白名单 | `policy.toml` + `shellpolicy` | **在** |
| 事务档位 / 条子 / 绑定执行者 | `daedalus.tx` + 档位表 | **在** |
| 哈希链审计 | 插件内 SDK 审计入口 | **在**(落点按写者而异,见下面的缺口) |
| 进程身份隔离(`DynamicUser`) | systemd 单元 | **不在** |
| 只读根 / 只读家目录(`ProtectSystem=strict`、`ProtectHome=read-only`) | systemd 单元 | **不在** |
| 私有 `/tmp`(`PrivateTmp`) | systemd 单元 | **不在** |
| 系统调用过滤 + W^X(`SystemCallFilter`、`MemoryDenyWriteExecute`) | systemd drop-in | **不在** |
| 凭据隔离(`LoadCredential`) | systemd drop-in | **不在** |

推论:**客户端用哪个用户跑,服务器就以哪个用户跑。** 想让路径与命令边界有意义,用一个低权限账号跑客户端,
而不是日常登录账号。

镜像里的能力服务器默认不由 systemd 启动 —— 构建期只 enable 少数一次性初始化服务,
能力单元是渲染好放着的。因此今天真实运行的路径常常是客户端自己 spawn,
进程外那一套硬化不在场,只剩应用层边界(路径与命令白名单、档位表、哈希链审计)。

## 已知缺口

| 缺口 | 现状 |
| --- | --- |
| [daedalus-core#252](https://github.com/Daedalusys/daedalus-core/issues/252):能力服务器的审计写入没有 `$HOME` 回退 | 非 root 且未显式配审计路径时,写不进去。写型工具 fail-closed 返回错误(副作用已发生),其余插件只告警、工具照常成功。**修复已在 SDK 发布**,但当前发布钉的 SDK 版本仍早于它,发布件未带上 —— 见下表 |
| 进程外硬化默认不在场 | 能力服务器默认不由 systemd 启动,客户端直连时拿不到 `DynamicUser` / 只读根 / seccomp / 凭据隔离。唯一办法是不自连:让 systemd 跑服务器,客户端用远程传输接(远程传输本版尚未提供) |
| Go 侧 MCP 字符串翻译未做 | 插件 manifest 声明了 locale,Go 侧的能力服务器仍只输出英文 |
| `blueprint.write` 事务适配器未落地 | 蓝图应用走自己的确认令牌通道,不在 `daedalus-tx` 的适配器注册表里 |
| 控制面单点 | hub-spoke 是显式选择,单控制面的 HA 走「故障后单次 boot 恢复 + 审计链字节可验」,不做集群 |

跨仓钉的版本(SDK 与 plugins 发布件)如下,发布件是否带上某个 SDK 修复取决于这张表:

<PinsTable />

> **权威来源**:`daedalus-core/AGENTS.md`(哈希链 / 沙箱 / 档位)、
> `daedalus-sdk/audit/`、`daedalus-sdk/shellpolicy/`、`daedalus-sdk/pathguard/`、
> `daedalus-core/docs/ai-client-integration.md`(两段边界的实测口径)
