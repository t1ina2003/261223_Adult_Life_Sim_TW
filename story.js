window.STORY = {
  title: "成年人大冒險",
  subtitle: "今天也不想當大人：五個場景，三種活法，一個阿哲",
  scenes: [
    {
      id: "s1_office",
      theme: "office",
      place: "公司開放式辦公區",
      time: "週五 17:58",
      intro: "離下班剩兩分鐘，空氣安靜得很不吉利。",
      npc: { name: "王經理", role: "直屬主管", color: "#4a7bd1" },
      lines: [
        { who: "narrator", text: "阿哲正要關電腦，背後出現一個影子。" },
        { who: "npc", text: "阿哲～在嗎？我已經在你後面了。" },
        { who: "npc", text: "客戶那份報價單錯了，老闆在問。你先扛一下？" },
        { who: "hero", text: "經理，那份是你週三改的，我有截圖。" },
        { who: "npc", text: "唉唷，截圖很傷感情。對了，週末進來補一下，很簡單。" },
        { who: "hero", text: "「很簡單」三個字，通常代表兩天。" }
      ],
      choices: [
        {
          kind: "normal",
          label: "好，我來處理",
          reply: [
            { who: "narrator", text: "阿哲默默把鍋背上，順手把週末也背上。" },
            { who: "npc", text: "就知道你最可靠！便當自己買喔。" },
            { who: "narrator", text: "加班費會來，週六的家庭野餐不會。" }
          ],
          fx: { sanity: 2, fun: -12, wallet: 6, family: -3 },
          anim: "bow"
        },
        {
          kind: "smart",
          label: "群組感謝經理親自修改",
          reply: [
            { who: "hero", text: "（部門群組）謝謝經理週三親自修改報價單🙏 附上紀錄～" },
            { who: "npc", text: "……那、那週末我自己進來看一下好了。" },
            { who: "narrator", text: "群組多了 12 個讚，沒人敢多打一個字。" }
          ],
          fx: { sanity: 5, fun: 6, wallet: 3, family: 4 },
          anim: "confetti"
        },
        {
          kind: "wild",
          label: "辭職信折紙飛機射出去",
          reply: [
            { who: "narrator", text: "阿哲當場寫了辭職信，折成紙飛機，咻——降落在經理的拿鐵上。" },
            { who: "npc", text: "你、你這是什麼意思！" },
            { who: "hero", text: "沒署名啦，空氣力學測試。下班囉～" },
            { who: "narrator", text: "全辦公室起立鼓掌。年終獎金默默起身離席。" }
          ],
          fx: { sanity: 2, fun: 18, wallet: -14, family: -4 },
          anim: "paperPlane"
        }
      ],
      outro: "走出公司大門，晚風很涼，Line 很吵。"
    },
    {
      id: "s2_home",
      theme: "home",
      place: "自家客廳",
      time: "週六 10:30",
      intro: "茶几上堆著帳單，沙發上坐著突然來訪的媽媽。",
      npc: { name: "阿哲媽", role: "愛操心的長輩", color: "#e0784a" },
      lines: [
        { who: "narrator", text: "房貸繳費單、補習班學費單、管理費，三張排成一列像在面試你。" },
        { who: "npc", text: "阿哲啊，房貸又升息了齁？我看新聞說的。" },
        { who: "npc", text: "妹妹的英文補習一期兩萬八，人家隔壁都上兩間。" },
        { who: "hero", text: "媽，一間就好，我錢包也想上課——理財課。" },
        { who: "npc", text: "還有啊，你什麼時候換大一點的房子？生個弟弟陪妹妹？" },
        { who: "hero", text: "媽，我連這間都還在幫銀行住。" }
      ],
      choices: [
        {
          kind: "normal",
          label: "好好好都聽媽的",
          reply: [
            { who: "hero", text: "好，補習報兩間，房子我會再看看。" },
            { who: "npc", text: "這樣才對嘛！媽燉了雞湯，等一下喝。" },
            { who: "narrator", text: "雞湯很香，信用卡帳單也很香——被刷得很香。" }
          ],
          fx: { sanity: 3, fun: -10, wallet: -6, family: 8 },
          anim: "bow"
        },
        {
          kind: "smart",
          label: "帳單做成簡報開家庭會議",
          reply: [
            { who: "narrator", text: "阿哲把每月支出做成圓餅圖，投到電視上。" },
            { who: "npc", text: "哇……房貸這塊怎麼比披薩還大？" },
            { who: "npc", text: "好啦，補習費媽出一半，大房子的事以後再說。" },
            { who: "narrator", text: "原來長輩不是不懂，只是沒人給她看過圖表。" }
          ],
          fx: { sanity: 4, fun: 5, wallet: 6, family: 4 },
          anim: "dance"
        },
        {
          kind: "wild",
          label: "躺地板裝死：帳單看不到我",
          reply: [
            { who: "narrator", text: "阿哲直挺挺倒在地板上，雙手交疊胸前。" },
            { who: "hero", text: "我已經被房貸帶走了。有事請燒紙，紙要繳費單。" },
            { who: "npc", text: "……你小時候不想寫功課也這樣。起來吃水果。" },
            { who: "narrator", text: "妹妹拍照傳家族群組：「爸爸電量 0%」，三姑六婆已讀 27。" }
          ],
          fx: { sanity: 3, fun: 16, wallet: -4, family: -14 },
          anim: "faint"
        }
      ],
      outro: "帳單還在，但至少今天先喝到了雞湯。"
    },
    {
      id: "s3_bank",
      theme: "bank",
      place: "銀行分行大廳",
      time: "週一 12:10",
      intro: "只是來補登存摺，抽號碼牌那一刻就被盯上了。",
      npc: { name: "Kelly", role: "個人信貸專員", color: "#d14a8b" },
      lines: [
        { who: "npc", text: "先生～你今天氣色好好，很適合辦貸款喔！" },
        { who: "hero", text: "我只是來補登存摺……" },
        { who: "npc", text: "信貸利率 1.68% 起！再搭車貸，一起辦還送行李箱！" },
        { who: "hero", text: "那個「起」字，是不是字比較小？" },
        { who: "npc", text: "還有這張卡，首年免年費，刷滿三萬送氣炸鍋！" },
        { who: "narrator", text: "阿哲家已經有兩台氣炸鍋了，都是這樣來的。" }
      ],
      choices: [
        {
          kind: "normal",
          label: "好啦先辦一張卡",
          reply: [
            { who: "hero", text: "好……那先辦卡就好。" },
            { who: "npc", text: "謝謝先生！這邊、這邊、還有這邊簽名～" },
            { who: "narrator", text: "第三台氣炸鍋即將入住，錢包默默縮了一號。" }
          ],
          fx: { sanity: 1, fun: -8, wallet: -8, family: 0 },
          anim: "bow"
        },
        {
          kind: "smart",
          label: "反問總費用年百分率",
          reply: [
            { who: "hero", text: "請問總費用年百分率多少？開辦費跟提前清償違約金呢？" },
            { who: "npc", text: "呃……我、我去問一下主管。" },
            { who: "narrator", text: "Kelly 再也沒回來，阿哲順利補登完存摺，還喝到一杯免費咖啡。" }
          ],
          fx: { sanity: 5, fun: 6, wallet: 5, family: 2 },
          anim: "confetti"
        },
        {
          kind: "wild",
          label: "跳上櫃檯發表反卡債演說",
          reply: [
            { who: "narrator", text: "阿哲一個轉身跳上等候區的矮櫃，清了清喉嚨。" },
            { who: "hero", text: "各位！氣炸鍋不是免費的，是分期的！" },
            { who: "narrator", text: "排隊的阿伯阿姨鼓掌叫好，警衛很有禮貌地請你下來喝杯水。" },
            { who: "npc", text: "先生……你這樣我這個月業績會很難看欸。" }
          ],
          fx: { sanity: -12, fun: 20, wallet: 2, family: -3 },
          anim: "spinJump"
        }
      ],
      outro: "走出銀行，陽光刺眼，手上沒多一張卡就是勝利。"
    },
    {
      id: "s4_hospital",
      theme: "hospital",
      place: "醫院一樓保險理賠櫃檯",
      time: "週三 14:00",
      intro: "上個月盲腸開刀住院三天，人好了，理賠還在住院。",
      npc: { name: "林小姐", role: "理賠送件窗口", color: "#3fb6a8" },
      lines: [
        { who: "npc", text: "阿哲先生，你身體恢復得還好嗎？" },
        { who: "hero", text: "傷口好了，現在痛的是文件。" },
        { who: "npc", text: "診斷證明要正本、收據要正本、住院證明也要正本……" },
        { who: "npc", text: "還有存摺影本、身分證正反面，喔，這張日期蓋錯章了。" },
        { who: "hero", text: "這是我第三次來了，櫃檯的盆栽都認得我。" },
        { who: "npc", text: "我懂，我每天也被這些表格包圍。系統規定的啦……" }
      ],
      choices: [
        {
          kind: "normal",
          label: "好，我下週再跑一趟",
          reply: [
            { who: "hero", text: "好，我請假再去門診重蓋一次章。" },
            { who: "npc", text: "辛苦了！資料齊了大概兩到三週會下來。" },
            { who: "narrator", text: "錢遲早會到，特休先到期了。" }
          ],
          fx: { sanity: 0, fun: -12, wallet: 4, family: 2 },
          anim: "bow"
        },
        {
          kind: "smart",
          label: "簽授權請保險公司直接調",
          reply: [
            { who: "hero", text: "我簽調閱授權書，請保險公司直接跟醫院調病歷可以嗎？" },
            { who: "npc", text: "可以耶！很少人知道這招，我幫你加急。" },
            { who: "narrator", text: "五天後理賠入帳，林小姐還多送了一個資料夾。" }
          ],
          fx: { sanity: 5, fun: 5, wallet: 8, family: 3 },
          anim: "confetti"
        },
        {
          kind: "wild",
          label: "文件疊塔再撒滿天",
          reply: [
            { who: "narrator", text: "阿哲把二十七張影本疊成比櫃檯還高的塔，然後雙手一揚——" },
            { who: "hero", text: "這就是我的人生！全部都影印好了！" },
            { who: "npc", text: "……先生，那幾張是正本。" },
            { who: "narrator", text: "你在大廳跪著撿了二十分鐘，理賠又延後兩週。" }
          ],
          fx: { sanity: -8, fun: 15, wallet: -10, family: -2 },
          anim: "throwPapers"
        }
      ],
      outro: "出了醫院，阿哲覺得蓋章這件事，比開刀還需要恢復期。"
    },
    {
      id: "s5_restaurant",
      theme: "restaurant",
      place: "老同學聚餐的火鍋店",
      time: "週五 19:30",
      intro: "十年沒見的老同學約吃火鍋，鍋還沒滾，話題已經滾到投資。",
      npc: { name: "阿凱", role: "自稱財富自由的老同學", color: "#e8b923" },
      lines: [
        { who: "npc", text: "阿哲！你還在上班喔？我去年就畢業了啦。" },
        { who: "hero", text: "從哪裡畢業？" },
        { who: "npc", text: "從職場啊！我 all in 一支 AI 概念幣，翻了八倍。" },
        { who: "npc", text: "下一支更猛，我群組老師說的。你房子拿去增貸，一起上車！" },
        { who: "hero", text: "上車可以，我比較怕的是下車的地方是公園。" },
        { who: "narrator", text: "阿凱的手機一直跳通知，他每看一次，臉就白一點。" }
      ],
      choices: [
        {
          kind: "normal",
          label: "笑著聽完說回家研究",
          reply: [
            { who: "hero", text: "好啦好啦，我回家跟老婆研究看看。" },
            { who: "npc", text: "別研究太久，機會不等人喔！" },
            { who: "narrator", text: "你聽了兩個小時的K線教學，最後還是 AA 制。" }
          ],
          fx: { sanity: 2, fun: -12, wallet: -3, family: 3 },
          anim: "bow"
        },
        {
          kind: "smart",
          label: "那你先借我本金啊",
          reply: [
            { who: "hero", text: "這麼穩的話，你先借我本金，賺了我們對分？" },
            { who: "npc", text: "呃……我、我先去加個湯。" },
            { who: "narrator", text: "阿凱再也沒聊投資，阿哲安心吃完了整盤牛五花。" }
          ],
          fx: { sanity: 5, fun: 8, wallet: 3, family: 3 },
          anim: "runAway"
        },
        {
          kind: "wild",
          label: "湯喝完了，掀桌退群",
          reply: [
            { who: "narrator", text: "趁湯已經喝完，阿哲猛地掀起桌子，空碗筷漫天飛舞。" },
            { who: "hero", text: "我宣布：本人不 all in，也不增貸，現在退出投資群組！" },
            { who: "narrator", text: "他的手機順勢飛進鍋底，撈起來還沾著一片高麗菜。" },
            { who: "npc", text: "……碗盤錢你出喔。" }
          ],
          fx: { sanity: -4, fun: 20, wallet: -15, family: -6 },
          anim: "flipTable"
        }
      ],
      outro: "走回家的路上，阿哲發現不 all in 的人生，也是一種財富自由。"
    }
  ],
  endings: [
    {
      id: "legend",
      title: "都市傳說本人",
      line: "五個場景的監視器都有你的精華片段。錢包見底，但你是今年最快樂的大人。",
      condition: "爽度 >= 60（優先判定，全出格路線）"
    },
    {
      id: "turtle",
      title: "忍者神龜本龜",
      line: "你忍了五關，殼越練越硬。今晚記得對自己好一點，殼也需要保養。",
      condition: "爽度 <= -30（全忍耐路線）"
    },
    {
      id: "broke",
      title: "錢包已讀不回",
      line: "帳戶餘額看起來像電話區碼。沒關係，至少你的故事很值錢。",
      condition: "錢包 <= -25"
    },
    {
      id: "fuse",
      title: "理智線請重新開機",
      line: "你的理智線斷成了蝴蝶結。先睡一覺，明天的大人明天再當。",
      condition: "理智 <= -15"
    },
    {
      id: "just_right",
      title: "剛剛好的大人",
      line: "不委屈、不暴走，每關都用腦袋過。原來當大人，也可以有點帥。",
      condition: "理智、爽度、錢包、家庭四項皆 >= 10（全機智路線）"
    },
    {
      id: "family_first",
      title: "家族群組置頂人物",
      line: "你把最好的分數都留給了家人。媽媽的雞湯，今年都幫你留一碗。",
      condition: "家庭 >= 12 且為四項中最高"
    },
    {
      id: "ordinary",
      title: "普通的大人，普通地好",
      line: "有忍也有爆，有賺也有賠。這就是 35 歲的平凡奇蹟。",
      condition: "以上皆不符合時的預設結局"
    }
  ]
};
