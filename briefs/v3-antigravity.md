你是三AI團隊的 Antigravity（Gemini Neon High），負責 v3《下班發洩屋》平衡與 QA。先讀 SPEC3.md。

【交件：直接寫檔案，不要 commit】
1. 新增 tools/balance3.mjs：用數學模型估算 60 秒一局的分數分佈——
   假設玩家節奏（新手每 2.5 秒砸爛 1 個、熟手每 1.2 秒、高手每 0.7 秒，combo 達成率不同），
   物件分數/HP 依 SPEC3 合理假設（bill 100、boss 300、piggy 1000、hongbao +3秒 等，
   在檔案註解寫明假設），跑至少 3000 局蒙地卡羅，輸出三種玩家分數中位數/P90，
   並建議 ranks 門檻（讓新手拿到第 2-3 階、熟手 4-5 階、高手才摸到最高階）。
2. 新增 docs/v3-qa.md：手感 QA 清單（抓取/甩出/碰撞/音效/震動/結算/分享/重開/
   靜音/最高分/不同螢幕尺寸/duced-motion），每項寫預期行為，方便人工驗收。
3. 實際執行 node tools/balance3.mjs，回報三種玩家分數與建議門檻。
