/**
 * Preset half of the execution-protocol bundle.
 *
 * A preset mounts this row so its agent receives the deployment-owned
 * operating protocol as its own prompt contribution, independent of the
 * preset's persona row. The text is read from `./store.js` at every prompt
 * assembly, so a save on the settings page applies to the next request of
 * every running agent instead of waiting for a restart.
 *
 * Two delivery modes cover the shipped preset shapes:
 *
 * - `section` (default) registers an ordinary prompt section, read next to the
 *   persona.
 * - `context` registers a required dynamic context, which still reaches the
 *   model when the preset's persona uses `complete: true` (that persona
 *   replaces every section) and under `includeRuntimeContext: false`.
 */

import { getText } from './store.js'

/** Cordis plugin name. */
export const name = 'execution-protocol'

/** The prompt registry this row contributes to. */
export const inject = ['systemPrompt']

/** Prompt section name. Distinct from the persona and plan-mode sections. */
const SECTION_NAME = 'deployment:execution-protocol'

/** Runtime context name. Unique among the contexts registered by DSH plugins. */
const CONTEXT_NAME = 'execution-protocol'

/** Default position: after the persona prefix (order 0), before plan policy (500). */
const DEFAULT_SECTION_ORDER = 10

/** Default context position: before the working-directory snapshot (100). */
const DEFAULT_CONTEXT_ORDER = 90

/**
 * Current protocol text, tolerant of a settings read failure.
 *
 * Prompt assembly must not fail because the settings file is temporarily
 * unreadable: an empty text drops the contribution for that assembly, and the
 * next one recovers when the file is readable again.
 * @returns The stored text, or an empty string.
 */
function safeText() {
  try {
    return getText()
  } catch {
    return ''
  }
}

/**
 * Register the protocol for the calling agent scope.
 *
 * @param ctx - an agent scope context; the row is mounted from an agent preset.
 * @param config - `mode` and `order` are optional; the text comes from the store.
 * @returns nothing; the registration is disposed with the row.
 */
export function apply(ctx, config) {
  const mode = config?.mode ?? 'section'
  const order = config?.order
  if (order !== undefined && !Number.isFinite(order)) {
    throw new Error('dsh-execution-protocol: config.order must be a finite number')
  }

  if (mode === 'section') {
    ctx.effect(() => ctx.systemPrompt.section({
      name: SECTION_NAME,
      order: order ?? DEFAULT_SECTION_ORDER,
      text: safeText,
      interpolate: false,
    }), 'execution-protocol.section()')
    return
  }

  if (mode === 'context') {
    ctx.effect(() => ctx.systemPrompt.context({
      name: CONTEXT_NAME,
      order: order ?? DEFAULT_CONTEXT_ORDER,
      text: safeText,
      interpolate: false,
      required: true,
    }), 'execution-protocol.context()')
    return
  }

  throw new Error(`dsh-execution-protocol: unknown config.mode "${String(mode)}" — expected "section" or "context"`)
}
