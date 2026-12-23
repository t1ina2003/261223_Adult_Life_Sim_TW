#!/usr/bin/env node
/**
 * 《成年人大冒險：今天也不想當大人》v4 — 劇情契約檢查與四數值模擬工具
 *
 * 依 SPEC4.md 驗證 story.js 的資料契約：
 *   1. 頂層結構（title / subtitle / scenes / endings）
 *   2. 五幕 theme 固定順序：office -> home -> bank -> hospital -> restaurant
 *   3. 每幕 choices 恰好 3 個且 kind 齊全（normal / smart / wild）
 *   4. 所有 anim 皆在 SPEC4 十種動畫白名單內
 *   5. 所有 fx 四數值（sanity / fun / wallet / family）皆在 [-20, +20] 範圍內
 *   6. 每幕 lines 與每個選項 reply 皆非空且 who/text 合法
 *   7. endings 數量 >= 5 且 id/title/line 非空
 *
 * 並模擬四種玩法的最終四數值分佈：
 *   - 全 normal（忍耐配合）
 *   - 全 smart（機智化解）
 *   - 全 wild（出格搞事）
 *   - 隨機 1000 次（每幕均勻隨機選擇，並附 3^5 = 243 全路徑精確極值對照）
 *
 * 若 story.js 尚未落檔，會自動使用內建符合 SPEC4 契約的範例資料跑通流程並明確註記。
 *
 * 用法：
 *   node tools/qa4.mjs [--story ./story.js] [--runs 1000] [--seed 20261224]
 *                      [--init 50] [--min 0] [--max 100] [--require-story] [--json]
 */

import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, '..');

// ============================================================================
// SPEC4 契約常數
// ============================================================================
const EXPECTED_THEMES = Object.freeze([
  'office',
  'home',
  'bank',
  'hospital',
  'restaurant',
]);

const EXPECTED_KINDS = Object.freeze(['normal', 'smart', 'wild']);

const ALLOWED_WHO = Object.freeze(['npc', 'hero', 'narrator']);

const ALLOWED_ANIMS = Object.freeze([
  'flipTable',
  'paperPlane',
  'dance',
  'faint',
  'spinJump',
  'confetti',
  'shakeRoom',
  'bow',
  'runAway',
  'throwPapers',
]);

const STAT_KEYS = Object.freeze(['sanity', 'fun', 'wallet', 'family']);

const STAT_LABELS = Object.freeze({
  sanity: '理智',
  fun: '爽度',
  wallet: '錢包',
  family: '家庭',
});

const FX_MIN = -20;
const FX_MAX = 20;
const MIN_ENDINGS = 5;

const DEFAULTS = Object.freeze({
  runs: 1000,
  seed: 20261224,
  initStat: 50,
  minStat: 0,
  maxStat: 100,
});

// ============================================================================
// 內建範例資料（僅在 story.js 不存在時用於驗證 QA 流程）
// ============================================================================
const SAMPLE_STORY = Object.freeze({
  title: '成年人大冒險：今天也不想當大人',
  subtitle: '五個成人修羅場，選乖乖忍耐，還是現場出格？',
  scenes: [
    {
      id: 'act1_office',
      theme: 'office',
      place: '信義區開放式辦公室',
      time: '週五 17:58',
      intro: '還有兩分鐘就下班，主管端著保溫杯笑著朝你走來。',
      npc: { name: '陳協理', role: '甩鍋系主管', color: '#3b6ea5' },
      lines: [
        { who: 'npc', text: '阿哲啊，客戶那份簡報出包了，我剛剛先說是你負責的。' },
        { who: 'hero', text: '可是上週開會不是說好由業務端確認數字嗎？' },
        { who: 'npc', text: '年輕人不要計較這個，週末順便進來重做吧，當作歷練！' },
        { who: 'narrator', text: '你看了眼手錶，17:59，胸口有股無名火正在升溫。' },
      ],
      choices: [
        {
          kind: 'normal',
          label: '咬牙答應週末加班',
          reply: [
            { who: 'hero', text: '好的協理，我週末再把版本補上……' },
            { who: 'npc', text: '就知道你最靠得住！那我先去打高爾夫囉。' },
          ],
          fx: { sanity: 4, fun: -12, wallet: 4, family: -2 },
          anim: 'bow',
        },
        {
          kind: 'smart',
          label: '拉群組公開分工紀錄',
          reply: [
            { who: 'hero', text: '沒問題，我把上週簽核信件轉寄全體，讓業務一起核對！' },
            { who: 'npc', text: '呃……那個也不用這麼大陣仗，週一再說好了。' },
          ],
          fx: { sanity: 4, fun: 4, wallet: 2, family: 2 },
          anim: 'paperPlane',
        },
        {
          kind: 'wild',
          label: '直接掀桌宣布放假',
          reply: [
            { who: 'hero', text: '這鍋太重我背不動，這張桌子先幫你飛去週一！' },
            { who: 'narrator', text: '辦公桌劃出完美拋物線，全層同事集體鼓掌三秒。' },
          ],
          fx: { sanity: -10, fun: 18, wallet: -14, family: 2 },
          anim: 'flipTable',
        },
      ],
      outro: '打卡機「嗶」了一聲，你走出大樓迎向晚風。',
    },
    {
      id: 'act2_home',
      theme: 'home',
      place: '三十坪溫馨客廳',
      time: '週五 20:15',
      intro: '餐桌上整齊排著房貸通知、安親班繳費單，以及長輩的關心。',
      npc: { name: '二姑丈', role: '熱心家庭財務顧問', color: '#c97b36' },
      lines: [
        { who: 'npc', text: '阿哲回來啦！我聽說房貸又漲息了，小孩英文班可不能省喔。' },
        { who: 'hero', text: '二姑丈晚安，這個月帳單我已經在對了。' },
        { who: 'npc', text: '對了，你表弟買第二間房了，你什麼時候也換大一點？' },
        { who: 'narrator', text: '茶几上的紅白帳單彷彿都在對你眨眼睛。' },
      ],
      choices: [
        {
          kind: 'normal',
          label: '陪笑點頭照單收下',
          reply: [
            { who: 'hero', text: '謝謝二姑丈關心，我再多省一點、多接點案子。' },
            { who: 'npc', text: '這就對了，男人三十五歲就是要扛起來！' },
          ],
          fx: { sanity: 3, fun: -10, wallet: -2, family: 10 },
          anim: 'bow',
        },
        {
          kind: 'smart',
          label: '開家庭預算表反請教',
          reply: [
            { who: 'hero', text: '那剛好！這張月收支表請二姑丈幫我挑一項贊助？' },
            { who: 'npc', text: '哈哈，時間不早了，我先回家看八點檔！' },
          ],
          fx: { sanity: 3, fun: 5, wallet: 4, family: 5 },
          anim: 'confetti',
        },
        {
          kind: 'wild',
          label: '在客廳跳帳單迪斯可',
          reply: [
            { who: 'hero', text: '既然錢都要飛走，不如先幫帳單辦一場派對！' },
            { who: 'narrator', text: '你抓著繳費單原地旋轉熱舞，全家從傻眼變成笑倒在沙發上。' },
          ],
          fx: { sanity: -6, fun: 16, wallet: -6, family: -14 },
          anim: 'dance',
        },
      ],
      outro: '客廳終於安靜下來，明天還得去銀行跑一趟。',
    },
    {
      id: 'act3_bank',
      theme: 'bank',
      place: '商業銀行理財大廳',
      time: '週六 10:30',
      intro: '只是來繳個費用，理專卻帶著三份 DM 熱情迎上前。',
      npc: { name: 'Kevin', role: '業績衝刺信貸專員', color: '#2b937a' },
      lines: [
        { who: 'npc', text: '哲哥！看您信用超好，信貸加車貸一起辦利率只要一點多喔！' },
        { who: 'hero', text: '我今天只是來補摺和轉帳的……' },
        { who: 'npc', text: '機會難得，順便搭個保單分期，現金流馬上多一百萬！' },
        { who: 'narrator', text: '櫃檯上的宣傳單越疊越高，幾乎擋住叫號螢幕。' },
      ],
      choices: [
        {
          kind: 'normal',
          label: '禮貌聽完十五分鐘介紹',
          reply: [
            { who: 'hero', text: '嗯嗯，聽起來不錯，我拿回去研究看看。' },
            { who: 'npc', text: '太好了！我晚點再傳 LINE 跟您追蹤進度！' },
          ],
          fx: { sanity: 4, fun: -11, wallet: 4, family: 3 },
          anim: 'faint',
        },
        {
          kind: 'smart',
          label: '反問總費用年百分率',
          reply: [
            { who: 'hero', text: '把開辦費和綁約違約金算進 APR，總成本大概幾趴？' },
            { who: 'npc', text: '呃……哲哥真專業，我先幫您辦原本的轉帳就好！' },
          ],
          fx: { sanity: 5, fun: 5, wallet: 6, family: 2 },
          anim: 'spinJump',
        },
        {
          kind: 'wild',
          label: '把整疊 DM 拋向空中',
          reply: [
            { who: 'hero', text: '這些方案太精彩了，應該讓全銀行大廳一起欣賞！' },
            { who: 'narrator', text: '信貸傳單如雪片紛飛，警衛愣在原地忘記吹哨。' },
          ],
          fx: { sanity: -12, fun: 19, wallet: -10, family: -4 },
          anim: 'throwPapers',
        },
      ],
      outro: '拿到收據那一刻，你決定離所有「超低利」海報三步遠。',
    },
    {
      id: 'act4_hospital',
      theme: 'hospital',
      place: '醫院保險理賠櫃檯',
      time: '週六 14:20',
      intro: '替家人跑住院理賠，流程表像迷宮一樣繞了三圈。',
      npc: { name: '林小姐', role: '流程嚴謹理賠窗口', color: '#5f87b8' },
      lines: [
        { who: 'npc', text: '先生，您這份診斷書少了一顆院章，收據也需要正本副本對照。' },
        { who: 'hero', text: '我剛剛在三樓批價蓋過章了，還差哪一顆？' },
        { who: 'npc', text: '規定就是規定，還要補附五年前的保單影本和切結書喔。' },
        { who: 'narrator', text: '看著手上厚得像字典的補件清單，你感覺靈魂快出竅。' },
      ],
      choices: [
        {
          kind: 'normal',
          label: '認命抽號碼牌重排補件',
          reply: [
            { who: 'hero', text: '好，我再去批價櫃檯重印一次，麻煩您稍等。' },
            { who: 'npc', text: '謝謝配合，補齊後記得再抽一張理賠號碼喔。' },
          ],
          fx: { sanity: 3, fun: -10, wallet: 6, family: 6 },
          anim: 'bow',
        },
        {
          kind: 'smart',
          label: '請對方一次圈出所有缺件',
          reply: [
            { who: 'hero', text: '方便請您在檢核表勾選全部項目並簽名嗎？我一次跑完！' },
            { who: 'npc', text: '沒問題，這樣確實比較快，我幫您標好窗口順序。' },
          ],
          fx: { sanity: 4, fun: 4, wallet: 5, family: 4 },
          anim: 'bow',
        },
        {
          kind: 'wild',
          label: '在表格海面前戲劇性裝暈',
          reply: [
            { who: 'hero', text: '這份補件迷宮太強大了，我的行政血條歸零了……' },
            { who: 'narrator', text: '你誇張慢動作倒在空曠處，櫃檯主管立刻衝出來加速協助。' },
          ],
          fx: { sanity: -10, fun: 15, wallet: -12, family: -6 },
          anim: 'faint',
        },
      ],
      outro: '終於拿到受理回執，你發誓今晚一定要吃頓好的。',
    },
    {
      id: 'act5_restaurant',
      theme: 'restaurant',
      place: '老同學聚餐居酒屋',
      time: '週六 19:40',
      intro: '剛坐下來點完串燒，大學同學就開始分享他的翻倍神操作。',
      npc: { name: '阿豪', role: '股海當沖傳奇', color: '#d9534f' },
      lines: [
        { who: 'npc', text: '阿哲，你還在領死薪水喔？我上個月開槓桿又賺一台國產車！' },
        { who: 'hero', text: '厲害厲害，我先吃口唐揚雞壓壓驚。' },
        { who: 'npc', text: '兄弟我才告訴你，下週這檔一定噴，你把存款 all in 就對了！' },
        { who: 'narrator', text: '整桌朋友都看著你，阿豪的手機螢幕亮著紅通通的 K 線圖。' },
      ],
      choices: [
        {
          kind: 'normal',
          label: '乾笑舉杯說再研究',
          reply: [
            { who: 'hero', text: '太神啦，我回去開戶看看，來先乾一杯！' },
            { who: 'npc', text: '動作要快喔，錯過這次真的會後悔！' },
          ],
          fx: { sanity: 4, fun: -9, wallet: 4, family: 3 },
          anim: 'bow',
        },
        {
          kind: 'smart',
          label: '順勢請股神買單這桌',
          reply: [
            { who: 'hero', text: '賺一台車的大佬就在眼前，今天這攤我們就不跟你搶單囉！' },
            { who: 'npc', text: '呃……最近資金都卡在交割戶，大家還是 AA 啦。' },
          ],
          fx: { sanity: 4, fun: 6, wallet: 4, family: 3 },
          anim: 'shakeRoom',
        },
        {
          kind: 'wild',
          label: '高喊別勸我買股繞場狂奔',
          reply: [
            { who: 'hero', text: '我的定期定額不需要救贖！讓開我要去結自己的帳！' },
            { who: 'narrator', text: '你繞著包廂衝刺一圈順手夾走最後一塊炸雞，帥氣離場。' },
          ],
          fx: { sanity: -12, fun: 20, wallet: -8, family: -10 },
          anim: 'runAway',
        },
      ],
      outro: '推開居酒屋木門，週末夜的台北霓虹閃爍，你總算撐過這五關。',
    },
  ],
  endings: [
    {
      id: 'wild_legend',
      title: '都市傳說製造機',
      line: '五關一路出格到底，爽度直接封頂。雖然錢包和理智在哭，但整個台北都記得你的背影。',
      condition: '爽度極高（>= 85）且理智偏低（<= 30）',
    },
    {
      id: 'ninja_adult',
      title: '忍者神龜本龜',
      line: '你把所有委屈都吞進胃裡，換來秩序與平靜。大家都說你成熟穩重，只有你知道自己多想放假。',
      condition: '爽度偏低（<= 25）且理智與家庭皆穩健（>= 60）',
    },
    {
      id: 'balanced_pro',
      title: '剛剛好的大人',
      line: '該擋的鍋擋掉、該笑的場合沒翻臉，四項指標全數及格。你把成年人的眉角玩成了藝術。',
      condition: '四數值均衡（各項 >= 60）',
    },
    {
      id: 'family_first',
      title: '家庭守護神',
      line: '外面風雨再大，你最在意的是家裡燈還亮著。帳單會再來，但餐桌上的笑聲無價。',
      condition: '家庭最高且 >= 65',
    },
    {
      id: 'wallet_empty',
      title: '月底吃土冒險家',
      line: '一頓操作猛如虎，打開網銀餘額剩五百。沒關係，至少今天的故事夠配三碗泡麵。',
      condition: '錢包見底（<= 25）',
    },
    {
      id: 'ordinary_hero',
      title: '野生普通上班族',
      line: '有時忍耐、有時偷叛逆，跌跌撞撞還是走完五幕。這大概就是三十五歲最真實的模樣。',
      condition: '其他數值組合（預設結局）',
    },
  ],
});

// ============================================================================
// 工具函式
// ============================================================================
function parseArgs(argv) {
  const opts = {
    storyPath: path.join(ROOT_DIR, 'story.js'),
    runs: DEFAULTS.runs,
    seed: DEFAULTS.seed,
    initStat: DEFAULTS.initStat,
    minStat: DEFAULTS.minStat,
    maxStat: DEFAULTS.maxStat,
    requireStory: false,
    json: false,
  };

  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i];
    if (arg === '--story' && argv[i + 1]) {
      opts.storyPath = path.resolve(process.cwd(), argv[++i]);
    } else if (arg === '--runs' && argv[i + 1]) {
      const n = Number(argv[++i]);
      if (Number.isInteger(n) && n > 0) opts.runs = n;
    } else if (arg === '--seed' && argv[i + 1]) {
      const n = Number(argv[++i]);
      if (Number.isFinite(n)) opts.seed = n >>> 0;
    } else if (arg === '--init' && argv[i + 1]) {
      const n = Number(argv[++i]);
      if (Number.isFinite(n)) opts.initStat = n;
    } else if (arg === '--min' && argv[i + 1]) {
      const n = Number(argv[++i]);
      if (Number.isFinite(n)) opts.minStat = n;
    } else if (arg === '--max' && argv[i + 1]) {
      const n = Number(argv[++i]);
      if (Number.isFinite(n)) opts.maxStat = n;
    } else if (arg === '--require-story') {
      opts.requireStory = true;
    } else if (arg === '--json') {
      opts.json = true;
    } else if (arg === '--help' || arg === '-h') {
      console.log(
        '用法: node tools/qa4.mjs [--story ./story.js] [--runs 1000] [--seed 20261224] [--init 50] [--min 0] [--max 100] [--require-story] [--json]'
      );
      process.exit(0);
    }
  }
  return opts;
}

function createRng(seed) {
  let a = seed >>> 0;
  return function rng() {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function clamp(v, lo, hi) {
  return Math.max(lo, Math.min(hi, v));
}

function isNonEmptyString(v) {
  return typeof v === 'string' && v.trim().length > 0;
}

function isPlainObject(v) {
  return v !== null && typeof v === 'object' && !Array.isArray(v);
}

function loadStoryFile(storyPath) {
  if (!fs.existsSync(storyPath)) {
    return {
      source: 'sample',
      filePath: storyPath,
      story: SAMPLE_STORY,
      loadError: null,
    };
  }

  try {
    const code = fs.readFileSync(storyPath, 'utf8');
    const win = {};
    const sandbox = {
      window: win,
      self: win,
      globalThis: win,
      STORY: undefined,
      module: { exports: {} },
      exports: {},
    };
    vm.createContext(sandbox);
    vm.runInContext(code, sandbox, { filename: storyPath, timeout: 2000 });

    const story =
      win.STORY ??
      sandbox.STORY ??
      (isPlainObject(sandbox.module.exports) && sandbox.module.exports.STORY) ??
      (isPlainObject(sandbox.module.exports) && sandbox.module.exports.scenes
        ? sandbox.module.exports
        : null);

    if (!story) {
      return {
        source: 'file',
        filePath: storyPath,
        story: null,
        loadError: 'story.js 已載入，但未定義 window.STORY（或匯出物件）。',
      };
    }

    return {
      source: 'file',
      filePath: storyPath,
      story,
      loadError: null,
    };
  } catch (err) {
    return {
      source: 'file',
      filePath: storyPath,
      story: null,
      loadError: `解析 story.js 失敗：${err.message}`,
    };
  }
}

// ============================================================================
// 契約驗證器
// ============================================================================
function validateContract(story) {
  const errors = [];
  const warnings = [];
  const stats = {
    sceneCount: 0,
    choiceCount: 0,
    endingCount: 0,
    animCounts: Object.fromEntries(ALLOWED_ANIMS.map((a) => [a, 0])),
    wildAnims: [],
    unknownAnims: [],
  };

  if (!isPlainObject(story)) {
    errors.push('STORY 必須為非 null 物件。');
    return { ok: false, errors, warnings, stats };
  }

  // 1. 頂層欄位
  if (!isNonEmptyString(story.title)) {
    errors.push('STORY.title 缺失或為空字串。');
  }
  if (!isNonEmptyString(story.subtitle)) {
    warnings.push('STORY.subtitle 缺失或為空字串（建議填寫副標題）。');
  }

  // 2. 五幕 scenes 與 theme 順序
  if (!Array.isArray(story.scenes)) {
    errors.push('STORY.scenes 必須為陣列。');
  } else {
    stats.sceneCount = story.scenes.length;
    if (story.scenes.length !== EXPECTED_THEMES.length) {
      errors.push(
        `STORY.scenes 長度應為 ${EXPECTED_THEMES.length}，實際為 ${story.scenes.length}。`
      );
    }

    const seenSceneIds = new Set();
    const hexColorRe = /^#([0-9a-fA-F]{3}|[0-9a-fA-F]{6})$/;

    story.scenes.forEach((scene, idx) => {
      const prefix = `scenes[${idx}]`;
      if (!isPlainObject(scene)) {
        errors.push(`${prefix} 必須為物件。`);
        return;
      }

      if (!isNonEmptyString(scene.id)) {
        errors.push(`${prefix}.id 缺失或為空字串。`);
      } else if (seenSceneIds.has(scene.id)) {
        errors.push(`${prefix}.id 重複：「${scene.id}」。`);
      } else {
        seenSceneIds.add(scene.id);
      }

      const expectedTheme = EXPECTED_THEMES[idx];
      if (expectedTheme && scene.theme !== expectedTheme) {
        errors.push(
          `${prefix}.theme 順序不符：預期「${expectedTheme}」，實際為「${scene.theme}」。`
        );
      }

      for (const field of ['place', 'time', 'intro', 'outro']) {
        if (!isNonEmptyString(scene[field])) {
          errors.push(`${prefix}.${field} 缺失或為空字串。`);
        }
      }

      // NPC
      if (!isPlainObject(scene.npc)) {
        errors.push(`${prefix}.npc 必須為物件。`);
      } else {
        if (!isNonEmptyString(scene.npc.name)) {
          errors.push(`${prefix}.npc.name 缺失或為空字串。`);
        }
        if (!isNonEmptyString(scene.npc.role)) {
          errors.push(`${prefix}.npc.role 缺失或為空字串。`);
        }
        if (!isNonEmptyString(scene.npc.color)) {
          errors.push(`${prefix}.npc.color 缺失或為空字串。`);
        } else if (!hexColorRe.test(scene.npc.color.trim())) {
          warnings.push(
            `${prefix}.npc.color「${scene.npc.color}」非標準 #RGB/#RRGGBB 色碼。`
          );
        }
      }

      // lines 非空檢查
      if (!Array.isArray(scene.lines) || scene.lines.length === 0) {
        errors.push(`${prefix}.lines 必須為非空陣列。`);
      } else {
        if (scene.lines.length < 4 || scene.lines.length > 7) {
          warnings.push(
            `${prefix}.lines 有 ${scene.lines.length} 句（建議 4-7 句以兼顧節奏）。`
          );
        }
        scene.lines.forEach((line, lIdx) => {
          const lPrefix = `${prefix}.lines[${lIdx}]`;
          if (!isPlainObject(line)) {
            errors.push(`${lPrefix} 必須為物件。`);
            return;
          }
          if (!ALLOWED_WHO.includes(line.who)) {
            errors.push(
              `${lPrefix}.who 無效：「${line.who}」（允許：${ALLOWED_WHO.join('/')}）。`
            );
          }
          if (!isNonEmptyString(line.text)) {
            errors.push(`${lPrefix}.text 缺失或為空字串。`);
          }
        });
      }

      // choices 恰好 3 個且 kind 齊全
      if (!Array.isArray(scene.choices)) {
        errors.push(`${prefix}.choices 必須為陣列。`);
      } else {
        stats.choiceCount += scene.choices.length;
        if (scene.choices.length !== 3) {
          errors.push(
            `${prefix}.choices 長度應恰好為 3，實際為 ${scene.choices.length}。`
          );
        }

        const foundKinds = new Set();
        scene.choices.forEach((choice, cIdx) => {
          const cPrefix = `${prefix}.choices[${cIdx}]`;
          if (!isPlainObject(choice)) {
            errors.push(`${cPrefix} 必須為物件。`);
            return;
          }

          // kind
          if (!EXPECTED_KINDS.includes(choice.kind)) {
            errors.push(
              `${cPrefix}.kind 無效：「${choice.kind}」（允許：${EXPECTED_KINDS.join('/')}）。`
            );
          } else if (foundKinds.has(choice.kind)) {
            errors.push(`${prefix}.choices 中 kind「${choice.kind}」重複。`);
          } else {
            foundKinds.add(choice.kind);
          }

          // label
          if (!isNonEmptyString(choice.label)) {
            errors.push(`${cPrefix}.label 缺失或為空字串。`);
          } else if (choice.label.trim().length > 14) {
            warnings.push(
              `${cPrefix}.label 長度為 ${choice.label.trim().length} 字（建議 <= 14 字避免按鈕換行）。`
            );
          }

          // reply 非空
          if (!Array.isArray(choice.reply) || choice.reply.length === 0) {
            errors.push(`${cPrefix}.reply 必須為非空陣列。`);
          } else {
            choice.reply.forEach((r, rIdx) => {
              const rPrefix = `${cPrefix}.reply[${rIdx}]`;
              if (!isPlainObject(r)) {
                errors.push(`${rPrefix} 必須為物件。`);
                return;
              }
              if (!ALLOWED_WHO.includes(r.who)) {
                errors.push(
                  `${rPrefix}.who 無效：「${r.who}」（允許：${ALLOWED_WHO.join('/')}）。`
                );
              }
              if (!isNonEmptyString(r.text)) {
                errors.push(`${rPrefix}.text 缺失或為空字串。`);
              }
            });
          }

          // anim 白名單
          if (!isNonEmptyString(choice.anim) || !ALLOWED_ANIMS.includes(choice.anim)) {
            errors.push(
              `${cPrefix}.anim「${choice.anim}」不在 SPEC4 十種白名單（${ALLOWED_ANIMS.join(', ')}）。`
            );
            stats.unknownAnims.push(`${prefix}/${choice.kind}:${choice.anim}`);
          } else {
            stats.animCounts[choice.anim] += 1;
            if (choice.kind === 'wild') {
              stats.wildAnims.push(choice.anim);
            }
          }

          // fx 範圍
          if (!isPlainObject(choice.fx)) {
            errors.push(`${cPrefix}.fx 必須為物件。`);
          } else {
            for (const key of STAT_KEYS) {
              const val = choice.fx[key];
              if (typeof val !== 'number' || !Number.isFinite(val)) {
                errors.push(`${cPrefix}.fx.${key} 必須為有限數值，實際為 ${String(val)}。`);
              } else {
                if (val < FX_MIN || val > FX_MAX) {
                  errors.push(
                    `${cPrefix}.fx.${key}=${val} 超出允許範圍 [${FX_MIN}, ${FX_MAX}]。`
                  );
                }
                if (!Number.isInteger(val)) {
                  warnings.push(`${cPrefix}.fx.${key}=${val} 非整數。`);
                }
              }
            }
            for (const extraKey of Object.keys(choice.fx)) {
              if (!STAT_KEYS.includes(extraKey)) {
                warnings.push(`${cPrefix}.fx 包含未定義鍵名「${extraKey}」。`);
              }
            }

            // SPEC4 風格檢查：wild 要有爽感也有代價
            if (choice.kind === 'wild') {
              const { sanity, fun, wallet, family } = choice.fx;
              if (typeof fun === 'number' && fun < 10) {
                warnings.push(
                  `${cPrefix}（wild）爽度僅 ${fun >= 0 ? '+' : ''}${fun}（建議明顯上升，如 +12..+20）。`
                );
              }
              const hasTradeoff = [sanity, wallet, family].some(
                (v) => typeof v === 'number' && v < 0
              );
              if (!hasTradeoff) {
                warnings.push(
                  `${cPrefix}（wild）在理智/錢包/家庭皆無扣分，缺少出格代價取捨。`
                );
              }
            }
          }
        });

        for (const kind of EXPECTED_KINDS) {
          if (!foundKinds.has(kind)) {
            errors.push(`${prefix}.choices 缺少 kind「${kind}」。`);
          }
        }
      }
    });

    // 檢查五幕 wild 的 anim 是否重複
    if (stats.wildAnims.length > 0) {
      const uniqueWildAnims = new Set(stats.wildAnims);
      if (uniqueWildAnims.size < stats.wildAnims.length) {
        warnings.push(
          `五幕 wild 選項的 anim 有重複（${stats.wildAnims.join(', ')}），建議盡量不重複以增加新鮮感。`
        );
      }
    }
  }

  // 3. endings >= 5
  if (!Array.isArray(story.endings)) {
    errors.push('STORY.endings 必須為陣列。');
  } else {
    stats.endingCount = story.endings.length;
    if (story.endings.length < MIN_ENDINGS) {
      errors.push(
        `STORY.endings 至少需要 ${MIN_ENDINGS} 種，實際為 ${story.endings.length} 種。`
      );
    }

    const seenEndingIds = new Set();
    story.endings.forEach((ending, eIdx) => {
      const ePrefix = `endings[${eIdx}]`;
      if (!isPlainObject(ending)) {
        errors.push(`${ePrefix} 必須為物件。`);
        return;
      }
      if (!isNonEmptyString(ending.id)) {
        errors.push(`${ePrefix}.id 缺失或為空字串。`);
      } else if (seenEndingIds.has(ending.id)) {
        errors.push(`${ePrefix}.id 重複：「${ending.id}」。`);
      } else {
        seenEndingIds.add(ending.id);
      }
      if (!isNonEmptyString(ending.title)) {
        errors.push(`${ePrefix}.title 缺失或為空字串。`);
      }
      if (!isNonEmptyString(ending.line)) {
        errors.push(`${ePrefix}.line 缺失或為空字串。`);
      }
      if (ending.condition !== undefined && typeof ending.condition !== 'string') {
        warnings.push(`${ePrefix}.condition 若提供應為字串說明。`);
      }
    });
  }

  return {
    ok: errors.length === 0,
    errors,
    warnings,
    stats,
  };
}

// ============================================================================
// 數值模擬引擎（全 normal / 全 smart / 全 wild / 隨機 N 次 / 全 3^5 組合）
// ============================================================================
function applyPath(scenes, pickedChoices, opts) {
  const raw = { sanity: 0, fun: 0, wallet: 0, family: 0 };
  const clamped = {
    sanity: opts.initStat,
    fun: opts.initStat,
    wallet: opts.initStat,
    family: opts.initStat,
  };
  let hitFloor = { sanity: false, fun: false, wallet: false, family: false };
  let hitCeil = { sanity: false, fun: false, wallet: false, family: false };

  for (let i = 0; i < scenes.length; i++) {
    const choice = pickedChoices[i];
    if (!choice || !isPlainObject(choice.fx)) continue;
    for (const k of STAT_KEYS) {
      const d = Number(choice.fx[k]) || 0;
      raw[k] += d;
      const next = clamped[k] + d;
      if (next <= opts.minStat) hitFloor[k] = true;
      if (next >= opts.maxStat) hitCeil[k] = true;
      clamped[k] = clamp(next, opts.minStat, opts.maxStat);
    }
  }
  return { raw, clamped, hitFloor, hitCeil };
}

/**
 * QA 參考結局分類器（依 SPEC4 數值組合意圖估算各原型覆蓋率，
 * 實際執行期判定由 index.html 引擎負責）
 */
function classifyReferenceArchetype(stats) {
  const { sanity, fun, wallet, family } = stats;
  if (fun >= 80 && Math.min(sanity, wallet, family) <= 35) {
    return 'wild_legend (出格爽爆型)';
  }
  if (fun <= 25 && sanity >= 55 && family >= 55) {
    return 'ninja_adult (忍耐社畜型)';
  }
  if (wallet <= 25) {
    return 'wallet_empty (錢包見底型)';
  }
  if (sanity >= 60 && fun >= 60 && wallet >= 60 && family >= 60) {
    return 'balanced_pro (均衡大人型)';
  }
  if (family >= 65 && family >= sanity && family >= wallet && family >= fun) {
    return 'family_first (家庭優先型)';
  }
  if (sanity <= 25) {
    return 'sanity_burnout (理智斷線型)';
  }
  return 'ordinary_hero (日常混合型)';
}

function summarizeSeries(values) {
  const sorted = [...values].sort((a, b) => a - b);
  const n = sorted.length;
  const sum = sorted.reduce((acc, v) => acc + v, 0);
  const mean = sum / n;
  const variance =
    sorted.reduce((acc, v) => acc + (v - mean) ** 2, 0) / Math.max(1, n);
  const std = Math.sqrt(variance);
  const quantile = (p) => {
    const idx = (n - 1) * p;
    const lo = Math.floor(idx);
    const hi = Math.ceil(idx);
    if (lo === hi) return sorted[lo];
    return sorted[lo] + (sorted[hi] - sorted[lo]) * (idx - lo);
  };

  // 分桶統計（針對 0..100 儀表值）
  const buckets = {
    '0-20': 0,
    '21-40': 0,
    '41-60': 0,
    '61-80': 0,
    '81-100': 0,
  };
  for (const v of sorted) {
    if (v <= 20) buckets['0-20']++;
    else if (v <= 40) buckets['21-40']++;
    else if (v <= 60) buckets['41-60']++;
    else if (v <= 80) buckets['61-80']++;
    else buckets['81-100']++;
  }

  return {
    min: sorted[0],
    p10: Number(quantile(0.1).toFixed(1)),
    p25: Number(quantile(0.25).toFixed(1)),
    median: Number(quantile(0.5).toFixed(1)),
    mean: Number(mean.toFixed(2)),
    std: Number(std.toFixed(2)),
    p75: Number(quantile(0.75).toFixed(1)),
    p90: Number(quantile(0.9).toFixed(1)),
    max: sorted[n - 1],
    buckets,
  };
}

function runSimulations(story, opts) {
  const scenes = story.scenes;
  const byKind = (kind) =>
    scenes.map((sc) => sc.choices.find((c) => c.kind === kind));

  // 1. 三種固定玩法
  const fixedStrategies = {};
  for (const kind of EXPECTED_KINDS) {
    const picks = byKind(kind);
    const res = applyPath(scenes, picks, opts);
    fixedStrategies[kind] = {
      ...res,
      archetype: classifyReferenceArchetype(res.clamped),
    };
  }

  // 2. 隨機 N 次
  const rng = createRng(opts.seed);
  const randRaw = Object.fromEntries(STAT_KEYS.map((k) => [k, []]));
  const randClamped = Object.fromEntries(STAT_KEYS.map((k) => [k, []]));
  const archetypeCounts = {};

  for (let r = 0; r < opts.runs; r++) {
    const picks = scenes.map((sc) => {
      const idx = Math.floor(rng() * sc.choices.length);
      return sc.choices[idx];
    });
    const res = applyPath(scenes, picks, opts);
    for (const k of STAT_KEYS) {
      randRaw[k].push(res.raw[k]);
      randClamped[k].push(res.clamped[k]);
    }
    const arch = classifyReferenceArchetype(res.clamped);
    archetypeCounts[arch] = (archetypeCounts[arch] || 0) + 1;
  }

  const randomSummary = {
    runs: opts.runs,
    seed: opts.seed,
    raw: Object.fromEntries(
      STAT_KEYS.map((k) => [k, summarizeSeries(randRaw[k])])
    ),
    clamped: Object.fromEntries(
      STAT_KEYS.map((k) => [k, summarizeSeries(randClamped[k])])
    ),
    archetypes: Object.entries(archetypeCounts)
      .sort((a, b) => b[1] - a[1])
      .map(([name, count]) => ({
        name,
        count,
        pct: Number(((count / opts.runs) * 100).toFixed(1)),
      })),
  };

  // 3. 窮舉所有 3^5 = 243 條路徑（精確邊界與結局原型涵蓋度）
  const exactRaw = Object.fromEntries(STAT_KEYS.map((k) => [k, []]));
  const exactClamped = Object.fromEntries(STAT_KEYS.map((k) => [k, []]));
  const exactArchetypes = {};

  function dfs(depth, picks) {
    if (depth === scenes.length) {
      const res = applyPath(scenes, picks, opts);
      for (const k of STAT_KEYS) {
        exactRaw[k].push(res.raw[k]);
        exactClamped[k].push(res.clamped[k]);
      }
      const arch = classifyReferenceArchetype(res.clamped);
      exactArchetypes[arch] = (exactArchetypes[arch] || 0) + 1;
      return;
    }
    for (const ch of scenes[depth].choices) {
      picks.push(ch);
      dfs(depth + 1, picks);
      picks.pop();
    }
  }
  dfs(0, []);

  const totalPaths = exactRaw.sanity.length;
  const exactSummary = {
    totalPaths,
    rawRange: Object.fromEntries(
      STAT_KEYS.map((k) => [
        k,
        {
          min: Math.min(...exactRaw[k]),
          max: Math.max(...exactRaw[k]),
        },
      ])
    ),
    clampedRange: Object.fromEntries(
      STAT_KEYS.map((k) => [
        k,
        {
          min: Math.min(...exactClamped[k]),
          max: Math.max(...exactClamped[k]),
        },
      ])
    ),
    reachableArchetypes: Object.keys(exactArchetypes).length,
    archetypes: Object.entries(exactArchetypes)
      .sort((a, b) => b[1] - a[1])
      .map(([name, count]) => ({
        name,
        count,
        pct: Number(((count / totalPaths) * 100).toFixed(1)),
      })),
  };

  // 4. SPEC4 平衡意圖檢核
  const nRaw = fixedStrategies.normal.raw;
  const sRaw = fixedStrategies.smart.raw;
  const wRaw = fixedStrategies.wild.raw;
  const otherSum = (r) => r.sanity + r.wallet + r.family;

  const balanceChecks = [
    {
      name: '全 wild 爽度嚴格高於全 smart 與全 normal',
      pass: wRaw.fun > sRaw.fun && wRaw.fun > nRaw.fun,
      detail: `wild=${fmtDelta(wRaw.fun)} > smart=${fmtDelta(sRaw.fun)} > normal=${fmtDelta(nRaw.fun)}`,
    },
    {
      name: '全 wild 其他三數值總和低於全 normal（高爽度有代價）',
      pass: otherSum(wRaw) < otherSum(nRaw),
      detail: `wild(理智+錢包+家庭)=${fmtDelta(otherSum(wRaw))} vs normal=${fmtDelta(otherSum(nRaw))}`,
    },
    {
      name: '全 normal 爽度為負且其他三數值總和為正（忍耐換穩定）',
      pass: nRaw.fun < 0 && otherSum(nRaw) > 0,
      detail: `normal 爽度=${fmtDelta(nRaw.fun)}, 其他三項合計=${fmtDelta(otherSum(nRaw))}`,
    },
    {
      name: '全 smart 四數值總和為正（機智化解不虧）',
      pass:
        sRaw.sanity >= 0 &&
        sRaw.fun >= 0 &&
        sRaw.wallet >= 0 &&
        sRaw.family >= 0,
      detail: `smart=(理智${fmtDelta(sRaw.sanity)}, 爽度${fmtDelta(sRaw.fun)}, 錢包${fmtDelta(sRaw.wallet)}, 家庭${fmtDelta(sRaw.family)})`,
    },
    {
      name: '全 wild 與全 normal 落入不同結局原型',
      pass:
        fixedStrategies.wild.archetype !== fixedStrategies.normal.archetype,
      detail: `wild→${fixedStrategies.wild.archetype} / normal→${fixedStrategies.normal.archetype}`,
    },
  ];

  return {
    fixedStrategies,
    randomSummary,
    exactSummary,
    balanceChecks,
  };
}

// ============================================================================
// 報表輸出格式
// ============================================================================
function fmtDelta(n) {
  return n >= 0 ? `+${n}` : `${n}`;
}

function pad(str, len) {
  const s = String(str);
  // 粗略計算全形字寬度讓終端表格對齊更整齊
  let width = 0;
  for (const ch of s) {
    width += ch.charCodeAt(0) > 0x2e80 ? 2 : 1;
  }
  return s + ' '.repeat(Math.max(0, len - width));
}

function bar(pct, width = 16) {
  const filled = Math.round((pct / 100) * width);
  return '█'.repeat(filled) + '░'.repeat(Math.max(0, width - filled));
}

function printReport(loaded, validation, sim, opts) {
  const line = '='.repeat(74);
  const sub = '-'.repeat(74);

  console.log(line);
  console.log('《成年人大冒險》v4 — 劇情契約 QA 與四數值模擬報告');
  console.log(line);

  if (loaded.source === 'sample') {
    console.log(
      `[SAMPLE MODE] 找不到 ${path.relative(ROOT_DIR, loaded.filePath)}，目前改用內建範例資料跑通流程！`
    );
    console.log(
      '              待 story.js 落檔後請重新執行：node tools/qa4.mjs --require-story'
    );
  } else {
    console.log(`[STORY FILE]  已載入：${path.relative(ROOT_DIR, loaded.filePath)}`);
  }

  if (loaded.loadError) {
    console.log(`[FATAL]       ${loaded.loadError}`);
    return;
  }

  console.log(
    `標題：${loaded.story.title || '(無)'} ｜ 副標題：${loaded.story.subtitle || '(無)'}`
  );
  console.log(
    `規模：${validation.stats.sceneCount} 幕 / ${validation.stats.choiceCount} 選項 / ${validation.stats.endingCount} 結局`
  );
  console.log(sub);

  // 1. 契約檢查結果
  console.log('一、SPEC4 劇情契約檢查');
  if (validation.ok) {
    console.log('  [PASS] 所有硬性契約規則全數通過（0 項錯誤）。');
  } else {
    console.log(`  [FAIL] 發現 ${validation.errors.length} 項契約錯誤：`);
    for (const err of validation.errors) {
      console.log(`    ✗ ${err}`);
    }
  }

  if (validation.warnings.length > 0) {
    console.log(`  [WARN] ${validation.warnings.length} 項品質建議：`);
    for (const w of validation.warnings) {
      console.log(`    ! ${w}`);
    }
  } else {
    console.log('  [INFO] 0 項品質警告。');
  }

  // anim 覆蓋率
  const usedAnims = ALLOWED_ANIMS.filter((a) => validation.stats.animCounts[a] > 0);
  const unusedAnims = ALLOWED_ANIMS.filter((a) => validation.stats.animCounts[a] === 0);
  console.log(
    `  動畫白名單使用：${usedAnims.length}/10 種` +
      (unusedAnims.length > 0 ? `（未使用：${unusedAnims.join(', ')}）` : '（十種全覆蓋！）')
  );
  console.log(
    `  五幕 wild 動畫：${validation.stats.wildAnims.join(' → ') || '(無)'}`
  );

  if (!sim) {
    console.log(sub);
    console.log('（因契約結構有重大錯誤，略過數值模擬）');
    return;
  }

  // 2. 三種固定玩法
  console.log(sub);
  console.log(
    `二、三種固定玩法最終四數值（初始=${opts.initStat}，範圍=[${opts.minStat}, ${opts.maxStat}]；括號內為純累計 Δ）`
  );
  console.log(
    `  ${pad('玩法策略', 18)}${pad('理智(sanity)', 14)}${pad('爽度(fun)', 14)}${pad('錢包(wallet)', 14)}${pad('家庭(family)', 14)}`
  );
  const labels = {
    normal: '全 normal (忍耐)',
    smart: '全 smart  (機智)',
    wild: '全 wild   (出格)',
  };
  for (const kind of EXPECTED_KINDS) {
    const s = sim.fixedStrategies[kind];
    const cells = STAT_KEYS.map((k) =>
      pad(`${s.clamped[k]} (${fmtDelta(s.raw[k])})`, 14)
    ).join('');
    console.log(`  ${pad(labels[kind], 18)}${cells}`);
  }
  console.log('  參考結局落點：');
  for (const kind of EXPECTED_KINDS) {
    console.log(`    - ${pad(labels[kind], 18)} => ${sim.fixedStrategies[kind].archetype}`);
  }

  // 3. 隨機 1000 次分佈
  console.log(sub);
  console.log(
    `三、隨機模擬 ${sim.randomSummary.runs} 次最終四數值分佈（seed=${sim.randomSummary.seed}，0–100 儀表值）`
  );
  console.log(
    `  ${pad('數值', 14)}${pad('Min', 6)}${pad('P10', 7)}${pad('中位', 7)}${pad('平均', 8)}${pad('SD', 7)}${pad('P90', 7)}${pad('Max', 6)}  [純累計Δ範圍]`
  );
  for (const k of STAT_KEYS) {
    const c = sim.randomSummary.clamped[k];
    const r = sim.randomSummary.raw[k];
    const ex = sim.exactSummary.rawRange[k];
    console.log(
      `  ${pad(`${STAT_LABELS[k]}(${k})`, 14)}` +
        `${pad(c.min, 6)}${pad(c.p10, 7)}${pad(c.median, 7)}${pad(c.mean, 8)}` +
        `${pad(c.std, 7)}${pad(c.p90, 7)}${pad(c.max, 6)}  [${fmtDelta(r.min)}..${fmtDelta(r.max)} / 理論${fmtDelta(ex.min)}..${fmtDelta(ex.max)}]`
    );
  }

  console.log('\n  區間分佈（隨機 1000 次，0–100 儀表值佔比）：');
  console.log(
    `  ${pad('數值', 14)}${pad('0-20', 10)}${pad('21-40', 10)}${pad('41-60', 10)}${pad('61-80', 10)}${pad('81-100', 10)}`
  );
  for (const k of STAT_KEYS) {
    const b = sim.randomSummary.clamped[k].buckets;
    const pct = (n) => `${((n / sim.randomSummary.runs) * 100).toFixed(1)}%`;
    console.log(
      `  ${pad(`${STAT_LABELS[k]}(${k})`, 14)}` +
        `${pad(pct(b['0-20']), 10)}${pad(pct(b['21-40']), 10)}` +
        `${pad(pct(b['41-60']), 10)}${pad(pct(b['61-80']), 10)}${pad(pct(b['81-100']), 10)}`
    );
  }

  console.log(
    `\n  參考結局原型分佈（隨機 ${sim.randomSummary.runs} 次；窮舉 ${sim.exactSummary.totalPaths} 路徑可達 ${sim.exactSummary.reachableArchetypes} 種）：`
  );
  for (const row of sim.randomSummary.archetypes) {
    console.log(
      `    ${pad(row.name, 28)} ${bar(row.pct)} ${String(row.count).padStart(4)} (${row.pct.toFixed(1)}%)`
    );
  }

  // 4. 平衡意圖檢核
  console.log(sub);
  console.log('四、SPEC4 數值平衡意圖檢核');
  for (const chk of sim.balanceChecks) {
    console.log(`  [${chk.pass ? 'PASS' : 'WARN'}] ${chk.name}`);
    console.log(`         ${chk.detail}`);
  }
  console.log(line);
}

// ============================================================================
// 主程式入口
// ============================================================================
function main() {
  const opts = parseArgs(process.argv.slice(2));
  const loaded = loadStoryFile(opts.storyPath);

  if (loaded.source === 'sample' && opts.requireStory) {
    console.error(
      `[ERROR] 找不到 ${path.relative(ROOT_DIR, loaded.filePath)}，且已啟用 --require-story。`
    );
    process.exit(1);
  }

  if (loaded.loadError) {
    if (opts.json) {
      console.log(JSON.stringify({ loaded, ok: false }, null, 2));
    } else {
      printReport(loaded, { ok: false, errors: [loaded.loadError], warnings: [], stats: {} }, null, opts);
    }
    process.exit(1);
  }

  const validation = validateContract(loaded.story);

  // 只要 scenes 與每幕 3 choices 基本可用，就執行模擬
  const canSimulate =
    Array.isArray(loaded.story?.scenes) &&
    loaded.story.scenes.length > 0 &&
    loaded.story.scenes.every(
      (sc) =>
        Array.isArray(sc?.choices) &&
        EXPECTED_KINDS.every((k) => sc.choices.some((c) => c?.kind === k))
    );

  const sim = canSimulate ? runSimulations(loaded.story, opts) : null;

  if (opts.json) {
    console.log(
      JSON.stringify(
        {
          mode: loaded.source,
          filePath: path.relative(ROOT_DIR, loaded.filePath),
          validation,
          simulation: sim,
        },
        null,
        2
      )
    );
  } else {
    printReport(loaded, validation, sim, opts);
  }

  if (!validation.ok) {
    process.exitCode = 1;
  }
}

main();
