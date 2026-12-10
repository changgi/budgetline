import { describe, it, expect } from "vitest";
import {
  analyze, parseMoney, parseCarryType, parseTransferType, parseAccidentGround, parseFlag,
  classifyRow, rowVerdict, toCsv, gradeOf, bandOf, AXES, parseTable, parseCsvLine,
} from "../assets/budgetline.js";
import {
  SAMPLE_BAD_KO, SAMPLE_CLEAN_KO, SAMPLE_BAD_EN, SAMPLE_CLEAN_EN,
} from "../data/samples.js";

const bad = analyze(SAMPLE_BAD_KO);
const clean = analyze(SAMPLE_CLEAN_KO);
const badEn = analyze(SAMPLE_BAD_EN);
const cleanEn = analyze(SAMPLE_CLEAN_EN);

describe("값 해석", () => {
  it("원 단위와 억·만 표기를 읽는다", () => {
    expect(parseMoney("1,200,000,000")).toBe(1200000000);
    expect(parseMoney("1억 5천만")).toBe(150000000);
    expect(parseMoney("3,500만원")).toBe(35000000);
    expect(parseMoney("12억")).toBe(1200000000);
    expect(parseMoney("없음")).toBeNull();
    expect(parseMoney("")).toBeNull();
  });

  it("이월 구분 네 가지", () => {
    expect(parseCarryType("명시")).toBe("explicit");
    expect(parseCarryType("사고")).toBe("accident");
    expect(parseCarryType("계속비")).toBe("continuing");
    expect(parseCarryType("없음")).toBe("none");
    expect(parseCarryType("Explicit")).toBe("explicit");
    expect(parseCarryType("Accident")).toBe("accident");
    expect(parseCarryType("")).toBe("none");
  });

  it("이동 구분 — 전용·이용·이체", () => {
    expect(parseTransferType("전용")).toBe("virement");
    expect(parseTransferType("이용")).toBe("use");
    expect(parseTransferType("이체")).toBe("transfer");
    expect(parseTransferType("Virement")).toBe("virement");
    expect(parseTransferType("Use across programmes")).toBe("use");
    expect(parseTransferType("없음")).toBe("none");
  });

  it("사고이월 사유 네 가지", () => {
    expect(parseAccidentGround("지출원인행위 후 미지출")).toBe("committed");
    expect(parseAccidentGround("입찰공고 후 장기 소요")).toBe("bidding");
    expect(parseAccidentGround("손실보상비")).toBe("compensation");
    expect(parseAccidentGround("경상적 경비")).toBe("routine");
    expect(parseAccidentGround("사업 여건 변화")).toBe("unknown");
    expect(parseAccidentGround("Committed, delayed")).toBe("committed");
  });

  it("예/아니오 표기", () => {
    expect(parseFlag("제출")).toBe("yes");
    expect(parseFlag("의회 의결")).toBe("yes");
    expect(parseFlag("미제출")).toBe("no");
    expect(parseFlag("Not submitted")).toBe("no");
    expect(parseFlag("분기 제출")).toBe("yes");
    expect(parseFlag("—")).toBe("none");
  });
});

describe("대장 파싱", () => {
  it("쉼표와 탮을 모두 받는다", () => {
    const a = parseTable("세부사업번호\t사업명\nGB-\t교육");
    expect(a.ok).toBe(true);
    expect(a.delim).toBe("\t");
    expect(a.rows[0].titleRaw).toBe("교육");
  });

  it("머리글이 없으면 거절한다", () => {
    expect(parseTable("a,b\n1,2").ok).toBe(false);
    expect(parseTable("").ok).toBe(false);
  });

  it("따옴표 안의 쉼표를 지킨다", () => {
    expect(parseCsvLine('1,"가, 나",3', ",")).toEqual(["1", "가, 나", "3"]);
  });

  it("열 이름이 달라도 알아본다", () => {
    const t = parseTable("사업명,담당부서,예산현액,집행액\n어떤 사업,모 과,1000,500");
    expect(t.rows[0].budgetRaw).toBe("1000");
    expect(t.rows[0].deptRaw).toBe("모 과");
  });
});

describe("표본 판정", () => {
  it("불량 표본 — 77.4 B, 게이트 닫힘", () => {
    expect(bad.ok).toBe(true);
    expect(bad.score).toBe(77.4);
    expect(bad.grade).toBe("B");
    expect(bad.band).toBe("blocked");
    expect(bad.stats.rows).toBe(12);
    expect(bad.stats.findings).toBe(25);
    expect(bad.stats.highCount).toBe(14);
    expect(bad.stats.medCount).toBe(8);
    expect(bad.stats.lowCount).toBe(3);
    expect(bad.stats.overSpend).toBe(1);
    expect(bad.stats.carryNoReason).toBe(1);
    expect(bad.stats.unusedNoReason).toBe(3);
    expect(bad.stats.worst.score).toBe(44);
    expect(bad.stats.avgRow).toBe(88.4);
  });

  it("불량 표본의 여덟 신호 값", () => {
    expect(bad.axes).toEqual({
      identify: 9.2, basis: 10, plan: 11, exec: 12, carry: 10.7, transfer: 10, settle: 7, open: 7.5,
    });
    expect(AXES.reduce((s, a) => s + a.max, 0)).toBe(100);
  });

  it("합계를 계산한다", () => {
    expect(bad.stats.totalBudget).toBe(3085000000);
    expect(bad.stats.totalSpent).toBe(2235000000);
    expect(bad.stats.totalCarry).toBe(590000000);
  });

  it("갖춘 표본 — 100.0 A+, 지적 0", () => {
    expect(clean.score).toBe(100);
    expect(clean.grade).toBe("A+");
    expect(clean.band).toBe("ready");
    expect(clean.stats.findings).toBe(0);
    expect(clean.stats.blocked).toBe(0);
    expect(clean.stats.avgRow).toBe(100);
  });

  it("영문 표본이 같은 점수를 낸다", () => {
    expect(badEn.score).toBe(bad.score);
    expect(badEn.stats.findings).toBe(bad.stats.findings);
    expect(cleanEn.score).toBe(clean.score);
    expect(cleanEn.stats.findings).toBe(0);
  });

  it("지적 코드와 행 번호가 맞는다", () => {
    const code = (k) => bad.findings.find((f) => f.code === k);
    expect(code("supplementary_no_council").rows).toEqual([2]);
    expect(code("over_budget").rows).toEqual([3]);
    expect(code("carry_type_missing").rows).toEqual([4]);
    expect(code("explicit_no_council").rows).toEqual([5]);
    expect(code("transfer_over_scope").rows).toEqual([6]);
    expect(code("use_no_council").rows).toEqual([7]);
    expect(code("unused_mismatch").rows).toEqual([8]);
    expect(code("carry_over_residual").rows).toEqual([12]);
  });
});

describe("규칙 판정", () => {
  const row = (patch) => ({
    noRaw: "GB-1", titleRaw: "사업", deptRaw: "과", accountRaw: "일반회계", fieldRaw: "분야",
    budgetRaw: "100000000", basisRaw: "계속사업", planRaw: "1분기 50%·2분기 50%",
    obligatedRaw: "80000000", spentRaw: "70000000", transferRaw: "", transferTypeRaw: "",
    transferScopeRaw: "", transferReportRaw: "", carryRaw: "30000000", carryTypeRaw: "사고",
    carryReasonRaw: "지출원인행위 후 지연", carryApprovalRaw: "", unusedRaw: "",
    unusedReasonRaw: "", settleRaw: "결산서 기재", disclosureRaw: "공개", reviewRaw: "완료",
    noteRaw: "", ...patch,
  });

  it("기준을 지킨 행은 정상", () => {
    expect(rowVerdict(row({}))).toBe("clear");
  });

  it("예산 초과 원인행위를 잡는다", () => {
    expect(classifyRow(row({ obligatedRaw: "120000000" })).overSpend).toBe(true);
    expect(rowVerdict(row({ obligatedRaw: "120000000" }))).toBe("overspend");
  });

  it("지출이 원인행위를 넘으면 잡는다", () => {
    const c = classifyRow(row({ spentRaw: "90000000", obligatedRaw: "80000000" }));
    expect(c.spentOverObligation).toBe(true);
    expect(c.overSpend).toBe(false);
  });

  it("명시이월에 의회 의결이 없으면 잡는다", () => {
    const c = classifyRow(row({ carryTypeRaw: "명시", carryApprovalRaw: "미제출" }));
    expect(c.carryType).toBe("explicit");
    expect(rowVerdict(row({ carryTypeRaw: "명시", carryApprovalRaw: "미제출" }))).toBe("carry");
    expect(rowVerdict(row({ carryTypeRaw: "명시", carryApprovalRaw: "지방의회 의결" }))).toBe("clear");
  });

  it("이월액이 잔액을 넘으면 잡는다", () => {
    expect(classifyRow(row({ carryRaw: "40000000" })).carryOver).toBe(true);
    expect(classifyRow(row({ carryRaw: "30000000" })).carryOver).toBe(false);
  });

  it("사고이월 사유가 법정 사유에 닿지 않으면 잡는다", () => {
    expect(classifyRow(row({ carryReasonRaw: "사업 여건 변화" })).ground).toBe("unknown");
    expect(rowVerdict(row({ carryReasonRaw: "사업 여건 변화" }))).toBe("carry");
  });

  it("전용이 정책사업 예산을 넘으면 잡는다", () => {
    const c = classifyRow(row({ transferRaw: "60000000", transferTypeRaw: "전용", transferScopeRaw: "50000000", transferReportRaw: "분기 제출" }));
    expect(c.transferOver).toBe(true);
    expect(rowVerdict(row({ transferRaw: "60000000", transferTypeRaw: "전용", transferScopeRaw: "50000000", transferReportRaw: "분기 제출" }))).toBe("transfer");
  });

  it("정책사업 간 이용에 의회 의결이 없으면 잡는다", () => {
    const c = classifyRow(row({ transferRaw: "10000000", transferTypeRaw: "이용", transferScopeRaw: "100000000", transferReportRaw: "미제출" }));
    expect(c.transferType).toBe("use");
    expect(c.transferReport).toBe("no");
  });

  it("불용액을 계산해 적힌 값과 맞춘다", () => {
    const c = classifyRow(row({}));
    expect(c.calcUnused).toBe(0);
    const c2 = classifyRow(row({ spentRaw: "60000000" }));
    expect(c2.calcUnused).toBe(10000000);
    expect(c2.unusedNeeded).toBe(true);
    const c3 = classifyRow(row({ spentRaw: "60000000", unusedRaw: "20000000" }));
    expect(c3.unusedMismatch).toBe(true);
  });

  it("불용 사유가 없으면 잡는다", () => {
    expect(rowVerdict(row({ spentRaw: "60000000" }))).toBe("unused");
    expect(rowVerdict(row({ spentRaw: "60000000", unusedReasonRaw: "잔액 집행 불가" }))).toBe("clear");
  });

  it("성립전예산에 의회 의결이 없으면 잡는다", () => {
    expect(rowVerdict(row({ basisRaw: "성립전예산 편성" }))).toBe("basis");
    expect(rowVerdict(row({ basisRaw: "성립전예산 편성(지방의회 의결)" }))).toBe("clear");
  });

  it("집행 계획 미수립을 잡는다", () => {
    expect(rowVerdict(row({ planRaw: "미수립" }))).toBe("plan");
    expect(rowVerdict(row({ planRaw: "Not established" }))).toBe("plan");
  });
});

describe("내보내기와 등급", () => {
  it("CSV 머리글과 행 수", () => {
    const csv = toCsv(bad, "ko");
    const lines = csv.trim().split("\n");
    expect(lines.length).toBe(13);
    expect(lines[0].startsWith("행,세부사업번호,사업명")).toBe(true);
    expect(lines[0].split(",").length).toBe(28);
  });

  it("영문 CSV 머리글", () => {
    expect(toCsv(bad, "en").split("\n")[0].startsWith("Row,Line no,Programme")).toBe(true);
  });

  it("등급 경계", () => {
    expect(gradeOf(100)).toBe("A+");
    expect(gradeOf(95)).toBe("A+");
    expect(gradeOf(90)).toBe("A");
    expect(gradeOf(77.4)).toBe("B");
    expect(gradeOf(60)).toBe("C");
    expect(gradeOf(59.9)).toBe("D");
  });

  it("게이트 경계", () => {
    expect(bandOf(92, false)).toBe("ready");
    expect(bandOf(92, true)).toBe("blocked");
    expect(bandOf(70, false)).toBe("partial");
    expect(bandOf(69.9, false)).toBe("poor");
  });
});
