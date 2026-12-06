# Decisiones del proyecto (v1)

Acordadas en sesión de grill-me, noviembre 2026.

## Producto
- Usuario: yo + modo demo (usuario ficticio, datos se reinician cada noche). Amigos solo por invitación.
- Tarjetas: Débito Bancolombia, Amex Gold Bancolombia, Nubank Platino. Todo con Apple Pay.
- Captura: Atajo iOS (automatización "Transacción") → POST a la API de la app con una clave por usuario (distinta de la contraseña, solo puede crear compras, regenerable).
- Tarjeta desconocida en el Atajo → se crea sola y pide completar cupo/corte/pago.
- Movimientos editables y borrables; botón "agregar gasto" manual; aviso de posible duplicado.
- Arranca en cero con cupo/saldo actual como punto de partida.

## Lo que envía el Atajo (verificado 2026-12-05, iOS)
- Disparador "When Any Card is tapped" funciona en compra real (Jumbo, Amex).
- Amount → `$ 2.416` (símbolo + espacio, punto de miles, sin decimales en COP). Pendiente: cómo llega una compra en USD/EUR.
- Merchant → `Jumbo Valle De Lili` (texto limpio).
- Card or Pass → `American Express Gold`. Pendiente: nombre de Nubank y débito Bancolombia.
- Amount y Card son objetos, no texto: Notas los guarda como adjunto. Al enviarlos por URL se convierten a texto.

## Qué muestra
- Gasto por mes, por tarjeta, por categoría.
- Por tarjeta de crédito: cupo total, cupo disponible (calculado + editable), próximo corte, valor a pagar.
- Cuotas: default por tarjeta, editable por compra, reparto sin intereses (marcado como estimado).
- Monedas: saldos separados COP/USD/EUR por tarjeta + total general en COP con TRM del día (datos.gov.co).
- Débito: gasto + saldo de cuenta (calculado + editable). Nómina/ingresos se anotan a mano.
- "Pagar tarjeta": baja saldo débito, libera cupo, NO cuenta como gasto.

## Categorías
- Lista por defecto + categorías propias.
- Regla por comercio primero; si no hay, IA elige de la lista del usuario (nunca crea categorías) y se guarda regla.
- Si la IA falla → "Sin categoría".

## Fuera de v1
Alertas, lectura de correos, importar historial, Python, app Swift (fase 2: widget).

## Stack
Next.js + React, shadcn/ui con tokens propios, Supabase (Postgres + auth), Vercel, Vercel AI Gateway (modelo del crédito gratis). Interfaz en español. Costo: $0.

## Proceso
- Diseño en artefacto → código pantalla por pantalla, componentes reutilizables al máximo.
- Repo público en GitHub, commits con el correo de mi cuenta.
- Aprendizaje: explicación en chat + `APRENDIZAJES.md` + piezas pequeñas escritas por mí.
