/*!
 * budgetline.js — 세출예산 편성·집행·이월·불용 대장의 셈.
 * 화면(app.js)은 이 파일의 analyze·toCsv·AXES·classifyRow·rowVerdict 만 쓴다. 서버·외부 요청 없음.
 *
 * 근거는 다음이다.
 *  · 「지방재정법」(법률 제22083호, 2026. 10. 20. 시행) 제40조는 예산을 예산총칙·세입세출예산·
 *    계속비·채무부담행위·명시이월비로 정의하고, 제47조는 세출예산에서 정한 목적 외 사용을
 *    금지한다.
 *  · 같은 법 제47조의2는 각 정책사업 간 예산의 이용을 원칙적으로 금지하되 미리 예산으로
 *    지방의회의 의결을 거친 경우에만 허용하고, 기구·직제·정원의 변동으로 생긴 권한 변동은
 *    이체할 수 있으며 그 내역을 분기마다 의회에 제출하도록 한다.
 *  · 같은 법 제49조는 각 정책사업 내의 예산액 범위에서 단위사업 또는 목의 금액을 전용할 수
 *    있게 하면서, 예산에 계상되지 않은 사업·의회가 의결한 취지와 다른 집행·대통령령이 정한
 *    경우에는 전용을 금지한다. 전용 내역은 분기마다 의회에 제출하고 결산서에 금액과 이유를
 *    적어야 한다.
 *  · 같은 법 제50조는 명시이월(미리 지방의회의 의결을 얻은 금액)과 사고이월(회계연도 내
 *    지출원인행위 후 불가피한 미지출, 입찰공고 후 장기 소요, 손실보상비, 경상적 경비 등)을
 *    다음 회계연도로 이월하도록 하고, 계속비는 사업완성 연도까지 차례로 이월한다.
 *  · 결산의 불용액과 순세계잉여금은 집행·이월 뒤 남은 금액으로 계산된다. 이 도구는 대장에
 *    적힌 예산액·집행액·이월액의 산술만 세우고, 그 집행의 적법성이나 성과를 판정하지 않는다.
 *
 * 발주기관의 조례·예규가 다른 값을 두면 그 값이 우선이다. 낮은 점수는 “이 사업은 아직
 * 결산서로 서지 못한다”는 뜻이지, 사업의 성과나 담당자의 평가가 아니다.
 */

export const VERSION = "1.0.0";
export const RULE_DATE = "2026-12-10";

export const AXES = [
  { key: "identify", ko: "편성·식별", en: "Line & identity", max: 10 },
  { key: "basis", ko: "편성 근거", en: "Budget basis", max: 12 },
  { key: "plan", ko: "집행 계획", en: "Spending plan", max: 12 },
  { key: "exec", ko: "집행", en: "Execution", max: 16 },
  { key: "carry", ko: "이월", en: "Carry-over", max: 16 },
  { key: "transfer", ko: "이용·전용", en: "Transfer", max: 12 },
  { key: "settle", ko: "불용·결산", en: "Unused & settlement", max: 12 },
  { key: "open", ko: "공개·점검", en: "Disclosure & check", max: 10 },
];

const COLS = {
  no: ["세부사업번호", "사업번호", "세부사업", "단위사업", "편성목", "budget line", "line no", "no", "id"],
  title: ["사업명", "세부사업명", "단위사업명", "programme", "project", "title", "name"],
  dept: ["부서", "담당부서", "실국", "소관", "department", "dept", "division"],
  account: ["회계", "회계구분", "account", "fund"],
  field: ["분야", "분야·정책사업", "정책사업", "정책사업명", "field", "policy area"],
  budget: ["예산액", "본예산", "예산현액", "budget", "budget amount", "appropriation"],
  basis: ["편성근거", "편성 근거", "사업근거", "basis", "legal basis", "justification"],
  plan: ["집행계획", "집행 계획", "분기배분", "spending plan", "quarterly plan", "plan"],
  obligated: ["지출원인행위", "원인행위액", "지출원인행위액", "obligation", "committed", "obligated"],
  spent: ["집행액", "지출액", "집행", "spent", "expenditure", "executed"],
  transfer: ["전용액", "이용액", "전용·이용액", "전출액", "transfer", "virement", "reallocation"],
  transferType: ["이동구분", "전용·이용", "전용구분", "transfer type", "type of transfer"],
  transferScope: ["정책사업예산액", "정책사업 예산액", "사업예산액", "policy budget", "programme budget"],
  transferReport: ["의회제출", "의회 의결", "의회보고", "transfer report", "council report", "council approval"],
  carry: ["이월액", "이월", "carry-over", "carryover", "carry"],
  carryType: ["이월구분", "이월 구분", "carry type", "type of carry-over"],
  carryReason: ["이월사유", "이월 사유", "carry reason", "reason for carry-over"],
  carryApproval: ["이월의결", "명시이월의결", "의회의결", "carry approval", "carry resolution", "council resolution"],
  unused: ["불용액", "불용", "unused", "unused amount", "lapsed", "unspent"],
  unusedReason: ["불용사유", "불용 사유", "미집행사유", "unused reason", "lapse reason"],
  settle: ["결산명시", "결산 명시", "결산", "settlement", "settlement note"],
  disclosure: ["공개", "예산공개", "budget disclosure", "disclosure", "disclosed", "publication"],
  review: ["자체점검", "점검", "자체 점검", "self-check", "review", "inspection"],
  note: ["비고", "메모", "note", "remark"],
};

const norm = (s) => String(s == null ? "" : s).replace(/\s+/g, " ").trim();
const low = (s) => norm(s).toLowerCase();
const hkey = (s) => low(s).replace(/[\s·・.()\-_/[\]%]/g, "");

const NONE = /^(없음|없|무|미기재|미정|미해당|해당\s*없음|해당없음|비해당|no|none|n|-|—|na|n\/a|not set|not applicable)$/i;

function splitLines(text) {
  return String(text || "").replace(/\r\n?/g, "\n").split("\n").filter((l) => l.trim() !== "");
}

function detectDelim(line) {
  const tabs = (line.match(/\t/g) || []).length;
  const commas = (line.match(/,/g) || []).length;
  return tabs > commas ? "\t" : ",";
}

export function parseCsvLine(line, delim) {
  const out = [];
  let cur = "";
  let quoted = false;
  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (quoted) {
      if (ch === '"' && line[i + 1] === '"') { cur += '"'; i++; }
      else if (ch === '"') quoted = false;
      else cur += ch;
    } else if (ch === '"') quoted = true;
    else if (ch === delim) { out.push(cur); cur = ""; }
    else cur += ch;
  }
  out.push(cur);
  return out.map((v) => v.trim());
}

function mapHeader(header) {
  const keys = header.map(hkey);
  const map = {};
  const used = new Set();
  for (const [field, aliases] of Object.entries(COLS)) {
    const idx = keys.findIndex((h, i) => !used.has(i) && aliases.some((a) => hkey(a) === h));
    if (idx >= 0) { map[field] = idx; used.add(idx); }
  }
  return map;
}

export function parseTable(text) {
  const lines = splitLines(text);
  if (!lines.length) return { ok: false, error: "empty" };
  const delim = detectDelim(lines[0]);
  const header = parseCsvLine(lines[0], delim);
  const map = mapHeader(header);
  if (map.no === undefined && map.title === undefined) return { ok: false, error: "header" };
  const fields = Object.keys(COLS);
  const rows = [];
  for (let i = 1; i < lines.length; i++) {
    const cells = parseCsvLine(lines[i], delim);
    if (cells.every((c) => c === "")) continue;
    const rec = { i: rows.length + 1, line: i + 1 };
    for (const f of fields) rec[`${f}Raw`] = map[f] === undefined ? "" : norm(cells[map[f]]);
    rows.push(rec);
  }
  if (!rows.length) return { ok: false, error: "empty" };
  return { ok: true, header, map, rows, delim };
}

/* ── 값 해석 ─────────────────────────────────────────── */
export function parseMoney(raw) {
  const s = norm(raw).replace(/,/g, "");
  if (!s || NONE.test(low(s))) return null;
  const units = { "억": 1e8, "천만": 1e7, "백만": 1e6, "만": 1e4, "천": 1e3 };
  const re = /(\d+(?:\.\d+)?)\s*(억|천만|백만|만|천)?/g;
  let total = 0;
  let found = false;
  let m;
  while ((m = re.exec(s)) !== null) {
    const n = Number(m[1]);
    const u = m[2];
    if (u) { total += n * units[u]; found = true; }
    else if (!found && total === 0) total = n;
    else if (n) total += n;
  }
  if (!Number.isFinite(total) || (total === 0 && !/0/.test(s))) return null;
  return total;
}

/* 이월 구분 — 명시 / 사고 / 계속비 / 없음. */
export function parseCarryType(raw) {
  const s = norm(raw);
  if (!s || NONE.test(low(s)) || /^(없|해당\s*없)/.test(s)) return "none";
  if (/(명시|明白|explicit|stated|deliberate)/i.test(s)) return "explicit";
  if (/(사고|accident|contingent|unforeseen)/i.test(s)) return "accident";
  if (/(계속비|continuing|multi-?year)/i.test(s)) return "continuing";
  return "unknown";
}

/* 이동 구분 — 전용 / 이용 / 이체 / 없음. */
export function parseTransferType(raw) {
  const s = norm(raw);
  if (!s || NONE.test(low(s)) || /^(없|해당\s*없)/.test(s)) return "none";
  if (/(전용|virement|reallocation within)/i.test(s)) return "virement";
  if (/(이용|inter-?programme|use across)/i.test(s)) return "use";
  if (/(이체|transfer of function|reorgani)/i.test(s)) return "transfer";
  return "unknown";
}

/* 사고이월 사유 — 법 제50조 제2항의 네 가지. */
export function parseAccidentGround(raw) {
  const s = norm(raw);
  if (!s || NONE.test(low(s))) return "none";
  if (/(지출원인행위|원인행위|obligat|committed)/i.test(s)) return "committed";
  if (/(입찰공고|공고|장기|bid|tender|long)/i.test(s)) return "bidding";
  if (/(손실보상|보상|compensation|loss)/i.test(s)) return "compensation";
  if (/(경상|routine|recurring)/i.test(s)) return "routine";
  return "unknown";
}

export function parseFlag(raw) {
  const s = norm(raw);
  if (!s || /^[—\-–]$/.test(s)) return "none";
  if (/(없|미비|미작성|미공개|미확인|미실시|미제출|미이행|미기재|아니|안\s*됨|^no$|none|^not|false|pending|계획|not\s+(held|kept|written|recorded|disclosed|reported))/i.test(s)) return "no";
  if (/(일부|부분|partial)/i.test(s)) return "partial";
  if (/(있|작성|공개|실시|완료|확인|제출|의결|^예$|됨|^yes|true|done|complete|kept|held|yes|written|recorded|disclosed|reported|approved|resolved|resolution|기재)/i.test(s)) return "yes";
  return "unknown";
}

export function hasText(raw) {
  const s = norm(raw);
  return !!s && !NONE.test(low(s));
}

const round1 = (v) => Math.round(v * 10) / 10;

/* ── 행의 성격 ───────────────────────────────────────── */
export function classifyRow(row, ledger = null) {
  const budget = parseMoney(row.budgetRaw);
  const spent = parseMoney(row.spentRaw);
  const obligated = parseMoney(row.obligatedRaw);
  const transfer = parseMoney(row.transferRaw);
  const scope = parseMoney(row.transferScopeRaw);
  const carry = parseMoney(row.carryRaw);
  const unused = parseMoney(row.unusedRaw);
  const carryType = parseCarryType(row.carryTypeRaw);
  const transferType = parseTransferType(row.transferTypeRaw);
  const ground = parseAccidentGround(row.carryReasonRaw);
  const carryApproval = parseFlag(row.carryApprovalRaw);
  const transferReport = parseFlag(row.transferReportRaw);
  const disclosure = parseFlag(row.disclosureRaw);
  const review = parseFlag(row.reviewRaw);
  const settle = parseFlag(row.settleRaw);

  const execRate = budget ? (spent === null ? null : (spent / budget) * 100) : null;
  const residual = budget === null ? null : budget - (spent || 0);
  const calcUnused = budget === null ? null : budget - (spent || 0) - (carry || 0);
  const overSpend = budget !== null && ((obligated !== null && obligated > budget) || (spent !== null && spent > budget));
  const spentOverObligation = obligated !== null && spent !== null && spent > obligated;
  const carryOver = budget !== null && carry !== null && carry > budget - (spent || 0);
  const transferOver = scope !== null && transfer !== null && transfer > scope;
  const unusedMismatch = unused !== null && calcUnused !== null && Math.abs(unused - calcUnused) > 0.5;
  const no = norm(row.noRaw).toUpperCase();
  return {
    budget, spent, obligated, transfer, scope, carry, unused, carryType, transferType, ground,
    carryApproval, transferReport, disclosure, review, settle, execRate, residual, calcUnused,
    overSpend, spentOverObligation, carryOver, transferOver, unusedMismatch,
    hasNo: hasText(row.noRaw),
    hasTitle: hasText(row.titleRaw),
    hasDept: hasText(row.deptRaw),
    hasAccount: hasText(row.accountRaw),
    hasField: hasText(row.fieldRaw),
    hasBudget: budget !== null,
    hasBasis: hasText(row.basisRaw),
    hasPlan: hasText(row.planRaw),
    hasSpent: spent !== null,
    hasObligated: obligated !== null,
    hasTransfer: transfer !== null,
    hasTransferType: transferType !== "none" && transferType !== "unknown",
    hasScope: scope !== null,
    hasCarry: carry !== null,
    hasCarryType: carryType !== "none" && carryType !== "unknown",
    hasCarryReason: hasText(row.carryReasonRaw),
    hasUnused: unused !== null,
    hasUnusedReason: hasText(row.unusedReasonRaw),
    hasNote: hasText(row.noteRaw),
    carryNeeded: carry !== null && carry > 0,
    transferNeeded: transfer !== null && transfer > 0,
    unusedNeeded: calcUnused !== null && calcUnused > 0,
    dupNo: !!no && !!ledger && ledger.get(no) > 1,
  };
}

/* ── 점수 ─────────────────────────────────────────────── */
export function gradeOf(score) {
  if (score >= 95) return "A+";
  if (score >= 85) return "A";
  if (score >= 75) return "B";
  if (score >= 60) return "C";
  return "D";
}

export function bandOf(score, blocked = false) {
  if (blocked) return "blocked";
  if (score >= 90) return "ready";
  if (score >= 70) return "partial";
  return "poor";
}

export function analyze(text) {
  const table = parseTable(text);
  if (!table.ok) return { ok: false, error: table.error };
  const rows = table.rows;
  const noCount = new Map();
  for (const r of rows) {
    const k = norm(r.noRaw).toUpperCase();
    if (k) noCount.set(k, (noCount.get(k) || 0) + 1);
  }

  const findings = [];
  const add = (code, severity, row, data = {}) => {
    let f = findings.find((x) => x.code === code);
    if (!f) { f = { code, severity, rows: [], data: {} }; findings.push(f); }
    if (row != null && !f.rows.includes(row)) f.rows.push(row);
    for (const [k, v] of Object.entries(data)) {
      if (Array.isArray(v)) f.data[k] = [...new Set([...(f.data[k] || []), ...v])];
      else if (typeof v === "number") f.data[k] = Math.max(v, f.data[k] || 0);
      else if (f.data[k] === undefined) f.data[k] = v;
    }
    const rank = { high: 3, med: 2, low: 1 };
    if (rank[severity] > rank[f.severity]) f.severity = severity;
  };

  const flags = Object.fromEntries(AXES.map((a) => [a.key, new Set()]));
  const flag = (axis, row) => flags[axis].add(row);

  for (const r of rows) {
    const c = classifyRow(r, noCount);

    /* 1 — 편성·식별 */
    if (!c.hasNo) { flag("identify", r.i); add("no_missing", "high", r.i, { sample: r.titleRaw || `#${r.i}` }); }
    if (!c.hasTitle) { flag("identify", r.i); add("title_missing", "high", r.i, { sample: r.noRaw || `#${r.i}` }); }
    if (!c.hasDept) { flag("identify", r.i); add("dept_missing", "high", r.i, { sample: r.titleRaw }); }
    if (!c.hasAccount) { flag("identify", r.i); add("account_missing", "med", r.i, { sample: r.titleRaw }); }
    if (!c.hasField) { flag("identify", r.i); add("field_missing", "med", r.i, { sample: r.titleRaw }); }
    if (!c.hasBudget) { flag("identify", r.i); add("budget_missing", "high", r.i, { sample: r.titleRaw }); }
    if (c.dupNo) { flag("identify", r.i); add("dup_no", "high", r.i, { sample: r.noRaw }); }

    /* 2 — 편성 근거 */
    if (!c.hasBasis) { flag("basis", r.i); add("basis_missing", "high", r.i, { sample: r.titleRaw }); }
    else if (/(성립전|supplementary|provisional)/i.test(r.basisRaw) && !/(의회|의결|council|resolution)/i.test(r.basisRaw)) {
      flag("basis", r.i); add("supplementary_no_council", "high", r.i, { sample: r.titleRaw });
    }
    if (/(신규|new\s+(programme|project|scheme)|newly)/i.test(r.basisRaw) && !c.hasPlan) { flag("basis", r.i); add("new_no_plan", "med", r.i, { sample: r.titleRaw }); }

    /* 3 — 집행 계획 */
    if (!c.hasPlan) { flag("plan", r.i); add("plan_missing", "med", r.i, { sample: r.titleRaw }); }
    else if (/(미수립|수립\s*전|없|not established|not set)/i.test(r.planRaw)) { flag("plan", r.i); add("plan_not_ready", "high", r.i, { sample: r.titleRaw }); }

    /* 4 — 집행 */
    if (!c.hasSpent) { flag("exec", r.i); add("spent_missing", "high", r.i, { sample: r.titleRaw }); }
    if (c.overSpend) { flag("exec", r.i); add("over_budget", "high", r.i, { sample: r.titleRaw, spend: c.spent, obligated: c.obligated }); }
    else if (!c.hasObligated) { flag("exec", r.i); add("obligation_missing", "med", r.i, { sample: r.titleRaw }); }
    else if (c.spentOverObligation) { flag("exec", r.i); add("spend_over_obligation", "med", r.i, { sample: r.titleRaw, spend: c.spent, obligated: c.obligated }); }
    if (c.budget !== null && c.spent === 0 && !c.hasUnusedReason && !(c.carry > 0)) { flag("exec", r.i); add("exec_zero", "med", r.i, { sample: r.titleRaw }); }
    if (c.execRate !== null && c.execRate < 50 && c.hasBudget && !c.hasUnusedReason && !(c.carry > 0)) { flag("exec", r.i); add("exec_low", "low", r.i, { sample: r.titleRaw, rate: c.execRate }); }

    /* 5 — 이월 */
    if (c.carryNeeded && !c.hasCarryType) { flag("carry", r.i); add("carry_type_missing", "high", r.i, { sample: r.titleRaw, amount: c.carry }); }
    if (c.carryNeeded && !c.hasCarryReason) { flag("carry", r.i); add("carry_reason_missing", "high", r.i, { sample: r.titleRaw }); }
    if (c.carryType === "explicit" && c.carryApproval !== "yes") { flag("carry", r.i); add("explicit_no_council", "high", r.i, { sample: r.titleRaw }); }
    if (c.carryType === "accident" && c.hasCarryReason && c.ground === "unknown") { flag("carry", r.i); add("accident_ground_weak", "low", r.i, { sample: r.titleRaw }); }
    if (c.carryOver) { flag("carry", r.i); add("carry_over_residual", "high", r.i, { sample: r.titleRaw, amount: c.carry }); }

    /* 6 — 이용·전용 */
    if (c.transferNeeded && !c.hasTransferType) { flag("transfer", r.i); add("transfer_type_missing", "high", r.i, { sample: r.titleRaw, amount: c.transfer }); }
    if (c.transferNeeded && c.transferType === "use" && c.transferReport !== "yes") { flag("transfer", r.i); add("use_no_council", "high", r.i, { sample: r.titleRaw }); }
    if (c.transferNeeded && c.transferType === "virement" && c.transferReport !== "yes") { flag("transfer", r.i); add("virement_no_report", "med", r.i, { sample: r.titleRaw }); }
    if (c.transferOver) { flag("transfer", r.i); add("transfer_over_scope", "high", r.i, { sample: r.titleRaw, amount: c.transfer }); }
    if (c.transferNeeded && c.transferType === "virement" && !c.hasScope) { flag("transfer", r.i); add("scope_missing", "med", r.i, { sample: r.titleRaw }); }

    /* 7 — 불용·결산 */
    if (c.unusedNeeded && !c.hasUnusedReason) { flag("settle", r.i); add("unused_no_reason", "med", r.i, { sample: r.titleRaw, amount: c.calcUnused }); }
    if (c.unusedMismatch) { flag("settle", r.i); add("unused_mismatch", "med", r.i, { sample: r.titleRaw, stated: c.unused, calc: c.calcUnused }); }
    if (c.settle !== "yes") { flag("settle", r.i); add("settlement_missing", "med", r.i, { sample: r.titleRaw }); }

    /* 8 — 공개·점검 */
    if (c.disclosure !== "yes") { flag("open", r.i); add("disclosure_missing", "med", r.i, { sample: r.titleRaw }); }
    if (c.review !== "yes") { flag("open", r.i); add("review_missing", "low", r.i, { sample: r.titleRaw }); }
  }

  /* 축 점수 — 그 신호에 걸린 행의 비율만큼 잃는다. */
  const axes = {};
  for (const a of AXES) {
    const ratio = rows.length > 0 ? Math.min(1, flags[a.key].size / rows.length) : 0;
    axes[a.key] = round1(a.max * (1 - ratio));
  }
  const score = round1(AXES.reduce((s, a) => s + axes[a.key], 0));

  /* 행별 점수 */
  const rowScore = [];
  for (const r of rows) {
    const c = classifyRow(r, noCount);
    let lost = 0;
    if (!c.hasNo) lost += 7;
    if (!c.hasTitle) lost += 7;
    if (!c.hasDept) lost += 5;
    if (!c.hasAccount) lost += 2;
    if (!c.hasField) lost += 2;
    if (!c.hasBudget) lost += 8;
    if (c.dupNo) lost += 4;
    if (!c.hasBasis) lost += 8;
    else if (/(성립전|supplementary|provisional)/i.test(r.basisRaw) && !/(의회|의결|council|resolution)/i.test(r.basisRaw)) lost += 5;
    if (!c.hasPlan) lost += 5;
    else if (/(미수립|수립\s*전|not established|not set)/i.test(r.planRaw)) lost += 6;
    if (!c.hasSpent) lost += 7;
    if (c.overSpend) lost += 9;
    else if (!c.hasObligated) lost += 3;
    else if (c.spentOverObligation) lost += 3;
    if (c.budget !== null && c.spent === 0 && !c.hasUnusedReason && !(c.carry > 0)) lost += 4;
    else if (c.execRate !== null && c.execRate < 50 && !c.hasUnusedReason && !(c.carry > 0)) lost += 2;
    if (c.carryNeeded && !c.hasCarryType) lost += 6;
    if (c.carryNeeded && !c.hasCarryReason) lost += 4;
    if (c.carryType === "explicit" && c.carryApproval !== "yes") lost += 6;
    if (c.carryType === "accident" && c.hasCarryReason && c.ground === "unknown") lost += 1;
    if (c.carryOver) lost += 7;
    if (c.transferNeeded && !c.hasTransferType) lost += 5;
    if (c.transferNeeded && c.transferType === "use" && c.transferReport !== "yes") lost += 5;
    if (c.transferNeeded && c.transferType === "virement" && c.transferReport !== "yes") lost += 3;
    if (c.transferOver) lost += 6;
    if (c.transferNeeded && c.transferType === "virement" && !c.hasScope) lost += 2;
    if (c.unusedNeeded && !c.hasUnusedReason) lost += 4;
    if (c.unusedMismatch) lost += 4;
    if (c.settle !== "yes") lost += 3;
    if (c.disclosure !== "yes") lost += 3;
    if (c.review !== "yes") lost += 2;
    rowScore.push({
      i: r.i,
      title: r.titleRaw || r.noRaw || `#${r.i}`,
      score: Math.max(0, round1(100 - lost)),
      lost: round1(lost),
      execRate: c.execRate === null ? null : round1(c.execRate),
      carry: c.carry,
    });
  }

  const counts = { high: 0, med: 0, low: 0 };
  for (const f of findings) counts[f.severity]++;

  const blockedRows = rows.filter((r) => {
    const c = classifyRow(r, noCount);
    return c.overSpend || c.carryOver || c.transferOver || (c.carryType === "explicit" && c.carryApproval !== "yes");
  }).length;

  const stats = {
    rows: rows.length,
    lines: noCount.size || rows.length,
    blocked: blockedRows,
    overSpend: rows.filter((r) => classifyRow(r, noCount).overSpend).length,
    carryRows: rows.filter((r) => classifyRow(r, noCount).carryNeeded).length,
    carryNoReason: rows.filter((r) => { const c = classifyRow(r, noCount); return c.carryNeeded && (!c.hasCarryType || !c.hasCarryReason); }).length,
    transferRows: rows.filter((r) => classifyRow(r, noCount).transferNeeded).length,
    unusedRows: rows.filter((r) => classifyRow(r, noCount).unusedNeeded).length,
    unusedNoReason: rows.filter((r) => { const c = classifyRow(r, noCount); return c.unusedNeeded && !c.hasUnusedReason; }).length,
    lowExec: rows.filter((r) => { const c = classifyRow(r, noCount); return c.execRate !== null && c.execRate < 50; }).length,
    findings: findings.length,
    highCount: counts.high,
    medCount: counts.med,
    lowCount: counts.low,
    worst: rowScore.slice().sort((x, y) => x.score - y.score)[0] || null,
    best: rowScore.slice().sort((x, y) => y.score - x.score)[0] || null,
    avgRow: round1(rowScore.reduce((s, x) => s + x.score, 0) / Math.max(1, rowScore.length)),
    totalBudget: rows.reduce((s, r) => s + (parseMoney(r.budgetRaw) || 0), 0),
    totalSpent: rows.reduce((s, r) => s + (parseMoney(r.spentRaw) || 0), 0),
    totalCarry: rows.reduce((s, r) => s + (parseMoney(r.carryRaw) || 0), 0),
  };

  const order = { high: 0, med: 1, low: 2 };
  findings.sort((a, b) => order[a.severity] - order[b.severity]);

  return {
    ok: true, score, grade: gradeOf(score), band: bandOf(score, blockedRows > 0), axes, findings,
    rows, rowScore, stats, ruleDate: RULE_DATE, version: VERSION,
  };
}

export function rowVerdict(row, ledger = null) {
  const c = classifyRow(row, ledger);
  if (!c.hasNo || !c.hasTitle || !c.hasDept || !c.hasBudget) return "identity";
  if (c.overSpend) return "overspend";
  if (!c.hasBasis) return "basis";
  if (/(성립전|supplementary|provisional)/i.test(row.basisRaw) && !/(의회|의결|council|resolution)/i.test(row.basisRaw)) return "basis";
  if (c.carryOver) return "carry";
  if (c.carryType === "explicit" && c.carryApproval !== "yes") return "carry";
  if (c.carryNeeded && (!c.hasCarryType || !c.hasCarryReason)) return "carry";
  if (c.carryType === "accident" && c.hasCarryReason && c.ground === "unknown") return "carry";
  if (c.transferOver) return "transfer";
  if (c.transferNeeded && !c.hasTransferType) return "transfer";
  if (c.transferNeeded && c.transferType === "use" && c.transferReport !== "yes") return "transfer";
  if (!c.hasPlan || /(미수립|수립\s*전|not established|not set)/i.test(row.planRaw)) return "plan";
  if (!c.hasSpent) return "exec";
  if (c.unusedMismatch) return "unused";
  if (c.unusedNeeded && !c.hasUnusedReason) return "unused";
  if (c.settle !== "yes") return "settlement";
  if (c.disclosure !== "yes") return "disclosure";
  if (c.review !== "yes") return "check";
  return "clear";
}

export function toCsv(r, lang = "ko") {
  const en = lang === "en";
  const head = en
    ? ["Row", "Line no", "Programme", "Department", "Account", "Policy area", "Budget", "Basis", "Spending plan", "Obligated", "Spent", "Transfer", "Transfer type", "Policy budget", "Council report", "Carry-over", "Carry type", "Carry reason", "Carry resolution", "Unused", "Unused reason", "Settlement", "Disclosure", "Self-check", "Note", "Verdict", "Exec rate %", "Row score"]
    : ["행", "세부사업번호", "사업명", "부서", "회계", "분야·정책사업", "예산액", "편성근거", "집행계획", "지출원인행위", "집행액", "전용·이용액", "이동구분", "정책사업예산액", "의회제출", "이월액", "이월구분", "이월사유", "이월의결", "불용액", "불용사유", "결산명시", "공개", "자체점검", "비고", "판정", "집행률", "행 점수"];
  const vmap = en
    ? { identity: "line or budget missing", overspend: "spending over budget", basis: "no budget basis", carry: "carry-over defect", transfer: "transfer defect", plan: "no spending plan", exec: "execution missing", unused: "unused amount not explained", settlement: "settlement note missing", disclosure: "not disclosed", check: "no self-check", clear: "clear" }
    : { identity: "편성·식별 없음", overspend: "예산 초과 집행", basis: "편성 근거 없음", carry: "이월 요건 미비", transfer: "이용·전용 요건 미비", plan: "집행 계획 없음", exec: "집행 기록 없음", unused: "불용 사유 없음", settlement: "결산 명시 없음", disclosure: "공개 안 됨", check: "자체 점검 없음", clear: "정상" };
  const counts = new Map();
  for (const row of r.rows) {
    const k = norm(row.noRaw).toUpperCase();
    if (k) counts.set(k, (counts.get(k) || 0) + 1);
  }
  const lines = [head.join(",")];
  for (const row of r.rows) {
    const rs = r.rowScore.find((x) => x.i === row.i) || { score: 0, execRate: null };
    const cells = [
      String(row.i), row.noRaw, row.titleRaw, row.deptRaw, row.accountRaw, row.fieldRaw,
      row.budgetRaw, row.basisRaw, row.planRaw, row.obligatedRaw, row.spentRaw, row.transferRaw,
      row.transferTypeRaw, row.transferScopeRaw, row.transferReportRaw, row.carryRaw,
      row.carryTypeRaw, row.carryReasonRaw, row.carryApprovalRaw, row.unusedRaw, row.unusedReasonRaw,
      row.settleRaw, row.disclosureRaw, row.reviewRaw, row.noteRaw,
      vmap[rowVerdict(row, counts)] || "", rs.execRate === null ? "" : rs.execRate.toFixed(1), rs.score.toFixed(1),
    ];
    lines.push(cells.map((c) => (/[",\n]/.test(String(c)) ? `"${String(c).replace(/"/g, '""')}"` : String(c))).join(","));
  }
  return lines.join("\n") + "\n";
}
