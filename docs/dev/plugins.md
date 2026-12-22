---
title: 插件参考
outline: [2, 3]
---

# 插件参考

`daedalus-plugins` 是能力插件的 monorepo:每个能力一个子目录、一个独立 Go 模块、一份 manifest。
下表由构建时读取最新 release 的 manifest 生成,工具列表与权限声明都是发布件的原样内容。

<CapabilityTable />

## manifest 字段

每个插件目录根部的 `daedalus.plugin.json` 声明:

| 字段 | 含义 |
| --- | --- |
| `id` | 插件标识(`daedalus.<cap>` 形态);被 systemd 单元与宿主锁定,永不改 |
| `name` | 人类可读显示名,只影响展示层 |
| `version` / `api_version` | 插件自身版本与 manifest 的 api 版本 |
| `type` | `capability`(能力插件)或 `copilot`(命令顾问) |
| `runtime` | `native`(Go 静态二进制)或 `deno` |
| `executable` | 二进制相对路径,需可执行位 |
| `entrypoint` | 宿主生成启动命令的旗标(deno runtime 由宿主自动前置 `deno run`) |
| `tools` | 该插件暴露的 MCP 工具名 |
| `permissions` | 声明式权限:`read` / `write` / `run` |
| `resources` | 声明可管理的资源:`{ kind, name }`;`name: "*"` 匹配全部 |
| `i18n` | 声明的 locale 数组,`en_US` 必定位兜底 |
| `checksums` | 打包时注入:逐条目 sha256 + manifest 规范化自摘要 |

## 宿主如何消费 manifest

`daedalus-host` 的五个子命令:

- `list` —— 列出插件与状态(degraded 的插件会被标出)。
- `inspect <id>` —— 打印 manifest 详情与完整性。
- `verify <id>` —— 按 checksums 逐条校验 sha256。
- `run-plugin <id>` —— **只打印**启动命令。
- `render-unit <id>` —— **只输出** systemd `[Service]` 片段。

宿主**绝不 spawn**,也不是任何 MCP 服务器的父进程:它只发现、校验、打印启动命令,
真正执行者是 systemd 或用户自己。degraded 插件(sha256 不匹配、id 与目录名不一致、manifest 损坏)
会被 `run-plugin` / `render-unit` 拒绝。每次宿主操作都会写一条 `host_*` 审计条目。

## 打包与发布

- 打包器 `daedalus-plugin-pack` 可复现:固定时间戳、字典序、注入 checksums、九道 zip-slip 防线。
- 插件仓的 release 工作流逐 cap 构建并打 zip,产出各 cap 的 `daedalus.<cap>.plugin.zip` 与 `SHA256SUMS`。
- 主仓构建镜像时按钉死的 tag 取料(`cross-repo-pins.env` 的 `PLUGINS_VERSION` ↔ 构建工作流的 `--tag`),
  解压即校验,checksum 不符 fail-closed。
- 构建期还会从 manifest + `policy.toml` 渲染 systemd `ExecStart`,并交叉核对 `tools` 与二进制自报的
  `tools/list`、`resources[].kind` 是否在启用的 kind 集合内,漂移即拒构建。

## 目录布局

以 `fs/` 为例:目录里是 `daedalus.plugin.json`、`cmd/daedalus-fs/`(Go 源码)、
`bin/daedalus-fs`(构建产物,不入库)、`go.mod` / `go.sum`,以及可选的 `i18n/`。
`blueprint/` 另有 `blueprints/` 数据目录,是蓝图数据的唯一事实源,构建期 `//go:embed` 进二进制。

写一个新插件见 [写一个新能力插件](./plugin-development.md)。

> **权威来源**:`daedalus-plugins/<cap>/daedalus.plugin.json`(生成)、
> `daedalus-core/AGENTS.md`(manifest 字段与宿主行为)、
> `daedalus-plugins/AGENTS.md`(打包与发布链)
