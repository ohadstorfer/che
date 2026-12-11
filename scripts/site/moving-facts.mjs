// "Moving to Argentina" pages, part 2: the hub and the pages that depend on laws,
// money and data. Every fact here was checked on 2026-11-30 against the pages in
// `sources`. Re-check before touching: citizenship rulings, entry insurance,
// the minimum wage, card rates.
import { phrases, glossary } from './moving-language.mjs';

export const MOVING_PUBLISHED = '2026-11-30';

// The order of the cards.
export const MOVING_ORDER = [
  'moving-to-argentina',
  'can-you-live-in-argentina-without-spanish',
  'do-they-speak-english-in-argentina',
  'learn-spanish-before-moving-to-argentina',
  'rent-an-apartment-in-buenos-aires',
  'dni-cuil-cuit-argentina',
  'how-to-pay-in-argentina',
  'going-to-the-doctor-in-argentina',
  'argentina-culture-shock',
  'how-to-make-friends-in-buenos-aires',
  'how-to-greet-in-argentina',
  'is-argentine-spanish-hard-to-understand',
];

const EF = ['EF English Proficiency Index 2026: Argentina and its cities', 'https://www.ef.com/wwen/epi/regions/latin-america/argentina/'];
const DECREE = ['Decree 366/2025, full text (argentina.gob.ar)', 'https://www.argentina.gob.ar/normativa/nacional/decreto-366-2025-413297/texto'];
const DEPARTMENTS = ['Migraciones: residency questions and answers', 'https://www.argentina.gob.ar/migraciones/preguntas-frecuentes-residencias'];
const HOSPITALS = ['National hospitals and foreigners without permanent residency (August 2026)', 'https://www.argentina.gob.ar/noticias/los-hospitales-nacionales-comenzaran-cobrarles-los-extranjeros-no-residentes-en-el-pais'];

export const movingFacts = [
  // ------------------------------------------------------------------ hub
  {
    slug: 'moving-to-argentina',
    title: 'Moving to Argentina: What to Know Before You Go (2026)',
    h1: 'Moving to Argentina: what to know before you go',
    description: 'What to do before moving to Argentina, checked in November 2026: papers to bring, how you can stay, renting, money, health, Spanish, and five things blogs get wrong.',
    crumb: 'Moving to Argentina',
    card: 'The full guide',
    cta: 'Arrive already speaking like a local',
    sources: [
      ['Migraciones: entering as a tourist', 'https://www.argentina.gob.ar/migraciones/documentacion-para-ingresar-al-pais-como-turista'],
      DEPARTMENTS,
      ['Residency as a rentista', 'https://www.argentina.gob.ar/servicio/obtener-una-residencia-temporaria-como-rentista'],
      ['Residency as a pensioner', 'https://www.argentina.gob.ar/servicio/obtener-una-residencia-temporaria-como-pensionado'],
      ['Residency as a student', 'https://www.argentina.gob.ar/servicio/obtener-una-residencia-temporaria-como-estudiante'],
      ['Residency as a worker', 'https://www.argentina.gob.ar/servicio/obtener-una-residencia-temporaria-como-trabajador-migrante'],
      ['Residency through family', 'https://www.argentina.gob.ar/servicio/obtener-una-residencia-temporaria-por-reunificacion-familiar'],
      ['Digital nomad residency', 'https://www.argentina.gob.ar/servicio/obtener-una-residencia-transitoria-como-nomada-digital'],
      ['Mercosur residency (Disposición 1637/2022)', 'https://www.argentina.gob.ar/normativa/nacional/norma-369202/texto'],
      DECREE, HOSPITALS,
      ['Citizenship rulings at the Supreme Court (Infobae, October 2026, in Spanish)', 'https://www.infobae.com/judiciales/2026/10/07/la-corte-suprema-analizara-otro-dnu-de-javier-milei-que-modifico-el-regimen-para-otorgar-ciudadanias/'],
      ['Plugs and voltage (argentina.travel)', 'https://www.argentina.travel/en/news/what-plug-is-used-in-argentina-voltage-and-adapters-for-your-phone'],
      EF,
    ],
    faq: [
      ['Can I move to Argentina as an American?', 'Yes. US citizens can enter without a visa for up to 90 days, and can apply for residency from inside Argentina if they fit a category: passive income, pension, study, work, or an Argentine spouse, parent or child. Digital nomads have a separate permit of up to 180 days.'],
      ['How long can I stay in Argentina without a visa?', 'Up to 90 days for US, UK, Canadian and Australian citizens and many Europeans. You can apply once to extend for a similar period, in person at Migraciones.'],
      ['Do I need health insurance to enter Argentina?', 'As of November 2026, no one is being asked for it because of the new law. Decree 366/2025 created the requirement, but it only starts when the government publishes the rules, and we found none. Many websites say it is already mandatory. Insurance is still a good idea: national hospitals now charge foreigners without permanent residency.'],
      ['Is it hard to move to Argentina?', 'Getting in is easy. Settling is slower: the hard parts are the rental guarantee, the documents you forgot to apostille at home, and everything that asks for a DNI. All three are easier if you prepare before the flight and speak some Spanish.'],
      ['Do I need to speak Spanish to move to Argentina?', 'You don\'t need it to enter, and you can manage in parts of Buenos Aires without it. But renting, paperwork, doctors and Argentine friends all work in Spanish.'],
      ['What should I bring when I move to Argentina?', 'Apostilled originals of your birth certificate, marriage certificate and criminal record, a type I plug adapter (220 V), your medicines with the prescription, a backup bank card, and a device that can use your home phone number to receive bank codes.'],
    ],
    body: `
<p class="lede">Most guides to moving to Argentina tell you about the steak. This one covers what makes the first three months easy or hard: the papers you can only get at home, the flat, the money, and the Spanish you will need for each of them.</p>
<p class="note">We checked the facts on this page in November 2026, mostly against official Argentine pages (listed at the end). Rules change often here. We make a Spanish app, we are not lawyers: for your own case, ask Migraciones or an immigration lawyer.</p>

<h2>What should I do before moving to Argentina?</h2>
<div class="answer"><p>Do the things you <strong>can’t do from Argentina</strong>: get your certificates and criminal record <strong>apostilled</strong>, sort out two bank cards and your home phone number, book a <strong>temporary</strong> flat for the first month, and start learning Spanish <strong>with vos</strong>.</p></div>
<h3>Three months before</h3>
<ul class="check">
  <li>Choose how you will stay (see below) and read the official page of that category.</li>
  <li>Order fresh copies of your birth certificate, and of your marriage or divorce certificate if you have one.</li>
  <li>Get your criminal record from every country where you lived more than one year in the last three years.</li>
  <li>Apostille all of them. The translation is done in Argentina, by a <em>traductor público</em>.</li>
  <li>Start Spanish: fifteen minutes a day. <a href="/learn-spanish-before-moving-to-argentina">The 90-day plan</a>.</li>
</ul>
<h3>One month before</h3>
<ul class="check">
  <li>Book a furnished, temporary flat for three or four weeks. Don’t sign a long lease for a flat you haven’t seen.</li>
  <li>Check the foreign fees of your cards and take at least two from different banks.</li>
  <li>Make sure you can still get text messages on your home number. Your bank will send codes.</li>
  <li>Get insurance that covers you from the first day.</li>
  <li>Ask your doctor for your prescriptions with the generic name of each medicine.</li>
</ul>
<h3>The first week</h3>
<ul class="check">
  <li>Buy a local SIM or eSIM. Life in Argentina is arranged on WhatsApp.</li>
  <li>Get a <a href="/slang/sube">SUBE</a> card, also if you can pay the bus with your bank card: most trains only take SUBE.</li>
  <li>Walk the neighborhoods you like at night and on a Monday morning, not only on Sunday.</li>
  <li>Learn to <a href="/how-to-greet-in-argentina">say hello properly</a>. It opens everything else.</li>
</ul>
<h3>The first three months</h3>
<ul class="check">
  <li>If you are staying, start your residency online before your 90 days end. <a href="/dni-cuil-cuit-argentina">The papers, explained</a>.</li>
  <li>Look for the long-term flat. <a href="/rent-an-apartment-in-buenos-aires">What garantía and expensas mean</a>.</li>
  <li>Choose a health plan and find a GP. <a href="/going-to-the-doctor-in-argentina">The words you need</a>.</li>
  <li>Join one thing that happens every week. <a href="/how-to-make-friends-in-buenos-aires">How people make friends</a>.</li>
</ul>

<h2>5 things most websites get wrong</h2>
<ol>
  <li><strong>“Health insurance is mandatory at the border.”</strong> Not as of November 2026. The decree says the rule starts once its regulation is published, and we found no regulation. Get insurance anyway.</li>
  <li><strong>“Public hospitals are free for everyone.”</strong> Not any more. Emergencies are always treated, but since August 2026 national hospitals charge foreigners who are not permanent residents. City and provincial hospitals have their own rules.</li>
  <li><strong>“You get citizenship after two years.”</strong> The 2025 decree asks for two years of legal residence <em>without leaving the country</em>. In 2026 two courts ruled against that decree, and one of the cases is now at the Supreme Court. Don’t plan your life around it without a lawyer.</li>
  <li><strong>“Marry an Argentine and you get permanent residency.”</strong> Family residency for a spouse, parent or child of an Argentine is now temporary, up to three years and renewable.</li>
  <li><strong>“Bring cash for the blue dollar, you get double.”</strong> That was years ago. On 30 November 2026 the informal (blue) dollar was only about 3% above the official selling price. <a href="/how-to-pay-in-argentina">How to pay now</a>.</li>
</ol>

<h2>How can I stay in Argentina?</h2>
<div class="answer"><p>Most people arrive as <strong>tourists (up to 90 days)</strong> and apply for residency from inside the country. The main ways are passive income, a pension, study, a job, or family.</p></div>
<div class="table"><table>
  <thead><tr><th>You are…</th><th>The way</th><th>In short</th></tr></thead>
  <tbody>
    <tr><td>Trying it out</td><td class="vos">Turista</td><td>Up to 90 days, one extension in person. No paid work.</td></tr>
    <tr><td>Working online for abroad</td><td class="vos">Nómada digital</td><td>Up to 180 days, renewable once. For people who don’t need a tourist visa.</td></tr>
    <tr><td>Living from investments or rent</td><td class="vos">Rentista</td><td>Passive income of five minimum wages a month. 1 year, renewable.</td></tr>
    <tr><td>Retired</td><td class="vos">Pensionado</td><td>A permanent pension of five minimum wages a month. 1 year, renewable.</td></tr>
    <tr><td>Studying</td><td class="vos">Estudiante</td><td>Enrolled in an official course. 1 year, renewable.</td></tr>
    <tr><td>Hired here</td><td class="vos">Trabajador migrante</td><td>A contract with a registered employer. 1 year, renewable.</td></tr>
    <tr><td>Married to, or parent or child of, an Argentine</td><td class="vos">Reunificación familiar</td><td>Up to 3 years, renewable.</td></tr>
    <tr><td>From a Mercosur or associated country</td><td class="vos">Mercosur</td><td>2 years, renewable, by nationality.</td></tr>
  </tbody>
</table></div>
<p><strong>How much is “five minimum wages”?</strong> In November 2026 the minimum wage was reported at 398,800 pesos, so about 1,994,000 pesos a month, around 1,220 US dollars at that date’s official selling rate. It goes up almost every month, so check the current number.</p>
<p><strong>Don’t stay away too long.</strong> Under the 2025 decree you can lose a temporary residency after six months out of the country, and a permanent one after a year.</p>

<h2>Is it a good idea? The honest pros and cons</h2>
<div class="table"><table>
  <thead><tr><th>People stay because…</th><th>People leave because…</th></tr></thead>
  <tbody>
    <tr><td>Friends and family come first, and you feel it</td><td>Rules and prices change all the time</td></tr>
    <tr><td>Culture every night of the week, much of it free</td><td>Local salaries are low in dollars</td></tr>
    <tr><td>Talking to strangers is normal</td><td>Paperwork is slow and wants one more photocopy</td></tr>
    <tr><td>The mix: food, theater, football, parks, mountains</td><td>It is far from almost everywhere</td></tr>
    <tr><td>People love it when you speak their Spanish</td><td>Without Spanish, you stay outside</td></tr>
  </tbody>
</table></div>
<p>If you have a foreign income, some Spanish and patience, it can be wonderful. If you need a local job and a quick, predictable system, think twice.</p>

<h2>Do I need Spanish?</h2>
<div class="answer"><p>To enter, no. To <strong>live</strong>, yes: the agent, the plumber, the guardia and the group chat are in Spanish. And it is Argentine Spanish: <strong>vos</strong>, the “sh” sound and a lot of slang.</p></div>
<p>The good news is that the first level goes a long way. These five sentences will get you through your first day:</p>
${phrases([
  ['Hola, ¿todo bien? Estoy aprendiendo.', 'Hi, all good? I’m learning.'],
  ['¿Me lo repetís más despacio?', 'Can you say it again, slower?'],
  ['¿Cuánto es?', 'How much is it?'],
  ['¿Aceptás tarjeta?', 'Do you take cards?'],
  ['Dale, gracias. ¡Chau!', 'OK, thanks. Bye!'],
])}

<h2>Every step, one by one</h2>
<!--MOVING_GRID-->

<h2>Small things worth knowing</h2>
<ul>
  <li><strong>Plugs:</strong> type I, 220 V. Some buildings also have type C.</li>
  <li><strong>Time:</strong> UTC−3 all year. Argentina doesn’t change the clocks.</li>
  <li><strong>Seasons are the other way round.</strong> January is hot and half of Buenos Aires is at the beach; offices are slow.</li>
  <li><strong>Emergencies:</strong> 911 for the police; in Buenos Aires, 107 for an ambulance.</li>
  <li><strong>Dinner</strong> is at nine or ten. See <a href="/argentina-culture-shock">what surprises people most</a>.</li>
</ul>

<h2>Common questions</h2>
`,
  },

  // ------------------------------------------------------------------ without Spanish
  {
    slug: 'can-you-live-in-argentina-without-spanish',
    title: 'Can You Live in Argentina Without Speaking Spanish?',
    h1: 'Can you live in Argentina without speaking Spanish?',
    description: 'An honest answer, situation by situation: where English is enough in Argentina, where it isn’t, and how much Spanish you need to live well.',
    crumb: 'Living there without Spanish',
    card: 'Where English is enough, and where it isn’t',
    cta: 'Get the Spanish you’ll need',
    sources: [EF, DEPARTMENTS],
    faq: [
      ['Can you live in Argentina without speaking Spanish?', 'For a few months in Buenos Aires, yes. People do it in neighborhoods like Palermo. For longer, or in a smaller city, it gets hard: paperwork, renting, health care and friendships happen in Spanish.'],
      ['Can I live in Buenos Aires with only English?', 'You can eat, travel, shop and work online with only English. You will have trouble with landlords, utilities, government offices, phone calls and groups of Argentine friends.'],
      ['How much Spanish do I need to live in Argentina?', 'For daily life, a level where you can ask, understand a short answer and explain a problem: about A2. To have Argentine friends and follow a dinner, B1 or more, plus the local slang.'],
      ['Do I need Spanish to get residency in Argentina?', 'The official pages for temporary residency that we checked ask for documents, not a Spanish test. But the system, the appointments and the papers are in Spanish, and foreign-language documents need a public translator.'],
      ['Can I retire in Argentina without Spanish?', 'You can, above all in areas with many foreigners, but think about health: the emergency room, the pharmacy and the phone line of your health plan mostly work in Spanish. Learn at least that part.'],
    ],
    body: `
<p class="lede">Short answer: you can <em>stay</em> without Spanish. To <em>live</em>, you need some. The line between the two is clearer than people think.</p>

<h2>Can you live in Argentina without Spanish?</h2>
<div class="answer"><p><strong>For a few months in Buenos Aires, yes.</strong> For longer, it costs you: you pay other people to solve things, you depend on friends to make calls, and your circle stays mostly foreign.</p></div>

<h2>Where is English enough, and where isn’t it?</h2>
<div class="table"><table>
  <thead><tr><th>Situation</th><th>Only English?</th><th>Why</th></tr></thead>
  <tbody>
    <tr><td>Restaurants, cafés, hotels in Palermo or Recoleta</td><td>Yes</td><td>Staff often speak some, and you can point</td></tr>
    <tr><td>Ride apps, maps, supermarkets</td><td>Yes</td><td>The app does the talking</td></tr>
    <tr><td>Short-term rentals</td><td>Mostly</td><td>Hosts are used to foreigners</td></tr>
    <tr><td>Remote work, coworking</td><td>Yes</td><td>Many people there work for abroad</td></tr>
    <tr><td>Long-term rental</td><td>No</td><td>Contract, agent and guarantee are in Spanish</td></tr>
    <tr><td>Migraciones, ANSES, the bank</td><td>No</td><td>Forms and staff work in Spanish</td></tr>
    <tr><td>Emergency room, phone lines</td><td>Risky</td><td>You may find someone, you may not</td></tr>
    <tr><td>The plumber, the building manager, the landlord</td><td>No</td><td>Voice messages on WhatsApp, fast</td></tr>
    <tr><td>A local job</td><td>Rarely</td><td>Except a few international companies</td></tr>
    <tr><td>A birthday with twelve Argentines</td><td>No</td><td>English lasts five minutes</td></tr>
  </tbody>
</table></div>

<h2>But don’t Argentines speak good English?</h2>
<p>Better than in most of the region: Argentina is first in Latin America in the EF English Proficiency Index 2026. But that index tests people who chose to take an English test online. The person who reads your gas meter did not. More in <a href="/do-they-speak-english-in-argentina">do they speak English in Argentina?</a></p>

<h2>How much Spanish is enough?</h2>
<div class="answer"><p>Three levels, three lives. <strong>A1:</strong> you survive. <strong>A2:</strong> you solve your own problems. <strong>B1 with slang:</strong> you have friends.</p></div>
<div class="table"><table>
  <thead><tr><th>Level</th><th>You can…</th><th>It sounds like</th></tr></thead>
  <tbody>
    <tr><td><strong>A1</strong></td><td>order, pay, greet, ask where</td><td lang="es-AR">¿Me cobrás, por favor?</td></tr>
    <tr><td><strong>A2</strong></td><td>rent, book a doctor, explain what broke</td><td lang="es-AR">Se cortó la luz en todo el departamento.</td></tr>
    <tr><td><strong>B1</strong></td><td>tell a story, joke, disagree, follow a dinner</td><td lang="es-AR">Nada que ver, boludo, yo te dije que venía.</td></tr>
  </tbody>
</table></div>

<h2>What does it cost you not to speak it?</h2>
<ul>
  <li><strong>Money.</strong> You choose from the flats and services sold to foreigners.</li>
  <li><strong>Independence.</strong> Someone else makes every call.</li>
  <li><strong>Safety margin.</strong> The day you need the emergency room is the wrong day to start.</li>
  <li><strong>The point of moving.</strong> The jokes, the sobremesa, the argument about football: all of that is in Spanish.</li>
</ul>

<h2>Ten sentences that change your first month</h2>
${phrases([
  ['Hola, ¿todo bien?', 'Hi, all good?'],
  ['Estoy aprendiendo. ¿Me hablás más despacio?', 'I’m learning. Can you speak slower?'],
  ['¿Me lo mandás por WhatsApp?', 'Can you send it to me on WhatsApp?'],
  ['¿Cómo se dice…?', 'How do you say…?'],
  ['¿Cuánto sale?', 'How much is it?'],
  ['No anda.', 'It doesn’t work.'],
  ['¿Me das una mano?', 'Can you give me a hand?'],
  ['Tengo un problema con el departamento.', 'I have a problem with the apartment.'],
  ['¿A qué hora abren?', 'What time do you open?'],
  ['Dale, perfecto, gracias.', 'OK, perfect, thanks.'],
])}
<p>That second one works best as a voice message: people will slow down for you. Ready for more? Here is <a href="/learn-spanish-before-moving-to-argentina">a 90-day plan</a>.</p>

<h2>Common questions</h2>
`,
  },

  // ------------------------------------------------------------------ English
  {
    slug: 'do-they-speak-english-in-argentina',
    title: 'Do They Speak English in Argentina? By City and Situation',
    h1: 'Do they speak English in Argentina?',
    description: 'How much English people speak in Buenos Aires, Mendoza, Córdoba and other cities, with the 2026 EF scores, and where you will need Spanish.',
    crumb: 'Do they speak English?',
    card: 'English by city, with 2026 scores',
    cta: 'Don’t depend on their English',
    sources: [EF, ['EF EPI 2026, full report (PDF)', 'https://www.ef.com/assetscdn/cefcom-epi-site/reports/2026/ef-epi-2026-english.pdf']],
    faq: [
      ['Do they speak English in Argentina?', 'Some people do. Argentina is first in Latin America in the EF English Proficiency Index 2026 (26th of 117, 563 points), but the language of daily life everywhere is Spanish. You find English mostly in tourist areas, among young professionals and in universities.'],
      ['Do they speak English in Buenos Aires?', 'In hotels, many restaurants and neighborhoods like Palermo and Recoleta, often yes. Taxi drivers, small shops, buses and government offices, mostly no.'],
      ['Do they speak English in Mendoza?', 'At wineries, hotels and tours, usually yes. Around the city, less. Mendoza scores 575 in the EF index 2026, a bit under Buenos Aires (593).'],
      ['What language do they speak in Argentina?', 'Spanish, called castellano. It is Argentine Spanish: vos instead of tú, "sh" for ll and y in Buenos Aires, and a lot of local words.'],
      ['Is English enough to visit Argentina as a tourist?', 'Yes, for the main places. A few sentences of Spanish make taxis, small restaurants and smaller towns much easier, and people are very happy when you try.'],
    ],
    body: `
<p class="lede">Argentina speaks the best English in Latin America, and you will still need Spanish before lunch. Both are true. Here is where each one works.</p>

<h2>Do they speak English in Argentina?</h2>
<div class="answer"><p><strong>Some people, in some places.</strong> In hotels, at tours and among young professionals, often yes. In taxis, small shops, buses and offices, mostly no. Everyday life is in Spanish everywhere in the country.</p></div>

<h2>Which cities speak the best English?</h2>
<p>These are the scores of the EF English Proficiency Index 2026. The country scores 563, number 26 of 117 and first in Latin America.</p>
<div class="table"><table>
  <thead><tr><th>City</th><th>EF score 2026</th></tr></thead>
  <tbody>
    <tr><td>Mar del Plata</td><td>602</td></tr>
    <tr><td>Bahía Blanca</td><td>597</td></tr>
    <tr><td>Rosario</td><td>595</td></tr>
    <tr><td>Buenos Aires</td><td>593</td></tr>
    <tr><td>La Plata</td><td>587</td></tr>
    <tr><td>Mendoza</td><td>575</td></tr>
    <tr><td>Córdoba</td><td>539</td></tr>
  </tbody>
</table></div>
<p class="note">Read it with care: the index measures people who decided to take an English test online. They are usually people who study English. It doesn’t tell you how many people on the street speak it.</p>

<h2>Where will I find English?</h2>
<div class="table"><table>
  <thead><tr><th>Place</th><th>English?</th></tr></thead>
  <tbody>
    <tr><td>Hotels, tours, wineries, the airport</td><td>Usually</td></tr>
    <tr><td>Restaurants in Palermo, Recoleta, Puerto Madero</td><td>Often</td></tr>
    <tr><td>Tech, marketing, export companies</td><td>Often</td></tr>
    <tr><td>People in their twenties and thirties in big cities</td><td>Sometimes, and they like to practice</td></tr>
    <tr><td>Taxis and buses</td><td>Rarely</td></tr>
    <tr><td>Kiosks, bakeries, greengrocers</td><td>Rarely</td></tr>
    <tr><td>Police, hospitals, government offices</td><td>Don’t count on it</td></tr>
    <tr><td>Small towns in the north or in Patagonia</td><td>Only in tourism</td></tr>
  </tbody>
</table></div>

<h2>What should I say first?</h2>
<div class="answer"><p>Don’t start in English. Say <strong>hola</strong> first, and ask in Spanish if they speak English. The answer is friendlier, also when it is no.</p></div>
${phrases([
  ['Hola, ¿hablás inglés?', 'Hi, do you speak English? (with vos: hablás)'],
  ['Hablo un poquito de castellano.', 'I speak a little Spanish.'],
  ['¿Cómo se dice esto?', 'How do you say this?'],
  ['¿Me lo escribís?', 'Can you write it for me?'],
  ['Más despacio, por favor.', 'Slower, please.'],
  ['Gracias, sos muy amable.', 'Thank you, you’re very kind.'],
])}
<p>Many Argentines say “no, very little” and then speak quite well. They are shy about it. If you try their language first, they try yours.</p>

<h2>Is it enough if I’m moving?</h2>
<p>For a visit, English and ten phrases are enough. For a life, no: see <a href="/can-you-live-in-argentina-without-spanish">can you live in Argentina without Spanish?</a></p>

<h2>Common questions</h2>
`,
  },

  // ------------------------------------------------------------------ renting
  {
    slug: 'rent-an-apartment-in-buenos-aires',
    title: 'How to Rent an Apartment in Buenos Aires as a Foreigner (2026)',
    h1: 'How to rent an apartment in Buenos Aires',
    description: 'Garantía, expensas, ambientes, seguro de caución: what the words in Buenos Aires listings mean, the rules today, and the Spanish you need to rent a flat.',
    crumb: 'Renting a flat',
    card: 'Garantía, expensas and the WhatsApp to the agent',
    cta: 'Talk to the agent in their Spanish',
    sources: [
      ['Rental rules before and after DNU 70/2023, compared (Morón Bar Association, in Spanish)', 'https://camoron.org.ar/wp-content/uploads/2024/01/CUADRO-COMPARATIVO-CONTRATO-DE-LOCACION.pdf'],
      ['Leaving a lease early after DNU 70/2023 (Microjuris, in Spanish)', 'https://aldiaargentina.microjuris.com/2023/12/29/doctrina-los-contratos-de-locacion-inmobiliaria-en-el-dnu-70-2023/'],
      ['Agent fees in the City of Buenos Aires (CUCICBA, in Spanish)', 'https://www.cucicba.com.ar/honorarios-inmobiliarios-que-cobra-el-corredor-y-que-dice-la-ley/'],
      ['Temporary tourist rentals register (City of Buenos Aires)', 'https://turismo.buenosaires.gob.ar/es/alquileres-temporarios'],
    ],
    faq: [
      ['What is a garantía in Argentina?', 'A garantía is the guarantee that the rent will be paid. The classic one is a garantía propietaria: a person who owns a property and signs with you. The usual option for foreigners is a seguro de caución, an insurance you pay for.'],
      ['What are expensas in Argentina?', 'Expensas are the monthly building costs: the doorman, cleaning, lift, shared lights. They are paid on top of the rent. Always ask for the latest bill before you sign.'],
      ['Can a foreigner rent an apartment in Buenos Aires without a DNI?', 'For furnished temporary rentals, usually yes, with a passport. For a long lease it depends on the owner and the guarantee company; many ask for a DNI and proof of income.'],
      ['Does the tenant pay the agent in Buenos Aires?', 'In the City of Buenos Aires, for a home rented by an individual, the owner pays the agent by law, up to 4.15% of the contract. This is city law: outside the city it is different.'],
      ['What does "2 ambientes" mean?', 'It counts the rooms including the living room, without the kitchen and bathroom. So "2 ambientes" is a one-bedroom flat, and "monoambiente" is a studio.'],
    ],
    body: `
<p class="lede">The flat is the first real test of moving to Buenos Aires. Not because of the search, but because of two words: <strong>garantía</strong> and <strong>expensas</strong>. Here is what everything means, and what to write to the agent.</p>
<p class="note">Checked in November 2026. This is a language guide with the main rules, not legal advice. Read your contract with someone who knows before you sign.</p>

<h2>How does renting work for a foreigner?</h2>
<div class="answer"><p>Most people start with a <strong>furnished temporary rental</strong> (alquiler temporario) for the first weeks, with only a passport. Then they look for a <strong>longer lease</strong>, where the owner will ask for a <strong>garantía</strong>.</p></div>
<div class="table"><table>
  <thead><tr><th></th><th>Temporary</th><th>Long lease</th></tr></thead>
  <tbody>
    <tr><td>Furnished</td><td>Yes</td><td>Often not, not even lamps</td></tr>
    <tr><td>You need</td><td>Passport, payment in advance</td><td>Guarantee, proof of income, often a DNI</td></tr>
    <tr><td>Bills</td><td>Usually included</td><td>You pay expensas, electricity, gas, internet</td></tr>
    <tr><td>Price</td><td>Higher per month</td><td>Lower per month</td></tr>
  </tbody>
</table></div>

<h2>What is a garantía?</h2>
<div class="answer"><p>It is the promise that someone will pay if you don’t. The three usual kinds: <strong>garantía propietaria</strong> (a property owner signs for you), <strong>seguro de caución</strong> (an insurance you buy), and <strong>recibos de sueldo</strong> (local pay slips).</p></div>
<p>For a newcomer the realistic one is the <strong>seguro de caución</strong>. Compare a few known companies and ask the owner which ones they accept <em>before</em> you pay for one. Some owners accept several months in advance instead. Never pay a stranger who offers to “lend” you a guarantee: it is a known scam.</p>

<h2>What are the rules today?</h2>
<p>Since the end of 2023 almost everything is agreed between you and the owner. That makes the contract very important:</p>
<ul>
  <li><strong>Length:</strong> whatever you agree. If the contract says nothing, two years for a home.</li>
  <li><strong>Currency:</strong> pesos, dollars or another. You must pay in the one in the contract.</li>
  <li><strong>Increases:</strong> any index and any period you agree. Ask “¿cada cuánto se actualiza y con qué índice?”.</li>
  <li><strong>Deposit:</strong> free to agree, also the currency. Write down how and when you get it back.</li>
  <li><strong>Leaving early:</strong> you can, paying 10% of the rent that is left.</li>
  <li><strong>Agent’s fee:</strong> in the City of Buenos Aires the owner pays it when an individual rents a home, not you.</li>
</ul>

<h2>How do I read a listing?</h2>
${glossary([
  ['monoambiente', 'a studio'],
  ['2 ambientes', 'living room + one bedroom (they count the living room)'],
  ['expensas', 'monthly building costs, on top of the rent'],
  ['amoblado / sin muebles', 'furnished / unfurnished'],
  ['a estrenar', 'brand new, nobody has lived there'],
  ['al frente / contrafrente', 'facing the street / facing the back (quieter)'],
  ['PB', 'planta baja, ground floor. The “1° piso” is one floor up'],
  ['PH', 'a flat in a small building, usually without doorman and with low expensas'],
  ['cochera', 'a parking space'],
  ['baulera', 'a storage room'],
  ['dueño directo', 'rented by the owner, without an agent'],
  ['apto profesional', 'you can also use it as an office'],
  ['luminoso', 'bright. If the listing doesn’t say it, ask'],
  ['calefón / termotanque', 'a gas water heater / a tank water heater'],
  ['la inmobiliaria', 'the agency'],
  ['el encargado / la encargada', 'the building’s doorman or caretaker; be nice to them, they know everything'],
])}

<h2>What do I write to the agent?</h2>
<div class="answer"><p>Keep it short, on WhatsApp, and answer fast. Good flats go in a day.</p></div>
${phrases([
  ['Hola, ¿cómo estás? Te escribo por el dos ambientes de Villa Crespo. ¿Sigue disponible?', 'Hi, how are you? I’m writing about the one-bedroom in Villa Crespo. Is it still available?'],
  ['¿Cuándo lo puedo ver?', 'When can I see it?'],
  ['¿De cuánto son las expensas?', 'How much are the expensas?'],
  ['¿Qué garantía piden?', 'What guarantee do you ask for?'],
  ['¿Aceptan seguro de caución?', 'Do you accept a guarantee insurance?'],
  ['Soy extranjera y trabajo para una empresa de afuera. Puedo mostrar mis ingresos.', 'I’m a foreigner (woman) and work for a company abroad. I can show my income.'],
  ['¿Aceptan mascotas?', 'Do you accept pets?'],
])}

<h2>What do I ask at the visit?</h2>
${phrases([
  ['¿Cada cuánto se actualiza el alquiler, y con qué índice?', 'How often does the rent go up, and with what index?'],
  ['¿Qué está incluido?', 'What is included?'],
  ['¿Cómo anda la presión del agua?', 'How’s the water pressure?'],
  ['¿Hay ruido a la noche?', 'Is it noisy at night?'],
  ['¿El depósito en qué moneda es?', 'What currency is the deposit in?'],
  ['¿Se puede charlar el precio?', 'Is the price open to talk?'],
  ['Me interesa. ¿Cómo seguimos?', 'I’m interested. What’s the next step?'],
])}

<h2>How do I avoid scams?</h2>
<ul>
  <li>Don’t send money for a flat you, or someone you trust, hasn’t been inside.</li>
  <li>Check that the agent is registered (<em>matrícula</em>) and that the owner’s name is on the property report (<em>informe de dominio</em>).</li>
  <li>Ask for a receipt for everything: “¿Me hacés un recibo?”.</li>
  <li>A beautiful flat at half the price, with an owner who is “out of the country”: no.</li>
</ul>

<h2>Common questions</h2>
`,
  },

  // ------------------------------------------------------------------ paperwork
  {
    slug: 'dni-cuil-cuit-argentina',
    title: 'DNI, CUIL, CUIT and Precaria: Argentina Paperwork Explained',
    h1: 'DNI, CUIL, CUIT and precaria: Argentina’s paperwork, explained',
    description: 'What a DNI is in Argentina and how foreigners get one, CUIL vs CUIT, what a residencia precaria is, and the Spanish you need for each office.',
    crumb: 'DNI, CUIL and CUIT',
    card: 'What each paper is, who gives it, and what to say',
    cta: 'Understand the person at the desk',
    sources: [
      DEPARTMENTS,
      ['ANSES: get your CUIL', 'https://www.argentina.gob.ar/servicio/obtener-cuil'],
      ['ARCA: CUIT for foreign residents without a DNI', 'https://www.arca.gob.ar/inscripcion/cuit-cdi/extranjeros-residentes-sin-dni.asp'],
      ['Digital nomad residency', 'https://www.argentina.gob.ar/servicio/obtener-una-residencia-transitoria-como-nomada-digital'],
      DECREE,
      ['Guide to residencies in 2026 (CAREF, PDF, in Spanish)', 'https://caref.org.ar/wp-content/uploads/2026/09/En-Foco-N%C2%B02-residencias.pdf'],
    ],
    faq: [
      ['What is a DNI in Argentina?', 'DNI means Documento Nacional de Identidad: the national identity card. Argentines have one, and foreigners get one when they receive temporary or permanent residency. Banks, phone plans and many rentals ask for the number.'],
      ['How do foreigners get a DNI in Argentina?', 'By getting temporary or permanent residency. You apply online in the RADEX system, and you pay the residency fee and the DNI fee together. Tourists can\'t get one.'],
      ['What is the difference between CUIL and CUIT?', 'CUIL is your work and social security number, given by ANSES. CUIT is your tax number, given by ARCA (the old AFIP), for people who invoice or have a business.'],
      ['Can a tourist get a CUIL?', 'No. ANSES says tourists are excluded. Foreigners who have started a residency can get a provisional one with their file.'],
      ['Do digital nomads get a DNI in Argentina?', 'Guides from 2026 agree that they don\'t: the digital nomad permit is a transitory residence, and the DNI comes with temporary and permanent residency. The official page doesn\'t mention a DNI.'],
      ['What is a residencia precaria?', 'It is the paper that says your residency application is being studied. It lasts up to 90 days and can be renewed. Under the 2025 decree, that time doesn\'t count for permanent residency or citizenship.'],
    ],
    body: `
<p class="lede">In your first month, five different people will ask for a number you don’t have. This is what each number is, who gives it to you, and what to say at the desk.</p>
<p class="note">Checked in November 2026 against the official pages at the end. Not legal advice: for your own case ask Migraciones or an immigration lawyer.</p>

<h2>What is each paper?</h2>
<div class="table"><table>
  <thead><tr><th>Name</th><th>What it is</th><th>Who gives it</th></tr></thead>
  <tbody>
    <tr><td class="vos">DNI</td><td>The identity card. Foreigners get it with residency.</td><td>Migraciones starts it, Renaper makes it</td></tr>
    <tr><td class="vos">Precaria</td><td>Proof that your residency is in process. Up to 90 days, renewable.</td><td>Migraciones</td></tr>
    <tr><td class="vos">CUIL</td><td>Work and social security number. Free.</td><td>ANSES</td></tr>
    <tr><td class="vos">CUIT</td><td>Tax number, to invoice or have a business.</td><td>ARCA (people still say “AFIP”)</td></tr>
    <tr><td class="vos">CBU / CVU and alias</td><td>Your account number, in a bank (CBU) or in an app (CVU). The alias is its nickname.</td><td>Your bank or wallet app</td></tr>
    <tr><td class="vos">Constancia de domicilio</td><td>Proof of where you live.</td><td>Depends on the procedure: ask which one they accept</td></tr>
  </tbody>
</table></div>

<h2>How do I get a DNI as a foreigner?</h2>
<div class="answer"><p>You get it <strong>with your residency</strong>. You apply online in <strong>RADEX</strong>, pay, upload your papers, and receive an appointment by email. With temporary or permanent residency, you get the DNI.</p></div>
<ol>
  <li><strong>Enter legally</strong> and choose your category (study, work, income, pension, family, Mercosur).</li>
  <li><strong>Bring your papers apostilled</strong> from home: birth certificate, marriage certificate if you need it, criminal record from each country where you lived more than one year in the last three.</li>
  <li><strong>Translate them in Argentina.</strong> A <em>traductor público</em> translates, and the translators’ college (<em>colegio</em>) legalizes it.</li>
  <li><strong>Register in RADEX</strong>, fill in the form, pay and upload.</li>
  <li><strong>Go to your appointment</strong> with the originals. Fingerprints, photo, done.</li>
  <li><strong>Use the precaria</strong> while you wait, and renew it online if you need to.</li>
</ol>

<h2>CUIL or CUIT?</h2>
<div class="answer"><p><strong>CUIL</strong> if someone will employ you. <strong>CUIT</strong> if you will invoice. If you have residency in process but no DNI yet, there are provisional versions of both. Tourists can’t get a CUIL.</p></div>
<p>If you work for yourself you will hear <strong>monotributo</strong>: the simple tax regime for small independents, one payment a month. Ask an accountant (<em>un contador, una contadora</em>) which category is yours. Almost every Argentine has one.</p>

<h2>The words of every office</h2>
${glossary([
  ['el trámite', 'any official procedure. You will use this word every day'],
  ['el turno', 'an appointment; also your number in the queue'],
  ['la partida de nacimiento', 'the birth certificate'],
  ['los antecedentes penales', 'the criminal record'],
  ['la apostilla', 'the apostille: the stamp that makes your paper valid abroad'],
  ['el traductor público / la traductora pública', 'the official translator'],
  ['el domicilio', 'your address'],
  ['el expediente', 'your file, and its number'],
  ['la prórroga', 'an extension, for example of your tourist stay'],
  ['el vencimiento', 'the expiry date; “se me vence” = it’s about to expire'],
  ['la fotocopia', 'a photocopy. Bring two'],
])}

<h2>What do I say at the desk?</h2>
${phrases([
  ['Buen día, tengo turno a las nueve y media.', 'Good morning, I have an appointment at half past nine.'],
  ['Vengo a hacer el trámite de la residencia.', 'I’m here for my residency.'],
  ['¿Me falta algo?', 'Am I missing anything?'],
  ['¿Esto lo tengo que traer traducido?', 'Do I have to bring this translated?'],
  ['¿Cuánto tarda más o menos?', 'How long does it take, more or less?'],
  ['Se me vence la precaria la semana que viene.', 'My precaria expires next week.'],
  ['¿Me lo podés anotar?', 'Can you write it down for me?'],
  ['¿Me das una constancia?', 'Can you give me written proof?'],
])}
<p class="note">You will hear <strong>“te falta un papel”</strong> (you’re missing a paper). Everyone hears it. Don’t get angry: ask exactly which one, ask them to write it, and come back.</p>

<h2>Common questions</h2>
`,
  },

  // ------------------------------------------------------------------ money
  {
    slug: 'how-to-pay-in-argentina',
    title: 'How to Pay in Argentina: Cash, Cards, Dollars and What to Say (2026)',
    h1: 'How to pay in Argentina',
    description: 'Cards or cash in Argentina today, what happened to the blue dollar, paying the bus, tipping, and the money Spanish you’ll hear: luca, palo, alias, cuotas.',
    crumb: 'How to pay',
    card: 'Cards, cash, the bus, tips, and what a luca is',
    cta: 'Understand the price the first time',
    sources: [
      ['Dollar rates on 30 November 2026 (Ámbito, in Spanish)', 'https://www.ambito.com/finanzas/dolar-hoy-cuanto-cerro-este-lunes-30-noviembre-n6350904'],
      ['End of most currency limits for individuals (Beccar Varela, in Spanish)', 'https://beccarvarela.com/novedades/comunicacion-a-8226-flexibilizacion-del-regimen-cambiario/'],
      ['Paying the bus by card in the City of Buenos Aires', 'https://www.argentina.gob.ar/noticias/ya-podes-pagar-el-colectivo-como-quieras-en-todas-las-lineas-de-jurisdiccion-de-la-ciudad'],
      ['Tipping by card or QR, official guide (PDF, in Spanish)', 'https://argentina.gob.ar/sites/default/files/propina_electronica.pdf'],
      ['Visa: exchange rate for foreign cards', 'https://www.visa.com.ar/soporte/consumidores/viajes/tipo-de-cambio-english.html'],
      ['Mercado Pago for foreigners (Jonatan Almeira, November 2026, in Spanish)', 'https://www.jonatanalmeira.com/mercado-pago-argentina-para-extranjeros-todo-lo-que-debes-saber/'],
    ],
    faq: [
      ['Should I use cash or card in Argentina?', 'Both. Cards are accepted in most shops and restaurants in the cities. Keep some pesos for kiosks, tips, markets, small towns and places that give a discount for cash.'],
      ['Is the blue dollar still worth it in Argentina?', 'Much less than before. On 30 November 2026 the blue dollar sold at 1,680 pesos and the official one at 1,630, about 3% of difference. A few years ago the gap was huge. Check the day\'s rates.'],
      ['Can a foreigner use Mercado Pago in Argentina?', 'A guide from November 2026 says you need an Argentine DNI (the one for foreigners works) and that a passport alone usually isn\'t enough. We couldn\'t confirm it on Mercado Pago\'s own help page.'],
      ['How do you pay for the bus in Buenos Aires?', 'With a SUBE card, or with a contactless bank card or phone on the subte and on the bus lines that run only inside the city. Most trains, and many lines of Greater Buenos Aires, are SUBE only.'],
      ['How much do you tip in Argentina?', 'In restaurants around 10% is the custom, and it is voluntary. In taxis people just round up. Since 2024 the law lets places add the tip to a card payment, but many still expect cash.'],
      ['What is a luca in Argentina?', 'A luca is one thousand pesos. "Diez lucas" is ten thousand. A "palo" is a million.'],
    ],
    body: `
<p class="lede">Half of what you read about money in Argentina is from a different Argentina. The rules changed in 2025. This is how people pay now, and how they talk about it.</p>
<p class="note">Checked on 30 November 2026. Rates move every day, so use the numbers here only to understand the idea.</p>

<h2>Cash or card?</h2>
<div class="answer"><p><strong>Card for most things, some pesos always.</strong> Cards work in most city shops and restaurants. Cash is for kiosks, markets, tips, small towns, and for the <strong>descuento en efectivo</strong> (cash discount) that many places give.</p></div>

<h2>What happened to the blue dollar?</h2>
<div class="answer"><p>It still exists, but the big difference is gone. Most limits for residents ended in April 2025. On 30 November 2026 the blue dollar was only about <strong>3%</strong> over the official price.</p></div>
<div class="table"><table>
  <thead><tr><th>Dollar</th><th>Pesos, 30 Nov 2026</th><th>What it is</th></tr></thead>
  <tbody>
    <tr><td class="vos">oficial</td><td>1,630</td><td>the national bank’s selling price</td></tr>
    <tr><td class="vos">MEP</td><td>about 1,650</td><td>the price through bonds, legal</td></tr>
    <tr><td class="vos">blue</td><td>1,680</td><td>the street price, informal</td></tr>
  </tbody>
</table></div>
<p>Visa has had a special rate for foreign cards, close to the MEP, but we couldn’t confirm today’s rate. With such a small gap, the fee of <em>your</em> bank matters more. Look at that first.</p>

<h2>How do people pay each other?</h2>
<p>By transfer, all day long. A coffee between friends, the plumber, the football court. You give your <strong>alias</strong> (a nickname for your account, like “gato.mate.luna”) and the money arrives at once. You will also see QR codes everywhere.</p>
<p>To open a local account or a wallet like Mercado Pago, expect to need a <a href="/dni-cuil-cuit-argentina">DNI</a>. Until then: card and cash.</p>

<h2>How do I pay the bus and the subte?</h2>
<p>In the City of Buenos Aires you can pay the <a href="/slang/subte">subte</a> and the city’s own <a href="/slang/colectivo">colectivo</a> lines with a contactless card or your phone. For most trains, and for many lines in Greater Buenos Aires, you need a <a href="/slang/sube">SUBE</a>. Get one anyway.</p>

<h2>Do I tip?</h2>
<p>Around <strong>10%</strong> in restaurants is the custom. It is always voluntary. The law lets you add it to a card payment, but in many places it doesn’t happen: keep some cash. <em>Cubierto</em> on the bill is a charge for bread and service of the table, not the tip.</p>

<h2>The money words you’ll hear</h2>
${glossary([
  ['plata', 'money, the normal word (nobody says dinero at the table)'],
  ['guita', 'money, slang'],
  ['una luca', '1,000 pesos. “Veinte lucas” = 20,000'],
  ['un palo', 'one million pesos'],
  ['un palo verde', 'one million dollars'],
  ['un mango', 'one peso. “No tengo un mango” = I’m broke'],
  ['efectivo', 'cash'],
  ['el vuelto', 'the change you get back'],
  ['en cuotas', 'in monthly payments'],
  ['una seña', 'a deposit to reserve something'],
  ['la cueva', 'the informal place that changes dollars'],
  ['garpar', 'to pay, slang'],
])}

<h2>What do I say when I pay?</h2>
${phrases([
  ['¿Me cobrás?', 'Can I pay?'],
  ['¿Me traés la cuenta?', 'Can you bring me the bill?'],
  ['¿Hay descuento en efectivo?', 'Is there a discount for cash?'],
  ['¿Aceptás tarjeta de afuera?', 'Do you take foreign cards?'],
  ['¿Me pasás el alias?', 'Can you send me your alias?'],
  ['Ya te transferí.', 'I’ve sent you the money.'],
  ['¿Tenés cambio de veinte mil?', 'Do you have change for twenty thousand?'],
  ['Quedate con el vuelto.', 'Keep the change.'],
])}
<p>And the cashier will ask you:</p>
${phrases([
  ['¿Efectivo, débito o crédito?', 'Cash, debit or credit?'],
  ['¿En una o en cuotas?', 'One payment or several?'],
  ['¿Me mostrás el documento?', 'Can you show me your ID?'],
])}

<h2>Common questions</h2>
`,
  },

  // ------------------------------------------------------------------ culture shock
  {
    slug: 'argentina-culture-shock',
    title: 'Argentina Culture Shock: 15 Things That Surprise New Arrivals',
    h1: 'Argentina culture shock: 15 things that surprise people',
    description: 'Dinner at ten, kisses for everyone, nicknames, strikes, mate rules and “ahora te llamo”: the culture shocks of moving to Argentina and how to handle each one.',
    crumb: 'Culture shock',
    card: '15 surprises, and what to do about each one',
    cta: 'Learn the culture with the language',
    faq: [
      ['What is the biggest culture shock in Argentina?', 'For most people, the schedule and the closeness: dinner at nine or ten, parties that start after midnight, a kiss for everyone, and personal questions from people you just met.'],
      ['What time do Argentines eat dinner?', 'Usually between nine and ten at night, often later at the weekend. Many people have a merienda (coffee or mate with something sweet) around five or six.'],
      ['What should you not do in Argentina?', 'Don\'t arrive on the dot for dinner at someone\'s home, don\'t say "gracias" after a mate if you want another one, don\'t use tú, and don\'t start with jokes about the Falklands, which Argentines call Malvinas.'],
      ['Are Argentines friendly to foreigners?', 'Most people are warm and curious, and very happy when a foreigner tries their Spanish. They will also ask you why you came, how much you pay for rent and what you think of Argentina.'],
      ['Is it rude to call someone gordo or flaco in Argentina?', 'Between friends and couples, nicknames about looks (gordo, flaco, negro) are often affection. But it depends on the people and the tone, so let Argentines use them and don\'t start yourself.'],
    ],
    body: `
<p class="lede">Nobody has culture shock because of tango. It is the small things: the hour of dinner, the kiss from a stranger, the friend who says “I’ll call you now” and calls on Thursday. Here are fifteen, with what to do.</p>

<h2>Time</h2>
<h3>1. Dinner is at nine or ten</h3>
<p>At seven, most restaurant kitchens are still closed. Do as they do: a <strong>merienda</strong> around five or six, with mate or coffee and <a href="/slang/factura">facturas</a>.</p>
<h3>2. The night starts at one</h3>
<p>First the <a href="/slang/previa">previa</a> at someone’s home, then the <a href="/slang/boliche">boliche</a>, which is empty before two. Take a nap. It’s normal.</p>
<h3>3. Nine means half past nine</h3>
<p>For social plans. For the doctor, work and offices, be on time.</p>
<h3>4. “Ahora” is not now</h3>
<p><em>Ahora te llamo</em> can be in ten minutes or tonight. <em>Ya</em> is closer to now. <em>Mañana sin falta</em>, usually, is not tomorrow.</p>

<h2>People</h2>
<h3>5. A kiss for everyone</h3>
<p>One, on the right cheek, men included. <a href="/how-to-greet-in-argentina">Who, when and how</a>.</p>
<h3>6. Very personal questions</h3>
<p>“How much do you pay for rent?” “Why don’t you have children?” It is interest, not an interview. You can answer with a joke: <em>¡Uy, es una larga historia!</em></p>
<h3>7. Nicknames about your body</h3>
<p>Between people who are close, <em>gordo</em>, <a href="/slang/flaco">flaco</a> or <em>negro</em> are often tender. Let others say them; don’t be the one who starts.</p>
<h3>8. Friends insult each other with love</h3>
<p><a href="/slang/boludo">Boludo</a> can be “dude” or “idiot”. The tone decides. If they are smiling, you are in.</p>
<h3>9. Everyone interrupts</h3>
<p>In a group, talking over someone means you are interested. If you wait for a silence, you will never speak.</p>

<h2>Food</h2>
<h3>10. Mate has rules</h3>
<p>One person serves. You drink it all and give it back. Don’t move the straw. Say “gracias” only when you don’t want more. Yes, everybody uses the same straw.</p>
<h3>11. Sobremesa</h3>
<p>After eating, nobody gets up. The talk is the second half of the meal. And in a restaurant, the bill doesn’t come until you ask: <em>¿Me traés la cuenta?</em></p>
<h3>12. Breakfast is small and sweet</h3>
<p>Coffee and two <a href="/slang/medialuna">medialunas</a>. The meat comes later, and lasts five hours: that is the <a href="/slang/asado">asado</a>.</p>

<h2>The system</h2>
<h3>13. Prices move</h3>
<p>A menu with a sticker on top of a sticker is normal. People talk about the dollar like others talk about the weather. <a href="/how-to-pay-in-argentina">How to pay now</a>.</p>
<h3>14. Strikes and marches</h3>
<p>A <a href="/slang/paro">paro</a> can stop the subte, the planes or the schools, and a <a href="/slang/marcha">marcha</a> can close the center. Check in the morning and have a plan B.</p>
<h3>15. You can always ask a person</h3>
<p>The website says no, but the person at the desk says “dejame ver”. Be warm, explain your story, and ask for a hand. In Argentina a good chat solves what a form can’t.</p>

<h2>Phrases that save you</h2>
${phrases([
  ['¿A qué hora en serio?', 'What time, really?'],
  ['No quiero más mate, gracias.', 'No more mate for me, thanks.'],
  ['¿Es joda?', 'Are you kidding?'],
  ['Me estás cargando.', 'You’re pulling my leg.'],
  ['¿Me das una mano con esto?', 'Can you give me a hand with this?'],
  ['Qué quilombo.', 'What a mess.'],
])}

<h2>How long does it last?</h2>
<p>The first month everything is charming. In the second or third, the same things annoy you. Then, one day, someone says dinner at eight and you think: so early? A big part of that change is language: when you understand the joke, it stops being strange. Start with <a href="/argentine-slang">the 50 words people say every day</a>.</p>

<h2>Common questions</h2>
`,
  },
];
