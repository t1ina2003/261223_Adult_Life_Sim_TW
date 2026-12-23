你是三AI團隊的 Antigravity（Gemini Neon High），負責 v4《成年人大冒險》QA。先讀 SPEC4.md。

【交件：直接寫檔案，不要 commit】
1. 新增 tools/qa4.mjs：若 story.js 存在就載入檢查契約（五幕 theme 順序、每幕 3 choices
   且 kind 齊全、anim 在十種白名單、fx 範圍、lines/reply 非空、endings>=5），
   並模擬三種玩法（全 normal / 全 smart / 全 wild / 隨機 1000 次）的最終四數值分佈；
   story.js 不存在時用內建範例資料跑通流程並註明。
2. 新增 docs/v4-qa.md：人工驗收清單（搖桿移動、鏡頭拖曳、走近對話、逐句推進、
   三選項、出格動畫十種、換幕、結局、分享、重玩、靜音、不同螢幕），每項寫預期行為。
3. 實際執行 node tools/qa4.mjs，回報結果摘要。
