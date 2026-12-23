window.EVENTS = [
  // ===== work =====
  {id:"work_eight_to_six", cat:"work", title:"早八晚六，晚六是理想", weight:3, once:false, minMonth:1,
    text:"表定六點下班，六點零五分主管在群組丟了一句「明早要用，大家辛苦了」。孩子的才藝成果發表會七點開始。",
    choices:[
      {label:"留下來改簡報", sub:"職場加分，家裡扣分", fx:{career:5, family:-6, mind:-3}, result:"簡報很漂亮，孩子在台上找了你三次。"},
      {label:"準時打卡走人", sub:"家庭加分，主管記住你", fx:{career:-4, family:6, mind:2}, result:"你拍到了謝幕，也看到了主管已讀不回。"}
    ]},
  {id:"work_scapegoat_client", cat:"work", title:"客戶的錯，你的鍋", weight:2, once:false, minMonth:3,
    text:"客戶自己把規格寫錯，出包後老闆在會議上看著你說：「阿哲，這案子你跟的吧？」同事都低頭滑手機。",
    choices:[
      {label:"默默扛下來", sub:"保住和氣，吞下委屈", fx:{career:-3, mind:-7}, result:"會議很快結束，你的胃痛到晚上。"},
      {label:"拿出信件往來說清楚", sub:"洗清冤屈，得罪人", fx:{career:2, mind:-2}, setFlag:"boss_grudge", result:"事情釐清了，但老闆的笑容少了一點溫度。"}
    ]},
  {id:"work_scapegoat_intern", cat:"work", title:"實習生的報價單", weight:1, once:true, minMonth:8,
    text:"實習生把報價單少打一個零寄給廠商，損失估計八萬。主任說實習生不能記過，「你是帶他的人」。",
    choices:[
      {label:"簽下懲處單", sub:"考績難看，實習生得救", fx:{career:-7, mind:-4, cash:-5000}, result:"實習生紅著眼跟你道謝，你的年終跟著縮水。"},
      {label:"堅持按流程追責", sub:"自保，但被說沒肩膀", fx:{career:-2, mind:-3}, result:"你沒被記過，茶水間卻開始有人說你冷血。"}
    ]},
  {id:"work_scapegoat_audit", cat:"work", title:"稽核來了", weight:1, once:true, minMonth:20, requires:{flag:"boss_grudge"},
    text:"內部稽核抽到一筆兩年前的採購，簽核欄上剛好是你的名字，經手的主管早就離職。老闆說：「這個你處理一下。」",
    choices:[
      {label:"週末加班補齊佐證", sub:"累到不行，但站得住腳", fx:{career:4, health:-5, family:-5}, result:"文件補齊了，週末也沒了。"},
      {label:"直接認列疏失", sub:"快刀斬亂麻，留下紀錄", fx:{career:-8, mind:-3}, result:"這件事結案了，你的人事資料多了一行字。"}
    ]},
  {id:"work_overtime_month", cat:"work", title:"結案月", weight:2, once:false, minMonth:2,
    text:"專案進入最後衝刺，這個月預估要加班六十小時，加班費一小時兩百五。老婆問你月底是不是又要睡公司。",
    choices:[
      {label:"全力衝刺", sub:"加班費入袋，身心透支", fx:{cash:15000, career:5, health:-6, family:-6}, result:"加班費入帳那天，你在捷運上睡過了站。"},
      {label:"只做分內", sub:"保住生活，錯過表現", fx:{career:-3, family:3, mind:1}, result:"晚餐終於回家吃，手機卻一直震。"},
      {label:"申請補休代替加班費", sub:"拿時間不拿錢", fx:{career:1, health:-2, family:2}, result:"補休單簽下來了，什麼時候能休沒人說得準。"}
    ]},
  {id:"work_performance_review", cat:"work", title:"年度考績面談", weight:1, once:false, minMonth:11,
    text:"主管在小會議室推來一張表，說今年部門只有一個甲等名額，「你和小林都很好，你覺得呢？」",
    choices:[
      {label:"爭取甲等", sub:"為年終拚一把", fx:{career:4, mind:-4, cash:12000}, result:"你拿到甲等，隔天小林沒跟你一起吃午餐。"},
      {label:"讓給小林", sub:"做人情，少拿錢", fx:{career:-2, mind:1}, setFlag:"owe_favor", result:"主管拍拍你肩膀說「明年」，你沒問明年是哪一年。"}
    ]},
  {id:"work_layoff_rumor", cat:"work", title:"裁員風聲", weight:2, once:false, minMonth:12, requires:{stat:"career", lt:45},
    text:"人資最近一直約人進會議室，聽說要「組織優化」百分之十五。你的房貸還有二十年。",
    choices:[
      {label:"偷偷投履歷", sub:"留後路，但心神不寧", fx:{career:-3, mind:-4}, setFlag:"job_hunting", result:"你在廁所隔間接了獵頭電話，聲音壓得很低。"},
      {label:"加倍表現", sub:"賭一把不被選中", fx:{career:5, health:-5, family:-4}, result:"名單公布那天你不在上面，你也不知道該不該高興。"}
    ]},
  {id:"work_headhunter_offer", cat:"work", title:"新工作的邀約", weight:1, once:true, minMonth:14, requires:{flag:"job_hunting"},
    text:"新公司開月薪九萬五，但在桃園，每天通勤來回兩個半小時，而且年資歸零。",
    choices:[
      {label:"跳槽", sub:"多一萬月薪，少一段人生", fx:{cash:20000, career:4, health:-4, family:-6}, result:"薪水變多了，在家的時間只剩睡覺那幾個小時。"},
      {label:"留下", sub:"熟悉的痛比陌生的痛好受", fx:{career:-2, mind:-2, family:2}, result:"你婉拒了，獵頭說「有需要隨時找我」。"}
    ]},
  {id:"work_line_after_hours", cat:"work", title:"晚上十一點的 LINE", weight:2, once:false, minMonth:1,
    text:"你剛把孩子哄睡，主管傳來：「睡了嗎？有件事想跟你確認一下。」已讀會被看到。",
    choices:[
      {label:"立刻回覆", sub:"盡責，也把工作帶上床", fx:{career:3, mind:-4, health:-2}, result:"確認的事情講了四十分鐘，你一點才睡著。"},
      {label:"明早再回", sub:"守住界線，心裡打鼓", fx:{career:-2, mind:1}, result:"你翻來覆去想著那則訊息，其實也沒睡好。"}
    ]},

  // ===== loan =====
  {id:"loan_rate_hike", cat:"loan", title:"央行升息半碼", weight:1, once:true, minMonth:4,
    text:"新聞說央行升息半碼，銀行簡訊通知你的房貸利率調到 2.31%，月付多了快一千。",
    choices:[
      {label:"縮減生活費硬吞", sub:"省下來，日子更緊", fx:{cash:-6000, mind:-4, family:-2}, result:"冰箱裡的進口優格換成了大賣場特價品。"},
      {label:"找銀行談轉貸", sub:"跑流程花錢花時間", fx:{cash:-12000, mind:-2, career:-2}, result:"轉貸手續費付了，利率少了零點一，你算了很久才確定有划算。"}
    ]},
  {id:"loan_credit_shortfall", cat:"loan", title:"信貸扣款失敗", weight:2, once:false, minMonth:3, requires:{stat:"cash", lt:8000},
    text:"早上收到簡訊：「您本期信貸應繳 6,500 元扣款未成功。」帳戶裡只剩一千出頭。",
    choices:[
      {label:"刷卡預借現金補上", sub:"先過關，利息更高", fx:{cash:6500, credit:9000, mind:-5}, result:"你補上了，循環利息在背後默默長大。"},
      {label:"跟爸媽開口", sub:"保住信用，放下面子", fx:{cash:10000, family:-3, mind:-6}, result:"媽媽什麼都沒問，只說記得吃飯。"}
    ]},
  {id:"loan_car_balloon", cat:"loan", title:"車貸尾款", weight:1, once:true, minMonth:24,
    text:"當初選了「低月付」方案，現在業務打來提醒：明年初尾款十二萬要一次付清。",
    choices:[
      {label:"從投資部位拿出來", sub:"現在解決，少賺複利", fx:{invest:-60000, cash:-60000, mind:3}, result:"車子終於是你的了，雖然它已經開始有怪聲。"},
      {label:"尾款再分期", sub:"月付續命，利息加碼", fx:{cash:-8000, credit:40000, mind:-3}, result:"業務說很多人都這樣，你聽了沒有比較好受。"}
    ]},
  {id:"loan_prepay", cat:"loan", title:"要不要提前還款", weight:1, once:false, minMonth:12,
    text:"年終入帳，帳上難得有點餘裕。信貸利率 6.8%，提前還五萬可以少付不少利息，但緊急預備金就見底了。",
    choices:[
      {label:"還五萬信貸", sub:"債少一點，心踏實一點", fx:{cash:-50000, credit:-50000, mind:4}, result:"餘額數字變小那一刻，你多看了好幾眼。"},
      {label:"留著當預備金", sub:"不怕意外，利息照付", fx:{mind:1}, result:"錢放在帳上，像一張還沒用到的安全網。"}
    ]},
  {id:"loan_bank_call", cat:"loan", title:"銀行的關心電話", weight:2, once:false, minMonth:2,
    text:"「先生您好，這邊是您的往來銀行，看到您信用良好，可以幫您整合負債，最高核貸八十萬喔。」",
    choices:[
      {label:"聽聽看方案", sub:"可能真的省，也可能更深", fx:{cash:30000, credit:30000, mind:-2}, result:"你多借了三萬「備用」，那三萬下個月就不見了。"},
      {label:"謝謝不用", sub:"掛掉電話，維持原狀", fx:{mind:1}, result:"電話掛了，專員說的「月付更輕鬆」還在耳邊。"}
    ]},
  {id:"loan_mortgage_grace", cat:"loan", title:"寬限期的誘惑", weight:1, once:true, minMonth:10,
    text:"朋友說他房貸申請了只繳息不還本，月付少一萬多，「錢留在手上比較活」。",
    choices:[
      {label:"也去申請", sub:"現金鬆了，債務拖長", fx:{cash:25000, mind:3, family:1}, setFlag:"mortgage_grace", result:"每個月寬了，二十年後的你可能不會感謝現在的你。"},
      {label:"乖乖繳本金", sub:"苦一點，但看得到盡頭", fx:{mind:-1, family:-1}, result:"你決定繼續往前走，雖然路還很長。"}
    ]},
  {id:"loan_collection_letter", cat:"loan", title:"紅字信封", weight:1, once:false, minMonth:6, requires:{stat:"cash", lt:0},
    text:"信箱裡有一封紅色字的信，寫著「逾期通知」。孩子在旁邊問：爸爸這是什麼？",
    choices:[
      {label:"賣掉一部分股票", sub:"止血，放棄翻本", fx:{invest:-40000, cash:40000, mind:-2}, result:"信封收進抽屜，帳戶數字回到黑色。"},
      {label:"申請協商分期", sub:"拉長時間，信用留紀錄", fx:{credit:20000, cash:15000, mind:-5, career:-1}, result:"協商成功了，聯徵上多了一個你看不見的註記。"}
    ]},

  // ===== family =====
  {id:"family_parent_checkup", cat:"family", title:"爸的健檢報告", weight:2, once:false, minMonth:2,
    text:"爸的健檢報告寄到你家，好幾格紅字。他在電話裡說「沒事啦，老了都這樣」，自費全身健檢要兩萬八。",
    choices:[
      {label:"幫他約自費健檢", sub:"安心，但荷包失血", fx:{cash:-28000, family:6, mind:2}, result:"爸嘴上唸浪費錢，檢查那天穿了最好的外套。"},
      {label:"先掛健保門診追蹤", sub:"省錢，排隊等", fx:{cash:-1500, family:-2, mind:-3}, result:"門診排到下個月，你每天晚上都想打電話問他。"}
    ]},
  {id:"family_parent_hospital", cat:"family", title:"媽住院了", weight:1, once:true, minMonth:9,
    text:"媽在菜市場跌倒骨折，要開刀住院一週。看護一天兩千八，哥哥說他在大陸回不來。",
    choices:[
      {label:"請看護", sub:"保住工作，花大錢", fx:{cash:-25000, family:2, mind:-3}, result:"看護很專業，媽說她比較想看到你。"},
      {label:"請假自己顧", sub:"陪在身邊，工作卡關", fx:{cash:-5000, family:7, career:-6, health:-4}, result:"你在陪病床上睡了七個晚上，媽出院時握著你的手不放。"}
    ]},
  {id:"family_cram_school", cat:"family", title:"補習班的說明會", weight:2, once:false, minMonth:3,
    text:"兒子班上一半同學都在補數學和美語，一學期合起來四萬二。老婆說：「我們不能讓他輸在起跑點。」",
    choices:[
      {label:"報名兩科", sub:"跟上大家，現金見底", fx:{cash:-42000, family:3, mind:-2}, result:"兒子的週末從此塞滿了，你的帳戶也是。"},
      {label:"只補一科", sub:"折衷，兩邊都不滿意", fx:{cash:-20000, mind:-1}, result:"老婆嘆了口氣，兒子倒是偷偷鬆了一口氣。"},
      {label:"自己晚上教", sub:"省錢，燒你的時間", fx:{family:4, health:-3, career:-3}, result:"你重新學了一次分數除法，也重新認識了你兒子。"}
    ]},
  {id:"family_talent_class", cat:"family", title:"女兒想學鋼琴", weight:1, once:true, minMonth:6,
    text:"女兒在同學家摸到鋼琴就不肯走，回家說她想學。一堂課一千二，二手直立琴要六萬。",
    choices:[
      {label:"買琴報名", sub:"成全夢想，大筆支出", fx:{cash:-60000, family:8, mind:2}, setFlag:"piano", result:"客廳多了一台琴，晚上多了不太準的小星星。"},
      {label:"先上體驗課看看", sub:"謹慎，怕澆熄熱情", fx:{cash:-4800, family:1}, result:"她上完四堂課說「好吧，那我學別的」，你分不清她是懂事還是失望。"}
    ]},
  {id:"family_spouse_complaint", cat:"family", title:"老婆的一句話", weight:3, once:false, minMonth:2,
    text:"晚上十點，老婆把碗放進水槽，背對你說：「你知道你上次跟孩子一起吃晚餐是什麼時候嗎？」",
    choices:[
      {label:"坐下來好好談", sub:"面對問題，今晚別想早睡", fx:{family:6, mind:-2, health:-1}, result:"你們聊到凌晨一點，誰也沒有真的被說服，但都哭了一下。"},
      {label:"說「最近真的很忙」", sub:"迴避衝突，累積裂痕", fx:{family:-6, mind:-2}, result:"她沒再說話，那個水龍頭開了很久。"}
    ]},
  {id:"family_lunar_new_year", cat:"family", title:"過年紅包", weight:1, once:false, minMonth:2,
    text:"過年回老家，爸媽各包一萬是基本，姪子姪女五個，還有岳家那邊。老婆問今年要不要「意思意思就好」。",
    choices:[
      {label:"照往年包", sub:"面子裡子都顧，錢包哭", fx:{cash:-38000, family:5, mind:-1}, result:"長輩笑得很開心，你在回程的高速公路上默算了一遍。"},
      {label:"縮水包", sub:"守住現金，承受眼神", fx:{cash:-18000, family:-4, mind:-2}, result:"三姑問你最近是不是不順，你笑著說還好。"}
    ]},
  {id:"family_trip_choice", cat:"family", title:"暑假去哪裡", weight:1, once:false, minMonth:5,
    text:"孩子同學暑假都去日本，全家四口沖繩五天要十二萬；或者去墾丁三天，大約三萬五。",
    choices:[
      {label:"去沖繩", sub:"孩子會記一輩子，刷卡分期", fx:{cash:-60000, credit:60000, family:9, mind:5}, result:"照片裡每個人都在笑，帳單會在下個月抵達。"},
      {label:"去墾丁", sub:"划算，孩子有點失落", fx:{cash:-35000, family:4, mind:3}, result:"兒子說墾丁的海也很藍，然後問明年能不能去日本。"},
      {label:"今年不出門", sub:"省下來，家裡安靜得很", fx:{family:-6, mind:-2}, result:"整個暑假，孩子的平板時數創了新高。"}
    ]},
  {id:"family_kid_sick_night", cat:"family", title:"半夜發燒", weight:2, once:false, minMonth:1,
    text:"凌晨兩點女兒燒到三十九度半，老婆明天一早要開會。急診掛號費加計程車大概一千五。",
    choices:[
      {label:"你帶去急診，明天請假", sub:"顧孩子，丟工作進度", fx:{cash:-1500, family:5, career:-3, health:-2}, result:"天亮時女兒退燒睡著了，你看著主管的未接來電。"},
      {label:"先吃退燒藥觀察，照常上班", sub:"省錢省假，整天心懸著", fx:{family:-3, mind:-4}, result:"你在會議上一直看手機，中午才收到「退燒了」三個字。"}
    ]},

  // ===== invest =====
  {id:"invest_chase_high", cat:"invest", title:"大家都在買", weight:2, once:false, minMonth:2,
    text:"同事群組都在講某檔 AI 概念股，一個月漲了四成，「再不上車就來不及了」。",
    choices:[
      {label:"砸五萬進場", sub:"想搭順風車", fx:{cash:-50000, invest:35000, mind:-3}, setFlag:"stuck_high", result:"你買在隔天開高走低的那根長黑上。"},
      {label:"忍住不買", sub:"錯過或躲過，誰知道", fx:{mind:-1}, result:"接下來兩週它又漲了兩成，你把群組關了靜音。"}
    ]},
  {id:"invest_average_down", cat:"invest", title:"攤平還是攤平", weight:2, once:true, minMonth:4, requires:{flag:"stuck_high"},
    text:"那檔股票已經跌了三成，帳上虧一萬五。網路上說「越跌越買，成本才會下來」。",
    choices:[
      {label:"再加碼三萬攤平", sub:"降低成本，加深曝險", fx:{cash:-30000, invest:18000, mind:-4}, result:"成本降了，部位大了，你每天開盤前都會心悸。"},
      {label:"停損出場", sub:"認賠，止血", fx:{invest:-35000, cash:20000, mind:-5}, setFlag:"cut_loss", result:"賣出那一刻手指有點抖，晚上它就傳出利多。"}
    ]},
  {id:"invest_hot_tip", cat:"invest", title:"明牌", weight:1, once:false, minMonth:3,
    text:"大學學長在聚餐時壓低聲音：「我朋友在那間公司，下個月要公布大單，你信我。」",
    choices:[
      {label:"押三萬", sub:"賭一把翻身", fx:{cash:-30000, invest:12000, mind:-3}, result:"大單真的公布了，股價卻跌了，因為大家早就知道了。"},
      {label:"笑笑帶過", sub:"不碰不懂的", fx:{mind:1}, result:"學長說你太保守，你想起你的房貸還有兩百多期。"}
    ]},
  {id:"invest_crash", cat:"invest", title:"股災", weight:1, once:true, minMonth:18,
    text:"國際情勢緊張，台股一週重挫兩千點，你的投資部位帳面少了快十萬。新聞台說「現在是撿便宜的時候」。",
    choices:[
      {label:"全部贖回保命", sub:"鎖住虧損，晚上睡得著", fx:{invest:-120000, cash:40000, mind:-4}, result:"你終於不用看盤了，也錯過了半年後的反彈。"},
      {label:"抱著不動", sub:"等回來，每天煎熬", fx:{invest:-90000, mind:-8, health:-3}, result:"你把看盤 APP 刪了又裝回來三次。"},
      {label:"借信貸逢低加碼", sub:"危機入市，賭上槓桿", fx:{invest:-60000, credit:60000, mind:-10}, setFlag:"leveraged", result:"你對自己說這叫勇氣，但你半夜三點還醒著。"}
    ]},
  {id:"invest_dca_temptation", cat:"invest", title:"定期定額的廣告", weight:2, once:false, minMonth:1,
    text:"理專說每月扣五千買全球 ETF，「十年後就是孩子的大學學費」。可是下個月的保費還沒著落。",
    choices:[
      {label:"開始扣款", sub:"為未來存，現在更緊", fx:{cash:-5000, invest:5000, mind:1, family:1}, result:"每月五號帳戶會悄悄少一點，未來會悄悄多一點，你希望。"},
      {label:"先顧現金流", sub:"安全，但錯過時間", fx:{mind:-1}, result:"你說等明年再說，明年你也會這樣說。"}
    ]},
  {id:"invest_crypto_coworker", cat:"invest", title:"同事買了新車", weight:1, once:false, minMonth:8,
    text:"隔壁同事說他靠虛擬幣賺了一台車的頭期款，熱心要帶你開戶，「最低一千塊就能玩」。",
    choices:[
      {label:"投兩萬試水溫", sub:"刺激，也可能歸零", fx:{cash:-20000, invest:8000, mind:-2}, result:"三週後那個幣的官網打不開了。"},
      {label:"不跟", sub:"安心，被說老派", fx:{career:-1}, result:"午餐時大家在聊幣價，你只能聊午餐。"}
    ]},

  // ===== mind =====
  {id:"mind_insomnia", cat:"mind", title:"又是三點", weight:2, once:false, minMonth:3,
    text:"你又在凌晨三點醒來，腦袋自動開始算房貸、算補習費、算明天要交的報告。旁邊的老婆睡得很沉。",
    choices:[
      {label:"起來把明天的事做完", sub:"安心一點，身體更累", fx:{career:2, health:-4, mind:-3}, result:"報告寫完了，天也亮了。"},
      {label:"去看睡眠門診", sub:"花點錢，面對問題", fx:{cash:-1200, mind:3, health:2}, result:"醫生說這叫慢性壓力型失眠，你第一次覺得那不全是你的錯。"}
    ]},
  {id:"mind_warning_signs", cat:"mind", title:"什麼都提不起勁", weight:3, once:false, minMonth:4, requires:{stat:"mind", lt:35},
    text:"你已經兩個禮拜對什麼都沒感覺，最愛的滷肉飯吃起來像紙，孩子叫你也要等好幾秒才回神。",
    choices:[
      {label:"跟老婆說實話", sub:"讓家人知道，很難開口", fx:{mind:4, family:3}, setFlag:"told_spouse", result:"她沒有說「你想太多」，只是抱住你很久。"},
      {label:"自己撐過去", sub:"不想讓人擔心", fx:{mind:-6, health:-3, family:-2}, result:"你笑著說沒事，那個笑容連你自己都不信。"}
    ]},
  {id:"mind_crisis", cat:"mind", title:"開車經過那座橋", weight:3, once:false, minMonth:6, requires:{stat:"mind", lt:25},
    text:"下班開車經過橋上，你第一次覺得「如果就這樣消失，大家是不是比較輕鬆」，那個念頭讓你自己都嚇到。你把車停在路邊，手機畫面停在安心專線 1925。",
    choices:[
      {label:"撥出電話", sub:"說出來，讓人陪你一下", fx:{mind:8, health:1}, setFlag:"sought_help", result:"電話那頭的聲音很平靜，你在車上哭了很久，然後慢慢開回家。"},
      {label:"打給老婆，請她來接你", sub:"讓最親的人知道", fx:{mind:6, family:4, career:-2}, setFlag:"sought_help", result:"她二十分鐘就到了，什麼都沒問，只是握著你的手。"}
    ]},
  {id:"mind_see_doctor", cat:"mind", title:"身心科的門", weight:2, once:false, minMonth:4, requires:{stat:"mind", lt:35},
    text:"身心科診所就在公司附近，掛號費三百五，諮商一次自費一千六。你在門口走過去三次。",
    choices:[
      {label:"走進去掛號", sub:"踏出第一步，要花時間花錢", fx:{cash:-3500, mind:6, career:-2}, setFlag:"sought_help", result:"醫生說「你願意來，已經很不簡單了」，你沒想到會被這句話弄哭。"},
      {label:"下次再說", sub:"怕被貼標籤", fx:{mind:-5, health:-2}, result:"你又走過那扇門一次，這次沒停下來。"}
    ]},
  {id:"mind_cost_of_pushing", cat:"mind", title:"硬撐的帳單", weight:2, once:false, minMonth:6, requires:{stat:"mind", lt:35},
    text:"你在會議上突然心跳飆快、喘不過氣，手抖到握不住筆。同事幫你叫了救護車，醫院說是恐慌發作。",
    choices:[
      {label:"請一週病假休息", sub:"把自己放第一，進度停擺", fx:{cash:-8000, mind:7, career:-6, health:3}, result:"這一週你什麼也沒做，第一次覺得那不是浪費。"},
      {label:"隔天照常上班", sub:"不想被看成弱者", fx:{mind:-8, health:-5, career:1}, result:"大家都很客氣，客氣到你知道他們在觀察你。"}
    ]},
  {id:"mind_recovery", cat:"mind", title:"好一點的早晨", weight:3, once:false, minMonth:6, requires:{flag:"sought_help"},
    text:"持續回診三個月，有天早上你醒來，發現自己想吃早餐，還哼了兩句歌。藥還在吃，諮商一次一千六還在付。",
    choices:[
      {label:"繼續諮商", sub:"穩住復原，持續花錢", fx:{cash:-6400, mind:6, family:2}, result:"諮商師說復原不是直線，你開始學著不急。"},
      {label:"跟醫生討論減少回診", sub:"省錢，但要留意復發", fx:{cash:-1000, mind:2}, result:"醫生點頭說可以試試，並提醒你：不舒服隨時回來。"}
    ]},

  // ===== health =====
  {id:"health_checkup_red", cat:"health", title:"健檢紅字", weight:2, once:false, minMonth:6,
    text:"公司健檢報告出來，三酸甘油脂、肝指數、血壓全是紅字，醫生在備註寫「建議減重八公斤」。",
    choices:[
      {label:"辦健身房年卡", sub:"投資身體，時間不夠用", fx:{cash:-18000, health:6, family:-2}, result:"你去了八次，第九次開始報到率就交給命運。"},
      {label:"改每天走路上班", sub:"省錢，早起三十分鐘", fx:{health:3, mind:-1}, result:"你每天多走六千步，順便看清楚這城市的早晨。"},
      {label:"再說吧", sub:"沒時間，也沒力氣", fx:{health:-4, mind:-1}, result:"報告摺好放進抽屜，跟去年那份放在一起。"}
    ]},
  {id:"health_toothache", cat:"health", title:"牙痛", weight:2, once:false, minMonth:2,
    text:"右下臼齒痛了兩個禮拜，你靠普拿疼撐著。牙醫說要根管加假牙，自費大概兩萬五。",
    choices:[
      {label:"這週就去治療", sub:"花錢，從此能好好吃飯", fx:{cash:-25000, health:4, mind:2}, result:"根管不太痛，痛的是看帳單。"},
      {label:"先拖著", sub:"省錢，痛照舊", fx:{health:-5, mind:-3}, setFlag:"tooth_delay", result:"你學會了用左邊吃飯，也學會了笑的時候不張嘴。"}
    ]},
  {id:"health_tooth_worse", cat:"health", title:"牙齦腫起來了", weight:2, once:true, minMonth:5, requires:{flag:"tooth_delay"},
    text:"右臉整個腫起來，牙醫說已經發炎到要拔牙植牙，報價八萬。",
    choices:[
      {label:"植牙", sub:"一次到位，錢包重傷", fx:{cash:-60000, credit:20000, health:5, mind:-2}, result:"拖了半年，價錢翻了三倍，這大概就叫學費。"},
      {label:"拔掉就好，不補", sub:"省錢，少一顆牙", fx:{cash:-3000, health:-3, mind:-3}, result:"嘴裡空了一格，你常常用舌頭去碰那個位置。"}
    ]},
  {id:"health_appendicitis", cat:"health", title:"急性盲腸炎", weight:1, once:true, minMonth:6,
    text:"半夜右下腹痛到冒冷汗，急診診斷盲腸炎要開刀。醫院問你要健保病房還是自費單人房，一晚差三千五。",
    choices:[
      {label:"健保病房", sub:"省錢，隔壁床整夜咳嗽", fx:{cash:-15000, health:-6, mind:-4, career:-3}, setFlag:"claim_pending", result:"你在簾子後面躺了五天，學會分辨每台點滴機的聲音。"},
      {label:"自費單人房加微創", sub:"恢復快，費用倍增", fx:{cash:-60000, health:-2, mind:-1, career:-2}, setFlag:"claim_pending", result:"傷口很小，帳單很大，保單應該有在保吧？"}
    ]},
  {id:"health_pneumonia", cat:"health", title:"咳了一個月的感冒", weight:1, once:true, minMonth:20,
    text:"你以為只是小感冒一直沒好，結果是肺炎，醫生要你住院十天打抗生素。公司的專案正在交付期。",
    choices:[
      {label:"乖乖住院", sub:"把身體顧好，案子交給別人", fx:{cash:-30000, health:-4, career:-7, family:2}, setFlag:"claim_pending", result:"你在病床上看著專案群組，發現少了你案子也會動。"},
      {label:"提早出院帶筆電回家", sub:"保住案子，身體賭一把", fx:{cash:-18000, health:-10, career:3, mind:-5}, setFlag:"claim_pending", result:"案子準時上線了，你又咳了一整個月。"}
    ]},

  // ===== insurance =====
  {id:"ins_claim_submit", cat:"insurance", title:"理賠送件", weight:4, once:true, minMonth:6, requires:{flag:"claim_pending"},
    text:"出院後你翻出十年前買的醫療險，條款有二十三頁。原本的業務換公司了，客服要你自己上傳診斷書、收據、住院證明。",
    choices:[
      {label:"自己研究條款送件", sub:"不求人，熬夜看條款", fx:{mind:-3, health:-1, cash:-600}, setFlag:"claim_docs", result:"你把條款畫滿螢光筆，終於按下送出。"},
      {label:"花錢請代辦協助", sub:"省事，要付服務費", fx:{cash:-3000, mind:1}, setFlag:"claim_docs", result:"代辦說「交給我」，你第一次覺得被保險照顧到。"}
    ]},
  {id:"ins_more_documents", cat:"insurance", title:"請補文件", weight:4, once:true, minMonth:7, requires:{flag:"claim_docs"},
    text:"保險公司來信：「請補附手術紀錄影本及病歷摘要。」醫院說病歷申請一份兩百元、五個工作天，而且要本人臨櫃。",
    choices:[
      {label:"請半天假去醫院", sub:"把流程跑完", fx:{cash:-400, career:-2, mind:-2}, setFlag:"claim_partial", result:"你在病歷室排了一個小時，拿到一個牛皮紙袋。"},
      {label:"算了，不賠也罷", sub:"省下麻煩，放棄理賠", fx:{mind:-4}, setFlag:"claim_done", result:"你把收據丟進回收桶，十年保費好像也一起丟進去了。"}
    ]},
  {id:"ins_partial_payout", cat:"insurance", title:"部分理賠", weight:4, once:true, minMonth:8, requires:{flag:"claim_partial"},
    text:"理賠通知寄到了：核付一萬八千元。「病房差額及自費耗材依條款不予給付」，你算了一下，大概只賠到三成。",
    choices:[
      {label:"接受，收下來", sub:"有總比沒有好", fx:{cash:18000, mind:-2}, setFlag:"claim_done", result:"一萬八入帳，你把保單又讀了一遍，這次讀得很仔細。"},
      {label:"收下並提出申訴", sub:"爭取權益，耗時耗神", fx:{cash:18000, mind:-4, career:-1}, setFlag:"claim_appeal", result:"你寫了三頁申訴書，附上醫師說明，寄到金融消費評議中心。"}
    ]},
  {id:"ins_appeal_win", cat:"insurance", title:"申訴有結果了", weight:5, once:true, minMonth:10, requires:{flag:"claim_appeal"},
    text:"兩個月後評議中心來電：保險公司同意補給付兩萬六千元，理由是「條款說明不夠清楚」。",
    choices:[
      {label:"收下，順便把保單重新檢視", sub:"花點時間，補足保障", fx:{cash:26000, mind:5, family:1}, setFlag:"claim_done", result:"你贏了一次，也終於搞懂自己買了什麼。"},
      {label:"收下，帶全家吃頓好的", sub:"慶祝一下", fx:{cash:20000, mind:4, family:4}, setFlag:"claim_done", result:"你沒說這頓飯是怎麼來的，只說「今天爸爸請客」。"}
    ]},
  {id:"ins_policy_review", cat:"insurance", title:"老同學來談保單", weight:1, once:false, minMonth:5,
    text:"老同學轉做保險，約你喝咖啡，說你的醫療險額度「現在住一天院都不夠」，新方案年繳三萬六。",
    choices:[
      {label:"加保實支實付", sub:"多一層保障，多一筆支出", fx:{cash:-36000, mind:3, family:2}, setFlag:"better_insurance", result:"保單變厚了，心裡踏實一點，皮夾薄了一點。"},
      {label:"婉拒，維持現狀", sub:"省錢，風險自己扛", fx:{mind:-1}, result:"同學說「沒關係，有需要再找我」，你知道下次聚會會有點尷尬。"}
    ]},
  {id:"ins_premium_due", cat:"insurance", title:"年繳保費通知", weight:1, once:false, minMonth:10,
    text:"全家四口的壽險、醫療險年繳通知同時到，加起來四萬五，扣款日是下週一。",
    choices:[
      {label:"照繳", sub:"保障不中斷，現金吃緊", fx:{cash:-45000, mind:-1}, result:"錢付出去了，換來的是希望永遠用不到的東西。"},
      {label:"把兒子的儲蓄險解約", sub:"拿回現金，認賠解約金", fx:{cash:25000, family:-3, mind:-3}, result:"解約金只有已繳保費的六成，你在櫃台簽名時停了一下。"}
    ]},

  // ===== life =====
  {id:"life_small_joy", cat:"life", title:"第二件六折", weight:3, once:false, minMonth:1,
    text:"下班路上，便利商店的布丁第二件六折。你站在冷藏櫃前想了十秒。",
    choices:[
      {label:"買兩個，一個給孩子", sub:"小確幸，七十塊", fx:{cash:-70, mind:3, family:2}, result:"兒子吃布丁的時候，眼睛瞇成一條線。"},
      {label:"算了，回家吃飯", sub:"省錢，也省了一點快樂", fx:{mind:-1}, result:"你走出店門，自動門說了一聲「謝謝光臨」。"}
    ]},
  {id:"life_class_reunion", cat:"life", title:"大學同學會", weight:1, once:false, minMonth:6,
    text:"二十週年同學會辦在信義區的餐廳，一人兩千五。群組裡有人曬了新的 BMW，有人剛離婚。",
    choices:[
      {label:"去", sub:"見見老朋友，難免比較", fx:{cash:-2500, mind:4, family:-1}, result:"你們聊到凌晨，發現每個人都在還某種貸款。"},
      {label:"說要加班不去", sub:"省錢省心，少一點連結", fx:{mind:-2}, result:"隔天群組裡的合照，你在角落找不到自己。"}
    ]},
  {id:"life_hobby_guitar", cat:"life", title:"積灰的吉他", weight:1, once:true, minMonth:3,
    text:"大學時你是熱音社主唱，那把吉他在儲藏室放了八年。社區大學開了吉他班，一學期四千八，每週三晚上。",
    choices:[
      {label:"報名", sub:"找回自己，週三不在家", fx:{cash:-4800, mind:6, family:-2}, setFlag:"hobby", result:"第一堂課你的手指痛得要命，你卻笑了一路回家。"},
      {label:"把吉他賣了", sub:"換點現金，告別過去", fx:{cash:6000, mind:-4}, result:"買家是個高中生，他說會好好愛它，你相信他。"}
    ]},
  {id:"life_hobby_vs_family", cat:"life", title:"週三晚上", weight:2, once:false, minMonth:6, requires:{flag:"hobby"},
    text:"這週三是吉他班成果發表，同一天老婆加班，孩子沒人接。",
    choices:[
      {label:"請岳母幫忙接", sub:"上台，欠一份人情", fx:{mind:5, family:-3}, result:"你彈錯了兩個和弦，台下有人拍手拍得很用力。"},
      {label:"翹掉發表會去接孩子", sub:"顧家，熱情被澆熄", fx:{mind:-4, family:4}, result:"回家路上孩子問你為什麼背著吉他，你說下次彈給他聽。"}
    ]},
  {id:"life_old_friend_loan", cat:"life", title:"老朋友開口借錢", weight:1, once:true, minMonth:10,
    text:"國中死黨打來，說餐廳撐不下去，「三萬就好，下個月一定還」。你們十五年沒有斷過聯絡。",
    choices:[
      {label:"借他", sub:"重情義，錢可能回不來", fx:{cash:-30000, mind:2}, setFlag:"lent_friend", result:"他在電話那頭說了好幾次謝謝，聲音有點啞。"},
      {label:"婉拒", sub:"守住現金，可能失去朋友", fx:{mind:-4}, result:"他說「我懂」，之後群組裡他就很少說話了。"}
    ]},
  {id:"life_friend_repays", cat:"life", title:"一個紅包袋", weight:2, once:true, minMonth:18, requires:{flag:"lent_friend"},
    text:"死黨約你吃麵，推來一個紅包袋，裡面是三萬兩千，「多的是利息，別跟我客氣」。餐廳轉型做外送，活下來了。",
    choices:[
      {label:"收下", sub:"錢回來了", fx:{cash:32000, mind:5}, result:"那碗麵是你今年吃過最好吃的。"},
      {label:"只收三萬，這餐你請", sub:"情義值多少", fx:{cash:29500, mind:6, family:1}, result:"你們爭著付錢爭到老闆都笑了。"}
    ]},
  {id:"life_weekend_rest", cat:"life", title:"難得的空白週六", weight:2, once:false, minMonth:2,
    text:"這個週六什麼都沒排，老婆帶孩子回娘家。你可以補眠，也可以接朋友介紹的案子，一天八千。",
    choices:[
      {label:"睡到自然醒，去河堤騎車", sub:"休息，什麼都沒賺", fx:{health:4, mind:5}, result:"風吹過來的時候，你想不起上次這麼放空是哪一年。"},
      {label:"接案", sub:"多賺一點，休息清零", fx:{cash:8000, health:-2, mind:-3, career:1}, result:"八千塊進帳，週一早上你比週五更累。"}
    ]},
  // ===== v2 meme: work =====
  {id:"meme_ai_weekly", cat:"work", title:"老闆說要 AI 賦能", weight:2, once:true, minMonth:3, meme:"niuma",
    text:"老闆開會宣布「人人都要用 AI 提效」，但公司不出訂閱費。同事小陳說他的週報都丟給 AI 寫，六點準時下班。訂閱一個月六百五，一年七千八。",
    choices:[
      {label:"自費訂閱 AI", sub:"花錢買下班時間", fx:{cash:-7800, career:2, family:3, mind:2}, result:"週報十分鐘就寫完，老闆誇你「很有 AI 思維」，你沒說錢是自己出的。"},
      {label:"繼續手工打報告", sub:"不花錢，牛馬靠肝", fx:{career:-2, health:-2, mind:-2}, result:"你又在公司待到八點，小陳的座位早就暗了。"},
      {label:"用免費版硬上", sub:"省錢，但得自己校稿", fx:{career:-3, mind:-1}, result:"AI 把客戶名稱寫成競爭對手的，主管在報告上畫了一個大紅圈。"}
    ]},
  {id:"meme_crazy_reply", cat:"work", title:"發瘋文學草稿", weight:2, once:true, minMonth:4, meme:"jingshen",
    text:"週日晚上十點，主管傳來：「在嗎？」你打了一段：「在的，我一直都在，在公司、在夢裡、在下輩子的工位上。」手指停在送出鍵上。",
    choices:[
      {label:"送出", sub:"爽一秒，後果自負", fx:{mind:5, career:-5}, setFlag:"crazy_lit", result:"主管只回了一個「？」，週一他看你的眼神多了幾分小心。"},
      {label:"刪掉，回「收到」", sub:"形象保住，內心尖叫", fx:{career:1, mind:-3}, result:"你回了收到，草稿存進備忘錄，檔名叫「總有一天」。"},
      {label:"截圖發限動", sub:"給朋友看，只放二十四小時", fx:{mind:3, career:-1}, result:"三十個朋友回「家人們我懂」，其中一個是你同部門的同事。"}
    ]},
  {id:"meme_side_hustle", cat:"work", title:"斜槓的第三條槓", weight:1, once:false, minMonth:5, meme:"niuma",
    text:"朋友介紹你下班接簡報案，一份六千。網路上說「35 歲還沒斜槓就輸了」，可是你晚上的時間早就被房貸跟孩子的功課分光了。",
    choices:[
      {label:"接，每週一份", sub:"現金進帳，睡眠出帳", fx:{cash:12000, health:-4, family:-3, career:1}, result:"這個月多賺一萬二，你開始在捷運上改簡報。"},
      {label:"接一份試試", sub:"小賺，不至於傷身", fx:{cash:6000, health:-1, mind:1}, result:"客戶改了七版，最後選回第一版。"},
      {label:"不接", sub:"下班就是下班", fx:{mind:2, family:2}, result:"你關掉那篇文章，陪孩子拼完了一整盒積木。"}
    ]},
  {id:"meme_yunchuan_boss", cat:"work", title:"暈船新處長", weight:1, once:true, minMonth:8, meme:"yun_chuan",
    text:"新來的處長第一次一對一就說：「阿哲，你是這個部門我最看好的人。」還說明年有個副理缺。你回家整晚嘴角都放不下來，誰懂。",
    choices:[
      {label:"主動扛下他的專案", sub:"拚升遷，先付出", fx:{career:5, health:-3, family:-4}, setFlag:"boss_ship", result:"你週末也在回處長訊息，後來才聽說他對每個人都這樣講。"},
      {label:"保持距離照常做", sub:"不暈船，也少點機會", fx:{career:-1, mind:1}, result:"你笑著點頭，心裡提醒自己：船再大也是會晃的。"}
    ]},

  // ===== v2 meme: loan =====
  {id:"meme_bnpl_phone", cat:"loan", title:"零利率的溫柔", weight:1, once:true, minMonth:3, meme:"kua",
    text:"舊手機電池撐不到中午。新手機四萬二，「24 期零利率，每月只要一千七」。你打開信用卡 APP，上面已經掛著五筆分期。",
    choices:[
      {label:"分期買新機", sub:"月付一千七，第六筆分期", fx:{cash:-1750, credit:40000, mind:3}, result:"新手機拍照很清楚，清楚到看得見帳單上每一筆分期。"},
      {label:"換電池繼續用", sub:"一千五，再撐兩年", fx:{cash:-1500, mind:-1}, result:"師傅說這支手機還很健康，你說那就好，至少有一個是。"}
    ]},
  {id:"meme_influencer_leverage", cat:"loan", title:"網紅說不借就是虧", weight:1, once:true, minMonth:6, meme:"facai",
    text:"短影音裡的理財網紅說：「信貸利率三趴，ETF 殖利率六趴，不借就是虧。」留言一片「財富自由我來了」。你的信貸額度還能動用十萬。",
    choices:[
      {label:"借十萬全部進場", sub:"套利的夢，槓桿的現實", fx:{credit:100000, invest:100000, mind:-4}, setFlag:"meme_leverage", result:"你每天醒來第一件事是看美股收盤，第二件事是算利息。"},
      {label:"只借三萬試試", sub:"小槓桿，小心臟", fx:{credit:30000, invest:30000, mind:-1}, result:"你開了一張試算表，每天更新，比更新家庭相簿還勤勞。"},
      {label:"不借，照原本定期定額", sub:"慢慢來，少點刺激", fx:{mind:1}, result:"三個月後，那個網紅上傳了一支「我為什麼停損」。"}
    ]},
  {id:"meme_min_payment", cat:"loan", title:"最低應繳一千八", weight:2, once:false, minMonth:4, meme:"shayan",
    text:"這期卡費一萬八，帳單上用大字寫著「最低應繳金額 1,800 元」。你盯著那個數字，有種被溫柔陷害的感覺。",
    choices:[
      {label:"只繳最低", sub:"現金留著，循環利息開跑", fx:{cash:-1800, credit:16200, mind:1}, result:"這個月手頭很寬，下個月帳單多了一行「循環利息」。"},
      {label:"全額繳清", sub:"帳戶瘦一圈，心裡輕一點", fx:{cash:-18000, mind:2}, result:"餘額見底了，但你那晚睡得比較沉。"}
    ]},

  // ===== v2 meme: family =====
  {id:"meme_banwei_kid", cat:"family", title:"爸你身上有班味", weight:2, once:false, minMonth:2, meme:"banwei",
    text:"女兒抱你的時候突然皺眉：「爸，你身上有班味。」你問那是什麼味道，她說：「就是很累、很臭臉、一直看手機的味道。」",
    choices:[
      {label:"週末把手機鎖進抽屜", sub:"斷線兩天，訊息爆炸", fx:{family:6, mind:2, career:-3}, result:"週一你回了八十則訊息，女兒說這週的爸爸「比較香」。"},
      {label:"帶她去買手搖飲賠罪", sub:"一百二十塊的和解", fx:{cash:-120, family:2, mind:1}, result:"她邊喝邊說「班味有淡一點」，你知道這是看在飲料的面子上。"},
      {label:"笑說「這是養你的味道」", sub:"嘴硬，氣氛結凍", fx:{family:-3, mind:-1}, result:"她沒笑，轉身去找媽媽了。"}
    ]},
  {id:"meme_parent_group", cat:"family", title:"家長群組的 +1", weight:2, once:false, minMonth:3, meme:"shayan",
    text:"晚上十一點，班級家長群組有人提議每家出一千五買教師節禮物，下面立刻二十八個「+1」。你的手指懸在螢幕上，整個傻眼。",
    choices:[
      {label:"也回 +1", sub:"一千五買個平安", fx:{cash:-1500, family:1}, result:"禮物是一個按摩椅墊，老師回了三十個愛心貼圖。"},
      {label:"私訊班代建議改寫卡片", sub:"省錢，可能被貼標籤", fx:{family:-1, mind:2}, result:"隔天公告改成「自由參加」，你成了大家口中的「那位爸爸」。"}
    ]},
  {id:"meme_elder_quantum", cat:"family", title:"爸轉發的量子水壺", weight:1, once:true, minMonth:5, meme:"xiaosi",
    text:"爸在家族群組轉發「每天喝量子能量水，三高通通退散」，還附上訂單截圖：八千八，刷的是你給他的附卡。笑死，但又笑不太出來。",
    choices:[
      {label:"打給客服退貨", sub:"錢拿回來，爸不開心", fx:{family:-3, mind:-1}, result:"退貨成功了，爸三天沒在群組貼早安圖。"},
      {label:"讓他留著，順便陪他回診", sub:"錢算了，帶他看真醫生", fx:{cash:-8800, family:4, mind:-1}, result:"醫生說水壺沒效，但多喝水是好事，爸堅持那是水壺的功勞。"}
    ]},
  {id:"meme_concert_soldout", cat:"family", title:"三秒完售", weight:1, once:true, minMonth:7, meme:"pofang",
    text:"老婆學生時代最愛的樂團辦十週年演唱會。你設了四個鬧鐘、開了三台裝置，十點整按下去，畫面跳出「已售完」，當場破防。",
    choices:[
      {label:"熬夜排官方加場", sub:"再拚一次，隔天上班像殭屍", fx:{cash:-6400, health:-2, family:5, career:-1}, result:"你搶到山頂區兩張，她在現場跟著大合唱，你覺得值了。"},
      {label:"帶她去小型 Livehouse", sub:"兩千塊，換個方式浪漫", fx:{cash:-2000, family:3, mind:2}, result:"台上是沒聽過的樂團，她說好久沒有跟你這樣站著聽歌了。"},
      {label:"算了，在家看直播片段", sub:"不花錢，她有點失落", fx:{family:-3, mind:-1}, result:"她看了十分鐘就關掉，說「好像也沒那麼想去」。"}
    ]},

  // ===== v2 meme: invest =====
  {id:"meme_shareholder_gift", cat:"invest", title:"零股換紀念品", weight:1, once:true, minMonth:4, meme:"xiaosi",
    text:"網路流行「買一股領股東會紀念品」，有人一年領了三十份，沙拉油多到用不完。你算了一下，買二十檔零股大約一萬二，委託代領還得另外付手續費。",
    choices:[
      {label:"跟風買二十檔", sub:"錢變股票，換一櫃小東西", fx:{cash:-14000, invest:12000, family:2, mind:2}, result:"年底家裡多了六把傘、八瓶洗碗精，還有一個不知道做什麼用的保溫杯。"},
      {label:"不跟，專心存 ETF", sub:"省事，少點樂趣", fx:{mind:-1, family:-1}, result:"鄰居拿著第五把紀念傘從你面前走過。"}
    ]},
  {id:"meme_graduate", cat:"invest", title:"從股市畢業", weight:1, once:true, minMonth:10, meme:"pofang",
    text:"同事阿凱把存款全押兩倍槓桿 ETF，這週大跌，他在群組說：「各位，我畢業了，下週去公園踩點。」你帳上也有一檔，虧了兩成五。",
    choices:[
      {label:"停損出場", sub:"認賠，不想睡公園", fx:{invest:-40000, cash:30000, mind:-3}, result:"你賣在接近最低點，阿凱說「至少你有拿到畢業證書」。"},
      {label:"抱著不動", sub:"沒賣就不算賠", fx:{invest:-15000, mind:-5}, result:"你把 APP 移到手機最後一頁，假裝它不存在。"},
      {label:"加碼攤平", sub:"別人恐懼我貪婪", fx:{cash:-30000, invest:20000, mind:-6}, result:"你說這叫逆勢操作，老婆說這叫賭。"}
    ]},
  {id:"meme_lottery_pool", cat:"invest", title:"頭獎累積十五億", weight:1, once:false, minMonth:2, meme:"facai",
    text:"大樂透頭獎衝到十五億，辦公室發起合買，一人五百。午休時大家都在討論中了要先買哪裡的房子，還有人已經在擬辭職信。",
    choices:[
      {label:"跟團五百", sub:"買一張發財幻想", fx:{cash:-500, mind:3, career:1}, result:"開獎中了四百塊，二十個人分，每人二十元，大家還是笑得很開心。"},
      {label:"自己再加碼三千", sub:"萬一呢", fx:{cash:-3500, mind:1, career:1}, result:"你對了三遍號碼，中了一個普獎，淨虧三千一。"},
      {label:"不跟", sub:"省五百，冒一點風險", fx:{mind:-2, career:-1}, result:"開獎前一晚你夢到他們中了，只有你沒有。"}
    ]},
  {id:"meme_blindbox_hidden", cat:"invest", title:"盲盒也算資產嗎", weight:1, once:true, minMonth:3, meme:"zhenxiang",
    text:"你一直說盲盒是智商稅，結果陪女兒抽了一盒，開出隱藏款。二手社團有人喊價六千，女兒抱著它不放。",
    choices:[
      {label:"說服女兒賣掉", sub:"六千入袋，女兒心碎", fx:{cash:6000, family:-4}, result:"你把六千存進她的帳戶，她說那不一樣。"},
      {label:"留著，再陪她抽一盒", sub:"真香，一盒三百九", fx:{cash:-390, family:4, mind:2}, result:"第二盒開出重複款，你們父女倆笑到停不下來。"}
    ]},

  // ===== v2 meme: mind =====
  {id:"meme_sticker_mishap", cat:"mind", title:"精神狀態良好", weight:1, once:true, minMonth:3, meme:"jingshen",
    text:"你在部門群組誤傳了一張自己做的貼圖：一顆煎歪的荷包蛋笑著比讚，配字「精神狀態良好」。總經理也在群組裡，已讀 32。",
    choices:[
      {label:"收回並道歉", sub:"保住形象，尷尬一整天", fx:{career:1, mind:-2}, result:"訊息收回了，但截圖已經傳到別的群組。"},
      {label:"順勢說是部門吉祥物", sub:"自嘲救場，賭總經理的笑點", fx:{mind:4, career:-1}, result:"總經理沒回，但三個同事私下來跟你要貼圖檔。"}
    ]},
  {id:"meme_screen_time", cat:"mind", title:"螢幕時間報告", weight:2, once:false, minMonth:2, meme:"shayan",
    text:"手機跳出每週報告：每日平均螢幕時間 6 小時 12 分，其中短影音 4 小時。你本來只是睡前想滑「一支就好」，整個傻眼。",
    choices:[
      {label:"買鬧鐘，手機放客廳充電", sub:"一千二，熬過戒斷期", fx:{cash:-1200, mind:2, health:3, family:1}, result:"前三天手很癢，第四天你發現自己十一點就睡著了。"},
      {label:"繼續滑，這是唯一的放鬆", sub:"滑得很爽，隔天很廢", fx:{mind:1, health:-3, career:-2}, result:"演算法比你老婆還懂你，這件事讓你有點發毛。"}
    ]},
  {id:"meme_tangping_sunday", cat:"mind", title:"躺平還是內捲", weight:2, once:false, minMonth:4, meme:"tangping",
    text:"週日下午，同事在社群曬出第三張證照，配文「35 歲，持續升級」。你正躺在沙發上，手邊是半包洋芋片。線上課程限時特價六千八。",
    choices:[
      {label:"報名線上課", sub:"捲起來，週末沒了", fx:{cash:-6800, career:4, mind:-3, family:-1}, result:"上完第一章你才發現，內容跟你上個月做的報告一模一樣。"},
      {label:"心安理得躺平", sub:"今天的我不捲", fx:{mind:5, health:1, career:-2}, result:"你睡了一個長長的午覺，醒來時天空是粉紅色的。"}
    ]},
  {id:"meme_malou_viral", cat:"mind", title:"嗎嘍文學爆紅", weight:1, once:true, minMonth:5, meme:"malou",
    text:"你半夜在 Threads 發了一句：「嗎嘍也有嗎嘍的尊嚴，今天準時下班，香蕉自己買。」隔天三萬讚，還有人認出照片角落你的公司識別證。",
    choices:[
      {label:"開專頁繼續寫", sub:"找到出口，被同事看見", fx:{mind:5, career:-3}, setFlag:"meme_viral", result:"留言區全是同溫層打工人，你第一次覺得自己被理解。"},
      {label:"連夜刪文", sub:"保住飯碗，有點可惜", fx:{mind:-2, career:1}, result:"文章刪了，截圖還活著，連你媽都傳給你。"}
    ]},

  // ===== v2 meme: health =====
  {id:"meme_step_rank", cat:"health", title:"部門步數排行榜", weight:1, once:true, minMonth:3, meme:"xiaosi",
    text:"公司辦健康月，步數最後一名要請全組喝手搖，十二杯大約七百。你目前倒數第二，倒數第一是正在請育嬰假的同事。笑死。",
    choices:[
      {label:"每天提早兩站下車走路", sub:"健康加分，早起二十分鐘", fx:{health:4, mind:1, family:-1}, result:"你衝到第五名，膝蓋第一次開口跟你說話。"},
      {label:"把手機綁在電風扇上", sub:"作弊，被抓會很糗", fx:{career:-2, mind:2}, result:"你一晚走了四萬步，隔天人資在群組發了一張「請大家誠實」的公告。"},
      {label:"直接認輸請飲料", sub:"花錢免運動", fx:{cash:-700, health:-1, career:1}, result:"大家喝得很開心，還一致推舉你當明年的主辦人。"}
    ]},
  {id:"meme_ergonomic_chair", cat:"health", title:"打工人也需要好椅子", weight:1, once:true, minMonth:6, meme:"niuma",
    text:"上個月開始，你的下背一直痠，坐超過一小時就得站起來。網路上說「人體工學椅是牛馬最好的投資」，一張一萬六。",
    choices:[
      {label:"買那張一萬六", sub:"投資脊椎，荷包會痛", fx:{cash:-16000, health:4, mind:1}, result:"椅子舒服到你加班都不覺得累，這好像不完全是好事。"},
      {label:"買網拍兩千元款", sub:"便宜，撐不撐得住看運氣", fx:{cash:-2000, health:-1}, result:"三週後椅背往後一倒，你差點跟著一起倒。"},
      {label:"去復健科做治療", sub:"找出原因，要請假", fx:{cash:-1500, health:3, career:-1}, result:"治療師說問題不在椅子，在你的坐姿。"}
    ]},
  {id:"meme_delivery_recap", cat:"health", title:"外送年度回顧", weight:1, once:false, minMonth:12, meme:"kua",
    text:"外送平台寄來你的年度回顧：今年點了 214 單，光運費和小費就一萬一，凌晨點炸物的次數是「全區前 5%」。哭啊。",
    choices:[
      {label:"買便當盒開始帶飯", sub:"顧身體，晚上要備菜", fx:{cash:-800, health:3, family:1, mind:-1}, result:"第一週的便當很豐盛，第三週變成白飯配肉鬆。"},
      {label:"訂外送會員免運", sub:"年費一千四，運費歸零", fx:{cash:-1490, mind:2, health:-2}, result:"免運之後你點得更多了，平台真的很懂你。"}
    ]},

  // ===== v2 meme: insurance =====
  {id:"meme_pet_hairtie", cat:"insurance", title:"貓吞了髮圈", weight:1, once:true, minMonth:4, meme:"pofang",
    text:"家裡的貓吞了女兒的髮圈，照內視鏡夾出來花了兩萬六。櫃台貼著寵物險海報：「年繳五千八，手術最高賠七成。」看到帳單那一刻你破防了。",
    choices:[
      {label:"付清並投保寵物險", sub:"為下一次買保障", fx:{cash:-31800, family:3, mind:1}, setFlag:"meme_pet_ins", result:"貓在提籠裡瞪你，好像在說這筆錢是牠賺來的。"},
      {label:"付清，自己存貓咪基金", sub:"不保，風險自己扛", fx:{cash:-26000, mind:-1}, result:"你在冰箱上貼了一張「貓咪基金」的存錢表，第二個月就忘了填。"}
    ]},
  {id:"meme_pet_claim", cat:"insurance", title:"說好的智商稅呢", weight:3, once:true, minMonth:10, requires:{flag:"meme_pet_ins"}, meme:"zhenxiang",
    text:"你以前說寵物險是智商稅。這個月貓因為尿道結石住院四天，帳單三萬四，保險公司核賠兩萬三。真香。續保通知說年繳要漲到七千二。",
    choices:[
      {label:"收下理賠，續保", sub:"保障不斷，保費變貴", fx:{cash:-18200, family:3, mind:2}, result:"貓回家後吃著處方飼料，一臉嫌棄，你覺得很安心。"},
      {label:"收下理賠，不續保", sub:"賺到一次就收手", fx:{cash:-11000, mind:-1}, result:"你說貓應該不會再生病了吧，貓沒有回答你。"}
    ]},
  {id:"meme_screen_crack", cat:"insurance", title:"去年說螢幕險是給盤子買的", weight:1, once:true, minMonth:5, meme:"shayan",
    text:"兒子把你的手機從餐桌掃到地上，螢幕裂成蜘蛛網。你想起去年在門市跟店員說「螢幕險是給盤子買的」。原廠換螢幕要九千八。",
    choices:[
      {label:"原廠維修", sub:"一次到位，九千八", fx:{cash:-9800, mind:-1}, result:"新螢幕很亮，亮到照得出你當初拒絕投保的表情。"},
      {label:"路邊快修", sub:"兩千八，品質看緣分", fx:{cash:-2800, mind:-1, career:-1}, result:"觸控偶爾失靈，你在會議中不小心撥了電話給老闆。"},
      {label:"貼一張保護貼繼續用", sub:"一百五，每天刮手指", fx:{cash:-150, health:-1, mind:-2}, result:"每次滑手機都像在玩拼圖。"}
    ]},

  // ===== v2 meme: life =====
  {id:"meme_drink_queue", cat:"life", title:"新品排隊四十分鐘", weight:2, once:false, minMonth:1, meme:"niuma",
    text:"老婆傳來一張手搖店新品的照片：「好想喝。」店門口要排四十分鐘，外送要等九十分鐘，運費加小費一百二。",
    choices:[
      {label:"下班去排隊", sub:"四十分鐘換老婆的笑臉", fx:{cash:-260, family:4, mind:-1}, result:"你排在一群穿制服的學生後面，覺得自己是整條隊伍裡最老的牛馬。"},
      {label:"叫外送", sub:"省時間，運費比飲料貴", fx:{cash:-380, family:2}, result:"飲料送到時冰塊全化了，老婆說「心意有到就好」。"},
      {label:"說網紅飲料都一個樣", sub:"省錢，換一個白眼", fx:{family:-3, mind:1}, result:"隔週你自己偷偷去喝了，真香，但你一個字都沒說。"}
    ]},
  {id:"meme_subscription_bucket", cat:"life", title:"訂閱制全家桶", weight:1, once:true, minMonth:6, meme:"kua",
    text:"你終於點開信用卡明細：影音三家、音樂一家、雲端空間、健身 APP、孩子的學習平台，每月合計兩千一百四。其中三個你連密碼都忘了。",
    choices:[
      {label:"砍到剩兩個，退掉年繳", sub:"拿回退款，家人抗議", fx:{cash:2400, family:-3, mind:2}, result:"兒子發現卡通沒了，抗議了一整個晚餐。"},
      {label:"揪朋友拼家庭方案", sub:"便宜一半，多一個追帳群組", fx:{cash:-1100, family:1, mind:-1}, result:"從此你每個月都要在群組裡追三個朋友付錢。"},
      {label:"全部留著", sub:"錢包哭啊，但什麼都看得到", fx:{cash:-2140, family:2, mind:1}, result:"你們家能看的片比看得完的時間多太多了。"}
    ]},
  {id:"meme_neighbor_post", cat:"life", title:"社區社團的爆笑貼文", weight:1, once:true, minMonth:4, meme:"xiaosi",
    text:"鄰居在社區社團貼了一張照片：「哪一戶陽台掛了一排同款四角褲，像在升旗？」留言兩百則都在笑，照片角落是你家的窗型冷氣。",
    choices:[
      {label:"留言認領自嘲", sub:"化尷尬為人氣，老婆崩潰", fx:{mind:3, family:-2}, result:"你成了社區名人，主委說今年中秋烤肉要請你上台致詞。"},
      {label:"買烘衣機從此不晾", sub:"一萬八，買回尊嚴", fx:{cash:-18000, family:3, mind:2}, result:"老婆說烘衣機早該買了，你沒說是因為那篇貼文。"},
      {label:"假裝不知道，改晾室內", sub:"不花錢，衣服有霉味", fx:{health:-1, mind:-1}, result:"同事問你最近是不是換了洗衣精，你笑笑沒回答。"}
    ]},
  {id:"meme_camping_gear", cat:"life", title:"露營就是花錢去受苦", weight:1, once:true, minMonth:5, meme:"zhenxiang",
    text:"你曾說露營是「花錢去外面睡不好」。同事借你一套裝備試了一次，孩子玩到不想回家，現在你的購物車裡有四萬五的帳篷、天幕和行動電源。",
    choices:[
      {label:"全套下單", sub:"真香，荷包重傷", fx:{cash:-45000, family:6, mind:3}, result:"裝備把後車廂塞滿了，孩子把下次的營地都選好了。"},
      {label:"先去一次豪華露營", sub:"不用搭帳，一晚八千八", fx:{cash:-8800, family:4, mind:2}, result:"孩子說這不算真的露營，但也睡得很香。"},
      {label:"跟同事收二手", sub:"一萬二，裝備有點歷史", fx:{cash:-12000, family:4, mind:1}, result:"第一晚帳篷就漏水，你們全家擠在車上看星星。"}
    ]},
  {id:"meme_brand_deal", cat:"life", title:"業配找上門", weight:3, once:true, minMonth:8, requires:{flag:"meme_viral"}, meme:"facai",
    text:"你的嗎嘍文專頁漲到兩萬粉，有廠商私訊：「一篇業配八千，幫我們推一款能量飲。」你開始幻想哪天辭職當全職創作者。",
    choices:[
      {label:"接業配", sub:"八千入袋，粉絲可能翻臉", fx:{cash:8000, mind:-1, career:-1}, result:"有人留言「連嗎嘍都被收買了」，但那八千是真的。"},
      {label:"婉拒，只寫真心話", sub:"守住初心，少賺一筆", fx:{mind:3}, result:"粉絲說你是最後一片淨土，你看著帳戶覺得這片淨土有點貧瘠。"}
    ]},
];
