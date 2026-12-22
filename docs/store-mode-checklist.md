# Checklist de modo tienda

Este checklist es trabajo de código del sprint. No es evidencia de cierre. El reloj de 30 días empieza cuando SDF envía el XLM.

## Antes de abrir una tienda

- El comercio tiene acuerdo escrito. El borrador de La Confi está en `docs/la-confi-acuerdo.md`.
- La carta cobra USDC de Circle en testnet.
- La tasa del comercio está congelada: Reflector primero, BCCR venta si el feed falla.
- El catálogo, la cola de pedidos y el cierre están visibles para esa empresa.
- El modo de la empresa está en **tienda**, no en evento de una noche.

## Durante la venta

- El cliente ve colones primero y USDC al lado, en la carta, la cartera y el recibo.
- Un cliente que ya compró en un evento puede gastar el saldo que le quedó.
- Ese pedido queda marcado como saldo sobrante.
- El número de pedido sale solo después de que el cobro confirma en Stellar.

## Cierre y pago

- El cierre arma un resumen con el neto en USDC y los colones de la tasa congelada.
- El resumen de pago queda ligado a un hash de Stellar.
- El comercio cobra en colones. Si el pago en colones queda corto, PartyPay cubre la diferencia de cambio.
- El reembolso del saldo sin gastar pide la misma moneda y, cuando el WASM nuevo esté publicado, pasa por `refund_unspent`.

## Lo que este checklist no cubre

- Publicar el WASM nuevo en el contrato vivo. Eso lo hace el admin con su llave.
- Contar hashes, ventas o reembolsos como evidencia del Instaward antes del desembolso.
- Mainnet, rieles fiat en vivo o apps nativas.
