# dsh-execution-protocol

A DeepSeek Harness bundle that contributes deployment-owned operating rules to an agent preset as its own prompt contribution, separate from the preset's persona. The text lives in the plugin's own settings, not in the profile patch, and is edited on **Settings → Execution protocol**.

Requires DSH `^0.3.0-rc.2` (`engines.dsh`). On DSH 0.3.x the settings route is registered as an exact-path route behind the default authenticated web fence: the settings page reaches it as a same-origin signed-in fetch, anonymous local callers are refused.

## Where the text lives

- Edit it under **Settings → Execution protocol**, then **Save**. The next model request uses the new text; no restart and no new session is required once this plugin version is loaded.
- Stored at `~/.dsh/dsh-execution-protocol/settings.json` (`DSH_HOME` wins when set).
- **Restore default** refills the built-in text; it still needs **Save** to persist.
- Validation: the text must be non-empty and at most 64 KiB.

## How presets mount it

A preset row only declares delivery; it carries no prompt prose:

```yaml
- id: execution-protocol
  name: dsh-execution-protocol/preset
  config:
    mode: section
    order: 10
```

| `mode` | Registration | Use it when |
|---|---|---|
| `section` (default) | `ctx.systemPrompt.section()` named `deployment:execution-protocol`, `interpolate: false` | The preset keeps first-party prompt guidance, so the rules read next to the persona. |
| `context` | `ctx.systemPrompt.context()` named `execution-protocol`, `interpolate: false`, `required: true` | The preset's persona uses `complete: true`: that persona replaces every section, while a required context still reaches the model, and it also survives `includeRuntimeContext: false`. |

Default orders are `10` for a section (after the persona prefix at `0`, before plan policy at `500`) and `90` for a context (before the working-directory snapshot at `100`).

## Why it survives the persona being off

`@deepseek-ai/dsh-persona` owns only the `deployment:persona-prefix` and `deployment:persona-suffix` sections; disabling that row removes every token it carries. This bundle registers its own contribution, and `store.js` supplies the text at each prompt assembly, so every combination of persona on/off keeps the protocol, and one save updates every agent that mounts the row.

## Notes

- If a preset's persona is replaced with another `complete: true` persona, the section is suppressed; switch that preset's `mode` to `context`.
- Text is injected literally: `{{…}}` groups are not interpolated.
- Saved text lives beside the plugin installation and is not cleared by reinstalling the bundle.
