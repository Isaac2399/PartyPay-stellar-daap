# PartyPay · avances al 25 de diciembre de 2026

Nota para el grupo. El riel de la semana 1 ya corrió en staging y quedó en producción. El XLM llegó el 26 de diciembre de 2026. El reloj de 30 días arranca ese día. Los hashes del ensayo son de esa madrugada.

App: https://partypay-stellar-daap.vercel.app/  
Pedidos con hash: https://partypay-stellar-daap.vercel.app/traccion  
Repo: https://github.com/Isaac2399/PartyPay-stellar-daap  
Contrato vivo: https://stellar.expert/explorer/testnet/contract/CBO7RCF5CAFNTVJNXO6ILNRIDF7LIHUL5RTQ77ZTX2RG6OCDSGZQULWV  
Registro de tasa: https://partypay-stellar-daap.vercel.app/api/events/rate-log

## Semana 1

| Tarea | Estado | Dónde se revisa |
| --- | --- | --- |
| 1. Política de tasa | Hecha. Reflector primero, BCCR si el feed falla. | `docs/event-rate-policy.md` |
| 2. Checkout USDC | Hecho. Pedido 001 de La Confi con `checkout_hold`. | hash `e5cedc258a3bebbc088b80e21ae2587e08700ce648b69bfc7d02c092c878a53c` |
| 3. Pedidos y cierres en Postgres | Hecho. | `server/events/store.ts` |
| 4. Cierre en una transacción | Hecho. `settle_merchant` de La Confi. | hash `33aa7f96cca420db109094ff2216b79f50482261f7680e7392418ceec48e4a7f` |
| 5. Reembolso en la misma moneda | Hecho. `refund_unspent` de 2.7448153 USDC. | hash `200615652af4d9ced9208d453d68e3611b3b8b786b07afcff5d023e7e0698470` |
| 6. Borrador La Confi y checklist | Hechos. El acuerdo no está firmado. | `docs/la-confi-acuerdo.md`, `docs/store-mode-checklist.md` |
| 7. Archivo de evidencia y runbook | Borradores hechos. | `docs/evidence-archive/README.md`, `docs/testnet-recovery-runbook.md` |
| 8. SINPE sin duplicar y número de pedido | Hecho en código y pruebas. | `npm run test:week2` |
| 9. Registro de la fuente de tasa | Hecho. Ballena 443.3366 y La Confi 443.3002, Reflector, sin respaldo. | `/api/events/rate-log` |

Salida de la semana 1: recarga, checkout, cierre y reembolso. Bitácora: `docs/week1-staging-2026-12-25.md`.

El 26 de diciembre la carta de Ballena Vibes, La Confi y los demás comercios quedó publicada en el contrato nuevo. Producción usa `CBO7RCF5CAFNTVJNXO6ILNRIDF7LIHUL5RTQ77ZTX2RG6OCDSGZQULWV` y el cierre al cerrar el evento.

## Semana 2 · lo que ya se adelantó

- Bitácora de staging contra el Apéndice C: `docs/staging-week2-2026-12-24.md`
- La Confi en modo tienda, 3 productos USDC, tasa Reflector 443.3002
- Esquema de hallazgos: `docs/findings-outline.md`

## Cómo revisar

1. Abrir el contrato del ensayo y seguir `checkout_hold`, `settle_merchant` y `refund_unspent`.
2. Abrir `docs/week1-staging-2026-12-25.md` y cada hash en stellar.expert.
3. El acuerdo de La Confi sigue en borrador. La demo sin login sigue apagada en producción.
