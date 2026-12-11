// "Moving to Argentina" pages, part 1: the ones about language and daily life.
// Same rules as guides.mjs (plain English, vos, no other learning apps named,
// nothing stated as fact that we haven't checked). Part 2, with the pages that
// depend on laws, prices and paperwork, is moving-facts.mjs.

/** A phrase table. `rows` = [spanish, english, note?]. */
export const phrases = (rows) => `<ul class="examples">
${rows.map(([es, en]) => `  <li><span class="es" lang="es-AR">${es}</span><span class="en">${en}</span></li>`).join('\n')}
</ul>`;

/** A word table: what you'll see, what it means. */
export const glossary = (rows, head = ['Word', 'What it means']) => `<div class="table"><table>
  <thead><tr><th>${head[0]}</th><th>${head[1]}</th></tr></thead>
  <tbody>
${rows.map(([es, en]) => `    <tr><td class="vos" lang="es-AR">${es}</td><td>${en}</td></tr>`).join('\n')}
  </tbody>
</table></div>`;

export const movingLanguage = [
  // ------------------------------------------------------------------ how to greet
  {
    slug: 'how-to-greet-in-argentina',
    title: 'How to Say Hello in Argentina (and the One-Kiss Rule)',
    h1: 'How to say hello in Argentina',
    description: 'What Argentines really say for hello, good morning and goodbye, when to kiss on the cheek, who kisses who, and what to answer to “¿todo bien?”.',
    crumb: 'How to say hello',
    card: 'Hello, goodbye and the one-kiss rule',
    cta: 'Say it the way people there say it',
    faq: [
      ['How do you say hello in Argentina?', 'The normal hello is "hola". Friends say "¿qué onda?" or "¿cómo andás?", and "¿todo bien?" works with everyone. In the morning, people say "buen día", not "buenos días".'],
      ['Do Argentines kiss when they greet each other?', 'Yes. One kiss, right cheek to right cheek, is the normal greeting between friends, family and friends of friends, men included. You touch cheeks and make the kiss sound; your lips don\'t touch the other person.'],
      ['Is it rude not to kiss in Argentina?', 'If you are a foreigner, nobody will be offended. But if you greet a group of friends with a wave from the door, it can look cold. When in doubt, wait a second and copy the other person.'],
      ['What does "che" mean when greeting someone?', '"Che" is like "hey". It gets someone\'s attention: "Che, ¿cómo andás?". It is used with people you know or when the situation is relaxed.'],
      ['How do you say goodbye in Argentina?', '"Chau" is the normal goodbye. "Nos vemos" (see you), "hasta mañana" (see you tomorrow) and "un beso" (a kiss, between friends) are also common. Nobody says "adiós" in daily life: it sounds like goodbye forever.'],
    ],
    body: `
<p class="lede">Argentines greet a lot: the neighbor in the lift, the person at the kiosk, everyone at the party one by one. Get the first ten seconds right and everything after gets easier.</p>

<h2>What do Argentines say for hello?</h2>
<div class="answer"><p><strong>Hola</strong> always works. Add <strong>¿cómo andás?</strong> or <strong>¿todo bien?</strong> and you sound like you live there. In the morning say <strong>buen día</strong>, in the singular.</p></div>
${phrases([
  ['Hola, ¿cómo andás?', 'Hi, how are you? (the everyday version)'],
  ['Hola, ¿todo bien?', 'Hi, all good? (works with anyone)'],
  ['¿Qué onda?', 'What’s up? (friends, younger people)'],
  ['Buen día.', 'Good morning. (shops, lifts, offices, the doctor)'],
  ['Buenas.', 'Hi. (short for buenas tardes or buenas noches, when you walk into a place)'],
  ['Mucho gusto.', 'Nice to meet you.'],
  ['Che, ¿qué hacés?', 'Hey, how’s it going? (a greeting: nobody is asking what you are doing)'],
])}
<p>That last one confuses everybody. <strong>¿Qué hacés?</strong> means “what are you doing?”, but between friends it is just hello. The answer is “¿todo bien?”, not a list of your plans.</p>

<h2>What do I answer?</h2>
<div class="answer"><p>Answer short, then ask back: <strong>Todo bien, ¿vos?</strong> You can use it for ¿cómo andás?, ¿todo bien? and ¿qué onda? without thinking.</p></div>
${phrases([
  ['Todo bien, ¿vos?', 'All good, you?'],
  ['Bien, acá andamos.', 'Good, here we are. (relaxed)'],
  ['Todo tranqui.', 'All chill.'],
  ['Ahí vamos.', 'Getting by.'],
])}

<h2>When do you kiss on the cheek?</h2>
<div class="answer"><p>One kiss, right cheek to right cheek, with friends, family and anyone a friend introduces you to. Men kiss men too. You touch cheeks and make the sound.</p></div>
<div class="table"><table>
  <thead><tr><th>Situation</th><th>What people do</th></tr></thead>
  <tbody>
    <tr><td>A friend’s birthday, an asado</td><td>One kiss with every person, also the ones you don’t know</td></tr>
    <tr><td>Meeting your partner’s family</td><td>One kiss with everyone, grandparents first</td></tr>
    <tr><td>An office where you work</td><td>Often a kiss, sometimes a general “buen día”; copy your team</td></tr>
    <tr><td>A job interview, a bank, a government office</td><td>A handshake or only “buen día”</td></tr>
    <tr><td>Shops, waiters, taxi drivers</td><td>No kiss: “hola” or “buen día”</td></tr>
    <tr><td>Leaving a party</td><td>One kiss with everyone again</td></tr>
  </tbody>
</table></div>
<p>Yes, at a party of twenty people that is twenty kisses when you arrive and twenty when you leave. If you have to go early, you can wave from the door and say <strong>“saludo general”</strong> (one hello or goodbye for everyone). People use it as a joke, and it works.</p>

<h2>How do I say goodbye?</h2>
<div class="answer"><p><strong>Chau</strong>. It comes from Italian ciao, but in Argentina it only means goodbye. Avoid <strong>adiós</strong>: it sounds final.</p></div>
${phrases([
  ['Chau, nos vemos.', 'Bye, see you.'],
  ['Chau, que andes bien.', 'Bye, take care. (friendly, also in shops)'],
  ['Hasta mañana.', 'See you tomorrow.'],
  ['Te mando un beso.', 'Love, / kisses. (end of a call or a message to a friend)'],
  ['Un abrazo.', 'A hug. (end of a message, a bit less close)'],
])}
<p>Hanging up can take a while. “Bueno, dale, nos vemos, un beso, chau, chau, chau” is one normal goodbye.</p>

<h2>Common questions</h2>
`,
  },

  // ------------------------------------------------------------------ hard to understand
  {
    slug: 'is-argentine-spanish-hard-to-understand',
    title: 'Why Is Argentine Spanish So Hard to Understand? (And How to Fix It)',
    h1: 'Is Argentine Spanish hard to understand?',
    description: 'You studied Spanish and you still don’t understand people in Buenos Aires. The six real reasons, with examples, and what to train for each one.',
    crumb: 'Is it hard to understand?',
    card: 'Why it sounds so different, and how to train your ear',
    cta: 'Train your ear for Argentine Spanish',
    faq: [
      ['Is Argentine Spanish hard to understand?', 'At first, yes, if you learned Spanish from Spain or Mexico. The grammar is almost the same, but the "sh" sound, the vos forms, the dropped s sounds and the slang all arrive at once. Most of it follows a few rules you can learn.'],
      ['Why does Argentine Spanish sound Italian?', 'Because millions of Italians moved to Argentina between the late 1800s and the early 1900s. The up-and-down melody of Buenos Aires Spanish is close to the melody of Italian, and many slang words come from Italian languages.'],
      ['What kind of Spanish do they speak in Argentina?', 'Most of the country speaks varieties of Argentine Spanish with vos. The best known is Rioplatense, the Spanish of Buenos Aires, Rosario and the area around the Río de la Plata, shared with Uruguay. Córdoba, the north-west, the north-east and Cuyo have their own accents.'],
      ['Is Argentine Spanish Castilian?', 'Argentines often call the language "castellano" instead of "español", but that doesn\'t mean the Spanish of Spain. In Argentina "castellano" just means the Spanish language. Nobody there uses vosotros or the Spanish "th" sound.'],
      ['If I learn Argentine Spanish, will other countries understand me?', 'Yes. Everyone in the Spanish-speaking world understands vos, and Argentine films, series and music are everywhere. People will simply know where you learned.'],
    ],
    body: `
<p class="lede">You did two years of Spanish. You land in Buenos Aires, a taxi driver asks you something, and you understand nothing. It is not you. Six things change at the same time, and almost no course prepares you for them.</p>

<h2>Why is Argentine Spanish so hard to understand?</h2>
<div class="answer"><p>Because the <strong>sound</strong>, the <strong>verbs</strong> and the <strong>words</strong> all change at once. Each change is small and has a rule. Learn the six rules below and most of the fog goes away.</p></div>

<h3>1. The “sh” sound</h3>
<p>In Buenos Aires, <strong>ll</strong> and <strong>y</strong> sound like “sh”. <em>Yo me llamo</em> sounds like “sho me shamo”. <em>Calle</em>, <em>lluvia</em>, <em>ayer</em>, <em>playa</em>: “cashe”, “shuvia”, “asher”, “plasha”. Your brain knows the word, but not that sound.</p>
<h3>2. The s that disappears</h3>
<p>Before a consonant, the s becomes a soft breath, like an English h. <em>¿Cómo estás?</em> sounds like “cómo ehtáh”, and <em>los chicos</em> like “loh chicoh”. Listen for the rhythm, not for each letter.</p>
<h3>3. Vos</h3>
<p>You learned <em>tienes</em>, <em>quieres</em>, <em>puedes</em>. You hear <em>tenés</em>, <em>querés</em>, <em>podés</em>. Also the commands: <em>vení</em>, <em>decime</em>, <em>fijate</em>. They are easier than the tú forms, but you need to have met them. Here is <a href="/voseo">how vos works</a>.</p>
<h3>4. Different everyday words</h3>
<p>The bus is a <a href="/slang/colectivo">colectivo</a>, the T-shirt is a <a href="/slang/remera">remera</a>, the fridge is a <a href="/slang/heladera">heladera</a>, the sidewalk is the <a href="/slang/vereda">vereda</a>. See <a href="/argentine-spanish-vs-other-spanish">the full comparison</a>.</p>
<h3>5. Slang in normal talk</h3>
<p>In many places slang is for teenagers. In Argentina a lawyer, a grandmother and a news host all say <a href="/slang/quilombo">quilombo</a>, <a href="/slang/laburo">laburo</a> and <a href="/slang/guita">guita</a>. If you skip the slang, you skip half of the sentence.</p>
<h3>6. Little words everywhere</h3>
<p><a href="/slang/viste">Viste</a>, <a href="/slang/tipo">tipo</a>, <a href="/slang/o-sea">o sea</a>, <a href="/slang/re">re</a>, <a href="/slang/che">che</a>. They add almost no meaning, but they are in every sentence. Once you can ignore them, people suddenly speak slower.</p>

<h2>One sentence, decoded</h2>
<p>This is a normal thing to hear on a Friday:</p>
${phrases([['Che, ¿vos viste el quilombo que había en el laburo? Re mal, posta.', 'Hey, did you see the mess there was at work? Really bad, seriously.']])}
${glossary([
  ['che', 'hey'],
  ['vos viste', 'you saw (the past is the same as with tú)'],
  ['quilombo', 'a mess, chaos'],
  ['laburo', 'work (a textbook says trabajo)'],
  ['re mal', 're = really, so “really bad”'],
  ['posta', 'for real, seriously'],
], ['You hear', 'It means'])}
<p>Nothing here is difficult grammar. There are just four words your course never taught you.</p>

<h2>How do I get used to it fast?</h2>
<div class="answer"><p>Learn the 50 words people say every day, learn vos, and listen to Argentines for ten minutes a day with Spanish subtitles. Your ear adapts faster than you expect.</p></div>
<ol>
  <li><strong>Start with the 50 words.</strong> They repeat all the time. Here is <a href="/argentine-slang">the list</a>.</li>
  <li><strong>Read out loud with the “sh”.</strong> If you can say it, you will hear it.</li>
  <li><strong>Watch with Spanish subtitles.</strong> You see “calle” and hear “cashe” together. <a href="/learn-argentine-spanish">What to watch</a>.</li>
  <li><strong>Learn three rescue phrases</strong> and use them without shame:</li>
</ol>
${phrases([
  ['¿Me lo repetís más despacio?', 'Can you say it again, slower?'],
  ['¿Qué quiere decir “…”?', 'What does “…” mean?'],
  ['Perdón, no te entendí.', 'Sorry, I didn’t understand you.'],
])}

<h2>Does all of Argentina sound the same?</h2>
<p>No. The strong “sh” is from Buenos Aires and the big cities around it. Córdoba is famous for its sing-song accent, where the vowel before the stressed syllable gets longer. In the north-west the rhythm is slower and the ll often sounds like a y. Vos is used in all of them.</p>

<h2>Common questions</h2>
`,
  },

  // ------------------------------------------------------------------ plan before moving
  {
    slug: 'learn-spanish-before-moving-to-argentina',
    title: 'Learning Spanish Before Moving to Argentina: A 90-Day Plan',
    h1: 'Learning Spanish before you move to Argentina',
    description: 'What Spanish to learn first if you are moving to Argentina: a week-by-week 90-day plan built around the things you will really have to do when you land.',
    crumb: '90-day Spanish plan',
    card: 'What to learn first, week by week, before you land',
    cta: 'Start your 90 days today',
    faq: [
      ['Should I learn Spanish before moving to Argentina?', 'Yes, even a little. The first weeks are when you need Spanish the most (flat, paperwork, phone, doctor) and when you have the least time to study. Three months of fifteen minutes a day before the flight makes those weeks much easier.'],
      ['Should I learn tú or vos before moving to Argentina?', 'Vos. Nobody in Argentina uses tú in normal conversation, and the vos forms are more regular, so you have less to memorize. You will still understand tú when you hear it.'],
      ['How long does it take to speak Spanish well enough to live in Argentina?', 'For daily errands, about three months of steady practice. For a relaxed conversation with a group of friends, most people need a year or more of living with the language. Groups are the hardest: everyone talks at once.'],
      ['Can I just learn when I get there?', 'You can, and you will learn fast if you speak every day. But many people end up in English-speaking groups in the first month, and then it is hard to leave them. Arriving with the basics is the best protection against that.'],
      ['I already speak Spanish. What should I change?', 'Three things: switch tú for vos, get used to the "sh" sound, and learn the everyday words that change. That is weeks of work, not months.'],
    ],
    body: `
<p class="lede">You don’t need perfect Spanish to move to Argentina. You need the right Spanish, in the right order. This plan follows your real first weeks: arrive, find a flat, do the paperwork, make friends.</p>

<h2>What should I learn first?</h2>
<div class="answer"><p>Learn what you will need first: <strong>greetings and rescue phrases</strong>, then <strong>shops, transport and money</strong>, then <strong>the flat and the paperwork</strong>, and last <strong>conversation</strong>. All of it with vos from day one.</p></div>

<h2>Days 1 to 30: survive a day</h2>
<p><strong>Goal:</strong> order, pay, ask, and understand the short answer.</p>
<ul>
  <li><strong>Vos in the present:</strong> sos, tenés, querés, podés, vas. <a href="/voseo">Start here</a>.</li>
  <li><strong>The “sh” sound.</strong> Say every ll and y as “sh” from the first day.</li>
  <li><strong>Numbers, up to the hundreds of thousands.</strong> Prices in pesos are long. This is what most people underestimate.</li>
  <li><strong>The first 25</strong> of <a href="/argentine-slang">the 50 everyday words</a>.</li>
</ul>
${phrases([
  ['Hola, ¿me das un café con leche y dos medialunas?', 'Hi, can I have a latte and two croissants?'],
  ['¿Cuánto es?', 'How much is it?'],
  ['¿Este colectivo va a Palermo?', 'Does this bus go to Palermo?'],
  ['Perdón, no te entendí. ¿Me lo repetís?', 'Sorry, I didn’t understand. Can you say it again?'],
])}
<p class="note">Checkpoint: you can order breakfast out loud, with vos, without stopping to think.</p>

<h2>Days 31 to 60: set up your life</h2>
<p><strong>Goal:</strong> handle the flat, the phone, the bank and the doctor with prepared sentences.</p>
<ul>
  <li><strong>Commands with vos,</strong> because people will use them with you: <em>esperá, firmá acá, fijate, mandame un mensaje</em>.</li>
  <li><strong>The simple past:</strong> <em>llegué, alquilé, perdí, mandé</em>. You will explain what happened many times.</li>
  <li><strong>The words of each errand:</strong> <a href="/rent-an-apartment-in-buenos-aires">renting</a>, <a href="/dni-cuil-cuit-argentina">paperwork</a>, <a href="/how-to-pay-in-argentina">money</a>, <a href="/going-to-the-doctor-in-argentina">the doctor</a>.</li>
  <li><strong>WhatsApp Spanish.</strong> Almost everything gets arranged there: the agent, the plumber, the landlord.</li>
</ul>
${phrases([
  ['Hola, ¿sigue disponible el departamento?', 'Hi, is the apartment still available?'],
  ['¿Lo puedo ver mañana a la tarde?', 'Can I see it tomorrow afternoon?'],
  ['Saqué turno para el martes a las diez.', 'I booked an appointment for Tuesday at ten.'],
  ['Se me rompió el calefón.', 'My water heater broke.'],
])}
<p class="note">Checkpoint: you can send a voice message of twenty seconds explaining a problem.</p>

<h2>Days 61 to 90: talk to people</h2>
<p><strong>Goal:</strong> tell a story, give an opinion, and follow a group for a few minutes.</p>
<ul>
  <li><strong>The other past:</strong> <em>era, tenía, vivía</em>. You need it to talk about your life before.</li>
  <li><strong>The rest of the 50 words,</strong> and the fillers: <a href="/slang/viste">viste</a>, <a href="/slang/tipo">tipo</a>, <a href="/slang/o-sea">o sea</a>.</li>
  <li><strong>Your own story, ready.</strong> Everyone will ask the same three questions. Prepare good answers.</li>
  <li><strong>One Argentine series,</strong> in Spanish with Spanish subtitles.</li>
</ul>
${phrases([
  ['¿De dónde sos? ¿Y qué hacés acá?', 'Where are you from? And what are you doing here?'],
  ['Soy de Canadá. Me mudé en marzo.', 'I’m from Canada. I moved in March.'],
  ['Antes vivía en Toronto y laburaba en un banco.', 'Before, I lived in Toronto and worked at a bank.'],
  ['Me vine porque mi novia es de acá.', 'I came because my girlfriend is from here.'],
])}
<p class="note">Checkpoint: you can answer “¿y por qué Argentina?” for one full minute.</p>

<h2>Fifteen minutes a day: what does it look like?</h2>
<ul>
  <li><strong>5 minutes</strong> of new sentences.</li>
  <li><strong>5 minutes</strong> of review, from yesterday and from last week.</li>
  <li><strong>5 minutes</strong> speaking out loud. Alone counts.</li>
</ul>
<p>Every day for fifteen minutes is better than three hours on Sunday. For the long version, see <a href="/learn-argentine-spanish">how to learn Argentine Spanish</a>. Want a teacher too? <a href="/spanish-schools-in-buenos-aires">Spanish schools in Buenos Aires</a>.</p>

<h2>Three mistakes people make</h2>
<ol>
  <li><strong>Learning Spanish from Spain “because it’s all the same”.</strong> You will be understood, but you will have to relearn the verbs and the everyday words.</li>
  <li><strong>Learning only to read.</strong> The plumber doesn’t send you a text with subtitles. Speak and listen from week one.</li>
  <li><strong>Waiting until it is perfect.</strong> Argentines are patient with people who try, and they love hearing a foreigner use vos.</li>
</ol>

<h2>Common questions</h2>
`,
  },

  // ------------------------------------------------------------------ friends
  {
    slug: 'how-to-make-friends-in-buenos-aires',
    title: 'How to Make Friends in Buenos Aires When You Move There',
    h1: 'How to make friends in Buenos Aires',
    description: 'Why meeting Argentines is easy and getting into the group is slow, where to meet people, what invitations really mean, and what to say.',
    crumb: 'Making friends',
    card: 'Getting from “we should meet up” to the asado',
    cta: 'Follow the conversation, then join it',
    faq: [
      ['Is it easy to make friends in Buenos Aires?', 'It is easy to meet people: Argentines talk to strangers and like foreigners. Becoming part of a group takes longer, because many people have had the same friends since school. Regular activities, where you see the same people every week, work best.'],
      ['Do I need Spanish to make friends in Buenos Aires?', 'One to one, you can manage in English with many people. In a group, the conversation goes back to Spanish in a minute. If you want Argentine friends and not only foreign friends, Spanish is what makes the difference.'],
      ['Are Argentines late?', 'For social plans, yes. If dinner is at nine, arriving at half past nine is normal. For work, doctors and official appointments, be on time.'],
      ['What should I bring to an asado?', 'Ask "¿qué llevo?". The usual answer is wine, a drink, ice, bread or a dessert. Don\'t arrive with nothing, and applaud the person who cooked: "un aplauso para el asador" is a real tradition.'],
    ],
    body: `
<p class="lede">In Buenos Aires a stranger can talk to you for half an hour at a bus stop, and you may never see them again. Meeting people is the easy part. Here is how to get to the next one.</p>

<h2>Is it easy to make friends in Buenos Aires?</h2>
<div class="answer"><p><strong>Easy to meet, slow to enter.</strong> Argentines are warm and curious, but many have the same group since school. What works is <strong>repetition</strong>: the same class, the same court, the same people, every week.</p></div>

<h2>Where do people meet?</h2>
<ul>
  <li><strong>Five-a-side football (fútbol 5) and pádel.</strong> Teams are always missing one person. “Nos falta uno” is your door in.</li>
  <li><strong>Regular classes:</strong> tango, theater, ceramics, climbing, choir. Theater is huge in Buenos Aires, also for beginners.</li>
  <li><strong>Language exchanges.</strong> Good for the first month. Choose the ones where people really speak Spanish for half of the time.</li>
  <li><strong>Work, coworking and university.</strong> Say yes to the coffee and to the <em>after office</em> (drinks after work; they use the English words).</li>
  <li><strong>Your neighborhood.</strong> Same café, same kiosk, same greengrocer. After two weeks they know you; after two months they give you advice about your life.</li>
  <li><strong>Friends of friends.</strong> If one Argentine invites you to one asado, you meet ten people. Go.</li>
</ul>

<h2>What does an invitation really mean?</h2>
<div class="answer"><p>“A ver si nos juntamos” is friendly, but it is <strong>not a plan</strong>. A plan has a day and a WhatsApp message. If you want it to happen, propose the day yourself.</p></div>
${glossary([
  ['A ver si nos juntamos.', 'We should meet up some time. (nice, but no plan yet)'],
  ['Arreglamos.', 'We’ll sort it out. (maybe)'],
  ['¿Hacemos algo el finde?', 'Shall we do something at the weekend? (a real start)'],
  ['Venite el sábado a casa, hacemos un asado.', 'Come over on Saturday, we’re doing an asado. (a real plan: say yes)'],
  ['Te aviso.', 'I’ll let you know. (often a soft no)'],
], ['They say', 'It means'])}

<h2>What do I say?</h2>
${phrases([
  ['¿Nos juntamos a tomar unos mates?', 'Shall we meet for some mate?'],
  ['¿Te va el jueves a la tarde?', 'Does Thursday afternoon work for you?'],
  ['¿Qué llevo?', 'What should I bring?'],
  ['Me sumo.', 'I’m in.'],
  ['Estoy en camino, llego en diez.', 'I’m on my way, there in ten.'],
  ['La pasé bárbaro, gracias por invitarme.', 'I had a great time, thanks for inviting me.'],
])}

<h2>The rules nobody tells you</h2>
<ul>
  <li><strong>Greet everyone, one by one.</strong> Also the people you don’t know. <a href="/how-to-greet-in-argentina">How the kiss works</a>.</li>
  <li><strong>Mate goes around.</strong> You drink it all and give it back to the same person. Say “gracias” only when you don’t want any more. And don’t move the straw.</li>
  <li><strong>Dinner is late.</strong> Nine is early; ten is normal. The night out starts after midnight.</li>
  <li><strong>People stay at the table.</strong> The talk after the meal has a name, <em>sobremesa</em>, and it can last hours. Don’t stand up with the last bite.</li>
  <li><strong>Jokes about you are a good sign.</strong> Argentines give nicknames and make fun of the people they like. <a href="/slang/boludo">Boludo</a> between friends is not an insult.</li>
  <li><strong>The 20th of July is Friend’s Day (Día del Amigo).</strong> Send a message to everyone. People take it seriously.</li>
</ul>

<h2>How do I survive a group conversation?</h2>
<p>Five Argentines at a table talk at the same time. Don’t try to follow every word. Follow one person, catch the topic, and use short reactions to stay inside:</p>
${phrases([
  ['¡No te puedo creer!', 'No way!'],
  ['¿Posta?', 'Seriously?'],
  ['Qué bajón.', 'What a bummer.'],
  ['Tal cual.', 'Exactly.'],
  ['Pará, ¿cómo? No entendí.', 'Wait, what? I didn’t get it.'],
])}

<h2>Common questions</h2>
`,
  },

  // ------------------------------------------------------------------ doctor
  {
    slug: 'going-to-the-doctor-in-argentina',
    title: 'Going to the Doctor in Argentina: Words and Phrases You Need',
    h1: 'Going to the doctor in Argentina',
    description: 'Guardia, turno, prepaga, obra social, receta: what the words mean, how to book an appointment, and how to explain what hurts in Argentine Spanish.',
    crumb: 'At the doctor',
    card: 'Guardia, turno, prepaga: the words, and how to say what hurts',
    cta: 'Practice it out loud before you need it',
    sources: [
      ['Useful phone numbers, City of Buenos Aires', 'https://buenosaires.gob.ar/telefonos-utiles'],
      ['National hospitals and foreigners without permanent residency (August 2026)', 'https://www.argentina.gob.ar/noticias/los-hospitales-nacionales-comenzaran-cobrarles-los-extranjeros-no-residentes-en-el-pais'],
      ['Decree 366/2025, full text', 'https://www.argentina.gob.ar/normativa/nacional/decreto-366-2025-413297/texto'],
    ],
    faq: [
      ['Is health care free for foreigners in Argentina?', 'Not for everyone any more. Emergencies are always treated. But under Decree 366/2025 only permanent residents get free care like Argentines, and since August 2026 national hospitals charge other foreigners. City and provincial hospitals have their own rules.'],
      ['What is a prepaga in Argentina?', 'A prepaga is a private health plan you pay for every month. It gives you a list of doctors and clinics (the cartilla) where you are covered.'],
      ['What is the difference between an obra social and a prepaga?', 'An obra social is health cover that comes with a formal job. A prepaga is a private plan you pay for yourself. Many employees use their obra social contribution to pay for part of a prepaga.'],
      ['What does guardia mean in Argentina?', 'In a hospital or clinic, the guardia is the emergency room: the place for problems that can\'t wait for an appointment.'],
      ['How do I say I have an appointment in Argentina?', 'Say "Tengo turno". An appointment is a "turno" in Argentina, not a "cita". To book one: "Quería sacar un turno".'],
      ['Do doctors in Argentina speak English?', 'Some do, above all in the big private clinics of Buenos Aires, but don\'t count on it at the front desk, on the phone or in the guardia. Prepare your sentences, and carry your allergies and medicines written in Spanish.'],
    ],
    body: `
<p class="lede">You don’t want to learn the word for “dizzy” while you are dizzy. Here are the words of the health system, and the sentences to book, explain and understand, in the Spanish people use in Argentina.</p>
<p class="note">In an emergency in the City of Buenos Aires call <strong>107</strong> (SAME, ambulance) or <strong>911</strong>. This page is about language, not medical advice.</p>

<h2>Is it free?</h2>
<div class="answer"><p><strong>Emergencies are always treated.</strong> Beyond that, only permanent residents have free care on the same terms as Argentines. Since August 2026 national hospitals charge other foreigners, also for care after the emergency. City and provincial hospitals have their own rules.</p></div>
<p>So come with insurance, and get a local plan if you stay. Ask each company what documents it needs from a foreigner.</p>

<h2>What do the words mean?</h2>
${glossary([
  ['la guardia', 'the emergency room, walk-in'],
  ['el turno', 'an appointment (not “cita”)'],
  ['la prepaga', 'a private health plan, paid every month'],
  ['la obra social', 'health cover that comes with a formal job'],
  ['el hospital público', 'a public hospital'],
  ['la cartilla', 'the list of doctors your plan covers'],
  ['el médico clínico / la médica clínica', 'a GP, the doctor you see first'],
  ['el consultorio', 'the doctor’s office'],
  ['el copago', 'the part you pay yourself'],
  ['la receta', 'the prescription'],
  ['el estudio, el análisis', 'a test; a blood test is “análisis de sangre”'],
  ['la farmacia de turno', 'the pharmacy that is open tonight'],
  ['la credencial', 'your health plan card'],
])}

<h2>How do I book an appointment?</h2>
${phrases([
  ['Hola, quería sacar un turno con un clínico.', 'Hi, I’d like to book an appointment with a GP.'],
  ['¿Tenés algo para esta semana?', 'Do you have anything this week?'],
  ['¿Atienden con mi prepaga?', 'Do you take my health plan?'],
  ['¿Cuánto sale la consulta particular?', 'How much is it if I pay myself?'],
  ['Tengo turno a las diez con la doctora Pérez.', 'I have an appointment at ten with Dr. Pérez.'],
  ['¿Alguien habla inglés?', 'Does anyone speak English?'],
])}

<h2>How do I say what’s wrong?</h2>
<div class="answer"><p>Use <strong>me duele</strong> for one thing (me duele la cabeza) and <strong>me duelen</strong> for more than one (me duelen los oídos). Use <strong>tengo</strong> for fever, cough or nausea.</p></div>
${phrases([
  ['Me duele la panza.', 'My stomach hurts.'],
  ['Tengo fiebre desde ayer.', 'I’ve had a fever since yesterday.'],
  ['Estoy mareado. / Estoy mareada.', 'I’m dizzy. (man / woman)'],
  ['Estoy resfriado. / Estoy resfriada.', 'I have a cold. (man / woman)'],
  ['Me bajó la presión.', 'My blood pressure dropped. (people say it when they feel faint)'],
  ['Estoy descompuesto. / Estoy descompuesta.', 'I feel sick to my stomach. (man / woman)'],
  ['Me cuesta respirar.', 'It’s hard for me to breathe.'],
  ['Me caí y me lastimé la rodilla.', 'I fell and hurt my knee.'],
  ['Soy alérgico a la penicilina. / Soy alérgica a la penicilina.', 'I’m allergic to penicillin. (man / woman)'],
  ['Tomo esta medicación todos los días.', 'I take this medicine every day.'],
  ['Estoy embarazada.', 'I’m pregnant.'],
])}
<p class="note">Careful: <strong>constipado</strong> means a blocked bowel in Argentina, not a cold like in Spain. And <strong>embarazada</strong> means pregnant, never embarrassed.</p>

<h2>What will the doctor say to me?</h2>
<p>Doctors in Argentina normally say vos to you. Expect these:</p>
${phrases([
  ['Contame, ¿qué te anda pasando?', 'Tell me, what’s been going on?'],
  ['¿Desde cuándo?', 'Since when?'],
  ['Acostate en la camilla.', 'Lie down on the examination table.'],
  ['Respirá hondo.', 'Take a deep breath.'],
  ['Sacate la remera.', 'Take off your T-shirt.'],
  ['Tomá uno cada ocho horas.', 'Take one every eight hours.'],
  ['Te voy a pedir unos análisis.', 'I’m going to order some tests.'],
  ['Cualquier cosa, volvé a la guardia.', 'If anything happens, come back to the emergency room.'],
])}

<h2>At the pharmacy</h2>
${phrases([
  ['¿Necesito receta para esto?', 'Do I need a prescription for this?'],
  ['¿Tenés algo para el dolor de garganta?', 'Do you have something for a sore throat?'],
  ['¿Tenés curitas?', 'Do you have plasters / Band-Aids?'],
  ['¿Cómo lo tomo?', 'How do I take it?'],
])}

<h2>Common questions</h2>
`,
  },
];
