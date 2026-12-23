你是三AI團隊的 Codex（GPT-6.3-Astra），負責 v3《下班發洩屋》物理引擎。先讀 SPEC3.md。
舊版文字抉擇遊戲已被使用者判定不好玩，全部打掉：index.html 整個重寫成 Canvas 物理搗亂遊戲。

【交件：只寫 index.html，不要 commit】
依 SPEC3.md 實作，手感是第一優先：
1. 全螢幕 Canvas（devicePixelRatio 處理、resize 自適應），60 秒一局，
   開始畫面（一句話教學+開始鈕）→ 遊戲 → 結算（分數/砸爛數/最高combo/稱號/分享/再來一局）。
2. 物理：圓形剛體近似，重力、牆/地板/天花板碰撞、物件互撞衝量、旋轉與角速度、
   摩擦與彈跳衰減、substep 防穿透。拖曳抓取（抓取點偏移、放大陰影），
   放開以手指速度甩出（clamp），快速點戳彈飛。
3. 8 種物件原創 Canvas 手繪：bill 帳單紙、laptop 筆電、boss 主管訊息泡泡、clock 鬧鐘、
   mug 馬克杯、phone 手機、box 文件箱、piggy 金豬、hongbao 紅包（+3秒）。
   每種有半徑/HP/分數/顏色；受損出現裂痕/歪斜，HP 歸零爆碎片粒子+浮字+分數。
   文字內容讀 window.CONTENT（content.js，另有同事寫），讀不到用內建備案。
4. Combo：2 秒內連續砸爛倍率遞增，浮字與音調隨 combo 上升；重砸震屏（reduced-motion 時關閉）。
5. 音效 WebAudio 合成：抓取、甩出 whoosh、輕碰、重砸 thud、紙撕裂、玻璃碎、泡泡 pop、
   金豬叮噹、倒數嗶聲、結算小號角（原創）。靜音開關存 localStorage，首次互動初始化。
   大衝擊 navigator.vibrate（有才用）。
6. 背景房間：夜窗、暖檯燈、沙發書桌剪影、牆鐘 18:00、角落貓看戲（眨眼/耳朵動）。
   物件配色要跳、描邊清楚，手機一屏不捲動，不用 emoji 當圖示，繁中。
7. 最高分 localStorage；分享用 navigator.share 備案複製剪貼簿。
完成後做 JS 語法檢查，用 Node 模擬物理步進（至少驗證：物件落下反彈、互撞不穿透、
HP 歸零移除、combo 計分）回報結果與檔案大小。Chromium 若被環境政策擋住就老實說。
