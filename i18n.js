/*!
 * i18n.js — KO/EN bilingual overlay, zero network requests. (i18n.template v2.1 런타임)
 *
 * Dictionary keys are Korean strings exactly as rendered; values are the English edition.
 * Language resolution: ?lang=ko|en → localStorage i18n-lang → timezone/language.
 */
(function () {
  'use strict';

  var DICT = {
"Budgetline — 그 예산, 어디서 새고 있나": "Budgetline — where is the budget leaking?",
"예산 대장 넣기로 바로 가기": "Skip to the budget ledger",
"Budgetline 홈": "Budgetline home",
"세출예산 편성·집행": "Budget formulation and execution",
"주요 섹션": "Main sections",
"대장": "Register",
"판정": "Verdict",
"사업별": "By programme",
"할 일": "To do",
"보고서": "Report",
"기준": "Rules",
"그 예산,": "This budget,",
"어디서 새고 있나": "where is it leaking?",
"예산은 편성으로 끝나지 않습니다. 편성 근거와 집행 계획, 예산 대비 지출원인행위와 집행액, 명시이월의 의회 의결과 사고이월의 법정 사유, 정책사업 안에서만 되는 전용과 의회 의결이 필요한 이용, 계산으로 남는 불용액과 그 사유, 결산서 명시와 공개. 이 도구는 세출예산 대장을 여덟 개의 신호와 견주어 비어 있거나 어긋난 자리를 행 번호로 먼저 짚습니다. 집행률 하나로는 어디서 새는지 보이지 않습니다. 결산서를 만들기 전에, 또는 예산을 다시 짜기 전에 한 번 돌려 보세요. 대장은 저장되지도 전송되지도 않습니다.": "A budget does not end with its formulation. The basis and the spending plan, obligations and spending against the budget, the council resolution for explicit carry-over and the statutory ground for accident carry-over, virement that stays inside a policy area and use that needs a resolution, the unused amount that falls out of the arithmetic and the reason for it, the settlement note and disclosure. This tool sets a budget execution ledger against eight signals and points, row by row, to what is blank or misaligned. An execution rate alone does not show where it leaks. Run it before the settlement is made, or before the budget is written again. The ledger is neither stored nor sent.",
"바로 판정하기": "Try the sample",
"내 대장 넣기": "Check my own ledger",
"판정 기준": "How it judges",
"표본 사업": "sample programmes",
"판정 신호": "signals",
"대장 항목": "ledger fields",
"전송": "sent",
"표본 세출예산 대장 판정 요약": "Sample budget ledger, verdict summary",
"표본 · 가상 세출예산 12건": "Sample · 12 fictional budget lines",
"12행 · 24열": "12 rows · 24 fields",
"지적 25건": "25 findings",
"사업별 판정 분포 — 정상 1 · 근거와 식별 2 · 이월과 전용 6 · 집행과 불용 3": "Verdict mix — 1 sound · 2 basis or identity · 6 carry or transfer · 3 execution or unused",
"정상": "Sound",
"근거·식별": "Basis & identity",
"이월·전용": "Carry & transfer",
"집행·불용": "Execution & unused",
"사업": "Programme",
"새는 곳": "Where it leaks",
"기록물 보존장비 도입": "Preservation equipment purchase",
"예산 초과 집행": "Spending over budget",
"원인행위 2.7억": "Obligation 270 million",
"서고 증축공사": "Stack extension works",
"이월 요건 미비": "Carry-over defect",
"명시이월 의결 없음": "No council resolution",
"찾아가는 기록교육 운영": "Outreach records training",
"전용 요건 미비": "Transfer defect",
"정책사업 범위 초과": "Beyond the policy budget",
"예산 초과": "Over budget",
"불용 사유 없음": "Unexplained unused",
"01 — 대장": "01 — Register",
"세부사업 한 건에 한 줄이면 됩니다": "One line per budget line is enough",
"머리글 한 줄과 세부사업 한 건당 한 줄입니다. 쉼표와 탭을 모두 받고, 엑셀에서 복사한 표를 붙여넣어도 됩니다. 금액은 원 단위 숫자나 “1억 5천만”처럼 적어도 됩니다. 이월 구분은 명시·사고·계속비, 이동 구분은 전용·이용·이체로 적고, 의회 제출·공개·점검은 제출·공개·완료처럼 적습니다. 불용액을 적지 않으면 예산에서 집행과 이월을 뺀 값으로 계산합니다. 대장은 브라우저 안에서만 읽습니다.": "A header line, then one line per budget line. Commas and tabs both work, and a table copied from Excel pastes straight in. Amounts may be plain won figures or written as 150 million. Write the carry type as explicit, accident or continuing; the transfer type as virement, use or transfer of function; and the council report, disclosure and check as reported, disclosed and done. If the unused amount is left out, it is calculated as budget less spending and carry-over. The ledger is read inside the browser only.",
"세출예산 편성·집행 대장": "Budget formulation and execution register",
"대장 파일 고르기": "Choose a register file",
"표본 — 새고 있는 대장": "Sample — a ledger that leaks",
"표본 — 결산서로 선 대장": "Sample — a ledger that can stand as a settlement",
"판정하기": "Judge",
"비우기": "Clear",
"머리글 예 — 세부사업번호, 사업명, 부서, 회계, 분야·정책사업, 예산액, 편성근거, 집행계획, 지출원인행위, 집행액, 전용·이용액, 이동구분, 정책사업예산액, 의회제출, 이월액, 이월구분, 이월사유, 이월의결, 불용액, 불용사유, 결산명시, 공개, 자체점검, 비고. 열 이름이 조금 달라도 알아보고, 없는 열은 건너뜁니다.": "Header example — line no, programme, department, account, policy area, budget, basis, spending plan, obligated, spent, transfer, transfer type, policy budget, council report, carry-over, carry type, carry reason, carry resolution, unused, unused reason, settlement, disclosure, self-check, note. Similar column names are recognised; missing ones are skipped.",
"02 — 판정": "02 — Verdict",
"이 사업은 결산서로 설 수 있는가": "Can this programme stand as a settlement?",
"여덟 신호는 각각 다른 질문을 합니다. 편성·식별은 번호와 부서·예산액으로 이 사업을 특정할 수 있는가, 편성 근거는 법정 의무·계속·신규와 성립전 의결이 있는가, 집행 계획은 분기 배분이 있는가, 집행은 원인행위와 지출이 예산 안에서 움직였는가, 이월은 구분·사유·의회 의결·잔액 한도가 맞는가, 이용·전용은 정책사업 범위와 의회 제출이 맞는가, 불용·결산은 남은 금액의 계산과 사유·결산 명시가 있는가, 공개·점검은 예산 공개와 자체 점검이 있는가입니다. 각 신호는 그 신호에 걸린 행의 비율만큼 점수를 잃습니다.": "Each of the eight signals asks a different question. Line and identity: can the programme be fixed by number, department and budget? Budget basis: is the statutory duty, continuing or new programme recorded, with a resolution for spending before the budget took effect? Spending plan: is there a quarterly allocation? Execution: did obligations and spending stay inside the budget? Carry-over: do the type, reason, resolution and residual limit hold? Transfer: does virement stay inside the policy area, with the council report? Unused and settlement: is the remaining amount calculated and explained and stated in the settlement? Disclosure and check: are the budget disclosed and a self-check kept? Each signal loses points in proportion to the rows it catches.",
"대장 점수": "Register score",
"높음": "High",
"보통": "Medium",
"낮음": "Low",
"여덟 신호": "Eight signals",
"발견한 것": "What was found",
"심각도 필터": "Severity filter",
"전체": "All",
"03 — 사업별": "03 — By programme",
"어느 사업부터 다시 볼까": "Which programme to look at first",
"막대 하나가 세부사업 한 건이고, 길이는 그 행에 식별·근거·계획·집행·이월·전용·정산·공개가 얼마나 붙었는지입니다. 점수가 낮은 행은 “아직 결산서로 서지 못하는 사업”입니다. 예산을 넘긴 사업과 범위를 벗어난 전용부터 손대면, 추경이나 전용으로 풀 목록과 집행을 다시 세울 목록을 나눌 수 있습니다.": "One bar is one budget line, and its length is how much identity, basis, plan, execution, carry-over, transfer, settlement and disclosure that row carries. A low row is a programme that cannot yet stand as a settlement. Starting with the lines that overspent and the virements beyond their area leaves a list for a supplementary budget or a virement and a list to re-plan.",
"행별 완성도": "Row completeness",
"90점 이상": "90 and above",
"75–90점": "75–90",
"75점 미만": "Below 75",
"사업·집행·이월": "Programme, spending, carry-over",
"문제 유형 필터": "Issue filter",
"편성·식별": "Line & id",
"근거·계획": "Basis & plan",
"집행": "Execution",
"정산·공개": "Settlement",
"집행률": "Executed",
"이월": "Carry-over",
"불용": "Unused",
"04 — 할 일": "04 — To do",
"이번에 바꿀 세 가지": "Three things to change now",
"점수를 가장 많이 잃은 신호부터 정합니다. 이월 요건이 빠진 사업은 명시인지 사고인지 가리고 사유와 의결을 확인하며, 범위를 넘은 전용은 정책사업 예산액과 의회 제출을 다시 봅니다. 불용 사유가 없는 사업은 남은 금액이 왜 남았는지 한 줄로 남기고, 결산서에 금액과 이유를 적습니다. 고친 뒤 같은 대장을 다시 넣어 점수와 지적 수가 어떻게 움직이는지 남기세요.": "Start with the signal that lost the most. For a carry-over without its requirements, decide explicit or accident and check the reason and the resolution; for a virement beyond its area, re-read the policy budget and the council report. For an unexplained unused amount, write one line on why it remained and state the amount and reason in the settlement. After fixing, run the same ledger again and note how the score and the finding count moved.",
"확인 목록": "Check list",
"05 — 보고서": "05 — Report",
"숫자에 조건을 붙여": "Put the conditions beside the numbers",
"몇 건 가운데 몇 건인지, 예산과 집행의 합계가 얼마인지, 어떤 기준으로 보았는지를 함께 적습니다. 이 보고서는 집행의 적법성이나 사업 성과를 판정하지 않고, 결산서를 만들기 전에 다시 볼 자리를 정리할 뿐입니다.": "How many out of how many, the totals of budget and spending, and against which rules. The report does not judge the legality of spending or the performance of a programme; it lists what to look at again before the settlement is made.",
"문장 복사": "Copy text",
"Markdown 저장": "Save Markdown",
"TXT 저장": "Save TXT",
"JSON 저장": "Save JSON",
"CSV 저장": "Save CSV",
"인쇄 · PDF": "Print · PDF",
"06 — 기준": "06 — Rules",
"무엇을 세고, 무엇은 세지 않는가": "What is counted, and what is not",
"예산은 목적 밖으로 나갈 수 없다": "A budget cannot leave its purpose",
"「지방재정법」 제47조는 세출예산에서 정한 목적 외 사용을 금지합니다. 제47조의2는 각 정책사업 간 예산의 이용을 원칙적으로 금지하되 미리 예산으로 지방의회의 의결을 거친 경우에만 허용하고, 기구·직제·정원 변동에 따른 이체는 분기마다 의회에 제출하도록 합니다. 제49조는 각 정책사업 내의 예산액 범위에서 단위사업 또는 목의 금액을 전용할 수 있게 하면서, 예산에 계상되지 않은 사업·의회가 의결한 취지와 다른 집행에는 전용을 금지하고, 전용 내역의 분기 제출과 결산서 명시를 요구합니다. 이 도구는 전용액을 정책사업 예산액과, 이용을 의회 의결과 견줍니다.": "Article 47 of the Local Finance Act prohibits using expenditure for a purpose other than the one set in the budget. Article 47-2 in principle prohibits use between policy areas and allows it only where the budget already carries the local council's resolution; transfers of function on reorganisations are reported to the council quarterly. Article 49 allows the virement of unit-programme or object amounts within each policy area's budget, forbids virement for a programme not in the budget or against the council's intent, and requires quarterly reporting and a settlement note. This tool sets the virement amount against the policy budget and use against the council resolution.",
"이월은 두 개의 문": "Carry-over has two doors",
"제50조는 명시이월과 사고이월을 구분합니다. 명시이월은 경비의 성질상 연도 안에 지출을 마치지 못할 것이 예상되어 그 취지를 예산에 밝혀 미리 지방의회의 의결을 얻은 금액이고, 사고이월은 회계연도 안에 지출원인행위를 하고 불가피하게 지출하지 못한 경비, 입찰공고 후 원인행위까지 오래 걸리는 경비, 공익사업의 손실보상비, 경상적 성격의 경비 가운데 하나입니다. 계속비는 사업완성 연도까지 차례로 이월합니다. 이 도구는 이월액이 잔액을 넘는지, 명시이월에 의결이 있는지, 사고이월 사유가 법정 사유에 닿는지를 봅니다.": "Article 50 separates explicit and accident carry-over. Explicit carry is an amount expected not to be spent within the year, stated in the budget with the council's prior resolution. Accident carry is expenditure committed within the year but unavoidably unpaid, expenditure on a contract that takes long after the notice, compensation for a public works project, or routine expense. Continuing works carry year by year until completion. This tool checks whether the carry exceeds the residual, whether explicit carry has a resolution, and whether an accident ground matches the statute.",
"불용과 결산은 계산이다": "Unused and settlement are arithmetic",
"불용액은 예산액에서 집행액과 이월액을 뺀 값입니다. 이 도구는 그 값을 계산해 대장에 적힌 불용액과 맞추고, 남은 금액이 있으면 사유를 요구합니다. 예산을 넘긴 원인행위나 잔액을 넘는 이월, 의결 없는 명시이월, 범위를 넘는 전용이 한 행이라도 있으면 점수와 별개로 결산 게이트를 닫습니다. 집행률이 낮은 것 자체는 잘못이 아니지만, 사유 없이 낮게 남는 것은 결산서에서 설명되지 않습니다.": "The unused amount is the budget less spending and carry-over. This tool calculates it, reconciles it with the figure written in the ledger, and asks for a reason where an amount remains. Spending or obligation above budget, carry-over beyond the residual, explicit carry without resolution and transfer beyond its policy area close the settlement gate regardless of score. A low execution rate is not a fault in itself, but an unexplained low rate cannot be defended in a settlement.",
"낮은 점수는 “이 사업은 아직 결산서로 서지 못한다”는 뜻입니다. 집행의 적법성이나 사업 성과, 담당자의 책임에 대한 판단이 아니며, 감사·결산 심사를 대신하지 않습니다. 조례와 예규가 다른 값을 두면 그 값이 우선입니다. 이 페이지는 감사나 인사 평가가 아닙니다.": "A low score means “this programme cannot yet stand as a settlement”. It is not a judgment on the legality of spending, the performance of the programme or the responsibility of a manager, and does not replace an audit or the settlement review. Where an ordinance or rule sets another value, that value prevails. This page is not an audit or a staff appraisal.",
"세출예산 편성·집행·이월·불용 대장을 여덟 신호와 견주어, 편성 근거·집행 계획·예산 초과·이월 요건·전용 범위·불용 사유·결산 명시의 빈 자리를 행 번호로 짚는 정적 페이지입니다. 대장을 저장하거나 어디로 보내지 않습니다.": "A static page that compares a budget formulation, execution, carry-over and unused ledger against eight signals and points, row by row, to gaps in basis, plan, over-budget execution, carry-over requirements, virement limits, unused reasons and settlement notes. The ledger is neither stored nor sent anywhere.",
"바닥글 링크": "Footer links",
"GitHub 저장소": "GitHub repository",
"사용 안내": "Guide",
"MIT 라이선스": "MIT licence",
"만든 사람": "Made by",
"© 2026 송창기 · MIT License · 개인정보 처리 없음": "© 2026 Song Chang-gi · MIT License · no personal data",
"버전": "Version",
"· 외부 CDN 0 · 정적 페이지": "· zero external CDN · static page"
};
  var RULES = [];
  var TITLE_EN = "Budgetline — where is the budget leaking?";
  var META_EN = {"og:locale": "en_US", "og:title": "Where is the budget leaking?", "og:description": "An execution rate is not enough. Carry-over needs a resolution and a reason, virement a policy-area limit, unused amounts a calculation and a reason. Never sent.", "twitter:title": "Budgetline — where is the budget leaking?", "twitter:description": "Explicit carry needs a council resolution, accident carry a statutory ground, virement a policy-area limit. Eight signals on a budget ledger.", "og:image:alt": "Budgetline screen — eight signals on a budget execution ledger"};
  var SITE_CSS = "";

  var KO = /[\uac00-\ud7af]/;
  var KO_G = /[\uac00-\ud7af]/g;
  var LS_KEY = 'i18n-lang';
  var BOT = /bot|crawl|spider|slurp|bingpreview|facebookexternalhit|embedly|pinterest|kakaotalk|telegrambot|whatsapp|discordbot/i;

  var script = document.currentScript || document.querySelector('script[src*="i18n.js"]');
  var ds = (script && script.dataset) || {};
  var slotSel = ds.slot || '';
  var baseLang = (ds.base || 'ko').toLowerCase().slice(0, 2) === 'en' ? 'en' : 'ko';
  if (ds.key) LS_KEY = ds.key;

  var params = null;
  try { params = new URLSearchParams(location.search); } catch (e) { params = null; }

  function paramLang() {
    try {
      var v = String((params && params.get('lang')) || '').toLowerCase();
      return v === 'en' || v === 'ko' ? v : '';
    } catch (e) { return ''; }
  }

  function storedLang() {
    try {
      var v = String(localStorage.getItem(LS_KEY) || '').toLowerCase();
      return v === 'en' || v === 'ko' ? v : '';
    } catch (e) { return ''; }
  }

  function remember(lang) {
    try { localStorage.setItem(LS_KEY, lang); } catch (e) { /* private mode */ }
  }

  function autoLang() {
    try {
      if (BOT.test(navigator.userAgent || '')) return baseLang;
      var tz = '';
      try { tz = Intl.DateTimeFormat().resolvedOptions().timeZone || ''; } catch (e) { tz = ''; }
      var nav = String(navigator.language || navigator.userLanguage || '').toLowerCase();
      if (tz === 'Asia/Seoul' || nav.indexOf('ko') === 0) return 'ko';
      return 'en';
    } catch (e) { return baseLang; }
  }

  var qLang = paramLang();
  var lang, source;
  if (qLang) {
    lang = qLang;
    source = 'url';
    remember(lang);          // a shared ?lang=en link keeps its language on later pages
  } else {
    var s = storedLang();
    if (s) { lang = s; source = 'stored'; }
    else { lang = autoLang(); source = 'auto'; }
  }
  var isEN = lang === 'en';

  /* 계열 내비(hub-nav.js)가 실행 순서와 무관하게 같은 언어를 보도록 즉시 동기화한다. */
  try {
    document.documentElement.lang = lang;
    document.documentElement.setAttribute('data-lang', lang);
    document.documentElement.setAttribute('data-i18n-source', source);
  } catch (e) { /* noop */ }

  function norm(s) { return String(s == null ? '' : s).replace(/\s+/g, ' ').trim(); }

  function lookup(s) {
    var k = norm(s);
    if (!k || !KO.test(k)) return null;
    return Object.prototype.hasOwnProperty.call(DICT, k) ? DICT[k] : null;
  }

  /* Dynamic strings (counts, dates, numbers) — an ordered rule list per site. */
  /* 억원 → KRW with a readable magnitude (437억원 → KRW 43.7bn, 74,000억원 → KRW 7.4tn). */
  function eok(n) {
    if (!isFinite(n)) return null;
    var v, u;
    if (n >= 10000) { v = n / 10000; u = 'tn'; }
    else if (n >= 10) { v = n / 10; u = 'bn'; }
    else { v = n * 100; u = 'm'; }
    var d = v >= 100 ? 0 : 1;
    return 'KRW ' + v.toFixed(d).replace(/\.0$/, '') + u;
  }

  function ruleify(s) {
    if (!KO.test(s)) return null;
    var out = s;
    for (var i = 0; i < RULES.length; i++) {
      var r = RULES[i], fmt = r[3] || '';
      try {
        if (fmt === 'eok') {
          out = out.replace(new RegExp(r[0], r[1] || 'g'), function (m, g1) {
            var t = eok(parseFloat(String(g1).replace(/,/g, '')));
            return t == null ? m : t;
          });
        } else {
          out = out.replace(new RegExp(r[0], r[1] || 'g'), r[2]);
        }
      } catch (e) { /* noop */ }
    }
    /* Accept a partial rule pass when most of the Korean is gone — the echo of a
       user's own query (?q=진료기록부) legitimately stays in Korean. */
    if (out === s) return null;
    var before = (s.match(KO_G) || []).length, after = (out.match(KO_G) || []).length;
    return !after || after <= before * 0.4 ? out : null;
  }

  var ATTRS = ['placeholder', 'aria-label', 'title', 'alt', 'aria-description'];

  function applyAttrs(root) {
    var els = root.querySelectorAll('[placeholder],[aria-label],[title],[alt],[aria-description]');
    for (var i = 0; i < els.length; i++) {
      var el = els[i], tag = (el.tagName || '').toLowerCase();
      if (tag === 'script' || tag === 'style') continue;
      for (var j = 0; j < ATTRS.length; j++) {
        var a = ATTRS[j], v = el.getAttribute(a);
        if (!v || !KO.test(v)) continue;
        var t = lookup(v) || ruleify(v);
        if (t != null) el.setAttribute(a, t);
      }
    }
  }

  /* A text node inside <pre>/<code> can hold several lines; translate line by line so the
     terminal layout and its indentation survive. */
  function applyLines(n) {
    var raw = n.nodeValue;
    if (raw.indexOf('\n') < 0) return null;
    var lines = raw.split('\n'), hit = false;
    for (var i = 0; i < lines.length; i++) {
      var m = lines[i].match(/^(\s*)([\s\S]*?)(\s*)$/);
      if (!m || !KO.test(m[2])) continue;
      var t = lookup(m[2]) || ruleify(m[2]);
      if (t != null) { lines[i] = m[1] + t + m[3]; hit = true; }
    }
    return hit ? lines.join('\n') : null;
  }

  function applyTextNodes(root) {
    var walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, null);
    var jobs = [], n, t, r;
    while ((n = walker.nextNode())) {
      if (!n.nodeValue || !KO.test(n.nodeValue)) continue;
      var parent = (n.parentNode && n.parentNode.nodeName || '').toLowerCase();
      if (parent === 'script' || parent === 'style') continue;   /* JS/CSS 문자열은 건드리지 않는다 */
      t = lookup(n.nodeValue);
      if (t != null) { jobs.push([n, t, 1]); continue; }
      var pl = applyLines(n);
      if (pl != null) { jobs.push([n, pl, 0]); continue; }
      r = ruleify(n.nodeValue);
      if (r != null) jobs.push([n, r, 0]);
    }
    for (var i = 0; i < jobs.length; i++) {
      if (!jobs[i][2]) { jobs[i][0].nodeValue = jobs[i][1]; continue; }
      var raw = jobs[i][0].nodeValue;
      var lead = (raw.match(/^\s*/) || [''])[0];
      var trail = (raw.match(/\s*$/) || [''])[0];
      jobs[i][0].nodeValue = lead + jobs[i][1] + trail;
    }
  }

  /* Block pass: a sentence split by inline markup (<b>, <br>, <em>) is matched whole.
     Only an element that holds Korean in its *own* text nodes qualifies — a decorative
     container (<div class="ph"><span class="dots">…</span><b>실측 규모</b></div>) whose
     Korean sits inside styled children keeps its structure; the child is translated by
     the text-node pass instead. Interactive or media descendants are never replaced
     unless the EN edition carries its own <a>/<button> markup. */
  var BLOCK_SEL = 'h1,h2,h3,h4,h5,h6,p,li,td,th,summary,figcaption,dt,dd,blockquote,caption,label,div,strong,em,b,small';
  var GUARD = 'a,button,input,select,textarea,img,svg,video,iframe,audio,[role="button"],[onclick]';

  function ownText(el) {
    var s = '';
    for (var n = el.firstChild; n; n = n.nextSibling) {
      if (n.nodeType === 3) s += n.nodeValue;
    }
    return s;
  }

  function applyBlocks(root) {
    var els = root.querySelectorAll(BLOCK_SEL);
    for (var i = 0; i < els.length; i++) {
      var el = els[i];
      if (!el.children.length) continue;
      if (!KO.test(ownText(el))) continue;
      if (!KO.test(el.textContent)) continue;
      var t = lookup(el.innerText) || lookup(el.textContent);
      if (t == null) continue;
      if (el.querySelector(GUARD) && t.indexOf('<a ') === -1 && t.indexOf('<button') === -1) continue;
      el.innerHTML = t;
    }
  }

  function setMeta() {
    if (!isEN) return;
    if (TITLE_EN && document.title !== TITLE_EN) document.title = TITLE_EN;
    for (var k in META_EN) {
      if (!Object.prototype.hasOwnProperty.call(META_EN, k)) continue;
      var el = document.querySelector('meta[name="' + k + '"],meta[property="' + k + '"]');
      if (el) el.setAttribute('content', META_EN[k]);
    }
  }

  var applying = false;
  function applyAll() {
    if (applying) return;
    applying = true;
    try {
      if (document.body) {
        applyBlocks(document.body);
        applyTextNodes(document.body);
        applyAttrs(document.body);
      }
      setMeta();
    } finally { applying = false; }
  }

  /* ── KO/EN control — header slot, fixed pill as fallback ─────────────────── */
  var CSS = '' +
    '.ls{--ls-line:rgba(127,127,127,.42);--ls-hover:rgba(127,127,127,.14);--ls-on:rgba(127,127,127,.20);' +
    '--ls-ink:#0f172a;color:var(--ls-ink);' +
    'display:inline-flex;align-items:center;gap:0;flex:0 0 auto;padding:2px;border:1px solid var(--ls-line);' +
    'border-radius:999px;font:800 12px/1 ui-sans-serif,system-ui,-apple-system,"Segoe UI",Roboto,"Apple SD Gothic Neo","Malgun Gothic",sans-serif;' +
    'letter-spacing:.04em;vertical-align:middle}' +
    '.ls[data-ink="light"]{--ls-ink:#f5f7fa;--ls-line:rgba(255,255,255,.46);--ls-hover:rgba(255,255,255,.16);--ls-on:rgba(255,255,255,.24)}' +
    '.ls a{display:inline-flex;align-items:center;justify-content:center;min-width:44px;min-height:44px;padding:0 10px;' +
    'border-radius:999px;color:var(--ls-ink);text-decoration:none;transition:background-color .18s,color .18s}' +
    '.ls a:hover{background:var(--ls-hover)}' +
    '.ls a:focus-visible{outline:2px solid currentColor;outline-offset:2px}' +
    '.ls a[aria-current="true"]{background:var(--ls-on);text-decoration:underline;text-underline-offset:3px;text-decoration-thickness:2px}' +
    '.ls-sep{width:1px;height:14px;background:var(--ls-line)}' +
    '.ls .ls-d{display:contents}' +
    '.ls .ls-m{display:none}' +
    '@media (max-width:640px){.ls .ls-d{display:none}.ls .ls-m{display:inline-flex}}' +
    /* 떠 있는 필: backdrop-filter/transform 이 걸린 헤더 안에서는 position:fixed 의 기준이
       그 헤더가 되므로 body 로 옮겨 단다. 어두운 판 위에서도 4.5:1 이 넘는 밝은 잉크. */
    '.ls[data-placed="float"]{position:fixed;left:12px;bottom:calc(12px + env(safe-area-inset-bottom));z-index:2147483000;' +
    '--ls-ink:#f8fafc;--ls-line:rgba(255,255,255,.46);--ls-hover:rgba(255,255,255,.16);--ls-on:rgba(255,255,255,.24);' +
    'background:rgba(18,22,30,.92);-webkit-backdrop-filter:blur(12px);backdrop-filter:blur(12px);' +
    'box-shadow:0 6px 22px rgba(0,0,0,.28)}' +
    '.ls[data-placed="float"] a{min-width:44px;min-height:44px}' +
    '#ls-fixed{position:fixed;left:12px;bottom:calc(12px + env(safe-area-inset-bottom));z-index:2147483000;' +
    'background:rgba(18,22,30,.92);color:#f8fafc;--ls-ink:#f8fafc;--ls-line:rgba(255,255,255,.46);' +
    '--ls-hover:rgba(255,255,255,.16);--ls-on:rgba(255,255,255,.24);' +
    '-webkit-backdrop-filter:blur(12px);backdrop-filter:blur(12px);box-shadow:0 6px 22px rgba(0,0,0,.28)}' +
    '#ls-fixed a{min-width:44px;min-height:44px}' +
    '#ls-fixed[data-inv="1"]{background:rgba(255,255,255,.94);color:#0f172a;--ls-ink:#0f172a;' +
    '--ls-line:rgba(15,23,42,.20);--ls-hover:rgba(15,23,42,.06);--ls-on:rgba(15,23,42,.12)}' +
    '@media print{.ls,#ls-fixed{display:none}}';

  function hrefFor(target) {
    var u;
    try { u = new URL(location.href); } catch (e) {
      return target === 'en' ? '?lang=en' : '?lang=ko';
    }
    u.searchParams.set('lang', target);   /* KO 쪽도 lang=ko 로 못 박아 공유·재방문에 같은 언어가 뜨게 */
    return u.pathname + (u.search || '') + u.hash;
  }

  function esc(s) { return String(s).replace(/"/g, '%22').replace(/</g, '%3C'); }

  function buildSwitch() {
    if (document.getElementById('ls-fixed') || document.querySelector('.ls')) return;
    var st = document.createElement('style');
    st.textContent = CSS + SITE_CSS;
    document.head.appendChild(st);

    var box = document.createElement('div');
    box.className = 'ls';
    box.setAttribute('data-ink', ds.ink || 'dark');
    box.setAttribute('role', 'group');
    box.setAttribute('aria-label', isEN ? 'Language' : 'Language / 언어');
    box.innerHTML =
      '<span class="ls-d">' +
      '<a href="' + esc(hrefFor('ko')) + '" lang="ko" hreflang="ko" data-set="ko"' + (isEN ? '' : ' aria-current="true"') + '>KO</a>' +
      '<span class="ls-sep" aria-hidden="true"></span>' +
      '<a href="' + esc(hrefFor('en')) + '" lang="en" hreflang="en" data-set="en"' + (isEN ? ' aria-current="true"' : '') + '>EN</a>' +
      '</span>' +
      '<a class="ls-m" href="' + esc(hrefFor(isEN ? 'ko' : 'en')) + '" lang="' + (isEN ? 'ko' : 'en') + '"' +
      ' data-set="' + (isEN ? 'ko' : 'en') + '" hreflang="' + (isEN ? 'ko' : 'en') + '"' +
      ' aria-label="' + (isEN ? 'View in Korean' : 'View in English') + '">' +
      (isEN ? 'KO' : 'EN') + '</a>';

    /* 토글 클릭 = 수동 선택 → localStorage 에 남겨 다음 페이지·재방문에도 유지. */
    box.addEventListener('click', function (e) {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      var a = e.target;
      while (a && a !== box && !(a.getAttribute && a.getAttribute('data-set'))) a = a.parentNode;
      if (a && a !== box) remember(a.getAttribute('data-set'));
    });

    var host = null;
    if (slotSel) {
      try { host = document.querySelector(slotSel); } catch (e) { host = null; }
    }

    function narrow() {
      try { return window.matchMedia('(max-width:640px)').matches; } catch (e) { return false; }
    }
    /* 헤더에 backdrop-filter 가 있으면 fixed 자식이 뷰포트가 아니라 그 헤더 기준으로
       놓인다 → body 로 옮긴다(transform 은 애니메이션 중인 헤더까지 끌어내지 않도록 보지 않는다). */
    function filtered(el) {
      try {
        var cs = window.getComputedStyle(el);
        var v = cs.backdropFilter || cs.webkitBackdropFilter || '';
        return !!v && v !== 'none';
      } catch (e) { return false; }
    }
    function place() {
      if (!host) {
        box.id = 'ls-fixed';
        box.setAttribute('data-placed', 'float');
        if (box.parentNode !== document.body) document.body.appendChild(box);
        return;
      }
      var float = narrow() || filtered(host);
      var target = float ? document.body : host;
      if (box.parentNode !== target) target.appendChild(box);
      box.setAttribute('data-placed', float ? 'float' : 'header');
    }
    place();
    if (window.matchMedia) {
      try {
        var mq = window.matchMedia('(max-width:640px)');
        if (mq.addEventListener) mq.addEventListener('change', place);
        else if (mq.addListener) mq.addListener(place);
      } catch (e) { /* noop */ }
    }
    window.addEventListener('resize', place, { passive: true });
  }

  function start() {
    if (isEN) applyAll();
    buildSwitch();
    if (!isEN) return;
    // dynamic content (React views, hub-nav, tab panels) — re-apply as it appears
    var pending = false;
    var obs = new MutationObserver(function () {
      if (pending) return;
      pending = true;
      setTimeout(function () { pending = false; applyAll(); }, 60);
    });
    obs.observe(document.body, { childList: true, subtree: true, characterData: true });
  }

  function boot() {
    var delay = Number(ds.delay || 0);
    if (ds.when === 'load') setTimeout(start, delay || 150);
    else start();
  }
  if (document.readyState === 'complete') boot();
  else if (ds.when === 'load') window.addEventListener('load', boot);
  else if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
