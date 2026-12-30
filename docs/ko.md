[English](../README.md) · [简体中文](zh-CN.md) · [繁體中文](zh-TW.md) · [日本語](ja.md) · **한국어** · [Deutsch](de.md) · [Français](fr.md) · [Español](es.md) · [Português](pt-BR.md) · [Italiano](it.md)

<p align="center">
  <img src="assets/signal.svg" width="100%" alt="Game SFX Skill">
</p>

<p align="center">
  <strong>Claude Code와 Codex로 게임에 사실적인 효과음 더하기</strong><br>
  CC0 효과음 1,601개 · 플레이 가능한 데모 4개 · API 키 불필요
</p>

## 온라인 데모

<p align="center"><em>AI로 만든 게임의 멋진 화면에 어울리는 소리를 입혀 보세요.</em></p>

<p align="center"><strong><a href="https://zhuxu317.github.io/game-sfx-skill/examples/showreel.html?lang=ko">▶ 32초 비교 듣기</a></strong> &nbsp; · &nbsp; <a href="https://zhuxu317.github.io/game-sfx-skill/examples/sports.html?lang=ko">스포츠 5종</a> &nbsp; · &nbsp; <a href="https://zhuxu317.github.io/game-sfx-skill/examples/duel.html?lang=ko">달빛 결투</a> &nbsp; · &nbsp; <a href="https://zhuxu317.github.io/game-sfx-skill/examples/underrun.html?lang=ko">UNDERRUN</a> &nbsp; · &nbsp; <a href="https://zhuxu317.github.io/game-sfx-skill/examples/cards.html?lang=ko">벨벳 21</a> &nbsp; · &nbsp; <a href="https://zhuxu317.github.io/game-sfx-skill/examples/gallery.html?lang=ko">효과음 미리 듣기</a></p>

[![32초 비교 듣기 · 스포츠 5종 / 달빛 결투 / UNDERRUN / 벨벳 21](../examples/four-games.jpg)](https://zhuxu317.github.io/game-sfx-skill/examples/showreel.html?lang=ko)

8개 장면에서 원본 또는 합성음과 Skill 효과음을 같은 음량으로 2초씩 들려줍니다.　[MP4](../examples/showreel.mp4?raw=true) · [WAV](../examples/showreel.wav?raw=true)

<table>
<tr>
  <td width="50%" align="center"><a href="https://zhuxu317.github.io/game-sfx-skill/examples/sports.html?lang=ko"><img src="../examples/preview/sports.webp" width="450" alt="스포츠 5종"><br><strong>▶ 스포츠 5종</strong></a><br>밝은 구간에서 탭하고 R로 다른 소리를 들어 보세요.</td>
  <td width="50%" align="center"><a href="https://zhuxu317.github.io/game-sfx-skill/examples/duel.html?lang=ko"><img src="../examples/preview/duel.webp" width="450" alt="달빛 결투"><br><strong>▶ 달빛 결투</strong></a><br>스페이스로 막고 J로 반격하세요.</td>
</tr>
<tr>
  <td width="50%" align="center"><a href="https://zhuxu317.github.io/game-sfx-skill/examples/underrun.html?lang=ko"><img src="../examples/preview/underrun.webp" width="450" alt="UNDERRUN"><br><strong>▶ UNDERRUN</strong></a><br>길게 눌러 연사하고 Q / E로 무기를 바꾸세요.</td>
  <td width="50%" align="center"><a href="https://zhuxu317.github.io/game-sfx-skill/examples/cards.html?lang=ko"><img src="../examples/preview/cards.webp" width="450" alt="벨벳 21"><br><strong>▶ 벨벳 21</strong></a><br>H로 받고 S로 멈추세요. 카드와 칩 소리를 들어 보세요.</td>
</tr>
</table>

## 효과음 미리 듣기

<table>
<tr>
  <td align="center"><a href="https://zhuxu317.github.io/game-sfx-skill/examples/gallery.html?lang=ko&amp;clip=burst"><img src="../examples/preview/burst.svg" alt="짧은 연사" width="100%"><br><strong>짧은 연사</strong></a></td>
  <td align="center"><a href="https://zhuxu317.github.io/game-sfx-skill/examples/gallery.html?lang=ko&amp;clip=sword"><img src="../examples/preview/sword.svg" alt="검 충돌" width="100%"><br><strong>검 충돌</strong></a></td>
  <td align="center"><a href="https://zhuxu317.github.io/game-sfx-skill/examples/gallery.html?lang=ko&amp;clip=engine"><img src="../examples/preview/engine.svg" alt="엔진 · 2,000 rpm" width="100%"><br><strong>엔진 · 2,000 rpm</strong></a></td>
</tr>
<tr>
  <td align="center"><a href="https://zhuxu317.github.io/game-sfx-skill/examples/gallery.html?lang=ko&amp;clip=ball"><img src="../examples/preview/ball.svg" alt="강한 드리블" width="100%"><br><strong>강한 드리블</strong></a></td>
  <td align="center"><a href="https://zhuxu317.github.io/game-sfx-skill/examples/gallery.html?lang=ko&amp;clip=steps"><img src="../examples/preview/steps.svg" alt="자갈 위 발소리" width="100%"><br><strong>자갈 위 발소리</strong></a></td>
  <td align="center"><a href="https://zhuxu317.github.io/game-sfx-skill/examples/gallery.html?lang=ko&amp;clip=cat"><img src="../examples/preview/cat.svg" alt="고양이 울음" width="100%"><br><strong>고양이 울음</strong></a></td>
</tr>
</table>

[▶ 6개 이어 듣기](https://zhuxu317.github.io/game-sfx-skill/examples/gallery.html?lang=ko&play=all) · [전체 효과음](https://zhuxu317.github.io/game-sfx-skill/examples/packs.html)

## 프롬프트를 복사해서 시작하기

Codex에서 아래 프롬프트를 붙여 넣으세요. Claude Code에서는 맨 앞의 `$`를 `/`로 바꾸세요.

### 게임

```text
$game-sfx-engineer 이 게임의 효과음을 개선해 주세요.
설치되어 있지 않다면 아래 저장소의 game-sfx-engineer/SKILL.md를 읽고 적용해 주세요.
https://github.com/zhuxu317/game-sfx-skill
동작과 접촉하는 재질에 따라 음원을 고르고 반복되는 동작에는 다른 녹음을 섞어 주세요.
접촉하는 순간에 소리를 맞추고 게임 방식과 음량, 음소거 설정은 유지해 주세요.
같은 장면을 비슷한 음량으로 수정 전후에 비교할 수 있게 해 주세요.
```

### 숏폼 드라마

```text
$game-sfx-engineer 첨부한 드라마 장면에 효과음을 입혀 주세요.
설치되어 있지 않다면 아래 저장소의 game-sfx-engineer/SKILL.md를 읽고 적용해 주세요.
https://github.com/zhuxu317/game-sfx-skill
발소리와 소품 소리, 주변 소리를 화면에 맞추고 대사가 또렷이 들리도록 조절해 주세요.
원본은 보존하고 미리 보기 영상과 효과음 트랙을 따로 내보내 주세요.
영상 출력이 어렵다면 타임코드가 있는 효과음 목록과 해당 WAV 파일을 주세요.
```

AI가 저장소에 접근할 수 없다면 프로젝트를 내려받아 압축을 풀고 작업 공간에 폴더를 추가하세요.

## 다운로드

[기본판 · 317개](https://github.com/zhuxu317/game-sfx-skill/releases/download/v1.0.0/game-sfx-engineer.zip) · [전체판 · 1,601개](https://github.com/zhuxu317/game-sfx-skill/releases/download/v1.0.0/game-sfx-engineer-full.zip)

압축을 풀고 `game-sfx-engineer` 폴더를 해당 경로에 넣으세요.

**Codex**  `~/.codex/skills/`　·　**[Claude Code](https://code.claude.com/docs/en/skills)**  `~/.claude/skills/`

## 효과음 출처와 상업적 이용

기본판과 전체판의 음원은 [CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/) 조건으로 출처 표시 없이 상업적으로 이용할 수 있습니다. 표는 다른 테이크와 편집본을 포함한 전체판 파일 수입니다.

| 출처 및 제작자 | 수록 예시 | 개수 |
| :--- | :--- | ---: |
| [OpenGameArt](../CREDITS.md#opengameart) | 총성, 검 충돌, 마법과 동작 소리 | 753 |
| [Nox Sound Design](../CREDITS.md#nox-sound-design) | 지면별 발소리, 승용차와 트럭 | 318 |
| [Kenney](../CREDITS.md#kenney) | 인터페이스, 충격음, 카드와 주사위 | 238 |
| [BigSoundBank](../CREDITS.md#bigsoundbank) | 운동화 마찰음, 문, 가전제품, 동물 소리 | 163 |
| [Freesound](../CREDITS.md#freesound) | 드리블, 라켓 타격음, 빗소리와 도시 소리 | 98 |
| [Meta Creative Audio · Meta Piano](../CREDITS.md#meta-piano) | 피아노 단음 5개를 각각 4단계 강도로 녹음 | 20 |
| [Wikimedia Commons](../CREDITS.md#wikimedia-commons) | 열차, 시냇물, 바람과 새소리 | 10 |
| [Sensing the Forest · Zenodo](../CREDITS.md#sensing-the-forest) | 영국 서리주 소나무 숲의 새벽 새소리 | 1 |

[제작자별 원본 페이지 266개](../CREDITS.md) · [파일별 출처와 라이선스](../catalog.csv)

### 비상업용 녹음이 포함된 별도 다운로드

아래 세 팩에는 [CC BY-NC 3.0 / 4.0](../AUDIO.md#noncommercial) 음원이 포함됩니다. 해당 녹음이나 이를 사용한 믹스를 공유할 때는 제작자와 원본 및 라이선스 링크, 변경 사항을 표시하세요. **출처를 표시해도 상업적 이용에는 별도 허가가 필요합니다.**

[Game-Lab-NC.zip](https://github.com/zhuxu317/game-sfx-skill/releases/download/v1.0.0/Game-Lab-NC.zip) · [SFX-impact-extra-NC.zip](https://github.com/zhuxu317/game-sfx-skill/releases/download/v1.0.0/SFX-impact-extra-NC.zip) · [SFX-sports-NC.zip](https://github.com/zhuxu317/game-sfx-skill/releases/download/v1.0.0/SFX-sports-NC.zip)

[음원별 조건 및 표기 예시](../AUDIO.md#noncommercial)

---

[설치 및 기술 안내서(중국어)](../GUIDE.md)　·　[데모 음원 출처](../examples/showreel-credits.md)　·　[CC0](../game-sfx-engineer/AUDIO.md)　·　[코드 라이선스 · MIT](../LICENSE)
