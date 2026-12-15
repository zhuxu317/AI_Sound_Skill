# 开放电影里的声音能否进游戏、进素材库

查证日期为 2026-12-15。**优先从原作者页选取闪光灯充电声、玻璃摩擦声和树叶声。**《Glass Half》工程内另有两组文件的编号和名称指向非商用录音，不能按影片的通用许可整包收录。

**核查范围**　表中前三部查了官网和公开 ZIP 的文件目录，第四部仅查官网。未下载完整压缩包，未提取、试听或收录音视频。左右声道和不同处理版本可能分别计数。文件名匹配不能证明音频相同或一定用于成片。

| 作品与官方音频入口 | 从成片抽声 | 修改后用于商业游戏 | 单独导出 WAV 供下载 |
|---|---|---|---|
| [Glass Half · Sound Mix](https://studio.blender.org/projects/glass-half/5627bb22f0e7220061109c9a/?asset=195) | 项目自制、许可覆盖的部分可截取。优先找原录音 | 逐条核对，排除下列两条 NC 录音 | 先从原作者页选 CC0 或 CC BY，混音工程不整包转发 |
| [Spring · 无配乐立体声母带](https://studio.blender.org/projects/spring/5b43223037203e365f7687f7/?asset=539) | 可剪辑许可范围内的片段，取音优先用无配乐版 | 原创部分可商用、修改，须落实该文件的完整署名要求 | CC BY 允许分享片段。无法保留完整署名或查清叠加音源时暂缓 |
| [Sol Levante · 官方开放素材](https://opencontent.netflix.com/) | 可从开放版本截取许可覆盖的部分，不从订阅流取声 | 可改编获授权的原创声音，疑似外购音效单查 | 可分享授权覆盖的片段，暂不收录下述碎石声 |
| [Sprite Fright · Stereo Stems](https://studio.blender.org/projects/sprite-fright/3a1d600a950842/?asset=5879) | 成片许可允许署名摘录，不据此推定单音权利 | 分轨只明确许可本片重配，游戏另询 | 未见独立音效轨入库许可，暂不收录 |

## Glass Half · 可追溯到原作者的六条线索

[项目许可](https://studio.blender.org/projects/glass-half/pages/licensing/)写明 [CC BY 3.0](https://creativecommons.org/licenses/by/3.0/)，排除明显非本项目制作的材料。[高清成片的文件卡](https://studio.blender.org/projects/api/assets/141/?site_context=featured_artwork)和[音频包文件卡](https://studio.blender.org/projects/api/assets/195/?site_context=gallery)的许可链接指向 CC BY 4.0。按实际取得的版本记录，第三方录音单查。[演职员表](https://studio.blender.org/projects/glass-half/pages/credits/)分别列出配乐、补充音乐、录音和配音。工程中的 Max、Min 角色录音及配乐不作为通用音效收录。

免费包 `glass_half_soundmix.zip`（822 MB）内有 Ardour 工程、`audiofiles/` 下的 84 个 WAV 和 `export/glass_half_session.wav` 混音。下列判断针对按文件编号回查的 **Freesound 原录音**。片方是否另获许可尚不清楚，建议直接从原作者页取用。

| 原作者页及录音 | 当日页面许可 | 取用判断 |
|---|---|---|
| [125326 · 闪光灯充电，9.876 秒](https://freesound.org/people/adeluc4/sounds/125326/)、[148949 · 玻璃摩擦，5.003 秒](https://freesound.org/s/148949/) | [CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/legalcode.en) | 在权利人可放弃的权利范围内，可商用、修改、单独分发，无强制署名。保留来源便于复核 |
| [184637 · 美术馆门廊环境声](https://freesound.org/people/blaukreuz/sounds/184637/) | CC0 1.0 | 作者说明有人群谈话。先听辨是否有可识别的人声，再决定是否公开 |
| [2596 · 树叶声，1.580 秒](https://freesound.org/people/schademans/sounds/2596/) | [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/legalcode.en) | 可商用、修改及单独分发，须署名并注明改动 |
| [46136 · 窗户撞击](https://freesound.org/people/BristolStories/sounds/46136/)、[65902 · 酒杯破裂](https://freesound.org/people/BristolStories/sounds/65902/) | [CC BY-NC 4.0](https://creativecommons.org/licenses/by-nc/4.0/legalcode.en) | 仅限非商业用途，须署名。修改、免费提供下载都不会取消 NC 条件。商业游戏及面向商用的素材库需另获许可 |

若实际剪短了树叶声，署名可写为「[bush7.wav](https://freesound.org/people/schademans/sounds/2596/) — schademans，Freesound，[CC BY 4.0](https://creativecommons.org/licenses/by/4.0/)，已剪短」。若取的是[影片](https://studio.blender.org/projects/glass-half/?asset=141)原创片段，按项目保留 `(CC) Blender Foundation | studio.blender.org`，另附片名、来源、适用许可和改动。

## Spring · 一条无配乐母带

[文件卡](https://studio.blender.org/projects/api/assets/539/?site_context=gallery)标为免费，`spring_stereo_master_no_musicwav.zip`（105.8 MB）排除 macOS 附属文件后仅有 `Spring - Stereo Master - no Music.wav`。这是整段立体声混音，未验证哪一秒能得到干净单音。[原片说明](https://studio.blender.org/projects/spring/pages/about/)确认无对白，成片按 CC BY 4.0 发布，排除明显的第三方材料。无配乐版不提供独立配乐，也未列出逐条音效来源。

音频页另要求保留[完整演职员署名](https://studio.blender.org/projects/spring/pages/credits/)，只有配乐署名可替换。在线分享重配影片时按页面指引替换片尾。游戏或 WAV 包如要使用，建议随附完整署名和来源，保留项目指定的 `© Blender Foundation | cloud.blender.org/spring`。页面未说明独立 WAV 怎样呈现全套署名，有疑问先向出品方确认。

## Sol Levante · 原始混音工程的第三方线索

Netflix 的[项目许可文件](https://s3.amazonaws.com/download.opencontent.netflix.com/SolLevante/creative-commons-attribution-4-intl-public-license.txt)列 CC BY 4.0。[官方工程目录](https://s3.amazonaws.com/download.opencontent.netflix.com/?delimiter=%2F&prefix=SolLevante%2Fprotools%2F)中的 `Sol Levante Final Mix Session.zip` 约 12.27 GB，含 Pro Tools 工程。`Audio Files/` 下有 564 个 WAV，已排除 `__MACOSX/`。[制作团队说明](https://netflixtechblog.com/bringing-4k-and-hdr-to-anime-at-netflix-with-sol-levante-fa68105067cd)确认影片无对白，含原创管弦配乐与设计音效。配乐作品和演奏录音须分别核对，不能由此推断所有工程文件均为片方原创。

例如，工程的 `Forest - Medium Stones and Debris Impacts` 文件名与[原作者的 Rocks Momentum](https://www.mattiacellotto.com/portfolio/rocks-momentum-sound-library/)在[销售页的曲目表](https://www.asoundeffect.com/sound-library/rocks-momentum/)高度对应。该渠道的[零售许可第 2、3 条](https://www.asoundeffect.com/license-agreement/)允许获许可者将音效与游戏画面等同步使用，禁止把原音或衍生音收进音效库。这只能提示需追查来源，不能推定片方采用同一合同。没有单音再分发依据前，排除这组碎石声。

## Sprite Fright · 成片与分轨须分开

[项目简介](https://studio.blender.org/projects/sprite-fright/pages/about/)写 [CC BY 1.0](https://creativecommons.org/licenses/by/1.0/)，[原片文件卡](https://studio.blender.org/projects/api/assets/5454/?site_context=gallery)链接 CC BY 4.0。放映全片须保留全部片尾，摘录片段须注明 `(CC) Blender Foundation | studio.blender.org`。这项说明未确认从混音分离出的第三方单音可独立出售。

[分轨文件卡](https://studio.blender.org/projects/api/assets/5879/?site_context=gallery)标注 Blender Foundation 版权所有，页面提示订阅后查看。总混音只列 CC 归属行。独立的 `…_effects.wav`、`…_dialogue.wav` 和 `…_music.wav` 仅明确供本片重配，各轨须与其余原轨或自制轨搭配，只允许修剪，片头须说明改动并逐轨署名。音效轨要求 `Original Sound Effects © Blender Foundation - studio.blender.org`。其他用途按该页另询，未发现游戏商用或独立 WAV 库的许可。

## 发布时应保留什么

[Blender Studio 条款](https://studio.blender.org/terms-and-conditions/)以 CC BY 4.0 为默认，另有说明时查具体文件。[CC BY 4.0 第 2、3 条](https://creativecommons.org/licenses/by/4.0/legalcode.en)允许在授权范围内复制、剪辑、商业使用和分享全部或部分内容。发布时保留提供的作者、版权与免责声明，附来源和许可链接，注明历次修改。游戏可放在制作人员页，素材包可按文件列入随附清单。不得以库的统一条款或技术措施限制接收者原有的许可权利。配乐作品与录音、演员表演和可识别人声、第三方采样仍要分别核查。
