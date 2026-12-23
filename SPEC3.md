# 《下班發洩屋》v3 規格（打掉重練）

## 為什麼重練
v1/v2 文字抉擇 120 回合被使用者判定「根本不好玩、圖片變化不多」。
Threads 研究（脆上必玩小遊戲大賽 1.6 萬讚）：贏的是即時手感/物理/療癒/破壞、
一句話玩法、30 秒上手、畫面一直動、成績可分享。v3 完全換類型。

## 玩法（一句話）
下班回家，把房貸帳單、主管訊息、鬧鐘全部抓起來甩飛砸爛，60 秒看你能發洩多少。

- 全螢幕 Canvas，手機一指：**拖曳抓起物件 → 甩出去**；快速點戳也能把物件彈飛。
- 物件有物理：重力、碰撞、反彈、旋轉、摩擦；互撞與撞牆/地板依衝擊力扣 HP。
- HP 歸零爆裂：碎片粒子＋浮字＋分數＋音效＋震動（navigator.vibrate）。
- 連續砸爛累積 combo 倍率（2 秒內接續），combo 越高音調越高。
- 60 秒倒數；物件持續從上方/側邊補充，後段出現高分稀有物。
- 結算：總分「破防指數」、砸爛數量、最高 combo、稱號、分享（原生分享/複製）、再來一局。
- 最高分存 localStorage。

## 物件（引擎繪製，內容由 content.js 提供文字）
bill 房貸/車貸/信貸/水電帳單（紙，HP 低）、laptop 筆電、boss 主管訊息泡泡（高分）、
clock 鬧鐘、mug 馬克杯、phone 手機、box 文件箱、piggy 金豬（稀有高分）、
hongbao 紅包（砸爛 +3 秒）、catfood? 不用。共 8 種。
每種：半徑、HP、分數、顏色、繪製函式（原創 Canvas 手繪，禁止外部圖）。

## 內容契約 content.js
window.CONTENT = {
  bills: [{label:"房貸", amount:"26,500"}, ...至少 8 種帳單],
  bossMessages: ["在嗎？", ...至少 12 句主管訊息],
  smashTexts: ["爽！", ...至少 16 句砸爛浮字],
  comboTexts: {5:"...",10:"...",20:"..."},
  ranks: [{min:0,title:"...",line:"..."}, ...至少 6 階，min 遞增],
  tutorial: "一句話教學",
  shareText: "含 {score} {rank} 佔位"
}
引擎讀不到 CONTENT 時用內建備案，不可白屏。

## 手感要求（最重要）
- 抓取有放大/陰影回饋；甩出速度跟手指速度一致，clamp 上限防穿牆。
- 物理 substep 防穿透；碰撞衝量、角速度、落地彈跳衰減自然。
- 衝擊分級：輕碰小聲、重砸震屏＋粒子＋低音 thud；紙類撕裂聲、玻璃碎聲、泡泡 pop。
- 音效全 WebAudio 合成，靜音開關，首次互動才初始化。
- 背景房間：夜晚窗、檯燈暖光、沙發/書桌剪影、牆上時鐘指 18:00、貓在角落看戲
  （砸爛時貓耳朵動/眨眼）。背景不搶戲，物件要跳出來。
- 60fps 目標，粒子有上限，prefers-reduced-motion 減少震屏。
- 不用 emoji 當物件圖示；繁體中文；一屏完成，不捲動。

## 檔案
- index.html：引擎（Codex）自包含，載入 content.js
- content.js：內容（Claude 回傳，Muse 落檔）
- tools/balance3.mjs：分數/節奏模擬與 QA（Antigravity）
- 舊 events.js 退役，deploy.mjs 改嵌 index.html + content.js
