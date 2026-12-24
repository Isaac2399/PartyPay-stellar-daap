# Esquema de hallazgos · semana 2

Este texto abre el informe del sprint. No es el reporte final del día 30. El reloj de 30 días empieza cuando SDF desembolsa el XLM. El 24 de diciembre de 2026 esa fecha sigue en blanco.

## Lo que ya se vio en diciembre

- El 5 de diciembre, Rumors After cobró en ROJOS a ₡1.000. Cuatro ventas, 3 cuentas. Contexto, no evidencia.
- El 12 y 13, Dreamland cobró USDC en el mismo contrato. 20 pedidos, 8 cuentas, 90.8744136 USDC. La tasa quedó implícita en el precio. No hay timestamp de Reflector.
- El 19 se canceló. No hay medición de fricción de Reflector en una noche de Eureka.
- El 17 y 18, Ballena Vibes cobró USDC. 7 pedidos con hash, 3 cuentas. Tampoco leyó Reflector esa noche.
- El 22, una lectura de Reflector dio 442.1624 colones por dólar. No es la tasa de esas noches.
- El 24, Ballena Vibes quedó congelada en Reflector a 443.3366.

Detalle: `docs/appendix-c-december-2026.md` y `docs/event-rate-policy.md`.

## Lo que el código ya sostiene

- Checkout USDC por `partypay-escrow`.
- Pedidos y cierres leídos de PostgreSQL cuando la migración está marcada.
- Número de pedido solo después del cobro confirmado.
- Los cuatro caminos de crédito SINPE bloquean una referencia ya acreditada.
- Modo tienda, saldo sobrante y reembolso en la misma moneda.
- El contrato vivo tiene `checkout` y `settle_merchant`. No tiene `checkout_hold`, `refund_unspent` ni `update_wasm`.

## Preguntas abiertas para el informe

1. ¿El cierre de una noche debe seguir pagando en cada checkout, o hay que publicar un contrato nuevo con `checkout_hold`?
2. ¿El reembolso de USDC que no pasa por `refund_unspent` cuenta como evidencia, o solo el que sale del escrow?
3. ¿La Confi firma el borrador de `docs/la-confi-acuerdo.md` antes de la primera venta real fuera de evento?
4. ¿El evento de Eureka de mediados de enero cae dentro de los 30 días del desembolso?
