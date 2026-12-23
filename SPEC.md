# 成年人模擬器：房貸還沒繳完 — 規格契約

2.5D 等距小房間 + 卡牌抉擇。手機一屏玩完（390x844 不捲動核心區），繁體中文。
主角阿哲 35 歲，上有老下有小。每回合 = 一個月，共 120 回合（35→45 歲十年檢視）。
每月：薪水入帳 → 自動扣款（房貸/車貸/信貸/保費/家用/生活費）→ 事件卡二選一（少數三選一）→ 結算動畫與一句旁白。

## 數值（契約，三方共用）
- cash 現金 NT$，起始 180000；invest 投資部位 NT$，起始 250000
- loans: mortgage 房貸餘額 6800000（月付 26500）、car 車貸餘額 520000（月付 9800）、credit 信貸餘額 280000（月付 6500）
- salary 月薪 85000；固定支出：保費 3800、家用（爸媽+孩子）14000、生活費 13000
- health 健康 / mind 精神 / family 家庭 / career 職場，皆 0-100，起始 72/68/70/60
- 現金為負時自動動用信貸補足（credit 餘額增加、mind -2），現金不得低於 -50000 顯示
- 每 12 個月依 career 調薪：career>=70 +4%、>=50 +2%、<35 凍薪且可能裁員事件
- 車貸/信貸餘額歸零後該月付停止；房貸餘額每月扣本金約 9000
- mind<=20 或 health<=20 觸發警戒事件池；任一歸零進入危機結局判定（不是搞笑處理）
- 憂鬱症情節：提供求助/就醫選項，遊戲內附安心專線 1925 提示，不戲謔、不美化硬撐

## 事件格式（events.js，window.EVENTS 陣列）
每筆：{id, cat, title, text, weight(預設1), once(bool), minMonth, maxMonth,
 requires:{flag:"x"} 或 {stat:"mind", lt:30}（可省略）, choices:[{label, sub, fx:{cash,invest,health,mind,family,career,credit}, setFlag, result}]}
fx 皆為增減量；cash/invest/credit 為 NT$，其餘為點數。result 為選後一句旁白。
cat 類別：work（早八晚六/背黑鍋）、loan（房貸信貸車貸）、family（上有老下有小）、
invest（投資不利）、mind（憂鬱/精神）、health（生病住院）、insurance（保險理賠）、life（日常）
事件鏈用 flag：住院 setFlag:"claim_pending"，理賠事件 requires 該 flag，選後 setFlag:"claim_done"。

## 結局（120 回合或危機時，依數值判定，至少 8 種）
無債一身輕 / 穩穩還貸中 / 家庭就是資產 / 身體先倒下 / 精神警戒重啟人生 /
投資翻車倖存者 / 職場黑鍋王 / 平凡就是幸福。結局卡可分享（原生分享+複製備案），
存檔 localStorage，狀態可編碼進 URL hash 分享快照。

## 視覺
等距小房間（SVG/CSS 繪製，不用外部圖片）：沙發、書桌、檯燈、帳單堆、藥袋、孩子書包、窗外夜色。
房間隨狀態變化：mind 低→燈光變暗、帳單堆變高；family 高→暖光、家人剪影；cash 負→催繳紅字。
上方四個狀態條（現金流/健康/精神/家庭）+ 月份年齡；下方事件卡與大按鈕選項。
配色：暖棕+深藍夜色，繁中字體系統字，禁止 emoji 當 UI 圖示（可用文字/SVG）。
