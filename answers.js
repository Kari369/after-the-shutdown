// How Scoop answers typed messages without any AI.
// It looks for a story first, then a question about the app, then a topic. If nothing fits, it says so.
// Facts come only from data.js, so Scoop can't make one up.

// Lower case, no accents and no punctuation, so "Türkiye?" and "turkiye" match.
const plain = words => words.toLowerCase().normalize('NFD').replace(/[̀-ͯ’']/g, '').replace(/[^\p{L}\p{N}]+/gu, ' ').trim();
const has = (text, phrase) => ` ${text} `.includes(` ${phrase} `);

// ---------- Words that point to a story ----------
const STORY_WORDS = {
  ogijo: ['ogijo', 'ogun', 'nigeria', 'nigerian', 'battery', 'batteries', 'poisoning', 'lead', 'blood tests'],
  owino: ['owino', 'owino uhuru', 'mombasa', 'kenya', 'kenyan', 'omido', 'battery', 'batteries', 'poisoning', 'lead', 'compensation'],
  jharia: ['jharia', 'jharkhand', 'dhanbad', 'india', 'indian', 'coal', 'fire', 'fires'],
  'sa-toilets': ['south africa', 'south african', 'limpopo', 'eastern cape', 'kwazulu natal', 'komape', 'toilet', 'toilets', 'latrine', 'latrines'],
  cladding: ['england', 'english', 'uk', 'united kingdom', 'britain', 'british', 'london', 'grenfell', 'cladding', 'high rise', 'flats', 'fire', 'fires'],
  turkiye: ['turkiye', 'turkey', 'turkish', 'hatay', 'earthquake', 'earthquakes', 'quake'],
  'canada-water': ['canada', 'canadian', 'first nations', 'indigenous', 'trudeau', 'tap water', 'drinking water'],
  bogo: ['bogo', 'cebu', 'philippines', 'filipino', 'typhoon', 'haiyan', 'yolanda', '387'],
  mariana: ['mariana', 'brazil', 'brazilian', 'samarco', 'bento rodrigues', 'minas gerais', 'dam']
};
const TOPIC_WORDS = {
  Health: ['health', 'hospital', 'hospitals', 'disease', 'sick', 'medical'],
  Water: ['water', 'taps', 'wells', 'rivers'],
  Pollution: ['pollution', 'polluted', 'toxic', 'environment', 'contamination'],
  Housing: ['housing', 'house', 'houses', 'home', 'homes', 'homeless', 'building', 'buildings'],
  Schools: ['school', 'schools', 'education', 'students', 'pupils'],
  'Climate and disasters': ['climate', 'disaster', 'disasters', 'storm', 'storms', 'flood', 'floods', 'hurricane'],
  Mining: ['mining', 'mine', 'mines', 'miners'],
  'Justice and money': ['justice', 'court', 'courts', 'money', 'payment', 'paid']
};
const REGION_WORDS = {
  Africa: ['africa', 'african'],
  Asia: ['asia', 'asian'],
  Europe: ['europe', 'european'],
  Americas: ['america', 'americas', 'american', 'latin america', 'south america', 'north america']
};

// ---------- Small spelling mistakes ("nigera", "phillipines") ----------
function editsApart(a, b) {
  let row = [...Array(b.length + 1).keys()];
  for (let i = 1; i <= a.length; i++) {
    const next = [i];
    for (let j = 1; j <= b.length; j++) next[j] = Math.min(row[j] + 1, next[j - 1] + 1, row[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    row = next;
  }
  return row[b.length];
}
const PLACE_WORDS = [...new Set(Object.values(STORY_WORDS).flat())].filter(word => /^[a-z]{5,}$/.test(word));
function fixSpelling(text) {
  return text.split(' ').map(word => {
    if (word.length < 5 || PLACE_WORDS.includes(word)) return word;
    const allowed = word.length >= 9 ? 2 : 1;
    return PLACE_WORDS.find(known => known[0] === word[0] && Math.abs(known.length - word.length) <= allowed && editsApart(known, word) <= allowed) || word;
  }).join(' ');
}

// ---------- Countries we don't cover yet ----------
let countryNames;
function otherCountry(text) {
  if (!countryNames) {
    countryNames = [];
    try {
      const names = new Intl.DisplayNames(['en'], { type: 'region', fallback: 'none' });
      const letters = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
      for (const a of letters) for (const b of letters) {
        const name = names.of(a + b);
        if (name && name.length > 3) countryNames.push(name);
      }
    } catch {
      // Older browsers can't list countries. Scoop then gives the general answer.
    }
  }
  return countryNames.find(name => has(text, plain(name)));
}

// ---------- Is it a question or keyboard mashing? ----------
const WORD_STARTS = /^(b[lr]|c[hlr]|d[rwj]|f[lrj]|g[hlnrbw]|k[hlnrw]|m[bcpw]|n[dgjkny]|p[hlrst]|rh|s[chklmnpqtvw]|t[hrsw]|v[lr]|w[hr]|z[hw])/;
function isMashed(word) {
  if (/(.)\1\1/.test(word) || !/[aeiouy]/.test(word) || /[^aeiouy0-9]{5,}/.test(word)) return true;
  return /^[^aeiouy0-9]{2}/.test(word) && !WORD_STARTS.test(word);
}

// ---------- Answers about the app ----------
const byWait = () => allChecked().filter(({ status }) => status.kind === 'late').sort((a, b) => b.status.number - a.status.number);
const allChecked = () => window.STORIES.flatMap(promisesOf).map(withStatus);
const storyIds = list => [...new Set(list.map(({ promise }) => promise.story.id))].slice(0, 3);
const countries = () => [...new Set(window.STORIES.map(story => story.country))];

function moreStories() {
  const shown = store.talk.flatMap(message => message.stories || []);
  const found = matchStories(store.profile, everyStory()).map(match => match.story.id).filter(id => !shown.includes(id)).slice(0, 3);
  return found.length ? { text: 'These fit your answers. Open one to see the evidence.', stories: found } : { text: 'You’ve seen every story that fits. Search the news for an older one, then paste it into “Add a story”.' };
}

const HOW = {
  votes: 'You get one vote for each issue. The most-voted issues go to the top of the list. A vote shows interest. It doesn’t prove that a report is true.',
  report: 'Open the Community page and choose “Report an issue”. Say what happened and who should fix it. Leave out names and private details.',
  app: 'Open a story to get its evidence, questions, a records request and a share image. Add it to your case file, then send the file to your editor.'
};

// [words to look for, answer]. The first match wins.
const APP_ANSWERS = [
  [/\b(kill|hurt) myself\b|\bsuicid|\b(im|i am|we are|were) in danger\b|\bthreatening me\b/, 'I’m only a small program, so I can’t help in an emergency. If you or someone else is in danger, please contact your local emergency services or a person you trust now.'],
  [/\bare you (an? )?(ai|robot|bot|real|human|person|chatgpt|claude|machine|program|computer)\b|\bwho (made|built|created) (you|this)\b|\b(who|what) are you\b|\byour name\b|\bwho is scoop\b/, () => `I’m Scoop, the guide in this app. I’m a small program, not a person, and this answer doesn’t use AI. I follow simple rules and know ${window.STORIES.length} checked stories.`],
  [/\baccura|\breliab|\btrust (you|this|it)\b|\bare you sure\b|\bhow do you know\b|\bis (this|it|that) (true|real|fake)\b/, 'Every checked story links to its source and shows the date of the evidence. Things can change, so look for newer news before you publish.'],
  [/\b(lying|liars?|lied|corrupt|corruption|criminals?|guilty|stole|stolen|stealing|crooks?)\b/, 'I can’t say that. A missed date isn’t proof that someone lied or broke the law. Ask the office what happened, then record the answer or the silence.'],
  [/\boverdue mean|\bwhat (is|does) overdue\b/, '“Overdue” means the deadline has passed and we found no public evidence that the promise was kept. It doesn’t prove the promise was broken.'],
  [/\bvot(e|es|ed|ing)\b/, HOW.votes],
  [/\breport (an?|this|something|my|it)\b|\b(i|to) report\b|\bsubmit\b|\bcomplain|\bmy (street|town|village|city|area|community|road|school)\b/, HOW.report],
  [/\b(records?|letter|foi|freedom of information|information (request|act|law))\b/, 'Open a story and choose Records. The app fills in a letter asking the office for proof. Check it and add your name before you send it.'],
  [/\b(questions?|interview)\b|\bwhat (should|can|do) i ask\b/, 'Open a story and choose Questions. You’ll get a short list to ask the office. Ask for proof and a new date.'],
  [/\b(silence|contact log|no (reply|answer|response))\b|\b(ignor(ed|ing)|didnt (reply|answer)|not (replying|answering)|wont (reply|answer)|(nobody|no one|noone)( is| has| ever)? (repl|answer|respon)\w*)\b/, 'Open a story and choose Contact log. Record the date and who you asked. If nobody replies, that silence becomes part of your story.'],
  [/\b(hand ?over|another reporter|someone else|pass it on)\b/, 'Open your case file and choose “Copy handover link”. Another reporter can open it and carry on. The contact log is left out unless you tick the box.'],
  [/\b(noticed|attention|publish|pitch|editor|headlines?|angle)\b/, () => publicityTips(chosenStories()).slice(0, 3).join('\n\n')],
  [/\b(case file|save|download|print|export)\b/, 'Open a story and choose “Add to case file”. From the Case file page you can copy, save, print, email or send it.'],
  [/\badd (a |my )?(story|article)\b|\bpaste\b|\bold (story|article|news)\b/, 'Open “Add a story” and paste the text. The app looks for promises and deadlines, and you decide which are real.'],
  [/\b(change|edit) (my )?(answers?|topics?|region|profile)\b|\bstart (again|over)\b|\brestart\b|\breset\b/, 'Choose “Change my answers” at the bottom of the page, and I’ll ask you again.'],
  [/\b(privacy|private|my (data|information)|anonymous|safe)\b/, 'What you type here, your case file and your contact log stay in this browser. Still, don’t write the names of people who need protection.'],
  [/\b(install|app store|play store|home screen)\b/, 'Open the About page and look for “Put it on your phone”.'],
  [/\b(promise ?tracker|full ?fact|pledge ?tracker|competitors?|rivals?)\b/, 'PromiseTracker and Full Fact also follow officials’ promises, and Full Fact follows far more than we do. We match promises to your work and help you build the follow-up.'],
  [/\b(longest|oldest|most overdue|worst)\b/, () => ({ text: 'These have waited the longest past their deadline.', stories: storyIds(byWait()) })],
  [/\b(due soon|coming up|upcoming|next deadline|this (week|month)|urgent)\b/, () => {
    const soon = allChecked().filter(({ status }) => status.kind === 'soon').sort(byUrgency);
    return soon.length ? { text: 'These deadlines are close.', stories: storyIds(soon) } : 'No checked promise is due in the next 30 days.';
  }],
  [/\bhow many (stories|promises|countries)\b|\b(what|which) countries\b|\bwhere do you cover\b/, () => `I know ${window.STORIES.length} checked stories with ${allChecked().length} promises, from ${countries().slice(0, -1).join(', ')} and ${countries().slice(-1)}.`],
  [/\b(weather|football|latest news|news today|breaking news|internet|google)\b/, 'I can’t search the internet. Try the “Search the news” button below, then paste an old story into “Add a story”.']
];

// These come after topics, so "find water stories" looks for water first.
const GENERAL_ANSWERS = [
  [/\b(stor(y|ies)|issues?|promises?|ideas?|something to (write|cover))\b/, moreStories],
  [/^(help|menu|options|start|explain)\b|\bwhat can (you|i)\b|\bwhat do you do\b|\bhow (does|do) (this|it|you|i)\b|\b(what|whats) (is )?this\b/, HOW.app],
  [/^(hi|hello|hey|hiya|yo|hola|bonjour|good (morning|afternoon|evening)|how are you|whats up|how far)\b/, 'Hello! Tell me a topic or a country, and I’ll look for a promise to follow up.'],
  [/^(thanks?|thank you|thx|ok|okay|cool|nice|great|perfect|got it|bye|goodbye)\b/, 'Happy to help. Ask me about another story whenever you like.'],
  [/\b(stupid|useless|dumb|idiot|shut up|hate you|rubbish|trash)\b/, 'Sorry I wasn’t more help. Try a country or a topic, or use the buttons below.'],
  [/^are you\b/, 'No, I’m Scoop, a small reporter in a hat. I only know about promises officials made. Try a country or a topic.']
];

const asReply = answer => {
  const result = typeof answer === 'function' ? answer() : answer;
  return typeof result === 'string' ? { text: result } : result;
};
const firstMatch = (list, text) => list.find(([words]) => words.test(text));

// ---------- Answers about one story ----------
function aboutStory(story, text) {
  const { promise, status } = mostUrgent(story);
  const what = `${promise.what}.`;
  const answer = (() => {
    if (/\bwho\b|\bresponsible\b/.test(text)) return `Responsible: ${promise.who}.\n\nThe promise: ${what}`;
    if (/\b(sources?|proof|prove|how do you know)\b/.test(text)) return `Our source: ${promise.sources.map(source => source.name).join('; ')}. Open the story for the link.`;
    if (/\b(when|deadline|due|late|how long)\b/.test(text)) return `${what}\n\n${status.label}. ${status.note}.`;
    return `${what} ${status.label}.\n\n${promise.evidence}`;
  })();
  const tool = (/\b(letter|records?|request)\b/.test(text) && 'Records') || (/\b(questions?|ask|interview)\b/.test(text) && 'Questions') || (/\b(reply|answered|silence|log)\b/.test(text) && 'Contact log');
  if (tool) return { text: `Open this story and choose ${tool}. It’s ready for you there.`, stories: [story.id] };
  const newest = /\bwho\b|\bsources?\b/.test(text) || !promise.evidenceDate ? '' : `\n\nOur newest evidence is from ${nice(promise.evidenceDate)}, so check for later news.`;
  return { text: answer + newest, stories: [story.id] };
}

const FOLLOW_UP = /^(and )?(why|who|when|(tell me )?more( info)?|tell me more about it|who is responsible|whos responsible|when was it due|how late is it|how long|sources?|(what|whats) (is )?(the|your) source|proof|what happened( next)?|is it (done|finished)|how do you know)$/;
const wordsIn = (groups, text) => Object.keys(groups).filter(name => groups[name].some(word => has(text, word)));

function scoopAnswer(words) {
  const text = fixSpelling(plain(words));
  if (!text) return { text: 'I didn’t see any words there. Type a country or a topic, such as “Nigeria” or “water”.' };
  if (!/[a-z0-9]/.test(text)) return { text: 'Sorry, I only understand English for now. Try the buttons below.' };
  if (APP_ANSWERS[0][0].test(text)) return asReply(APP_ANSWERS[0][1]); // safety comes first

  const last = store.talk.filter(message => message.who === 'scoop').slice(-1)[0];
  const lastStory = last && (last.stories || []).length === 1 && findStory(last.stories[0]);
  if (lastStory && isChecked(lastStory) && FOLLOW_UP.test(text)) return aboutStory(lastStory, text);

  // "Lead" can also mean "guide", as in "lead me to a story".
  const named = wordsIn(STORY_WORDS, text.replace(/\blead (me|us|to|a)\b/g, '')).map(id => window.STORIES.find(story => story.id === id)).filter(Boolean);
  const accuses = /\b(lying|liars?|lied|corrupt|corruption|criminals?|guilty|stole|stolen|stealing|crooks?)\b/.test(text);
  if (named.length && !accuses) {
    if (named.length === 1) return aboutStory(named[0], text);
    return { text: `I know ${named.length} stories about that.`, stories: named.slice(0, 3).map(story => story.id) };
  }

  const about = firstMatch(APP_ANSWERS, text);
  if (about) return asReply(about[1]);

  const topics = wordsIn(TOPIC_WORDS, text);
  const regions = wordsIn(REGION_WORDS, text);
  const country = otherCountry(text);
  if (country) return { text: `I don’t have a checked story from ${country} yet. Find an old news story about it and paste it into “Add a story”, or report an issue on the Community page.` };
  if (topics.length || regions.length) {
    const inTopic = story => !topics.length || story.topics.some(topic => topics.includes(topic));
    const inRegion = story => !regions.length || [].concat(story.region).some(region => regions.includes(region));
    const found = window.STORIES.filter(story => inTopic(story) && inRegion(story)).sort((a, b) => byUrgency(mostUrgent(a), mostUrgent(b)));
    const subject = [topics.join(', ').toLowerCase(), regions.length && `in ${regions.map(region => (region === 'Americas' ? 'the Americas' : region)).join(', ')}`].filter(Boolean).join(' ');
    if (found.length) return { text: `${topics.length ? 'About' : 'Stories'} ${subject}, start with ${found.length === 1 ? 'this one' : 'these'}.`, stories: found.slice(0, 3).map(story => story.id) };
    return { text: `I don’t have a checked story about ${subject} yet. You could paste an old news story into “Add a story”.` };
  }

  const general = firstMatch(GENERAL_ANSWERS, text);
  if (general) return asReply(general[1]);

  const long = text.split(' ').filter(word => word.length > 3);
  if (long.length && long.every(isMashed)) return { text: 'I couldn’t read that. Type a country or a topic, such as “Nigeria” or “water”.' };
  const sorry = 'I can’t answer that one. I only know about promises officials made, and how this app works. Try “water”, “Nigeria” or “How do votes work?”';
  return { text: last && last.text === sorry ? 'That’s outside what I know, too. The buttons below show what I can do.' : sorry };
}
