---
title: 快速开始
outline: [2, 3]
---

# 快速开始

这一页带一台试用镜像跑起来:下载、校验、起机、登录、做一个带回滚点的变更,再把它回滚掉。
全程只用到公开的 release 资产,不需要 clone 任何仓库。

当前形态是 **alpha 试用镜像**,不是生产系统。它跑在 QEMU/KVM 里,自带一个公开口令的试用账号 ——
默认不要把它暴露到公网,也不要拿它装真机。

## 1. 下载

下载入口是「最新 release」,不写死版本号:

```bash
gh release download --repo Daedalusys/daedalus-core \
  --pattern 'qcow2-*.qcow2' --pattern 'SHA256SUMS'
```

## 2. 校验

`SHA256SUMS` 由构建流水线对即将上传的那份字节现算;校验不通过就不要用。

```bash
sha256sum -c --strict SHA256SUMS
```

> release 里的 ISO 资产(`iso-verify-*.iso`)是 CI 的验证夹具,**不是安装器** ——
> 它开机自动装到 `/dev/vda`、会清盘。装机用 qcow2。参见
> [daedalus-core#191](https://github.com/Daedalusys/daedalus-core/issues/191)。

## 3. 起机

前提:一台 x86-64-v3 的 Linux(2015 年后的 Intel/AMD 基本都算)、`/dev/kvm` 可写、装了 `qemu`。
不需要 root(能读 `/dev/kvm` 即可)。

```bash
qemu-system-x86_64 -machine q35,accel=kvm -cpu host -m 4096 -smp 2 \
  -drive file=$(ls qcow2-*.qcow2),if=virtio,format=qcow2 \
  -netdev user,id=net0,hostfwd=tcp::2222-:22 -device virtio-net,netdev=net0 \
  -nographic
```

串口会走到 `login:`;也可以直接 SSH:

```bash
ssh -p 2222 daedalus@127.0.0.1     # 口令:daedalus
```

账号 `daedalus` 有免密 sudo,`root` 是同一个口令。**alpha 试用凭据,第一件事改掉**
(`passwd`、`sudo passwd root`)。需要一个不带账号的干净镜像,按
[daedalus-core 的 README](https://github.com/Daedalusys/daedalus-core#readme) 自己构建。

## 4. 看它有什么

```bash
daedalus-host list        # 插件清单,status 列应全是 ok
sudo daedalus-smoke       # 镜像自带的端到端自检,最后一行 SMOKE OK
sudo bootc status         # 原子部署:当前部署 + 可回滚的上一个部署
```

## 5. 做一次「有回滚点」的变更

事务是 Daedalus 的默认变更通道:`begin → propose → apply → rollback`,每步进 journal,
每步盖哈希链审计。

```bash
mkdir -p ~/.config/systemd/user
printf '[Unit]\nDescription=demo\n[Service]\nExecStart=/bin/sleep 300\n[Install]\nWantedBy=default.target\n' \
  > ~/.config/systemd/user/demo.service
systemctl --user daemon-reload

tx=$(daedalus-tx begin | sed 's/.*"tx_id":"\([a-f0-9]*\)".*/\1/')
daedalus-tx propose "$tx" service.set '{"name":"demo.service","desired_state":"enabled"}'
daedalus-tx apply "$tx"
systemctl --user is-enabled demo.service      # → enabled

daedalus-tx rollback "$tx"
systemctl --user is-enabled demo.service      # → disabled
sudo daedalus-audit verify --log-path /var/log/daedalus/audit.jsonl   # → hash chain intact
```

`enabled` 与运行态是两个正交维度:这条命令回滚的是 enable 符号链接,不是进程状态。

## 6. 让 AI 帮你翻译一句话

```bash
export DAEDALUS_LLM_API_KEY=...
daedalus --dry-run "看一下系统版本"      # 只翻译,不执行
daedalus "看一下系统版本"                # L0 会问 y/n,然后在沙箱里真跑
```

风险分级由**本地静态分类器**判定,模型不参与自标注;L1/L2 只展示、不执行。
可选配置:`DAEDALUS_LLM_PROVIDER`(`openai` | `anthropic`)、`DAEDALUS_LLM_MODEL`、
`DAEDALUS_LLM_BASE_URL`(自建 OpenAI 兼容网关时填)。

让**外部** AI 客户端(Claude Code / Codex / opencode)接上能力层,见
[daedalus-core 的外部 AI 客户端接入契约](https://github.com/Daedalusys/daedalus-core/blob/main/docs/ai-client-integration.md) ——
一条命令生成配置,并把「哪些客户端工具必须关掉」列全。

## 7. 必须知道的边界

- 这款镜像是 `daedalus-atomic` 节点:`/usr` 与 `/opt` 都是只读 composefs。包变更与系统变更走
  **bootc**(`bootc upgrade` → 新部署 → `bootc rollback`),不走 dnf。在 atomic 节点上调
  `daedalus-tx package.set` 会被明确拒绝 —— `package` kind 只适用于 `daedalus-agent` 节点。
- `policy.set` 在 atomic 节点上目前也写不进去(真源在只读的 composefs 上),见
  [daedalus-core#188](https://github.com/Daedalusys/daedalus-core/issues/188)。
- 审计落 `/var/log/daedalus/audit.jsonl`。非 root 且未显式配路径时回退到
  `$HOME/.local/share/daedalus/audit.jsonl`;两个文件各自成链,验链时 `--log-path` 要指向实际文件,
  见 [安全与信任](./security.md) 与 [常见问题](./faq.md)。
- copilot 的退出码:`0` 成功 / `1` 运行期失败 / `2` 用法或前置不满足(缺 key、审计不可写)。

下一步:[能做什么](./capabilities.md) 看能力边界,或 [跨机 5 分钟 demo](./fleet-demo.md) 看多机形态。

> **权威来源**:`daedalus-core/docs/quickstart.md`、
> `daedalus-core/cmd/daedalus-tx/`、`daedalus-core/README.md`
