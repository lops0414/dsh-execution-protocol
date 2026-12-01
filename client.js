window.__ModuleLoader__.load({
  id: 'dsh-execution-protocol',
  factory(require) {
    const React = require('react')
    const h = React.createElement

    const NS = 'dsh-execution-protocol'
    const PACKAGE = 'dsh-execution-protocol'
    const ENDPOINT = '/plugins/dsh-execution-protocol/settings'

    const zh = {
      'nav': '执行协议',
      'title': '执行协议',
      'intro': '这段文本作为独立提示段注入使用它的 Agent 预设，与预设的人设解耦：人设被关闭时仍然生效。保存后，下一轮模型请求即使用新文本。',
      'body': '协议正文',
      'body.desc': '纯文本，按字面注入（{{…}} 不会被替换）。建议保留「执行协议」标题和逐条规则的结构。',
      'save': '保存',
      'saving': '保存中…',
      'saved': '已保存，下一轮请求生效',
      'reset': '恢复默认',
      'failed': '保存失败',
      'loading': '加载中…',
      'loadFailed': '无法读取设置',
      'empty': '协议正文不能为空',
      'chars': '字符数',
      'path': '存储位置',
      'defaultHint': '当前就是默认文本',
      'modifiedHint': '已自定义',
      'dirty': '有未保存的修改',
    }

    const en = {
      'nav': 'Execution protocol',
      'title': 'Execution protocol',
      'intro': 'This text is injected into every agent preset that mounts it as its own prompt contribution, independent of the preset persona: it keeps working when the persona is disabled. Saving applies to the next model request.',
      'body': 'Protocol text',
      'body.desc': 'Plain text, injected literally ({{…}} is not interpolated). Keeping the heading and one rule per line is recommended.',
      'save': 'Save',
      'saving': 'Saving…',
      'saved': 'Saved; applies from the next request',
      'reset': 'Restore default',
      'failed': 'Save failed',
      'loading': 'Loading…',
      'loadFailed': 'Unable to read settings',
      'empty': 'The protocol text cannot be empty',
      'chars': 'Characters',
      'path': 'Stored at',
      'defaultHint': 'Default text in effect',
      'modifiedHint': 'Customized',
      'dirty': 'Unsaved changes',
    }

    const CSS = [
      '.dep-page{display:flex;flex-direction:column;gap:18px;padding:4px 2px 24px;color:var(--dsw-alias-label-primary);font-size:14px;line-height:22px}',
      '.dep-header{display:flex;flex-direction:column;gap:6px}',
      '.dep-title{margin:0;font-size:18px;font-weight:600;line-height:26px}',
      '.dep-intro{margin:0;color:var(--dsw-alias-label-secondary);font-size:13px;line-height:20px}',
      '.dep-field{display:flex;flex-direction:column;gap:8px}',
      '.dep-label{display:flex;align-items:baseline;justify-content:space-between;gap:12px;font-size:13px;font-weight:500}',
      '.dep-meta{display:flex;flex-wrap:wrap;gap:6px 14px;color:var(--dsw-alias-label-caption);font-size:12px;font-weight:400}',
      '.dep-desc{margin:0;color:var(--dsw-alias-label-secondary);font-size:12px;line-height:18px}',
      '.dep-textarea{box-sizing:border-box;width:100%;min-height:320px;padding:12px 14px;border:.5px solid var(--dsw-alias-border-l1);border-radius:var(--dsw-radius-sm,6px);background:var(--dsw-alias-bg-module-platform);color:var(--dsw-alias-label-primary);font:inherit;font-family:ui-monospace,SFMono-Regular,Menlo,Consolas,monospace;font-size:13px;line-height:20px;resize:vertical;tab-size:2}',
      '.dep-textarea:focus{outline:none;box-shadow:0 0 0 2px var(--dsw-focus-ring-color,var(--dsw-alias-state-business-primary))}',
      '.dep-textarea[data-invalid="true"]{border-color:var(--dsw-alias-state-error-primary,var(--dsw-alias-state-business-primary))}',
      '.dep-actions{display:flex;align-items:center;gap:10px;flex-wrap:wrap}',
      '.dep-primary{height:32px;padding:0 16px;border:none;border-radius:var(--dsw-radius-sm,6px);background:var(--dsw-alias-state-business-primary);color:var(--dsw-alias-label-inverse,#fff);font:inherit;font-size:13px;cursor:pointer}',
      '.dep-primary:disabled{opacity:.55;cursor:default}',
      '.dep-secondary{height:32px;padding:0 14px;border:.5px solid var(--dsw-alias-border-l1);border-radius:var(--dsw-radius-sm,6px);background:transparent;color:var(--dsw-alias-label-secondary);font:inherit;font-size:13px;cursor:pointer}',
      '@media (hover:hover){.dep-secondary:hover{background:var(--dsw-alias-interactive-bg-hover)}}',
      '.dep-status{font-size:12px;line-height:18px;color:var(--dsw-alias-label-secondary)}',
      '.dep-status[data-kind="error"]{color:var(--dsw-alias-state-error-primary,var(--dsw-alias-state-business-primary))}',
      '.dep-warning{margin:0;padding:10px 12px;border:.5px solid var(--dsw-alias-border-l1);border-radius:var(--dsw-radius-sm,6px);background:var(--dsw-alias-bg-module-platform);color:var(--dsw-alias-label-secondary);font-size:13px}',
    ].join('')

    function ensureStyle() {
      const tagId = `${PACKAGE}/settings.css`
      if (typeof document === 'undefined') return () => {}
      if (document.querySelector(`style[data-plugin-css="${tagId}"]`) !== null) return () => {}
      const tag = document.createElement('style')
      tag.dataset.plugin = PACKAGE
      tag.dataset.pluginCss = tagId
      tag.textContent = CSS
      document.head.appendChild(tag)
      return () => tag.remove()
    }

    function ProtocolGlyph() {
      return h(
        'svg',
        { width: 16, height: 16, viewBox: '0 0 16 16', fill: 'none', 'aria-hidden': 'true' },
        h('rect', { x: 1.5, y: 2.5, width: 13, height: 11, rx: 2, stroke: 'currentColor', strokeWidth: 1.2 }),
        h('path', { d: 'M4.5 6.2l2 1.9-2 1.9', stroke: 'currentColor', strokeWidth: 1.2, strokeLinecap: 'round', strokeLinejoin: 'round' }),
        h('path', { d: 'M8.6 10.4h3', stroke: 'currentColor', strokeWidth: 1.2, strokeLinecap: 'round' }),
      )
    }

    function SettingsPage({ t }) {
      const [loading, setLoading] = React.useState(true)
      const [loadError, setLoadError] = React.useState('')
      const [draft, setDraft] = React.useState('')
      const [savedText, setSavedText] = React.useState('')
      const [path, setPath] = React.useState('')
      const [maxBytes, setMaxBytes] = React.useState(65536)
      const [defaultText, setDefaultText] = React.useState('')
      const [saving, setSaving] = React.useState(false)
      const [status, setStatus] = React.useState(null)

      React.useEffect(() => {
        let alive = true
        fetch(ENDPOINT, { headers: { accept: 'application/json' } })
          .then(async (response) => {
            const data = await response.json().catch(() => null)
            if (!response.ok || data?.ok === false) throw new Error(data?.error ?? `HTTP ${response.status}`)
            if (!alive) return
            setDraft(data.text)
            setSavedText(data.text)
            setDefaultText(data.defaultText ?? '')
            setPath(data.path ?? '')
            setMaxBytes(typeof data.maxBytes === 'number' ? data.maxBytes : 65536)
          })
          .catch((failure) => {
            if (alive) setLoadError(String(failure.message ?? failure))
          })
          .finally(() => {
            if (alive) setLoading(false)
          })
        return () => {
          alive = false
        }
      }, [])

      const empty = draft.trim() === ''
      const dirty = draft !== savedText

      const save = async () => {
        if (empty || saving) return
        setSaving(true)
        setStatus(null)
        try {
          const response = await fetch(ENDPOINT, {
            method: 'POST',
            headers: { 'content-type': 'application/json', accept: 'application/json' },
            body: JSON.stringify({ text: draft }),
          })
          const data = await response.json().catch(() => null)
          if (!response.ok || data?.ok === false) throw new Error(data?.error ?? `HTTP ${response.status}`)
          setDraft(data.text)
          setSavedText(data.text)
          setDefaultText(data.defaultText ?? '')
          setPath(data.path ?? '')
          setStatus({ kind: 'ok', text: t('saved') })
        } catch (failure) {
          setStatus({ kind: 'error', text: `${t('failed')}: ${failure.message ?? failure}` })
        } finally {
          setSaving(false)
        }
      }

      if (loading) {
        return h('section', { className: 'dep-page' }, h('p', { className: 'dep-intro' }, t('loading')))
      }
      if (loadError !== '') {
        return h(
          'section',
          { className: 'dep-page' },
          h('p', { className: 'dep-warning' }, `${t('loadFailed')}: ${loadError}`),
        )
      }

      const bytes = new TextEncoder().encode(draft).length
      const meta = [
        `${t('chars')} ${draft.length}`,
        `${bytes} / ${maxBytes} B`,
        draft === defaultText ? t('defaultHint') : t('modifiedHint'),
        dirty ? t('dirty') : null,
        path === '' ? null : `${t('path')} ${path}`,
      ].filter((item) => item !== null)

      return h(
        'section',
        { className: 'dep-page' },
        h(
          'header',
          { className: 'dep-header' },
          h('h2', { className: 'dep-title' }, t('title')),
          h('p', { className: 'dep-intro' }, t('intro')),
        ),
        h(
          'div',
          { className: 'dep-field' },
          h(
            'div',
            { className: 'dep-label' },
            h('span', {}, t('body')),
            h('span', { className: 'dep-meta' }, meta.map((item, index) => h('span', { key: index }, item))),
          ),
          h('textarea', {
            className: 'dep-textarea',
            value: draft,
            spellCheck: false,
            'aria-label': t('body'),
            'data-invalid': String(empty),
            onChange: (event) => {
              setDraft(event.target.value)
              setStatus(null)
            },
          }),
          h('p', { className: 'dep-desc' }, t('body.desc')),
        ),
        h(
          'div',
          { className: 'dep-actions' },
          h(
            'button',
            {
              type: 'button',
              className: 'dep-primary',
              disabled: saving || empty || !dirty,
              onClick: () => void save(),
            },
            saving ? t('saving') : t('save'),
          ),
          h(
            'button',
            {
              type: 'button',
              className: 'dep-secondary',
              disabled: saving || defaultText === '' || draft === defaultText,
              onClick: () => {
                setDraft(defaultText)
                setStatus(null)
              },
            },
            t('reset'),
          ),
          empty ? h('span', { className: 'dep-status', 'data-kind': 'error', role: 'status' }, t('empty')) : null,
          status === null ? null : h('span', { className: 'dep-status', 'data-kind': status.kind, role: 'status' }, status.text),
        ),
      )
    }

    return {
      inject: ['slots', 'locale'],
      apply(ctx) {
        ctx.effect(() => ensureStyle(), 'dsh-execution-protocol: styles')
        ctx.effect(
          () =>
            ctx.locale.register(NS, {
              zh,
              en,
            }),
          'dsh-execution-protocol: dictionaries',
        )
        let t = (key) => key
        try {
          t = ctx.locale.bind(NS)
        } catch (error) {
          console.warn('[dsh-execution-protocol] locale bind unavailable:', error)
        }
        try {
          ctx.slots.inject('settings.section', () =>
            ctx.slots.register(
              {
                name: 'settings.section',
                id: PACKAGE,
                order: 30,
                label: () => t('nav'),
                locale: NS,
              },
              (props) => h(SettingsPage, { ...props, t }),
            ),
          )
        } catch (error) {
          console.warn('[dsh-execution-protocol] settings.section unavailable:', error)
        }
        try {
          ctx.slots.inject('settings.section.icon', () =>
            ctx.slots.register(
              {
                name: 'settings.section.icon',
                id: PACKAGE,
                order: 30,
              },
              () => h(ProtocolGlyph, {}),
            ),
          )
        } catch (error) {
          console.warn('[dsh-execution-protocol] settings.section.icon unavailable:', error)
        }
      },
    }
  },
})
