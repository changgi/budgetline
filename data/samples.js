/* 표본 — 가상 기관의 세출예산 편성·집행·이월·불용 대장입니다.
   사업명·기관·금액은 표본을 위해 지어낸 값이며 실존 예산의 판정과 관계가 없습니다.
   기준일은 2026-12-10입니다. 열은 아래 COLS 순서로 만듭니다(칸 수를 손으로 세지 않기 위해). */

const COLS = [
  "no", "title", "dept", "account", "field", "budget", "basis", "plan", "obligated", "spent",
  "transfer", "transferType", "transferScope", "transferReport", "carry", "carryType", "carryReason",
  "carryApproval", "unused", "unusedReason", "settle", "disclosure", "review", "note",
];

const HEAD_KO = "세부사업번호,사업명,부서,회계,분야·정책사업,예산액,편성근거,집행계획,지출원인행위,집행액,전용·이용액,이동구분,정책사업예산액,의회제출,이월액,이월구분,이월사유,이월의결,불용액,불용사유,결산명시,공개,자체점검,비고";
const HEAD_EN = "Line no,Programme,Department,Account,Policy area,Budget,Basis,Spending plan,Obligated,Spent,Transfer,Transfer type,Policy budget,Council report,Carry-over,Carry type,Carry reason,Carry resolution,Unused,Unused reason,Settlement,Disclosure,Self-check,Note";

const base = {
  no: "", title: "", dept: "", account: "", field: "", budget: "", basis: "", plan: "",
  obligated: "", spent: "", transfer: "", transferType: "", transferScope: "", transferReport: "",
  carry: "", carryType: "", carryReason: "", carryApproval: "", unused: "", unusedReason: "",
  settle: "", disclosure: "", review: "", note: "",
};

function build(head, rows) {
  const lines = [head];
  for (const r of rows) {
    const v = { ...base, ...r };
    lines.push(COLS.map((k) => {
      const s = String(v[k] == null ? "" : v[k]);
      return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
    }).join(","));
  }
  return lines.join("\n");
}

/* ── 한국어 ─────────────────────────────────────────── */
const BAD_KO = build(HEAD_KO, [
  { no: "GB-01", title: "기록관리 교육 운영", dept: "교육운영과", account: "일반회계", field: "교육 및 인재양성", budget: 320000000, basis: "기록물관리법 제16조 교육 의무", plan: "1분기 20%·2분기 30%·3분기 25%·4분기 25%", obligated: 300000000, spent: 300000000, carry: 20000000, carryType: "사고", carryReason: "지출원인행위 후 준공 지연", settle: "결산서 기재", disclosure: "공개", review: "완료", note: "" },
  { no: "GB-02", title: "청사 환경개선 사업", dept: "총무과", account: "일반회계", field: "일반공공행정", budget: 180000000, basis: "성립전예산 편성", plan: "1분기 100%", obligated: 180000000, spent: 180000000, settle: "결산서 기재", disclosure: "공개", review: "완료", note: "" },
  { no: "GB-03", title: "기록물 보존장비 도입", dept: "보존관리과", account: "일반회계", field: "문화 및 관광", budget: 250000000, basis: "계속사업", plan: "2분기 50%·3분기 50%", obligated: 270000000, spent: 265000000, settle: "결산서 기재", disclosure: "공개", review: "완료", note: "" },
  { no: "GB-04", title: "전시 콘텐츠 제작", dept: "활용서비스과", account: "일반회계", field: "문화 및 관광", budget: 150000000, basis: "신규사업", plan: "1분기 30%·2분기 40%·4분기 30%", obligated: 60000000, spent: 55000000, carry: 40000000, carryType: "", carryReason: "", settle: "결산서 기재", disclosure: "공개", review: "완료", note: "" },
  { no: "GB-05", title: "서고 증축공사", dept: "시설관리과", account: "특별회계", field: "일반공공행정", budget: 1200000000, basis: "계속사업", plan: "1분기 10%·2분기 30%·3분기 40%·4분기 20%", obligated: 900000000, spent: 800000000, carry: 400000000, carryType: "명시", carryReason: "공사 기간 연장", carryApproval: "미제출", settle: "결산서 기재", disclosure: "공개", review: "완료", note: "" },
  { no: "GB-06", title: "찾아가는 기록교육 운영", dept: "교육운영과", account: "일반회계", field: "교육 및 인재양성", budget: 90000000, basis: "계속사업", plan: "2분기 40%·3분기 60%", obligated: 85000000, spent: 85000000, transfer: 60000000, transferType: "전용", transferScope: 50000000, transferReport: "미제출", unused: 5000000, unusedReason: "잔액 집행 불가", settle: "결산서 기재", disclosure: "공개", review: "완료", note: "" },
  { no: "GB-07", title: "디지털 아카이브 구축", dept: "정보화담당관", account: "일반회계", field: "일반공공행정", budget: 400000000, basis: "계속사업", plan: "1분기 20%·2분기 30%·3분기 30%·4분기 20%", obligated: 380000000, spent: 350000000, transfer: 30000000, transferType: "이용", transferScope: 400000000, transferReport: "미제출", carry: 50000000, carryType: "사고", carryReason: "입찰공고 후 장기 소요", settle: "결산서 기재", disclosure: "공개", review: "완료", note: "" },
  { no: "GB-08", title: "기록문화 행사 운영", dept: "활용서비스과", account: "일반회계", field: "문화 및 관광", budget: 120000000, basis: "계속사업", plan: "3분기 50%·4분기 50%", obligated: 80000000, spent: 70000000, unused: 20000000, settle: "미기재", disclosure: "미공개", review: "미실시", note: "" },
  { no: "", title: "기록물 이관 운반 용역", dept: "", account: "", field: "", budget: "", basis: "", plan: "미수립", obligated: "", spent: "", settle: "", disclosure: "미공개", review: "미실시", note: "세부사업번호 미부여" },
  { no: "GB-10", title: "국제 기록 교류 사업", dept: "정책기획과", account: "일반회계", field: "일반공공행정", budget: 200000000, basis: "신규사업", plan: "4분기 100%", obligated: 40000000, spent: 30000000, settle: "결산서 기재", disclosure: "공개", review: "완료", note: "" },
  { no: "GB-11", title: "보존환경 측정장비 교체", dept: "보존관리과", account: "일반회계", field: "문화 및 관광", budget: 75000000, basis: "계속사업", plan: "2분기 100%", obligated: 70000000, spent: 60000000, carry: 10000000, carryType: "사고", carryReason: "사업 여건 변화", unused: 5000000, unusedReason: "잔액 집행 불가", settle: "미기재", disclosure: "공개", review: "미실시", note: "" },
  { no: "GB-12", title: "마이크로필름 재제작", dept: "보존관리과", account: "일반회계", field: "문화 및 관광", budget: 100000000, basis: "계속사업", plan: "1분기 50%·3분기 50%", obligated: 45000000, spent: 40000000, carry: 70000000, carryType: "사고", carryReason: "지출원인행위 후 지연", settle: "결산서 기재", disclosure: "공개", review: "완료", note: "" },
]);

const CLEAN_KO = build(HEAD_KO, [
  { no: "GB-01", title: "기록관리 교육 운영", dept: "교육운영과", account: "일반회계", field: "교육 및 인재양성", budget: 320000000, basis: "기록물관리법 제16조 교육 의무", plan: "1분기 20%·2분기 30%·3분기 25%·4분기 25%", obligated: 300000000, spent: 300000000, carry: 20000000, carryType: "사고", carryReason: "지출원인행위 후 준공 지연", settle: "결산서 기재", disclosure: "공개", review: "완료", note: "" },
  { no: "GB-02", title: "청사 환경개선 사업", dept: "총무과", account: "일반회계", field: "일반공공행정", budget: 180000000, basis: "성립전예산 편성(지방의회 의결)", plan: "1분기 100%", obligated: 180000000, spent: 180000000, settle: "결산서 기재", disclosure: "공개", review: "완료", note: "" },
  { no: "GB-03", title: "기록물 보존장비 도입", dept: "보존관리과", account: "일반회계", field: "문화 및 관광", budget: 250000000, basis: "계속사업", plan: "2분기 50%·3분기 50%", obligated: 240000000, spent: 235000000, carry: 15000000, carryType: "사고", carryReason: "지출원인행위 후 준공 지연", settle: "결산서 기재", disclosure: "공개", review: "완료", note: "" },
  { no: "GB-04", title: "전시 콘텐츠 제작", dept: "활용서비스과", account: "일반회계", field: "문화 및 관광", budget: 150000000, basis: "신규사업", plan: "1분기 30%·2분기 40%·4분기 30%", obligated: 120000000, spent: 110000000, carry: 40000000, carryType: "사고", carryReason: "입찰공고 후 장기 소요", settle: "결산서 기재", disclosure: "공개", review: "완료", note: "" },
  { no: "GB-05", title: "서고 증축공사", dept: "시설관리과", account: "특별회계", field: "일반공공행정", budget: 1200000000, basis: "계속사업", plan: "1분기 10%·2분기 30%·3분기 40%·4분기 20%", obligated: 900000000, spent: 800000000, carry: 400000000, carryType: "명시", carryReason: "공사 기간 연장", carryApproval: "지방의회 의결", settle: "결산서 기재", disclosure: "공개", review: "완료", note: "" },
  { no: "GB-06", title: "찾아가는 기록교육 운영", dept: "교육운영과", account: "일반회계", field: "교육 및 인재양성", budget: 90000000, basis: "계속사업", plan: "2분기 40%·3분기 60%", obligated: 85000000, spent: 85000000, transfer: 30000000, transferType: "전용", transferScope: 90000000, transferReport: "분기 제출", unused: 5000000, unusedReason: "잔액 집행 불가", settle: "결산서 기재", disclosure: "공개", review: "완료", note: "" },
  { no: "GB-07", title: "디지털 아카이브 구축", dept: "정보화담당관", account: "일반회계", field: "일반공공행정", budget: 400000000, basis: "계속사업", plan: "1분기 20%·2분기 30%·3분기 30%·4분기 20%", obligated: 380000000, spent: 350000000, transfer: 30000000, transferType: "이용", transferScope: 400000000, transferReport: "지방의회 의결", carry: 50000000, carryType: "사고", carryReason: "입찰공고 후 장기 소요", settle: "결산서 기재", disclosure: "공개", review: "완료", note: "" },
  { no: "GB-08", title: "기록문화 행사 운영", dept: "활용서비스과", account: "일반회계", field: "문화 및 관광", budget: 120000000, basis: "계속사업", plan: "3분기 50%·4분기 50%", obligated: 100000000, spent: 100000000, carry: 20000000, carryType: "사고", carryReason: "지출원인행위 후 지연", settle: "결산서 기재", disclosure: "공개", review: "완료", note: "" },
  { no: "GB-09", title: "기록물 이관 운반 용역", dept: "기록관리과", account: "일반회계", field: "일반공공행정", budget: 45000000, basis: "계속사업", plan: "3분기 50%·4분기 50%", obligated: 40000000, spent: 40000000, carry: 5000000, carryType: "사고", carryReason: "지출원인행위 후 지연", settle: "결산서 기재", disclosure: "공개", review: "완료", note: "" },
  { no: "GB-10", title: "국제 기록 교류 사업", dept: "정책기획과", account: "일반회계", field: "일반공공행정", budget: 200000000, basis: "신규사업", plan: "2분기 40%·3분기 40%·4분기 20%", obligated: 180000000, spent: 170000000, carry: 30000000, carryType: "사고", carryReason: "입찰공고 후 장기 소요", settle: "결산서 기재", disclosure: "공개", review: "완료", note: "" },
  { no: "GB-11", title: "보존환경 측정장비 교체", dept: "보존관리과", account: "일반회계", field: "문화 및 관광", budget: 75000000, basis: "계속사업", plan: "2분기 100%", obligated: 70000000, spent: 60000000, carry: 10000000, carryType: "사고", carryReason: "지출원인행위 후 지연", unused: 5000000, unusedReason: "잔액 집행 불가", settle: "결산서 기재", disclosure: "공개", review: "완료", note: "" },
  { no: "GB-12", title: "마이크로필름 재제작", dept: "보존관리과", account: "일반회계", field: "문화 및 관광", budget: 100000000, basis: "계속사업", plan: "1분기 50%·3분기 50%", obligated: 45000000, spent: 40000000, carry: 60000000, carryType: "사고", carryReason: "지출원인행위 후 지연", settle: "결산서 기재", disclosure: "공개", review: "완료", note: "" },
]);

/* ── English ─────────────────────────────────────────── */
const BAD_EN = build(HEAD_EN, [
  { no: "GB-01", title: "Records management training", dept: "Training Division", account: "General account", field: "Education", budget: 320000000, basis: "Records Act art. 16 training duty", plan: "Q1 20% · Q2 30% · Q3 25% · Q4 25%", obligated: 300000000, spent: 300000000, carry: 20000000, carryType: "Accident", carryReason: "Committed, completion delayed", settle: "Recorded in settlement", disclosure: "Disclosed", review: "Done", note: "" },
  { no: "GB-02", title: "Office environment improvement", dept: "General Affairs", account: "General account", field: "Public administration", budget: 180000000, basis: "Supplementary budget", plan: "Q1 100%", obligated: 180000000, spent: 180000000, settle: "Recorded in settlement", disclosure: "Disclosed", review: "Done", note: "" },
  { no: "GB-03", title: "Preservation equipment purchase", dept: "Preservation Division", account: "General account", field: "Culture", budget: 250000000, basis: "Continuing programme", plan: "Q2 50% · Q3 50%", obligated: 270000000, spent: 265000000, settle: "Recorded in settlement", disclosure: "Disclosed", review: "Done", note: "" },
  { no: "GB-04", title: "Exhibition content production", dept: "Public Services Division", account: "General account", field: "Culture", budget: 150000000, basis: "New programme", plan: "Q1 30% · Q2 40% · Q4 30%", obligated: 60000000, spent: 55000000, carry: 40000000, carryType: "", carryReason: "", settle: "Recorded in settlement", disclosure: "Disclosed", review: "Done", note: "" },
  { no: "GB-05", title: "Stack extension works", dept: "Facilities Division", account: "Special account", field: "Public administration", budget: 1200000000, basis: "Continuing programme", plan: "Q1 10% · Q2 30% · Q3 40% · Q4 20%", obligated: 900000000, spent: 800000000, carry: 400000000, carryType: "Explicit", carryReason: "Construction period extended", carryApproval: "Not submitted", settle: "Recorded in settlement", disclosure: "Disclosed", review: "Done", note: "" },
  { no: "GB-06", title: "Outreach records training", dept: "Training Division", account: "General account", field: "Education", budget: 90000000, basis: "Continuing programme", plan: "Q2 40% · Q3 60%", obligated: 85000000, spent: 85000000, transfer: 60000000, transferType: "Virement", transferScope: 50000000, transferReport: "Not submitted", unused: 5000000, unusedReason: "Balance could not be spent", settle: "Recorded in settlement", disclosure: "Disclosed", review: "Done", note: "" },
  { no: "GB-07", title: "Digital archive build", dept: "Digital Office", account: "General account", field: "Public administration", budget: 400000000, basis: "Continuing programme", plan: "Q1 20% · Q2 30% · Q3 30% · Q4 20%", obligated: 380000000, spent: 350000000, transfer: 30000000, transferType: "Use across programmes", transferScope: 400000000, transferReport: "Not submitted", carry: 50000000, carryType: "Accident", carryReason: "Bidding delay", settle: "Recorded in settlement", disclosure: "Disclosed", review: "Done", note: "" },
  { no: "GB-08", title: "Records culture event", dept: "Public Services Division", account: "General account", field: "Culture", budget: 120000000, basis: "Continuing programme", plan: "Q3 50% · Q4 50%", obligated: 80000000, spent: 70000000, unused: 20000000, settle: "Not recorded", disclosure: "Not disclosed", review: "Not held", note: "" },
  { no: "", title: "Records transfer transport", dept: "", account: "", field: "", budget: "", basis: "", plan: "Not established", obligated: "", spent: "", settle: "", disclosure: "Not disclosed", review: "Not held", note: "No line number assigned" },
  { no: "GB-10", title: "International records exchange", dept: "Policy Planning", account: "General account", field: "Public administration", budget: 200000000, basis: "New programme", plan: "Q4 100%", obligated: 40000000, spent: 30000000, settle: "Recorded in settlement", disclosure: "Disclosed", review: "Done", note: "" },
  { no: "GB-11", title: "Environmental monitoring equipment", dept: "Preservation Division", account: "General account", field: "Culture", budget: 75000000, basis: "Continuing programme", plan: "Q2 100%", obligated: 70000000, spent: 60000000, carry: 10000000, carryType: "Accident", carryReason: "Conditions changed", unused: 5000000, unusedReason: "Balance could not be spent", settle: "Not recorded", disclosure: "Disclosed", review: "Not held", note: "" },
  { no: "GB-12", title: "Microfilm re-production", dept: "Preservation Division", account: "General account", field: "Culture", budget: 100000000, basis: "Continuing programme", plan: "Q1 50% · Q3 50%", obligated: 45000000, spent: 40000000, carry: 70000000, carryType: "Accident", carryReason: "Committed, delayed", settle: "Recorded in settlement", disclosure: "Disclosed", review: "Done", note: "" },
]);

const CLEAN_EN = build(HEAD_EN, [
  { no: "GB-01", title: "Records management training", dept: "Training Division", account: "General account", field: "Education", budget: 320000000, basis: "Records Act art. 16 training duty", plan: "Q1 20% · Q2 30% · Q3 25% · Q4 25%", obligated: 300000000, spent: 300000000, carry: 20000000, carryType: "Accident", carryReason: "Committed, completion delayed", settle: "Recorded in settlement", disclosure: "Disclosed", review: "Done", note: "" },
  { no: "GB-02", title: "Office environment improvement", dept: "General Affairs", account: "General account", field: "Public administration", budget: 180000000, basis: "Supplementary budget with council resolution", plan: "Q1 100%", obligated: 180000000, spent: 180000000, settle: "Recorded in settlement", disclosure: "Disclosed", review: "Done", note: "" },
  { no: "GB-03", title: "Preservation equipment purchase", dept: "Preservation Division", account: "General account", field: "Culture", budget: 250000000, basis: "Continuing programme", plan: "Q2 50% · Q3 50%", obligated: 240000000, spent: 235000000, carry: 15000000, carryType: "Accident", carryReason: "Committed, completion delayed", settle: "Recorded in settlement", disclosure: "Disclosed", review: "Done", note: "" },
  { no: "GB-04", title: "Exhibition content production", dept: "Public Services Division", account: "General account", field: "Culture", budget: 150000000, basis: "New programme", plan: "Q1 30% · Q2 40% · Q4 30%", obligated: 120000000, spent: 110000000, carry: 40000000, carryType: "Accident", carryReason: "Bidding delay", settle: "Recorded in settlement", disclosure: "Disclosed", review: "Done", note: "" },
  { no: "GB-05", title: "Stack extension works", dept: "Facilities Division", account: "Special account", field: "Public administration", budget: 1200000000, basis: "Continuing programme", plan: "Q1 10% · Q2 30% · Q3 40% · Q4 20%", obligated: 900000000, spent: 800000000, carry: 400000000, carryType: "Explicit", carryReason: "Construction period extended", carryApproval: "Council resolution", settle: "Recorded in settlement", disclosure: "Disclosed", review: "Done", note: "" },
  { no: "GB-06", title: "Outreach records training", dept: "Training Division", account: "General account", field: "Education", budget: 90000000, basis: "Continuing programme", plan: "Q2 40% · Q3 60%", obligated: 85000000, spent: 85000000, transfer: 30000000, transferType: "Virement", transferScope: 90000000, transferReport: "Reported quarterly", unused: 5000000, unusedReason: "Balance could not be spent", settle: "Recorded in settlement", disclosure: "Disclosed", review: "Done", note: "" },
  { no: "GB-07", title: "Digital archive build", dept: "Digital Office", account: "General account", field: "Public administration", budget: 400000000, basis: "Continuing programme", plan: "Q1 20% · Q2 30% · Q3 30% · Q4 20%", obligated: 380000000, spent: 350000000, transfer: 30000000, transferType: "Use across programmes", transferScope: 400000000, transferReport: "Council resolution", carry: 50000000, carryType: "Accident", carryReason: "Bidding delay", settle: "Recorded in settlement", disclosure: "Disclosed", review: "Done", note: "" },
  { no: "GB-08", title: "Records culture event", dept: "Public Services Division", account: "General account", field: "Culture", budget: 120000000, basis: "Continuing programme", plan: "Q3 50% · Q4 50%", obligated: 100000000, spent: 100000000, carry: 20000000, carryType: "Accident", carryReason: "Committed, delayed", settle: "Recorded in settlement", disclosure: "Disclosed", review: "Done", note: "" },
  { no: "GB-09", title: "Records transfer transport", dept: "Records Division", account: "General account", field: "Public administration", budget: 45000000, basis: "Continuing programme", plan: "Q3 50% · Q4 50%", obligated: 40000000, spent: 40000000, carry: 5000000, carryType: "Accident", carryReason: "Committed, delayed", settle: "Recorded in settlement", disclosure: "Disclosed", review: "Done", note: "" },
  { no: "GB-10", title: "International records exchange", dept: "Policy Planning", account: "General account", field: "Public administration", budget: 200000000, basis: "New programme", plan: "Q2 40% · Q3 40% · Q4 20%", obligated: 180000000, spent: 170000000, carry: 30000000, carryType: "Accident", carryReason: "Bidding delay", settle: "Recorded in settlement", disclosure: "Disclosed", review: "Done", note: "" },
  { no: "GB-11", title: "Environmental monitoring equipment", dept: "Preservation Division", account: "General account", field: "Culture", budget: 75000000, basis: "Continuing programme", plan: "Q2 100%", obligated: 70000000, spent: 60000000, carry: 10000000, carryType: "Accident", carryReason: "Committed, delayed", unused: 5000000, unusedReason: "Balance could not be spent", settle: "Recorded in settlement", disclosure: "Disclosed", review: "Done", note: "" },
  { no: "GB-12", title: "Microfilm re-production", dept: "Preservation Division", account: "General account", field: "Culture", budget: 100000000, basis: "Continuing programme", plan: "Q1 50% · Q3 50%", obligated: 45000000, spent: 40000000, carry: 60000000, carryType: "Accident", carryReason: "Committed, delayed", settle: "Recorded in settlement", disclosure: "Disclosed", review: "Done", note: "" },
]);

export const SAMPLE_BAD_KO = BAD_KO;
export const SAMPLE_CLEAN_KO = CLEAN_KO;
export const SAMPLE_BAD_EN = BAD_EN;
export const SAMPLE_CLEAN_EN = CLEAN_EN;

export function sample(kind, lang = "ko") {
  const en = lang === "en";
  if (kind === "clean") return en ? CLEAN_EN : CLEAN_KO;
  return en ? BAD_EN : BAD_KO;
}
