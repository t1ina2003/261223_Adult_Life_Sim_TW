#!/usr/bin/env node
/**
 * 成年人模擬器：房貸還沒繳完 — 數值平衡模擬與事件 QA 工具
 *
 * 依 SPEC.md 實作 120 回合（35→45 歲）月回合模擬，
 * 測試三種玩家策略（隨機 / 保守 / 拚命）並輸出統計、結局分佈、事件 QA 與平衡建議。
 *
 * 用法：
 *   node tools/simulate.mjs [--runs 3000] [--seed 20261223] [--events ../events.js] [--json]
 */

import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// ============================================================================
// SPEC.md 數值契約常數
// ============================================================================
const SPEC = Object.freeze({
  TOTAL_MONTHS: 120,
  START_AGE: 35,
  INIT_CASH: 180000,
  INIT_INVEST: 250000,
  INIT_LOANS: Object.freeze({
    mortgage: 6800000,
    car: 520000,
    credit: 280000,
  }),
  LOAN_PAYMENTS: Object.freeze({
    mortgage: 26500,
    mortgagePrincipal: 9000,
    car: 9800,
    credit: 6500,
  }),
  INIT_SALARY: 82000,
  FIXED_EXPENSES: Object.freeze({
    insurance: 4200,
    familySupport: 16000,
    living: 15000,
  }),
  INIT_STATS: Object.freeze({
    health: 72,
    mind: 68,
    family: 70,
    career: 60,
  }),
  STAT_MIN: 0,
  STAT_MAX: 100,
  ALERT_THRESHOLD: 20,
  CASH_DISPLAY_FLOOR: -50000,
  CREDIT_DRAW_MIND_PENALTY: -2,
  RAISE_INTERVAL_MONTHS: 12,
  RAISE_HIGH_CAREER: 70,
  RAISE_HIGH_RATE: 0.04,
  RAISE_MID_CAREER: 50,
  RAISE_MID_RATE: 0.02,
  LAYOFF_CAREER_THRESHOLD: 35,
  CATEGORIES: Object.freeze([
    'work',
    'loan',
    'family',
    'invest',
    'mind',
    'health',
    'insurance',
    'life',
  ]),
  ALLOWED_FX_KEYS: Object.freeze([
    'cash',
    'invest',
    'health',
    'mind',
    'family',
    'career',
    'credit',
  ]),
  ALLOWED_MEMES: Object.freeze([
    'pofang',
    'banwei',
    'niuma',
    'tangping',
    'zhenxiang',
    'yun_chuan',
    'shayan',
    'kua',
    'xiaosi',
    'malou',
    'jingshen',
    'facai',
  ]),
});

const ALLOWED_FX_SET = new Set(SPEC.ALLOWED_FX_KEYS);
const ALLOWED_MEME_SET = new Set(SPEC.ALLOWED_MEMES);
const KNOWN_CAT_SET = new Set(SPEC.CATEGORIES);

// 8 種結局（依判定優先順序）
const ENDINGS = Object.freeze([
  {
    id: 'health_collapse',
    name: '身體先倒下',
    crisis: true,
    rule: '危機結局：任一回合 health <= 0',
  },
  {
    id: 'mind_restart',
    name: '精神警戒重啟人生',
    crisis: true,
    rule: '危機結局：任一回合 mind <= 0（且 health > 0）',
  },
  {
    id: 'debt_free',
    name: '無債一身輕',
    crisis: false,
    rule: '完賽 120 回合：車貸與信貸皆歸零，且 (cash + invest) >= 2,000,000（只剩房貸慢慢還）',
  },
  {
    id: 'family_asset',
    name: '家庭就是資產',
    crisis: false,
    rule: '完賽 120 回合：family >= 80 且 health >= 50 且 mind >= 50',
  },
  {
    id: 'invest_survivor',
    name: '投資翻車倖存者',
    crisis: false,
    rule: '完賽 120 回合：最終 invest <= 80,000（較起始 25 萬大幅縮水但撐完十年）',
  },
  {
    id: 'work_scapegoat',
    name: '職場黑鍋王',
    crisis: false,
    rule: '完賽 120 回合：career <= 35（長期冷凍/背鍋），或 career >= 75 且 mind <= 45（高壓硬扛透支）',
  },
  {
    id: 'steady_mortgage',
    name: '穩穩還貸中',
    crisis: false,
    rule: '完賽 120 回合：信貸歸零、cash >= 300,000、health >= 45 且 mind >= 45',
  },
  {
    id: 'ordinary_happiness',
    name: '平凡就是幸福',
    crisis: false,
    rule: '完賽 120 回合：其餘平穩度過十年的生活狀態（預設保底結局）',
  },
]);

// ============================================================================
// 內建範例事件（僅在 ../events.js 不存在時作為流程驗證用）
// ============================================================================
function getSampleEvents() {
  return [
    {
      id: 'sample_work_blame',
      cat: 'work',
      title: '跨部門專案出包，主管要你扛責',
      text: '早八晚六趕完的簡報被客戶打槍，主管暗示你先寫檢討報告。',
      weight: 1.4,
      once: false,
      minMonth: 1,
      maxMonth: 120,
      choices: [
        {
          label: '吞下黑鍋，連夜重做',
          sub: '保住考績但身心俱疲',
          fx: { career: 4, mind: -6, health: -4 },
          result: '凌晨兩點才收工，主管拍拍你肩膀說辛苦了。',
        },
        {
          label: '整理紀錄，據理力爭',
          sub: '不委屈自己，但得罪主管',
          fx: { career: -5, mind: 3 },
          result: '你把信件往來攤開，會議室瞬間安靜。',
        },
      ],
    },
    {
      id: 'sample_work_overtime',
      cat: 'work',
      title: '急件加班換專案獎金',
      text: '月底系統上線前夕，部門徵求週末支援。',
      weight: 1.2,
      once: false,
      minMonth: 1,
      maxMonth: 120,
      choices: [
        {
          label: '接下週末加班',
          sub: '多賺一筆但陪不到家人',
          fx: { cash: 18000, career: 5, health: -6, mind: -4, family: -5 },
          result: '獎金入帳那天，孩子問你這週會不會在家。',
        },
        {
          label: '準時下班回家吃飯',
          sub: '把時間留給家裡',
          fx: { family: 5, mind: 4, career: -3 },
          result: '難得趕上熱騰騰的晚餐。',
        },
      ],
    },
    {
      id: 'sample_work_layoff_risk',
      cat: 'work',
      title: '組織縮編與績效改善計畫',
      text: '你的考績連續墊底，人資約談提到優離或轉調。',
      weight: 2.2,
      once: false,
      minMonth: 13,
      maxMonth: 120,
      requires: { stat: 'career', lt: 35 },
      choices: [
        {
          label: '咬牙接受轉調硬撐',
          sub: '保住月薪但壓力極大',
          fx: { career: 8, mind: -10, health: -6 },
          result: '每天進辦公室都像打仗，但至少帳單還付得起。',
        },
        {
          label: '領小額補償短暫待業再轉職',
          sub: '現金吃緊但精神喘口氣',
          fx: { cash: -65000, career: 10, mind: 4 },
          result: '靠存款撐過空窗期，終於找到新落腳處。',
        },
      ],
    },
    {
      id: 'sample_loan_rate_hike',
      cat: 'loan',
      title: '央行升息，房貸負擔加重',
      text: '銀行通知房貸利率調升半碼，加上房屋稅單一起寄到。',
      weight: 1.1,
      once: false,
      minMonth: 6,
      maxMonth: 120,
      choices: [
        {
          label: '用現金一次繳清差額',
          sub: '荷包縮水但不多背債',
          fx: { cash: -28000, mind: -3 },
          result: '帳戶餘額掉了一截，你盯著明細發呆十分鐘。',
        },
        {
          label: '分期刷卡並縮減開支',
          sub: '轉為信貸壓力',
          fx: { credit: 25000, family: -3, mind: -4 },
          result: '把壓力往後推，但下個月帳單更厚了。',
        },
      ],
    },
    {
      id: 'sample_loan_refinance',
      cat: 'loan',
      title: '銀行推銷低利轉貸方案',
      text: '理專來電表示可整合車貸與信貸，但需支付手續費與跑流程。',
      weight: 0.9,
      once: true,
      minMonth: 12,
      maxMonth: 72,
      choices: [
        {
          label: '請假跑流程整合負債',
          sub: '先花手續費換減債',
          fx: { cash: -12000, credit: -45000, mind: 4, career: -2 },
          result: '跑了兩趟銀行，月繳壓力確實少了一點。',
        },
        {
          label: '沒時間處理，維持現狀',
          sub: '省事但多付利息',
          fx: { mind: -2 },
          result: '你把dm收進抽屜，忙完這週再說。',
        },
      ],
    },
    {
      id: 'sample_family_sandwich',
      cat: 'family',
      title: '孩子補習費與爸媽健檢撞期',
      text: '開學季要繳才藝與安親費，老家同時通知父親需要自費精密檢查。',
      weight: 1.3,
      once: false,
      minMonth: 1,
      maxMonth: 120,
      choices: [
        {
          label: '兩邊都安排到位',
          sub: '現金大失血，但家人安心',
          fx: { cash: -42000, family: 8, mind: -3 },
          result: '轉帳鍵按下去有點手抖，還好檢查結果沒大礙。',
        },
        {
          label: '先顧父親檢查，跟孩子溝通縮減才藝',
          sub: '控制支出但心裡愧疚',
          fx: { cash: -18000, family: -4, mind: -2 },
          result: '孩子懂事地點點頭，反而讓你更鼻酸。',
        },
        {
          label: '動用部分投資贖回支應',
          sub: '守住現金流與家庭',
          fx: { invest: -40000, family: 6 },
          result: '賣掉幾張持股，換來全家一段平靜。',
        },
      ],
    },
    {
      id: 'sample_family_weekend',
      cat: 'family',
      title: '全家久違的週末小旅行',
      text: '另一半提議帶爸媽和孩子去宜蘭住一晚，大家都很久沒放鬆了。',
      weight: 1.0,
      once: false,
      minMonth: 1,
      maxMonth: 120,
      choices: [
        {
          label: '出發吧，回憶買不到',
          sub: '花點錢換全家充電',
          fx: { cash: -16000, family: 9, mind: 6, health: 3 },
          result: '回程車上全家都睡著了，你嘴角難得上揚。',
        },
        {
          label: '改去附近公園野餐就好',
          sub: '省錢也能陪伴',
          fx: { cash: -2000, family: 3, mind: 2 },
          result: '雖然簡單，但陽光很好。',
        },
      ],
    },
    {
      id: 'sample_invest_drawdown',
      cat: 'invest',
      title: '持股重挫，帳面一片綠油油',
      text: '熱門科技股與高股息 ETF 同步回檔，討論區哀鴻遍野。',
      weight: 1.2,
      once: false,
      minMonth: 3,
      maxMonth: 120,
      choices: [
        {
          label: '認賠減碼止血',
          sub: '投資縮水但睡得著',
          fx: { invest: -45000, cash: 15000, mind: -2 },
          result: '賣完雖然痛，至少不用每五分鐘看一次盤。',
        },
        {
          label: '逆勢加碼攤平',
          sub: '賭反彈，風險與報酬並存',
          fx: { cash: -35000, invest: 25000, mind: -5 },
          result: '你安慰自己這是長期價值投資。',
        },
        {
          label: '蓋牌不看，照常生活',
          sub: '帳面震盪但不動現金',
          fx: { invest: -25000, mind: -3 },
          result: '把看盤 App 移到最後一頁。',
        },
      ],
    },
    {
      id: 'sample_invest_dividend',
      cat: 'invest',
      title: '年底配息與市場反彈',
      text: '這季股息入帳，帳面總算翻紅了一點。',
      weight: 0.9,
      once: false,
      minMonth: 6,
      maxMonth: 120,
      choices: [
        {
          label: '股息領現金當預備金',
          sub: '強化現金水位',
          fx: { cash: 22000, mind: 3 },
          result: '多了一筆緩衝，心裡踏實不少。',
        },
        {
          label: '持續再投入滾複利',
          sub: '放大投資部位',
          fx: { invest: 32000, mind: 2 },
          result: '看著資產慢慢堆疊，覺得撐下去還有希望。',
        },
      ],
    },
    {
      id: 'sample_health_hospital',
      cat: 'health',
      title: '急性盲腸炎住院開刀',
      text: '加班到一半右下腹劇痛送急診，醫師建議立刻手術並住院觀察四天。',
      weight: 0.9,
      once: true,
      minMonth: 8,
      maxMonth: 108,
      choices: [
        {
          label: '選擇微創自費耗材並好好休養',
          sub: '先墊付醫療費，之後申請理賠',
          fx: { cash: -58000, health: 4, mind: -4, career: -3 },
          setFlag: 'claim_pending',
          result: '病房天花板很白，你把收據一張張收進資料夾。',
        },
        {
          label: '用健保標準療程，提早出院上工',
          sub: '省點錢但復原較差',
          fx: { cash: -18000, health: -10, mind: -5, career: 2 },
          setFlag: 'claim_pending',
          result: '傷口還隱隱作痛，你已經坐回電腦前。',
        },
      ],
    },
    {
      id: 'sample_insurance_claim',
      cat: 'insurance',
      title: '住院實支實付保險理賠通知',
      text: '先前送出的診斷證明與收據審核完成，業務員通知理賠進度。',
      weight: 5.0,
      once: true,
      minMonth: 1,
      maxMonth: 120,
      requires: { flag: 'claim_pending' },
      choices: [
        {
          label: '領取理賠金補回緊急預備金',
          sub: '減輕醫療自費壓力',
          fx: { cash: 48000, mind: 5, health: 3 },
          setFlag: 'claim_done',
          result: '原來平常繳的保費，真的在關鍵時刻接住了你。',
        },
        {
          label: '順便檢視保單補強缺口',
          sub: '留部分理賠金加強保障',
          fx: { cash: 32000, family: 4, mind: 4 },
          setFlag: 'claim_done',
          result: '你把家人的保單也一併整理成清單。',
        },
      ],
    },
    {
      id: 'sample_health_checkup',
      cat: 'health',
      title: '健檢報告滿江紅',
      text: '年度健檢顯示血壓偏高、脂肪肝與睡眠不足，醫師提醒要調整作息。',
      weight: 1.1,
      once: false,
      minMonth: 12,
      maxMonth: 120,
      choices: [
        {
          label: '開始固定運動與飲食控制',
          sub: '花點時間金錢顧身體',
          fx: { cash: -6000, health: 9, mind: 4, career: -2 },
          result: '前三週很痛苦，但一個月後起床沒那麼沉重了。',
        },
        {
          label: '工作太忙，先買保健品頂著',
          sub: '短期省事但身體繼續耗損',
          fx: { cash: -4500, health: -5, career: 2 },
          result: '桌上的維他命瓶子越排越長。',
        },
      ],
    },
    {
      id: 'sample_health_alert',
      cat: 'health',
      title: '身體發出嚴重警訊',
      text: '連續幾天胸悶、頭暈到站不穩，連爬樓梯都在喘。',
      weight: 3.0,
      once: false,
      minMonth: 1,
      maxMonth: 120,
      requires: { stat: 'health', lt: 25 },
      choices: [
        {
          label: '立刻請病假就醫並徹底休養',
          sub: '止住惡化，先保住身體',
          fx: { cash: -15000, health: 16, mind: 4, career: -6 },
          result: '醫師說再晚一點來就不是吃藥能解決的事了。',
        },
        {
          label: '吞顆止痛藥硬撐把案子做完',
          sub: '極高風險，身體隨時可能倒下',
          fx: { career: 4, health: -14, mind: -6 },
          result: '你扶著牆走進會議室，視線邊緣微微發黑。',
        },
      ],
    },
    {
      id: 'sample_mind_depression_alert',
      cat: 'mind',
      title: '深夜失眠與無力感襲來',
      text: '你已經連續兩週睡不到四小時，對一切都提不起勁。若現實中感到撐不住，可撥打衛福部安心專線 1925。',
      weight: 3.0,
      once: false,
      minMonth: 1,
      maxMonth: 120,
      requires: { stat: 'mind', lt: 25 },
      choices: [
        {
          label: '預約身心科門診與心理諮商，也跟家人說實話',
          sub: '尋求專業協助（安心專線 1925）',
          fx: { cash: -8000, mind: 18, family: 4, career: -3 },
          result: '走出診間時夜風很涼，你第一次覺得不必一個人硬扛。',
        },
        {
          label: '把情緒壓下去，裝作沒事繼續上班',
          sub: '避免花錢與請假，但精神持續下墜',
          fx: { career: 2, mind: -14, health: -5, family: -4 },
          result: '你對鏡子練習微笑，卻怎麼也笑不出來。',
        },
      ],
    },
    {
      id: 'sample_mind_burnout',
      cat: 'mind',
      title: '通勤路上的情緒低潮',
      text: '捷運車廂很擠，看著玻璃上的倒影，突然覺得自己只剩帳單在往前走。',
      weight: 1.0,
      once: false,
      minMonth: 1,
      maxMonth: 120,
      choices: [
        {
          label: '請半天特休去海邊或圖書館放空',
          sub: '給自己一點喘息空間',
          fx: { mind: 9, health: 3, career: -2 },
          result: '手機關靜音四小時，世界沒有因此毀滅。',
        },
        {
          label: '滑手機比對薪資與房價，越看越焦慮',
          sub: '沒花錢但內耗嚴重',
          fx: { mind: -7, health: -2 },
          result: '過站忘了下車，又多坐了一站回來。',
        },
      ],
    },
    {
      id: 'sample_life_car_repair',
      cat: 'life',
      title: '車子冷氣故障加上家電老舊',
      text: '大熱天車子冷氣突然只吹熱風，家裡洗衣機也在同一週報修。',
      weight: 1.1,
      once: false,
      minMonth: 1,
      maxMonth: 120,
      choices: [
        {
          label: '一次修好並換新洗衣機',
          sub: '現金支出較高但生活順暢',
          fx: { cash: -24000, family: 4, mind: 2 },
          result: '新洗衣機轉起來很安靜，冷氣也終於會冷了。',
        },
        {
          label: '只修最急迫的，其他先將就',
          sub: '省點現金但日常煩躁',
          fx: { cash: -9000, family: -3, mind: -3 },
          result: '每次洗衣服都像在聽戰車開過客廳。',
        },
      ],
    },
    {
      id: 'sample_life_side_income',
      cat: 'life',
      title: '舊同事介紹週末接案',
      text: '前同事問你要不要幫忙整理一份技術文件，報酬不錯但時間很趕。',
      weight: 0.9,
      once: false,
      minMonth: 6,
      maxMonth: 120,
      choices: [
        {
          label: '接案賺外快',
          sub: '現金進帳但犧牲休息',
          fx: { cash: 22000, health: -5, mind: -4, family: -3 },
          result: '熬完兩個週末，這筆錢剛好補上家用。',
        },
        {
          label: '婉拒接案，週末補眠陪家人',
          sub: '恢復身心與家庭關係',
          fx: { health: 5, mind: 5, family: 4 },
          result: '難得睡到自然醒，覺得腦袋重新開機了。',
        },
      ],
    },
  ];
}

// ============================================================================
// 工具函式：CLI 解析、PRNG、中位數、格式化
// ============================================================================
function parseArgs(argv) {
  const args = {
    runs: 3000,
    seed: 20261223,
    eventsPath: path.resolve(__dirname, '../events.js'),
    json: false,
  };

  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if ((a === '--runs' || a === '-n') && argv[i + 1]) {
      const n = Number.parseInt(argv[++i], 10);
      if (Number.isFinite(n) && n > 0) args.runs = n;
    } else if (a === '--seed' && argv[i + 1]) {
      const s = Number.parseInt(argv[++i], 10);
      if (Number.isFinite(s)) args.seed = s;
    } else if (a === '--events' && argv[i + 1]) {
      args.eventsPath = path.resolve(process.cwd(), argv[++i]);
    } else if (a === '--json') {
      args.json = true;
    }
  }
  return args;
}

function createRng(seed) {
  let state = seed >>> 0;
  return function rng() {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function clamp(v, min, max) {
  return v < min ? min : v > max ? max : v;
}

function num(v) {
  return typeof v === 'number' && Number.isFinite(v) ? v : 0;
}

function median(values) {
  if (!values.length) return 0;
  const sorted = [...values].sort((a, b) => a - b);
  const mid = Math.floor(sorted.length / 2);
  return sorted.length % 2 === 1
    ? sorted[mid]
    : (sorted[mid - 1] + sorted[mid]) / 2;
}

function mean(values) {
  if (!values.length) return 0;
  let sum = 0;
  for (let i = 0; i < values.length; i++) sum += values[i];
  return sum / values.length;
}

function fmtMoney(v) {
  const rounded = Math.round(v);
  const sign = rounded < 0 ? '-' : '';
  return `${sign}NT$ ${Math.abs(rounded).toLocaleString('en-US')}`;
}

function fmtPct(ratio) {
  return `${(ratio * 100).toFixed(1)}%`;
}

function fmtStat(v) {
  return Number.isInteger(v) ? `${v}` : v.toFixed(1);
}

// ============================================================================
// 載入 events.js（使用 vm 沙盒取得 window.EVENTS）
// ============================================================================
function loadEvents(eventsPath) {
  if (!fs.existsSync(eventsPath)) {
    return {
      events: getSampleEvents(),
      usedFallback: true,
      warning: `找不到事件檔 ${eventsPath}，已改用內建範例事件（${getSampleEvents().length} 筆）執行模擬流程驗證。`,
    };
  }

  try {
    const code = fs.readFileSync(eventsPath, 'utf8');
    const win = {};
    const sandbox = {
      window: win,
      self: win,
      globalThis: win,
      console,
    };
    vm.createContext(sandbox);
    vm.runInContext(code, sandbox, { filename: eventsPath, timeout: 5000 });

    const rawEvents = Array.isArray(win.EVENTS)
      ? win.EVENTS
      : Array.isArray(sandbox.EVENTS)
        ? sandbox.EVENTS
        : null;

    if (!rawEvents) {
      return {
        events: getSampleEvents(),
        usedFallback: true,
        warning: `已讀取 ${eventsPath}，但未找到陣列型別的 window.EVENTS，已改用內建範例事件執行。`,
      };
    }

    return {
      events: rawEvents,
      usedFallback: false,
      warning: null,
    };
  } catch (err) {
    return {
      events: getSampleEvents(),
      usedFallback: true,
      warning: `載入 ${eventsPath} 失敗（${err.message}），已改用內建範例事件執行。`,
    };
  }
}

// ============================================================================
// 事件資料 QA 檢查
// ============================================================================
function auditEvents(events) {
  const catCounts = {};
  for (const cat of SPEC.CATEGORIES) catCounts[cat] = 0;
  const unknownCats = {};

  const memeCounts = {};
  for (const m of SPEC.ALLOWED_MEMES) memeCounts[m] = 0;
  let memePresentCount = 0;
  let memeMissingCount = 0;
  const invalidMemes = [];

  const idMap = new Map();
  const missingIds = [];
  const fxUnknownKeys = [];
  const fxNonNumeric = [];
  const fxInvalidObjects = [];
  const noChoiceEvents = [];
  const allEmptyFxEvents = [];
  const emptyFxChoices = [];
  const invalidWeights = [];
  const invalidMonthRanges = [];

  const requiredFlags = new Set();
  const setFlags = new Set();
  let mindAlertCount = 0;
  let healthAlertCount = 0;

  events.forEach((ev, idx) => {
    const label = ev && ev.id ? String(ev.id) : `#${idx}`;

    // id 檢查
    if (!ev || typeof ev.id !== 'string' || !ev.id.trim()) {
      missingIds.push(idx);
    } else {
      const list = idMap.get(ev.id) || [];
      list.push(idx);
      idMap.set(ev.id, list);
    }

    // cat 統計
    const cat = ev && typeof ev.cat === 'string' ? ev.cat : '(未填寫)';
    if (KNOWN_CAT_SET.has(cat)) {
      catCounts[cat] += 1;
    } else {
      unknownCats[cat] = (unknownCats[cat] || 0) + 1;
    }

    // meme 欄位檢查（無 meme 欄位的舊事件只統計數量不報錯）
    if (!ev || ev.meme === undefined) {
      memeMissingCount += 1;
    } else if (typeof ev.meme === 'string' && ALLOWED_MEME_SET.has(ev.meme)) {
      memeCounts[ev.meme] += 1;
      memePresentCount += 1;
    } else {
      invalidMemes.push({ id: label, value: ev.meme });
    }

    // weight / month 合理性
    if (ev && ev.weight !== undefined) {
      if (typeof ev.weight !== 'number' || !Number.isFinite(ev.weight) || ev.weight <= 0) {
        invalidWeights.push({ id: label, weight: ev.weight });
      }
    }
    if (
      ev &&
      ev.minMonth !== undefined &&
      ev.maxMonth !== undefined &&
      ev.minMonth > ev.maxMonth
    ) {
      invalidMonthRanges.push({ id: label, minMonth: ev.minMonth, maxMonth: ev.maxMonth });
    }

    // requires 檢查（flag 與警戒事件覆蓋）
    const reqList = ev && ev.requires
      ? Array.isArray(ev.requires)
        ? ev.requires
        : [ev.requires]
      : [];
    for (const req of reqList) {
      if (!req || typeof req !== 'object') continue;
      if (typeof req.flag === 'string' && req.flag) requiredFlags.add(req.flag);
      if (req.stat === 'mind' && (num(req.lt) > 0 || num(req.lte) > 0)) {
        mindAlertCount += 1;
      }
      if (req.stat === 'health' && (num(req.lt) > 0 || num(req.lte) > 0)) {
        healthAlertCount += 1;
      }
    }

    // choices 與 fx 檢查
    if (!ev || !Array.isArray(ev.choices) || ev.choices.length === 0) {
      noChoiceEvents.push(label);
      return;
    }

    let eventHasAnyNonZeroFx = false;

    ev.choices.forEach((choice, cIdx) => {
      if (choice && typeof choice.setFlag === 'string' && choice.setFlag) {
        setFlags.add(choice.setFlag);
      } else if (choice && Array.isArray(choice.setFlag)) {
        for (const f of choice.setFlag) {
          if (typeof f === 'string' && f) setFlags.add(f);
        }
      }

      const fx = choice ? choice.fx : undefined;
      if (fx === undefined || fx === null) {
        emptyFxChoices.push({ id: label, choiceIndex: cIdx, label: choice?.label || '' });
        return;
      }
      if (typeof fx !== 'object' || Array.isArray(fx)) {
        fxInvalidObjects.push({ id: label, choiceIndex: cIdx, fx });
        return;
      }

      const entries = Object.entries(fx);
      if (entries.length === 0) {
        emptyFxChoices.push({ id: label, choiceIndex: cIdx, label: choice?.label || '' });
        return;
      }

      let choiceHasNonZeroValidFx = false;
      for (const [k, v] of entries) {
        if (!ALLOWED_FX_SET.has(k)) {
          fxUnknownKeys.push({ id: label, choiceIndex: cIdx, key: k, value: v });
        }
        if (typeof v !== 'number' || !Number.isFinite(v)) {
          fxNonNumeric.push({ id: label, choiceIndex: cIdx, key: k, value: v });
        } else if (ALLOWED_FX_SET.has(k) && v !== 0) {
          choiceHasNonZeroValidFx = true;
        }
      }

      if (choiceHasNonZeroValidFx) {
        eventHasAnyNonZeroFx = true;
      } else {
        emptyFxChoices.push({ id: label, choiceIndex: cIdx, label: choice?.label || '' });
      }
    });

    if (!eventHasAnyNonZeroFx) {
      allEmptyFxEvents.push(label);
    }
  });

  const duplicateIds = [];
  for (const [id, indices] of idMap.entries()) {
    if (indices.length > 1) {
      duplicateIds.push({ id, count: indices.length, indices });
    }
  }

  const orphanRequiredFlags = [...requiredFlags].filter((f) => !setFlags.has(f));

  return {
    totalEvents: events.length,
    catCounts,
    unknownCats,
    memeCounts,
    memePresentCount,
    memeMissingCount,
    invalidMemes,
    missingIds,
    duplicateIds,
    fxUnknownKeys,
    fxNonNumeric,
    fxInvalidObjects,
    noChoiceEvents,
    allEmptyFxEvents,
    emptyFxChoices,
    invalidWeights,
    invalidMonthRanges,
    orphanRequiredFlags,
    mindAlertCount,
    healthAlertCount,
  };
}

// ============================================================================
// 條件檢查與事件抽取
// ============================================================================
function getStatValue(state, statName) {
  switch (statName) {
    case 'health':
      return state.health;
    case 'mind':
      return state.mind;
    case 'family':
      return state.family;
    case 'career':
      return state.career;
    case 'cash':
      return state.cash;
    case 'invest':
      return state.invest;
    case 'salary':
      return state.salary;
    case 'mortgage':
      return state.loans.mortgage;
    case 'car':
      return state.loans.car;
    case 'credit':
      return state.loans.credit;
    case 'totalDebt':
      return state.loans.mortgage + state.loans.car + state.loans.credit;
    default:
      return undefined;
  }
}

function checkSingleRequire(req, state) {
  if (!req || typeof req !== 'object') return true;

  if (typeof req.flag === 'string' && req.flag && !state.flags.has(req.flag)) {
    return false;
  }
  if (typeof req.notFlag === 'string' && req.notFlag && state.flags.has(req.notFlag)) {
    return false;
  }
  if (Array.isArray(req.flags)) {
    for (const f of req.flags) {
      if (!state.flags.has(f)) return false;
    }
  }

  if (typeof req.stat === 'string') {
    const val = getStatValue(state, req.stat);
    if (val === undefined) return false;
    if (typeof req.lt === 'number' && !(val < req.lt)) return false;
    if (typeof req.lte === 'number' && !(val <= req.lte)) return false;
    if (typeof req.gt === 'number' && !(val > req.gt)) return false;
    if (typeof req.gte === 'number' && !(val >= req.gte)) return false;
    if (typeof req.eq === 'number' && !(val === req.eq)) return false;
  }

  return true;
}

function meetsRequires(ev, state) {
  if (!ev.requires) return true;
  if (Array.isArray(ev.requires)) {
    return ev.requires.every((r) => checkSingleRequire(r, state));
  }
  return checkSingleRequire(ev.requires, state);
}

function isAlertEventForState(ev, state) {
  if (!ev.requires) return false;
  const reqs = Array.isArray(ev.requires) ? ev.requires : [ev.requires];
  for (const r of reqs) {
    if (!r || typeof r !== 'object') continue;
    if (
      state.mind <= SPEC.ALERT_THRESHOLD &&
      r.stat === 'mind' &&
      (typeof r.lt === 'number' || typeof r.lte === 'number')
    ) {
      return true;
    }
    if (
      state.health <= SPEC.ALERT_THRESHOLD &&
      r.stat === 'health' &&
      (typeof r.lt === 'number' || typeof r.lte === 'number')
    ) {
      return true;
    }
  }
  return false;
}

function pickWeightedEvent(pool, rng) {
  let totalWeight = 0;
  for (let i = 0; i < pool.length; i++) {
    const w = pool[i].weight === undefined ? 1 : pool[i].weight;
    if (typeof w === 'number' && Number.isFinite(w) && w > 0) {
      totalWeight += w;
    }
  }
  if (totalWeight <= 0) return pool[Math.floor(rng() * pool.length)];

  let roll = rng() * totalWeight;
  for (let i = 0; i < pool.length; i++) {
    const w = pool[i].weight === undefined ? 1 : pool[i].weight;
    if (typeof w !== 'number' || !Number.isFinite(w) || w <= 0) continue;
    roll -= w;
    if (roll <= 0) return pool[i];
  }
  return pool[pool.length - 1];
}

function drawEvent(events, state, month, lastEventId, rng) {
  const eligible = [];
  for (let i = 0; i < events.length; i++) {
    const ev = events[i];
    if (!ev) continue;
    if (ev.once && state.seenOnce.has(ev.id)) continue;
    if (typeof ev.minMonth === 'number' && month < ev.minMonth) continue;
    if (typeof ev.maxMonth === 'number' && month > ev.maxMonth) continue;
    if (!meetsRequires(ev, state)) continue;
    eligible.push(ev);
  }

  if (eligible.length === 0) return null;

  // SPEC: mind<=20 或 health<=20 觸發警戒事件池
  let candidatePool = eligible;
  if (state.mind <= SPEC.ALERT_THRESHOLD || state.health <= SPEC.ALERT_THRESHOLD) {
    const alertPool = eligible.filter((ev) => isAlertEventForState(ev, state));
    if (alertPool.length > 0) {
      candidatePool = alertPool;
    }
  }

  // 若候選超過 1 筆，避免連續兩個月抽到同一張卡
  if (candidatePool.length > 1 && lastEventId) {
    const nonRepeat = candidatePool.filter((ev) => ev.id !== lastEventId);
    if (nonRepeat.length > 0) candidatePool = nonRepeat;
  }

  return pickWeightedEvent(candidatePool, rng);
}

// ============================================================================
// 三種玩家策略
// ============================================================================
function pickBestByScore(choices, scorer, rng) {
  let bestScore = -Infinity;
  let bestChoices = [];
  for (let i = 0; i < choices.length; i++) {
    const s = scorer(choices[i]);
    if (s > bestScore + 1e-9) {
      bestScore = s;
      bestChoices = [choices[i]];
    } else if (Math.abs(s - bestScore) <= 1e-9) {
      bestChoices.push(choices[i]);
    }
  }
  return bestChoices[Math.floor(rng() * bestChoices.length)];
}

const STRATEGIES = [
  {
    id: 'random',
    name: '隨機選',
    desc: '所有選項等機率隨機抽取',
    pick(choices, _state, rng) {
      return choices[Math.floor(rng() * choices.length)];
    },
  },
  {
    id: 'conservative',
    name: '保守型',
    desc: '優先選 fx 總傷害最小、現金權重高（避開失血與信貸）',
    pick(choices, state, rng) {
      return pickBestByScore(
        choices,
        (choice) => {
          const fx = choice && choice.fx && typeof choice.fx === 'object' ? choice.fx : {};
          const cash = num(fx.cash);
          const credit = num(fx.credit);
          const invest = num(fx.invest);
          const health = num(fx.health);
          const mind = num(fx.mind);
          const family = num(fx.family);
          const career = num(fx.career);

          // 現金權重高，失血與背信貸加倍扣分
          const cashUrgency = state.cash < 80000 ? 1.5 : 1.0;
          const cashScore = (cash >= 0 ? cash * 0.0006 : cash * 0.0013) * cashUrgency;
          const creditScore = credit <= 0 ? -credit * 0.0005 : -credit * 0.0012;
          const investScore = invest >= 0 ? invest * 0.00015 : invest * 0.0004;

          // 四維以「總傷害最小」為主（負扣點權重為正加點的近 3 倍；瀕危時加權保護）
          const hMult = state.health <= 35 ? 2.8 : 1.5;
          const mMult = state.mind <= 35 ? 2.8 : 1.5;
          const statScore = (v, mult) => (v < 0 ? v * 2.2 * mult : v * 0.7 * mult);

          return (
            cashScore +
            creditScore +
            investScore +
            statScore(health, hMult) +
            statScore(mind, mMult) +
            statScore(family, 1.1) +
            statScore(career, 0.8)
          );
        },
        rng
      );
    },
  },
  {
    id: 'hustle',
    name: '拚命型',
    desc: '優先追求 career 與 cash 正成長，不顧 mind/health',
    pick(choices, _state, rng) {
      return pickBestByScore(
        choices,
        (choice) => {
          const fx = choice && choice.fx && typeof choice.fx === 'object' ? choice.fx : {};
          const cash = num(fx.cash);
          const credit = num(fx.credit);
          const invest = num(fx.invest);
          const career = num(fx.career);

          // 專注職場與金錢成長，完全忽略 health / mind / family
          return career * 3.0 + cash * 0.0008 + invest * 0.00035 - credit * 0.0004;
        },
        rng
      );
    },
  },
];

// ============================================================================
// 結局判定（依 SPEC 8 種結局與自訂合理門檻）
// ============================================================================
function classifyEnding(state) {
  if (state.health <= 0) return 'health_collapse';
  if (state.mind <= 0) return 'mind_restart';

  const totalDebt = state.loans.mortgage + state.loans.car + state.loans.credit;

  if (
    state.loans.car === 0 &&
    state.loans.credit === 0 &&
    state.cash + state.invest >= 2000000
  ) {
    return 'debt_free';
  }
  if (state.family >= 80 && state.health >= 50 && state.mind >= 50) {
    return 'family_asset';
  }
  if (state.invest <= 80000) {
    return 'invest_survivor';
  }
  if (state.career <= 35 || (state.career >= 75 && state.mind <= 45)) {
    return 'work_scapegoat';
  }
  if (
    state.loans.credit === 0 &&
    state.cash >= 300000 &&
    state.health >= 45 &&
    state.mind >= 45
  ) {
    return 'steady_mortgage';
  }
  return 'ordinary_happiness';
}

// ============================================================================
// 單局 120 回合模擬
// ============================================================================
function simulateOneRun(events, strategy, rng) {
  const state = {
    cash: SPEC.INIT_CASH,
    invest: SPEC.INIT_INVEST,
    loans: {
      mortgage: SPEC.INIT_LOANS.mortgage,
      car: SPEC.INIT_LOANS.car,
      credit: SPEC.INIT_LOANS.credit,
    },
    salary: SPEC.INIT_SALARY,
    health: SPEC.INIT_STATS.health,
    mind: SPEC.INIT_STATS.mind,
    family: SPEC.INIT_STATS.family,
    career: SPEC.INIT_STATS.career,
    flags: new Set(),
    seenOnce: new Set(),
    creditDraws: 0,
    noEventMonths: 0,
  };

  const fixedNonLoan =
    SPEC.FIXED_EXPENSES.insurance +
    SPEC.FIXED_EXPENSES.familySupport +
    SPEC.FIXED_EXPENSES.living;

  let lastEventId = null;
  let monthsSurvived = 0;

  for (let month = 1; month <= SPEC.TOTAL_MONTHS; month++) {
    monthsSurvived = month;

    // 1. 薪水入帳
    state.cash += state.salary;

    // 2. 自動扣款（固定支出 + 貸款）
    state.cash -= fixedNonLoan;

    if (state.loans.mortgage > 0) {
      const payment = Math.min(SPEC.LOAN_PAYMENTS.mortgage, state.loans.mortgage);
      const principal = Math.min(SPEC.LOAN_PAYMENTS.mortgagePrincipal, state.loans.mortgage);
      state.cash -= payment;
      state.loans.mortgage = Math.max(0, state.loans.mortgage - principal);
    }

    if (state.loans.car > 0) {
      const payment = Math.min(SPEC.LOAN_PAYMENTS.car, state.loans.car);
      state.cash -= payment;
      state.loans.car = Math.max(0, state.loans.car - payment);
    }

    if (state.loans.credit > 0) {
      const payment = Math.min(SPEC.LOAN_PAYMENTS.credit, state.loans.credit);
      state.cash -= payment;
      state.loans.credit = Math.max(0, state.loans.credit - payment);
    }

    if (month % 3 === 0) { if (state.mind > 0 && state.mind < 60) state.mind++; if (state.health > 0 && state.health < 60) state.health++; }

    // 3. 抽取事件並由策略選擇
    const ev = drawEvent(events, state, month, lastEventId, rng);
    if (ev) {
      lastEventId = ev.id || null;
      if (ev.once && ev.id) state.seenOnce.add(ev.id);

      if (Array.isArray(ev.choices) && ev.choices.length > 0) {
        const choice = strategy.pick(ev.choices, state, rng);
        const fx = choice && choice.fx && typeof choice.fx === 'object' ? choice.fx : null;
        if (fx) {
          state.cash += num(fx.cash);
          state.invest = Math.max(0, state.invest + num(fx.invest));
          state.loans.credit = Math.max(0, state.loans.credit + num(fx.credit));
          state.health = clamp(state.health + num(fx.health), SPEC.STAT_MIN, SPEC.STAT_MAX);
          state.mind = clamp(state.mind + num(fx.mind), SPEC.STAT_MIN, SPEC.STAT_MAX);
          state.family = clamp(state.family + num(fx.family), SPEC.STAT_MIN, SPEC.STAT_MAX);
          state.career = clamp(state.career + num(fx.career), SPEC.STAT_MIN, SPEC.STAT_MAX);
        }

        if (choice && typeof choice.setFlag === 'string' && choice.setFlag) {
          state.flags.add(choice.setFlag);
        } else if (choice && Array.isArray(choice.setFlag)) {
          for (const f of choice.setFlag) {
            if (typeof f === 'string' && f) state.flags.add(f);
          }
        }
      }
    } else {
      state.noEventMonths += 1;
    }

    // 4. 現金負數自動動用信貸補足（credit 增加、mind -2，確保不低於 -50000 顯示）
    if (state.cash < 0) {
      const shortfall = -state.cash;
      state.loans.credit += shortfall;
      state.cash = 0;
      state.mind = clamp(
        state.mind + SPEC.CREDIT_DRAW_MIND_PENALTY,
        SPEC.STAT_MIN,
        SPEC.STAT_MAX
      );
      state.creditDraws += 1;
    }

    // 5. 危機結局判定（health 或 mind 任一歸零立即結束）
    if (state.health <= 0 || state.mind <= 0) {
      break;
    }

    // 6. 每 12 個月依 career 調薪
    if (month % SPEC.RAISE_INTERVAL_MONTHS === 0 && month < SPEC.TOTAL_MONTHS) {
      if (state.career >= SPEC.RAISE_HIGH_CAREER) {
        state.salary = Math.round(state.salary * (1 + SPEC.RAISE_HIGH_RATE));
      } else if (state.career >= SPEC.RAISE_MID_CAREER) {
        state.salary = Math.round(state.salary * (1 + SPEC.RAISE_MID_RATE));
      }
    }
  }

  const endingId = classifyEnding(state);
  const completed = state.health > 0 && state.mind > 0 && monthsSurvived === SPEC.TOTAL_MONTHS;
  const totalDebt = state.loans.mortgage + state.loans.car + state.loans.credit;

  return {
    completed,
    endingId,
    monthsSurvived,
    cash: state.cash,
    invest: state.invest,
    totalDebt,
    creditDebt: state.loans.credit,
    salary: state.salary,
    health: state.health,
    mind: state.mind,
    family: state.family,
    career: state.career,
    creditDraws: state.creditDraws,
    noEventMonths: state.noEventMonths,
    healthZero: state.health <= 0,
    mindZero: state.mind <= 0,
  };
}

// ============================================================================
// 批次模擬與統計彙整
// ============================================================================
function runStrategyBatch(events, strategy, runs, seedOffset) {
  const rng = createRng(seedOffset);
  const endingCounts = {};
  for (const e of ENDINGS) endingCounts[e.id] = 0;

  const cashList = new Array(runs);
  const investList = new Array(runs);
  const debtList = new Array(runs);
  const creditDebtList = new Array(runs);
  const healthList = new Array(runs);
  const mindList = new Array(runs);
  const familyList = new Array(runs);
  const careerList = new Array(runs);
  const monthsList = new Array(runs);
  const creditDrawList = new Array(runs);

  let completedCount = 0;
  let crisisCount = 0;
  let healthZeroCount = 0;
  let mindZeroCount = 0;
  let bothZeroCount = 0;
  let totalNoEventMonths = 0;

  for (let i = 0; i < runs; i++) {
    const r = simulateOneRun(events, strategy, rng);
    if (r.completed) completedCount += 1;
    else crisisCount += 1;
    if (r.healthZero) healthZeroCount += 1;
    if (r.mindZero) mindZeroCount += 1;
    if (r.healthZero && r.mindZero) bothZeroCount += 1;
    totalNoEventMonths += r.noEventMonths;

    endingCounts[r.endingId] = (endingCounts[r.endingId] || 0) + 1;

    cashList[i] = r.cash;
    investList[i] = r.invest;
    debtList[i] = r.totalDebt;
    creditDebtList[i] = r.creditDebt;
    healthList[i] = r.health;
    mindList[i] = r.mind;
    familyList[i] = r.family;
    careerList[i] = r.career;
    monthsList[i] = r.monthsSurvived;
    creditDrawList[i] = r.creditDraws;
  }

  return {
    strategyId: strategy.id,
    strategyName: strategy.name,
    strategyDesc: strategy.desc,
    runs,
    completionRate: completedCount / runs,
    crisisRate: crisisCount / runs,
    healthZeroCount,
    mindZeroCount,
    bothZeroCount,
    avgMonthsSurvived: mean(monthsList),
    avgCreditDraws: mean(creditDrawList),
    totalNoEventMonths,
    medians: {
      cash: median(cashList),
      invest: median(investList),
      totalDebt: median(debtList),
      creditDebt: median(creditDebtList),
      health: median(healthList),
      mind: median(mindList),
      family: median(familyList),
      career: median(careerList),
    },
    endingCounts,
  };
}

// ============================================================================
// 自動平衡建議分析
// ============================================================================
function generateBalanceAdvice(results, qa, usedFallback) {
  const advice = [];
  const byId = Object.fromEntries(results.map((r) => [r.strategyId, r]));
  const rand = byId.random;
  const cons = byId.conservative;
  const hust = byId.hustle;

  // 1. 完賽率診斷
  if (rand.completionRate > 0.9) {
    advice.push(
      `[完賽率偏高] 隨機策略完賽率達 ${fmtPct(rand.completionRate)}，整體壓力偏低、玩家幾乎不會出局；建議調高負面事件權重或加大 health/mind 單次扣點幅度。`
    );
  } else if (rand.completionRate < 0.35) {
    advice.push(
      `[完賽率偏低] 隨機策略完賽率僅 ${fmtPct(rand.completionRate)}，中段退場率偏高；建議檢視高頻扣點事件並適度增加正向喘息卡。`
    );
  } else {
    advice.push(
      `[完賽率區間合理] 隨機策略完賽率為 ${fmtPct(rand.completionRate)}（保守 ${fmtPct(cons.completionRate)} / 拚命 ${fmtPct(hust.completionRate)}），具備基本存活張力。`
    );
  }

  if (cons.completionRate < 0.65) {
    advice.push(
      `[保守策略承壓過重] 保守型完賽率僅 ${fmtPct(cons.completionRate)}，代表即使謹慎避險仍容易翻車，建議增加穩定回復 health/mind 的日常選項或減少連續大額支出。`
    );
  }

  if (hust.completionRate >= cons.completionRate - 0.05 && hust.medians.cash > cons.medians.cash) {
    advice.push(
      `[拚命策略懲罰不足] 拚命型不顧身心仍有 ${fmtPct(hust.completionRate)} 完賽率且現金中位數高於保守型，建議強化過勞事件的 health/mind 懲罰與警戒池連鎖傷害。`
    );
  } else if (hust.completionRate < cons.completionRate - 0.15) {
    advice.push(
      `[策略分化良好] 保守型（${fmtPct(cons.completionRate)}）與拚命型（${fmtPct(hust.completionRate)}）完賽率差距明顯，選擇取捨有感。`
    );
  }

  // 2. 歸零數值診斷
  const totalHealthZero = results.reduce((s, r) => s + r.healthZeroCount, 0);
  const totalMindZero = results.reduce((s, r) => s + r.mindZeroCount, 0);
  const totalCrises = totalHealthZero + totalMindZero;

  if (totalCrises === 0) {
    advice.push(
      `[危機結局未觸發] 三策略皆未出現 health 或 mind 歸零，導致「身體先倒下」與「精神警戒重啟人生」無法達成，建議加強警戒事件池與長期耗損。`
    );
  } else {
    const dominant =
      totalMindZero > totalHealthZero * 1.3
        ? 'mind（精神）'
        : totalHealthZero > totalMindZero * 1.3
          ? 'health（健康）'
          : 'health 與 mind 相當接近';
    advice.push(
      `[最常歸零數值] 危機歸因統計：mind 歸零 ${totalMindZero} 次、health 歸零 ${totalHealthZero} 次（主要風險：${dominant}）。` +
        (totalMindZero > totalHealthZero * 1.5
          ? '精神壓力（含現金負數動用信貸扣 mind -2）為最大殺手，可檢查 mind 回復選項是否足夠。'
          : totalHealthZero > totalMindZero * 1.5
            ? '健康扣損過集中，建議檢查加班/生病事件扣點與健檢/休養回復比例。'
            : '身心兩條警戒線風險分佈相對均衡。')
    );
  }

  // 3. 現金流與負債系統性診斷（排除極早陣亡策略以免稀釋後期現金水位）
  const activeForCash = results.filter((r) => r.completionRate >= 0.2);
  const cashSample = activeForCash.length > 0 ? activeForCash : results;
  const avgSurvivingMedCash = mean(cashSample.map((r) => r.medians.cash));
  const maxMedCash = Math.max(...results.map((r) => r.medians.cash));
  const minMedCash = Math.min(...results.map((r) => r.medians.cash));
  const avgCreditDraws = mean(results.map((r) => r.avgCreditDraws));
  const maxMedCreditDebt = Math.max(...results.map((r) => r.medians.creditDebt));

  if (avgSurvivingMedCash > 2500000 || maxMedCash > 3000000) {
    advice.push(
      `[現金系統性偏高／後期爆炸] 可完賽策略最終現金中位數平均達 ${fmtMoney(avgSurvivingMedCash)}（最高 ${fmtMoney(maxMedCash)}），主因車貸（約第 54 月）與信貸（約第 44 月）還清後每月現金流大增且調薪複利疊加；建議在中後期（minMonth >= 48）加入較大額人生支出（孩子學費、長輩照護、換車/修繕、通膨等）作為現金回收閥。`
    );
  } else if (avgSurvivingMedCash < 100000 && (avgCreditDraws >= 6 || maxMedCreditDebt >= 300000)) {
    advice.push(
      `[現金系統性崩潰風險] 最終現金中位數偏低（平均 ${fmtMoney(avgSurvivingMedCash)}），且平均每局觸發信貸補足 ${avgCreditDraws.toFixed(1)} 次，容易陷入「負現金→借信貸→mind -2」死亡螺旋；建議降低事件一次性現金扣款或提供更多現金流緩衝事件。`
    );
  } else {
    advice.push(
      `[現金流大抵可控] 三策略最終現金中位數介於 ${fmtMoney(minMedCash)} ～ ${fmtMoney(maxMedCash)}，平均每局觸發信貸補足 ${avgCreditDraws.toFixed(2)} 次，未見極端爆炸或系統性破產。`
    );
  }

  // 4. 結局覆蓋率檢查
  const totalRunsAll = results.reduce((s, r) => s + r.runs, 0);
  const zeroEndings = ENDINGS.filter(
    (e) => results.reduce((s, r) => s + (r.endingCounts[e.id] || 0), 0) === 0
  );
  if (zeroEndings.length > 0) {
    advice.push(
      `[結局覆蓋缺口] 本次模擬完全未觸發的結局：${zeroEndings.map((e) => e.name).join('、')}，建議檢查對應事件幅度或微調結局門檻。`
    );
  }
  const topEnding = ENDINGS.map((e) => ({
    name: e.name,
    share: results.reduce((s, r) => s + (r.endingCounts[e.id] || 0), 0) / totalRunsAll,
  })).sort((a, b) => b.share - a.share)[0];
  if (topEnding && topEnding.share > 0.55) {
    advice.push(
      `[結局過於集中] 「${topEnding.name}」佔全部局數 ${fmtPct(topEnding.share)}，建議拉開各事件對不同維度的影響，或調整結局判定門檻提升多樣性。`
    );
  }

  // 5. 事件庫覆蓋與資料完整性提醒
  const zeroCats = SPEC.CATEGORIES.filter((c) => qa.catCounts[c] === 0);
  if (zeroCats.length > 0) {
    advice.push(`[事件類別缺口] 以下 cat 目前為 0 筆：${zeroCats.join(', ')}。`);
  }
  if (usedFallback) {
    advice.push(
      `[範例資料提醒] 目前使用內建範例事件跑通流程；待正式 events.js 合併後請重新執行本腳本，取得真實劇本的平衡診斷。`
    );
  }

  return advice;
}

// ============================================================================
// 報表輸出
// ============================================================================
function printReport({ eventsPath, usedFallback, warning, runs, seed, qa, results, advice, elapsedMs }) {
  const line = '='.repeat(76);
  const sub = '-'.repeat(76);

  console.log(line);
  console.log('成年人模擬器：房貸還沒繳完 — 數值平衡模擬與事件 QA 報告');
  console.log(line);
  console.log(`事件來源：${usedFallback ? '內建範例事件（Fallback）' : eventsPath}`);
  console.log(`模擬參數：每策略 ${runs.toLocaleString('en-US')} 局（共 ${(runs * results.length).toLocaleString('en-US')} 局） | Seed: ${seed} | 耗時: ${elapsedMs} ms`);
  if (warning) {
    console.log(`\n[警告] ${warning}`);
  }

  // ---- Part 1: 事件 QA 檢查 ----
  console.log(`\n${sub}`);
  console.log('【一、事件資料 QA 檢查】');
  console.log(sub);
  console.log(`事件總數：${qa.totalEvents} 筆`);
  const catSummary = SPEC.CATEGORIES.map((c) => `${c}:${qa.catCounts[c]}`).join(' | ');
  console.log(`各 cat 數量：${catSummary}`);
  const unknownCatEntries = Object.entries(qa.unknownCats);
  if (unknownCatEntries.length > 0) {
    console.log(
      `  [異常] 未知/未填 cat：${unknownCatEntries.map(([k, v]) => `${k}(${v})`).join(', ')}`
    );
  }

  // meme 欄位檢查與分佈
  if (qa.invalidMemes.length === 0) {
    console.log(
      `meme 欄位檢查：通過（已標註 ${qa.memePresentCount} 筆 | 無 meme 舊事件 ${qa.memeMissingCount} 筆，不報錯）`
    );
  } else {
    console.log(
      `  [異常] meme 欄位不在 12 種白名單內共 ${qa.invalidMemes.length} 筆（合法 ${qa.memePresentCount} 筆 | 無 meme 舊事件 ${qa.memeMissingCount} 筆）：`
    );
    for (const item of qa.invalidMemes) {
      console.log(`    - 事件 ${item.id}：meme=${JSON.stringify(item.value)}`);
    }
  }
  const memeLine1 = SPEC.ALLOWED_MEMES.slice(0, 6)
    .map((m) => `${m}:${qa.memeCounts[m]}`)
    .join(' | ');
  const memeLine2 = SPEC.ALLOWED_MEMES.slice(6)
    .map((m) => `${m}:${qa.memeCounts[m]}`)
    .join(' | ');
  console.log(`meme 分佈（白名單 12 種，無 meme 舊事件 ${qa.memeMissingCount} 筆）：`);
  console.log(`  ${memeLine1}`);
  console.log(`  ${memeLine2}`);

  // id 重複
  if (qa.duplicateIds.length === 0 && qa.missingIds.length === 0) {
    console.log('id 檢查：通過（無重複、無缺漏）');
  } else {
    if (qa.missingIds.length > 0) {
      console.log(`  [異常] 缺少 id 的事件索引：${qa.missingIds.join(', ')}`);
    }
    if (qa.duplicateIds.length > 0) {
      console.log(
        `  [異常] id 重複（${qa.duplicateIds.length} 組）：` +
          qa.duplicateIds.map((d) => `${d.id}×${d.count} (idx:${d.indices.join('/')})`).join(', ')
      );
    }
  }

  // fx 欄位異常
  const fxIssueCount =
    qa.fxUnknownKeys.length + qa.fxNonNumeric.length + qa.fxInvalidObjects.length;
  if (fxIssueCount === 0) {
    console.log(`fx 欄位檢查：通過（鍵名皆在 [${SPEC.ALLOWED_FX_KEYS.join(',')}] 且數值皆合法）`);
  } else {
    console.log(`  [異常] fx 欄位異常共 ${fxIssueCount} 處：`);
    for (const item of qa.fxInvalidObjects) {
      console.log(`    - 事件 ${item.id} 選項#${item.choiceIndex}：fx 非物件（${String(item.fx)}）`);
    }
    for (const item of qa.fxUnknownKeys) {
      console.log(
        `    - 事件 ${item.id} 選項#${item.choiceIndex}：未知鍵 "${item.key}"（值=${JSON.stringify(item.value)}）`
      );
    }
    for (const item of qa.fxNonNumeric) {
      console.log(
        `    - 事件 ${item.id} 選項#${item.choiceIndex}：鍵 "${item.key}" 非有效數字（值=${JSON.stringify(item.value)}）`
      );
    }
  }

  // 沒有選項或選項 fx 全空
  if (qa.noChoiceEvents.length === 0 && qa.allEmptyFxEvents.length === 0) {
    console.log('選項完整度檢查：通過（無缺選項或 fx 全空之事件）');
  } else {
    if (qa.noChoiceEvents.length > 0) {
      console.log(`  [異常] 沒有選項的事件（${qa.noChoiceEvents.length} 筆）：${qa.noChoiceEvents.join(', ')}`);
    }
    if (qa.allEmptyFxEvents.length > 0) {
      console.log(
        `  [異常] 所有選項 fx 皆空/為 0 的事件（${qa.allEmptyFxEvents.length} 筆）：${qa.allEmptyFxEvents.join(', ')}`
      );
    }
  }
  if (qa.emptyFxChoices.length > 0) {
    console.log(
      `  [提示] 個別選項 fx 為空或全 0（共 ${qa.emptyFxChoices.length} 個）：` +
        qa.emptyFxChoices
          .slice(0, 8)
          .map((c) => `${c.id}#${c.choiceIndex}`)
          .join(', ') +
        (qa.emptyFxChoices.length > 8 ? ` ...等` : '')
    );
  }

  // 額外檢查：weight / month / flag / 警戒池
  if (qa.invalidWeights.length > 0) {
    console.log(
      `  [異常] 無效 weight：${qa.invalidWeights.map((w) => `${w.id}(${w.weight})`).join(', ')}`
    );
  }
  if (qa.invalidMonthRanges.length > 0) {
    console.log(
      `  [異常] minMonth > maxMonth：${qa.invalidMonthRanges.map((m) => `${m.id}(${m.minMonth}..${m.maxMonth})`).join(', ')}`
    );
  }
  if (qa.orphanRequiredFlags.length > 0) {
    console.log(
      `  [警告] requires.flag 無任何事件設定（永遠無法觸發）：${qa.orphanRequiredFlags.join(', ')}`
    );
  }
  console.log(
    `警戒事件覆蓋：mind 警戒事件 ${qa.mindAlertCount} 筆 | health 警戒事件 ${qa.healthAlertCount} 筆`
  );

  // ---- Part 2: 8 種結局判定門檻說明 ----
  console.log(`\n${sub}`);
  console.log('【二、8 種結局判定邏輯與自訂門檻（依優先順序判定）】');
  console.log(sub);
  ENDINGS.forEach((e, i) => {
    const tag = e.crisis ? '[危機]' : '[完賽]';
    console.log(`  ${i + 1}. ${tag} ${e.name} — ${e.rule}`);
  });

  // ---- Part 3: 各策略模擬結果 ----
  console.log(`\n${sub}`);
  console.log('【三、三種策略模擬結果】');
  console.log(sub);

  for (const r of results) {
    console.log(`\n▶ 策略：${r.strategyName} (${r.strategyId}) — ${r.strategyDesc}`);
    console.log(
      `  完賽率：${fmtPct(r.completionRate)} | 危機結局比例：${fmtPct(r.crisisRate)}（health歸零 ${r.healthZeroCount} / mind歸零 ${r.mindZeroCount}${r.bothZeroCount > 0 ? ` / 同時歸零 ${r.bothZeroCount}` : ''}）| 平均撐過：${r.avgMonthsSurvived.toFixed(1)} 個月`
    );
    console.log(
      `  最終現金中位數：${fmtMoney(r.medians.cash)} | 投資部位中位數：${fmtMoney(r.medians.invest)} | 總負債中位數：${fmtMoney(r.medians.totalDebt)}（信貸中位數 ${fmtMoney(r.medians.creditDebt)}，平均信貸補足 ${r.avgCreditDraws.toFixed(2)} 次）`
    );
    console.log(
      `  最終四維中位數：health ${fmtStat(r.medians.health)} | mind ${fmtStat(r.medians.mind)} | family ${fmtStat(r.medians.family)} | career ${fmtStat(r.medians.career)}`
    );
    if (r.totalNoEventMonths > 0) {
      console.log(`  [提示] 無可抽事件之空回合總計：${r.totalNoEventMonths} 次`);
    }
    console.log('  結局分類分佈：');
    for (const e of ENDINGS) {
      const cnt = r.endingCounts[e.id] || 0;
      const pct = cnt / r.runs;
      const barLen = Math.round(pct * 24);
      const bar = '#'.repeat(barLen) + '.'.repeat(24 - barLen);
      console.log(
        `    - ${e.name.padEnd(10, '　')} [${bar}] ${fmtPct(pct).padStart(6)} (${cnt})`
      );
    }
  }

  // ---- Part 4: 自動平衡建議 ----
  console.log(`\n${sub}`);
  console.log('【四、數值平衡建議（依模擬結果自動診斷）】');
  console.log(sub);
  for (const item of advice) {
    console.log(`  * ${item}`);
  }
  console.log(line);
}

// ============================================================================
// 主程式
// ============================================================================
function main() {
  const startTime = Date.now();
  const args = parseArgs(process.argv.slice(2));
  const { events, usedFallback, warning } = loadEvents(args.eventsPath);

  const qa = auditEvents(events);
  const results = STRATEGIES.map((strategy, idx) =>
    runStrategyBatch(events, strategy, args.runs, args.seed + idx * 1000003)
  );
  const advice = generateBalanceAdvice(results, qa, usedFallback);
  const elapsedMs = Date.now() - startTime;

  if (args.json) {
    console.log(
      JSON.stringify(
        {
          eventsPath: args.eventsPath,
          usedFallback,
          warning,
          runsPerStrategy: args.runs,
          seed: args.seed,
          elapsedMs,
          endingsSpec: ENDINGS,
          qa,
          results,
          advice,
        },
        null,
        2
      )
    );
    return;
  }

  printReport({
    eventsPath: args.eventsPath,
    usedFallback,
    warning,
    runs: args.runs,
    seed: args.seed,
    qa,
    results,
    advice,
    elapsedMs,
  });
}

main();
