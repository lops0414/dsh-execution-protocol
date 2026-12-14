# 执行协议

把部署级「执行协议」注入 Agent 预设，并且与预设的人设解耦：人设被关闭或替换时，协议照样送达模型。协议正文不在 profile patch 里，而是存在插件自己的设置中，由「设置 → 执行协议」页面编辑。

要求 DSH `^0.3.0-rc.2`（`engines.dsh`）。在 DSH 0.3.x 上，设置路由按精确路径注册并沿用默认认证：设置页作为同源已登录请求可以读写，未认证的本机调用会被拒绝。

## 在哪里改

打开 **设置 → 执行协议**，在文本框里编辑，点「保存」即可。保存后**下一轮模型请求**就使用新文本，不需要重启、也不需要新开会话（前提是进程已经加载本版本的插件）。

- 存储位置：`~/.dsh/dsh-execution-protocol/settings.json`（`DSH_HOME` 存在时以它为准）
- 「恢复默认」把文本框填回内置默认文案，仍需点「保存」才写入
- 保存校验：正文不能为空，且不超过 64 KiB

## 预设如何挂载

预设行只声明投递方式，不再携带任何提示词正文：

```yaml
- id: execution-protocol
  name: dsh-execution-protocol/preset
  config:
    mode: section
    order: 10
```

| `mode` | 注册方式 | 适用场景 |
|---|---|---|
| `section`（默认） | 系统提示段 `deployment:execution-protocol`，`interpolate: false` | 预设保留官方提示引导，规则正好排在人设之后 |
| `context` | 运行时上下文 `execution-protocol`，`interpolate: false`，`required: true` | 预设人设是 `complete: true`（会顶掉所有 section）：必需上下文仍能送达，并且 `includeRuntimeContext: false` 也拦不住它 |

默认位置：`section` 为 order `10`（人设前缀 `0` 之后、plan 策略 `500` 之前）；`context` 为 order `90`（工作目录快照 `100` 之前）。

## 为什么能与人设解耦

`@deepseek-ai/dsh-persona` 只负责 `deployment:persona-prefix` 与 `deployment:persona-suffix` 两个系统提示段，人设一关，里面的字就全没了。本插件的投递行单独注册自己的提示贡献，正文由 `store.js` 在每次提示组装时读取，因此：

- 四个人设开关的任意组合都生效；
- 设置页保存一次，所有使用该投递行的 Agent 下一轮就更新。

## 注意

- 若某预设的人设换成另一个 `complete: true` 的人设，`section` 会被顶掉，需要把该预设的 `mode` 改成 `context`。
- 文本按字面注入，`{{…}}` 不会被替换。
- 正文改动只影响进程内的提示组装；设置文件本身随插件保留，重装插件不会清掉已保存的文本。
