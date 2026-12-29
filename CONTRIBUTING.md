# 贡献指南 · Contributing

欢迎提供新的录音线索、修正来源、改进可访问性或补充游戏示例。提交前可先在[素材表](catalog.csv)按英文 ID、中文场景或原作者查重。

## 录音与许可

1. 提供作者发布页、明确的 CC0 1.0 声明、实际取得文件的页面、核查日期与原件 SHA-256。作者自行录制的声音优先。只有「免费」「可商用」或无法追溯的转载，先提交链接供核查。
2. 核对授权是否覆盖独立音频。涉及视频或复合音轨时，检查背景配乐、台词、旁人谈话和其他素材的来源。不能确认的部分留在本地。
3. 保留原始文件在项目目录之外。记录起止点、剪辑、增益、重采样和压缩格式。每个独立录次分配稳定的文件名，已有事件和录音保持兼容。避免用调音高或切分重复段填充数量。
4. 同类录音放入已有事件的 `files`，在 `originals` 中保持相同顺序。不同作者或不同素材包的多版本事件加上与录音一一对应的 `take_sources`。组合混音需保留所有贡献来源。
5. 长音将来源写入 `sources.json`，记录场景、时长、循环区间和单双次播放方式，在 `ambience.json` 保留成品哈希。附上中文名称、英文检索词、场景和材质标签。检查左右声道、起音、尾音和至少两次循环接缝。

BigSoundBank 的站点信息有时标注网站作者。请逐项以作品页显示的 Author 栏为准，包括共同署名。将各作品详情页的 HTML 快照单独保存在仓库外的文件夹中，可以用 `python3 tools/check_bylines.py /path/to/saved-pages` 离线对照录音编号、页面 CC0 标记及目录署名。此检查不验证网页真伪或第三方权利。

## 本地检查

在项目根目录运行以下命令。打包和检索使用 Python 3.9 以上版本和标准库。可选音频处理和浏览器测试的依赖见各包说明及 [使用与开发指南](GUIDE.md)。

```sh
python3 -B tools/build_examples.py
python3 -B tools/catalog.py
python3 -B -m unittest discover -s tests
node --test tests/*.test.cjs
node tests/packs.cjs
```

只检查过自动渲染时，请明确说明。附上可复现的试听路径、原版与新版的差异、测试过的设备，以及仍待核查的内容。新增包的目录结构、其他发布文件和测试请同步更新 `tools/build_packs.py` 和 `tools/release.py` 的文件清单。

## English

Start with the [audio inventory](catalog.csv) and choose a missing sound, a correction, or an improvement to a demo. For audio, supply a first-party CC0 1.0 release page, the delivery page, source hash, recording author, check date and edit ranges. Check independent redistribution and third-party rights in the soundtrack. Keep raw downloads outside the repository. Preserve existing event IDs and files, list credits in take order and add searchable English and Chinese tags.

Run the commands above and describe what you auditioned, what you tested automatically and what remains unverified. Original code and documentation use [MIT](LICENSE). See the [audio terms](AUDIO.md) before submitting recordings or mixes.
