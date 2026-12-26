# Semana 1 · ensayo de staging · 25 de diciembre de 2026

Este ensayo cubre la salida de la semana 1: recarga, checkout USDC, cierre en una transacción y pedido de reembolso. El XLM llegó el 26 de diciembre de 2026. El reloj de 30 días arranca ese día. Los hashes de abajo son de la madrugada del 26, entre las 00:42 y las 00:45 hora de Costa Rica. El Apéndice D pide evidencia creada desde el desembolso. Esta nota deja el riel listo y revisable.

Contrato nuevo: `CBO7RCF5CAFNTVJNXO6ILNRIDF7LIHUL5RTQ77ZTX2RG6OCDSGZQULWV`  
WASM: `6fa78f998124389b611cb928b06cc09cb33d91a73fda1a0e9a574051f093d157`  
Contrato anterior, sin `checkout_hold` ni `refund_unspent`: `CC633M77TFTEUWK4X4R35DVUB2WXAP5WFN7ZBR2KI5BCFEMTBBX7A2S4`

El ensayo usó La Confi. Ballena Vibes no se cerró.

## Tareas

| Tarea | Estado | Evidencia |
| --- | --- | --- |
| 1. Política de tasa | Hecha | `docs/event-rate-policy.md` |
| 2. Checkout USDC | Hecho | pedido 001 de La Confi, `checkout_hold` |
| 3. Postgres | Hecho | pedidos y cierres en `event_bar` |
| 4. Cierre en una transacción | Hecho | `settle_merchant` |
| 5. Reembolso y registro de pagos | Hecho | `refund_unspent` y payout log |
| 6. Borrador La Confi y checklist | Hechos | `docs/la-confi-acuerdo.md`, `docs/store-mode-checklist.md` |
| 7. Archivo y runbook | Borradores hechos | `docs/evidence-archive/README.md`, `docs/testnet-recovery-runbook.md` |
| 8. SINPE sin duplicar | Hecho | `npm run test:week2` |
| 9. Registro de fuente de tasa | Hecho | Reflector `CBKGPWGKSKZF52CFHMTRR23TBWTPMRDIYZ4O2P5VS65BMHYH4DXMCJZC` |

## Hashes del ensayo

| Paso | Hash | stellar.expert |
| --- | --- | --- |
| Recarga 5 USDC | `e99710e55384ab7997e852426a978332448dc87b400830554fe0783f73df2121` | https://stellar.expert/explorer/testnet/tx/e99710e55384ab7997e852426a978332448dc87b400830554fe0783f73df2121 |
| Checkout 001, Empaque, 2.2551847 USDC | `e5cedc258a3bebbc088b80e21ae2587e08700ce648b69bfc7d02c092c878a53c` | https://stellar.expert/explorer/testnet/tx/e5cedc258a3bebbc088b80e21ae2587e08700ce648b69bfc7d02c092c878a53c |
| Cierre `settle_merchant` | `33aa7f96cca420db109094ff2216b79f50482261f7680e7392418ceec48e4a7f` | https://stellar.expert/explorer/testnet/tx/33aa7f96cca420db109094ff2216b79f50482261f7680e7392418ceec48e4a7f |
| Reembolso 2.7448153 USDC | `200615652af4d9ced9208d453d68e3611b3b8b786b07afcff5d023e7e0698470` | https://stellar.expert/explorer/testnet/tx/200615652af4d9ced9208d453d68e3611b3b8b786b07afcff5d023e7e0698470 |

Tasa de La Confi: Reflector, 443.3002, `2026-12-24T21:02:21.243Z`, sin respaldo.

## Contrato en producción

El 26 de diciembre de 2026 la carta de Ballena Vibes, La Confi y los demás comercios con productos activos quedó publicada en `CBO7RCF5CAFNTVJNXO6ILNRIDF7LIHUL5RTQ77ZTX2RG6OCDSGZQULWV`. Producción usa ese contrato y `EVENT_SETTLE_ON_CLOSE=1`.

La bitácora vive en este archivo. El README solo apunta aquí, para que los hashes no se mezclen con la ficha general del repo.
