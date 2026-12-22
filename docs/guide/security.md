---
title: 安全与信任
outline: [2, 3]
---

# 安全与信任

Daedalus 的边界分三段:模型与能力的边界、强制与沙箱的边界、证据与验证的边界。
本页说明每一段由什么强制,以及**目前还没有守住的地方**。

## 哈希链审计

每一次 MCP 工具调用、copilot 翻译、安全拒绝、确认、用户编辑与宿主操作都进哈希链(同一落点一条链,落点见下面的「审计落点与两条链」):

- 创世哈希为 64 个 `0`;条目哈希 = `SHA256(timestamp + identity + tool + args_str + outcome + prev_hash)`。
- 追加时对文件加排他 `flock`,并以 `sort_keys` 的紧凑 JSON 序列化参数,保证字节级可复算。
- 写入路径唯一:Go 侧经 SDK 的 `audit.LogAudit`,copilot 经 `daedalus-audit` CLI。任何直接改写审计文件的行为都会打断链。

验链:

```bash
sudo daedalus-audit verify --log-path /var/log/daedalus/audit.jsonl
```

### 审计落点与两条链

[daedalus-core#252](https://github.com/Daedalusys/daedalus-core/issues/252) 已在当前发布钉里修好
(SDK 的审计落点解析与插件侧接入都随它们各自的最新发布进入发布件,见下表):

- 显式路径:`DAEDALUS_AUDIT_LOG_PATH` 是调用方意图,原样使用,不探测也不回退。
- 未显式指定时:系统路径 `/var/log/daedalus/audit.jsonl`(策略里给了 `[audit].log_path` 的插件以它为候选)
  先被探测;打不开且属于权限类 errno 时,SDK 回退到 `$HOME/.local/share/daedalus/audit.jsonl`。
  同一进程对同一候选路径只判定一次,不会把一条链拆到两个文件。
- **两条链的后果**:root 通常写系统链,非 root 通常写用户链;两个文件各自从创世哈希起链,
  不是同一条链。验链时 `--log-path` 必须指向实际落点:

```bash
sudo daedalus-audit verify --log-path /var/log/daedalus/audit.jsonl          # 系统链
daedalus-audit verify --log-path "$HOME/.local/share/daedalus/audit.jsonl"    # 用户链
```

- `daedalus.fs` 的写型工具(`write_file`、`move_file`)先写审计证据再改文件:链写不进去时直接拒绝
  (`isError=true`,目标保持不变),不再出现「副作用已发生、链上却没有记录」。
  其余插件仍是尽力而为:写失败只在 stderr 告警,工具照常返回。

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
| 哈希链审计 | 插件内 SDK 审计入口 | **在**(落点按写者而异,见上面的「审计落点与两条链」) |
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
| 进程外硬化默认不在场 | 能力服务器默认不由 systemd 启动,客户端直连时拿不到 `DynamicUser` / 只读根 / seccomp / 凭据隔离。唯一办法是不自连:让 systemd 跑服务器,客户端用远程传输接(远程传输本版尚未提供) |
| Go 侧 MCP 字符串翻译未做 | 插件 manifest 声明了 locale,Go 侧的能力服务器仍只输出英文 |
| `blueprint.write` 事务适配器未落地 | 蓝图应用走自己的确认令牌通道,不在 `daedalus-tx` 的适配器注册表里 |
| 控制面单点 | hub-spoke 是显式选择,单控制面的 HA 走「故障后单次 boot 恢复 + 审计链字节可验」,不做集群 |

跨仓钉的版本(SDK 与 plugins 发布件)如下,发布件带没带上某个 SDK 修复看这张表:

<PinsTable />

> **权威来源**:`daedalus-core/AGENTS.md`(哈希链 / 沙箱 / 档位)、
> `daedalus-sdk/audit/`、`daedalus-sdk/shellpolicy/`、`daedalus-sdk/pathguard/`、
> `daedalus-core/docs/ai-client-integration.md`(两段边界的实测口径)
