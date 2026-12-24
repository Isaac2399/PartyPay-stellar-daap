# SUPERSEDED — do not paste this file into the SOW

The submission text is `docs/PartyPay-SOW-Instawards.md`. Appendix C there is the December 5 record, including the four counted orders (13 ROJOS). The blocks below are an old draft. They still say the ₡500 had no purchase. Do not paste them.

# Paste blocks · Dec 5 as 3rd ROJOS pilot (Instaward SOW)

Use these in the Word SOW. Fill every `_TBD_` from `docs/pilot-2026-12-05.md` before submit if the night already ran; otherwise leave the annex short and say “full log pending same-night close.”

---

## A · New annex (insert after Annex B · Ballena Vibes)

Rename the current **Annex C · What is already built** → **Annex D · What is already built**.

### Annex C · Pilot of December 5, 2026 (3rd ROJOS pilot — pre-award)

Rumors After del Desfile de las Luces, Eureka Tickets, Salón de Eventos El Prado, Stellar testnet. Third ROJOS field night after Halloween (Annex A) and Ballena Vibes (Annex B). This night is **Event A** of the December pre-award sequence (ROJOS → BCCR USDC → Reflector USDC). It is **not** Instaward completion evidence. Full log: `docs/pilot-2026-12-05.md`.

**Contract test (do not count):** Orders **001–004** were a production testnet check that `partypay-escrow` can charge. They are not sales. The 5.0 ROJOS were issued by the test treasury, passed through the contract, and returned to treasury `GC5IQE74…` at 22:19 CR (`5ad79760…`). The bar balance is 0. There are no colones behind them. Do not include them in money received or in units sold. The event fee that night was 0% (the contract’s global 2.5% did not apply). A ₡1,000 credit in the same test (`ad6e0786…`) came from a SMS the readiness script wrote; it is not a bank SINPE. The deployed contract charges and settles, and it does not store a sale id (`revise_sale` is not on that WASM). Detail: `docs/pilot-2026-12-05.md`.

**Only real SINPE at this cut:** ₡500 at 21:45 CR. Credit succeeded (0.5 ROJOS on the test customer). There was no purchase, so that amount did not go through the contract. Real money received for a sale: ₡0. Hash: [`d948e453…`](https://stellar.expert/explorer/testnet/tx/d948e4539bb2e6b345947422c9311258b2015c383918bc54d729ca3549f7185c).

| Measure | Result |
| --- | --- |
| Mode | ROJOS (1 ROJO = ₡1,000) |
| Contract test, orders 001–004 | Pass, 0 errors. Exclude from every total |
| Only real SINPE | ₡500 credited, no purchase — [`d948e453…`](https://stellar.expert/explorer/testnet/tx/d948e4539bb2e6b345947422c9311258b2015c383918bc54d729ca3549f7185c) |
| Colones received for a sale | ₡0 |
| Cohort orders | _TBD — none of 001–004_ |

**Money that entered the app (if recorded)**

| Source | Amount |
| --- | ---: |
| Cash | ₡0 |
| SINPE with app code (real) | ₡500 |
| Script-written SMS (not a bank transfer) | ₡0 counted (₡1,000 fixture, excluded) |
| Sold | ₡0 |
| Left unspent on the test account | ₡500 (0.5 ROJOS) |

**Hashes (examples):**

- Checkout: `_TBD_`
- Close / other: `_TBD_`

**Friction notes for Appendix C.1 (short):**

- Guests: the floor emptied at midnight. In this season a bar like this is packed and runs until 3 a.m. Several people said they had been at another bar where the beer is more expensive, so they are already paying more to attend other events.
- Merchants / bar ops: there was a sound problem. That is a venue issue, not an app outage. Price hypothesis from the close, still unmeasured: a cheaper beer could return more profit, made possible by not charging the taxes and by offering the technology as the benefit.
- Currency clarity (ROJOS vs colones): _TBD_

**Boundary:** December 5 is pre-award validation only. Completion evidence starts after XLM disbursement (Appendix D).

---

## B · One-line patches inside the SOW you already have

### Section 7 · Roadmap numbers (replace the “Now —” sentence)

**Replace:**
`Now — 2 testnet pilots (Halloween 15 orders / 52.5 ROJOS; Ballena Vibes 5/5 buyers, 14 orders, ₡24,000 sold).`

**With:**
`Now — 3 testnet ROJOS pilots (Halloween 15 orders / 52.5 ROJOS; Ballena Vibes 5/5 buyers, 14 orders, ₡24,000 sold; December 5 Rumors After · see Annex C / docs/pilot-2026-12-05.md).`

### Team / Builder profile (optional one clause)

**After** `Ran on-site testnet pilots at Eureka Tickets (Halloween) and Ballena Vibes (Uvita)`  
**add:** `, plus December 5 Rumors After (3rd ROJOS pre-award baseline)`

### Section 4.0 Event A (if still future-tense)

**Replace:**
`Event A (December 5): ROJOS baseline with a small cohort.`

**With (after the night closes):**
`Event A (December 5): ROJOS baseline completed — 3rd ROJOS pilot; summary in Annex C; full log docs/pilot-2026-12-05.md.`

### Annex B closing bullets (add one line)

After the existing “These findings define this sprint” list, add:
`- December 5 repeats the ROJOS baseline under Eureka peak conditions and feeds Appendix C.1 before USDC nights (Annex C).`

### Annex D (formerly Annex C) — Stellar references

No change required unless you want: `ROJOS pilots: Annex A (Oct 31), Annex B (Nov 14), Annex C (Dec 5).`

---

## C · Minimum numbers to send so we can fill TBDs

1. Cohort size (how many guest accounts bought)
2. Orders paid + delivered
3. ROJOS sold (and ₡)
4. 2–3 stellar.expert hashes (checkout + close if any)
5. SINPE: coded credits, uncoded, any duplicate
6. 3–5 friction bullets (guest + merchant)
7. Was Isaac on site? Approx hours
8. Eureka door stats if available
