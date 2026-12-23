你是三AI團隊的 Antigravity（Gemini Neon High），負責數值平衡模擬與 QA。工作目錄是你的 feature worktree，先讀 SPEC.md。

【交件：直接寫檔案】
只寫 tools/simulate.mjs 一個檔，不要改其他檔案，不要 commit（整合者處理 git）。

【simulate.mjs 要求】Node 執行，無外部套件：
1. 讀取 ../events.js（用 vm 或讀文字後 eval window 物件的方式取得 window.EVENTS；檔案不存在時用內建範例事件跑通流程並明確印出警告）。
2. 照 SPEC 實作月回合模擬：起始值、薪水、固定扣款、貸款遞減、現金負數信貸補足、年度調薪、點數夾 0-100、
   事件抽取（weight/once/minMonth/maxMonth/requires）、120 回合或 health/mind 歸零結束。
3. 三種玩家策略各跑至少 2000 局（可用參數調整）：隨機選、保守（優先選 fx 總傷害最小，現金權重高）、
   拚命（優先 career/cash 正成長，不顧 mind/health）。
4. 輸出每策略：完賽率、危機結局比例、最終 cash 中位數、總負債中位數、四維中位數、結局分類分佈（照 SPEC 8 種結局的判定邏輯自訂合理門檻並在輸出註明）。
5. 額外檢查並印出：事件總數、各 cat 數量、id 重複、fx 欄位異常（未知鍵/非數字）、沒有選項或選項 fx 全空的事件。
6. 結尾印一段平衡建議（依模擬結果自動判斷：完賽率太高/太低、哪個數值最常歸零、現金是否系統性爆炸或崩潰）。

完成後實際執行 node tools/simulate.mjs（此時 events.js 可能還不存在，用內建範例跑通即可），回報執行結果摘要。
