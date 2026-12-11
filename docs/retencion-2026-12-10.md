# Retención — análisis del 2026-12-10

> Tiene nombres de usuarios: **no commitear**. Sin robots, testers ni cuentas propias.
> Fuente: Supabase (onboarding_steps, funnel_events, entitlements, actividad, notification_sends, feedback_messages).

## 1. Drop-off del onboarding (desde el 17-11, por dispositivo)

| Paso | Android | iOS |
|---|---|---|
| welcome / name | 82 | 39 |
| level | 81 | **31** (-8 en el nombre) |
| building (fin de preguntas) | 77 | 29 |
| intro | 70 | 28 |
| class (primera clase) | 64 | 26 |
| offer (paywall) | 63 | 26 |
| **ready (entró a la app)** | **9 (14 %)** | **11 (42 %)** |

- El agujero grande es **el paywall de Android**: de 63 que lo ven, entran 9.
- iOS convierte 3 veces mejor: desde el 07-12, 8 de 13 personas empezaron prueba o pagaron.
- Antes del paywall: Android pierde ~22 % (sobre todo building→intro→class), iOS ~33 % — **8 se van en la pantalla del nombre en iOS**: vale revisar esa pantalla (teclado, botón).
- Ojo: los bots de Play pueden inflar un poco los pasos de Android.

Por persona (82 desde el 17-11): 35 vieron la oferta y se fueron, 15 tocaron comprar y no compraron, 16 prueba, 2 pagaron, 2 semana gratis, 12 se fueron antes de la oferta.

## 2. Spam — qué sale hoy

- **Push de rutina (send-reminder)**: buen diseño para quien usa la app (máx. 2 por día, cada vez menos, mensaje de despedida y silencio).
- **Problema**: no mira si la persona tiene acceso. **71 personas sin acceso** (vieron el paywall y se fueron) recibieron **145 push, 0 abiertos**. Dicen "Five minutes of Spanish? Dale 💪" y al abrir los espera el paywall. Eso es spam.
  - Propuesta: sin prueba, sin pago y sin semana gratis → ningún recordatorio de rutina. A lo sumo **1 push de oferta** (día 1 o 2: semana gratis / descuento) y después silencio.
- Con acceso: 21 personas, 125 push, 12 abiertos (~10 %; el evento de apertura solo existe en Android).
- **Mails de win-back**: siguen apagados (falta el secret WINBACK_EMAIL). Hoy le llegarían a ~4 personas (solo las cuentas guardadas con Google/Apple sin compra). Los invitados no tienen mail → para ellos solo queda el push.
- **Chat con el equipo**: casi nadie escribe (5 personas en total). Al equipo le escribió solo a 5.

## 3. A quién escribirle (firmado Juan)

### A. Usan mucho y nunca hablamos con ellos → pedir opinión
| id | nombre | estado | uso | canal |
|---|---|---|---|---|
| 5a2652a3 | (decairesda) | prueba anual, vence 23-12 | 97 clases, racha 18, 17 llamadas | mail |
| b052982f | Rasmus | prueba anual, vence 30-12 | racha 10, 18 clases | mail |
| a0231e74 | Fabiana | **paga** mensual | racha 10 | mail |
| 3909394b | Jay | **paga** anual (iOS) | 4 días seguidos, 11 clases | mail |
| 18286a84 | Joe | prueba anual (iOS) | 20 clases en 2 días | mail |
| 991163e5 | Gavin | prueba anual | racha 3, 14 clases | chat en la app (invitado) |
| f92eb157 | Joshua | prueba anual, vence 23-12 | racha 12; escribió 1 vez | mail |

Borrador:
> Hey {name}, I'm Juan from Posta. I saw you've been studying almost every day for the last {N} days — that's amazing.
> I'd really love to hear what you think of the app so far: what you like and what bugs you. Just hit reply, I read everything.
> Juan

### B. En riesgo → ayudar antes de que se vayan
| id | nombre | qué pasa | canal |
|---|---|---|---|
| c6468b34 | Maxime | prueba anual, **no estudia desde el 01-12**, le cobran el 23-12 | mail |
| c59ddcd7 | Sydney | empezó la prueba (iOS) y **no hizo ninguna clase** | mail (relay de Apple*) |
| b39dffbd | Max | semana gratis (iOS), 0 clases | mail (relay de Apple*) |
| b4f627c1 | Nikolai | **canceló la prueba** el día 1 pero sigue estudiando (3 días) | mail |
| f754c512 | Naama | **pagó anual**, no estudia desde el 22-11 | chat en la app (invitada) |
| 5952e38c | Sarah | semana gratis, nada desde el 28-11 | ya le escribió Juan el 29-11 → no insistir |

\* Los mails a `privaterelay.appleid.com` rebotan si postaspanish.com no está registrado en Apple Developer. Hay que chequearlo antes.

Borrador Maxime (inactivo con cobro cerca):
> Hey Maxime, Juan from Posta here. I noticed you haven't been around since Dec 1 — did something get in the way?
> If there's anything that would make it easier, tell me. And if Posta isn't for you, no hard feelings: your trial ends Dec 23 and you can cancel in Google Play before then.
> Juan

Borrador Sydney / Max (empezaron y no arrancaron):
> Hey {name}, Juan from Posta. Your trial is on, but it looks like you haven't done a class yet.
> The first one takes about 3 minutes — and if something got in the way, just reply and tell me.
> Juan

Borrador Nikolai (canceló pero usa):
> Hey Nikolai, Juan from Posta. I see you're still studying every day — love that.
> I also saw you cancelled the trial. Totally fine — I'm just curious: what would make Posta worth it for you?
> Juan

### C. Vieron el paywall y se fueron (71, sin mail)
- Solo se los puede alcanzar por push (29 lo tienen activado).
- No escribirles a mano; cambiar el push como dice la sección 2.

## 4. Sesiones nuevas en PostHog (03-12 → 10-12)

Se revisaron las sesiones de ~60 personas nuevas por eventos (pantallas, tiempos, rage taps) y 16 grabaciones con Replay Vision (gratis, dentro de la cuota).
Ojo: cada instalación aparece como dos personas en PostHog (una con "Application Installed" y otra con la sesión real), así que no hay que contar personas de PostHog sin limpiar ese duplicado.

### Bugs y fricción real (arreglar)
| Quién | Qué pasó | Grabación |
|---|---|---|
| **Charlie** (54ae6abe, iOS) | Terminó la clase y paró en "SEE YOU TOMORROW?". Al día siguiente la app volvió a la pantalla **"Day 1!" y quedó trabada ~16 min**: tocaba todo y no avanzaba (al abrir, `onboarding_steps` dio 409). Recién en otra apertura pasó al permiso de notificaciones, y no llegó a la oferta. Posible causa: el botón "Continue" aparece con una animación demorada (`In delay 1100` en lesson-cheer) que no se dispara al retomar. **Hay que reproducirlo.** | [replay](https://us.posthog.com/project/673337/replay/01a25f8f-2e6f-71fb-9efa-b60fcfe45119) |
| **Adela** (f724d05c, Android, AR) | Quiso pagar: vio el 40 %, **7 intentos de prueba anual en 11 min** (de 30 s a 3 min cada uno dentro de la hoja de Google, todos `cancelled`). Al otro día probó un código (`offer:code` → `error`) y volvió 4 veces al paywall. Es el mismo patrón que Sarah: **problema de pago en Google Play** (probable tarjeta argentina), no falta de interés. | [replay](https://us.posthog.com/project/673337/replay/01a24d2e-ed1f-7192-b46c-1f486ebda091) |
| **Nikolai** (b4f627c1, iOS) | En la primera clase, **"Couldn't play :("** al tocar los parlantes (rage tap), y en Hablar **"I didn't hear you. Speak a little louder."** aunque hablaba. Ese mismo día canceló la prueba → probable motivo. | [replay](https://us.posthog.com/project/673337/replay/01a25619-ee70-7fb2-9a33-4d1df882e55b) |
| **Di** (81998a8c, iOS, Vietnam) | **No es un bug.** Paywall en dong (2.999.000 ₫ / 399.000 ₫). Buscaba cómo salir: tocó arriba a la derecha y a la izquierda a los 3 s, pero **la X recién aparece a los 15 s**. Tocó "Account" abajo sin querer (la "pantalla en blanco" es la transición), volvió y se fue a los 13 s. → El retraso de 15 s en la X hace que algunos se vayan sin ver la oferta del 40 %. | [replay](https://us.posthog.com/project/673337/replay/01a25b15-14bb-75e3-a4a4-154ef9d30038) |
| anónimo (iOS, US, 03-12) | 5 min yendo y viniendo entre **"I already have an account" y "Get started"**, apretando Continue sin escribir el nombre. Nunca empezó. Otros 4 iOS hicieron welcome → login → welcome. | [replay](https://us.posthog.com/project/673337/replay/01a23c71-70ba-7831-8ec7-04360619fdcd) |

### Dónde se van (sin bug)
- **En el permiso de notificaciones**: Anguie (Android) cortó justo en el aviso del sistema en "SEE YOU TOMORROW?". Coincide con el embudo: en Android, de 61 que llegan a "streak", solo 41 llegan a "feel".
- **En la hoja de la tienda**: belen (iOS) y Jo (Android) tocaron "Start my free month" / la prueba, se abrió la hoja de Apple/Google y no la completaron.
- **Vuelven y chocan con el paywall**: 6 personas de Android volvieron 1–4 veces después (`home > paywall`) y se fueron. Hay interés, pero el paywall duro las frena.
- **Empezaron la prueba y solo miraron**: Sydney recorrió las pestañas (Words, Culture, Speaking) sin errores y no hizo ninguna clase. Max cerró el paywall, entró por una notificación a la clase gratis, se equivocó en un dictado y cortó.
- Hoy (2836a2ed, iOS AR) retomó la primera clase, tocó muchas veces Check/Continue y salió.

### Los que van bien (racha 1–2)
- Sophie completó una unidad entera en una sesión (usa "Explain my mistake").
- Joe, Rob, Jack, Jay, Gavin y Simon: varias sesiones por día, con clases + Hablar + Words. Los rage taps de Jay son toques a las palabras para escuchar el audio, no frustración.

## 5. Mensajes (firmados Juan)

**Enviados 2026-12-10 por SES (8):** Din, Rasmus, Fabiana, Jay, Joe, Joshua, Maxime, Nikolai. Las respuestas llegan a hola@.
**Pendientes:** Sydney y Max Gagetti (mail oculto de Apple), Gavin y Naama (chat de la app), Adela (ver §6).

Canal: **mail** desde "Juan from Posta <hola@postaspanish.com>" (SES) o **chat de la app** (feedback, para invitados sin mail).
⚠️ Sydney, Max (Gagetti) y Jack tienen mail oculto de Apple (`privaterelay`): rebota si postaspanish.com no está registrado en Apple Developer → Sign in with Apple → Email Communication. Registrarlo antes.

**Din** (5a2652a3) · mail · 97 clases, racha de 18, 17 charlas con Pancho
> Subject: 18 days in a row 🔥
> Hey Din, I'm Juan from Posta. I just saw your streak: 18 days in a row and 17 chats with Pancho. That's honestly one of the best runs we've seen.
> Can I ask you something? What's been the most useful part so far, and what's the one thing that bugs you? Just reply, I read everything.
> Juan

**Rasmus** (b052982f) · mail · racha de 10, se muda a Argentina
> Subject: 10 days straight
> Hey Rasmus, Juan from Posta here. 10 days in a row, nice! I saw you're getting ready to move to Argentina.
> Is Posta helping with that? Anything you wish it had for the move (banks, renting, paperwork talk)? Just reply, I read everything.
> Juan

**Fabiana** (a0231e74) · mail · paga mensual, racha de 10
> Subject: Thank you, Fabiana
> Hey Fabiana, I'm Juan from Posta. You've studied 10 days in a row, and you're one of our first subscribers, so I wanted to say thank you.
> What do you like most so far, and what would you change? Just reply, I read everything.
> Juan

**Jay** (3909394b) · mail · paga anual (iOS), 4 días seguidos
> Subject: Welcome to Posta, Jay
> Hey Jay, Juan from Posta. Thanks for joining for the year! I saw you've practiced every day since you started.
> I'd love to know: what made you choose Posta, and what could be better? Just reply, I read everything.
> Juan

**Joe** (18286a84) · mail · 20 clases en 2 días
> Subject: 20 classes in 2 days?!
> Hey Joe, Juan from Posta. 20 classes in your first two days, that's a lot of medialunas 😄
> How's it going so far? Too easy, too hard, anything confusing? Just reply, I read everything.
> Juan

**Joshua** (f92eb157) · mail · racha de 12, la prueba vence el 23-12
> Subject: 12 days in a row
> Hey Joshua, Juan from Posta. 12 days in a row, great job. Thanks for writing to us in the chat too.
> What do you think of Posta so far, what's working and what isn't? Just reply, I read everything.
> Juan

**Gavin** (991163e5) · chat de la app (invitado) · 14 clases, racha de 3
> Hey Gavin, I'm Juan from Posta 👋 I saw you've done 14 classes in your first days. How's it going? Anything you'd change? I read everything here.

**Maxime / "Max"** (c6468b34) · mail · no entra desde el 01-12, le cobran el 23-12
> Subject: Everything ok?
> Hey Max, Juan from Posta here. I noticed you haven't been around since Dec 1. Did something get in the way?
> If there's anything that would make it easier, tell me. And if Posta isn't for you, no hard feelings: your trial ends Dec 23 and you can cancel in Google Play before then.
> Juan

**Sydney** (c59ddcd7) · mail (relay) · empezó la prueba, 0 clases
> Subject: Your first class takes 3 minutes
> Hey Sydney, Juan from Posta. Your trial is on, but it looks like you haven't done a class yet.
> The first one takes about 3 minutes: open Posta and tap the first stop on the road. If something got in the way, just reply and tell me.
> Juan

**Max Gagetti** (b39dffbd) · mail (relay) · semana gratis, hizo la clase 1 desde una notificación
> Subject: How was class 1?
> Hey Max, Juan from Posta. I saw you tried the first class. How was it?
> The dictation one trips up everyone at first 😄 If anything felt off, just reply and tell me.
> Juan

**Nikolai** (b4f627c1) · mail · canceló la prueba el día 1, sigue estudiando; audio roto
> Subject: Sorry about the audio
> Hey Nikolai, Juan from Posta. I saw some of the audio didn't play for you ("Couldn't play"), and Pancho had trouble hearing you in a call. Sorry about that, we're on it.
> I also saw you turned off the trial renewal, totally fine. Was the audio the reason, or something else? Just reply, I read everything.
> Juan

**Naama** (f754c512) · chat de la app (invitada) · pagó el año, no entra desde el 22-11
> Hey Naama, Juan from Posta 👋 We missed you! Your plan is still active. Anything we can do to make it easier to come back? I read everything here.

**Adela** (f724d05c) · ver la sección 6 (no tiene mail ni push).

## 6. Adela y Nikolai — plan

**Adela** (Android, Argentina): quiso pagar 7 veces y Google lo canceló cada vez; un código le dio error. No tiene mail ni push, y el paywall la frena, así que no vería un mensaje en el chat.
- Propuesta: **regalarle 1 mes de acceso** (entitlement manual, como a los testers) para que la app se le abra y vea este mensaje en el chat:
> Hola Adela, soy Juan de Posta 👋 Vi que intentaste suscribirte varias veces y Google Play no te dejó: perdón por eso. Te activé un mes gratis para que sigas aprendiendo. Si querés, contame qué te aparecía al pagar (a veces las tarjetas argentinas necesitan tener habilitadas las compras en dólares) y te ayudo a resolverlo.
- (En español porque es argentina; si preferís inglés, lo cambio.)

**Nikolai** (iOS): la prueba anual vence el 08-01-2027 y tiene la renovación apagada.
1. Ahora: el mail de arriba (audio) para saber por qué canceló.
2. Unos 3–4 días antes del 08-01: **40 % en el primer año** con un *Offer Code* de App Store Connect (un código personal que se canjea con un link de Apple). Recomiendo 40 % y no 50 %: es lo mismo que le damos a todos en el paywall, y si en algún momento se entera de que otros pagaron 40 %, no queda mal. El 50 % lo guardaría por si dice que no.
- Las *Promotional Offers* (dentro de la app) no sirven todavía: falta la clave de suscripciones de Apple.

## 7. ¿Prender los mails de win-back?

- La lógica está bien hecha: manda una sola vez por paso, solo entre las 10 y las 20 hora local, descarta mails viejos, tiene link para darse de baja y no le escribe a quien ya paga.
- **Pero los textos quedaron viejos**: hablan de "la semana gratis" (días 1, 3 y 7), que hoy casi nadie tiene, porque el flujo es paywall + prueba de la tienda.
- Hoy le escribiría a 8 cuentas: 4 con mail oculto de Apple (rebotan) y 3 que no están en la lista de gente real (9a3a2c3b, 907fbe49, baac5e68: probablemente cuentas de revisión de Apple o tests). Habría que excluirlas.
- Recomendación: **todavía no**. Primero reescribir los 4 mails para el flujo actual (vio el paywall → no compró) y excluir cuentas de revisión/testers. Después prenderlo. Le llega a poca gente (los invitados no tienen mail), así que lo que más rinde es el mail personal + arreglar el push.

## 8. Día 1 trabado — arreglo (2026-12-10, sin commitear, sin OTA)

- Los eventos de Charlie muestran que tocó 11 veces el centro y nunca abajo, donde está el botón. Al reabrir la app de cero, tocó abajo y avanzó enseguida → el botón no se veía.
- Arreglo en `src/components/lesson-cheer.tsx`: en las pantallas de racha, **tocar en cualquier parte avanza** (después de 1,1 s, igual que el botón; una sola vez).
- Arreglo en `src/components/cheer-bits.tsx` (`In`): si la animación de entrada queda a medias (app al fondo o recarga de OTA), a los `delay + 900 ms` queda visible igual.
- Probado en el simulador (iPhone 17 Pro, Metro): tocar el centro de "Day 1!" lleva a "SEE YOU TOMORROW?". No pude reproducir la causa original (build de release + recarga de OTA).

## 9. Próximos pasos sugeridos
0. **Bugs de la sección 4**: reproducir el "Day 1!" trabado al retomar el onboarding (iOS), el "Couldn't play" / "I didn't hear you" de Nikolai y la pantalla en blanco al tocar Account desde el paywall. Escribirle a Adela (sin mail; solo push o chat) y registrar el código de error de Google al cancelar ([[checkout-cancelled-signal]]).
1. Mandar los mails A y B (cada envío necesita tu OK). A Nikolai, mencionarle el audio que falló.
2. Cortar los recordatorios de rutina a quien no tiene acceso; un solo push de oferta.
3. Revisar la pantalla del nombre en iOS.
4. Decidir si se prende el win-back por mail (revisar el texto antes).
