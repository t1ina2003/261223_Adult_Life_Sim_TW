# 《成年人大冒險：今天也不想當大人》v4 規格

## 為什麼再重練
v3 物理砸帳單被使用者判定「還是有點不明所以然」。
v4 依使用者新方向：簡單 3D 遊戲，角色依不同成人問題，在不同場景跟不同角色對話，
而且可以做一些出格的事情。

## 玩法（一句話）
操控阿哲在 3D 場景走動，走到 NPC 面前對話，面對成人問題選「正常 / 機智 / 出格」，
看角色真的在 3D 裡做出格動作與後果，走完五幕看結局。

## 五幕場景（theme 固定）
1. office 辦公室：主管要你背黑鍋＋週末加班
2. home 家裡客廳：房貸帳單＋孩子學費＋長輩關心
3. bank 銀行：信貸專員推銷、車貸信貸一起來
4. hospital 醫院保險櫃檯：住院理賠補文件地獄
5. restaurant 朋友聚餐：朋友炫耀投資賺錢、勸你 all in

## 操作（手機優先）
- 左下虛擬搖桿移動主角（第三人稱，鏡頭跟隨），右半屏拖曳轉鏡頭角度。
- NPC 頭上有驚嘆號浮動標記；走近出現「對話」按鈕，點了進對話。
- 對話框在下方：角色名牌＋台詞逐句點下一步；到選擇點出現三個選項按鈕，
  出格選項要有明顯標示（火焰色/「出格」標籤）。
- 選完播 3D 動畫＋後果台詞＋數值變化浮字；該幕結束出現發光的門，
  走進門（或點「下一幕」）換場景。五幕走完結局畫面＋分享＋重玩。
- HUD 上方一列：幕次、理智/爽度/錢包/家庭四個數值（圖示+數字，compact）。
- 音效 WebAudio 合成：腳步、對話嗶聲、選擇、出格動作的誇張音效、結局。
  靜音開關。繁體中文，一屏不捲動。

## 3D 要求（Three.js CDN，同縵庭吾境版本）
importmap: three https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.js
- 每幕一間小房間 diorama：地板、牆、窗、主題道具（辦公桌/沙發/櫃檯/病床/餐桌等），
  暖光＋陰影，配色鮮明卡通風，不要灰暗工程感。
- 主角與 NPC：低多邊形角色（頭/身體/手臂/腿），走路擺手、NPC 待機輕晃、
  對話時面向彼此、驚訝跳起、鞠躬等表情動作靠肢體與彈跳表現。
- 出格動畫（anim 欄位，引擎必須全部實作）：
  flipTable 掀桌（桌子翻轉飛起）、paperPlane 紙飛機射出、dance 原地跳舞旋轉、
  faint 裝暈倒地、spinJump 跳起旋轉、confetti 撒花、shakeRoom 房間震動東西掉、
  bow 深深鞠躬、runAway 繞場狂奔一圈、throwPapers 文件滿天飛。
- 效能：手機流暢，幾何共用、陰影範圍小；prefers-reduced-motion 減少震動。

## 劇情契約 story.js（Claude 寫，引擎讀）
window.STORY = {
  title, subtitle,
  scenes: [{ id, theme, place, time, intro,
    npc: { name, role, color },
    lines: [{ who: "npc"|"hero"|"narrator", text }],
    choices: [{ kind: "normal"|"smart"|"wild", label,
                reply: [{ who, text }],
                fx: { sanity, fun, wallet, family },
                anim: "flipTable" 等 }],
    outro }],
  endings: [{ id, title, line, condition 說明文字 }]
}
- 每幕 choices 恰好 3 個：normal 正常忍耐、smart 機智化解、wild 出格搞事。
- wild 要真的出格好笑（掀桌、裝死、跳舞、紙飛機…），但不涉性、不教違法、
  不真的傷害人；後果要有代價也有爽感（爽度大升、理智或錢包或家庭有取捨）。
- 憂鬱/生病題材不戲謔病人；出格對象是制度/文件/場面，不是弱者。
- 數值 fx 每項 -20..+20；五幕全選 wild 爽度最高但其他數值慘，全選 normal 相反。
- 結局由引擎依最終數值判定（爽度/理智/家庭/錢包組合），endings 至少 5 種文案。

## 檔案
- index.html：3D 引擎（Codex），載入 story.js；讀不到 STORY 用內建一幕備案不白屏
- story.js：五幕劇情（Claude 回傳，Muse 落檔）
- tools/qa4.mjs：劇情契約檢查＋三種玩法數值模擬（Antigravity）
- deploy.mjs 改嵌 index.html + story.js
