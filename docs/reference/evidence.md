---
title: 证据索引
outline: [2, 3]
---

# 证据索引

实机证据的判据是**命令原文与退出码**,不是结论转述。每一份证据文件都含机器矩阵、二进制版本与日期。
下表由构建时读取 `daedalus-core` 最新 release 的 git tree 生成。

<EvidenceIndex />

## 证据目录

| 目录 | 放什么 | 入口 |
| --- | --- | --- |
| 跨机 | 异构节点入场、跨机 Plan、规模用例、落点体检 | [tests/fleet/EVIDENCE/](https://github.com/Daedalusys/daedalus-core/tree/main/tests/fleet/EVIDENCE) |
| 实机 | bootc 启动与切换、ISO 构建、插件构建期硬化、事务端到端、非 root 审计、atomic 节点上的策略写入 | [tests/real-machine/logs/](https://github.com/Daedalusys/daedalus-core/tree/main/tests/real-machine/logs) |
| 沙箱 | Landlock 自加约束的探针与自校验 | [tests/landlock/EVIDENCE/](https://github.com/Daedalusys/daedalus-core/tree/main/tests/landlock/EVIDENCE) |

## 其它三仓

`daedalus-sdk`、`daedalus-plugins`、`daedalus-agent` 不单独存放实机证据文件:
它们的正确性由各自的单元测试与漂移测试守住,端到端与实机证据集中在 `daedalus-core` 的测试树里。

## 怎么读一份证据

1. **执行入口**:每份文件第一段给出跑的脚本与参数。
2. **执行日期与执行人**:写明什么时候跑的。
3. **被验对象**:控制面与被控端的 commit、二进制 sha256、靶场与镜像 sha256。
4. **原文粘贴**:每一段是真实输出原文;不符之处与未验证项集中在文件末尾的专门一节,不隐瞒。
5. **判定独立于被验对象**:尽量只采信目标机上事实的输出(例如目标机自己的包管理器查询结果),
   不采信被测组件自报的 `status` / `result` / `tx_id`。

> **权威来源**:`daedalus-core/tests/**/EVIDENCE*.md`(生成)、
> `daedalus-core/AGENTS.md`(证据归档约定)
