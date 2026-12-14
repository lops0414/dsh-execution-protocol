/**
 * Host half of the execution-protocol bundle.
 *
 * Serves the protocol text the preset rows inject, so the settings page can
 * edit one value instead of editing four preset declarations. Routes:
 *
 *   GET  /plugins/dsh-execution-protocol/settings  -> current text and metadata
 *   POST /plugins/dsh-execution-protocol/settings  -> { text } or { action: 'reset' }
 *
 * The text itself lives in `./store.js` and is shared with `./preset.js`, so a
 * save reaches the next prompt assembly without reloading any plugin.
 */

import {
  DEFAULT_TEXT,
  MAX_TEXT_BYTES,
  ensureSeeded,
  getText,
  resetText,
  saveText,
  statePath,
} from './store.js'

/** Cordis plugin name. */
export const name = 'execution-protocol-host'

/** Largest accepted request body for one settings write, in bytes. */
const MAX_BODY_BYTES = MAX_TEXT_BYTES + 4096

/**
 * Answer one JSON response.
 * @param response - Node response object handed over by the web server.
 * @param status - HTTP status code.
 * @param value - JSON-serializable payload.
 */
function sendJson(response, status, value) {
  response.statusCode = status
  response.setHeader('content-type', 'application/json; charset=utf-8')
  response.setHeader('cache-control', 'no-store')
  response.end(JSON.stringify(value))
}

/**
 * Read one JSON request body with a hard size limit.
 * @param request - Node request object.
 * @returns Parsed body.
 * @throws When the body is too large or is not valid JSON.
 */
function readJsonBody(request) {
  return new Promise((resolve, reject) => {
    let body = ''
    request.setEncoding('utf8')
    request.on('data', (chunk) => {
      body += chunk
      if (body.length > MAX_BODY_BYTES) {
        reject(new Error('请求体过大'))
        request.destroy()
      }
    })
    request.on('end', () => {
      try {
        resolve(JSON.parse(body === '' ? '{}' : body))
      } catch {
        reject(new Error('请求体不是合法 JSON'))
      }
    })
    request.on('error', reject)
  })
}

/**
 * Describe the current text for the settings page.
 * @returns Payload for a successful read or write.
 */
function describe() {
  const text = getText()
  return {
    ok: true,
    text,
    defaultText: DEFAULT_TEXT,
    isDefault: text === DEFAULT_TEXT,
    path: statePath(),
    maxBytes: MAX_TEXT_BYTES,
    chars: text.length,
  }
}

/**
 * Register the settings routes once the web server exists.
 * @param ctx - the Host plugin context.
 */
export function apply(ctx) {
  // A settings file or an optional route must never take the Host down: the
  // plugin's job is to serve one editable text, so every failure here is
  // reported and swallowed instead of rejecting the row.
  try {
    ensureSeeded()
  } catch (error) {
    ctx.logger?.error?.('dsh-execution-protocol: 无法初始化设置文件', error)
  }
  ctx.inject(['webServer'], (webCtx) => {
    try {
      const server = webCtx.webServer
      if (server === undefined) return
      ctx.effect(() => {
        const dispose = server.register({
          // DSH 0.3.0 WebRoute: `kind` selects the exact-path table and `auth`
          // defaults to `required`. The settings page is a same-origin,
          // already-authenticated browser fetch, so the default fence admits
          // it while anonymous local callers are refused.
          kind: 'exact',
          path: '/plugins/dsh-execution-protocol/settings',
          auth: 'required',
          handler: (request, response) => {
            try {
              if (request.method === 'GET') {
                sendJson(response, 200, describe())
                return
              }
              if (request.method !== 'POST') {
                response.statusCode = 405
                response.setHeader('allow', 'GET, POST')
                response.end()
                return
              }
              void readJsonBody(request)
                .then((body) => {
                  if (body?.action === 'reset') resetText()
                  else if (typeof body?.text === 'string') saveText(body.text)
                  else throw new Error('需要 { text: string } 或 { action: "reset" }')
                  ctx.logger?.info?.('dsh-execution-protocol: 协议正文已保存')
                  sendJson(response, 200, describe())
                })
                .catch((error) => {
                  sendJson(response, 400, { ok: false, error: error instanceof Error ? error.message : String(error) })
                })
            } catch (error) {
              try {
                sendJson(response, 500, { ok: false, error: error instanceof Error ? error.message : String(error) })
              } catch {
                // The response may already be settled; nothing further to do.
              }
            }
          },
        })
        return () => {
          dispose()
        }
      })
    } catch (error) {
      ctx.logger?.error?.('dsh-execution-protocol: 无法注册设置路由', error)
    }
  })
}
