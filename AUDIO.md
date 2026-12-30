# 音频许可与署名 · Audio licenses and credits

[全部来源 / All sources](https://github.com/zhuxu317/game-sfx-skill/blob/main/CREDITS.md) · [逐条查询 / File index](https://github.com/zhuxu317/game-sfx-skill/blob/main/catalog.csv) · [演示音效 / Demo](https://github.com/zhuxu317/game-sfx-skill/blob/main/examples/showreel-credits.md) · [非商用扩展 / Extra packs](#noncommercial)

## 商业项目如何选用 · Choosing sounds for commercial use

| 许可 / License | 商用 / Commercial use | 公开分享时 / When sharing |
| --- | --- | --- |
| [CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/) | 可以 / Yes | CC0 不要求署名。建议保留来源。 / Credit is optional. Keep the source for reference. |
| [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) | 可以，须遵守许可 / Yes, subject to the license | 署名、链接原作和许可，标明改动。 / Credit the creator, link the source and license, and indicate changes. |
| CC BY-NC [3.0](https://creativecommons.org/licenses/by-nc/3.0/) / [4.0](https://creativecommons.org/licenses/by-nc/4.0/) | **仅限非商用 / Noncommercial only** | 仍须署名。商用需另获许可。 / Attribution is still required. Obtain separate permission for commercial use. |

**精简版与完整版**收录的音效均标为 CC0。「五项挑战」「月下拼刀」「纸牌 21 点」使用项目合成音和 CC0 素材。[UNDERRUN](examples/underrun-src/LICENSE.md) 沿用原版合成音效，并可切换到 Skill 的 CC0 音效，不含原作配乐。32 秒对比视频沿用四款游戏的音效和许可。项目对有权处置的音频剪辑、分层、合成与混音贡献也采用 CC0。第三方游戏及其原配乐不在此授权范围内。

**Core and Full** contain CC0 sounds. Five sports, Moon Duel and Velvet 21 use project synthesis and CC0 samples. [UNDERRUN](examples/underrun-src/LICENSE.md) compares its original synthesized effects with Skill’s CC0 layers. Its soundtrack is omitted. The 32-second comparison uses these four games’ effects under the same terms. The project dedicates its own audio edits, layers, synthesis and mixes to CC0 to the extent it can. Third-party games and their soundtracks retain their own terms.

原创代码及文档采用 [MIT](LICENSE)。CC0 只涵盖声明人有权放弃的权利。请留意隐私、肖像、商标等第三方权利，勿暗示作者为项目背书。

Original code and documentation use [MIT](LICENSE). CC0 covers only the rights the contributor can waive. Privacy, publicity, trademark and other rights may still apply. Do not imply endorsement.

短音的 `pack.json` 记录作者、链接、原始文件和处理方式。`take_sources` 按文件顺序标明不同录次的来源。长音见 `ambience.json` 与 `sources.json`，混响见 `rooms.json`。有多层录音时，须逐层核对。

Short cues use `pack.json`, with `take_sources` for per-take credits where needed. Long recordings use `ambience.json` and `sources.json`. Room responses use `rooms.json`. Check every source in a layered mix.

## Noncommercial

**以下是 [v1.0.0 单独下载](https://github.com/zhuxu317/game-sfx-skill/releases/tag/v1.0.0#noncommercial)的三个增强包，两个 Skill 安装包都不含这些增强录音。** 使用含 NC 录音的混音、游戏录像或试听视频时，同样要遵守非商用限制。只写作者名不能取得商用许可。

**The three v1.0.0 downloads below are separate from both installers.** A mix, gameplay capture or preview containing NC audio is still subject to the recording’s noncommercial restriction. Giving credit alone does not grant commercial permission.

| 独立下载 / Separate ZIP | 使用范围 / Scope |
| --- | --- |
| `Game-Lab-NC.zip` | 第 3 档增强音效含非商用录音。第 2 档为 CC0 音效。 / Mix 3 includes NC audio. Mix 2 uses CC0 sounds. |
| `SFX-impact-extra-NC.zip` | 44 条中有 36 条含 NC 录音，另有 4 条 CC0 和 4 条 CC BY 4.0。 / Of 44 clips, 36 include NC audio, 4 are CC0 and 4 are CC BY 4.0. |
| `SFX-sports-NC.zip` | 10 条 `sport_nc_` 加录音效全部限非商用。 / All 10 additional `sport_nc_` clips are noncommercial. |

### 署名方法 · How to give credit

在游戏的鸣谢页、视频简介或随附的署名文件中，列出每个使用的作品、作者、原作链接、许可和许可链接。保留原有版权声明、指定署名、免责说明及已有修改记录，注明你所做的改动。按下方的文件名前缀查找原作。

In your credits screen, video description or accompanying file, include each title, creator, source URL and license with its link. Preserve supplied notices, specific credit lines, disclaimers and prior changes. Describe your edits. Use the filename prefix to find the source below.

> 示例 / Example · [SFX_Pistol_Gunshot](https://freesound.org/people/JG_Booysen/sounds/353093/) — JG_Booysen · [CC BY-NC 3.0](https://creativecommons.org/licenses/by-nc/3.0/). 摘录并转为单声道，滤波、调整电平及淡出。 / Excerpt converted to mono, filtered, leveled and faded.

### 枪声、引擎、刀剑与球拍 · Impact and Game Lab

以下来自 Freesound，均经过截取、48 kHz 单声道转换、滤波、电平调整和淡出。Game Lab 使用其中的枪声、引擎和刀剑素材，另有瞬态处理、循环、变调和分层。具体改动见各包的 `CREDITS.md`、`edits.json` 和 `README.md`。

These Freesound excerpts were converted to 48 kHz mono, filtered, leveled and faded. Game Lab uses the gun, engine and blade sources with additional transient processing, loops, pitch changes and layering. See the included `CREDITS.md`, `edits.json` and `README.md`.

| 文件名前缀 / Event | 条数 / Files | 作者与原作 / Creator and source | 许可 / License |
| --- | ---: | --- | --- |
| `fx_g42` | 4 | JG\_Booysen · [SFX\_Pistol\_Gunshot](<https://freesound.org/people/JG_Booysen/sounds/353093/>) | [CC BY-NC 3.0](https://creativecommons.org/licenses/by-nc/3.0/) |
| `fx_sw45` | 1 | Tito Lahaye · [45 Smith & Wesson.wav](<https://freesound.org/people/Tito%20Lahaye/sounds/84254/>) | [CC BY-NC 4.0](https://creativecommons.org/licenses/by-nc/4.0/) |
| `fx_range` | 3 | Pashee · [Kalashnikov machine gun shoot inside](<https://freesound.org/people/Pashee/sounds/415507/>) | [CC BY-NC 4.0](https://creativecommons.org/licenses/by-nc/4.0/) |
| `fx_burst` | 1 | EvanBoyerman · [Auto Assault Rifle/Gun Burst (Outdoor/Close) \[Mixed\]](<https://freesound.org/people/EvanBoyerman/sounds/393671/>) | [CC BY-NC 3.0](https://creativecommons.org/licenses/by-nc/3.0/) |
| `fx_gt3_exit` | 1 | Alex Fritz (FritzSounds) · [Porsche 911 GT3 Cup Car Leaving Pitstop](<https://freesound.org/people/FritzSounds/sounds/570255/>) | [CC BY-NC 4.0](https://creativecommons.org/licenses/by-nc/4.0/) |
| `fx_gt3_idle` | 1 | Alex Fritz (FritzSounds) · [Porsche 911 GT3 Cup Car Engine Ticking Over](<https://freesound.org/people/FritzSounds/sounds/570258/>) | [CC BY-NC 4.0](https://creativecommons.org/licenses/by-nc/4.0/) |
| `fx_ferrari` | 1 | Geoff-Bremner-Audio · [Ferrari racetrack flyby 1](<https://freesound.org/people/Geoff-Bremner-Audio/sounds/752023/>) | [CC BY-NC 4.0](https://creativecommons.org/licenses/by-nc/4.0/) |
| `fx_bmw` | 1 | neilraouf · [Tuned BMW speeding up (24bit/48khz)](<https://freesound.org/people/neilraouf/sounds/474997/>) | [CC BY-NC 4.0](https://creativecommons.org/licenses/by-nc/4.0/) |
| `fx_blade` | 4 | 180149 · [Wakizashi blades clashing various version 1.wav](<https://freesound.org/people/180149/sounds/441940/>) | [CC BY-NC 3.0](https://creativecommons.org/licenses/by-nc/3.0/) |
| `fx_bind` | 1 | Department64 · [SwordClash 03](<https://freesound.org/people/Department64/sounds/729174/>) | [CC BY-NC 4.0](https://creativecommons.org/licenses/by-nc/4.0/) |
| `fx_flurry` | 1 | Department64 · [SwordClash 01](<https://freesound.org/people/Department64/sounds/729172/>) | [CC BY-NC 4.0](https://creativecommons.org/licenses/by-nc/4.0/) |
| `fx_guard` | 1 | LiamG\_SFX · [Sword Impact Blunt 2](<https://freesound.org/people/LiamG_SFX/sounds/322168/>) | [CC BY-NC 4.0](https://creativecommons.org/licenses/by-nc/4.0/) |
| `fx_tennis_atp` | 4 | huubjeroen · [tennis match.wav](<https://freesound.org/people/huubjeroen/sounds/114052/>) | [CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/) |
| `fx_ping_pro` | 4 | MiscPractice · [ping\_pong\_pro\_playing.m4a](<https://freesound.org/people/MiscPractice/sounds/681774/>) | [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) |
| `fx_tennis_near` | 4 | Genevieve\_Lupke · [Ball and Tennis Racket\_01.wav](<https://freesound.org/people/Genevieve_Lupke/sounds/366438/>) | [CC BY-NC 3.0](https://creativecommons.org/licenses/by-nc/3.0/) |
| `fx_ping_near` | 3 | Monster\_1999\_Kyle · [Ping Pong ball being hit by paddle.wav](<https://freesound.org/people/Monster_1999_Kyle/sounds/653392/>) | [CC BY-NC 4.0](https://creativecommons.org/licenses/by-nc/4.0/) |
| `fx_ping_rally` | 1 | 150025 · [TableTennis2.wav](<https://freesound.org/people/150025/sounds/324716/>) | [CC BY-NC 3.0](https://creativecommons.org/licenses/by-nc/3.0/) |

**混音 / Layered clips** · 下列混音各有 4 条，均限非商用。两个声源都列在上表。 / Each mix has four noncommercial clips. See both source rows above.

| 混音 / Mix | 使用的音源 / Sources | 使用范围 / Use |
| --- | --- | --- |
| `fx_tennis_power` | `fx_tennis_atp` + `fx_tennis_near` | CC0 + CC BY-NC 3.0 · 仅非商用 / NC |
| `fx_ping_power` | `fx_ping_pro` + `fx_ping_near` | CC BY 4.0 + CC BY-NC 4.0 · 仅非商用 / NC |

**请保留下列指定署名 / Keep the supplied credits for the GT3 recordings**

- Porsche 911 GT3 Cup Car Leaving Pitstop provided by Alex Fritz @ https://freesound.org/people/FritzSounds/
- Porsche 911 GT3 Cup Car Engine Ticking Over provided by Alex Fritz @ https://freesound.org/people/FritzSounds/

### 网球与乒乓球 · Sports extra

这三份 Freesound 录音经过截取、48 kHz 单声道转换、均衡、瞬态强化、短反射、音量及淡入淡出处理，详见包内 `README.md` 和 `edits.json`。

These Freesound clips were trimmed, converted to 48 kHz mono, equalized, transient-shaped, given early reflections, leveled and faded. See the included `README.md` and `edits.json`.

| 文件名前缀 / Event | 条数 / Files | 作者与原作 / Creator and source | 许可 / License |
| --- | ---: | --- | --- |
| `sport_nc_tennis` | 4 | WolfOWI · [Quick Tennis Racket Hits OWI](<https://freesound.org/people/WolfOWI/sounds/588297/>) | [CC BY-NC 4.0](https://creativecommons.org/licenses/by-nc/4.0/) |
| `sport_nc_ping` | 4 | Monster\_1999\_Kyle · [Ping pong ball being hit by paddle and bouncing on table.wav](<https://freesound.org/people/Monster_1999_Kyle/sounds/653394/>) | [CC BY-NC 4.0](https://creativecommons.org/licenses/by-nc/4.0/) |
| `sport_nc_ping_pop` | 2 | JJDG · [Table tennis sounds](<https://freesound.org/people/JJDG/sounds/441799/>) | [CC BY-NC 3.0](https://creativecommons.org/licenses/by-nc/3.0/) |
