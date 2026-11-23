# Burbuja de feedback desde el día 2

_Spec · 2026-11-22 · estado: implementado 2026-11-23 (server en vivo; app sin commitear, necesita OTA)_

## Qué queremos

Que todo usuario nuevo vea la burbuja de feedback (la que ya existe en
`components/feedback.tsx`) a partir de su **segundo día** en la app. Puede
sacarla; si la saca, el chat le queda en **Account**, y si le respondemos ve un
**puntito en el avatar** del header (y en la fila de Account).

## Recomendación: día 2, no día 3

- La mayor caída es entre el día 1 y el 2. Si esperamos al 3, la mayoría de los
  que se van nunca la ven, y justamente esos son los que más nos sirve escuchar.
- El día 1 sigue limpio: onboarding, primera clase, paywall. Nada flotando.
- "Día 2" = **el siguiente día calendario** después del día en que se creó la
  cuenta, en el huso del usuario (`profiles.timezone`). Si se registró a las
  23:50, al día siguiente ya la ve; me parece bien (ya volvió).

## Hoy (lo que ya existe)

- `feedback_settings.mode` está en **`testers`** en prod: solo la ven los 4 de
  `feedback_testers`. 41 personas escribieron alguna vez.
- `feedback_access()` devuelve `{ open, unread }`; la burbuja hace polling cada 60 s.
- Las respuestas ya llegan por push (`feedback-notify`) y tocar el push abre el chat.
- Account solo tiene la fila **Feedback** para staff (la bandeja de admin).
- La burbuja flota sobre **todas** las pantallas (clases, paywall, onboarding).

## Comportamiento nuevo

### Quién la ve
`feedback_open(uid)` pasa a ser verdadero si:

1. `mode = 'everyone'`, o
2. está en `feedback_testers`, o
3. **nuevo**: `mode <> 'off'` y la cuenta ya está en su día 2 o más
   (`(now() at time zone tz)::date > (created_at at time zone tz)::date`).

Esto también habilita escribir (la policy de insert usa `feedback_open`), así
que el chat funciona igual desde la burbuja y desde Account.

Incluye cuentas invitadas (anónimas): tienen `uid` y ya funcionan con el chat.

### Dónde flota
Para usuarios del día 2 (no testers), la burbuja aparece **solo en las tabs**
(home, hablar, palabras…), no adentro de clases, llamadas con Pancho, paywall ni
onboarding. Ahí molesta y tapa respuestas. Los testers siguen como hoy (en todos lados).

### Primera aparición
La primera vez que aparece, entra con un pop chico + una etiqueta al lado
durante ~4 s:

> **Tell us anything** — we read every message

Después queda solo la burbuja. (Copy en inglés, como todo el UI.)

### Sacarla ("remove the bubble")
- En el header del sheet del chat, un link discreto: **Hide bubble**.
- Al tocarlo: confirmación inline corta — _"You can always find it in Account."_
  — la burbuja sale con fade/scale y no vuelve.
- Se guarda en el server (no en el teléfono), así sobrevive reinstalar y
  cambiar de dispositivo, y lo vemos en el admin.
- **No** agregamos drag-a-una-X (estilo Messenger): es otro gesto que explicar y
  el link en el sheet alcanza.

### Account
Fila nueva para **todos** los que tengan el chat abierto (no solo staff),
entre "Home screen widget" y "Privacy policy":

| icono | label | detalle |
|---|---|---|
| `chatbubble-ellipses-outline` | **Talk to the team** | `1 new` en rosa si hay respuestas sin leer |

Abre el mismo sheet de chat (sin screenshot, porque no viene de una pantalla con
un problema). Si había escondido la burbuja, en el sheet abierto desde Account
aparece **Show bubble again** en lugar de "Hide bubble".

La fila de staff "Feedback" pasa a llamarse **Feedback inbox** para no confundirse.

### Puntito en el avatar
- Si `unread > 0`, punto rosa (`colors.rosa`, ~10 pt, borde del color del fondo)
  arriba a la derecha del avatar del header (`app-header.tsx`).
- Aplica tenga o no la burbuja visible (si la burbuja está, ella muestra su
  contador como hoy y el avatar también lleva el punto).
- Se apaga al abrir el chat (`feedback_mark_read`).
- Fuente: el mismo `feedback_access()`. Hay que subir su estado a un hook
  compartido (`useFeedbackAccess`) en vez de que viva solo dentro de `FeedbackLayer`,
  para que lo lean el header, Account y la burbuja sin triplicar el polling.

## Datos

Migración nueva (`…_feedback_day2.sql`):

```sql
create table public.feedback_prefs (
  user_id          uuid primary key references auth.users on delete cascade,
  bubble_hidden_at timestamptz,
  bubble_seen_at   timestamptz   -- primera vez que apareció (para la etiqueta y métricas)
);
-- RLS: cada uno lee/escribe la suya; staff lee todas.
```

- `feedback_open()` suma la regla del día 2.
- `feedback_access()` devuelve además `bubble: boolean` (abierto y no escondida),
  `tester: boolean` (para saber si flota en todos lados) y `first: boolean`
  (nunca la vio → mostrar etiqueta).
- RPC `feedback_set_bubble(hidden boolean)` y `feedback_bubble_seen()`.
- El rate limit y los límites de imágenes existentes ya cubren el volumen extra.

## Métricas (PostHog)

`feedback_bubble_shown` (first), `feedback_opened` (`source: bubble | account | push`),
`feedback_sent`, `feedback_bubble_hidden`. Queremos ver: % de usuarios del día 2
que escriben, y % que la esconden sin escribir nunca.

## Rollout

- Migración `20261123000050_feedback_day2.sql` **en vivo**. Es compatible con apps
  viejas: `feedback_access().open` sigue siendo solo testers, así que sin la OTA
  nada cambia para nadie. La app nueva lee `chat` / `bubble` / `tester` / `first`.
- Falta: commit + OTA (todo es JS, sin build nativo).

## Cosas para decidir

1. ¿Día 2 (recomendado) o día 3?
2. ¿Que se esconda sola si pasan 7 días sin usarla? Yo no lo haría al principio:
   medimos primero cuántos la esconden a mano.
3. ¿Cuentas invitadas también? (Recomendado sí; responder igual llega por push.)
4. ¿Quién responde y en cuánto tiempo? Con todos los usuarios nuevos el volumen
   sube; la bandeja y los push a admins ya existen.
