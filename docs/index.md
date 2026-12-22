---
layout: home
title: Daedalus
titleTemplate: false
outline: false
hero:
  name: Daedalus
  text: 受控的 Linux 运维底座
  tagline: 把系统操作封装成可审计的能力插件,经策略网关与事务通道执行,每次变更留下可验证的哈希链审计记录。
  actions:
    - theme: brand
      text: 试用层
      link: /guide/quickstart
    - theme: alt
      text: 开发者层
      link: /dev/architecture
features:
  - title: 试用层
    details: 快速开始、能做什么、安全与信任、状态与版本、跨机 demo、常见问题。面向评估者与试用者。
    link: /guide/quickstart
  - title: 开发者层
    details: 架构总览、SDK、插件参考与开发、跨机控制面、贡献与门禁。面向集成者与插件作者。
    link: /dev/architecture
---

## Daedalus 是什么

Daedalus 是一套面向 Linux 主机的受控运维底座:把文件读写、包查询、服务观测、配置蓝图这类系统操作
封装成能力插件,每个插件是一个受策略约束的 MCP 服务器;插件之外的所有状态变更走事务通道,
每一步都进同一条哈希链审计日志。跨机场景下,控制面出 Plan、人在 Plan 层批审、各机本地事务、
失败分桶、best-effort 回滚。

## Daedalus 不是什么

- **不是**给 AI 客户端的裸 shell 代理。客户端自带 shell 执行的动作一行都不进 Daedalus 的审计链,
  边界不在客户端里,在它走哪个通道。
- **不是**容器编排器。调度与声明的对象是 OS 资源(`service` / `package` / `task` / `container` / `policy`),
  不是 container。
- **不是**包管理器的替代品。在 atomic 节点上,系统级包变更走 bootc 部署切换,不走近端事务。
- **不是**生产就绪的系统。当前形态是 alpha 试用镜像,边界与已知缺口见
  [安全与信任](./guide/security.md) 与 [状态与版本](./guide/status.md)。

## 现在的状态

站点里的每一个数量与版本号都由 CI 在构建时从各仓的 latest release 现拉,不在文档里手写。
当前成熟度、未完成项与证据入口见 [状态与版本](./guide/status.md);
每页的权威来源与维护责任见 [维护表](./reference/maintenance.md)。
