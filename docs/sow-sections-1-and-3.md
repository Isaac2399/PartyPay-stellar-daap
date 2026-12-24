# PartyPay · SOW Instawards (secciones 1 a 9) y formulario oficial (8 preguntas)

Versión de trabajo. Las secciones 1 a 9 van en el Google Doc del SOW (en inglés, para SDF). El anexo va en el formulario de Instawards (en español). Actualizada el 2 de diciembre de 2026.

Los dos pilotos tienen su propia bitácora y el SOW solo las cita: [Halloween, 31 de octubre](pilot-2026-10-31.md) y [Ballena Vibes, 14 de noviembre](pilot-2026-11-14.md).

---

## Section 1 · Project & Team Information

| Field | Text |
| --- | --- |
| Project Name | PartyPay |
| Builder / Team Name | Isaac Camacho Navarro |
| Primary Contact (Name + Email) | Isaac Camacho Navarro, camachonavarroi@gmail.com (Telegram: @chacotours) |
| Ambassador Chapter | Costa Rica |
| Ambassador Chapter Lead | Laura Estupiñán (@laemd83) |
| Date Submitted | Leave blank until the Sunday, December 6, 2026 upload |
| Suggested Sprint Start Date | Upon XLM award disbursement by SDF (after KYC). The 30-day clock starts on the payment date. |

| Builder | Role | Hours / Week | Total Sprint Hours (4 Weeks) |
| --- | --- | ---: | ---: |
| Isaac Camacho Navarro | Founder · Full-Stack, Soroban & Field Operations Engineer | ~28.75 | 115 |

---

## Section 2 · Instawards Overview & Intent

*(Texto fijo de la plantilla oficial, no modificar)*

Instawards are designed to support short, clearly scoped, execution-focused work that helps a project make tangible progress toward building on Stellar. Instawards are meant to fund specific, achievable outcomes that can be completed and demonstrated within 30 days or less.

This SOW represents a shared commitment between the Builder and the Ambassador Chapter Lead on what will be delivered, why it matters, and how success will be verified.

---

## Section 3 · Problem Statement & Objective

### Problem Being Addressed

*(Pegar en la columna de la derecha de "Problem Being Addressed")*

At a mass event or a busy bar, peak hour is when the most money is made and when the payment system is most likely to break. Hundreds of people reach the bar at the same time, and the way they pay becomes the bottleneck. Card terminals and shared internet are sized for a normal night, not for a crowd. At the Halloween "Freak Show" in Costa Rica (Eureka Tickets, 1,237 unique attendees), the venue's card terminals started failing at peak hour and the owners told the bars to stop selling.

This hurts two groups at the same moment:

1. **Owners of mass events and high-traffic bars.** Bars queue at peak hour and every failed terminal is a lost sale. They pay a fee per sale plus monthly terminal rent, even on the nights the terminals do not work. They also have no clear record of where the money went. A Eureka event runs about 15 terminals and 600 card transactions, with ₡5 to ₡20 million in consumption (Eureka data).
2. **Customers.** Long lines, slow cash and change in a dark bar, and leftover balances with nowhere to go (₡500 stayed stuck after one of our pilots). Costa Ricans think in colones and foreign visitors think in dollars, and neither wants to spend the night in a line.

**What we already tested**

To attack this problem we built PartyPay, a mobile ordering and payment app on Stellar. We ran two live pilots on testnet, each with a controlled cohort of 5 accounts. Full detail is in each pilot log.

| | Pilot 1 · Halloween "Freak Show" (Oct 31) | Pilot 2 · Ballena Vibes, Uvita (Nov 14) |
| --- | --- | --- |
| Setting | Eureka Tickets event, 1,237 unique attendees | Restaurant and bar, about 70 guests |
| Result | 15 paid orders, 52.5 ROJOS (₡52,500), 0 contract errors | 5 of 5 cohort accounts bought (target 85%), 7 of 7 coded SINPE credited, 14 delivered orders, 24 ROJOS (₡24,000) |
| What failed | The venue's card terminals and shared internet failed at peak hour. We kept PartyPay to the cohort on purpose. | One SINPE reference was credited twice by manual assignment (reversed the same night). Ticket numbers 003, 004, 005 and 017 were burned. ₡500 stayed unspent. |
| Log | [pilot-2026-10-31.md](pilot-2026-10-31.md) | [pilot-2026-11-14.md](pilot-2026-11-14.md) |

Neither pilot measured open adoption. That is tested at the December events.

**What is missing today**

1. No single-transaction closeout per merchant, no refund path for leftover balances, and no USDC checkout. The pilots used ROJOS (1 ROJO = ₡1,000, local slang for a ₡1,000 bill). The next events use Circle testnet USDC. On testnet the rate is fixed at 1 USDC = ₡500, so a ₡10,000 top-up is always 20 USDC and ₡10,000 on screen. A live oracle rate is out of this sprint.
2. A SINPE reference can be credited twice, and order numbers advance before the network confirms the charge.
3. A business outside an event cannot accept PartyPay, because the app only works inside events and bars. La Confi (online shopping, shipping from the US to all of Costa Rica, and a regular Eureka sponsor) is ready to try it.

**Live assets**

- Soroban escrow contract (testnet): [`CC633M77TFTEUWK4X4R35DVUB2WXAP5WFN7ZBR2KI5BCFEMTBBX7A2S4`](https://stellar.expert/explorer/testnet/contract/CC633M77TFTEUWK4X4R35DVUB2WXAP5WFN7ZBR2KI5BCFEMTBBX7A2S4). Created October 26, 2026. 162 invocations, 0 contract errors.
- Live app: https://partypay-stellar-daap.vercel.app/
- No-login reviewer demo: https://partypay-stellar-daap.vercel.app/api/auth/guest-demo
- Repository: https://github.com/Isaac2399/partypay-stellar-daap
- Pitch and demo videos: [Pitch](https://x.com/knegro99/status/2114735523440775243) · [Demo](https://x.com/knegro99/status/2114737719913935311)

### Example prompts (row for the comparison and the Golden Circle)

*(Pegar en la fila "Example prompts" del Google Doc, no en "Problem Being Addressed")*

**How PartyPay is different**

Other Stellar merchant checkouts (Kura, Paywit, TroqPay, Rozo and others) are generic point-of-sale tools. None of them runs a bar night end to end: top-up with local rails, order from the phone, QR pickup, stock control and merchant settlement in one flow.

**Golden Circle**

- **WHY.** Nobody should lose their night in a line, and no local business should lose a sale because the card terminal went down. Advanced technology, blockchain included, should feel like an ordinary app: no wallet, no seed phrase, no jargon.
- **HOW.**
  - No wallet for the user. Email login, keys encrypted on the server (AES-256-GCM), and an operator account that co-signs and covers network fees. Validated in the pilots.
  - Local top-up rails: SINPE Móvil with a temporary code from the app (colones) or cash at the event cashier (colones or dollars). Validated in the pilots.
  - A balance both locals and visitors understand: prices in colones or dollars (USDC), with the equivalent next to it. USDC is built and verified in the 30-day sprint, on testnet.
  - Verifiable accounting: the `partypay-escrow` Soroban contract handles the order, the stock and the platform fee split in one transaction anyone can check on stellar.expert. 162 invocations, 0 contract errors on testnet.
  - Built in the field with real organizers: Eureka Tickets, with Isaac on site at both pilots.
  - One fee, no terminal rent and no per-event minimum. Rate per business is still being defined.
- **WHAT.** A mobile ordering and payment platform for mass events and businesses: an installable web app for guests (top up, order, pay with balance or personal QR, pickup alert), a dashboard for organizers and merchants (events, bars, catalogs, QR charge, order queue, cashier), the Soroban escrow contract, and operations tools (super admin, SINPE reconciliation, claims).

### Why solve this now

Eureka Tickets runs 6 events a year for about 20,000 attendees. Two dates fall in this sprint, both at Salón de Eventos El Prado with 700 to 1,000 people expected: December 12 (Dreamland · Quasar Beats) and December 19 (Rumors · Simulacro de Año Nuevo). La Confi sponsors these events, so attendees and a prospective merchant are in the same place. December 5 is at the same venue but before the sprint, so we use it as a rehearsal with no heavy promotion. If the XLM arrives after these dates, we use the next Eureka dates.

Opening the app to the whole crowd without duplicate-SINPE protection and a clean merchant closeout would put real colones at risk.

### Objective of This Instaward

*(Pegar en la columna de la derecha de "Objective of This Instaward")*

By day 30 on Stellar testnet, PartyPay will take USDC checkouts, block duplicate SINPE credits on every path, close out each merchant in one transaction, and let at least 3 businesses accept PartyPay outside events, starting with La Confi. Success is verified on stellar.expert and in the public repository: at least 15 USDC checkout hashes, 0 duplicate credits in at least 20 trials, at least 2 merchant closeout hashes and at least 10 test sales at 3 businesses outside events.

---

## Section 4 · Scope of Work (30-Day Deliverables)

### 4.1 In-Scope Deliverables

Top-up methods in this sprint are SINPE Móvil (colones) and cash (colones or dollars). Card payments are not included.

| Deliverable | What will be built | Result we will show |
| --- | --- | --- |
| **1. USDC checkout and single-transaction merchant closeout**<br>*(45 hrs · $1,800)* | 1. Checkout in Circle testnet USDC through `partypay-escrow`. Fixed testnet rate: 1 USDC = ₡500. A ₡10,000 top-up credits 20 USDC, and the screen always shows both (20 USDC and ₡10,000). Spending and refunds use the same rate, so the colones figure never moves on its own.<br>2. Merchant closeout in one transaction, with a payout summary in colones or dollars tied to one tx hash. Event orders and settlements move from KV to PostgreSQL.<br>3. Refund of leftover balance in the same currency as the top-up: colones back if they paid in colones, dollars back if they paid in dollars, always at 1 USDC = ₡500. A mixed balance is split and each part goes back in its own currency. | At least 15 USDC checkout hashes, 2 closeout hashes and 3 refund hashes. At each December event, a cohort of 10 guests with a target of 85% completing a top-up and a paid order. |
| **2. SINPE idempotency and order numbering**<br>*(30 hrs · $1,200)* | 1. Atomic database constraints and locks on all four credit paths (automatic webhook, manual staff grant, claim lookup, retry). A credited reference is always rejected the second time. Queue with audit log for transfers sent without a code.<br>2. `placeOrder` advances the ticket number only after the checkout confirms on Stellar. | 0 duplicate credits in at least 20 automatic, manual, claim and retry attempts. 0 gaps in ticket numbers after simulated failed charges. |
| **3. Businesses accepting PartyPay outside events**<br>*(40 hrs · $1,600)* | 1. A permanent store mode so a business can sell all year, not only inside an event: catalog, QR charge and closeout report.<br>2. Onboard at least 3 businesses, starting with La Confi. Candidates for the others: Brand's Burgers (Rivas), Ballena Vibes and other Eureka sponsors. Each gets a live catalog and a one-page pilot agreement (fee, settlement currency, payout timing).<br>3. Guests can spend leftover event balance at these businesses. | At least 3 businesses onboarded with a written agreement. At least 10 test sales across 3 businesses outside events, 2 merchant payout summaries and 1 leftover-balance purchase, all with stellar.expert hashes. |

Open-door conversion is measured at both December events and reported against the 30% hypothesis. It is not a pass or fail condition.

**Out of scope**

| Area | Not included | Next step |
| --- | --- | --- |
| Mainnet, audit, multisig | Mainnet launch, Soroban security audit, multisig or HSM for admin keys, real USDC | SCF Build Award |
| Card payments | Card gateways, card top-ups and mainnet SEP-24 anchors | After SCF |
| Native apps | iOS and Android apps. PartyPay is an installable web app. | Post-SCF |
| x402 and ERP | HTTP 402 supplier payments, accounting or tax software sync | Long-term |
| Marketing and subsidies | Ads, discounts, token giveaways, event costs | Not eligible |

### 4.2 Deliverable-Aligned Budget Request

| Requested Budget Amount | Rationale |
| --- | --- |
| USD 5,000 (paid in XLM) | $4,600 for deliverables (115 hours at $40) plus $400 for sprint infrastructure (8%).<br>• Deliverable 1: $1,800 (36%)<br>• Deliverable 2: $1,200 (24%)<br>• Deliverable 3: $1,600 (32%)<br>• Infrastructure: $400 (8%). Vercel Pro, Neon PostgreSQL, transactional email, SINPE webhook relay, Soroban RPC, and dedicated LTE or Wi-Fi failover at events.<br>Documentation and evidence (pilot logs, video, ledger) take 8 of the 115 hours, which is 6.4% of the total, under the 10% cap. |

---

## Section 5 · 30-Day Execution Plan & Timeline

*(Counted from day 1, the XLM disbursement date after KYC)*

| Week | Planned work | Expected output |
| --- | --- | --- |
| Week 1 (days 1 to 7) | Deliverable 2: SINPE locks on all four paths, uncoded-SINPE queue, ticket numbers after confirmation. Start the KV to PostgreSQL migration. | CI green with 0 duplicate credits in at least 20 attempts. |
| Week 2 (days 8 to 14) | Deliverable 1: USDC checkout, colones and dollars display, merchant closeout, refunds. First demo of store mode to La Confi. | 15 USDC checkout hashes, 2 closeout hashes, 3 refund hashes on staging. |
| Week 3 (days 15 to 21) | December event validation (cohort of 10 per event, open-door conversion). Deliverable 3: store mode live, onboarding of the first 2 businesses. | Event funnel and cohort result logged. 2 businesses with agreement and live catalog. |
| Week 4 (days 22 to 30) | Deliverable 3: third business, test sales and payout summaries. Fix field issues. Tag release, record the 2-minute video, write the pilot logs for the December events. | Release tag, evidence ledger, video and final metrics sent to Laura Estupiñán. |

---

## Section 6 · Evidence of Completion (Required)

### 6.1 Planned Evidence to Be Submitted

| Deliverable | Evidence type | Description |
| --- | --- | --- |
| Deliverable 1 | stellar.expert hashes, payout summary, PR or tag | Hashes for at least 15 USDC checkouts, 2 closeouts and 3 refunds. Payout summary screenshot. Cohort results for each December event in its own log. |
| Deliverable 2 | Test output, audit log, commits | Public test run with 0 duplicates in at least 20 attempts. Order receipts with no gaps. Anonymized reconciliation queue. |
| Deliverable 3 | Hashes, agreements, payout summaries | At least 10 test-sale hashes outside events, one-page agreement for each of 3 businesses, 2 payout summaries, 1 leftover-balance purchase hash. |
| All | Guest demo, video, logs | Reviewer link, 2-minute walkthrough (top-up, USDC order, QR pickup, closeout, store mode) and one log in `docs/` per event: Halloween, Ballena Vibes and each December date. |

### 6.2 Evidence Verification Checklist (For Ambassador Use)

*(Se deja en blanco para uso exclusivo de Laura Estupiñán al cierre del sprint)*

| Deliverable | Evidence present | Evidence partial | Evidence missing | Comments |
| --- | :---: | :---: | :---: | --- |
| Deliverable 1 | ☐ | ☐ | ☐ | |
| Deliverable 2 | ☐ | ☐ | ☐ | |
| Deliverable 3 | ☐ | ☐ | ☐ | |

---

## Section 7 · Next-Step Alignment

### 7.1 Anticipated Next Step After Completion

- ☑ Apply to the SCF Build Award. Move from testnet to mainnet, commission a Soroban audit, add multisig for the admin key and connect real USDC.
- ☐ Continue development independently
- ☐ Apply for a follow-on Instaward (if eligible)
- ☐ Seek other ecosystem support
- ☐ Other:

---

## Section 8 · Instawards Constraints Acknowledgement

By submitting this SOW, the Builder confirms:

- ☑ This scope will be completed within 30 days or less.
- ☑ Instawards support execution, not open-ended exploration.
- ☑ A project may receive no more than two follow-on Instawards.
- ☑ Each Instaward is capped at $5,000.
- ☑ Total Instawards funding may not exceed $15,000.

---

## Section 9 · Submission Confirmation

The Ambassador Chapter Lead submits this Statement of Work through the Instawards Airtable form for review and approval.

---

# Anexo · Respuestas al formulario oficial de Instawards (preguntas 1 a 8, en español)

### 1. ¿Para quién estás construyendo?

Para tres grupos en el sur de Costa Rica:

1. Organizadores de eventos y venues, como Eureka Tickets (Ricardo Madrigal y Roberto Fallas, 6 eventos al año y unas 20.000 personas) y Ballena Vibes en Uvita. Sufren filas en barra, datáfonos que se caen, comisión por venta más alquiler del terminal, y no tienen un registro claro de a dónde va el dinero.
2. Asistentes ticos y extranjeros, que pierden la noche en la fila y se quedan con saldos sobrantes sin uso.
3. Comercios que quieren aceptar PartyPay fuera de los eventos. El primero es La Confi, tienda de compras en línea con envíos desde Estados Unidos a todo el país, que patrocina los eventos de Eureka.

### 2. ¿Qué supuestos estás poniendo a prueba?

1. Cohorte con meta previa. En cada evento de diciembre, de 10 personas de la cohorte, al menos el 85 % completa una recarga y un pedido pagado.
2. Adopción en puerta. Si la app se ofrece en la entrada, al menos 30 de cada 100 asistentes la usan. Se mide y se reporta, no es condición de cierre.
3. SINPE sin duplicados. Ninguna referencia se acredita dos veces, por ninguna vía.
4. Comercios fuera de eventos. Al menos 3 comercios aceptan PartyPay con un acuerdo escrito y hacen ventas de prueba.

### 3. ¿Qué has hecho para hablar con usuarios?

Dos pilotos reales en testnet, cada uno con una cohorte controlada de 5 cuentas. Cada uno tiene su bitácora con hashes y resultados.

- Halloween «Freak Show» con Eureka Tickets, 31 de octubre: 1.237 asistentes únicos, 15 pedidos pagados y 52,5 ROJOS (₡52.500). Los datáfonos del recinto fallaron en la hora pico. Bitácora: `docs/pilot-2026-10-31.md`.
- Ballena Vibes, Uvita, 14 de noviembre: 5 de 5 cuentas compraron (meta 85 %), 7 de 7 SINPE con código acreditados y 14 pedidos entregados por 24 ROJOS (₡24.000). Bitácora: `docs/pilot-2026-11-14.md`.

Eureka y Ballena Vibes dijeron que necesitan el sistema y que aceptan recibir este tipo de pagos. La Confi está interesada en aceptarlo.

### 4. ¿Qué aprendiste?

- Funcionó: el invitado compra desde el celular sin saber que existe una wallet, y el SINPE con código se acredita en vivo (7 de 7).
- Había que corregir: un SINPE asignado a mano se acreditó dos veces (se revirtió esa noche), los tickets 003, 004, 005 y 017 consumieron número sin venta, no hay cierre por comercio en una transacción y el saldo sobrante (₡500) no tiene a dónde ir.
- Operación: para pasar de una cohorte pequeña a cientos de personas hace falta internet dedicado y energía de respaldo.
- Estos tres puntos son los entregables 1 y 2. El entregable 3 sale de que La Confi quiere aceptar PartyPay y hoy la app solo sirve dentro de eventos.

### 5. Links de evidencia actual

- Contrato Soroban en testnet (162 invocaciones, 0 errores): https://stellar.expert/explorer/testnet/contract/CC633M77TFTEUWK4X4R35DVUB2WXAP5WFN7ZBR2KI5BCFEMTBBX7A2S4
- Hashes de checkout:
  - Halloween (31 oct): https://stellar.expert/explorer/testnet/tx/78cdff0c4bd38b64a35f403de5b37166a36c8014f2ae3b084883292dc871cf94
  - Ballena Vibes, pedido 001: https://stellar.expert/explorer/testnet/tx/fb943de60025ba5d054a5335e47e6d455d6c38ae427100ac23be3bddbfb51783
  - Ballena Vibes, pedido 008: https://stellar.expert/explorer/testnet/tx/1948ef8e7726e02c2354bff39c70b52ebe75f8bbcb27e30381e1b7317cd0575e
  - Ballena Vibes, pedido 018: https://stellar.expert/explorer/testnet/tx/68cc1f9f68098e7ad7fa58235d76a2eb57c05749dfac14fb032497ba4dae6655
- App: https://partypay-stellar-daap.vercel.app/
- Acceso de revisor sin login: https://partypay-stellar-daap.vercel.app/api/auth/guest-demo
- Repositorio y bitácoras: https://github.com/Isaac2399/partypay-stellar-daap (`docs/pilot-2026-10-31.md`, `docs/pilot-2026-11-14.md`)
- Videos: [Pitch en X](https://x.com/knegro99/status/2114735523440775243) · [Demo en X](https://x.com/knegro99/status/2114737719913935311)

### 6. Trabajo con clientes planeado para los próximos 30 días

- Eventos de Eureka Tickets en el Salón de Eventos El Prado, con 700 a 1.000 personas esperadas: 12 de diciembre (Dreamland · Quasar Beats) y 19 de diciembre (Rumors · Simulacro de Año Nuevo). El 5 de diciembre es antes del sprint y lo usamos como ensayo, sin promoción fuerte.
- Antes de cada fecha, preregistro por TikTok e Instagram (canales de Isaac y de Eureka), lista de espera con QR y registro en la puerta, no en la fila de la barra. Un incentivo para los primeros registros está pendiente de aprobación del dueño del venue.
- En cada evento medimos la cohorte de 10 personas, el registro, los pagos intentados contra confirmados, el SINPE con y sin código y el hash de cierre del comercio. Cada evento tiene su bitácora.
- Comercios fuera de eventos: La Confi primero, y luego al menos dos más (Brand's Burgers en Rivas, Ballena Vibes u otros patrocinadores de Eureka). Cada uno firma un acuerdo de una página con la comisión, la moneda de liquidación y el plazo de pago.
- El reloj de 30 días empieza cuando SDF desembolsa los XLM después del KYC. Si las fechas ya pasaron, usamos los siguientes eventos de Eureka.

### 7. Resultado medible esperado al finalizar el sprint

Al día 30, en Stellar testnet:

1. Al menos 15 hashes de checkout en USDC, 2 de cierre de comercio y 3 de reembolso de saldo.
2. 0 créditos SINPE duplicados en al menos 20 pruebas, y 0 saltos en la numeración de tickets.
3. Al menos 3 comercios aceptando PartyPay fuera de eventos con acuerdo escrito, 10 ventas de prueba y 2 resúmenes de pago.
4. Una bitácora por cada evento de diciembre, con el resultado de la cohorte y la conversión en puerta frente a la hipótesis del 30 %.

### 8. Contexto adicional clave para el equipo revisor

- Red: todo corre en Stellar testnet. Mainnet, auditoría, multifirma y USDC real quedan para el SCF Build Award.
- Moneda: los pilotos usaron ROJOS (1 ROJO = ₡1.000, porque «un rojo» es un billete de mil colones). Los próximos eventos usan USDC de Circle en testnet con un tipo de cambio fijo de 1 USDC = ₡500. Quien recarga ₡10.000 ve 20 USDC y ₡10.000, y esa relación no cambia al gastar. La devolución sale en la misma moneda de la recarga: colones si pagó en colones, dólares si pagó en dólares. Un oráculo de precio queda fuera de este sprint.
- Medios de pago: SINPE Móvil y efectivo, en colones o dólares. No incluimos tarjetas.
- Custodia: las llaves de cada usuario se guardan cifradas en el servidor (AES-256-GCM) y una cuenta operadora co-firma cada checkout. Las recargas entran a una cuenta central y se liquida a cada comercio al cierre, con reporte en cadena.
- Marca y acceso: el producto se llama PartyPay. Cualquier revisor puede entrar sin cuenta desde https://partypay-stellar-daap.vercel.app/api/auth/guest-demo.

---

## Problem Being Addressed — Solver-Framed Options

**Option A**

PartyPay proved live ordering with a 5-account cohort on Stellar testnet. This 30-day award closes the gap so a full event can open: duplicate SINPE credits blocked, tickets issued only after confirmed payment, one-transaction merchant closeout, same-currency refunds, a USDC path for ₡10,000 top-ups, and businesses like La Confi able to accept PartyPay.

**Option B**

- **Organizers** get a reliable, settleable event rail.
- **Attendees** get confirmed tickets and refundable balances in the currency they paid with.
- **Businesses outside events** get PartyPay acceptance.

The sprint delivers all three.

**Option C**

- Organizers settle every bar in one transaction.
- Guests recover leftover balances in the currency they paid.
- Businesses like La Confi accept PartyPay year-round.
