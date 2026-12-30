# Antigravity Recall

[中文说明](README.md) · [Download ZIP](https://github.com/chen-ge1128/antigravity-recall/archive/refs/heads/main.zip) · [MIT](LICENSE)

A Windows plugin that helps Google Antigravity check earlier messages when context compaction drops an exact value, a correction, or a project constraint.

Suppose you changed an export format from CSV to JSON and asked to keep the old field names. After compaction, ask “Which format did we settle on, and may I rename the fields?” If the summary is incomplete, the model can look up the original messages in the current conversation. A note such as `Recall 核对 · 步骤 12、18` identifies the source steps.

## Install

1. Install [Node.js](https://nodejs.org/) 22 or later on Windows. Check that `node --version` works.
2. Extract the ZIP and run `install.cmd`. No npm packages or additional API keys are needed.
3. Restart Antigravity and check that **Antigravity Recall · 压缩后核对** is enabled. The installation applies to the current Windows user across projects.
4. Ask about earlier details after automatic compaction or try `/compact` in a test chat. Review any file access requests.

Run `uninstall.cmd` and restart to remove the plugin. The installer refuses to overwrite an existing copy, so uninstall before updating. Uninstall moves the plugin to a backup under `%USERPROFILE%\.gemini\local-checkpoint-recall-disabled-*`.

## Limits and privacy

The [rule](rules/AGENTS.md) is written in Chinese. It asks the model to use read-only tools on this conversation's transcript and to skip retrieval if asked. Compliance depends on the model. Disable the plugin for sensitive work. It does not expand the context window or search across conversations.

The plugin code makes no network requests. Retrieved text can enter the model's context, reach your model provider, and consume additional tokens. An optional hook can suggest step numbers and leave empty deduplication markers in `%USERPROFILE%\.gemini\recall-checkpoints`.

In [one desktop test](docs/experiment.md) with Antigravity 2.43.1, the model answered 2 of 12 items with lookup forbidden and 12 of 12 after automatically reading the transcript. Both turns used the same chat. We observed the rule's citation and file read, but could not verify automatic hook execution. Results may vary.

Run `node test.mjs` on Windows for isolated tests with synthetic data. Please use sanitized examples in bug reports. This is an independent community project.
