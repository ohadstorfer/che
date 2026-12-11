# Volume (tryvolume.app): análisis y nuestra versión

2026-11-29. Leído: home, Library, Editor, MCP, precios, FAQ, términos, casos, guías, "What's working", dos formatos completos.
No entré a la app por dentro: pide cuenta y tarjeta. Los números de clientes son de ellos, sin verificar.

## 1. Qué es

Un ciclo: ver qué funciona → copiar el formato → hacer el posteo → programarlo → medir.
El agente del usuario (Claude, ChatGPT, Cursor) hace el trabajo por MCP; el editor web sirve para mirar y corregir.

| Pieza | Qué hace |
|---|---|
| Library | 19.382 posteos y 2.003 formatos en 19 nichos, más anuncios de Meta. Diario |
| Formatos | Nombre, por qué funciona, pasos, fórmula del hook, ejemplos con link |
| Intelligence | Sigue competidores (3 en Core, 15 en Pro). Semanal |
| Social tools | 8 lecturas en vivo: cuentas, comentarios, tendencias, anuncios, Reddit, creadores |
| Editor | Slideshows 9:16 y 4:5, plantillas, kit de marca, fotos, IA |
| MCP | Más de 70 herramientas; memoria de marca |
| Publicar | Solo TikTok. Instagram: link al celular |
| Analytics | Vistas, likes, shares; RevenueCat al lado (sin atribución por posteo) |
| Editor de video | App de Mac, beta cerrada |

Core US$ 29,99 (60 posteos, 1.000 lecturas/mes). Pro US$ 69,99 (300 posteos, 3.000). 3 días gratis, con tarjeta.

## 2. Lo que vale copiar

1. **La medida.** Cada posteo contra la mediana de su propia cuenta. "14x" = 14 veces lo usual. Entra desde 2x.
   Carruseles de Instagram: likes contra likes, porque no hay vistas.
2. **Formato = jugada que le funcionó a 3 cuentas o más.** Se ordena por cantidad de cuentas y por cuánto superan lo usual, frenando la casualidad de una cuenta chica.
3. **Ficha fija:** por qué, pasos, fórmula, ejemplos.
4. **Anuncios ordenados por días al aire**, porque nadie paga meses por algo que no rinde.
5. **El agente arma, mira el render y recién ahí dice que terminó.**

Sus datos vienen de "un proveedor externo de datos públicos" (FAQ y términos): no es tecnología propia.

## 3. Qué tenemos y qué falta

| Parte | Volume | Posta hoy |
|---|---|---|
| Producir video | Beta | Mejor: Remotion, Pancho, versus, box, literal, celeb |
| Publicar | TikTok | Mejor: TikTok, IG, FB, YouTube, X (`social-queue`) |
| Archivo | Media | Biblioteca S3, localhost:4580 |
| Producir slideshows | Editor | Código (`render-carousel.mjs`), sin editor |
| Saber qué funciona afuera | Fuerte | **Falta** |
| Competidores | Semanal | **Falta** |
| Medir lo propio | Básico | **Roto a medias** |
| Aprender y decidir qué hacer | Agente | **Falta** |

### El agujero: no medimos lo que publicamos

`syncResults` (`supabase/functions/social-queue/index.ts`) lee solo Buffer. Lo que sale por la Graph API nunca recibe números, y el puntaje decide qué se repite.

| Canal | Publicados | Con número > 0 |
|---|---|---|
| TikTok | 93 | 90 |
| YouTube | 100 | 75 |
| Instagram | 106 | 9 |
| Facebook | 92 | 0 |
| X | 121 | 0 |

(En X, que pasa por Buffer, puede ser 0 real o que Buffer no dé esas métricas: sin revisar.)

Además, el puntaje es vistas + alcance + 10 × (shares + guardados), sin comparar con la cuenta ni el canal, y cada item se queda con su mejor canal. Un video con YouTube alto tapa todo lo demás.

TikTok, puntaje mediano por tipo (muestras chicas, 6–15 posteos):

| reel (celeb) | literal | versus-tour | drake | words | versus-es | wotd | versus-mx | box |
|---|---|---|---|---|---|---|---|---|
| 788 | 525 | 306 | 274 | 207 | 206 | 202 | 188 | 179 |

La rotación les da lugares parecidos a todos. Celeb y literal rinden de 2 a 4 veces más que box, que tiene 91 items.

### Prueba de que la Library sirve en nuestro nicho

"How do you say 'come in' in Spanish?" — @skyslowlyfluent, 16 mil seguidores, 458x lo usual según Volume.
Visto en TikTok: 629 mil likes, 197 mil shares. Selfie, cara de llanto, una pregunta en pantalla.
Es casi nuestro "crying hook" (10 storyboards aprobados el 2026-10-22, sin producir).
También: "Open on a quiz" (11 cuentas, 9x) y "Teach phrases inside a relatable situation" (6 cuentas, 21x; ejemplos de enseñanza de idiomas).

## 4. La herramienta: "Posta Studio"

Sin editor web: nuestro editor es Claude + Remotion. Sin biblioteca de 19 nichos: solo enseñanza de idiomas, español y Argentina (~40 cuentas).

**Fase 1 — Medir lo propio.** Leer insights de Instagram y Facebook con el token que ya está; guardar vistas, likes, guardados y shares por posteo, en vez de un solo puntaje; calcular "x lo usual" por canal. Tabla nueva `social_metrics`. Costo: 0. A confirmar: que el token tenga permiso de insights.

**Fase 2 — Radar.** ~40 cuentas, una vez por semana, posteos a 2x o más.
- Instagram: Business Discovery, oficial y gratis (trae `view_count` de Reels; solo cuentas profesionales).
- YouTube: Data API, oficial y gratis.
- TikTok: proveedor pago (por ejemplo ScrapeCreators, 1 crédito por pedido en la mayoría). ~160–400 pedidos por mes: pocos dólares; precio a confirmar.
- Anuncios de Meta: a mano, en la Ad Library.

**Fase 3 — Formatos.** Un agente (plan Max, no la API del proyecto) mira cada posteo que pasó el corte y escribe la ficha: hook, formato, por qué, pasos, y "versión Posta" con el tipo de reel nuestro que la puede hacer.

**Fase 4 — Pantalla y MCP.** Se suma a la biblioteca local: Radar · Formatos · Nuestros posteos · Cola. Botón "Hacer nuestra versión" = un pedido listo para Claude Code. MCP local chico: `que_funciona`, `nuestros_numeros`, `cuentas`, `crear_idea`, `encolar`.

**Fase 5 — Decidir.** La rotación da más lugares a lo que rinde y guarda ~20% para probar formatos nuevos.

### Lo que no haría
Editor de slideshows, 19 nichos, muchas cuentas de TikTok, ni sus 10–15 posteos diarios: a nosotros 9 por día nos sacó del For You (2026-11-09).
Tampoco copiar videos ajenos: copiamos la estructura, no el texto ni las imágenes.

Nota: Volume es de la gente de Scratch AI; su estrategia ya está en `marketing-scratch-analysis.md`. Su caso de éxito principal es su propia app, y esa cuenta arrancó con el empuje de @bogeybois (125K): no prueba que la herramienta sola haga crecer.

## 5. ¿Construir o pagar?

Las dos. Volume no resuelve la fase 1 ni publica en IG/FB/YT/X. Pero Core por un mes (US$ 29,99) da la Library por MCP y mostraría si los datos ajenos cambian lo que hacemos, antes de construir las fases 2 y 3.
Lo gratis ya alcanza para empezar: https://tryvolume.app/working/learning-and-careers.md
