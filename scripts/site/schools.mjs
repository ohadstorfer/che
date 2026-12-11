// "Spanish courses in Argentina" pages: choosing a school, prices, what one or two
// weeks give you, and how to prepare. Same rules as guides.mjs (plain English, vos,
// no other learning apps named). Nobody pays to be here and we haven't taken these
// courses: say so, never rank, only print what a school publishes about itself.
// Never print Posta's own price on the site (the owner's rule, 2026-11-30).
// Every price was read on 2026-11-30 on the school's own site. Re-check before touching.
import { phrases, glossary } from './moving-language.mjs';

export const SCHOOLS_PUBLISHED = '2026-11-30';

// The order of the cards. The first one is the hub.
export const SCHOOLS_ORDER = [
  'spanish-schools-in-buenos-aires',
  'cost-of-spanish-classes-in-buenos-aires',
  'how-much-spanish-can-you-learn-in-two-weeks',
  'prepare-for-a-spanish-course-in-argentina',
];

const CERVANTES = ['Instituto Cervantes: accredited schools outside Spain', 'https://acreditacion.cervantes.es/centros_mundo.htm'];
const ACADEMIA = ['Academia Buenos Aires: intensive group course', 'https://www.academiabuenosaires.com/course/intensive-group-spanish/'];
const EXPANISH = ['Expanish Buenos Aires: intensive courses', 'https://expanish.com/school-buenos-aires/group-spanish-classes-buenos-aires/'];
const IBERO = ['Íbero Spanish School: 2026 and 2027 prices', 'https://www.iberospanish.com/prices/'];
const WANDERLUST = ['Wanderlust Spanish: courses and prices', 'https://wanderlustspanish.com/'];
const VOS = ['VOS Buenos Aires: courses and prices', 'https://vosbuenosaires.com/'];
const VERBUM = ['Verbum: prices', 'https://verbum.biz/prices/'];
const INTERBA = ['InterBA: prices', 'https://www.interba.com.ar/'];
const UBA = ['Universidad de Buenos Aires, Laboratorio de Idiomas: Spanish fees', 'https://idiomas.filo.uba.ar/es/aranceles-de-espanol-taxas-de-espanholspanish-fees'];
const CAMBRIDGE = ['Cambridge English: guided learning hours by level', 'https://support.cambridgeenglish.org/hc/en-gb/articles/202838506-Guided-learning-hours'];
const STATE = ['US Department of State: foreign language training', 'https://www.state.gov/national-foreign-affairs-training-center/foreign-language-training'];

const DISCLOSURE = `<p class="note">We make Posta, an app for Argentine Spanish, so we are not neutral about practice. We are neutral about schools: none of them pays us, we haven’t taken their courses, and this is not a ranking. The details come from each school’s own site on 30 November 2026.</p>`;

export const schools = [
  // ------------------------------------------------------------------ hub
  {
    slug: 'spanish-schools-in-buenos-aires',
    title: 'Spanish Schools in Buenos Aires: How to Choose (2026)',
    h1: 'Spanish schools in Buenos Aires: how to choose one',
    description: 'Seven Spanish schools in Buenos Aires compared by price, hours, class size and accreditation, with the questions to ask before you book a course.',
    crumb: 'Spanish schools in Buenos Aires',
    card: 'Seven schools side by side, and what to ask',
    cta: 'Don’t spend your first class on “hola”',
    sources: [CERVANTES, ACADEMIA, EXPANISH, IBERO, WANDERLUST, VOS, VERBUM, INTERBA, UBA],
    faq: [
      ['What is the best Spanish school in Buenos Aires?', 'There isn\'t one best school for everyone. For official accreditation, the Instituto Cervantes lists two in the city: Academia Buenos Aires and Expanish. For small groups, Verbum publishes 2 to 3 students, Íbero and Wanderlust a maximum of 6. For a low weekly price, compare Íbero, VOS and Wanderlust.'],
      ['How much does a Spanish course in Buenos Aires cost?', 'A 20-hour group week costs about 225 to 275 US dollars at the schools we checked that publish prices in dollars, and 250 euros at Expanish. Private lessons cost about 30 to 36 US dollars an hour.'],
      ['Which Spanish schools in Buenos Aires are accredited by the Instituto Cervantes?', 'On 30 November 2026 its public list showed two in Buenos Aires: Academia Buenos Aires and Expanish Buenos Aires. It also listed Intercultural in Mendoza and Set Idiomas in Córdoba.'],
      ['Do schools in Buenos Aires teach vos?', 'It is the normal form in the city, so you will hear it from your teachers. Textbooks are a different matter, above all international ones. Ask the school: "Do you teach vos from the first class?"'],
      ['Can I start a Spanish course in Buenos Aires any week?', 'Usually yes. Several schools start group courses every Monday. Complete beginners should ask if their level starts that week.'],
      ['Are online classes with a school a good alternative?', 'They are good for grammar and conversation from home. You lose the part that makes Buenos Aires special: using it at lunch an hour later.'],
    ],
    body: `
<p class="lede">A course in Buenos Aires can be the best two weeks of your Spanish. It can also be two weeks of “me llamo” in a room of sixteen people. Here is what each school publishes about itself, and what to ask before you pay.</p>
${DISCLOSURE}

<h2>Which Spanish school in Buenos Aires should I choose?</h2>
<div class="answer"><p>Choose by what you want most. <strong>Accreditation:</strong> Academia Buenos Aires or Expanish. <strong>Very small groups:</strong> Verbum (2–3), Íbero or Wanderlust (6). <strong>A lower weekly price:</strong> Íbero, VOS or Wanderlust. <strong>A few hours a week:</strong> Wanderlust or Verbum. <strong>A slower university course:</strong> the UBA.</p></div>

<h2>Seven schools, side by side</h2>
<div class="table"><table>
  <thead><tr><th>School</th><th>Group course, one week</th><th>Group size</th></tr></thead>
  <tbody>
    <tr><td><a href="https://www.academiabuenosaires.com/" rel="noopener">Academia Buenos Aires</a></td><td>20 hours, US$275 + US$50 for the book (once)</td><td>Up to 8</td></tr>
    <tr><td><a href="https://expanish.com/school-buenos-aires/" rel="noopener">Expanish</a></td><td>20 lessons of 50 minutes, €250</td><td>12 on average, up to 16</td></tr>
    <tr><td><a href="https://www.iberospanish.com/" rel="noopener">Íbero</a></td><td>20 hours, US$225 (US$185 in 2027), materials included</td><td>Up to 6 (2027)</td></tr>
    <tr><td><a href="https://wanderlustspanish.com/" rel="noopener">Wanderlust Spanish</a></td><td>6 hours from US$109, 10 hours from US$149, 20 hours from US$239</td><td>Up to 6</td></tr>
    <tr><td><a href="https://vosbuenosaires.com/" rel="noopener">VOS Buenos Aires</a></td><td>20 hours, from US$225</td><td>Up to 8</td></tr>
    <tr><td><a href="https://verbum.biz/" rel="noopener">Verbum</a></td><td>6 hours, US$140, materials included</td><td>2–3</td></tr>
    <tr><td><a href="https://www.interba.com.ar/" rel="noopener">InterBA</a></td><td>15 hours, US$370</td><td>Ask them</td></tr>
  </tbody>
</table></div>
<p>The order is not a ranking. Prices change with the length of your stay, and schools often have offers: on the day we looked, Expanish was advertising 20% off. There are other schools in the city. These are the ones whose prices we could read on their own site.</p>

<h2>What is each one good for?</h2>
<h3>Academia Buenos Aires</h3>
<p>Near Plaza de Mayo, in the old center. Accredited by the Instituto Cervantes, with its own textbooks and two or three activities a week. A good first call if you want a structured course.</p>
<h3>Expanish</h3>
<p>The largest groups published in this list, and a lot of company: shared areas, free activities every week, and options of 20, 24 or 30 lessons. Also on the Cervantes list. Good if you are traveling alone and want to meet people.</p>
<h3>Íbero</h3>
<p>Downtown, in an old building called Palacio Piedras, with rooms in the same building. Classes are from 10 to 2. One detail from its site: group classes that fall on a public holiday are not moved to another day, you get activities to do alone instead.</p>
<h3>Wanderlust Spanish</h3>
<p>In Palermo. The widest choice of hours, from 6 to 30 a week, plus a monthly plan for people who work remotely. Good if you don’t want school every morning.</p>
<h3>VOS Buenos Aires</h3>
<p>Two group rhythms: 20 hours in the mornings, or 9 hours in three afternoons. It also organizes wine tastings, football matches and asados.</p>
<h3>Verbum</h3>
<p>Two or three people in a group, six hours a week, or private lessons. The closest thing to a tutor with a classmate. It also prepares DELE, SIELE and CELU exams.</p>
<h3>InterBA</h3>
<p>In Recoleta. Fifteen hours a week in a group, and courses that mix Spanish with something else, like sport or volunteering.</p>
<h3>The University of Buenos Aires (UBA)</h3>
<p>Its Laboratorio de Idiomas teaches Spanish to foreigners in courses that last weeks, not days. It suits people who are staying for months. Fees depend on who you are, so read its own page.</p>

<h2>Is accreditation important?</h2>
<div class="answer"><p>It is a useful check, not a guarantee that you will like the class. The <strong>Instituto Cervantes</strong> keeps a public list. On 30 November 2026 it showed two schools in Buenos Aires: <strong>Academia Buenos Aires and Expanish</strong>.</p></div>
<p>Some articles say there is only one. The list is online and takes a minute to check, also if a school shows you the logo. Outside the capital it showed Intercultural in Mendoza and Set Idiomas in Córdoba.</p>

<h2>8 questions to ask before you pay</h2>
<ol>
  <li><strong>How many people will be in my group that week?</strong> Not the maximum: the real number.</li>
  <li><strong>What if I am the only one at my level?</strong> Some schools then give you fewer hours, but private.</li>
  <li><strong>Are there public holidays in my week?</strong> Argentina has many. Ask if the class is moved, replaced or lost.</li>
  <li><strong>How long is an “hour”?</strong> Fifty minutes, fifty-five or sixty. In twenty classes it adds up.</li>
  <li><strong>Is the book included? Is there a registration fee?</strong></li>
  <li><strong>Do you teach vos from the first class?</strong></li>
  <li><strong>Can I change level on Tuesday</strong> if Monday was too easy or too hard?</li>
  <li><strong>What happens if I have to cancel?</strong></li>
</ol>
<p>You can write to them in Spanish. It is good practice and they are the most patient readers you will find:</p>
${phrases([
  ['Hola, quiero hacer un curso de dos semanas en marzo.', 'Hi, I want to take a two-week course in March.'],
  ['¿Cuántas personas hay en el grupo?', 'How many people are in the group?'],
  ['¿El libro está incluido?', 'Is the book included?'],
  ['¿Qué pasa si hay un feriado?', 'What happens if there is a public holiday?'],
])}

<h2>Group, private, or both?</h2>
<div class="table"><table>
  <thead><tr><th>If you…</th><th>Choose</th></tr></thead>
  <tbody>
    <tr><td>Travel alone and want to meet people</td><td>A group, in a bigger school</td></tr>
    <tr><td>Understand more than you can say</td><td>Private lessons, or a group of 2–4</td></tr>
    <tr><td>Have only one week</td><td>A group in the morning plus a few private hours</td></tr>
    <tr><td>Work during the day</td><td>6 to 10 hours a week, for longer</td></tr>
    <tr><td>Start from zero</td><td>A month of practice at home first, then a group</td></tr>
  </tbody>
</table></div>

<h2>What a school can’t do for you</h2>
<p>A teacher corrects you, makes you speak, and answers “but why?”. No app replaces that. What a school can’t do is repeat a word with you on the plane, or three weeks later when you are forgetting it.</p>
<p>That is the part to do on your own: <strong>before</strong>, so you don’t pay for class hours to learn greetings and numbers; <strong>during</strong>, ten minutes in the evening so the morning stays; and <strong>after</strong>, so you don’t lose it. Posta is made for that, with vos and the words you will hear in the street.</p>
<p>Start here: <a href="/prepare-for-a-spanish-course-in-argentina">the 30-day plan before your course</a>.</p>

<h2>Before you book</h2>
<!--GRID-->

<h2>Spanish courses in other cities</h2>
<p>Buenos Aires has the most schools. <strong>Mendoza</strong> and <strong>Córdoba</strong> have schools on the Cervantes list and fewer foreigners, so you use your Spanish more. English is also less common in the smaller cities: see <a href="/do-they-speak-english-in-argentina">where people speak English in Argentina</a>.</p>

<h2>Common questions</h2>
`,
  },

  // ------------------------------------------------------------------ cost
  {
    slug: 'cost-of-spanish-classes-in-buenos-aires',
    title: 'How Much Do Spanish Classes Cost in Buenos Aires? (2026)',
    h1: 'How much do Spanish classes cost in Buenos Aires?',
    description: 'Real 2026 prices for Spanish classes in Buenos Aires: group weeks, private lessons, the UBA and free practice, plus what the price leaves out.',
    crumb: 'What classes cost',
    card: 'Groups, private lessons, the UBA and free options',
    cta: 'Keep the hours for what only a teacher can do',
    sources: [ACADEMIA, EXPANISH, IBERO, WANDERLUST, VOS, VERBUM, INTERBA, UBA,
      ['UBA Spanish prices, reported October 2026 (Expats Argentina, in Spanish)', 'https://expatsargentina.com/es/learn-spanish/'],
      ['Centros de Idiomas Buenos Aires (city government)', 'https://buenosaires.gob.ar/educacion/cursos-extracurriculares-de-lenguas/centros-de-idiomas-buenos-aires'],
      ['Mundo Lingo: free language meetups', 'https://mundolingo.org/'],
    ],
    faq: [
      ['How much is one week of Spanish classes in Buenos Aires?', 'About 225 to 275 US dollars for 20 hours in a group, at the schools we checked in November 2026 that publish prices in dollars. Fewer hours cost less: 6 hours a week start at about 109 dollars.'],
      ['How much does a private Spanish teacher cost in Buenos Aires?', 'Schools publish about 30 to 36 US dollars an hour, a little less in packs of ten. Independent teachers set their own price and can be cheaper.'],
      ['Are there free Spanish classes in Buenos Aires?', 'We didn\'t find a free intensive course open to every visitor. Some of the city\'s public language centers teach Spanish to foreigners, so ask them about places and conditions. For free conversation, there are language exchange meetups every week.'],
      ['Is it cheaper to pay in pesos or dollars?', 'Schools for foreigners usually publish prices in dollars or euros. Ask what they accept and if there is a discount for cash: Verbum, for example, publishes 10% off.'],
      ['Is a Spanish course in Buenos Aires worth the money?', 'Yes, if you arrive with the basics and speak outside class. If you arrive at zero, part of the money goes to things you can learn at home for much less.'],
    ],
    body: `
<p class="lede">Here are the prices schools published on 30 November 2026, what they leave out, and how to get more from the same money.</p>
${DISCLOSURE}

<h2>How much is a week of Spanish classes?</h2>
<div class="answer"><p>For 20 hours a week in a group, count on <strong>US$225 to US$275</strong>. Private lessons are <strong>US$30 to US$36 an hour</strong>. A slow rhythm of 6 hours a week starts at <strong>US$109</strong>.</p></div>
<div class="table"><table>
  <thead><tr><th>What you buy</th><th>School</th><th>Price</th></tr></thead>
  <tbody>
    <tr><td>6 hours a week, group</td><td>Wanderlust</td><td>from US$109</td></tr>
    <tr><td>6 hours a week, 2–3 students</td><td>Verbum</td><td>US$140</td></tr>
    <tr><td>10 hours a week, group</td><td>Wanderlust</td><td>from US$149</td></tr>
    <tr><td>15 hours a week, group</td><td>InterBA</td><td>US$370</td></tr>
    <tr><td>20 hours a week, group</td><td>Íbero</td><td>US$225 (2027: US$185)</td></tr>
    <tr><td>20 hours a week, group</td><td>VOS</td><td>from US$225</td></tr>
    <tr><td>20 hours a week, group</td><td>Wanderlust</td><td>from US$239</td></tr>
    <tr><td>20 hours a week, group</td><td>Academia Buenos Aires</td><td>US$275 + US$50 book</td></tr>
    <tr><td>20 lessons of 50 min, group</td><td>Expanish</td><td>€250</td></tr>
    <tr><td>20 group + 10 private hours</td><td>Íbero</td><td>US$550 (2027: US$500)</td></tr>
    <tr><td>20 group + 10 private lessons</td><td>Expanish</td><td>€745</td></tr>
    <tr><td>1 private hour</td><td>Wanderlust</td><td>US$30</td></tr>
    <tr><td>1 private hour</td><td>InterBA</td><td>US$35</td></tr>
    <tr><td>1 private hour</td><td>Academia Buenos Aires, Verbum</td><td>US$36</td></tr>
  </tbody>
</table></div>
<p>Longer courses usually cost less per week. Check the school’s page for your dates.</p>

<h2>What does the price leave out?</h2>
<ul class="check">
  <li><strong>The book.</strong> Sometimes included, sometimes not.</li>
  <li><strong>A registration fee,</strong> at some schools.</li>
  <li><strong>The length of the hour.</strong> Twenty lessons of 50 minutes are less than 17 hours.</li>
  <li><strong>Public holidays.</strong> Ask if you lose the class.</li>
  <li><strong>Bank costs,</strong> if you pay from abroad.</li>
  <li><strong>The flat.</strong> Some schools sell packages. Íbero’s 2027 price for four weeks of group classes with a shared room is US$1,260.</li>
</ul>

<h2>What about the University of Buenos Aires?</h2>
<p>The UBA’s Laboratorio de Idiomas teaches Spanish to foreigners over several weeks. An expat guide reported in October 2026 that a two-month level cost <strong>652,895 pesos</strong> for foreigners taking a course there for the first time, about 400 US dollars at the official rate of late November. We couldn’t open the university’s own fee page that day, so confirm it there. Former students and UBA students have lower fees.</p>

<h2>Are there free Spanish classes in Buenos Aires?</h2>
<div class="answer"><p>We didn’t find a free <strong>intensive</strong> course for any visitor. There is free <strong>practice</strong>: language exchanges, cultural centers, and Argentines who like to talk.</p></div>
<ul>
  <li><strong>Language exchanges.</strong> Mundo Lingo, which started in Buenos Aires in 2011, runs free weekly meetups. Half the night will be in English, so you have to push.</li>
  <li><strong>The city’s language centers (CIBA).</strong> Some sites teach Spanish to foreigners. Ask who can join and what it costs.</li>
  <li><strong>Workshops in Spanish.</strong> A pottery or folklore class is also a Spanish class, and people will repeat things for you. <a href="/how-to-make-friends-in-buenos-aires">More places to meet people</a>.</li>
</ul>

<h2>How can I spend less and learn more?</h2>
<ol>
  <li><strong>Arrive with the basics.</strong> If you already have greetings, numbers, vos and the present, you start in a higher group. That can save you several class hours.</li>
  <li><strong>Buy fewer hours for more weeks.</strong> Ten hours a week for a month often sticks better than forty hours in two weeks.</li>
  <li><strong>Use private hours for speaking,</strong> not for exercises you can do alone.</li>
  <li><strong>Review every evening.</strong> You already paid for those words. Don’t lose them.</li>
  <li><strong>Keep going after.</strong> Without practice, a lot of it is gone in a month.</li>
</ol>
<p>Daily practice is the cheap part, and the one you can do anywhere. An app like Posta doesn’t replace the teacher. It makes the teacher’s hours worth more. <a href="/prepare-for-a-spanish-course-in-argentina">The 30-day plan before your course</a>.</p>

<h2>The words on the price page</h2>
${glossary([
  ['arancel', 'fee'],
  ['matrícula / inscripción', 'registration (and its fee)'],
  ['cursada', 'the course: its days and times'],
  ['curso intensivo', 'intensive course'],
  ['clase particular', 'private lesson'],
  ['cupo', 'place in the group: “quedan dos cupos”, two places left'],
  ['feriado', 'public holiday'],
  ['en efectivo', 'in cash'],
])}
${phrases([
  ['¿Cuánto sale el curso?', 'How much is the course?'],
  ['¿Hay descuento en efectivo?', 'Is there a discount for cash?'],
  ['¿Quedan cupos para el lunes?', 'Are there places left for Monday?'],
])}

<h2>Common questions</h2>
`,
  },

  // ------------------------------------------------------------------ two weeks
  {
    slug: 'how-much-spanish-can-you-learn-in-two-weeks',
    title: 'How Much Spanish Can You Learn in 1 or 2 Weeks?',
    h1: 'How much Spanish can you learn in one or two weeks?',
    description: 'What one or two weeks of Spanish classes really give you, starting from zero or with the basics, with the hours behind it and how to get more from a course.',
    crumb: 'One or two weeks: what you get',
    card: 'What you can really expect, from zero or with a base',
    cta: 'Make your two weeks count for more',
    sources: [CAMBRIDGE, STATE, ACADEMIA],
    faq: [
      ['How much Spanish can you learn in 2 weeks?', 'With 20 hours of class a week, a beginner can introduce themselves, order, ask simple questions and understand slow answers. It is about 40 hours, less than half of a full A1 level. Someone who arrives with the basics can start holding short conversations.'],
      ['How much Spanish can you learn in a week?', 'In 20 hours from zero: greetings, numbers, the present of common verbs and set phrases for food, transport and shops. You will speak in short, prepared sentences.'],
      ['Can you become fluent in Spanish in 2 weeks?', 'No. The US State Department plans about 30 weeks of full-time study for its diplomats to reach a professional level in Spanish.'],
      ['Is one week of Spanish classes worth it?', 'Yes, if you go with the basics and use the week to speak. From zero, one week gives you a good start and a nice group, but you may forget most of it without practice afterwards.'],
      ['Is immersion in Argentina good for beginners?', 'Argentines are warm and patient, so you will speak a lot. The accent is harder at first: the "sh" sound, vos and fast speech. A few weeks of listening to it before you travel help a lot.'],
    ],
    body: `
<p class="lede">You have one or two weeks, a school, and a city full of people to talk to. What will you be able to say at the end? It depends less on the school than on where you start.</p>

<h2>How much Spanish can you learn in two weeks?</h2>
<div class="answer"><p>About <strong>40 hours of class</strong>. From zero, that takes you to <strong>simple, prepared sentences</strong>. With the basics already learned, it can take you to <strong>short real conversations</strong>. It does not make you fluent.</p></div>

<h2>The hours behind it</h2>
<p>Cambridge English gives a general estimate of the guided hours a learner needs, starting from zero. It was made for English, but it is a fair idea for Spanish too.</p>
<div class="table"><table>
  <thead><tr><th>Level</th><th>What it means</th><th>Hours from zero</th></tr></thead>
  <tbody>
    <tr><td class="vos">A1</td><td>Simple sentences about yourself and your day</td><td>90–100</td></tr>
    <tr><td class="vos">A2</td><td>Daily errands, short answers, simple past</td><td>180–200</td></tr>
    <tr><td class="vos">B1</td><td>Travel alone, tell a story, give an opinion</td><td>350–400</td></tr>
  </tbody>
</table></div>
<p>A normal intensive week is 20 hours. So one week is about a fifth of A1, and two weeks less than half. Academia Buenos Aires, a school with 20 years of beginners, says something similar: after two or three weeks you can introduce yourself, ask basic questions and manage simple daily situations.</p>
<p>And fluent? The US State Department plans <strong>about 30 weeks</strong>, full time, for its diplomats to reach a professional level in Spanish.</p>

<h2>One week: from zero, or with a base</h2>
<div class="table"><table>
  <thead><tr><th></th><th>From zero</th><th>With the basics</th></tr></thead>
  <tbody>
    <tr><td><strong>Monday</strong></td><td>Hola, me llamo, soy de…</td><td>You talk about your trip</td></tr>
    <tr><td><strong>Wednesday</strong></td><td>Numbers, ordering a coffee</td><td>You tell what you did yesterday</td></tr>
    <tr><td><strong>Friday</strong></td><td>Short questions, short answers</td><td>You give an opinion and argue a little</td></tr>
    <tr><td><strong>Outside class</strong></td><td>You point and say “eso”</td><td>You talk to the taxi driver</td></tr>
  </tbody>
</table></div>
<p>Same school, same price. What changes is the month before.</p>

<h2>What you can say after two weeks</h2>
<h3>If you started from zero</h3>
${phrases([
  ['Hola, soy Anna. Soy de Escocia.', 'Hi, I’m Anna. I’m from Scotland.'],
  ['¿Me das un café y dos medialunas?', 'Can I have a coffee and two croissants?'],
  ['¿Dónde queda la estación?', 'Where is the station?'],
  ['Quiero este, gracias.', 'I want this one, thanks.'],
])}
<h3>If you arrived with the basics</h3>
${phrases([
  ['Ayer fui a una milonga y bailé re mal.', 'Yesterday I went to a tango night and danced really badly.'],
  ['Me encanta el barrio, pero hay mucho ruido.', 'I love the neighborhood, but it’s very noisy.'],
  ['¿Vos qué harías en mi lugar?', 'What would you do in my place?'],
  ['Antes no entendía nada. Ahora, la mitad.', 'Before, I didn’t understand anything. Now, half.'],
])}

<h2>How to get more from a short course</h2>
<ol>
  <li><strong>Learn the base at home.</strong> Greetings, numbers, vos, the present and 200 common words. Nothing there needs a classroom.</li>
  <li><strong>Train your ear before you land.</strong> On the first day, the accent is what stops people: <em>“shuvia”</em> is lluvia. <a href="/is-argentine-spanish-hard-to-understand">Why it sounds so hard</a>.</li>
  <li><strong>Set one task a day in the street.</strong> Return something, ask for a haircut, complain about the Wi-Fi.</li>
  <li><strong>Don’t spend every break in English.</strong> Your classmates speak English, the waiter doesn’t need to.</li>
  <li><strong>Review ten minutes each evening.</strong> A class gives you more new words in a morning than you can keep.</li>
  <li><strong>Plan the month after.</strong> It decides what you still have at Christmas.</li>
</ol>

<h2>Is it worth it, then?</h2>
<div class="answer"><p><strong>Yes</strong>, if the course is the middle of your plan and not all of it. Practice before, speak during, practice after.</p></div>
<p>The two weeks give you what is hard to get at home: real people, correction, and the courage to speak. The daily practice is what makes it last, and it is the part we make. Posta teaches the Spanish of Argentina from the first lesson, with vos and spoken chats, in a few minutes a day.</p>
<p>Next: <a href="/prepare-for-a-spanish-course-in-argentina">what to learn in the 30 days before</a>, or <a href="/spanish-schools-in-buenos-aires">how to choose the school</a>.</p>

<h2>Common questions</h2>
`,
  },

  // ------------------------------------------------------------------ prepare
  {
    slug: 'prepare-for-a-spanish-course-in-argentina',
    title: 'How to Prepare for a Spanish Course in Argentina: 30-Day Plan',
    h1: 'How to prepare for a Spanish course in Argentina',
    description: 'A 30-day plan for before, during and after a Spanish course in Argentina, so you start in a higher group, speak more in class and keep what you learn.',
    crumb: 'The 30-day plan before a course',
    card: 'Fifteen minutes a day, so you start in a higher group',
    cta: 'Start your 30 days today',
    sources: [],
    faq: [
      ['Should I learn some Spanish before a course in Argentina?', 'Yes. Even 30 days of 15 minutes means you arrive with greetings, numbers, vos and the present. You can join a higher group, and you use class time to speak.'],
      ['What should I learn before a Spanish immersion course?', 'In this order: the sounds, greetings, numbers, the present with vos, food and transport, then the simple past. Add the phrases that help you in class, like "¿cómo se dice?" and "¿me lo repetís?".'],
      ['What if I learned Spanish with tú?', 'Keep what you know. Change the present (tenés, querés, podés), the commands (vení, decime) and the pronunciation of ll and y. It takes a couple of weeks of practice. Your teachers will understand tú in the meantime.'],
      ['Can I use an app during the course?', 'Yes, for review. Ten minutes in the evening with the words of the day is enough. Keep the rest of the time for people.'],
      ['How do I keep my Spanish after the course?', 'Practice a little every day in the first month, which is when you forget the most. Keep one conversation a week with a person, and the same kind of Spanish you learned there.'],
    ],
    body: `
<p class="lede">The students who get the most from a course in Argentina are not the most talented ones. They are the ones who didn’t start on Monday. Here is a plan of fifteen minutes a day for the month before, and what to do during and after.</p>

<h2>Should I study before the course?</h2>
<div class="answer"><p><strong>Yes.</strong> Thirty days of fifteen minutes are seven and a half hours, more than a third of an intensive week. You learn at home what doesn’t need a teacher, and <strong>you pay the teacher for what does: speaking</strong>.</p></div>

<h2>Week 1: the sounds and the first sentences</h2>
<ul class="check">
  <li>Say <strong>ll</strong> and <strong>y</strong> as “sh”: <em>yo, calle, lluvia, me llamo</em>.</li>
  <li><strong>Vos:</strong> sos, tenés, querés, podés. <a href="/voseo">How vos works</a>.</li>
  <li>Hello and goodbye, <a href="/how-to-greet-in-argentina">the way people do it there</a>.</li>
  <li>Numbers to 100.</li>
</ul>
${phrases([
  ['Hola, me llamo Tom. ¿Vos cómo te llamás?', 'Hi, my name is Tom. What’s yours?'],
  ['¿De dónde sos?', 'Where are you from?'],
  ['Todo bien, ¿y vos?', 'All good, and you?'],
])}

<h2>Week 2: a day in the city</h2>
<ul class="check">
  <li>Food and drinks: <em>un café con leche, dos medialunas, la cuenta</em>.</li>
  <li>Transport: <a href="/slang/colectivo">colectivo</a>, <a href="/slang/subte">subte</a>, <a href="/slang/cuadra">cuadra</a>.</li>
  <li>Numbers in the thousands. Prices in pesos are long. <a href="/how-to-pay-in-argentina">How to pay</a>.</li>
  <li>The present of the ten verbs you use most.</li>
</ul>
${phrases([
  ['¿Me traés la cuenta?', 'Can you bring me the bill?'],
  ['¿A cuántas cuadras queda?', 'How many blocks away is it?'],
  ['Quiero ir a la escuela, en Palermo.', 'I want to go to the school, in Palermo.'],
])}

<h2>Week 3: talk about yourself</h2>
<ul class="check">
  <li>Your work, your family, why you are there. Everyone will ask.</li>
  <li><em>Me gusta, me encanta, no me gusta.</em></li>
  <li>What you are going to do: <em>voy a viajar, vamos a comer</em>.</li>
  <li>The first 25 of <a href="/argentine-slang">the 50 everyday words</a>.</li>
</ul>
${phrases([
  ['Estoy aprendiendo porque mi abuela era argentina.', 'I’m learning because my grandmother was Argentine.'],
  ['Me encanta el mate, pero sin azúcar.', 'I love mate, but without sugar.'],
  ['El sábado voy a ir a la cancha.', 'On Saturday I’m going to the stadium.'],
])}

<h2>Week 4: the past, and the language of the classroom</h2>
<ul class="check">
  <li>The simple past of common verbs: <em>fui, comí, llegué, hice</em>.</li>
  <li>Listen for ten minutes a day without subtitles, even if you get half.</li>
  <li>The phrases that keep your class in Spanish:</li>
</ul>
${phrases([
  ['¿Cómo se dice “to miss” en español?', 'How do you say “to miss” in Spanish?'],
  ['¿Qué quiere decir “ganas”?', 'What does “ganas” mean?'],
  ['¿Me lo repetís más despacio?', 'Can you say it again, slower?'],
  ['¿Está bien dicho así?', 'Is it right to say it like this?'],
  ['No entendí la última parte.', 'I didn’t understand the last part.'],
])}
<p class="note">Checkpoint: talk about your last weekend for one minute, out loud, without stopping. If you can, tell the school you are not a complete beginner.</p>

<h2>The placement test: don’t be modest</h2>
<p>Most schools test you before they put you in a group. Two things help: do it on your own, without a dictionary, so the level is true, and say clearly that you use vos. If the group is too easy on Monday, ask to change the same day:</p>
${phrases([
  ['Este nivel es muy fácil para mí.', 'This level is too easy for me.'],
  ['¿Puedo probar el nivel que sigue?', 'Can I try the next level?'],
])}

<h2>During the course</h2>
<ul>
  <li><strong>Evening: ten minutes.</strong> The words from class, out loud.</li>
  <li><strong>One task a day</strong> in the street, with a stranger.</li>
  <li><strong>A notebook of real sentences,</strong> not of single words.</li>
  <li><strong>Lunch in Spanish,</strong> at least twice a week, with a classmate who agrees to it.</li>
</ul>

<h2>After the course</h2>
<p>The first month at home is when you forget the most. Plan it before you fly back:</p>
<ul class="check">
  <li>Ten minutes of practice a day, with the same vos you learned.</li>
  <li>One conversation a week: a tutor, a friend you made, your old school online.</li>
  <li>One series or podcast from Argentina.</li>
  <li>A date for the next trip. It helps.</li>
</ul>

<h2>Where Posta fits</h2>
<p>Posta is our app, so take this as our opinion: it works well on both sides of a course. It teaches only the Spanish of Argentina, so nothing you learn in the month before has to be unlearned on Monday. You practice short lessons, the words of the street, and spoken chats where you answer out loud. It doesn’t replace a teacher or a table of friends.</p>
<p>Still choosing? <a href="/spanish-schools-in-buenos-aires">Seven schools in Buenos Aires, side by side</a>, and <a href="/cost-of-spanish-classes-in-buenos-aires">what they cost</a>.</p>

<h2>Common questions</h2>
`,
  },
];
