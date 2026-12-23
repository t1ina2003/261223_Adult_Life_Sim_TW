你是三AI團隊的 Antigravity（Gemini Neon High），負責 v2 趨勢 QA 與平衡守門。工作目錄是你的 feature worktree，先讀 SPEC.md 與 events.js。

【交件：直接寫檔案，不要 commit】
1. 新增 docs/meme-guide.md：台灣年輕人網路梗清單（至少 25 個），每個標：梗詞、意思、適合的事件情境、
   版權安全等級（通用用語可用 / 需原創重繪 / 禁用現成圖與角色）。明確寫出「免費公開不等於可任意使用他人圖片」。
2. 更新 tools/simulate.mjs：事件 QA 增加 meme 欄位檢查（值必須在 12 種白名單內：
   pofang,banwei,niuma,tangping,zhenxiang,yun_chuan,shayan,kua,xiaosi,malou,jingshen,facai；
   無 meme 欄位的舊事件只統計數量不報錯），並在報告印出 meme 分佈。
3. 不改數值規則。完成後實際執行 node tools/simulate.mjs（目前 54 筆舊事件），回報結果摘要。
