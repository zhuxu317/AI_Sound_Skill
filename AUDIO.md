# Audio licensing and credits · 音频许可与署名

本项目原创的代码和文档采用 [MIT](LICENSE)。随项目分发的核心库、扩展库和示例音频使用标明 [CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/) 的素材。项目对自己有权处置的音频剪辑、分层、合成和混音贡献也采用 CC0 1.0。

每个包都附带清单。短音的 `pack.json` 记录作者、作品链接、原文件和处理步骤。一个事件使用多个不同录音来源时，`take_sources` 按文件顺序列出各版本对应的来源。多层混音保留全部贡献来源。长音的 `ambience.json` 和 `sources.json` 记录出处、时间区间和校验值。卷积混响单独使用 rooms.json 记载来源和编辑步骤。保留作者和链接便于复核。

CC0 仅涉及声明人有权处理的权利，无法保证不存在第三方的隐私、肖像、商标等权利。请勿暗示录音者为使用者或游戏背书。外部导入音频与采用单独条款的本地实验素材仍遵循各自的许可。

## English

Original code and documentation are distributed under the [MIT License](LICENSE). The audio in the bundled core, add-ons and demos uses sources marked CC0 1.0. To the extent the project holds rights in its audio edits, layers, synthesis and mixes, it dedicates those contributions under [CC0 1.0 Universal](https://creativecommons.org/publicdomain/zero/1.0/legalcode.en).

For short cues, see `pack.json` for authors, work URLs, original names and processing. Where variants come from different sources, the optional `take_sources` array follows file order. Layered mixes retain all contributing source IDs. Long recordings use `ambience.json` and `sources.json` for credits, edit ranges and hashes. The convolution responses have their own `rooms.json` and `sources.json`.

Keep source records for future audits. CC0 covers rights the declarant can waive. Privacy, publicity, trademark and other third-party rights may still apply. Do not imply endorsement. Separately obtained files and local experiments retain their original terms.

## Optional noncommercial downloads · 独立非商用下载

The release assets with `-NC` in their names contain separately credited recordings under CC BY-NC 3.0 or 4.0. The CC0 dedication above does not cover them. They are separate from the core and full Skill ZIPs. Keep the attribution, source, license and modification notes in each download.

文件名带 `-NC` 的独立下载含须署名的非商用录音。精简版和完整版 Skill 均不包含这些录音。具体作者、来源、许可和改动见相应压缩包。
