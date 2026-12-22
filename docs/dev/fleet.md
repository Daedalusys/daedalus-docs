---
title: 跨机控制面
outline: [2, 3]
---

# 跨机控制面

单机的保证是事务级的:一次变更带前后快照、逆序回滚计划与哈希链审计。
跨机把这套保证推进一层 —— 各机本地事务,控制面协调结果,人在 Plan 层批审。

## Plan 生命周期

| 阶段 | 做什么 |
| --- | --- |
| 组装 | 控制面把意图装成 `Plan`:意图清单、机器清单、批处理边界、影响半径、风险等级 |
| 批审 | 人看到整批的意图清单 + 影响半径 + 风险等级,一次决定;单机事务不再各自过一遍 |
| 分桶 | 调度按节点 kind(`daedalus-atomic` / `daedalus-agent`)与风险等级分桶 |
| 下发 | 批 → 机 → 意图**串行**下发;下发前做一次活性预检(只判心跳,不套用变更) |
| 落地 | 各机跑自己的本地事务;结果回报控制面,控制面汇总各机哈希链 |
| 收口 | 瞬时失败按风险等级重试或不重试;持久失败转 dirty;整批进入暂停等人在控制面处置 |

关键不变量:

- **落地后任何机器不自动滚后续批**。半成功的那一批转 dirty,后续批排队,等人处置。
- 高危操作的任何失败(瞬时或持久)立刻暂停整批;只有低危操作的瞬时失败才允许自动重试。
- 控制面只读一次注册表就跑完一批,不做每机一次全表读。
- 节点身份与观测分家:身份在 `nodes.jsonl`(整表原子替换,`node_id` 唯一,后者胜),
  观测在 `seen.log`(追加式,崩溃只丢最近的 `last_seen`,节点身份不受影响);读时折叠,同节点最后一条胜。

## 人审边界

- 审的是**整批**,不是每台机器的每笔事务。批审面 = 意图清单 + 影响半径 + 风险等级。
- 风险等级取整批里的最高值;策略可以声明哪些 `(kind, target)` 默认高危。
- agent 侧**不跑 reconcile 循环**:agent 是「等命令 + 做」,不是「对账 + 收敛」;对账在控制面。
- agent 侧的回滚是 **best-effort**:尽力回滚,失败时显式标注「best-effort rollback, not bootc」。
  `daedalus-atomic` 被控才有 bootc 那层原子回滚。
- agent 不跑蓝图 Web UI、不跑 copilot、不跑会话桌面;agent 也不存凭证仓 —— 凭证只下发不落。

## 两种被控形态

| 形态 | 是什么 | 保证 |
| --- | --- | --- |
| `daedalus-atomic` | 自维护的 Atomic OS,既是控制面节点,也是被控机器的终态 | 全部保证:本地事务 + bootc 双层回滚 |
| `daedalus-agent` | 单 Go 二进制,装在任意 Linux 上 | best-effort:回滚尽力而为,边界显式标注 |

两者互斥:迁到 atomic 后 agent 退场。入场路径是 1 台 atomic 当控制面 + 其余机器先装 agent,
满意之后逐台替换 —— 并存期是常态而不是过渡期。

## 现在到哪一步

- 引擎真机验过:四台异构 guest 的跨机 Plan、人审恢复腿、规模用例、落点体检都有证据,
  见 [跨机 5 分钟 demo](../guide/fleet-demo.md) 引用的证据目录。
- **演示层未合入**:没有「一条命令 + 可粘贴摘要」的入口,跟踪
  [daedalus-core#294](https://github.com/Daedalusys/daedalus-core/issues/294)。
- **调度器与 RPC 服务端属于 P4**:reconcile 循环与跨机 Plan 的接线还没做完,
  见 [daedalus-core#2](https://github.com/Daedalusys/daedalus-core/issues/2)。

> **权威来源**:`daedalus-core/VISION.md` §3 / §7 / §8(fleet 版语义)、
> `daedalus-core/internal/fleet/`(调度与注册表实现)、
> `daedalus-core/tests/fleet/EVIDENCE/`(真机证据)
