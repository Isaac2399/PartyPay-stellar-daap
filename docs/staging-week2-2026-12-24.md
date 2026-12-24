# Bitácora de staging · 24 de diciembre de 2026

Esta bitácora compara el ensayo de staging con el Apéndice C. No es evidencia de cierre del Instaward. El desembolso de XLM todavía no tiene fecha, y el evento de Eureka de mediados de enero sigue adelante.

Contrato vivo: `CC633M77TFTEUWK4X4R35DVUB2WXAP5WFN7ZBR2KI5BCFEMTBBX7A2S4`. Red: Stellar testnet.

## Qué ya corre

| Paso | Resultado |
| --- | --- |
| Tasa congelada | Ballena Vibes, Reflector, 443.3366, `2026-12-24T17:21:23.343Z` |
| Recarga | Super admin envió USD a la cuenta de prueba |
| Checkout USDC | Pedido 029, 1 Tragos de chiliguaro, 3.3929559 USDC, estado preparing, transacción exitosa en Horizon a las 20:00:09 UTC |
| Postgres | `events_imported_at=2026-12-24T18:49:32.196Z`. El pedido 029 quedó en `event_bar` |
| Modo tienda | La Confi, `laconfi@test.com`, merchant `88ab38037ec48587ee2bdc10`, 3 productos USDC, tasa Reflector 443.3002. El acuerdo firmado sigue pendiente |

## Qué no se puede contar todavía

- 15 checkouts, 10 cuentas y 50 USDC de evidencia. El SOW los pide después del desembolso.
- 2 cierres de `settle_merchant` y 3 reembolsos de `refund_unspent`. El contrato vivo no exporta `checkout_hold` ni `refund_unspent`, y no tiene `update_wasm`. Un cierre de una noche en una sola transacción pide un contrato nuevo. Hoy cada checkout ya paga al comercio en la misma transacción.
- Ensayo de campo de Eureka. La fecha de mediados de enero no ha llegado.

## Contra el Apéndice C

- El 12 y el 17 el contrato también cobró y pagó en cada checkout. El 24 sigue igual.
- El 13 hubo un reembolso clásico con memo `REEMBOLSO`, fuera de `refund_unspent`. El reembolso de USDC usa el escrow si el método existe y, si no, el mismo pago clásico a la tesorería.
- La Confi sigue sin acuerdo firmado. La carta de staging no reemplaza ese acuerdo.
