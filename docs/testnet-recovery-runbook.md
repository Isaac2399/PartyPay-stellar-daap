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

El contrato vivo `CC633M77TFTEUWK4X4R35DVUB2WXAP5WFN7ZBR2KI5BCFEMTBBX7A2S4` cobra y liquida en `checkout`. El código nuevo agrega `checkout_hold`, `settle_merchant` al cierre y `refund_unspent`.

1. Compilar el contrato.
2. Subir el WASM con la llave admin.
3. Llamar `update_wasm` para conservar la misma dirección.
4. Encender `EVENT_SETTLE_ON_CLOSE=1` solo después de esa publicación.
5. Hacer un cobro de prueba, un cierre y un reembolso, y guardar los tres hashes.
