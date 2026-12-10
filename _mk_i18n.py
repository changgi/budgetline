#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""index.html 의 한국어 문자열과 영어판을 짝지어 data/i18n-pairs.json 과 i18n.js 를 만든다.

번역은 data/_nodes.json 의 순서와 같은 TR 목록으로 준다(원문을 다시 타이핑하지 않기 위해).

사용법: python3 _mk_i18n.py          (누락 보고)
        python3 _mk_i18n.py --write  (파일 두 개를 쓴다)
"""
from __future__ import annotations

import json
import pathlib
import sys

ROOT = pathlib.Path(__file__).resolve().parent
RUNTIME = pathlib.Path("/workspace/_bjgroup/memorymark/i18n.js")

TITLE_EN = "Budgetline — where is the budget leaking?"
META_EN = {
    "og:locale": "en_US",
    "og:title": "Where is the budget leaking?",
    "og:description": "An execution rate is not enough. Carry-over needs a resolution and a reason, virement a policy-area limit, unused amounts a calculation and a reason. Never sent.",
    "twitter:title": "Budgetline — where is the budget leaking?",
    "twitter:description": "Explicit carry needs a council resolution, accident carry a statutory ground, virement a policy-area limit. Eight signals on a budget ledger.",
    "og:image:alt": "Budgetline screen — eight signals on a budget execution ledger",
}

TR = [
    "Budgetline — where is the budget leaking?",
    "Skip to the budget ledger",
    "Budgetline home",
    "Budget formulation and execution",
    "Main sections",
    "Register",
    "Verdict",
    "By programme",
    "To do",
    "Report",
    "Rules",
    "This budget,",
    "where is it leaking?",
    "A budget does not end with its formulation. The basis and the spending plan, obligations and spending against the budget, the council resolution for explicit carry-over and the statutory ground for accident carry-over, virement that stays inside a policy area and use that needs a resolution, the unused amount that falls out of the arithmetic and the reason for it, the settlement note and disclosure. This tool sets a budget execution ledger against eight signals and points, row by row, to what is blank or misaligned. An execution rate alone does not show where it leaks. Run it before the settlement is made, or before the budget is written again. The ledger is neither stored nor sent.",
    "Try the sample",
    "Check my own ledger",
    "How it judges",
    "sample programmes",
    "signals",
    "ledger fields",
    "sent",
    "Sample budget ledger, verdict summary",
    "Sample · 12 fictional budget lines",
    "12 rows · 24 fields",
    "25 findings",
    "Verdict mix — 1 sound · 2 basis or identity · 6 carry or transfer · 3 execution or unused",
    "Sound",
    "Basis & identity",
    "Carry & transfer",
    "Execution & unused",
    "Programme",
    "Where it leaks",
    "Preservation equipment purchase",
    "Spending over budget",
    "Obligation 270 million",
    "Stack extension works",
    "Carry-over defect",
    "No council resolution",
    "Outreach records training",
    "Transfer defect",
    "Beyond the policy budget",
    "Over budget",
    "Unexplained unused",
    "01 — Register",
    "One line per budget line is enough",
    "A header line, then one line per budget line. Commas and tabs both work, and a table copied from Excel pastes straight in. Amounts may be plain won figures or written as 150 million. Write the carry type as explicit, accident or continuing; the transfer type as virement, use or transfer of function; and the council report, disclosure and check as reported, disclosed and done. If the unused amount is left out, it is calculated as budget less spending and carry-over. The ledger is read inside the browser only.",
    "Budget formulation and execution register",
    "Choose a register file",
    "Sample — a ledger that leaks",
    "Sample — a ledger that can stand as a settlement",
    "Judge",
    "Clear",
    "Header example — line no, programme, department, account, policy area, budget, basis, spending plan, obligated, spent, transfer, transfer type, policy budget, council report, carry-over, carry type, carry reason, carry resolution, unused, unused reason, settlement, disclosure, self-check, note. Similar column names are recognised; missing ones are skipped.",
    "02 — Verdict",
    "Can this programme stand as a settlement?",
    "Each of the eight signals asks a different question. Line and identity: can the programme be fixed by number, department and budget? Budget basis: is the statutory duty, continuing or new programme recorded, with a resolution for spending before the budget took effect? Spending plan: is there a quarterly allocation? Execution: did obligations and spending stay inside the budget? Carry-over: do the type, reason, resolution and residual limit hold? Transfer: does virement stay inside the policy area, with the council report? Unused and settlement: is the remaining amount calculated and explained and stated in the settlement? Disclosure and check: are the budget disclosed and a self-check kept? Each signal loses points in proportion to the rows it catches.",
    "Register score",
    "High",
    "Medium",
    "Low",
    "Eight signals",
    "What was found",
    "Severity filter",
    "All",
    "03 — By programme",
    "Which programme to look at first",
    "One bar is one budget line, and its length is how much identity, basis, plan, execution, carry-over, transfer, settlement and disclosure that row carries. A low row is a programme that cannot yet stand as a settlement. Starting with the lines that overspent and the virements beyond their area leaves a list for a supplementary budget or a virement and a list to re-plan.",
    "Row completeness",
    "90 and above",
    "75–90",
    "Below 75",
    "Programme, spending, carry-over",
    "Issue filter",
    "Line & id",
    "Basis & plan",
    "Execution",
    "Settlement",
    "Executed",
    "Carry-over",
    "Unused",
    "04 — To do",
    "Three things to change now",
    "Start with the signal that lost the most. For a carry-over without its requirements, decide explicit or accident and check the reason and the resolution; for a virement beyond its area, re-read the policy budget and the council report. For an unexplained unused amount, write one line on why it remained and state the amount and reason in the settlement. After fixing, run the same ledger again and note how the score and the finding count moved.",
    "Check list",
    "05 — Report",
    "Put the conditions beside the numbers",
    "How many out of how many, the totals of budget and spending, and against which rules. The report does not judge the legality of spending or the performance of a programme; it lists what to look at again before the settlement is made.",
    "Copy text",
    "Save Markdown",
    "Save TXT",
    "Save JSON",
    "Save CSV",
    "Print · PDF",
    "06 — Rules",
    "What is counted, and what is not",
    "A budget cannot leave its purpose",
    "Article 47 of the Local Finance Act prohibits using expenditure for a purpose other than the one set in the budget. Article 47-2 in principle prohibits use between policy areas and allows it only where the budget already carries the local council's resolution; transfers of function on reorganisations are reported to the council quarterly. Article 49 allows the virement of unit-programme or object amounts within each policy area's budget, forbids virement for a programme not in the budget or against the council's intent, and requires quarterly reporting and a settlement note. This tool sets the virement amount against the policy budget and use against the council resolution.",
    "Carry-over has two doors",
    "Article 50 separates explicit and accident carry-over. Explicit carry is an amount expected not to be spent within the year, stated in the budget with the council's prior resolution. Accident carry is expenditure committed within the year but unavoidably unpaid, expenditure on a contract that takes long after the notice, compensation for a public works project, or routine expense. Continuing works carry year by year until completion. This tool checks whether the carry exceeds the residual, whether explicit carry has a resolution, and whether an accident ground matches the statute.",
    "Unused and settlement are arithmetic",
    "The unused amount is the budget less spending and carry-over. This tool calculates it, reconciles it with the figure written in the ledger, and asks for a reason where an amount remains. Spending or obligation above budget, carry-over beyond the residual, explicit carry without resolution and transfer beyond its policy area close the settlement gate regardless of score. A low execution rate is not a fault in itself, but an unexplained low rate cannot be defended in a settlement.",
    "A low score means “this programme cannot yet stand as a settlement”. It is not a judgment on the legality of spending, the performance of the programme or the responsibility of a manager, and does not replace an audit or the settlement review. Where an ordinance or rule sets another value, that value prevails. This page is not an audit or a staff appraisal.",
    "A static page that compares a budget formulation, execution, carry-over and unused ledger against eight signals and points, row by row, to gaps in basis, plan, over-budget execution, carry-over requirements, virement limits, unused reasons and settlement notes. The ledger is neither stored nor sent anywhere.",
    "Footer links",
    "GitHub repository",
    "Guide",
    "MIT licence",
    "Made by",
    "© 2026 Song Chang-gi · MIT License · no personal data",
    "Version",
    "· zero external CDN · static page",
]


def main() -> int:
    nodes = json.loads((ROOT / "data" / "_nodes.json").read_text(encoding="utf-8"))
    if len(nodes) != len(TR):
        print(f"노드 {len(nodes)}개 · 번역 {len(TR)}개 — 개수가 다릅니다")
        return 1
    pairs = dict(zip(nodes, TR))
    if "--write" not in sys.argv:
        print(f"OK — {len(pairs)} 키")
        return 0

    (ROOT / "data/i18n-pairs.json").write_text(
        json.dumps({"title": TITLE_EN, "meta": META_EN, "dict": pairs}, ensure_ascii=False, indent=2) + "\n",
        encoding="utf-8",
    )
    body = json.dumps(pairs, ensure_ascii=False, indent=0)
    runtime_src = RUNTIME.read_text(encoding="utf-8")
    tail = runtime_src.split('  var SITE_CSS = "";', 1)[1]
    head = """/*!
 * i18n.js — KO/EN bilingual overlay, zero network requests. (i18n.template v2.1 런타임)
 *
 * Dictionary keys are Korean strings exactly as rendered; values are the English edition.
 * Language resolution: ?lang=ko|en → localStorage i18n-lang → timezone/language.
 */
(function () {
  'use strict';

  var DICT = """ + body + """;
  var RULES = [];
  var TITLE_EN = """ + json.dumps(TITLE_EN, ensure_ascii=False) + """;
  var META_EN = """ + json.dumps(META_EN, ensure_ascii=False) + """;
  var SITE_CSS = "";""" + tail
    (ROOT / "i18n.js").write_text(head, encoding="utf-8")
    print(f"wrote i18n.js ({len(pairs)} keys) and data/i18n-pairs.json")
    return 0


if __name__ == "__main__":
    sys.exit(main())
