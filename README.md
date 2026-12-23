# 成年人模擬器：房貸還沒繳完

2.5D 等距小房間 + 卡牌抉擇的台灣成年人生活模擬遊戲。
早八晚六、背黑鍋、房貸、信貸、車貸、上有老下有小、投資不利、憂鬱症、保險理賠、生病住院——
每個月做一個選擇，撐過 35 到 45 歲這十年。

- 玩法與數值契約：見 `SPEC.md`
- 開發：Muse 派工 Claude（Opus，編劇）/ Codex（GPT-6.3-Astra，引擎）/ Antigravity（Gemini Neon High，平衡與 QA）
- Git flow：`main` 正式版、`develop` 整合、`feature/*` 各 AI 分支
- 部署：Cloudflare Workers（`node deploy.mjs`）
