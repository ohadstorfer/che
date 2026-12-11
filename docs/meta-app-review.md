# App Review de Meta: Posta Scheduler

Objetivo: que el DM de las guías (comment GUIDE / VOS / LEARN) le llegue a cualquiera que comente, no solo a cuentas con rol en la app. Formulario: developers.facebook.com → Posta Scheduler → Revisar → Revisión de la app.

> **2026-12-01, 16:30 (Argentina): la revisión no hace falta por ahora en Instagram.** Dos cuentas sin rol en la app (@surfpik y @morifano) comentaron "guide": DM y respuesta OK en `comment_dms`. El usuario lo confirmó. En Facebook todavía no hay ninguna fila. Lo de abajo queda como plan por si Meta corta el acceso.

## Estado verificado el 2026-12-01 (panel de Meta + base de datos)

| Qué | Estado |
| --- | --- |
| Revisión de la app | **No enviada.** Hay un borrador con 13 permisos |
| Verificación del negocio | **No verificado.** El portfolio no tiene nombre legal, dirección, teléfono ni sitio web cargados |
| Modo de la app | Publicada (modo activo desde el 5 de noviembre) |
| Nivel de acceso | Los permisos de la lista figuran "Listo para la prueba": estándar, no avanzado |
| Ícono, categoría (Educación), privacidad, condiciones | Cargados; el paso "Configuración de apps" está en verde |
| Webhooks | `feed` (página) y `comments` (Instagram) suscritos, apuntando a `meta-comments`; llegan y la firma da bien (POST 200 todos los días) |
| Textos por permiso | Cargados en 12 (versión del 9/11, **con errores**: ver abajo) |
| `pages_messaging`: pasos para reproducir | **Falta** (el 9/11 decía cargado; hoy está vacío) |
| Llamadas de prueba | En verde donde se piden. Valen 30 días: las del 9/11 vencen hacia el **9 de diciembre** (grabar los videos las renueva) |
| Videos y "cumpliré con el uso permitido" | Faltan en todos |
| Tratamiento de datos | Vacío |
| Instrucciones para revisores | **Bloqueadas**: la app no tiene plataforma (hay que agregar "Sitio web") |
| Roles | Ohad (administrador) y el usuario de sistema. 0 evaluadores |
| `comment_dms` | 3 filas, todas de Instagram, 9/11, de la cuenta de Ohad: dm_ok y reply_ok. **Ninguna de otra persona y ninguna de Facebook** |

## Antes de pedir la revisión: prueba de 2 minutos

Que una persona **sin rol** en la app comente GUIDE en un post de Instagram (y otro en la página de Facebook). Se mira `comment_dms`:

- **Fila con dm_ok = true:** funciona para todos; no hace falta la revisión.
- **Fila con error, o ninguna fila:** hace falta. El error dice por qué.

Por qué vale la pena: los docs de Meta se contradicen. La tabla de App Review de Instagram dice que una app que solo sirve a un negocio propio usa acceso estándar y no necesita revisión; la página de private replies y el propio panel dicen que sin revisión solo se puede escribir a quien tiene un rol. Nadie ajeno lo probó todavía. En la cola automática no hay ningún caption que pida comentar GUIDE, VOS o LEARN, así que cero filas no prueba nada. Lo más probable es que haga falta.

## Qué permisos pedir

| Permiso | Para qué lo usa el código | Pedir |
| --- | --- | --- |
| `instagram_manage_comments` | recibir el comentario y responder (`/{comment}/replies`) | Sí |
| `instagram_manage_messages` | DM de Instagram (`me/messages`, recipient.comment_id) | Sí |
| `pages_messaging` | DM de Messenger; los docs también lo listan para el private reply de Instagram | Sí |
| `pages_manage_metadata` | suscribir la página al webhook; dependencia de `pages_messaging` | Sí |
| `pages_manage_engagement` | respuesta pública en Facebook (`/{comment}/comments`) | Sí |
| `pages_read_user_content` | leer el comentario de Facebook; dependencia del anterior y de `instagram_basic` | Sí |
| `instagram_basic`, `pages_show_list`, `pages_read_engagement` | dependencias | Sí |
| `public_profile` | automático, solo se confirma | Sí |
| `pages_manage_posts`, `instagram_content_publish` | programador de posts: ya publica todos los días en cuentas propias con acceso estándar | **Sacar de la solicitud** |
| `business_management` | ningún código lo llama | **Sacar de la solicitud** |
| Human Agent | es para respuestas de una persona; el nuestro es automático e inmediato | No pedir (sería falso) |
| Business Asset User Profile Access | no leemos perfiles | No pedir |

Sacarlos de la solicitud no los saca de la app: el programador sigue igual. Quedan 9 textos y videos en lugar de 12. Cada permiso extra es otra razón posible de rechazo. **Dudas:** (1) la página de Instagram de Meta nombra `business_management` en su lista de acceso avanzado; si el formulario lo exige, vuelve. (2) la página de private replies lista Human Agent como requisito, pero la guía nueva de login unificado no; si un revisor lo pide, preguntarle.

**Opción más chica:** si Facebook no se puede probar antes, pedir solo lo de Instagram y sus dependencias.

## Riesgos conocidos

- **Sin pantalla de login:** Meta dice que las apps sin interfaz solo pueden pedir `instagram_basic` e `instagram_manage_comments`, y pide mostrar el login en el video. Nuestra app usa un usuario de sistema. No hay una regla publicada para ese caso: el video muestra cómo se genera ese acceso en Business Suite y las instrucciones lo explican. **Puede ser rechazada por esto**; el plan B es armar una pantalla interna chica con Facebook Login for Business.
- **Política de privacidad:** hoy no nombra Instagram, Facebook ni los comentarios, y la URL de eliminación de datos lleva a esa página, que solo explica borrar la cuenta de la app. Hay que sumar el párrafo de abajo.
- **Tech Provider** (desde el 9/11, no se puede volver atrás): si la pantalla pregunta para quién es la app, la respuesta verdadera es "tu propio negocio".

## Pasos, en orden

| # | Paso | Quién |
| --- | --- | --- |
| 1 | Prueba con una persona sin rol (IG y Facebook) | Vos conseguís la persona; yo miro la base |
| 2 | Verificación del negocio: nombre legal exacto, dirección, teléfono, web; documentos de PICAWAVE, LLC (certificado de formación y carta del EIN del IRS); confirmar por mail, teléfono o dominio | Vos |
| 3 | Privacidad: OK al párrafo y publicar | Vos das el OK, yo publico |
| 4 | Agregar plataforma "Sitio web" (https://postaspanish.com) y las instrucciones | Vos das el OK, yo lo cargo |
| 5 | Confirmar los datos del tratamiento (preguntas abajo) | Vos |
| 6 | Grabar los videos | Vos |
| 7 | Sacar 3 permisos, cargar los textos corregidos y los videos | Vos das el OK, yo lo cargo |
| 8 | Tildar "cumpliré con el uso permitido" en cada permiso (aceptás vos esos términos) | Vos |
| 9 | Enviar | Vos das el OK final |

Meta dice que suele responder en una semana después de enviar. Si falta info en la verificación del negocio, se puede empezar a juntar documentos ya.

## Videos (uno por permiso)

Meta pide un video por permiso y advierte que mezclar varios puede ser motivo de rechazo. Se graban **tres tomas largas** y se recortan. Compu, 1080p o más, ancho de pantalla 1440 o menos, interfaz en inglés, sin audio, cursor grande, con subtítulos cortos en inglés. **Nunca mostrar tokens, el app secret ni el verify token.**

**Toma A — Acceso (30 s).** Business Suite → System users → Posta Scheduler Bot → se ve la app y los permisos elegidos y la página y el Instagram asignados. Cortar antes de que aparezca el token.

**Toma B — Instagram (60 s).** Cuenta con rol; a la izquierda Instagram, a la derecha el webhook.
1. Post propio de @postaspanish; comentar `GUIDE`.
2. Logs de la función: llegó el webhook (sin mostrar headers ni claves).
3. Respuesta pública debajo del comentario.
4. Bandeja de Instagram: el DM con el link.
5. Abrir el link: postaspanish.com/free/slang.
6. El pedido: mostrar el cURL con `<TOKEN>` escrito así (`POST /v27.0/me/messages`, `recipient.comment_id`).

**Toma C — Facebook (60 s).** Lo mismo en la página y Messenger. **Antes hay que probarlo: nunca se vio funcionar.**

| Permiso | Toma A + |
| --- | --- |
| `instagram_manage_comments` | B 1–3 |
| `instagram_manage_messages` | B 1, 4, 5, 6 |
| `pages_messaging` | C 1, 4, 5, 6 |
| `pages_manage_metadata` | C 1–2 (y la página suscrita a `feed`) |
| `pages_read_user_content` | C 1–2 |
| `pages_manage_engagement` | C 1–3 |
| `pages_show_list`, `pages_read_engagement` | A (página elegida) + C 1–3 |
| `instagram_basic` | A (cuenta de Instagram asignada) + B 1–3 |

## Textos por permiso (inglés, corregidos el 2026-12-01: reemplazan los cargados el 9/11)

Qué estaba mal en los cargados: decían que solo guardamos el ID del comentario, la palabra y si se respondió (la base guarda también ID y nombre de quien comentó, el texto y el post); decían "Check your inbox" (el código dice otra cosa); y que leemos la lista de medios y posts (el código no lo hace).

**instagram_manage_comments**
Posta (postaspanish.com) is a language-learning app. Posts on our own Instagram account, @postaspanish, can invite people to comment a keyword (GUIDE, VOS or LEARN) to get a free study guide. Our server receives comments on our own media through the Instagram "comments" webhook and checks whether the comment contains one of these keywords. If it does, our app replies publicly to that comment (for example, "Sent! Check your DMs") so the person knows where to look. We only act on comments on our own account's media and never delete or hide comments. Comments without a keyword are not stored. For a keyword comment we store the comment ID, media ID, the commenter's ID and username, the comment text (up to 500 characters), the keyword, and whether our replies were sent, so each comment is answered only once and failures can be fixed.

**instagram_manage_messages**
When someone comments a keyword (GUIDE, VOS or LEARN) on a post of our own Instagram account, @postaspanish, our server sends that person one private reply to the comment with a link to the free guide they asked for on postaspanish.com. It is sent right after the comment, once per comment, only because the person asked for it. We do not read or store people's conversations.

**pages_messaging**
Same flow for our own Facebook Page, "Posta: Argentinian Spanish". When someone comments a keyword (GUIDE, VOS or LEARN) on one of our Page's posts, our server sends one private reply to that comment with the link to the free guide they requested. It is one message per comment, sent right after it, and only in response to it. We do not read or store people's conversations.
*How to reproduce:* From an account with a role in the app, open any post on our Page or @postaspanish and comment "GUIDE". You receive a public reply under the comment and a private message with a link to postaspanish.com/free/slang. Try "VOS" or "LEARN" for the other two guides.

**pages_manage_metadata**
We use this permission to subscribe our app to the "feed" webhook of our own Facebook Page. This is how our server learns that someone commented a keyword asking for a free guide. We do not change any Page settings. Also required by pages_messaging.

**pages_manage_engagement**
When someone comments a keyword (GUIDE, VOS or LEARN) on a post of our own Facebook Page, our app replies publicly to that comment (for example, "Sent! Check your DMs") so the person knows the guide was sent. We only reply to comments on our own Page's posts; we do not like, edit or delete other people's content.

**pages_read_user_content**
Required for pages_manage_engagement and instagram_basic. Our server reads the text of comments on our own Page's posts only to see whether they contain a keyword asking for a free guide (GUIDE, VOS or LEARN). Comments without a keyword are not stored. For keyword comments we store the comment ID, post ID, the commenter's ID and name when Meta provides them, the comment text (up to 500 characters), the keyword, and whether our replies were sent.

**instagram_basic**
Required for instagram_manage_comments and instagram_manage_messages. During setup we read the ID and username of the Instagram account linked to our own Page, so the app acts on the right account (@postaspanish) and ignores that account's own comments.

**pages_show_list**
Required by the main permissions pages_messaging, pages_manage_metadata, pages_manage_engagement, instagram_manage_comments and instagram_manage_messages. During setup we list the Pages our system user manages to find our own Page, "Posta: Argentinian Spanish", and get its access token.

**pages_read_engagement**
Required by the main permissions instagram_manage_comments and instagram_manage_messages. We use it only as a dependency, to identify our own Page and its linked Instagram account and act on it.

## Instrucciones para revisores

Posta Scheduler is an internal tool of Posta (postaspanish.com), a language-learning app. It has no user interface and no login screen: it runs on our server with a system user of our own business portfolio, and it only acts on our own Facebook Page ("Posta: Argentinian Spanish") and our own Instagram account (@postaspanish). No other business uses it. Because there is no Facebook Login screen, our screencasts show how access is granted: the system user, its permissions and its assigned Page and Instagram account in Meta Business Suite.

What it does: when someone comments GUIDE, VOS or LEARN on one of our posts, it replies publicly and sends one private reply with a link to the free guide (postaspanish.com/free/slang, /free/vos or /free/learn).

To test: (1) open any recent post of instagram.com/postaspanish or our Facebook Page; (2) comment "GUIDE" from an account with a role in the app; (3) within seconds you get a public reply and a private message with the link (it may be in Message Requests); (4) open the link: the guide is free, no login. To test from a reviewer account, tell us which account and we will add it as a tester.

## Tratamiento de datos (para que lo confirmes; no hay nada cargado)

Verificado en el código:
- **Encargados con acceso a datos de la plataforma:** Supabase (base, funciones, logs y los tokens como secrets). Supabase corre sobre AWS. A PostHog van solo los errores no atrapados de la función.
- **Responsable:** PICAWAVE, LLC (Delaware, según la política de privacidad).

Preguntas para vos:
1. ¿Cuál es el nombre legal exacto y el país de la empresa, tal como figura en sus documentos?
2. ¿Diste datos de usuarios a autoridades por seguridad nacional en los últimos 12 meses?
3. ¿Qué procesos tiene la empresa para pedidos de autoridades? Si no hay ninguno escrito, "Ninguna de las anteriores".
4. ¿Alguien más tiene acceso a Supabase?
5. ¿Cuánto querés guardar las filas de `comment_dms`? Hoy no se borran nunca.

## Párrafo propuesto para la política de privacidad (sin publicar)

> **If you comment on our social posts.** When you comment a keyword (GUIDE, VOS or LEARN) on a post of our Instagram account or Facebook Page, Meta sends us your comment. We store its ID and text, the post it is on, your account ID and username or name, and whether we answered, and we use them only to send you the guide you asked for. They are stored with Supabase. Meta processes the messages under its own policy. To have this data deleted, write to contact@picawave.com with the username you commented from.

Falta decidir el plazo de guarda (pregunta 5). La página publicada se actualiza aparte de este archivo.

## Fuentes de Meta

- https://developers.facebook.com/documentation/instagram-platform/app-review
- https://developers.facebook.com/documentation/business-messaging/instagram-messaging/features/private-replies
- https://developers.facebook.com/docs/messenger-platform/discovery/private-replies/
- https://developers.facebook.com/docs/permissions/
- https://developers.facebook.com/docs/resp-plat-initiatives/individual-processes/app-review/submission-guide
- https://developers.facebook.com/docs/development/release/business-verification
- https://www.facebook.com/business/help/193400874040813 (documentos)
