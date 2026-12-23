#!/usr/bin/env node
/**
 * 《下班發洩屋》v3 — 60 秒物理砸物分數平衡蒙地卡羅模擬器
 *
 * 依 SPEC3.md 建立數學與蒙地卡羅模型，估算三種玩家（新手 / 熟手 / 高手）
 * 在 60 秒一局（含紅包加時）下的分數、砸爛數與最高 Combo 分佈，
 * 並提出兼顧成就感與區辨度的 ranks 門檻建議。
 *
 * ============================================================================
 * 模型假設一覽（SPEC3 基準＋合理平衡假設）
 * ============================================================================
 * 1. 基礎規則
 *    - 基礎局時：60 秒。
 *    - Combo 視窗：2.0 秒內砸爛下一個物件即延續 combo（combo += 1），否則重設為 1。
 *    - Combo 倍率：mult(c) = 1 + min(20, c - 1) * 0.05
 *      （c=1 → 1.00x、c=5 → 1.20x、c=10 → 1.45x、c=15 → 1.70x、c>=21 → 2.00x 封頂）。
 *      封頂 2.00x 可鼓勵長連段同時防止高連段指數膨脹破壞排名區間。
 *    - 紅包加時：每次砸爛紅包 +3 秒，單局最多觸發 4 次（上限 +12 秒），避免無窮續命。
 *
 * 2. 物件數值假設（SPEC3 共列出 9 種：8 種常規發洩物＋紅包加時物；SPEC3 原文簡記「共 8 種」）
 *    - bill    (帳單紙)       : HP 1, 分數  100, 耗時係數 0.72（紙張一甩即破）
 *    - mug     (馬克杯)       : HP 1, 分數  120, 耗時係數 0.78（陶瓷脆物）
 *    - hongbao (紅包)         : HP 1, 分數  150, 耗時係數 0.75, 特殊：+3 秒
 *    - clock   (鬧鐘)         : HP 2, 分數  160, 耗時係數 1.02（耐摔金屬塑膠）
 *    - phone   (手機)         : HP 2, 分數  180, 耗時係數 1.05（需重砸或兩撞）
 *    - boss    (主管訊息泡泡) : HP 2, 分數  300, 耗時係數 0.95（高分首選）
 *    - box     (文件箱)       : HP 3, 分數  220, 耗時係數 1.25（厚重耐撞）
 *    - laptop  (筆電)         : HP 3, 分數  250, 耗時係數 1.30（最硬、重砸爽感高）
 *    - piggy   (金豬)         : HP 2, 分數 1000, 耗時係數 1.05（稀有大獎）
 *
 * 3. 時間階段生成權重（對應 SPEC3「後段出現高分稀有物」）
 *    - 前段 (0~20s)  : 帳單與日用品為主，boss 8%、hongbao 2%、piggy 1%
 *    - 中段 (20~45s) : 漸入佳境，boss 13%、hongbao 4%、piggy 4%
 *    - 後段 (45s+)   : 狂熱衝刺，boss 19%、hongbao 6%、piggy 10%
 *
 * 4. 三種玩家節奏與操作模型
 *    - 新手 (novice)  : 平均 2.5 秒/個；隨機就近抓取，甩出力道不穩，偶發連鎖砸爛 6%，
 *                       2 秒內接續 combo 達成率約 ~32%。
 *    - 熟手 (skilled) : 平均 1.2 秒/個；會稍優先瞄準金豬/主管/紅包，偶發連鎖 14%，
 *                       2 秒內接續 combo 達成率約 ~75%。
 *    - 高手 (pro)     : 平均 0.7 秒/個；明確優先抓金豬/紅包/主管，善用重物連鎖 24%，
 *                       2 秒內接續 combo 達成率約 ~92%。
 *
 * 5. Ranks 門檻設計目標（7 階，對應 SPEC3「至少 6 階」與 content.js「至少 7 階」）
 *    - 第 1 階 (0 起跳)：剛進門／熱身體驗
 *    - 第 2–3 階：新手主力落點（目標 >= 80% 新手落在第 2–3 階）
 *    - 第 4–5 階：熟手主力落點（目標 >= 80% 熟手落在第 4–5 階）
 *    - 第 6 階：高手常態起點（熟手僅極少數爆發摸到）
 *    - 第 7 階（最高階）：高手專屬門檻（僅高手能穩定挑戰，熟手 <= 1%）
 *
 * 用法：
 *   node tools/balance3.mjs [--runs 5000] [--seed 20261223] [--json]
 */

import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// ============================================================================
// 遊戲與平衡常數
// ============================================================================
const CONFIG = Object.freeze({
  ROUND_SECONDS: 60,
  COMBO_WINDOW_SEC: 2.0,
  COMBO_STEP_BONUS: 0.05, // 每增加 1 combo +5%
  COMBO_MAX_STEPS: 20,    // combo 21 起封頂 2.00x
  HONGBAO_BONUS_SEC: 3.0,
  MAX_HONGBAO_PER_ROUND: 4,
  DEFAULT_RUNS: 5000,
  DEFAULT_SEED: 20261223,
});

const ITEMS = Object.freeze({
  bill:    { name: '帳單紙',       hp: 1, score: 100,  timeFactor: 0.72, bonusSec: 0 },
  mug:     { name: '馬克杯',       hp: 1, score: 120,  timeFactor: 0.78, bonusSec: 0 },
  hongbao: { name: '紅包(+3s)',    hp: 1, score: 150,  timeFactor: 0.75, bonusSec: CONFIG.HONGBAO_BONUS_SEC },
  clock:   { name: '鬧鐘',         hp: 2, score: 160,  timeFactor: 1.02, bonusSec: 0 },
  phone:   { name: '手機',         hp: 2, score: 180,  timeFactor: 1.05, bonusSec: 0 },
  box:     { name: '文件箱',       hp: 3, score: 220,  timeFactor: 1.25, bonusSec: 0 },
  laptop:  { name: '筆電',         hp: 3, score: 250,  timeFactor: 1.30, bonusSec: 0 },
  boss:    { name: '主管訊息泡泡', hp: 2, score: 300,  timeFactor: 0.95, bonusSec: 0 },
  piggy:   { name: '金豬(稀有)',   hp: 2, score: 1000, timeFactor: 1.05, bonusSec: 0 },
});

const ITEM_KEYS = Object.keys(ITEMS);

// 依遊戲經過時間（秒）切換物件生成權重（後段提高高分稀有物出現率）
const SPAWN_PHASES = Object.freeze([
  {
    name: '前段熱身 (0-20s)',
    untilSec: 20,
    weights: { bill: 30, mug: 15, clock: 14, phone: 12, box: 10, laptop: 8, boss: 8, hongbao: 2, piggy: 1 },
  },
  {
    name: '中段升溫 (20-45s)',
    untilSec: 45,
    weights: { bill: 23, mug: 12, clock: 12, phone: 12, box: 10, laptop: 10, boss: 13, hongbao: 4, piggy: 4 },
  },
  {
    name: '後段狂熱 (45s+)',
    untilSec: Infinity,
    weights: { bill: 16, mug: 9, clock: 8, phone: 10, box: 10, laptop: 12, boss: 19, hongbao: 6, piggy: 10 },
  },
]);

// 三種玩家節奏模型
const PLAYER_PROFILES = Object.freeze([
  {
    id: 'novice',
    label: '新手 (Novice)',
    targetSecPerSmash: 2.5,
    jitterSigma: 0.42,          // 間隔離散度較大（有時猶豫、有時連破）
    collateralChainProb: 0.06,  // 砸一帶一機率
    comboMaintainSkill: 0.85,   // 落在 2s 內時，不因手滑/誤判斷連的機率
    priorityBoost: { piggy: 1.0, boss: 1.0, hongbao: 1.0 },
  },
  {
    id: 'skilled',
    label: '熟手 (Skilled)',
    targetSecPerSmash: 1.2,
    jitterSigma: 0.36,
    collateralChainProb: 0.14,
    comboMaintainSkill: 0.87,
    priorityBoost: { piggy: 1.25, boss: 1.15, hongbao: 1.20 },
  },
  {
    id: 'pro',
    label: '高手 (Pro)',
    targetSecPerSmash: 0.7,
    jitterSigma: 0.30,
    collateralChainProb: 0.24,
    comboMaintainSkill: 0.94,
    priorityBoost: { piggy: 1.55, boss: 1.30, hongbao: 1.40 },
  },
]);

// ============================================================================
// 隨機數與統計工具（固定種子可重現）
// ============================================================================
function createRng(seed) {
  let a = seed >>> 0;
  return function rng() {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function sampleStandardNormal(rng) {
  let u = 0;
  let v = 0;
  while (u <= 1e-12) u = rng();
  while (v <= 1e-12) v = rng();
  return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v);
}

/** 均值精確為 1.0 的對數常態乘數 */
function sampleUnitLogNormal(rng, sigma) {
  const z = sampleStandardNormal(rng);
  return Math.exp(sigma * z - 0.5 * sigma * sigma);
}

function percentile(sortedAsc, p) {
  if (sortedAsc.length === 0) return 0;
  const idx = (sortedAsc.length - 1) * p;
  const lo = Math.floor(idx);
  const hi = Math.ceil(idx);
  if (lo === hi) return sortedAsc[lo];
  const frac = idx - lo;
  return sortedAsc[lo] * (1 - frac) + sortedAsc[hi] * frac;
}

function mean(arr) {
  if (arr.length === 0) return 0;
  let sum = 0;
  for (let i = 0; i < arr.length; i++) sum += arr[i];
  return sum / arr.length;
}

function roundToStep(value, step) {
  return Math.round(value / step) * step;
}

// ============================================================================
// 核心單局模擬
// ============================================================================
function comboMultiplier(combo) {
  const steps = Math.min(CONFIG.COMBO_MAX_STEPS, Math.max(0, combo - 1));
  return 1 + steps * CONFIG.COMBO_STEP_BONUS;
}

function getPhase(elapsedSec) {
  for (let i = 0; i < SPAWN_PHASES.length; i++) {
    if (elapsedSec < SPAWN_PHASES[i].untilSec) return SPAWN_PHASES[i];
  }
  return SPAWN_PHASES[SPAWN_PHASES.length - 1];
}

function buildEffectiveDistribution(phase, profile, allowHongbao) {
  const weights = [];
  let total = 0;
  let weightedTimeFactor = 0;

  for (let i = 0; i < ITEM_KEYS.length; i++) {
    const key = ITEM_KEYS[i];
    let w = phase.weights[key] || 0;
    if (key === 'hongbao' && !allowHongbao) w = 0;
    if (w > 0 && profile.priorityBoost[key]) {
      w *= profile.priorityBoost[key];
    }
    weights.push(w);
    total += w;
    weightedTimeFactor += w * ITEMS[key].timeFactor;
  }

  return {
    weights,
    total,
    avgTimeFactor: total > 0 ? weightedTimeFactor / total : 1.0,
  };
}

function pickItem(rng, dist) {
  let r = rng() * dist.total;
  for (let i = 0; i < ITEM_KEYS.length; i++) {
    r -= dist.weights[i];
    if (r <= 0) return ITEM_KEYS[i];
  }
  return ITEM_KEYS[ITEM_KEYS.length - 1];
}

/**
 * 校準單次砸爛的時間步長，使不同玩家的期望秒/個精準貼近目標節奏
 * （2.5s / 1.2s / 0.7s），同時保留 HP 差異與連鎖砸爛的真實分佈。
 */
function sampleSmashInterval(rng, profile, item, avgTimeFactor) {
  const chainMeanSec = 0.28;
  const pChain = profile.collateralChainProb;
  const normalMeanTarget = Math.max(
    0.25,
    (profile.targetSecPerSmash - pChain * chainMeanSec) / (1 - pChain)
  );

  // 偶發連鎖撞爆（重物甩出順便帶走脆物）
  if (rng() < pChain) {
    return 0.14 + rng() * 0.28; // 平均 0.28s
  }

  // 常規抓取 → 甩出 → 撞碎（高 HP 物件耗時較長、紙類/脆物較短）
  const normalizedHpFactor = item.timeFactor / avgTimeFactor;
  const dt = normalMeanTarget * normalizedHpFactor * sampleUnitLogNormal(rng, profile.jitterSigma);
  return Math.max(0.22, dt);
}

function simulateRound(rng, profile) {
  let elapsed = 0;
  let remaining = CONFIG.ROUND_SECONDS;
  let totalDuration = CONFIG.ROUND_SECONDS;

  let score = 0;
  let smashed = 0;
  let combo = 0;
  let maxCombo = 0;
  let comboAttempts = 0;
  let comboHits = 0;
  let hongbaoCount = 0;
  let piggyCount = 0;
  let bossCount = 0;

  while (remaining > 0) {
    const phase = getPhase(elapsed);
    const allowHongbao = hongbaoCount < CONFIG.MAX_HONGBAO_PER_ROUND;
    const dist = buildEffectiveDistribution(phase, profile, allowHongbao);
    const key = pickItem(rng, dist);
    const item = ITEMS[key];

    const dt = sampleSmashInterval(rng, profile, item, dist.avgTimeFactor);
    if (dt > remaining) break;

    elapsed += dt;
    remaining -= dt;
    smashed += 1;

    if (smashed === 1) {
      combo = 1;
    } else {
      comboAttempts += 1;
      if (dt <= CONFIG.COMBO_WINDOW_SEC && rng() < profile.comboMaintainSkill) {
        combo += 1;
        comboHits += 1;
      } else {
        combo = 1;
      }
    }
    if (combo > maxCombo) maxCombo = combo;

    const mult = comboMultiplier(combo);
    score += Math.round(item.score * mult);

    if (key === 'hongbao') {
      hongbaoCount += 1;
      remaining += item.bonusSec;
      totalDuration += item.bonusSec;
    } else if (key === 'piggy') {
      piggyCount += 1;
    } else if (key === 'boss') {
      bossCount += 1;
    }
  }

  return {
    score,
    smashed,
    maxCombo,
    totalDuration,
    hongbaoCount,
    piggyCount,
    bossCount,
    comboRate: comboAttempts > 0 ? comboHits / comboAttempts : 0,
    secPerSmash: smashed > 0 ? totalDuration / smashed : totalDuration,
  };
}

// ============================================================================
// 聚合統計與 Ranks 門檻建議
// ============================================================================
function summarizeProfile(profile, runs, seedOffset) {
  const rng = createRng(seedOffset);
  const results = new Array(runs);
  const scores = new Array(runs);
  const smashes = new Array(runs);
  const maxCombos = new Array(runs);
  const durations = new Array(runs);
  const comboRates = new Array(runs);
  const secPerSmashes = new Array(runs);
  const piggies = new Array(runs);
  const hongbaos = new Array(runs);

  for (let i = 0; i < runs; i++) {
    const r = simulateRound(rng, profile);
    results[i] = r;
    scores[i] = r.score;
    smashes[i] = r.smashed;
    maxCombos[i] = r.maxCombo;
    durations[i] = r.totalDuration;
    comboRates[i] = r.comboRate;
    secPerSmashes[i] = r.secPerSmash;
    piggies[i] = r.piggyCount;
    hongbaos[i] = r.hongbaoCount;
  }

  const sortedScores = [...scores].sort((a, b) => a - b);
  const sortedSmashes = [...smashes].sort((a, b) => a - b);
  const sortedMaxCombos = [...maxCombos].sort((a, b) => a - b);

  return {
    profile,
    runs,
    scores: sortedScores,
    stats: {
      score: {
        min: sortedScores[0],
        p10: Math.round(percentile(sortedScores, 0.10)),
        p25: Math.round(percentile(sortedScores, 0.25)),
        median: Math.round(percentile(sortedScores, 0.50)),
        mean: Math.round(mean(scores)),
        p75: Math.round(percentile(sortedScores, 0.75)),
        p90: Math.round(percentile(sortedScores, 0.90)),
        p95: Math.round(percentile(sortedScores, 0.95)),
        max: sortedScores[sortedScores.length - 1],
      },
      smashed: {
        median: Math.round(percentile(sortedSmashes, 0.50)),
        p90: Math.round(percentile(sortedSmashes, 0.90)),
        mean: Number(mean(smashes).toFixed(1)),
      },
      maxCombo: {
        median: Math.round(percentile(sortedMaxCombos, 0.50)),
        p90: Math.round(percentile(sortedMaxCombos, 0.90)),
        mean: Number(mean(maxCombos).toFixed(1)),
      },
      avgDurationSec: Number(mean(durations).toFixed(1)),
      avgSecPerSmash: Number(mean(secPerSmashes).toFixed(2)),
      avgComboHitRatePct: Number((mean(comboRates) * 100).toFixed(1)),
      avgPiggy: Number(mean(piggies).toFixed(2)),
      avgHongbao: Number(mean(hongbaos).toFixed(2)),
    },
  };
}

/**
 * 依據三層級分佈自動建議 7 階 ranks 門檻：
 * - 第 1 階：0（熱身／摸魚）
 * - 第 2 階：新手下緣（~novice P12，讓絕大多數新手至少拿到第 2 階）
 * - 第 3 階：新手中上（~novice P52，讓新手約一半拿第 2 階、一半拿第 3 階）
 * - 第 4 階：熟手下緣（高於 novice P95 與 skilled P05 之間，隔開新手與熟手）
 * - 第 5 階：熟手中上（~skilled P52，讓熟手主力平分第 4–5 階）
 * - 第 6 階：高手門檻（高於 skilled P95，讓高手站穩第 6 階、熟手極少跨越）
 * - 第 7 階：最高階（~pro P60，僅高手表現亮眼時摸到，熟手 0%）
 */
function suggestRanks(summaries) {
  const novice = summaries.find((s) => s.profile.id === 'novice').stats.score;
  const skilled = summaries.find((s) => s.profile.id === 'skilled').stats.score;
  const pro = summaries.find((s) => s.profile.id === 'pro').stats.score;

  const t2 = Math.max(2000, roundToStep(novice.p10 * 0.95, 500));
  const t3 = Math.max(t2 + 1500, roundToStep(novice.median, 500));
  const t4 = Math.max(
    t3 + 2500,
    roundToStep(Math.max(novice.p95 * 1.15, (novice.p95 + skilled.p10) / 2), 1000)
  );
  const t5 = Math.max(t4 + 3000, roundToStep(skilled.median, 1000));
  const t6 = Math.max(
    t5 + 4000,
    roundToStep(Math.max(skilled.p95 * 1.15, (skilled.p95 + pro.p10) / 2), 1000)
  );
  const t7 = Math.max(t6 + 6000, roundToStep((pro.median + pro.p75) / 2, 1000));

  return [
    { tier: 1, min: 0,  role: '暖身／摸魚（未達新手常態）' },
    { tier: 2, min: t2, role: '新手常態（下段）' },
    { tier: 3, min: t3, role: '新手進階（中上段）' },
    { tier: 4, min: t4, role: '熟手常態（下段）' },
    { tier: 5, min: t5, role: '熟手進階（中上段）' },
    { tier: 6, min: t6, role: '高手起點（穩定長連段）' },
    { tier: 7, min: t7, role: '最高階（高手專屬天花板）' },
  ];
}

function classifyRank(score, ranks) {
  let idx = 0;
  for (let i = 0; i < ranks.length; i++) {
    if (score >= ranks[i].min) idx = i;
  }
  return idx;
}

function evaluateRankDistribution(summaries, ranks) {
  return summaries.map((s) => {
    const counts = new Array(ranks.length).fill(0);
    for (let i = 0; i < s.scores.length; i++) {
      counts[classifyRank(s.scores[i], ranks)] += 1;
    }
    const pcts = counts.map((c) => Number(((c / s.runs) * 100).toFixed(1)));
    return {
      id: s.profile.id,
      label: s.profile.label,
      pcts,
      noviceTargetBandPct: Number((pcts[1] + pcts[2]).toFixed(1)),
      skilledTargetBandPct: Number((pcts[3] + pcts[4]).toFixed(1)),
      topTierPct: pcts[ranks.length - 1],
      proTargetBandPct: Number((pcts[ranks.length - 2] + pcts[ranks.length - 1]).toFixed(1)),
    };
  });
}

function tryLoadContentRanks() {
  const contentPath = path.resolve(__dirname, '..', 'content.js');
  if (!fs.existsSync(contentPath)) return null;
  try {
    const code = fs.readFileSync(contentPath, 'utf8');
    const sandbox = { window: {} };
    vm.runInNewContext(code, sandbox, { filename: 'content.js' });
    const ranks = sandbox.window?.CONTENT?.ranks;
    if (Array.isArray(ranks) && ranks.length > 0) return ranks;
  } catch {
    return null;
  }
  return null;
}

// ============================================================================
// CLI 參數解析與報表輸出
// ============================================================================
function parseArgs(argv) {
  const opts = {
    runs: CONFIG.DEFAULT_RUNS,
    seed: CONFIG.DEFAULT_SEED,
    json: false,
  };
  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i];
    if (arg === '--runs' && argv[i + 1]) {
      opts.runs = Math.max(3000, Number.parseInt(argv[++i], 10) || CONFIG.DEFAULT_RUNS);
    } else if (arg === '--seed' && argv[i + 1]) {
      opts.seed = Number.parseInt(argv[++i], 10) || CONFIG.DEFAULT_SEED;
    } else if (arg === '--json') {
      opts.json = true;
    }
  }
  return opts;
}

function fmtNum(n) {
  return Number(n).toLocaleString('en-US');
}

function displayWidth(str) {
  let w = 0;
  for (const ch of String(str)) {
    const cp = ch.codePointAt(0);
    w += cp > 0x2e7f ? 2 : 1;
  }
  return w;
}

function padRight(str, width) {
  const s = String(str);
  return s + ' '.repeat(Math.max(0, width - displayWidth(s)));
}

function padLeft(str, width) {
  const s = String(str);
  return ' '.repeat(Math.max(0, width - displayWidth(s))) + s;
}

function printReport(opts, summaries, suggestedRanks, rankEval, contentRanks) {
  console.log('========================================================================');
  console.log(`《下班發洩屋》v3 分數平衡蒙地卡羅報告（每層級 ${fmtNum(opts.runs)} 局，seed=${opts.seed}）`);
  console.log('========================================================================');
  console.log(
    `基礎局時: ${CONFIG.ROUND_SECONDS}s | Combo 視窗: ${CONFIG.COMBO_WINDOW_SEC}s | ` +
    `Combo 倍率: 1.00x ~ ${(1 + CONFIG.COMBO_MAX_STEPS * CONFIG.COMBO_STEP_BONUS).toFixed(2)}x | ` +
    `紅包: +${CONFIG.HONGBAO_BONUS_SEC}s (上限 ${CONFIG.MAX_HONGBAO_PER_ROUND} 次)`
  );
  console.log('');

  console.log('【一、物件數值假設】');
  console.log(`${padRight('物件', 22)} ${padLeft('HP', 3)} ${padLeft('分數', 6)} ${padLeft('耗時係數', 9)}   特殊效果`);
  console.log('-'.repeat(58));
  for (const key of ITEM_KEYS) {
    const it = ITEMS[key];
    const special = it.bonusSec > 0 ? `+${it.bonusSec}秒` : key === 'piggy' ? '稀有大獎' : '-';
    console.log(
      `${padRight(`${key} (${it.name})`, 22)} ${padLeft(it.hp, 3)} ${padLeft(it.score, 6)} ${padLeft(it.timeFactor.toFixed(2), 9)}   ${special}`
    );
  }
  console.log('');

  console.log('【二、三種玩家分數分佈】');
  console.log(
    `${padRight('玩家類型', 16)} ${padLeft('實測節奏', 9)} ${padLeft('Combo率', 8)} ${padLeft('局時', 6)} ` +
    `${padLeft('砸爛中位', 8)} ${padLeft('最高Combo', 11)} ${padLeft('分數 P10', 10)} ${padLeft('分數中位數', 11)} ${padLeft('分數 P90', 10)} ${padLeft('分數最大', 10)}`
  );
  console.log('-'.repeat(110));
  for (const s of summaries) {
    const st = s.stats;
    console.log(
      `${padRight(s.profile.label, 16)} ` +
      `${padLeft(`${st.avgSecPerSmash.toFixed(2)}s/個`, 9)} ` +
      `${padLeft(`${st.avgComboHitRatePct.toFixed(1)}%`, 8)} ` +
      `${padLeft(`${st.avgDurationSec.toFixed(1)}s`, 6)} ` +
      `${padLeft(`${st.smashed.median}個`, 8)} ` +
      `${padLeft(`${st.maxCombo.median}/${st.maxCombo.p90}`, 11)} ` +
      `${padLeft(fmtNum(st.score.p10), 10)} ` +
      `${padLeft(fmtNum(st.score.median), 11)} ` +
      `${padLeft(fmtNum(st.score.p90), 10)} ` +
      `${padLeft(fmtNum(st.score.max), 10)}`
    );
  }
  console.log('');

  console.log('【三、建議 Ranks 門檻（7 階）】');
  console.log(`${padRight('階數', 7)} ${padLeft('建議 min', 10)}   設計定位`);
  console.log('-'.repeat(54));
  for (const r of suggestedRanks) {
    console.log(`${padRight(`第 ${r.tier} 階`, 7)} ${padLeft(fmtNum(r.min), 10)}   ${r.role}`);
  }
  console.log('');

  console.log('【四、建議門檻下的各階級落點驗證（%）】');
  const header =
    `${padRight('玩家類型', 16)} ` +
    suggestedRanks.map((r) => padLeft(`R${r.tier}`, 7)).join('') +
    '   目標區間命中';
  console.log(header);
  console.log('-'.repeat(displayWidth(header) + 18));
  for (const row of rankEval) {
    let targetNote = '';
    if (row.id === 'novice') targetNote = `第2-3階: ${row.noviceTargetBandPct}%`;
    if (row.id === 'skilled') targetNote = `第4-5階: ${row.skilledTargetBandPct}% (R7: ${row.topTierPct}%)`;
    if (row.id === 'pro') targetNote = `第6-7階: ${row.proTargetBandPct}% (R7: ${row.topTierPct}%)`;
    console.log(
      `${padRight(row.label, 16)} ` +
      row.pcts.map((p) => padLeft(`${p.toFixed(1)}%`, 7)).join('') +
      `   ${targetNote}`
    );
  }
  console.log('');

  console.log('【五、平衡檢查結論】');
  const nRow = rankEval.find((r) => r.id === 'novice');
  const sRow = rankEval.find((r) => r.id === 'skilled');
  const pRow = rankEval.find((r) => r.id === 'pro');
  const checks = [
    {
      ok: nRow.noviceTargetBandPct >= 75 && nRow.pcts[3] <= 5,
      msg: `新手落在第 2–3 階比例 ${nRow.noviceTargetBandPct}%（誤入第 4 階僅 ${nRow.pcts[3]}%）`,
    },
    {
      ok: sRow.skilledTargetBandPct >= 75 && sRow.topTierPct <= 1.0,
      msg: `熟手落在第 4–5 階比例 ${sRow.skilledTargetBandPct}%（誤摸最高階僅 ${sRow.topTierPct}%）`,
    },
    {
      ok: pRow.topTierPct >= 25 && pRow.topTierPct <= 60,
      msg: `高手摸到最高階第 7 階比例 ${pRow.topTierPct}%（維持頂尖挑戰感）`,
    },
  ];
  for (const c of checks) {
    console.log(`${c.ok ? '[PASS]' : '[WARN]'} ${c.msg}`);
  }

  if (contentRanks) {
    console.log('');
    console.log(`【附錄：偵測到 content.js 內建 ranks（共 ${contentRanks.length} 階），實測落點對照】`);
    const contentEval = evaluateRankDistribution(summaries, contentRanks);
    for (const row of contentEval) {
      const distStr = row.pcts
        .map((p, i) => `R${i + 1}(${fmtNum(contentRanks[i].min)}):${p.toFixed(1)}%`)
        .join(' | ');
      console.log(`- ${row.label}: ${distStr}`);
    }
  }
}

function main() {
  const opts = parseArgs(process.argv.slice(2));
  const summaries = PLAYER_PROFILES.map((profile, i) =>
    summarizeProfile(profile, opts.runs, opts.seed + i * 9973)
  );
  const suggestedRanks = suggestRanks(summaries);
  const rankEval = evaluateRankDistribution(summaries, suggestedRanks);
  const contentRanks = tryLoadContentRanks();

  if (opts.json) {
    console.log(
      JSON.stringify(
        {
          config: CONFIG,
          items: ITEMS,
          runsPerProfile: opts.runs,
          seed: opts.seed,
          summaries: summaries.map((s) => ({
            id: s.profile.id,
            label: s.profile.label,
            stats: s.stats,
          })),
          suggestedRanks,
          rankDistribution: rankEval,
          contentRanksDetected: contentRanks ? contentRanks.length : 0,
        },
        null,
        2
      )
    );
    return;
  }

  printReport(opts, summaries, suggestedRanks, rankEval, contentRanks);
}

main();
