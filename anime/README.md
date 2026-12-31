# 紙飛機越過河（川を越える紙ひこうき）

原創反戰動畫短片，原生 1920×1080、24fps、約 3 分 37 秒。畫面與配樂全部由程式產生。

| 檔案 | 用途 |
|---|---|
| `film.mp4` | 成品（720p 網頁版；1080p 可用下方指令重新輸出） |
| `scenes.js` | 分鏡、字幕、每場秒數（改字幕改這裡） |
| `lib.js` | 雲、草、水、人物、紙飛機的繪圖函式 |
| `audio.py` | 配樂與音效（需要 numpy） |
| `render.js` | 用 Playwright 逐格輸出 |

重新輸出：

```sh
node render.js stills out            # 每場一張靜態圖，快速檢查
node render.js film out 4            # 4 核心輸出全片片段
python3 audio.py out/a.wav
ffmpeg -f concat -i out/list.txt -i out/a.wav -c:v libx264 -crf 21 -c:a aac -b:a 192k -shortest film.mp4
```

更改某一場的秒數時，`audio.py` 裡的時間點要一起調整。
字型（SIL OFL 授權，未放進版本庫）：從 Google Fonts 下載 LXGW WenKai TC 存成 `fonts/kai.ttf`、Shippori Mincho Bold 存成 `fonts/mincho.ttf`。
