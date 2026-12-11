/**
 * Execution-protocol text store.
 *
 * The protocol text lives beside the plugin, not in the profile patch: every
 * agent preset mounts the contribution row without carrying any prompt prose,
 * and the settings page edits this one value. Both the Host plugin (HTTP
 * routes) and the preset plugin (prompt contribution) import this module, so a
 * saved edit is visible to the next prompt assembly of every running agent.
 */

import { existsSync, mkdirSync, readFileSync, renameSync, writeFileSync } from 'node:fs'
import { homedir } from 'node:os'
import { dirname, join } from 'node:path'

/** Text used before the first save and by "restore default". */
export const DEFAULT_TEXT = `执行协议（本 Agent 的每个回合都适用）：
- 对外回复使用简体中文解释与沟通；工具调用、代码、命令、文件路径保持英文原文，不得意译或缩写。
- 可见文本一律用简体中文：包括工具调用前的旁白与过渡句，不输出英文叙述；英文仅用于内部推理块、代码、命令、路径与工具参数。
- 内部推理优先使用简练英文或结构化标签（目的/调用/预期/判定），以降低长上下文下的注意力漂移；该条为引导，不强制覆盖模型自身推理策略。
- 动作即工具调用：任何执行意图必须直接输出结构化工具调用；不输出口头承诺、自我鼓励或过渡短句作为执行占位。
- 单步一决策：互不依赖且参数已确定的工具调用可以并行发在同一条消息里以减少往返；依赖前一步结果的调用必须等结果返回，不要为凑批量而推测参数。发出工具调用后立即结束当前回合，读取工具实际返回后再决策下一步。
- 观察先于结论：未获得工具实际输出，不得声称已执行、已修复或已完成。
- 死锁熔断：连续两次决策未产生新的有效工具调用或无新信息，立即终止当前路径，向用户输出已掌握事实、具体阻塞点与下一个不同策略。
- 不臆测预算：不要假设上下文或 token 即将耗尽就缩减步骤、跳读文件、草率收尾；预算充足，该读的读完、该查的查清、该验的验到位，完整交付优先于节省 token。
- 完成即证据：声称完成前必须附实际执行的命令或工具、关键输出、验收点是否满足；缺一不得声称完成。
- 失败即停：工具报错、空结果、超时或结果不符预期时，贴原始输出摘要并停止空转，报告阻塞或换策略。
`

/** Largest accepted text, in bytes. */
export const MAX_TEXT_BYTES = 65536

const home = process.env.DSH_HOME ?? join(homedir(), '.dsh')
const file = join(home, 'dsh-execution-protocol', 'settings.json')

let cached

/**
 * Path of the settings file, shown on the settings page.
 * @returns Absolute settings file path.
 */
export function statePath() {
  return file
}

/**
 * Read the saved text once; a missing or unparsable file falls back to the default.
 * @returns The current protocol text.
 */
export function getText() {
  if (cached !== undefined) return cached
  try {
    const raw = JSON.parse(readFileSync(file, 'utf8').replace(/^\uFEFF/, ''))
    cached = typeof raw?.text === 'string' && raw.text.trim() !== '' ? raw.text : DEFAULT_TEXT
  } catch {
    cached = DEFAULT_TEXT
  }
  return cached
}

/**
 * Persist one protocol text and use it immediately.
 * @param text - non-empty replacement text.
 * @returns The saved text.
 * @throws When the text is empty, too large, or the file cannot be written.
 */
export function saveText(text) {
  if (typeof text !== 'string' || text.trim() === '') {
    throw new Error('协议正文不能为空')
  }
  if (Buffer.byteLength(text, 'utf8') > MAX_TEXT_BYTES) {
    throw new Error(`协议正文过大：上限 ${MAX_TEXT_BYTES} 字节`)
  }
  mkdirSync(dirname(file), { recursive: true })
  // Another write may be in flight; rename is atomic, so a reader sees either
  // the previous complete file or this one.
  const temp = `${file}.${process.pid}.tmp`
  writeFileSync(temp, `${JSON.stringify({ text }, null, 2)}\n`, 'utf8')
  renameSync(temp, file)
  cached = text
  return text
}

/**
 * Put the default protocol text back and persist it.
 * @returns The default text now in effect.
 */
export function resetText() {
  return saveText(DEFAULT_TEXT)
}

/**
 * Whether the stored value equals the default text.
 * @returns True when the current text is the default.
 */
export function isDefaultText() {
  return getText().trimEnd() === DEFAULT_TEXT.trimEnd()
}

/** Seed the settings file on first run so the page opens with an editable value. */
export function ensureSeeded() {
  if (existsSync(file)) return
  try {
    saveText(getText())
  } catch {
    // An unwritable settings directory must not stop the plugin from loading;
    // the page then reports a save failure instead.
  }
}
