# Cómo se analiza la viralidad, y cómo lo usamos

2026-11-29. Investigación (unas 60 fuentes) + nuestro radar: 2.555 posteos de 46 perfiles, 24 leídos cuadro por cuadro contra 2 posteos normales de su misma cuenta.
La herramienta: `social/studio` → http://localhost:4580/studio

## 1. Detectar: ¿esto es viral?

Todos hacen lo mismo: **vistas ÷ lo usual de esa cuenta**. Cambia con qué comparan.

| | Con qué compara | Corte |
|---|---|---|
| Volume | Mediana de posteos recientes | 2x; formato = 3+ cuentas |
| [ShortsIntel](https://www.shortsintel.com/docs/concepts/scores) | Mediana de los últimos 20, sin ese posteo ni los de menos de 48 h; marca posible pago | por bandas |
| [1of10](https://1of10.com/blog/viral-youtube-video-ideas-outlier-method/) | Promedio de 10–20 (el promedio lo mueve un solo hit) | 3x mirar, 5x estudiar |
| [vidIQ](https://support.vidiq.com/en/articles/9660010-outliers) | "Promedio", fórmula sin publicar | 2/5/10x |
| **Nosotros** | Mediana de los 20 posteos más cercanos en fecha, mismo formato, sin ese ni los de menos de 3 días; mínimo 10 | 3x guardar, 5x analizar, 5.000 vistas |

2x es poco: en [619 TikToks](https://www.shortsintel.com/statistics/outlier-videos), el 20,5% llega a 2x y el 4,8% a 10x.
Los anuncios ensucian: las vistas pagas de [Spark Ads](https://ads.tiktok.com/help/article/spark-ads) se suman al posteo. Marcamos "¿pago?" si tiene muchísimos menos likes, o menos envíos y guardados a la vez, de lo usual.

## 2. Explicar: ¿por qué?

**Con datos públicos no se puede probar.** Nadie de afuera ve retención, de dónde vino la gente ni si se pagó. Y la suerte pesa: los mejores modelos explican [menos de la mitad](https://arxiv.org/abs/1602.01013) de cuánto se comparte algo.
Volume escribe "why it worked" con mucha seguridad; es una lectura, no una prueba. Lo honesto es **comparar**:

1. El hit contra posteos normales de la **misma** cuenta. Si los normales hacen lo mismo, esa no es la diferencia.
2. Que se repita en 3 cuentas distintas.
3. Probarlo nosotros cambiando una sola cosa.

Notas: **A** lo probamos · **B** 3+ cuentas y raro en los normales · **C** pocas cuentas o también en los normales · **D** un posteo.

### Qué dicen las plataformas
- [TikTok](https://www.tiktok.com/transparency/en/recommendation-system/): predice like, envío, terminarlo, saltearlo, guardarlo, seguir y tiempo. No publica pesos.
- [Instagram](https://www.socialmediatoday.com/news/instagram-shares-algorithm-insights-2025/738034/): tiempo de vista, likes y envíos; los envíos pesan algo más para llegar a gente nueva.
- [YouTube](https://support.google.com/youtube/answer/12220281): se quedó o pasó de largo, más encuestas de satisfacción.
- "Un envío vale 3–5 likes", "el 71% se va en 3 segundos": sin fuente. Descartado.

## 3. Hook + valor + CTA: qué miramos

**Hook** — tres capas: lo que se ve, lo que se lee, lo que se oye. Tipo, cuán concreto (1–5) y **en qué segundo se entiende qué vas a recibir**.
La curiosidad rinde [a media altura](https://pmc.ncbi.nlm.nih.gov/articles/PMC11704130/): ni muy vaga ni contando todo (8.977 pruebas de títulos).

**Valor** — promesa, segundo en que paga, ritmo, tensión y **a quién se lo mandarías**. Los números dan la pista: envíos altos = "esto es tan vos"; guardados = utilidad; comentarios = debate o juego. Es una buena lectura, no una ley.

**CTA** — qué pide, cuándo y dónde. No encontré datos independientes de que "comentá X" dé más alcance. La mejor evidencia es poner el producto [donde la atención está más alta](https://www.eurekalert.org/news-releases/1076068), dentro del contenido y no al final.

## 4. Qué encontramos en nuestro nicho

| Formato | Cuentas | x mediana | En posteos normales | Nota |
|---|---|---|---|---|
| Escalera que termina en trabalenguas | 3 | 498x | 40% | C |
| Misma cosa, dos países (muchos pares, rápido) | 2 | 199x | 0% | C |
| La regla que se rompe | 2 | 124x | 0% | C |
| Quién dijo la frase | 1 | 110x | 50% | C |
| Quiz que podés contestar | 1 | 97x | 100% | C |
| El que aprende vs. tutor de IA | 1 | 179x | 100% | D |

Ningún formato llegó a B: son pistas para probar.

Lo que más se repite en los hits y no en los normales:
1. **Se entiende en 0,5 s y sin saber español.** Pregunta corta en inglés, en pantalla.
2. **La respuesta llega a los 2–3 s**, no a los 10. Después hay otra, y otra.
3. **Escala**: 5 o 6 vueltas, cada una más absurda, y el remate al final.
4. **Cara con emoción** (frustración) o dos personajes; casi nunca un cartel solo.
5. **Casi ninguno pide nada.** 17 de 24 no tienen CTA. El producto aparece adentro, como personaje.

Cuidado: en el "aprendiz contra tutor" los posteos normales hacen lo mismo. No es el formato solo, es **la frase**.
Muchas de esas cuentas muestran apps que compiten con nosotros (Lingotok, Tooter, Bragi, Pingo, Parrot). Parecen creadores pagos; no lo puedo probar.

### El hallazgo más útil: @spanish.with.nico
Enseña español argentino. Sus videos hacen unas 2.000 vistas. Cuando pasó a **6 pares de palabras en 18–23 s** (España vs. Argentina, fotos y banderas, respuesta a los 2 s): 642.800, 384.800 y 105.900. Los normales explican una sola palabra en 35–42 s.
Nuestros "versus" tienen la misma idea, pero con **una** palabra en 18–19 s.

## 5. Nosotros, con la misma vara

- TikTok: mediana de 155 vistas, y la gente mira **3,9 s** (medianas de 12% del video en famosos, 9% en drake y wotd, 24% en versus-tour).
- **0,6 envíos cada mil vistas** (20 en 109 posteos). En el nicho, los posteos de 50–1.000 vistas tienen 2,6; guardados: 1,6 contra 9,9.
- YouTube: 11 vistas típicas. "Literal" es lo único que sale solo: 874.
- X: 0.

O sea: no nos falta cantidad. Nos falta **que se entienda en medio segundo** y **un motivo para mandarlo**. El volumen diario no arregla eso.

> Corrección: los puntajes del primer análisis (celeb 788, box 179) sumaban vistas + alcance, o sea casi el doble. Los de acá son vistas reales. El orden es parecido; literal y famosos siguen arriba.

## 6. Qué probar primero

Una variable por vez. 5 videos por prueba. Mirar segundos vistos y envíos por mil, no solo vistas.

1. **Versus rápido.** Seis pares en 18 s con los dos Panchos. "Spain says *niño*. Argentina says ___?" Igual a lo de hoy, pero 6 pares en vez de 1. Es lo más barato: ya tenemos todo.
2. **Pancho tutor.** "How do you say ___ in Argentina?" Alguien pregunta cinco veces y Pancho contesta siempre la misma palabra (*re*, *posta*, *boludo*), hasta una oración imposible. La app está adentro porque Pancho ya habla en Hablar.
3. **La regla que se rompe.** "Boludo means idiot. Easy, right?" y cinco usos que lo contradicen.

En los tres: sin placa final de app en la mitad de los videos, para medir si la placa corta la vista.

## 7. El motor de ideas (2026-11-30)

### Por qué funciona así
- La IA sola da ideas buenas pero **parecidas entre sí**; lo que más ayuda es [personas y miradas distintas, pensar antes de elegir y hacer muchas](https://arxiv.org/abs/2607.27553). [Personas comunes más razonar paso a paso](https://arxiv.org/abs/2602.20408) dio la mayor variedad.
- Un formato que ya pegó en **otro nicho** es mejor punto de partida que inventar de cero. Que se repita entre nichos [no prueba](https://www.overseeros.com/blog/youtube-niche-bending-3445-video-study) que nos vaya a funcionar.
- Comparar de a dos es más confiable que ponerle un puntaje a cada una.
- **Probamos al jurado.** 73 pares reales de apertura (un posteo de 8x o más contra uno normal de la misma cuenta). Sacando los que repetían foto quedan 58: los dos jueces acertaron 44 y 43 (76% y 74%). Es la versión fácil, con videos ya hechos; para ideas debería ser menos. Los dos coinciden en 89 de 141 duelos: miran cosas distintas, y sirve ver a cada uno por separado.
- En la industria se vende "predecir" virales. No hay prueba pública de que se pueda con una idea escrita.

### De dónde sale el material
| Fuente | Cómo | Cuándo |
|---|---|---|
| 30 cuentas clave + lo nuestro | `daily.mjs` (launchd, 9:30) | Todos los días; con dos lecturas la velocidad se mide |
| Todo el radar | `collect.mjs radar --stale` | Lunes |
| Cuentas nuevas de TikTok | `discover.mjs`: páginas de tema sin sesión, hasta 12 por semana, se van solas si en 28 días no dan nada | Lunes |
| Shorts por tema | `discover.mjs`, API de YouTube | Lunes |
| Qué busca y comenta la gente | `signals.mjs`: autocompletado de Google, tendencias de Argentina, comentarios de YouTube | Lunes |
| Aperturas | `bank.mjs prepare` → fichas con `HOOKS.md` | Las prepara los lunes; leerlas lo hace Claude |

El registro queda en `social/studio/data/daily.log`. Para sacarlo: está el comando en `install-daily.sh`.

### Las pestañas
| Pestaña | Qué hace |
|---|---|
| Ideas | Hooks, formatos y videos con guion; puesto por duelos; Me gusta / No con motivo; Hacerla copia el pedido |
| Pancho | Lo que funciona, adaptado a lo que hacemos sin actores: reels, carruseles y hooks con storyboard |
| UGC + Argentina | Selfie en los primeros segundos y después lo que es gratis: videos de Argentina, Pancho, app, chats |
| Hooks | Aperturas leídas, agrupadas por fórmula y por cuántas cuentas la usan |
| Radar | Posteos a 3x o más; "Despegando": menos de 10 días y ya 3x |
| Formatos | Las fichas cuadro por cuadro |
| Nuestros | Nuestros números |
| Cola | Lo que elegiste y lo programado |

**Pedir ideas nuevas** copia el pedido; Claude sigue `IDEAS.md` y `JUDGE.md`, en agentes del plan (sin clave paga). Los votos entran en la tanda siguiente.

### La pestaña Pancho (2026-11-30)
Parte de `kit.json` (qué sabemos hacer y qué falta) y de 203 poses de Pancho y 615 objetos que ya existen en la app. Cada adaptación dice qué frenaba en el original y si sobrevive con un dibujo (`PANCHO.md`); 18 no sobreviven y quedan anotadas.
- 121 adaptaciones: 46 reels, 57 hooks, 18 carruseles. 119 sin dibujos nuevos, 114 sin voz nueva.
- 84 de las 103 que son video necesitan una sola plantilla nueva, la **historieta animada**; con las variantes de una pose (reacción) y de números (contador) son 93.
- La nota es de un espectador simulado de Ohio, una sola vez: sirve para ordenar. Su patrón: gana lo que le pasa a cualquiera y se entiende con el dibujo; pierde lo que parece clase.
- Carruseles: no hay datos públicos (la lectura de TikTok no trae fotos, Instagram no está). Los nuestros: 143–206 vistas de promedio en TikTok. Su evidencia es el video del que salen.

### La pestaña UGC + Argentina (2026-11-30)
52 ideas: 16 de selfie + demo, 16 de selfie + valor + CTA, 20 mezclas (texto sobre videos, pantalla partida, Pancho pegado a video real). 29 cuestan 0; todas juntas, unos US$4 en selfies.
- `ugc.json`: 21 gestos (2 clips hechos, 3 fotos, el resto a US$0,18). `broll.json`: 283 clips de Pexels mirados en miniatura, 56 claramente de Argentina (`broll.mjs`).
- Según el espectador simulado, las que no usan selfie promedian 3,8 de 5 y las que sí, 2,9; las de demo, 2,7. Gana **una imagen real, un truco simple y una emoción de familia**; pierde cortar a una tarjeta de la app.
- Desde 2026-12-01 el dueño confirmó que se pueden usar los 14 clips recortados (`public/ugc/mae`, estado `recortado` en `ugc.json`): 21 ideas pasaron a esas caras y son gratis, y `pancho/ugc-recortados.json` suma 10 que nacen del movimiento de cada clip. Las notas de las 21 son de antes del cambio de cara.
- Reglas (`UGC.md`): caras de IA (con su etiqueta) o los 14 recortados; otros clips, sólo preguntando; sobre una cara recortada, chistes en segunda persona: nada dicho como su vida ni su opinión de Posta; nada de testimonios inventados.

### Límites
- TikTok se lee sin cuenta y sin herramienta oficial: datos públicos, despacio, y puede cortarse. Sus términos no permiten la lectura automática; la opción sin ese riesgo es pagar un proveedor.
- Instagram y Facebook: falta `META_TOKEN`. El token con que se publica está en los secretos de Supabase y de ahí no se puede leer. Cargarlo: `node social/studio/meta-token.mjs`.
- El banco de hooks lee la imagen de apertura, no los 3 segundos enteros.
- Unas 120 cuentas: alcanza para ver patrones, no para estadísticas.
