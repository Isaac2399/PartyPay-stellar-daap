# Política de tasa del evento

Esta es la primera tarea de la semana 1 del SOW. Congelar la tasa no cuenta como evidencia de cierre. El reloj de 30 días empieza cuando SDF envía el XLM.

## Regla

1. Antes de cobrar en USDC, la empresa o el admin congela la tasa una sola vez.
2. La fuente preferida es Reflector, contrato `CBKGPWGKSKZF52CFHMTRR23TBWTPMRDIYZ4O2P5VS65BMHYH4DXMCJZC`, leído en mainnet solo como oráculo.
3. Si Reflector falla, se usa BCCR venta.
4. Esa tasa queda fija para el evento. No se vuelve a leer.
5. La carta, la cartera y el recibo muestran colones con esa tasa, y USDC al lado.
6. El registro guarda la fuente, el id de la fuente, la hora de la lectura, la hora del feed y, si hubo respaldo, el motivo.

## Lo que no hace esta política

- No usa la tasa implícita de las noches del 12 y del 17 de diciembre. Esas noches no guardaron un timestamp de Reflector.
- No convierte un hash de diciembre en evidencia del Instaward.
- No mueve todavía los pedidos de KV a PostgreSQL. Esa es la tercera tarea de la semana 1.
