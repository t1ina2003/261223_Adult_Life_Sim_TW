你是三AI團隊的 Claude（Opus），負責 v4《成年人大冒險》劇情編劇。先讀 SPEC4.md。
3D 遊戲：阿哲在五個場景跟不同角色對話，面對成人問題選正常/機智/出格，看 3D 動畫後果。

【交件方式：回傳內容，不要寫檔案】
直接在回覆給出一個 ```js 區塊，內容是完整的 story.js（window.STORY = {...}），
區塊前寫一行「story.js 完成」，區塊外最多三行。

【內容：五幕，依 SPEC4 契約與 theme 順序】
1. office 主管背黑鍋＋週末加班 2. home 房貸帳單＋學費＋長輩
3. bank 信貸專員推銷 4. hospital 保險理賠補文件 5. restaurant 朋友炫耀投資勸 all in
每幕：
- place/time/intro（一句場景介紹）、npc {name, role, color 十六進位}
- lines 4-7 句對話把問題講清楚（who: npc/hero/narrator），台詞短、口語、好笑，
  台灣年輕人口吻但主角 35 歲；梗可用但不要堆疊。
- choices 恰好 3 個：normal（忍耐配合）、smart（機智化解）、wild（出格搞事）。
  wild 要真的出格：掀桌、把辭職信折紙飛機、躺地板裝死、跳上櫃檯演講、
  文件疊塔、輪椅飆車、把手機丟進火鍋（撈回來）之類，誇張但不傷人、不涉性、不教違法。
  每個 choice：label（<=14 字）、reply 2-4 句後果台詞、fx 四數值 -20..+20、
  anim 從 SPEC4 十種挑最貼切的（五幕 wild 的 anim 盡量不重複）。
- outro 一句收尾旁白。
數值設計：wild 爽度 +12..+20 但理智/錢包/家庭至少一項明顯扣；
normal 理智/家庭穩但爽度扣；smart 小賺各項。五幕全 wild 與全 normal 結局要明顯不同。
endings 至少 5 種 {id,title,line}：全出格、全忍耐、均衡、家庭優先、錢包見底等，
title 好笑（例：辦公室傳說、忍者神龜本龜、剛剛好的大人），line 兩句內。
title/subtitle 也寫。
憂鬱/生病不戲謔病人，出格對象是制度與場面。
