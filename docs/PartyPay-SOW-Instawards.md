# PartyPay · Instawards Statement of Work

Submission text for the Ambassador Chapter Lead. This document is self-contained. Reviewers do not need a local file or a repository path. On-chain items use stellar.expert links.

How to read the appendices:

| Appendix | What it is | Use it for |
| --- | --- | --- |
| A | Eureka Tickets, Halloween, October 31, 2026 | The peak-hour problem at a mass event |
| B | Ballena Vibes, Uvita, November 14, 2026 | The duplicate SINPE credit, ticket numbers used before confirmation, and leftover balance |
| C | December pre-award field record, including December 5 | Rate, operations, and merchant-demand notes. Not completion evidence |
| D | Completion boundary | What counts after XLM disbursement, and what the Day-30 report must contain |
| E | What is already built | Contract, database, partners, and Stellar references |

---

## 1. Project & Team Information

**Project Name:** PartyPay

**Builder / Team Name:** Isaac Camacho Navarro, Founder

**Primary Contact (Name + Email):** Isaac Camacho Navarro, camachonavarroi@gmail.com | Telegram: @chacotours

**Ambassador Chapter:** Costa Rica

**Ambassador Chapter Lead:** Laura Estupiñán (@laemd83)

**Date Submitted:** December 6, 2026

**Suggested Sprint Start Date:** The XLM disbursement date, after KYC. Expected after December 19, 2026. The 30-day clock starts on that disbursement date. It does not start 30 days later.

### Scope boundary

**Pre — before XLM disbursement**

The 30-day clock starts only when SDF sends XLM. That date is not known yet. PartyPay has three December nights on Stellar testnet, comparing ROJOS, BCCR fixed-rate USDC, and Reflector (SEP-40) oracle-informed USDC. December 5 has already run (Appendix C). December 12 and December 19 are still ahead. Those nights collect customer and merchant friction and lower risk before the funded work. They are not completion evidence.

**Post — the funded 30 days**

Day 1 is the disbursement date. Deliverables, acceptance criteria, and completion evidence apply only to work done after that date. In-sprint field proof is Eureka’s confirmed mid-January event when it falls inside the window. If that date falls outside the window, the proof is the next Eureka date or equivalent merchant sessions within the 30 days. The rule for what counts is Appendix D.

---

## 2. Instawards Overview & Intent

### 2.1 Instawards Purpose (for Builder Context)

Instawards are designed to support short, clearly scoped, execution-focused work that helps a project make tangible progress toward building on Stellar. Instawards are meant to fund specific, achievable outcomes that can be completed and demonstrated within 30 days or less.

This SOW represents a shared commitment between the Builder and the Ambassador Chapter Lead on what will be delivered, why it matters, and how success will be verified.

---

## 3. Problem Statement & Objective

### Problem Being Addressed

At a mass event or a busy bar or restaurant, peak hour is when the most money is made and when payments are most likely to fail. Hundreds of people reach the bar at once, and card terminals and shared internet are sized for a normal night, not for a crowd.

We work directly with Eureka Tickets, a Costa Rican event producer (about 6 events and 20,000 attendees a year), so we see this up close. At its Halloween "Freak Show" (1,237 attendees), the card terminals failed at peak hour and the owners told the bars to stop selling. That night is Appendix A.

The pain is different for each side.

**Organizers and venues**

- Peak hour is when they should earn the most, and it is when they lose the most.
- Card terminals fail at peak hour, so queues grow and customers leave without buying.
- They pay monthly terminal rent, even on nights the terminals do not work.
- Cash handling in a rush causes wrong change, human error, and cash that does not match the books.
- They have no clear record of where the money went.
- A typical Eureka event runs about 15 terminals and 600 card transactions, with ₡5 to ₡20 million in consumption (about $11,000 to about $45,000).
- A bad night is remembered, and the next event loses guests and sponsors.

**Attendees**

- Long lines at the bar, so they wait too long or give up and do not buy.
- Slow cash and change in a dark, crowded room, and no way to pay when the terminal fails.

**Sponsors and businesses outside the event**

Companies like La Confi (online shopping, shipping from the US to all of Costa Rica, and a regular Eureka sponsor) back events, but a bad night reflects on their brand too.

Beyond the event, local businesses face the same payment costs:

- Online payment gateways in Costa Rica charge 3.9% to 5.4% per sale, plus a fixed fee, VAT on the commission, and a cost to settle.
- Many businesses must convert colones to dollars or dollars to colones, and with a floating exchange rate they cannot know whether it will rise or fall before they get paid.
- Many businesses want to modernize and accept digital payments, but Costa Rica has no clear, trusted solution for them yet.

### Objective of This Instaward

By Day 30 after XLM disbursement, on Stellar testnet, a PartyPay event runs end to end in USDC with a documented event-rate policy, zero duplicate SINPE credits, merchant closeout in one verifiable Stellar transaction (demonstrated at least twice), same-currency customer refunds through the escrow after the event closes, and at least 3 partner merchants where leftover event balance can be spent outside the event.

### Why is this problem worth solving now?

We already work with Eureka Tickets and Ballena Vibes, and we have seen this problem first-hand. At Eureka’s Halloween “Freak Show,” card terminals failed at peak hour and bars were told to stop selling (Appendix A). At Ballena Vibes in Uvita, PartyPay ran a live cohort on testnet and hit the same bar-night pain: payments, leftover balances, and operational risk under real conditions (Appendix B).

Eureka Tickets has three December events on the pre-award calendar, with 500 to 1,000 people expected at each. December 5 has run. December 12 and December 19 are still ahead. They are pre-award field validation, not Instaward completion evidence:

- December 5: ROJOS. Done. Summary in Appendix C.
- December 12: USDC with a BCCR fixed rate.
- December 19: Reflector (SEP-40) oracle-informed USDC.

We are testing these modes on Stellar testnet to learn how PartyPay should work on mainnet, including whether a colón-linked representation could eventually support a stablecoin path. The legal work for that path is separate and out of scope here. Eureka also has a confirmed mid-January event, which will be used for field validation during this Instaward sprint when that date falls inside the 30 days after disbursement (Appendix D).

Businesses outside the events are already interested in receiving payments through PartyPay after the events. They want to modernize, accept more payment methods, and pay less than they do on online gateways.

Tourism adds a second reason: with USDC, foreign visitors can pay in Costa Rica without carrying cash, and every payment adds to the use of new financial technology in the Costa Rican economy.

### What is currently preventing progress?

A SINPE reference was credited twice through manual assignment in the Ballena Vibes pilot (Appendix B). Duplicate protection still has to be enforced on all four credit paths (automatic, manual, claim, and retry). Accounts, sessions, and SINPE already run on PostgreSQL, but event orders, ticket numbers, and settlements still live in KV storage and must move before merchant closeout can be reliable. Detail: Appendix B and Appendix E.

### What is unclear, missing, or unbuilt today?

USDC checkout has not been tested live yet. The pilots used ROJOS (₡1,000 = 1 ROJO). There is no single-transaction merchant closeout per event. The current SINPE refund covers ROJOS only, runs outside the contract, and is not tied to closing an event. The December 5 test confirmed that the deployed escrow charges and settles, and that a refund of that night could not yet return through the contract, because the live WASM does not store a sale id (Appendix C.2). Guests cannot yet spend leftover balance at partner merchants.

We are also evaluating how PartyPay should work on mainnet. Before the award response, we test on Stellar testnet in three modes to compare friction and feasibility: ROJOS, USDC with a BCCR fixed event rate, and USDC with a Reflector (SEP-40) oracle-informed rate. One reason to keep testing ROJOS is to learn whether a colón-linked representation could eventually become a stablecoin path. The legal and regulatory work behind that is substantial, so this stage is only comparative field testing, not a product launch or a legal claim.

What remains unbuilt for the 30-day sprint is the hardened end-to-end USDC testnet rail: documented event-rate policy, reliable closeout, same-currency refunds, leftover-balance spend at partner merchants, and evidence continuity if testnet resets (Appendix D).

---

## 4. Scope of Work (30-Day Deliverables)

This scope is sized for 30 calendar days. This section separates two kinds of work on purpose.

**Pre-award (before Instaward disbursement).** December field validation with Eureka. It collects customer and merchant data across three modes: ROJOS, BCCR fixed-rate USDC, and Reflector (SEP-40) oracle-informed USDC. It informs how PartyPay should work on mainnet. It is not part of the funded 30-day scope and is not used as completion evidence. Record: Appendix C.

**Post-award (after XLM disbursement).** The funded 30-day sprint. Day 1 starts on the disbursement date. Only this work, and only evidence created after that date, counts toward Instaward completion. Rule: Appendix D.

Top-up methods in the sprint: SINPE Móvil (colones) and cash (colones or dollars). Card payments are not included. Merchant payouts are in colones fiat. Circle testnet USDC is representation only and has no financial value.

### 4.0 Pre-award field validation (outside the 30-day sprint)

These activities happen before award disbursement. They are extra field information for decision-making, not Instaward deliverables.

- **Event A (December 5):** ROJOS baseline. Completed. Orders 001–004 stay a contract smoke test and are excluded from sales. After that cutoff the app recorded four paid orders through `partypay-escrow`: one 2 ROJO drink after SINPE of ₡500 and then ₡1,500; two Pilsen orders of 1.5 ROJOS each after a 3 ROJO cash credit; and four drinks totaling 8 ROJOS after a ₡8,000 SINPE. Hashes and times are in Appendix C.1.
- **Event B (December 12):** Circle testnet USDC with one BCCR-based event rate fixed before opening. Still ahead as of this submission.
- **Event C (December 19):** Circle testnet USDC with a Reflector (SEP-40) oracle-informed rate workflow and a documented fallback. Still ahead as of this submission.

Capture friction on top-up, spending, refunds, merchant operations, and currency clarity. Compare modes to learn how PartyPay should work on mainnet, including whether a colón-linked representation could eventually support a stablecoin path. Legal productization of that path is out of scope.

The sprint’s preferred rate source is Reflector (SEP-40): read once from Stellar mainnet and then fixed for that event. If the feed fails, or if December 19 shows more friction than a fixed BCCR rate, the fallback is the BCCR reference rate (Appendix C.1).

### 4.1 In-Scope Deliverables

**Stellar note (applies to all deliverables below).** Checkout, closeout, and refunds run on Stellar testnet through the Soroban contract `partypay-escrow` (SEP-41). The settlement asset for this Instaward is Circle testnet USDC, which has no financial value. ROJOS is pre-award comparison only. The event rate is read once and then fixed for that event. The preferred source is Reflector SEP-40, a read-only rate source on Stellar mainnet (`CBKGPWGKSKZF52CFHMTRR23TBWTPMRDIYZ4O2P5VS65BMHYH4DXMCJZC`), with a recorded timestamp. If the feed fails, the fallback is the BCCR reference rate. Reflector is not the settlement network. Proof of checkout, closeout, and refunds is on stellar.expert. PostgreSQL supports operations. It is not the settlement layer.

#### Deliverable 1 — USDC Checkout, Single-Transaction Merchant Closeout & Customer Refunds

**What will be built**

USDC checkout through `partypay-escrow` on Stellar testnet (Circle testnet USDC, SEP-41), with the colón or dollar equivalent shown in the catalog, wallet, and receipts. The event rate is one fixed value per event, chosen from the pre-award December field record across ROJOS, BCCR fixed-rate USDC, and Reflector (SEP-40) oracle-informed USDC (Appendix C.1). Preferred source: Reflector (SEP-40), read once and fixed for the event, with a recorded timestamp. Fallback if the feed fails, or if December 19 shows more friction: the BCCR reference rate.

Move event orders and settlement records from KV to PostgreSQL, and wire a single-transaction merchant closeout on Stellar testnet (`partypay-escrow`, plus the admin and merchant closeout panel). It produces an auditable payout summary tied to one Stellar transaction hash. Merchant payout stays in colones fiat. The app tracks FX variance so merchants are not charged FX loss (Appendix C.2).

When the organizer closes an event, each guest can request a refund of unspent USDC within a defined deadline. The refund goes through `partypay-escrow` and returns the USDC to the event treasury, with a transaction hash. The fiat payout in colones or dollars is a separate step handled by event staff outside the contract and recorded in a payout log. Same-currency rule: colones back if they paid in colones, dollars back if they paid in dollars.

Prove the hardened rail at Eureka’s confirmed mid-January event, or at an equivalent field session if that date falls outside the 30-day window. Use the December friction findings to freeze the operating policy before the night (Appendix C.1 and C.2). Only evidence created after XLM disbursement counts (Appendix D).

Also enforce SINPE anti-duplication across all four credit paths (automatic, manual, claim, and retry), and advance ticket numbers only after checkout confirms on Stellar. Those are the Ballena Vibes failure modes (Appendix B). When using Reflector, record the mainnet contract ID `CBKGPWGKSKZF52CFHMTRR23TBWTPMRDIYZ4O2P5VS65BMHYH4DXMCJZC`, or the BCCR source, plus the timestamp and the fallback decision.

**Success criteria**

- At least 15 paid orders from at least 10 different guest accounts, totaling at least 50 USDC.
- At least 2 merchant closeouts, one Stellar transaction each.
- At least 3 customer refunds after event close, processed through `partypay-escrow`.
- 0 duplicate SINPE credits in at least 20 post-disbursement test attempts, covering the four credit paths.
- Event orders and settlements are read from PostgreSQL only.
- At least one post-disbursement session records the rate source (BCCR or Reflector).
- A mid-January field log, or the equivalent in-window session log, published against the December findings in Appendix C.1 and C.2.

On-chain items are verified on stellar.expert. The SINPE attempt log and the PostgreSQL confirmation are off-chain records. A prevented duplicate has no second transaction to show.

**Why this matters**

Peak hour is when organizers should earn the most and when payment systems fail. Without a clear event rate, a one-transaction closeout, and a refund path, guests lose leftover balances and merchants lose trust. December pre-award tests show which rate mode creates less friction. The in-sprint field session proves the hardened rail.

#### Deliverable 2 — Merchant Acceptance Outside Events & Leftover-Balance Spend

**What will be built**

Launch permanent store mode so a business can accept PartyPay year-round, not only inside an event: catalog, QR charge, order queue, and closeout report. Prices and balances show the colón or dollar equivalent first, with testnet USDC as representation. The rate policy is the one proven in Deliverable 1: one recorded source, fixed before that price list is used.

Onboard at least 3 businesses outside events, starting with La Confi. Candidates for the others: Brand's Burgers (Rivas), Ballena Vibes, and other Eureka sponsors. Each gets a live catalog and a one-page agreement covering fee, settlement currency, and payout timing. Merchant settlement is in colones fiat by bank transfer. Each payout summary is linked to one Stellar transaction hash.

Let guests spend leftover event balance at these partner businesses where agreed. Pre-award notes on merchant objections and leftover-balance behavior guide onboarding and support scripts (Appendix C.3 and Appendix B). Apply customer and merchant friction notes from December and from the in-sprint field session to store-mode UX and ops playbooks. Only evidence created after XLM disbursement counts (Appendix D).

**Success criteria**

- At least 3 businesses onboarded with a written agreement.
- At least 10 test sales across those businesses, outside events.
- At least 2 merchant payout summaries reconciled and tied to Stellar transaction hashes. These are outside-event settlements. They are not the same transactions as the Deliverable 1 event closeouts.
- At least 1 leftover-balance purchase or closure case outside an event. This case is not one of the Deliverable 1 refunds.

Sales and closeouts are verified on stellar.expert. Agreements and payout summaries are off-chain documents linked to those hashes.

**Why this matters**

A one-night event tool does not solve the business side of the problem. Sponsors and local merchants already want a cheaper, clearer digital payment path than online gateways. Leftover balances also need somewhere to go after the event, or guests remember PartyPay as money that got stuck.

#### Deliverable 3 — Mainnet-Readiness Package from Pre-Award and Sprint Findings

**What will be built**

- Findings report from the December pre-award record plus the in-sprint field session: guest and merchant friction; ROJOS vs BCCR vs Reflector; what to keep, drop, and require before mainnet; USDC-only versus a later colón-linked path (Appendix C.1, C.2, and C.3).
- Escrow ID, sample hashes, and the Reflector ID if it was used.
- Feasibility note, operations only: near-term is USDC with colones in the UI. A ROJOS-like path comes later only with legal clearance. SUGEF/PSAV registration is out of scope for this sprint.
- Testnet reset runbook and one documented recovery rehearsal.
- Off-chain evidence archive for Deliverables 1 and 2.
- The 2-minute walkthrough video listed in section 6.

Only post-disbursement evidence counts (Appendix D).

**Success criteria**

- Findings report published.
- Feasibility note published, with the legal boundary stated.
- One documented recovery rehearsal.
- Archive with Deliverable 1 and Deliverable 2 hashes and rate-source records.

**Why this matters**

Before mainnet, PartyPay needs a clear answer from real field tests: which rate mode creates less friction, which operations controls must exist before real USDC, and which merchant objections block adoption. This deliverable turns the December record and the in-sprint field session into that decision package, and keeps the proof recoverable if testnet resets.

### Out of scope (explicitly not included)

1. **Mainnet and audit.** Mainnet deployment and a third-party Soroban audit. This sprint runs on Stellar testnet only.
2. **Admin multisig.** Multisig or an HSM for the `partypay-escrow` admin and fee-bump keys.
3. **Live fiat rails.** Card gateways, mainnet SEP-24 USDC anchors, and any regulated fiat on/off-ramp. Those are to be defined with a licensed partner during the SCF Build Award.
4. **Native apps.** iOS and Android apps. PartyPay runs as an installable PWA.
5. **x402.** HTTP 402 supplier payments.
6. **ERP sync.** Integration with accounting or tax software beyond the closeout payout report.
7. **CRC-token / ROJOS productization and regulated on/off-ramps.** PartyPay does not issue ROJOS in this Instaward. Settlement is Circle testnet USDC, with colones shown in the UI. Issuing a colón-linked token, PSAV/SUGEF registration, KYC programs, reserves, and licensed fiat rails are out of scope. PartyPay understands these obligations under Costa Rican virtual-asset rules and intends to address them with counsel before any mainnet ROJOS-like path or regulated on/off-ramp (a follow-on Instaward or the SCF Build Award). Pre-award ROJOS tests are comparative learning only.

Items 1–3 go to the SCF Build Award. Item 4 is post-SCF. Item 5 is long-term. Item 6 stays out of this request. Item 7 is a separate legal and regulatory track.

**Boundary note.** December 5, 12, and 19 are pre-award field validation only and do not count as Instaward completion evidence. Circle testnet USDC has no financial value. Merchant payouts in this stage are settled in colones fiat outside the contract and recorded against testnet activity.

### 4.2 Deliverable-Aligned Budget Request

| Deliverable | Work covered (hours) | Rationale | Budget (USD) |
| --- | ---: | --- | ---: |
| 1. USDC Checkout, Single-Transaction Merchant Closeout & Customer Refunds | 40h | Finalize the event-rate policy from pre-award findings, harden USDC checkout through `partypay-escrow`, move event and settlement records to PostgreSQL, single-transaction merchant closeout, same-currency refunds, SINPE anti-duplication, and prove the rail in the in-sprint field session. | $1,600 (32%) |
| 2. Merchant Acceptance Outside Events & Leftover-Balance Spend | 40h | Permanent store mode, onboard at least 3 businesses starting with La Confi, leftover-balance spend outside events, and colones fiat payout summaries linked to Stellar transaction hashes. | $1,600 (32%) |
| 3. Mainnet-Readiness Package from Pre-Award and Sprint Findings | 35h | Findings report from December plus the in-sprint field session, feasibility note on a colón-linked path with legal work out of scope, testnet recovery rehearsal, off-chain evidence archive, and the 2-minute walkthrough. | $1,400 (28%) |
| Infrastructure | — | Vercel Pro, Neon PostgreSQL, transactional email, SINPE webhook relay, Soroban RPC, and dedicated LTE or Wi-Fi failover at events. | $400 (8%) |
| **Total** | **115h** | 115 hours at $40 ($4,600) plus $400 of infrastructure. | **$5,000 (paid in XLM)** |

---

## 5. 30-Day Execution Plan & Timeline

This Instaward runs for 30 days starting on the XLM disbursement date after KYC.

Work order:

1. Stabilize the USDC event rail using the December pre-award findings.
2. Prove it live at Eureka’s mid-January event when that date falls inside the window. Otherwise use the next Eureka date or equivalent merchant sessions inside the 30 days.
3. Open PartyPay outside events with partner merchants.
4. Package the learnings into a mainnet-readiness report, a recovery rehearsal, and an evidence archive.

December 5, 12, and 19 are outside this timeline. They inform Week 1 priorities (Appendix C) and do not count as completion evidence. Only post-disbursement evidence counts (Appendix D).

### 5.1 Weekly Breakdown

| Week | Planned work | Expected output |
| --- | --- | --- |
| Week 1 · Stabilize (days 1–7) | 1. Freeze the event-rate policy from Appendix C. Preferred source is Reflector, fixed once per event. Fallback is BCCR if the feed fails or December 19 shows more friction. 2. Finish USDC checkout through `partypay-escrow`. 3. Finish KV to PostgreSQL for event orders and settlements. 4. Finish single-transaction merchant closeout. 5. Finish the same-currency refund path and payout log. 6. Draft the La Confi one-page agreement and the store-mode checklist. 7. Create the evidence-archive folder structure and the first draft of the testnet recovery runbook. 8. Finish SINPE anti-duplication on all four credit paths, and advance ticket numbers only after confirmed checkout. 9. Record the rate source (BCCR, or the Reflector mainnet contract ID, plus timestamp and fallback) in the event-rate log. | Staging can run one full night dry-run: top-up, USDC checkout, closeout, refund request. Recovery runbook draft exists. La Confi agreement draft exists. |
| Week 2 (days 8–14) | 1. If mid-January falls here: run the Eureka field proof with live checkouts, closeouts, and refunds. 2. If mid-January is still ahead: complete a staging proof after disbursement with the Deliverable 1 counts, and keep event prep. 3. Write the field or staging log against Appendix C. 4. Turn on store mode for La Confi and begin catalog setup. 5. Start the findings outline with the December record. | Deliverable 1 counts collected after disbursement, or a staging set of the same counts if the Eureka night is still ahead. A date on the calendar, without hashes, is not the output. La Confi catalog in progress. |
| Week 3 (days 15–21) | 1. If mid-January falls here: run the Eureka field proof and finish the Deliverable 1 counts. 2. Onboard the first 2 merchants with signed agreements. 3. Run test sales outside events. 4. Enable leftover-balance spend. 5. Produce the first outside-event payout summaries. 6. Run the testnet recovery rehearsal. 7. Expand the findings draft with the in-sprint friction notes. | Deliverable 1 field or staging proof complete. 2 merchants live with agreements. At least 1 leftover-balance case done or in progress. Recovery rehearsal documented. |
| Week 4 (days 22–30) | 1. Onboard the third merchant. 2. Finish at least 10 test sales and at least 2 outside-event payout summaries. 3. Publish the findings report. 4. Publish the feasibility note. 5. Finalize the off-chain evidence archive. 6. Tag the release. 7. Edit and complete the 2-minute video. 8. Send the final package to Laura Estupiñán. | All Deliverable 1–3 success criteria met. Release tagged. Video and final metrics submitted. |

---

## 6. Evidence of Completion (Required)

Evidence should be clear, verifiable, and easy to review by the Ambassador Chapter Lead. Each success criterion in section 4.1 has a matching row below. December activity is context. It is not completion evidence (Appendix D).

### 6.1 Planned Evidence to Be Submitted

| Deliverable | Evidence type | Description |
| --- | --- | --- |
| 1. USDC Checkout, Single-Transaction Merchant Closeout & Customer Refunds | On-chain hashes, attempt log, database note, field log | After disbursement, submit all of the following. 1. At least 15 paid USDC checkouts from at least 10 different guest accounts, totaling at least 50 USDC. Each row has the stellar.expert link, timestamp, guest account, amount, and a short operator note. 2. At least 2 single-transaction merchant closeouts, one hash each. 3. At least 3 customer refunds requested after event close and processed through `partypay-escrow`, one hash each. 4. A SINPE attempt log of at least 20 post-disbursement tests across automatic, manual, claim, and retry, with 0 duplicate credits. This log is off-chain. A blocked duplicate does not create a second hash. 5. A short confirmation that event orders and settlements are read from PostgreSQL only. 6. The rate-source record for at least one post-disbursement session (BCCR or Reflector mainnet contract ID, timestamp, and fallback decision). 7. The in-sprint field log compared with Appendix C.1 and C.2. |
| 2. Merchant Acceptance Outside Events & Leftover-Balance Spend | Signed agreements, on-chain hashes, payout summaries | After disbursement, submit all of the following. 1. At least 3 written merchant agreements (fee, settlement currency, payout timing). 2. At least 10 test-sale hashes outside events, each with merchant name, date, amount, settlement currency, and the stellar.expert link. 3. At least 2 payout summaries reconciled to Stellar hashes. These hashes are outside-event settlements and are not the Deliverable 1 event closeouts. 4. At least 1 leftover-balance purchase or closure case outside an event, separate from the Deliverable 1 refunds. Appendix C.3 may be attached as pre-award context. It does not replace these items. |
| 3. Mainnet-Readiness Package from Pre-Award and Sprint Findings | Written reports, rehearsal record, off-chain archive | After disbursement: the findings report, the feasibility note with the legal boundary, one documented testnet recovery rehearsal, and the off-chain evidence archive covering Deliverables 1 and 2, including rate-source records. The findings report uses Appendix C.1, C.2, and C.3 plus the in-sprint field session. |
| All | Guest demo, walkthrough video, release tag, Completion Report | Reviewer demo link. A 2-minute walkthrough covering top-up, USDC order, QR pickup, closeout, and store mode. Release tag. One Completion Report that follows Appendix D: pre-award versus post-disbursement boundary; Deliverable 1–3 results and hash lists; findings across ROJOS, BCCR, and Reflector plus the in-sprint field session; the final event-rate decision; open questions for SCF and mainnet; and links for the demo, video, release tag, escrow contract, and these appendices. |

### 6.2 Evidence Verification Checklist (For Ambassador Use)

| Deliverable | Evidence present | Evidence partial | Evidence missing | Comments |
| --- | --- | --- | --- | --- |
| Deliverable 1 | ☐ | ☐ | ☐ | |
| Deliverable 2 | ☐ | ☐ | ☐ | |
| Deliverable 3 | ☐ | ☐ | ☐ | |

---

## 7. Next-Step Alignment

### 7.1 Anticipated Next Step After Completion

After this Instaward, the most likely next step is:

- ☑ Apply to SCF Build Award

After this Instaward: apply to the SCF Build Award for mainnet `partypay-escrow`, a Soroban audit, admin multisig, real USDC, and a regulated fiat on/off-ramp with a licensed partner. Decide from Deliverable 3 between USDC-only and further legal work on a colón-linked asset. Counsel comes before any ROJOS-like issuance.

Roadmap numbers:

- **Now.** 3 testnet ROJOS pilots. Halloween: 15 orders, 52.5 ROJOS (Appendix A). Ballena Vibes: 5 of 5 cohort buyers, 14 orders, ₡24,000 sold (Appendix B). December 5, Rumors After: orders 001–004 excluded as a contract smoke test; counted sales are 4 orders and 13 ROJOS (₡13,000) across the operator account, Chapín, and Esteban (Appendix C).
- **This Instaward.** At least 15 USDC checkouts, at least 10 guests, at least 50 USDC. At least 2 closeouts. At least 3 refunds. 0 duplicate SINPE credits in at least 20 tests. At least 3 merchants and at least 10 outside-event sales.
- **First client.** Eureka (about 6 events and about 20,000 attendees a year).
- **Pipeline.** La Confi, Brand's Burgers, Ballena Vibes, and other sponsors.
- **Mainnet after SCF.** Production USDC rail with Eureka, plus regulated fiat settlement.

- ☐ Continue development independently
- ☐ Apply for a follow-on Instaward (if eligible)
- ☐ Seek other ecosystem support
- ☐ Other:

---

## 8. Instawards Constraints Acknowledgement

By submitting this SOW, the Builder acknowledges:

- ☑ This scope will be completed within 30 days or less.
- ☑ Instawards support execution, not open-ended exploration.
- ☑ A project may receive no more than two follow-on Instawards.
- ☑ Each Instaward is capped at $5,000.
- ☑ Total Instawards funding may not exceed $15,000.

---

## 9. Submission Confirmation

Once finalized, this Statement of Work will be submitted by the Ambassador Chapter Lead via the Instawards Airtable submission form for review and approval.

**Team / Builder profile.** Isaac Camacho Navarro, Founder of PartyPay. Full-stack builder and field operator for Soroban and Stellar event payments in Costa Rica. Ran on-site testnet pilots at Eureka Tickets (Halloween, Appendix A) and Ballena Vibes (Uvita, Appendix B), and the December 5 Rumors After ROJOS baseline with Eureka (Appendix C). Operates escrow `CC633M77TFTEUWK4X4R35DVUB2WXAP5WFN7ZBR2KI5BCFEMTBBX7A2S4`. Active partners: Eureka Tickets and Ballena Vibes. Merchant pipeline starts with La Confi.

Demo: https://partypay-stellar-daap.vercel.app/

---

## Appendix A · Pilot of October 31, 2026 (Eureka Tickets)

Halloween "Freak Show", Eureka Tickets, Stellar testnet. Isaac was on site. The app was not opened to the public. The cohort was 5 accounts, so the bar was not put at risk. This appendix is the record of that night. It is the evidence for the peak-hour problem in section 3. It is not the Ballena Vibes pilot (that is Appendix B), and it is not Instaward completion evidence.

| Measure | Result |
| --- | --- |
| Tickets issued | 1,625 |
| QR codes accepted at the door | 1,541 (94.83%) |
| Unique attendees | 1,237 |
| Peak hour, 10:00 to 11:00 p.m. | 780 entries (50.62% of the night) |
| Orders paid by the cohort | 15 |
| Sold | 52.5 ROJOS (₡52,500) |
| Contract errors | 0 |

During peak hour (10:00 p.m. to 11:00 p.m.), the venue's card terminals and shared internet failed. The owners asked the bars to stop selling. PartyPay did not fail within the cohort.

Hashes:

- Checkout, October 31, 9:31 p.m.: https://stellar.expert/explorer/testnet/tx/78cdff0c4bd38b64a35f403de5b37166a36c8014f2ae3b084883292dc871cf94
- Sales close, November 1, 1:31 a.m.: https://stellar.expert/explorer/testnet/tx/87aef693b69d354f9004908fbef5b756398ae62732c9e3f0641f7d9ed763ebf8

---

## Appendix B · Pilot of November 14, 2026 (Ballena Vibes)

Ballena Vibes, Uvita. Isaac was on site from 8:46 p.m. until 1:35 a.m. on November 15. About 70 people were in the restaurant. The cohort was 5 accounts, chosen so the test could run without putting the bar’s money at risk. The event fee was 0%. This appendix is the record of the failure modes that Deliverable 1 and Deliverable 2 close. It is not the Eureka Halloween night (that is Appendix A).

The cohort target was 85% of those 5 accounts. Result: 5 of 5 bought. A separate operational target for the night, 25 active accounts and 100 ROJOS, was not met. That target is not the cohort result.

| Measure | Target | Result |
| --- | --- | --- |
| Cohort accounts that bought | 85% of 5 | 5 of 5 |
| Active accounts / sales (operational target) | 25 accounts and 100 ROJOS | 5 accounts and 24 ROJOS (₡24,000) |
| Orders delivered | — | 14 (19 units) |
| App outage | — | None |

**Money that entered the app**

| Source | Amount |
| --- | ---: |
| Cash, JC Labs, 8:33 p.m. | ₡4,500 |
| SINPE with app code (7 transfers) | ₡17,000 |
| Manual credit, JC Labs, 11:06 p.m. | ₡3,000 |
| Total available to spend | ₡24,500 |
| Sold | ₡24,000 |
| Left unspent (one guest loaded ₡2,000 and spent ₡1,500) | ₡500 |
| Sold + unspent | ₡24,500 |

**SINPE without an app code, not credited.** Five SINPE transfers arrived with no app code and were not credited: ₡4,000 + ₡500 + ₡100 + ₡1,500 + ₡500 = ₡6,600.

| Who | Amount | Reference |
| --- | ---: | --- |
| Joel Steven Ugalde | ₡4,000 | 966891179 |
| Jostin Maykel Salas | ₡500 | 966893658 |
| Camacho (test) | ₡100 | 2026111581483001022289068 |
| Joel Steven Ugalde | ₡1,500 | 966900067 |
| Joel Steven Ugalde | ₡500 | 966900182 |

**Duplicate credit.** A SINPE payment assigned by hand was credited twice. The extra amount was reversed that night (11:44 p.m., memo "duplicate reversal"), and both customers confirmed it. Deliverable 1 closes this on all four credit paths.

**Orders.** Orders 003, 004, 005, and 017 are not sales. The charge failed, the ticket number was already used, and no product left the bar. Deliverable 1 advances the ticket number only after Stellar confirms the checkout.

Hashes:

- Order 001, November 14, 8:46 p.m., JC Labs, 3 Imperial: https://stellar.expert/explorer/testnet/tx/fb943de60025ba5d054a5335e47e6d455d6c38ae427100ac23be3bddbfb51783
- Order 008, November 14, 11:34 p.m., Jazmín, 1 Imperial: https://stellar.expert/explorer/testnet/tx/1948ef8e7726e02c2354bff39c70b52ebe75f8bbcb27e30381e1b7317cd0575e
- Order 018, November 15, 1:35 a.m., JC Labs, 2 Imperial, close of sales: https://stellar.expert/explorer/testnet/tx/68cc1f9f68098e7ad7fa58235d76a2eb57c05749dfac14fb032497ba4dae6655

These findings define this sprint:

- No double SINPE credit, and ticket numbers only after confirmation (Deliverable 1).
- Single-transaction closeout and refunds on Stellar (Deliverable 1). The leftover ₡500 had no contract refund and nowhere to spend.
- A balance that can be spent at another merchant (Deliverable 2). The Ballena leftover is the case. It is not a Deliverable 3 item.
- A written mainnet-readiness package, including the Reflector versus BCCR rate decision (Deliverable 3). The rate comparison itself is Appendix C, not this night.

---

## Appendix C · Pre-award December field record

This appendix is context for Week 1. It is not Instaward completion evidence. Completion evidence starts after XLM disbursement (Appendix D).

As of December 6, 2026, only Event A has run. Events B and C are still scheduled. The preferred source for the sprint is Reflector. BCCR remains the fallback if the feed fails or December 19 shows more friction.

| Event | Date | Mode | Status on December 6 |
| --- | --- | --- | --- |
| A | December 5 | ROJOS (₡1,000 = 1 ROJO) | Completed. Results in C.1 and C.2 |
| B | December 12 | Circle testnet USDC, one BCCR rate fixed before opening | Scheduled. No results yet |
| C | December 19 | Circle testnet USDC, Reflector (SEP-40) read-only rate plus a documented fallback | Scheduled. No results yet |

### C.1 Rate and currency

**Event A, December 5, 2026.** Rumors After del Desfile de las Luces, Eureka Tickets, Salón de Eventos El Prado, Stellar testnet. Third ROJOS field night, after Halloween (Appendix A) and Ballena Vibes (Appendix B).

The rate that night was the ROJOS rule already used in the earlier pilots: 1 ROJO = ₡1,000. There was no BCCR rate and no Reflector rate. Guests were not given a structured currency-clarity interview. The catalog ran in ROJOS with that fixed colón equivalent.

Orders 001–004 are not sales. The sales below are the orders the app recorded after that smoke test. Each of those four checkouts is an invocation of `partypay-escrow` on testnet, and each transaction result is success.

What was excluded on purpose:

- Orders 001–004 were a production test that `partypay-escrow` can charge. They are not sales. The 5.0 ROJOS were issued by the test treasury, passed through the contract, and returned to treasury at 10:19 p.m. Costa Rica time. The bar balance after that return was 0. There are no colones behind those 5.0 ROJOS.
- The event fee that night was 0%. The contract’s global 2.5% did not apply. This night did not collect a fee.
- A ₡1,000 credit in the same test was written by a readiness script. It is not a bank SINPE and it is not counted as money received.

What is counted. These are field sales on ROJOS. They are not Instaward completion evidence. The top-up is a payment. The purchase is a separate `partypay-escrow` checkout. There is no order 006.

**Operator account.** SINPE ₡500 at 9:45 p.m. (0.5 ROJOS) and SINPE ₡1,500 at 10:37 p.m. (1.5 ROJOS). Both credits landed on the operator test account. At 10:38 p.m. that account bought 1 Smirnoff Black for 2 ROJOS (order 005, status completed). The ₡500 credit itself is not a checkout. The drink is.

**Chapín.** At 12:13 a.m. on December 6, cash of ₡3,000 was credited through the admin panel as 3 ROJOS. That credit is a payment, not a checkout. He then bought 1 Pilsen for 1.5 ROJOS (order 007, 12:13 a.m., completed) and a second Pilsen for 1.5 ROJOS (order 008, 12:28 a.m., completed). Both purchases invoke the contract.

**Esteban.** SINPE ₡8,000 arrived at 1:57 a.m. on December 6. The bank note had no app code. The transfer was matched by hand and credited 8 ROJOS to his account. SINPE Móvil reference: 2026120615283001117832790. The money did arrive and was credited. By then the bar and the register were already closed, so the venue was not going to sell. The event had finished. Isaac completed the sale through the app afterward: order 009 at 1:00 p.m. the same day, 4 Adán y Eva Frutos Rojos at 2 ROJOS each (8 ROJOS). The contract invocation succeeded. The bar has marked order 009 delivered.

| Measure | Result |
| --- | --- |
| Mode | ROJOS (1 ROJO = ₡1,000) |
| Contract test, orders 001–004 | Passed, 0 contract errors. Excluded from every total |
| Counted orders | 4 (005, 007, 008, 009) |
| Counted sales | 13 ROJOS (₡13,000) |
| Accounts that bought | 3: operator test account, Chapín, Esteban |
| Money behind those sales | SINPE ₡500 + SINPE ₡1,500 + cash ₡3,000 + SINPE ₡8,000 |
| App outage during these orders | None |

Other bank notices that night arrived without an app code and were not credited. They are not part of the ₡13,000.

Hashes for the counted sales:

- SINPE ₡500, 0.5 ROJOS, operator account: https://stellar.expert/explorer/testnet/tx/d948e4539bb2e6b345947422c9311258b2015c383918bc54d729ca3549f7185c
- SINPE ₡1,500, 1.5 ROJOS, operator account: https://stellar.expert/explorer/testnet/tx/bb5ddef5720b5f48d674e83ef26c6cbbaeffaf48e35f25e81e502e1c721e96f2
- Order 005, Smirnoff Black, 2 ROJOS: https://stellar.expert/explorer/testnet/tx/8719a581d465ec6cdefbd3a6499a2f9c44170d841d447c02da39579992570ba5
- Cash credit, Chapín, 3 ROJOS: https://stellar.expert/explorer/testnet/tx/407337895e019a9149941609ced3f2dde390f9751a7c6d093f83b221fe6bc18d
- Order 007, Pilsen, 1.5 ROJOS: https://stellar.expert/explorer/testnet/tx/f8aff1edf92fa4f4e1e91f05c34aa762d2f55b94f76cae06ad11c458e22c842c
- Order 008, Pilsen, 1.5 ROJOS: https://stellar.expert/explorer/testnet/tx/c6fe0d6c809b4628c169ed0cbc01e68c1cce1dd1d7109f886f5dff6503e58d3a
- SINPE ₡8,000, 8 ROJOS, Esteban, assigned by hand. SINPE Móvil reference 2026120615283001117832790: https://stellar.expert/explorer/testnet/tx/fb349bd3adcc48681b23449d9c5b9a95dead9f36fde4285b8d9ac80e6a9c49c6
- Order 009, 4 drinks, 8 ROJOS: https://stellar.expert/explorer/testnet/tx/9a04f329df163289d260132dfd1fa5fb801fd7a3d376741b6560fe6b02e46919

Hashes for the excluded smoke test:

- Example contract charge (order 003, not a sale): https://stellar.expert/explorer/testnet/tx/b32c962bb617c3bf0ede54757eb9a4bb79a43d8e8de0539b0d026e57fc242210
- Return of the test ROJOS to treasury: https://stellar.expert/explorer/testnet/tx/5ad79760084676abba78e012118a6eb608e8aaed3a1bcde86e85fadd9e3d780d

Friction that informs the sprint, without counting as a sale:

- The bank-mail forward credited a transfer when the note carried the app code. Transfers without that code still wait for a manual match. That is the same top-up friction Appendix B already showed.
- A new event catalog can check out on the live testnet contract. Orders 001–004 proved the path with treasury ROJOS. Orders 005, 007, 008, and 009 are the purchases that followed real SINPE or cash.
- The room had a sound problem and the crowd left around midnight. That is venue context. The app did not go down during the test.

**Events B and C** fill the rest of this subsection before disbursement: one fixed BCCR rate on December 12, and a Reflector-informed rate with fallback on December 19. Those results are not in this submission because those nights have not happened. Week 1 of the sprint freezes the policy from whatever this subsection contains at disbursement. If it still only contains the ROJOS night, Week 1 still reads Reflector once and keeps the BCCR rate written down as the fallback.

### C.2 Operations (SINPE, closeout, refunds)

Use Appendix B for the Ballena failure modes. Use this subsection for what December 5 added. Do not cite Appendix A for the duplicate credit. Appendix A is Halloween.

From Appendix B, still unclosed, and in Deliverable 1:

- A manual SINPE assignment credited the same deposit twice.
- Ticket numbers advanced before Stellar confirmed the checkout.
- There is no single-transaction merchant closeout.
- The leftover ₡500 had no contract refund.

From December 5:

- The deployed escrow charges and settles in one transaction. The smoke test returned 0 contract errors. Orders 005, 007, 008, and 009 are later checkouts of real ROJOS. Each one also invoked the contract and succeeded (Appendix C.1). The bar has marked order 009 delivered.
- That same deployed WASM does not store a sale id. A refund that night could not go through the contract. The return of test ROJOS to treasury was a later payment, after the contract had already finished. Publishing that refund path is part of Deliverable 1. This SOW does not claim that a contract refund is already live.
- The readiness script can post a test credit. That credit is not a bank deposit and must stay out of the sales record.
- Event orders and settlements still run on KV. Accounts, sessions, and SINPE are already on PostgreSQL (Appendix E).

### C.3 Merchant demand outside events

December 5 did not test spending at a business outside the event. No merchant agreement was signed that night.

The pipeline named in the body is interest, not a completed onboarding: La Confi first, then candidates Brand's Burgers (Rivas), Ballena Vibes, and other Eureka sponsors. Notes from December 12 and December 19, if merchants object to price display, settlement currency, or payout timing, belong here before the sprint starts.

Deliverable 2 is what turns that interest into signed agreements, outside-event sales, and one leftover-balance case. Appendix C.3 does not satisfy Deliverable 2.

---

## Appendix D · What counts as completion

This appendix is the rule the Ambassador uses at review. It is part of this SOW. The filled Completion Report is a Day-30 document. It does not exist at submission.

### D.1 What does not count

- October 31 (Appendix A), November 14 (Appendix B), and December 5, 12, and 19 (Appendix C).
- Any hash, agreement, report, or screenshot created before the XLM disbursement date.
- Circle testnet USDC. It has no financial value. A testnet balance is not revenue.

### D.2 What counts

Evidence created from the disbursement date through Day 30, matching the success criteria in section 4.1 and the rows in section 6.1.

If Eureka’s mid-January date falls outside that window, the field proof is the next Eureka date or equivalent merchant sessions inside the 30 days. The counts do not shrink because the calendar moved.

### D.3 If testnet resets

Testnet history can disappear. The off-chain archive in Deliverable 3 keeps, for every hash that section 6.1 requires: the full transaction hash, the stellar.expert URL, the timestamp, the amount, the role (checkout, closeout, refund, or outside-event sale), and the rate-source record. One recovery rehearsal during the sprint shows that this archive can be read without the live testnet.

### D.4 What the Day-30 Completion Report contains

1. Disbursement date (Day 1) and report date.
2. The pre-award versus post-disbursement boundary, restated from D.1 and D.2.
3. Deliverable 1 results against each criterion, with the hash list and the SINPE attempt log.
4. Deliverable 2 results against each criterion, with agreements and hashes kept separate from Deliverable 1 closeouts and refunds.
5. Deliverable 3: findings report, feasibility note, rehearsal record, and archive location.
6. The final event-rate decision (BCCR or Reflector), with source, timestamp, and fallback.
7. Open questions for the SCF Build Award.
8. Links: demo, 2-minute video, release tag, escrow contract, and this SOW.

---

## Appendix E · What is already built

This appendix is the starting point. It is not a December findings section and it is not a pilot. Pilots are Appendix A (Eureka Halloween), Appendix B (Ballena Vibes), and Appendix C (December, including December 5).

**Contract.** `partypay-escrow` on Stellar testnet: https://stellar.expert/explorer/testnet/contract/CC633M77TFTEUWK4X4R35DVUB2WXAP5WFN7ZBR2KI5BCFEMTBBX7A2S4

The contract default fee is 2.5%. `set_event_fee` sets a merchant’s own rate without deploying a new contract. Halloween’s cohort, Ballena Vibes, and the December 5 night ran at an event fee of 0%. The source code includes `update_wasm`, so a future upgrade can keep this address, and it includes a sale-revision path. The December 5 test found that the WASM then on testnet charges and settles, and that a refund could not yet return through the contract. Publishing that refund path is Deliverable 1. This appendix does not claim the refund function is already live.

**Database.** Since November 17, 2026, accounts, sessions, and SINPE run on PostgreSQL, with a unique index on each SINPE reference. Event orders and settlements still run on KV. Moving those records is Deliverable 1.

**Partners.** Eureka Tickets: about 6 events and 20,000 attendees a year. PartyPay already works with them on ticketing and access. Ballena Vibes wants to continue. La Confi is the first outside-event candidate and is not onboarded yet.

**Stellar references for this sprint**

| Item | Identifier |
| --- | --- |
| Escrow (live on testnet) | `CC633M77TFTEUWK4X4R35DVUB2WXAP5WFN7ZBR2KI5BCFEMTBBX7A2S4` |
| Circle testnet USDC issuer (configured; live checkout still moves from ROJOS to USDC in this sprint) | `GBBD47IF6LWK7P7MDEVSCWR7DPUWV3NY3DTQEVFL4NAT4AQH3ZLLFLA5` |
| Reflector FX oracle, mainnet, read-only rate source | `CBKGPWGKSKZF52CFHMTRR23TBWTPMRDIYZ4O2P5VS65BMHYH4DXMCJZC` (SEP-40). https://stellar.expert/explorer/public/contract/CBKGPWGKSKZF52CFHMTRR23TBWTPMRDIYZ4O2P5VS65BMHYH4DXMCJZC |
| ROJOS pilots | Appendix A (October 31), Appendix B (November 14), Appendix C (December 5) |
| Demo | https://partypay-stellar-daap.vercel.app/ |

Source code is optional and is not required to review this SOW: https://github.com/Isaac2399/partypay-stellar-daap
