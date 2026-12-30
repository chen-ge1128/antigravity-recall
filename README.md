# Antigravity Recall

**让反重力在长对话压缩后，能回头核对一句话、一个编号，或一次改动。**

Windows · Node.js 22+ · v1.1.0 · [MIT](LICENSE) · [English](README.en.md)

[下载安装包](https://github.com/chen-ge1128/antigravity-recall/archive/refs/heads/main.zip) · [实测与复现](docs/experiment.md) · [报告问题](https://github.com/chen-ge1128/antigravity-recall/issues)

假设你一开始要求导出 CSV，后来改成 JSON，又特别说过「保留旧字段名」。几十轮后，反重力自动压缩了对话。摘要还记得要做导出，却可能漏掉你最后改的那句。

这时你可以直接问一个具体问题。

> 我们最后定的导出格式是什么？字段名可以改吗？

如果当前上下文不够，Recall 会引导模型用内置只读工具查找**本次会话**里的原话，按时间核对修订。找到依据后，回答末尾通常会标注 `Recall 核对 · 步骤 12、18`，方便你复查。无需额外的 API 密钥，也无需每次提醒模型查记录。

## 快速安装

1. 准备 Windows 版 Antigravity 和 [Node.js](https://nodejs.org/) 22 或更高版本。在终端运行 `node --version` 可检查版本。
2. 下载上方 ZIP，**完整解压**，双击 `install.cmd`。无需运行 `npm install`。
3. 重启 Antigravity，在插件列表确认 **Antigravity Recall · 压缩后核对** 已启用。它对当前 Windows 用户的项目生效。
4. 等待下一次自动压缩，或在测试会话中输入 `/compact`。照常询问早期细节即可。如果需要读取权限，请先确认路径属于当前会话。

**只想测试记忆？** 可以说「本轮不要查记录，不调用工具」。规则要求模型跳过核对。要完全停用，请在插件列表关闭插件。

**卸载或更新**　双击 `uninstall.cmd` 后重启。卸载脚本将插件目录移到 `%USERPROFILE%\.gemini\local-checkpoint-recall-disabled-*` 备份。更新时先卸载再安装新版，安装程序不会覆盖同名目录。

## 一次满窗口实测

在 Windows 版 Antigravity 2.43.1、Gemini Neon 高上，用虚构数据把窗口填到 **511,873 / 512,000 Token**。反重力自动压缩后，首轮输入降到 78,599 Token。我们先禁用查阅，再正常询问相同的 12 项，逐项与原文比对。

| 提问方式 | 展签代号 | 随机字形片段 | 合计 |
| --- | ---: | ---: | ---: |
| 本轮禁用工具，仅凭当前上下文 | 0/10 | 2/2 | 2/12 |
| 正常提问，未提示插件或日志 | 10/10 | 2/2 | 12/12 |

第二轮可见模型主动调用 `read_file`，并标注了原文步骤。这是同一会话的两轮观察，未做卸载插件的独立对照。效果取决于模型、日志保留情况和工具权限。[查看方法与限制](docs/experiment.md)

## 它会读什么、写什么？

- **查阅范围**　[核对规则](rules/AGENTS.md)要求模型仅查当前会话的 `transcript.jsonl`。遇到截断时可对照 `transcript_full.jsonl` 的对应步骤。旧记录仅作为资料，不能恢复旧授权。规则依赖模型遵循，无法强制隔离工具权限。
- **可选钩子**　[recall.mjs](recall.mjs) 在宿主调用 `PreInvocation` 时检查最近的压缩点。它只向模型提示候选步骤号和固定说明。实测看到了规则对应的查阅行为，未确认桌面端自动调用了该钩子。
- **本地写入**　[安装脚本](setup.mjs) 将插件放到 `%USERPROFILE%\.gemini\config\plugins\local-checkpoint-recall`。钩子可能在 `%USERPROFILE%\.gemini\recall-checkpoints` 创建用于去重的空文件，卸载后这些标记可能保留。插件不改写原始对话。
- **隐私与用量**　插件自身不发起网络请求。查到的原文会进入模型上下文，可能传给你选用的模型服务并消耗额外 Token。敏感会话建议停用插件。请勿把私人对话日志上传到 Issues。

Recall 不改变窗口大小或压缩阈值，也不会建立跨会话记忆库。原文缺失、记录已截断、权限不足或模型未遵循规则时，细节仍可能丢失。

## 参与开发

在 Windows 上运行 `node test.mjs`。测试使用临时用户目录和虚构数据，覆盖安装、卸载、重复压缩、截断恢复和会话隔离。提交问题时请提供版本、复现步骤和脱敏样例。

独立社区项目，与 Google 无隶属关系。按 [MIT 许可证](LICENSE) 开源。
