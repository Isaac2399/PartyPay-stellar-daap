# Appendix D · PartyPay Instaward Completion Report

**Project:** PartyPay  
**Builder:** Isaac Camacho Navarro  
**Ambassador Chapter Lead:** Laura Estupiñán  
**Network:** Stellar testnet  
**XLM disbursement date (Day 1):** _YYYY-MM-DD_  
**Report date:** _YYYY-MM-DD_  
**Release tag:** _vX.Y.Z_

---

## 1. Scope boundary

### 1.1 Pre-award (context only — not completion evidence)

| Date | Mode | What was tested | Cohort size | Appendix |
| --- | --- | --- | ---: | --- |
| 2026-12-05 | ROJOS | Baseline event flow | _n_ | C.1 / C.2 |
| 2026-12-12 | USDC + BCCR fixed event rate | Colones↔USDC with one BCCR rate | _n_ | C.1 / C.2 |
| 2026-12-19 | USDC + oracle-informed rate | Colones↔USDC with oracle source + fallback | _n_ | C.1 / C.2 |
| December overall | Merchant demand | Interest / objections outside events | — | C.3 |

**Summary of pre-award purpose**  
December was used to collect customer and merchant friction data and to advance checkout, refunds and related ops before the funded sprint. It does **not** count toward Instaward completion.

### 1.2 Post-award (completion evidence)

| Window | What counts |
| --- | --- |
| From disbursement date through Day 30 | Deliverables 1–3 hashes, agreements, reports, rehearsal, archive, demo, video, release tag |

---

## 2. Deliverable 1 results  
**USDC Checkout, Single-Transaction Merchant Closeout & Customer Refunds**

### 2.1 Counts

| Metric | Target | Actual | Pass |
| --- | ---: | ---: | :---: |
| Paid USDC checkouts | ≥15 | _n_ | ☐ |
| Distinct guest accounts | ≥10 | _n_ | ☐ |
| Total USDC checked out | ≥50 | _n_ | ☐ |
| Merchant closeouts (one tx each) | ≥2 | _n_ | ☐ |
| Customer refunds through `partypay-escrow` after event close | ≥3 | _n_ | ☐ |
| Event orders/settlements read from PostgreSQL only | Yes | Yes / No | ☐ |
| Mid-January field log published | Yes | Yes / No | ☐ |

### 2.2 Hash list

**Checkouts**

| # | Date | Guest account (public) | Amount (USDC) | stellar.expert tx |
| ---: | --- | --- | ---: | --- |
| 1 |  |  |  |  |
| 2 |  |  |  |  |
| … |  |  |  |  |
| 15 |  |  |  |  |

**Merchant closeouts**

| # | Date | Merchant | Payout summary ref | stellar.expert tx |
| ---: | --- | --- | --- | --- |
| 1 |  |  |  |  |
| 2 |  |  |  |  |

**Customer refunds**

| # | Date | Guest account (public) | Amount (USDC) | Fiat payout log ref | stellar.expert tx |
| ---: | --- | --- | ---: | --- | --- |
| 1 |  |  |  |  |  |
| 2 |  |  |  |  |  |
| 3 |  |  |  |  |  |

### 2.3 PostgreSQL confirmation

- [ ] Event orders are read from PostgreSQL only  
- [ ] Settlements are read from PostgreSQL only  
- [ ] No production read path remains on KV for these records  

Notes: _…_

### 2.4 Mid-January field log

- Event / session date: _YYYY-MM-DD_  
- Venue / partner: Eureka mid-January / other: _…_  
- Link or path to field log: _docs/…_  
- Short result versus December: _…_

---

## 3. Deliverable 2 results  
**Merchant Acceptance Outside Events & Leftover-Balance Spend**

### 3.1 Counts

| Metric | Target | Actual | Pass |
| --- | ---: | ---: | :---: |
| Merchants with written agreement | ≥3 | _n_ | ☐ |
| Test sales outside events | ≥10 | _n_ | ☐ |
| Payout summaries reconciled + tied to tx hash | ≥2 | _n_ | ☐ |
| Leftover-balance purchase or closure outside an event | ≥1 | _n_ | ☐ |

### 3.2 Merchants onboarded

| # | Business | Agreement date | Fee / settlement terms summary | Catalog live |
| ---: | --- | --- | --- | :---: |
| 1 | La Confi |  |  | ☐ |
| 2 |  |  |  | ☐ |
| 3 |  |  |  | ☐ |

Agreement file paths: _docs/… / Appendix D/_

### 3.3 Test sales outside events

| # | Date | Merchant | Amount | stellar.expert tx |
| ---: | --- | --- | ---: | --- |
| 1 |  |  |  |  |
| … |  |  |  |  |
| 10 |  |  |  |  |

### 3.4 Payout summaries

| # | Date | Merchant | Fiat amount (CRC) | On-chain tx | Summary file |
| ---: | --- | --- | ---: | --- | --- |
| 1 |  |  |  |  |  |
| 2 |  |  |  |  |  |

### 3.5 Leftover-balance case

| Field | Value |
| --- | --- |
| Date |  |
| Guest account (public) |  |
| Origin event |  |
| Merchant / closure path |  |
| Amount |  |
| stellar.expert tx or closure log |  |
| Notes |  |

---

## 4. Deliverable 3 results  
**Mainnet-Readiness Package from Pre-Award and Sprint Findings**

### 4.1 Findings report

- File path: _docs/…_  
- Date published: _YYYY-MM-DD_  
- One-paragraph summary: _…_  
- Sources used: Appendix C.1 / C.2 / C.3 + mid-January field log  

### 4.2 Feasibility note (colón-linked / possible future stablecoin path)

- File path: _docs/…_  
- Date published: _YYYY-MM-DD_  
- Technical/operational conclusion: _…_  
- Legal boundary confirmed out of scope: ☐ Yes  

### 4.3 Testnet recovery rehearsal

| Field | Value |
| --- | --- |
| Date |  |
| Operator |  |
| Steps restored | accounts / trustlines / contract pointers / successful checkout |
| Elapsed time |  |
| Blockers found |  |
| Fixes applied |  |
| Pass | ☐ Yes / ☐ No |
| Rehearsal log path | _docs/…_ |

### 4.4 Off-chain evidence archive

- Archive location: _docs/appendix-d/…_ or repo path: _…_  
- Contains D1 checkout/closeout/refund exports: ☐  
- Contains D2 sales/agreements/payout exports: ☐  
- Contains screenshots / operator notes: ☐  

---

## 5. Friction findings

### 5.1 What confused guests

| Mode / session | Friction | Severity (H/M/L) | What we changed |
| --- | --- | :---: | --- |
| ROJOS (Dec 5) |  |  |  |
| USDC + BCCR (Dec 12) |  |  |  |
| USDC + oracle (Dec 19) |  |  |  |
| Mid-January |  |  |  |

### 5.2 What blocked merchants / staff

| Mode / session | Friction | Severity (H/M/L) | What we changed |
| --- | --- | :---: | --- |
| December |  |  |  |
| Mid-January |  |  |  |
| Store mode / outside events |  |  |  |

### 5.3 What changed between December modes and mid-January

_Write 5–10 lines comparing ROJOS vs BCCR vs oracle vs mid-January: clarity of balance, trust, support load, refund requests, settlement confusion._

---

## 6. Rate decision

| Field | Value |
| --- | --- |
| Source kept for sprint ops | BCCR / oracle-informed / hybrid: _…_ |
| Why |  |
| Fallback rule |  |
| Where recorded per event |  |
| Linked Appendix | C.1 + mid-January log |

---

## 7. Open questions for mainnet / SCF

List what must still be true before real USDC:

1. _…_  
2. _…_  
3. _…_  
4. _…_  
5. _…_

Suggested themes if needed:
- custody / multisig
- real USDC treasury and compliance partner
- production audit
- merchant settlement SLA
- legal path for any colón-linked instrument

---

## 8. Links index

| Item | URL or path |
| --- | --- |
| App | https://partypay-stellar-daap.vercel.app/ |
| Reviewer demo | https://partypay-stellar-daap.vercel.app/api/auth/guest-demo |
| Repository | https://github.com/Isaac2399/partypay-stellar-daap |
| Escrow contract (testnet) | https://stellar.expert/explorer/testnet/contract/CC633M77TFTEUWK4X4R35DVUB2WXAP5WFN7ZBR2KI5BCFEMTBBX7A2S4 |
| Release tag |  |
| 2-minute walkthrough video |  |
| Appendix C.1 (rates / currency findings) |  |
| Appendix C.2 (ops / SINPE / refunds / closeout findings) |  |
| Appendix C.3 (merchant demand findings) |  |
| Appendix D evidence folder |  |
| Mid-January field log |  |
| Findings report |  |
| Feasibility note |  |
| Recovery rehearsal log |  |

---

## 9. Sign-off

| Role | Name | Date | Signature / confirmation |
| --- | --- | --- | --- |
| Builder | Isaac Camacho Navarro |  |  |
| Ambassador Chapter Lead | Laura Estupiñán |  |  |
