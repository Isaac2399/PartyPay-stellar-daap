# Runbook · si testnet se reinicia

La historia de testnet puede desaparecer. El archivo de evidencia guarda, para cada hash que el Instaward pide revisar:

- hash completo
- URL de stellar.expert
- hora
- monto
- rol: checkout, cierre, reembolso o venta fuera del evento
- fuente de la tasa, timestamp y si hubo respaldo BCCR

## Ensayo

1. Copiar el archivo fuera de la app, con los hashes de los entregables 1 y 2.
2. Abrir cada URL de stellar.expert y anotar si la transacción responde.
3. Si testnet ya no muestra la transacción, el archivo tiene que bastar para revisar monto, hora y rol.
4. Dejar escrito quién hizo el ensayo, la fecha y qué filas se pudieron leer sin la red viva.

Este ensayo se hace dentro de los 30 días posteriores al desembolso. Un ensayo anterior no cuenta como evidencia de cierre.

## Publicar el WASM nuevo

El contrato `CC633M77TFTEUWK4X4R35DVUB2WXAP5WFN7ZBR2KI5BCFEMTBBX7A2S4` cobra y liquida en `checkout`. No tiene `update_wasm`. El WASM con `checkout_hold`, `settle_merchant` al cierre y `refund_unspent` quedó en `CBO7RCF5CAFNTVJNXO6ILNRIDF7LIHUL5RTQ77ZTX2RG6OCDSGZQULWV`.

1. Compilar el contrato.
2. Subir el WASM y crear el contrato nuevo con la llave admin.
3. Registrar de nuevo la carta y la comisión de cada comercio en ese contrato.
4. Cambiar `ESCROW_CONTRACT_ID` solo cuando esa carta ya esté publicada.
5. Encender `EVENT_SETTLE_ON_CLOSE=1`.
6. Hacer un cobro de prueba, un cierre y un reembolso, y guardar los tres hashes.
