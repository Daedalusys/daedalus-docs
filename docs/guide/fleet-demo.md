---
title: 跨机 5 分钟 demo
outline: [2, 3]
---

# 跨机 5 分钟 demo

> **脚本尚未合入。** 跨机的引擎与真机证据已经存在,但「一条命令把 plan submit → 各机执行 →
> 半路失败整批停 跑一遍给你看」的演示层还没做。见
> [daedalus-core#294](https://github.com/Daedalusys/daedalus-core/issues/294)。
> 跟踪进度以该 issue 为准。

## 现在有什么

跨机那条线跑通的部分写在证据里,判据是命令原文与退出码:

- **四台异构 guest 的跨机 Plan**:Ubuntu / Debian / RHEL / CentOS Stream 四种宿主,跨机 Plan 全轮通过,
  含人审恢复腿 —— 证据在
  [2026-11-15-plan-c-e2e.md](https://github.com/Daedalusys/daedalus-core/blob/main/tests/fleet/EVIDENCE/2026-11-15-plan-c-e2e.md)。
- **规模**:进程内假节点的规模用例全绿 ——
  [2026-11-16-fleet-scale-200.md](https://github.com/Daedalusys/daedalus-core/blob/main/tests/fleet/EVIDENCE/2026-11-16-fleet-scale-200.md)。
- **落点体检**:rpm 与 apt 两条分支各自通过 ——
  [2026-11-16-landing-check.md](https://github.com/Daedalusys/daedalus-core/blob/main/tests/fleet/EVIDENCE/2026-11-16-landing-check.md)。
- **异构节点入场**:RHEL 9.9 与 AlmaLinux 9 的 agent 全链路 ——
  [2026-11-13-rhel-e2e.md](https://github.com/Daedalusys/daedalus-core/blob/main/tests/fleet/EVIDENCE/2026-11-13-rhel-e2e.md)、
  [2026-11-12-almalinux9-e2e.md](https://github.com/Daedalusys/daedalus-core/blob/main/tests/fleet/EVIDENCE/2026-11-12-almalinux9-e2e.md)。

完整的跨机证据目录:
[daedalus-core/tests/fleet/EVIDENCE/](https://github.com/Daedalusys/daedalus-core/tree/main/tests/fleet/EVIDENCE)。

## 今天为什么还不能「一条命令」

引擎验过的那条路径目前要手工拼:KVM 宿主起 guest、备共享 PKI、设一组环境变量、
自己编译控制面二进制,再跑端到端脚本,最后从几百行日志里找「整批停住了」那一行。
演示层要做的是把这条已经验过的路径固化成固定夹具 + 一条命令 + 一页可粘贴摘要。

issue 里写明的提案入口(提案中的命令名,**尚未合入**,以 issue 为准):

- 无 KVM / 无网络的本机腿:复用一个固定的三节点夹具(一台正常 + 一台失败 + 一台待跑),
  打印出同样的摘要,让没有靶场的人也能看到结论。
- 真机腿:复用四台异构矩阵 + 一份固定的「半路失败」夹具(失败节点落在第一批),
  一条命令起机 → 装 agent → 建控制面 → 提交 Plan → 打印摘要。

每次运行把摘要落到证据目录,沿用现有证据格式。

## 想现在就看引擎行为

- 读上面几份证据:每一段都是真实输出原文,含机器矩阵、二进制版本与日期。
- 读 [跨机控制面](../dev/fleet.md):Plan 生命周期、批次与整批停住语义、人审边界。

> **权威来源**:`daedalus-core/tests/fleet/EVIDENCE/`、
> [daedalus-core#294](https://github.com/Daedalusys/daedalus-core/issues/294)、
> `daedalus-core/VISION.md` §10(跨机阶段)
