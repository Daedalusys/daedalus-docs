---
title: 写一个新能力插件
outline: [2, 3]
---

# 写一个新能力插件

一个新能力插件 = 一个子目录 + 一份 manifest + 一个独立 Go 模块 + 一个 stdio MCP 服务器。
本页按落地顺序走一遍:目录、manifest、模块、测试、发布、沙箱接入。

## 1. 目录

```
<cap>/
├── daedalus.plugin.json      # manifest
├── cmd/daedalus-<cap>/       # Go 源码(stdio MCP 服务器)
├── bin/daedalus-<cap>        # 构建产物,不入库
├── go.mod / go.sum
└── i18n/                     # 可选:locale 文件
```

目录名就是插件 id 的后缀(`fs/` ↔ `daedalus.fs`),**永不改**:它被 systemd 单元、CI、import 路径
与 copilot 的硬编码引用锁定。显示名写在 manifest 的 `name` 字段,只影响展示层。

## 2. manifest

```json
{
  "id": "daedalus.example",
  "name": "Daedalus Example",
  "version": "0.1.0",
  "api_version": "0.1.0",
  "license": "MIT",
  "type": "capability",
  "runtime": { "name": "native" },
  "executable": "bin/daedalus-example",
  "tools": ["example_query"],
  "permissions": {
    "read": ["/etc/example"],
    "write": []
  }
}
```

规则:

- `id` 匹配 `^[a-z0-9]+(\.[a-z0-9]+)*$`。
- `tools` 必须与二进制 stdio 的 `tools/list` 一致 —— 构建期会交叉核对,不一致直接拒构建。
- `permissions` 是**声明式**的:manifest 声明的能力必须 ⊆ 策略里强制执行的值。
- `resources` 只在插件真的管理某类资源时才写;`resources[].kind` 必须是策略 `enabled_kinds` 里已启用的 kind。
- `checksums` 由打包器注入,不要手写。
- 声明 `resources` 的 kind 若要新增,得先在 SDK 的 `objectmodel/` 加 Kind 常量与校验分支,
  再经策略 `enabled_kinds` 放行,三处一起改。

## 3. 模块

每个能力一个独立模块,仓根没有聚合模块:

```
module github.com/Daedalusys/daedalus-plugins/<cap>
```

跨插件共享的代码提 SDK,不要在本仓共享子包。SDK 版本由 `go.mod` 的 `require` 决定,
并被 CI 的版本一致性门禁检查。

## 4. 测试

逐 cap 独立跑:

```bash
cd <cap> && go build ./... && go test ./...
```

三仓平级布局下由主仓的 `go.work` 统一解析;单仓 clone 时用 `go.work.example` 兜底。
仓内注释一律英文(由 core 仓的注释语言门禁统一守四仓);面向用户的字符串走 `i18n` 的 `t(key, ...)`。

## 5. 沙箱接入

插件装进镜像后由 systemd 直接执行,硬化配置与其它能力服务器一致:

- 单元由构建期脚本从 manifest + 策略渲染 `ExecStart`,`DynamicUser`、只读根、挂载命名空间隔离、
  系统调用过滤等 drop-in 随之生成。
- drop-in 文件名 `landlock.conf` 是历史名 —— **内容里没有 `Landlock=` 指令**(systemd 没有这个指令);
  里面是 `SystemCallFilter`、`MemoryDenyWriteExecute`、网络限制。
- 凭据经 `LoadCredential` 在运行时下发,不进镜像。
- 路径与命令边界由策略 + SDK 的 `pathguard` / `shellpolicy` 在进程内强制,越界 fail-closed。
- 审计经 SDK 的 `audit.LogAudit` 写入 —— 这是 Go 侧唯一的写入口,不要直接写审计文件。

## 6. 发布

1. 改源码 → 逐 cap 自检;
2. 提 SDK 变更时在 SDK 仓独立发版,插件仓按新版本 `require`;
3. 打 tag 发 release:release 工作流逐 cap 构建、逐 cap 打 zip、产出各 cap 的 zip 与 `SHA256SUMS`;
4. 主仓按钉死的 tag 取料,解压即校验,再进镜像。

改完合并进 main **必须发版**:主仓镜像取的是 release 资产,不发版,改动就到不了镜像,
CI 的 release-sync 门禁也会变红。

> **权威来源**:`daedalus-plugins/README.md`(目录布局与发布链)、
> `daedalus-plugins/AGENTS.md`(manifest 约定与反模式)、
> `daedalus-core/AGENTS.md`(构建期自校验与沙箱基线)
