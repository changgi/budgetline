/*!
 * app.js — Budgetline 화면. 셈은 budgetline.js, 이 파일은 입력·그리기·내보내기만 한다.
 */
import { analyze, toCsv, AXES, classifyRow, rowVerdict } from "./budgetline.js";
import { sample } from "../data/samples.js";

const $ = (s) => document.querySelector(s);
const $$ = (s) => [...document.querySelectorAll(s)];
const EN = document.documentElement.lang === "en";
const NF = new Intl.NumberFormat(EN ? "en-US" : "ko-KR");
const pl = (n, one, many) => `${NF.format(n)} ${n === 1 ? one : many}`;
const rw = (n) => pl(n, "row", "rows");

let state = null;
let filter = "all";
let codeFilter = "all";

const d1 = (v) => Number(v).toFixed(1);
const clip = (s, n) => {
  const t = String(s || "");
  return t.length > n ? t.slice(0, n) + "…" : t;
};
const won = (v) => (v === null || v === undefined ? "—" : EN ? `KRW ${NF.format(Math.round(v))}` : `${NF.format(Math.round(v))}원`);

const T = {
  ko: {
    ready: (s) => `사업 ${NF.format(s.stats.rows)}건 · 예산 초과 ${NF.format(s.stats.overSpend)} · 이월 요건 미비 ${NF.format(s.stats.carryNoReason)} · 불용 사유 없음 ${NF.format(s.stats.unusedNoReason)} · 기준 ${s.ruleDate}`,
    empty: "세출예산 편성·집행 대장을 기다리는 중입니다.",
    noDoc: "판정할 대장이 없습니다.",
    badHeader: "머리글에서 세부사업번호(또는 사업명) 열을 찾지 못했습니다. 첫 줄에 열 이름을 적어 주세요.",
    emptyTable: "대장에 읽을 행이 없습니다.",
    scoreNote: (v) => `규칙 ${v} · 신호 8`,
    axesNote: (p) => `${p} / 8 신호`,
    sev: { high: "높음", med: "보통", low: "낮음" },
    noFindings: "지적한 자리가 없습니다. 남은 것은 결산서와 집행 점검 기록을 확정하는 몫입니다.",
    axes: AXES.reduce((o, s) => ({ ...o, [s.key]: s.ko }), {}),
    code: {
      no_missing: { title: (d) => `세부사업번호가 없는 행 ${NF.format(d.n)}건`, text: () => `번호가 없으면 결산서·예산서·감리 자료에서 이 사업을 가리킬 수 없습니다. 세부사업번호나 편성목 코드를 적으세요.` },
      title_missing: { title: (d) => `사업명이 없는 행 ${NF.format(d.n)}건`, text: (d) => `${d.sample ? (d.n > 1 ? `“${d.sample}” 등 ` : `“${d.sample}” `) : ""}무슨 사업인지 적혀 있지 않습니다. 예산서의 세부사업명을 그대로 적으세요.` },
      dept_missing: { title: (d) => `부서가 없는 행 ${NF.format(d.n)}건`, text: (d) => `${d.sample ? (d.n > 1 ? `“${d.sample}” 등 ` : `“${d.sample}” `) : ""}어느 부서의 사업인지 없으면 집행 책임의 소재를 밝힐 수 없습니다.` },
      account_missing: { title: (d) => `회계 구분이 없는 행 ${NF.format(d.n)}건`, text: () => `일반회계인지 특별회계인지 없으면 예산 한도와 결산 체계를 확인할 수 없습니다.` },
      field_missing: { title: (d) => `분야·정책사업이 없는 행 ${NF.format(d.n)}건`, text: () => `정책사업이 없으면 전용의 범위(정책사업 내)를 가늠할 수 없습니다.` },
      budget_missing: { title: (d) => `예산액이 없는 행 ${NF.format(d.n)}건`, text: () => `예산액이 없으면 집행률·이월·불용을 계산할 수 없습니다.` },
      dup_no: { title: (d) => `같은 세부사업번호가 두 번 이상 ${NF.format(d.n)}행`, text: (d) => `“${d.sample || "—"}” 번호가 여러 행에 있습니다. 목별로 나눠 적은 것인지 확인하세요.` },
      basis_missing: { title: (d) => `편성 근거가 없는 행 ${NF.format(d.n)}건`, text: (d) => `${d.sample ? (d.n > 1 ? `“${d.sample}” 등 ` : `“${d.sample}” `) : ""}법정 의무·계속사업·신규사업 가운데 무엇인지 없습니다. 조례·법령 조문이나 계속사업 근거를 적으세요.` },
      supplementary_no_council: { title: (d) => `성립전예산인데 의회 의결이 없는 행 ${NF.format(d.n)}건`, text: (d) => `“${d.sample || "—"}” — 예산 성립 전 지출은 지방의회의 의결을 거쳐야 합니다. 의결 시기와 근거를 함께 적으세요.` },
      new_no_plan: { title: (d) => `신규사업인데 집행 계획이 없는 행 ${NF.format(d.n)}건`, text: () => `신규사업은 분기 배분과 집행 시기를 먼저 정해야 합니다.` },
      plan_missing: { title: (d) => `집행 계획이 없는 행 ${NF.format(d.n)}건`, text: () => `분기별 배분이 없으면 연말 몰아 쓰기와 불용을 미리 볼 수 없습니다.` },
      plan_not_ready: { title: (d) => `집행 계획이 미수립인 행 ${NF.format(d.n)}건`, text: (d) => `“${d.sample || "—"}” — 집행 계획이 수립되지 않았습니다. 월별·분기별 집행 시기를 정하세요.` },
      spent_missing: { title: (d) => `집행액이 없는 행 ${NF.format(d.n)}건`, text: () => `집행액이 없으면 집행률과 불용을 계산할 수 없습니다.` },
      over_budget: { title: (d) => `예산을 넘겨 지출원인행위를 한 행 ${NF.format(d.n)}건`, text: (d) => `“${d.sample || "—"}” — 원인행위나 지출이 예산액을 넘었습니다. 예산의 이용·전용이나 추가경정 없이는 집행할 수 없습니다.` },
      obligation_missing: { title: (d) => `지출원인행위 기록이 없는 행 ${NF.format(d.n)}건`, text: () => `계약·구매 등 원인행위 없이 지출만 적혀 있습니다. 원인행위액을 함께 적으세요.` },
      spend_over_obligation: { title: (d) => `지출이 지출원인행위를 넘은 행 ${NF.format(d.n)}건`, text: (d) => `“${d.sample || "—"}” — 원인행위액보다 지출액이 큽니다. 추가 원인행위나 정산 근거를 확인하세요.` },
      exec_zero: { title: (d) => `집행도 원인행위도 없는 행 ${NF.format(d.n)}건`, text: (d) => `“${d.sample || "—"}” — 예산은 있는데 집행이 없고 사유도 없습니다. 집행 계획을 세우거나 불용 사유를 남기세요.` },
      exec_low: { title: (d) => `집행률이 50%에 못 미치는데 사유가 없는 행 ${NF.format(d.n)}건`, text: (d) => `“${d.sample || "—"}” — 집행률 ${d.rate === undefined ? "" : `${d1(d.rate)}%`}입니다. 집행이 늦은 이유나 불용 사유를 적으세요.` },
      carry_type_missing: { title: (d) => `이월액이 있는데 이월 구분이 없는 행 ${NF.format(d.n)}건`, text: (d) => `“${d.sample || "—"}” — ${d.amount === undefined ? "" : `${won(d.amount)} `}을 이월한다고 적혔는데 명시·사고·계속비 가운데 무엇인지 없습니다.` },
      carry_reason_missing: { title: (d) => `이월액이 있는데 이월 사유가 없는 행 ${NF.format(d.n)}건`, text: () => `이월은 사유가 있어야 합니다. 명시이월은 예산에 취지를 밝혀 의회 의결을, 사고이월은 지출원인행위 후 미지출·입찰공고 후 장기 소요·손실보상비·경상적 경비 가운데 하나를 적습니다.` },
      explicit_no_council: { title: (d) => `명시이월인데 의회 의결이 없는 행 ${NF.format(d.n)}건`, text: (d) => `“${d.sample || "—"}” — 명시이월은 미리 지방의회의 의결을 얻어야 합니다.` },
      carry_over_residual: { title: (d) => `이월액이 잔액을 넘는 행 ${NF.format(d.n)}건`, text: (d) => `“${d.sample || "—"}” — 이월액 ${d.amount === undefined ? "" : `${won(d.amount)} `}이 예산에서 집행을 뺀 잔액보다 큽니다.` },
      accident_ground_weak: { title: (d) => `사고이월 사유가 법정 사유에 닿지 않는 행 ${NF.format(d.n)}건`, text: (d) => `“${d.sample || "—"}” — 사고이월은 지출원인행위 후 불가피한 미지출, 입찰공고 후 장기 소요, 손실보상비, 경상적 경비 가운데 하나여야 합니다. 사유를 구체적으로 적으세요.` },
      transfer_type_missing: { title: (d) => `전용·이용액이 있는데 구분이 없는 행 ${NF.format(d.n)}건`, text: () => `전용(정책사업 내 단위사업·목)인지 이용(정책사업 간)인지 없으면 요건을 가릴 수 없습니다.` },
      use_no_council: { title: (d) => `정책사업 간 이용인데 의회 의결이 없는 행 ${NF.format(d.n)}건`, text: (d) => `“${d.sample || "—"}” — 각 정책사업 간 예산의 이용은 미리 예산으로 지방의회의 의결을 거쳐야 합니다.` },
      virement_no_report: { title: (d) => `전용 내역을 의회에 제출하지 않은 행 ${NF.format(d.n)}건`, text: (d) => `“${d.sample || "—"}” — 전용은 분기마다 의회에 제출하고 결산서에 금액과 이유를 적어야 합니다.` },
      transfer_over_scope: { title: (d) => `전용액이 정책사업 예산액을 넘는 행 ${NF.format(d.n)}건`, text: (d) => `“${d.sample || "—"}” — 전용은 각 정책사업 내의 예산액 범위에서만 할 수 있습니다.` },
      scope_missing: { title: (d) => `정책사업 예산액이 없는 행 ${NF.format(d.n)}건`, text: () => `전용의 한도를 확인하려면 정책사업 예산액이 필요합니다.` },
      unused_no_reason: { title: (d) => `불용액이 있는데 사유가 없는 행 ${NF.format(d.n)}건`, text: (d) => `“${d.sample || "—"}” — 계산상 ${d.amount === undefined ? "" : `${won(d.amount)} `}이 남습니다. 사업 지연·집행 불가·계약 미체결처럼 이유를 적으세요.` },
      unused_mismatch: { title: (d) => `적힌 불용액과 계산이 다른 행 ${NF.format(d.n)}건`, text: (d) => `“${d.sample || "—"}” — 적힌 ${d.stated === undefined ? "" : won(d.stated)}과 계산 ${d.calc === undefined ? "" : won(d.calc)}이 다릅니다. 이월·집행과 다시 맞춰 보세요.` },
      settlement_missing: { title: (d) => `결산서 명시가 없는 행 ${NF.format(d.n)}건`, text: () => `전용·이월·불용은 결산서에 금액과 이유를 적어야 합니다.` },
      disclosure_missing: { title: (d) => `예산 공개 기록이 없는 행 ${NF.format(d.n)}건`, text: () => `예산·결산 공개는 투명성의 기본입니다. 공개 시기와 방법을 적으세요.` },
      review_missing: { title: (d) => `자체 점검 기록이 없는 행 ${NF.format(d.n)}건`, text: () => `집행 점검이나 자체 감사 기록이 없습니다.` },
    },
    fixLost: (v) => `−${d1(v)}점`,
    fixEmpty: "잃은 점수가 없습니다. 남은 것은 결산서와 집행 점검 기록을 확정하는 몫입니다.",
    fixNote: (n) => `${NF.format(n)}건 확인`,
    next: {
      identify: "세부사업번호·사업명·부서·회계·분야·예산액을 행마다 채웁니다. 예산서와 금액이 맞는지 먼저 확인하세요.",
      basis: "법정 의무·계속사업·신규사업 근거를 적고, 성립전예산이면 의결 시기를 함께 남깁니다.",
      plan: "분기별 집행 배분을 적습니다. 신규사업과 미수립 사업부터 세우세요.",
      exec: "지출원인행위액과 집행액을 예산액과 맞춥니다. 원인행위가 예산을 넘지 않았는지, 지출이 원인행위를 넘지 않았는지 확인합니다.",
      carry: "이월액이 있으면 명시·사고·계속비를 가리고 사유를 적습니다. 명시이월은 의회 의결을, 사고이월은 법정 사유를 확인하세요.",
      transfer: "전용인지 이용인지 가리고, 정책사업 예산액 안인지, 의회 의결·분기 제출이 있는지 확인합니다.",
      settle: "계산한 불용액과 적힌 불용액을 맞추고 사유를 적습니다. 결산서 명시를 확인하세요.",
      open: "예산·결산 공개와 자체 점검 기록을 남깁니다.",
    },
    report: (r) => [
      `세부사업 ${NF.format(r.stats.rows)}건(예산 합계 ${won(r.stats.totalBudget)})을 편성·식별, 편성 근거, 집행 계획, 집행, 이월, 이용·전용, 불용·결산, 공개·점검의 여덟 신호에 견주었습니다(규칙 ${r.ruleDate}).`,
      `예산을 넘긴 사업은 ${NF.format(r.stats.overSpend)}건, 이월 요건이 미비한 사업은 ${NF.format(r.stats.carryNoReason)}건, 불용 사유가 없는 사업은 ${NF.format(r.stats.unusedNoReason)}건입니다. 이월이 있는 사업 ${NF.format(r.stats.carryRows)}건, 전용·이용이 있는 사업 ${NF.format(r.stats.transferRows)}건, 집행률이 50%에 못 미치는 사업 ${NF.format(r.stats.lowExec)}건입니다.`,
      `집행 합계는 ${won(r.stats.totalSpent)}(전체 집행률 ${r.stats.totalBudget ? d1((r.stats.totalSpent / r.stats.totalBudget) * 100) : "0.0"}%), 이월 합계는 ${won(r.stats.totalCarry)}입니다. 지적은 모두 ${NF.format(r.stats.findings)}가지(높음 ${NF.format(r.stats.highCount)}·보통 ${NF.format(r.stats.medCount)}·낮음 ${NF.format(r.stats.lowCount)})이며, 행 점수 평균은 ${d1(r.stats.avgRow)}점, 가장 낮은 행은 ${r.stats.worst ? `${r.stats.worst.i}번 “${r.stats.worst.title}” ${d1(r.stats.worst.score)}점` : "—"}입니다.`,
      `판정은 ${r.score.toFixed(1)} ${r.grade}입니다: ${AXES.map((s) => `${s.ko} ${d1(r.axes[s.key])}/${s.max}`).join(" · ")}.${r.band === "blocked" ? " 예산 초과 집행·잔액을 넘는 이월·의결 없는 명시이월·범위를 넘는 전용이 있어 결산 게이트는 닫혀 있습니다." : ""}`,
      `이 도구는 대장에 적힌 예산액·집행액·이월액의 산술만 세웁니다. 집행의 적법성이나 사업 성과, 담당자의 책임을 판정하지 않으며, 감사·결산 심사를 대신하지 않습니다. 기준은 「지방재정법」 제47조·제47조의2·제49조·제50조의 기본값이고, 조례·예규가 다른 값을 두면 그 값이 우선입니다. 이 페이지는 감사나 인사 평가가 아닙니다.`,
    ],
    copied: "복사했습니다.",
    copyFail: "복사하지 못했습니다. 문장을 골라 직접 복사해 주세요.",
    savedMd: "Markdown을 저장했습니다.",
    savedTxt: "텍스트를 저장했습니다.",
    savedJson: "JSON을 저장했습니다.",
    savedCsv: "CSV를 저장했습니다.",
    fileBig: "2MB가 넘는 파일입니다. 필요한 부분만 붙여넣어 주세요.",
    fileOk: (n) => `${NF.format(n)}행을 읽었습니다.`,
    fileError: "파일을 읽지 못했습니다.",
    mapNote: (a) => `${NF.format(a)}행`,
    identNote: (n) => `${NF.format(n)}행`,
    identEmpty: "조건에 맞는 행이 없습니다.",
    identHint: (n) => (n ? `${NF.format(n)}행을 보여 줍니다. “편성·식별”은 번호·부서·예산액이 빠진 행, “근거·계획”은 편성 근거나 집행 계획이 없는 행, “집행”은 예산 초과·원인행위 누락·저집행 행, “이월·전용”은 이월 요건·전용 범위가 어긋난 행, “정산·공개”는 불용 사유·결산 명시·공개·점검이 빠진 행입니다.` : "—"),
    band: {
      ready: "결산서로 설 수 있는 대장 — 남은 것은 집행 점검 기록의 확정",
      partial: "집행 기록이 얇은 대장 — 이월 요건과 불용 사유부터 보세요",
      poor: "아직 결산서가 아닌 목록 — 예산 대비 집행부터 다시 맞추세요",
      blocked: "예산 초과·범위 밖 전용·의결 없는 이월이 있는 대장 — 그 사업부터 다시 보세요",
    },
    verdict: { identity: "편성·식별 없음", overspend: "예산 초과 집행", basis: "편성 근거 없음", carry: "이월 요건 미비", transfer: "이용·전용 요건 미비", plan: "집행 계획 없음", exec: "집행 기록 없음", unused: "불용 사유 없음", settlement: "결산 명시 없음", disclosure: "공개 안 됨", check: "자체 점검 없음", clear: "정상" },
    countCell: (n) => (n ? `${NF.format(n)}` : "0"),
    noDate: "—",
    colTitle: "사업",
    colA: "집행률",
    colB: "이월",
    colC: "불용",
    colD: "판정",
  },
  en: {
    ready: (s) => `${NF.format(s.stats.rows)} lines · ${NF.format(s.stats.overSpend)} over budget · ${NF.format(s.stats.carryNoReason)} carry defects · ${NF.format(s.stats.unusedNoReason)} unexplained unused · rules ${s.ruleDate}`,
    empty: "Waiting for a budget execution ledger.",
    noDoc: "No ledger to judge.",
    badHeader: "No line-number (or programme) column in the header. Put column names on the first line.",
    emptyTable: "The ledger has no rows to read.",
    scoreNote: (v) => `rules ${v} · 8 signals`,
    axesNote: (p) => `${p} / 8 signals`,
    sev: { high: "High", med: "Medium", low: "Low" },
    noFindings: "No finding was raised. What remains is settling the settlement note and the execution check.",
    axes: AXES.reduce((o, s) => ({ ...o, [s.key]: s.en }), {}),
    code: {
      no_missing: { title: (d) => `${rw(d.n)} without a line number`, text: () => `Without a number the programme cannot be cited in the settlement, the budget book or an audit. Add the line or object code.` },
      title_missing: { title: (d) => `${rw(d.n)} without a programme name`, text: (d) => `${d.sample ? (d.n > 1 ? `“${d.sample}” and others ` : `“${d.sample}” `) : ""}Nothing says what the programme is. Use the name printed in the budget.` },
      dept_missing: { title: (d) => `${rw(d.n)} without a department`, text: (d) => `${d.sample ? (d.n > 1 ? `“${d.sample}” and others ` : `“${d.sample}” `) : ""}Without a department there is nowhere to place spending responsibility.` },
      account_missing: { title: (d) => `${rw(d.n)} without an account`, text: () => `General or special account determines the limit and the settlement chain.` },
      field_missing: { title: (d) => `${rw(d.n)} without a policy area`, text: () => `Without a policy area the scope for virement cannot be measured.` },
      budget_missing: { title: (d) => `${rw(d.n)} without a budget amount`, text: () => `Without the budget, the execution rate, carry-over and unused amount cannot be calculated.` },
      dup_no: { title: (d) => `The same line number appears in ${rw(d.n)}`, text: (d) => `“${d.sample || "—"}” appears more than once. Check whether object lines were split across rows.` },
      basis_missing: { title: (d) => `${rw(d.n)} without a budget basis`, text: (d) => `${d.sample ? (d.n > 1 ? `“${d.sample}” and others ` : `“${d.sample}” `) : ""}Statutory duty, continuing programme or new programme is missing. Record the article or the continuing ground.` },
      supplementary_no_council: { title: (d) => `${rw(d.n)} spent before the budget with no council resolution`, text: (d) => `“${d.sample || "—"}” — spending before the budget takes effect needs the local council's resolution. Record when and on what basis.` },
      new_no_plan: { title: (d) => `${rw(d.n)} new programme without a spending plan`, text: () => `A new programme needs quarterly allocation and timing first.` },
      plan_missing: { title: (d) => `${rw(d.n)} without a spending plan`, text: () => `Without quarterly distribution, year-end spending and unused amounts cannot be foreseen.` },
      plan_not_ready: { title: (d) => `${rw(d.n)} whose spending plan is not established`, text: (d) => `“${d.sample || "—"}” — no spending plan exists. Set monthly or quarterly timing.` },
      spent_missing: { title: (d) => `${rw(d.n)} without spending`, text: () => `Without spending, the execution rate and the unused amount cannot be calculated.` },
      over_budget: { title: (d) => `${rw(d.n)} committed or spent above budget`, text: (d) => `“${d.sample || "—"}” — obligation or spending exceeds the budget. It cannot be executed without virement, use or a supplementary budget.` },
      obligation_missing: { title: (d) => `${rw(d.n)} without an obligation record`, text: () => `Spending is recorded with no contract or purchase obligation. Record the obligated amount.` },
      spend_over_obligation: { title: (d) => `${rw(d.n)} spent above the obligation`, text: (d) => `“${d.sample || "—"}” — spending exceeds the obligated amount. Check the further obligation or the settlement basis.` },
      exec_zero: { title: (d) => `${rw(d.n)} with neither spending nor obligation`, text: (d) => `“${d.sample || "—"}” — budget exists, nothing was spent, and no reason is given. Plan the spending or record why it lapsed.` },
      exec_low: { title: (d) => `${rw(d.n)} below 50% execution with no reason`, text: (d) => `“${d.sample || "—"}” — ${d.rate === undefined ? "" : `${d1(d.rate)}%`} executed. Record why it is behind or why it lapsed.` },
      carry_type_missing: { title: (d) => `${rw(d.n)} with carry-over but no type`, text: (d) => `“${d.sample || "—"}” — ${d.amount === undefined ? "" : `${won(d.amount)} `}carried over, but explicit, accident or continuing is not stated.` },
      carry_reason_missing: { title: (d) => `${rw(d.n)} with carry-over but no reason`, text: () => `Carry-over needs a reason. Explicit carry needs a council resolution; accident carry needs one of the statutory grounds — committed but unpaid, long delay after bidding, compensation, routine expense.` },
      explicit_no_council: { title: (d) => `${rw(d.n)} explicitly carried without a council resolution`, text: (d) => `“${d.sample || "—"}” — explicit carry-over requires the local council's prior resolution.` },
      carry_over_residual: { title: (d) => `${rw(d.n)} carrying more than the residual`, text: (d) => `“${d.sample || "—"}” — ${d.amount === undefined ? "" : `${won(d.amount)} `}carried over exceeds the budget less spending.` },
      accident_ground_weak: { title: (d) => `${rw(d.n)} whose accident ground does not match the law`, text: (d) => `“${d.sample || "—"}” — accident carry must be committed but unpaid, long delay after bidding, compensation, or routine expense. State it precisely.` },
      transfer_type_missing: { title: (d) => `${rw(d.n)} with a transfer but no type`, text: () => `Virement (within a policy area) and use (across policy areas) have different requirements.` },
      use_no_council: { title: (d) => `${rw(d.n)} used across policy areas without a council resolution`, text: (d) => `“${d.sample || "—"}” — use across policy areas requires the local council's resolution in the budget.` },
      virement_no_report: { title: (d) => `${rw(d.n)} whose virement was not reported`, text: (d) => `“${d.sample || "—"}” — virement is reported to the council quarterly and stated in the settlement with the reason.` },
      transfer_over_scope: { title: (d) => `${rw(d.n)} vired beyond the policy budget`, text: (d) => `“${d.sample || "—"}” — virement is limited to the budget within each policy area.` },
      scope_missing: { title: (d) => `${rw(d.n)} without a policy budget`, text: () => `The policy-area budget is needed to test the virement limit.` },
      unused_no_reason: { title: (d) => `${rw(d.n)} with an unused amount but no reason`, text: (d) => `“${d.sample || "—"}” — ${d.amount === undefined ? "" : `${won(d.amount)} `}remains by calculation. Record delay, impossibility or an unsigned contract.` },
      unused_mismatch: { title: (d) => `${rw(d.n)} whose stated unused amount differs from the calculation`, text: (d) => `“${d.sample || "—"}” — stated ${d.stated === undefined ? "" : won(d.stated)} against calculated ${d.calc === undefined ? "" : won(d.calc)}. Reconcile with spending and carry-over.` },
      settlement_missing: { title: (d) => `${rw(d.n)} with no settlement note`, text: () => `Transfer, carry-over and unused amounts are stated in the settlement with the reason.` },
      disclosure_missing: { title: (d) => `${rw(d.n)} not disclosed`, text: () => `Budget and settlement disclosure is the baseline of transparency. Record when and how.` },
      review_missing: { title: (d) => `${rw(d.n)} with no self-check`, text: () => `No execution check or internal audit is recorded.` },
    },
    fixLost: (v) => `−${d1(v)}`,
    fixEmpty: "No points were lost. What remains is settling the settlement note and the execution check.",
    fixNote: (n) => `${NF.format(n)} findings`,
    next: {
      identify: "Fill the line number, programme, department, account, policy area and budget. Reconcile the amounts with the budget book first.",
      basis: "Record the statutory duty, continuing programme or new programme, and the resolution date for spending before the budget took effect.",
      plan: "Set the quarterly allocation. Start with new programmes and those with no plan.",
      exec: "Reconcile obligations and spending with the budget. Check nothing was obligated above the budget or spent above the obligation.",
      carry: "For carry-over, state explicit, accident or continuing and the reason. Explicit needs a council resolution; accident needs a statutory ground.",
      transfer: "State virement or use, check it stays within the policy budget, and that the resolution and quarterly report exist.",
      settle: "Reconcile the calculated and stated unused amounts and record the reason. Keep the settlement note.",
      open: "Keep the budget and settlement disclosure and the self-check record.",
    },
    report: (r) => [
      `${NF.format(r.stats.rows)} budget lines (total ${won(r.stats.totalBudget)}) were judged on line and identity, budget basis, spending plan, execution, carry-over, transfer, unused and settlement, and disclosure and check (rules ${r.ruleDate}).`,
      `${NF.format(r.stats.overSpend)} lines exceeded their budget, ${NF.format(r.stats.carryNoReason)} carry a carry-over defect and ${NF.format(r.stats.unusedNoReason)} have an unexplained unused amount. ${NF.format(r.stats.carryRows)} lines carry over, ${NF.format(r.stats.transferRows)} use a transfer, and ${NF.format(r.stats.lowExec)} execute below 50%.`,
      `Spending totals ${won(r.stats.totalSpent)} (${r.stats.totalBudget ? d1((r.stats.totalSpent / r.stats.totalBudget) * 100) : "0.0"}% executed) and carry-over totals ${won(r.stats.totalCarry)}. ${NF.format(r.stats.findings)} kinds of finding were raised (${NF.format(r.stats.highCount)} high, ${NF.format(r.stats.medCount)} medium, ${NF.format(r.stats.lowCount)} low); the average row scores ${d1(r.stats.avgRow)} and the weakest row is ${r.stats.worst ? `#${r.stats.worst.i} “${r.stats.worst.title}” at ${d1(r.stats.worst.score)}` : "—"}.`,
      `The verdict is ${r.score.toFixed(1)} ${r.grade}: ${AXES.map((s) => `${s.en} ${d1(r.axes[s.key])}/${s.max}`).join(" · ")}.${r.band === "blocked" ? " Spending above budget, carry-over beyond the residual, an explicit carry without resolution or a transfer beyond its policy area closes the settlement gate." : ""}`,
      `This tool counts the arithmetic of the budget, spending and carry-over written in the ledger. It does not judge the legality of spending, the performance of a programme or the responsibility of a manager, and does not replace an audit or the settlement review. The criteria are defaults from articles 47, 47-2, 49 and 50 of the Local Finance Act; where an ordinance or rule sets another value, that value prevails. This page is not an audit or a staff appraisal.`,
    ],
    copied: "Copied.",
    copyFail: "Could not copy. Select the text and copy it yourself.",
    savedMd: "Markdown saved.",
    savedTxt: "Text saved.",
    savedJson: "JSON saved.",
    savedCsv: "CSV saved.",
    fileBig: "The file is over 2 MB. Paste only the part you need.",
    fileOk: (n) => `Read ${NF.format(n)} rows.`,
    fileError: "Could not read the file.",
    mapNote: (a) => `${NF.format(a)} rows`,
    identNote: (n) => `${NF.format(n)} rows`,
    identEmpty: "No row matches the filter.",
    identHint: (n) => (n ? `${NF.format(n)} rows shown. “Line” is a row missing number, department or budget; “Basis & plan” a missing basis or spending plan; “Execution” an over-budget, missing-obligation or low-execution row; “Carry & transfer” a carry-over or virement that breaks its requirement; “Settlement” a missing unused reason, settlement note, disclosure or check.` : "—"),
    band: {
      ready: "A ledger that can stand as a settlement — what remains is settling the execution check",
      partial: "A thin execution record — start with carry-over and unused reasons",
      poor: "Not yet a settlement — reconcile spending against the budget first",
      blocked: "A ledger with spending above budget, a transfer beyond its area or a carry-over without resolution — start there",
    },
    verdict: { identity: "line or budget missing", overspend: "spending over budget", basis: "no budget basis", carry: "carry-over defect", transfer: "transfer defect", plan: "no spending plan", exec: "execution missing", unused: "unused amount not explained", settlement: "settlement note missing", disclosure: "not disclosed", check: "no self-check", clear: "clear" },
    countCell: (n) => (n ? `${NF.format(n)}` : "0"),
    noDate: "—",
    colTitle: "Programme",
    colA: "Executed",
    colB: "Carry-over",
    colC: "Unused",
    colD: "Verdict",
  },
};

const t = T[EN ? "en" : "ko"];
const signalName = (key) => t.axes[key] || key;

function renderEmpty() {
  for (const id of ["#score", "#grade"]) $(id).textContent = "—";
  $("#gate").textContent = t.noDoc;
  $("#gate").dataset.pass = "0";
  for (const id of ["#c-high", "#c-med", "#c-low", "#k-rows", "#k-overdue", "#k-work", "#k-path"]) $(id).textContent = "0";
  for (const id of ["#axis-bars", "#findings", "#row-chart", "#fix-cards", "#fix-list", "#report-body"]) $(id).innerHTML = "";
  $("#ident-table tbody").innerHTML = "";
  $("#map-note").textContent = "—";
  $("#ident-note").textContent = "—";
  $("#ident-hint").textContent = "—";
}

function run() {
  state = analyze($("#doc-text").value);
  render();
}

function render() {
  const r = state;
  if (!r || r.ok === false) {
    if (r && r.error === "header") $("#input-status").textContent = t.badHeader;
    else if (r && r.error === "empty") $("#input-status").textContent = t.emptyTable;
    renderEmpty();
    return;
  }
  $("#input-status").textContent = t.ready(r);
  $("#score").textContent = r.score.toFixed(1);
  $("#grade").textContent = r.grade;
  $("#grade").dataset.grade = r.grade;
  $("#score-note").textContent = t.scoreNote(r.ruleDate);
  const full = AXES.filter((s) => r.axes[s.key] >= s.max * 0.9).length;
  $("#axes-note").textContent = t.axesNote(full);
  $("#gate").textContent = t.band[r.band];
  $("#gate").dataset.pass = r.band === "ready" ? "1" : "0";
  $("#c-high").textContent = String(r.stats.highCount);
  $("#c-med").textContent = String(r.stats.medCount);
  $("#c-low").textContent = String(r.stats.lowCount);

  renderAxes(r);
  renderFindings(r);
  renderRowChart(r);
  renderIdentTable(r);
  renderFixes(r);
  renderReport(r);
}

function renderAxes(r) {
  const box = $("#axis-bars");
  box.innerHTML = "";
  for (const s of AXES) {
    const v = r.axes[s.key];
    const row = document.createElement("div");
    row.className = "axis";
    row.dataset.on = v >= s.max * 0.9 ? "1" : "0";
    const name = document.createElement("span");
    name.className = "axis__name";
    name.textContent = signalName(s.key);
    const track = document.createElement("span");
    track.className = "axis__track";
    const fill = document.createElement("i");
    fill.style.width = `${Math.max(0, Math.min(100, (v / s.max) * 100))}%`;
    track.appendChild(fill);
    const val = document.createElement("span");
    val.className = "axis__val";
    val.textContent = `${v.toFixed(1)} / ${s.max}`;
    row.append(name, track, val);
    box.appendChild(row);
  }
}

function findingText(f) {
  const c = t.code[f.code] || { title: () => f.code, text: () => "" };
  const data = { ...f.data, n: f.rows.length || f.data.n || 0 };
  return { title: c.title(data), text: c.text(data) };
}

function renderFindings(r) {
  const box = $("#findings");
  box.innerHTML = "";
  const list = r.findings.filter((f) => filter === "all" || f.severity === filter);
  if (!list.length) {
    const li = document.createElement("li");
    li.className = "finding--empty";
    li.textContent = t.noFindings;
    box.appendChild(li);
    return;
  }
  for (const f of list) {
    const { title, text } = findingText(f);
    const li = document.createElement("li");
    li.dataset.sev = f.severity;
    const badge = document.createElement("span");
    badge.className = "sev";
    badge.dataset.sev = f.severity;
    badge.textContent = t.sev[f.severity];
    const body = document.createElement("div");
    body.className = "finding__body";
    const head = document.createElement("div");
    head.className = "finding__head";
    const h = document.createElement("b");
    h.className = "finding__title";
    h.textContent = title;
    head.appendChild(h);
    if (f.rows.length) {
      const where = document.createElement("span");
      where.className = "finding__line";
      where.textContent = EN
        ? `row ${f.rows.slice(0, 8).join(", ")}${f.rows.length > 8 ? ` +${f.rows.length - 8}` : ""}`
        : `행 ${f.rows.slice(0, 8).join(", ")}${f.rows.length > 8 ? ` 외 ${f.rows.length - 8}` : ""}`;
      head.appendChild(where);
    }
    const p = document.createElement("p");
    p.className = "finding__text";
    p.textContent = text;
    body.append(head, p);
    li.append(badge, body);
    box.appendChild(li);
  }
}

function renderRowChart(r) {
  const box = $("#row-chart");
  box.innerHTML = "";
  $("#map-note").textContent = t.mapNote(r.stats.rows);
  for (const row of r.rowScore) {
    const el = document.createElement("div");
    el.className = "srow";
    el.dataset.status = row.score >= 90 ? "ok" : row.score >= 75 ? "watch" : "tight";
    el.title = `${row.i}. ${row.title}`;
    const name = document.createElement("span");
    name.className = "srow__name";
    name.textContent = String(row.i).padStart(2, "0");
    const track = document.createElement("span");
    track.className = "srow__track";
    const fill = document.createElement("i");
    fill.style.width = `${Math.max(0, Math.min(100, row.score))}%`;
    track.appendChild(fill);
    const mark = document.createElement("b");
    mark.className = "srow__cap";
    mark.style.left = "90%";
    track.appendChild(mark);
    const val = document.createElement("span");
    val.className = "srow__val";
    val.textContent = d1(row.score);
    el.append(name, track, val);
    box.appendChild(el);
  }
  $("#k-rows").textContent = NF.format(r.stats.rows);
  $("#k-overdue").textContent = t.countCell(r.stats.overSpend);
  $("#k-work").textContent = t.countCell(r.stats.carryNoReason);
  $("#k-path").textContent = t.countCell(r.stats.unusedNoReason);
}

function flagsOf(row) {
  const c = classifyRow(row);
  return {
    identity: !c.hasNo || !c.hasTitle || !c.hasDept || !c.hasBudget,
    basisplan: !c.hasBasis || !c.hasPlan || /(미수립|수립\s*전|not established|not set)/i.test(row.planRaw),
    exec: !c.hasSpent || c.overSpend || c.spentOverObligation || (c.execRate !== null && c.execRate < 50 && !c.hasUnusedReason && !(c.carry > 0)),
    carrytransfer: (c.carryNeeded && (!c.hasCarryType || !c.hasCarryReason)) || c.carryOver
      || (c.carryType === "explicit" && c.carryApproval !== "yes")
      || (c.transferNeeded && !c.hasTransferType) || c.transferOver
      || (c.transferNeeded && c.transferType === "use" && c.transferReport !== "yes"),
    settleopen: (c.unusedNeeded && !c.hasUnusedReason) || c.unusedMismatch || c.settle !== "yes"
      || c.disclosure !== "yes" || c.review !== "yes",
  };
}

function renderIdentTable(r) {
  const tb = $("#ident-table tbody");
  tb.innerHTML = "";
  const rows = r.rows.filter((row) => (codeFilter === "all" ? true : flagsOf(row)[codeFilter]));
  $("#ident-note").textContent = t.identNote(rows.length);
  $("#ident-hint").textContent = t.identHint(rows.length);
  if (!rows.length) {
    const tr = document.createElement("tr");
    const td = document.createElement("td");
    td.colSpan = 5;
    td.textContent = t.identEmpty;
    tr.appendChild(td);
    tb.appendChild(tr);
    return;
  }
  for (const row of rows) {
    const verdict = rowVerdict(row);
    const c = classifyRow(row);
    const who = clip(row.titleRaw || row.noRaw || "—", 28);
    const rate = c.execRate === null ? t.noDate : `${d1(c.execRate)}%`;
    const carry = c.carry === null || c.carry === 0 ? t.noDate : won(c.carry);
    const unused = c.calcUnused === null ? t.noDate : won(c.calcUnused);
    const cells = [
      [who, ""],
      [rate, c.execRate !== null && c.execRate < 50 ? "bad" : ""],
      [carry, c.carryOver ? "bad" : ""],
      [unused, c.unusedNeeded && !c.hasUnusedReason ? "bad" : ""],
      [t.verdict[verdict] || verdict, verdict === "clear" ? "ok" : "bad"],
    ];
    const tr = document.createElement("tr");
    for (const [text, cls] of cells) {
      const td = document.createElement("td");
      td.textContent = String(text);
      if (cls) td.dataset.k = cls;
      tr.appendChild(td);
    }
    tb.appendChild(tr);
  }
}

function renderFixes(r) {
  const box = $("#fix-cards");
  box.innerHTML = "";
  const ranked = AXES.map((s) => ({ s, lost: Math.round((s.max - r.axes[s.key]) * 10) / 10 })).sort((x, y) => y.lost - x.lost);
  const top = ranked.filter((x) => x.lost > 0.05).slice(0, 3);
  if (!top.length) {
    const p = document.createElement("p");
    p.className = "hint";
    p.textContent = t.fixEmpty;
    box.appendChild(p);
  }
  top.forEach(({ s, lost }, i) => {
    const card = document.createElement("article");
    card.className = "fixcard";
    const num = document.createElement("span");
    num.className = "fixcard__num";
    num.textContent = String(i + 1).padStart(2, "0");
    const h = document.createElement("h3");
    h.textContent = signalName(s.key);
    const lostEl = document.createElement("span");
    lostEl.className = "fixcard__lost";
    lostEl.textContent = t.fixLost(lost);
    const next = document.createElement("p");
    next.className = "fixcard__next";
    const n = t.next[s.key];
    next.textContent = typeof n === "function" ? n(r) : n;
    card.append(num, h, lostEl, next);
    box.appendChild(card);
  });

  const ol = $("#fix-list");
  ol.innerHTML = "";
  for (const f of r.findings.slice(0, 12)) {
    const { title, text } = findingText(f);
    const li = document.createElement("li");
    li.textContent = `${title} — ${text}`;
    ol.appendChild(li);
  }
  $("#fix-note").textContent = t.fixNote(r.findings.length);
}

function renderReport(r) {
  const ol = $("#report-body");
  ol.innerHTML = "";
  for (const line of t.report(r)) {
    const li = document.createElement("li");
    li.textContent = line;
    ol.appendChild(li);
  }
}

function reportText() {
  if (!state || state.ok === false) return "";
  return t.report(state).map((l, i) => `${i + 1}. ${l}`).join("\n");
}

function download(name, text, type) {
  const blob = new Blob([text], { type });
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = name;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
}

async function copyText(text, statusEl) {
  try {
    await navigator.clipboard.writeText(text);
    statusEl.textContent = t.copied;
  } catch (e) {
    statusEl.textContent = t.copyFail;
  }
}

function useSample(kind, focus = true) {
  $("#doc-text").value = sample(kind, EN ? "en" : "ko");
  run();
  if (focus) $("#doc-text").focus({ preventScroll: true });
}

function wire() {
  $("#run-btn").addEventListener("click", run);
  $("#clear-btn").addEventListener("click", () => {
    $("#doc-text").value = "";
    state = null;
    renderEmpty();
    $("#input-status").textContent = t.empty;
    $("#doc-text").focus();
  });
  $("#sample-bad").addEventListener("click", () => useSample("bad"));
  $("#sample-bad-2").addEventListener("click", () => useSample("bad"));
  $("#sample-clean").addEventListener("click", () => useSample("clean"));

  $("#file-input").addEventListener("change", async (e) => {
    const file = (e.target.files || [])[0];
    if (!file) return;
    if (file.size > 2 * 1024 * 1024) {
      $("#input-status").textContent = t.fileBig;
      return;
    }
    try {
      const text = await file.text();
      $("#doc-text").value = text;
      $("#input-status").textContent = t.fileOk(text.split(/\r?\n/).filter((l) => l.trim()).length - 1);
      run();
    } catch (err) {
      $("#input-status").textContent = t.fileError;
    }
  });

  $$(".seg").forEach((b) => {
    b.addEventListener("click", () => {
      filter = b.dataset.sev;
      $$(".seg").forEach((x) => x.setAttribute("aria-pressed", String(x === b)));
      if (state && state.ok !== false) renderFindings(state);
    });
  });

  $$(".seg2[data-code]").forEach((b) => {
    b.addEventListener("click", () => {
      codeFilter = b.dataset.code;
      $$(".seg2[data-code]").forEach((x) => x.setAttribute("aria-pressed", String(x === b)));
      if (state && state.ok !== false) renderIdentTable(state);
    });
  });

  $("#copy-report").addEventListener("click", () => copyText(reportText(), $("#report-status")));
  $("#export-txt").addEventListener("click", () => {
    if (!state || state.ok === false) return;
    download("budgetline-report.txt", t.report(state).join("\n") + "\n", "text/plain;charset=utf-8");
    $("#report-status").textContent = t.savedTxt;
  });
  $("#export-json").addEventListener("click", () => {
    if (!state || state.ok === false) return;
    const payload = {
      tool: "budgetline", version: state.version, ruleDate: state.ruleDate,
      score: state.score, grade: state.grade, band: state.band, axes: state.axes,
      stats: state.stats, findings: state.findings.map((f) => ({ code: f.code, severity: f.severity, rows: f.rows })),
      rows: state.rowScore,
    };
    download("budgetline-ledger.json", JSON.stringify(payload, null, 2) + "\n", "application/json;charset=utf-8");
    $("#report-status").textContent = t.savedJson;
  });
  $("#export-md").addEventListener("click", () => {
    if (!state || state.ok === false) return;
    const md = `# ${EN ? "Budget execution ledger — Budgetline" : "세출예산 편성·집행 대장 — Budgetline"}\n\n` + t.report(state).map((l) => `- ${l}`).join("\n") + "\n";
    download("budgetline-report.md", md, "text/markdown;charset=utf-8");
    $("#report-status").textContent = t.savedMd;
  });
  $("#export-csv").addEventListener("click", () => {
    if (!state || state.ok === false) return;
    download("budgetline-register.csv", toCsv(state, EN ? "en" : "ko"), "text/csv;charset=utf-8");
    $("#report-status").textContent = t.savedCsv;
  });
  $("#print-report").addEventListener("click", () => window.print());
}

wire();
useSample("bad", false);
