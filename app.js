// The main pages (stories, one story, add a story, how it works) and moving between them.

const view = $('view');

// ---------- Stories ----------
const statusTag = status => el('span', { className: `tag ${status.kind}` }, status.label);
const statusFlag = status => el('span', { className: `flag ${status.kind}` }, status.number ? [el('b', {}, number(status.number)), ` ${status.unit}`] : status.label);
const storyAction = story => (store.role === 'journalist' || story.mine ? caseToggle(story.id) : voteButton(story).node);

function leadStory({ story, reasons }) {
  const { promise, status } = mostUrgent(story);
  return el('section', { className: 'lead' },
    el('div', { className: 'lead-number' }, el('b', { className: status.number === null ? 'words' : '' }, status.number === null ? status.label : number(status.number)), el('span', {}, status.number === null ? status.note : status.unit)),
    el('div', {},
      el('h2', {}, link(story.title, `#p-${promise.id}`)),
      el('p', {}, `${promise.what}.`),
      el('p', { className: 'small' }, placeOf(story), reasons.length > 0 && el('span', { className: 'why' }, ` · Matches ${reasons.join(', ')}`)),
      el('div', { className: 'row' }, link('Open the story', `#p-${promise.id}`, 'button main'), storyAction(story))));
}

function storyCard({ story, reasons }) {
  const { promise, status } = mostUrgent(story);
  return el('article', { className: 'card' },
    statusFlag(status),
    el('h3', {}, link(story.title, `#p-${promise.id}`)),
    el('p', { className: 'small soft' }, placeOf(story)),
    el('p', {}, el('strong', {}, 'Promised: '), `${lower(promise.what)}.`),
    el('p', { className: 'small soft' }, `Matches ${reasons.join(', ')}`),
    el('div', { className: 'row' }, link('Open the story', `#p-${promise.id}`, 'button main'), storyAction(story)));
}
function allPromisesList() {
  const items = savedStories().flatMap(promisesOf).map(withStatus).sort(byUrgency);
  const search = el('input', { type: 'search', placeholder: 'Place, office or topic' });
  const topic = el('select', {}, options(['All topics', ...window.TOPICS]));
  const country = el('select', {}, options(['All countries', ...new Set(savedStories().map(story => story.country))]));
  const list = el('ul', { className: 'promises' });
  let openAll = items.length <= SHORT_LIST;
  const more = button(`Show all ${items.length}`, () => {
    openAll = true;
    fill();
    list.children[SHORT_LIST].querySelector('a').focus();
  });
  const fill = () => {
    const words = search.value.trim().toLowerCase();
    const shown = items.filter(({ promise: p }) =>
      (topic.value === 'All topics' || (p.story.topics || []).includes(topic.value)) &&
      (country.value === 'All countries' || p.story.country === country.value) &&
      (!words || [p.what, p.who, p.story.title, placeOf(p.story), ...(p.story.topics || [])].join(' ').toLowerCase().includes(words)));
    const short = !openAll && shown.length === items.length;
    more.hidden = !short;
    list.replaceChildren(...shown.slice(0, short ? SHORT_LIST : shown.length).map(({ promise: p, status }) => el('li', {}, el('a', { href: `#p-${p.id}` },
      el('div', {}, statusTag(status), el('small', {}, status.note)),
      el('div', {}, el('h3', {}, p.what), el('p', { className: 'soft small' }, `${p.who || 'No one named yet'} · ${placeOf(p.story) || p.story.title}`))))));
    if (!shown.length) list.append(el('li', {}, el('p', {}, 'No promises match. Try another word or topic.')));
  };
  search.addEventListener('input', fill);
  topic.addEventListener('change', fill);
  country.addEventListener('change', fill);
  fill();
  return [el('div', { className: 'bar' }, el('h2', {}, 'Every promise we’re watching'), el('label', { className: 'wide' }, 'Search', search), el('label', {}, 'Topic', topic), el('label', {}, 'Country', country)), list, el('div', { className: 'row after' }, more)];
}

function desk() {
  const picks = matchStories(store.profile, window.STORIES);
  const urgent = window.STORIES.map(story => ({ story, reasons: [] })).sort((a, b) => byUrgency(mostUrgent(a.story), mostUrgent(b.story)))[0];
  const [first = urgent, ...others] = picks;
  const wanted = boardStories().filter(story => Community.count(itemOf(story))).sort(SORTS['Most votes']).slice(0, 3);
  return [
    el('h1', {}, 'These stories still need an ending'),
    leadStory(first),
    others.length > 0 && el('section', {}, el('h2', {}, 'Picked for you'), el('div', { className: 'cards' }, others.slice(0, 3).map(storyCard))),
    wanted.length > 0 && el('section', { className: 'wanted' }, el('h2', {}, Community.shared ? 'What people want followed up' : 'What you voted for'), el('ol', {}, wanted.map(story => el('li', {}, link(story.title, `#p-${mostUrgent(story).promise.id}`), ` ${plural(Community.count(itemOf(story)), 'vote')}`))), link('See the full list', '#community')),
    allPromisesList()
  ];
}

// ---------- One story ----------
const TABS = {
  journalist: { Questions: questionsTab, Share: calloutTab, Records: requestTab, 'Contact log': logTab },
  public: { Share: calloutTab, Questions: questionsTab, Records: requestTab }
};

function tabs(p) {
  const pages = TABS[store.role] || TABS.public;
  const panel = el('section', { id: 'panel', role: 'tabpanel' });
  const bar = el('div', { className: 'tabs', role: 'tablist' });
  const open = name => {
    [...bar.children].forEach(tab => tab.setAttribute('aria-selected', String(tab.textContent === name)));
    panel.replaceChildren(...pages[name](p));
  };
  bar.append(...Object.keys(pages).map(name => el('button', { type: 'button', role: 'tab', 'aria-controls': 'panel', onclick: () => open(name) }, name)));
  open(Object.keys(pages)[0]);
  return [bar, panel];
}
function openTab(name) {
  [...document.querySelectorAll('.tabs button')].find(tab => tab.textContent === name)?.click();
}

function communityNotes(story) {
  if (story.mine) return null;
  const updates = Community.updates(itemOf(story));
  return el('section', { className: 'voices' },
    el('h2', {}, 'What people say'),
    updates.length ? el('ul', { className: 'notes' }, updates.map(update => el('li', {}, update.body, el('small', {}, `${nice(update.created_at.slice(0, 10))}. Not checked.`)))) : el('p', {}, 'No notes yet. Add one on the ', link('community page', '#community'), '.'),
    el('div', { className: 'row' }, store.role === 'journalist' && voteButton(story).node, affectedButton(story).node));
}

function promisePage(p) {
  const status = statusOf(p);
  const { story } = p;
  const evidenceAge = p.evidenceDate ? days(p.evidenceDate, today()) : 0;
  const silence = silenceOf(p);
  const others = promisesOf(story).filter(other => other.id !== p.id);
  const removeStory = () => {
    store.stories = store.stories.filter(other => other.id !== story.id);
    story.promises.forEach(promise => delete store.logs[promise.id]);
    setChosen(story.id, false);
    toast('Story removed');
    location.hash = 'desk';
  };
  return [
    story.community && el('p', { className: 'notice' }, el('strong', {}, 'Not checked yet. '), 'Someone in the community sent this report. Confirm it with a second source before you use it.'),
    el('div', { className: 'promise' },
      el('div', {},
        el('p', { className: 'story-name' }, story.title),
        el('h1', {}, p.what),
        el('p', { className: 'evidence' }, p.evidence || 'You added this promise. Record what you find in the contact log.'),
        el('ul', { className: 'sources' }, p.sources.map(source => el('li', {}, 'Source: ', source.url ? outsideLink(source.name, source.url) : source.name))),
        evidenceAge > 45 && el('p', { className: 'small' }, el('strong', {}, 'Check for news first. '), `Our latest evidence is ${plural(evidenceAge, 'day')} old.`),
        el('div', { className: 'row' }, storyAction(story))),
      el('aside', {},
        status.number !== null && el('b', { className: `count ${status.kind}` }, number(status.number)),
        el('p', { className: 'count-unit' }, status.number === null ? status.label : status.unit, el('small', {}, status.note)),
        el('dl', {},
          el('dt', {}, 'Who is responsible'), el('dd', {}, p.who || 'Not recorded'),
          el('dt', {}, 'Where'), el('dd', {}, placeOf(story) || 'Not recorded'),
          silence && [el('dt', {}, 'Your contact so far'), el('dd', {}, silence)]))),
    others.length > 0 && el('p', {}, 'Also promised: ', others.flatMap((other, i) => [i > 0 && '; ', link(other.what, `#p-${other.id}`)])),
    tabs(p),
    communityNotes(story),
    story.mine && button('Remove this story', removeStory)
  ];
}

// ---------- Add a story ----------
function addStory() {
  const title = el('input', { required: true });
  const place = el('input');
  const country = el('select', {}, options([...new Set([...Object.keys(window.LAWS).filter(name => name !== 'Other'), ...window.STORIES.map(story => story.country)])].sort().concat('Other')));
  const date = el('input', { type: 'date', value: today() });
  const source = el('input', { type: 'url', placeholder: 'https://' });
  const text = el('textarea', { className: 'tall' });
  const results = el('section', { 'aria-live': 'polite' });
  let rows = [];

  const resultRow = found => {
    const row = {
      on: el('input', { type: 'checkbox', checked: true }),
      what: el('textarea', { value: found.text, className: 'short' }),
      who: el('input', { value: found.who }),
      due: el('input', { type: 'date', value: found.due })
    };
    rows.push(row);
    return el('div', { className: 'found' },
      el('label', { className: 'tick' }, row.on, el('span', {}, 'Track this promise')),
      el('label', {}, 'What was promised', row.what),
      el('div', { className: 'two' },
        el('label', {}, 'Who promised it', row.who),
        el('label', {}, 'Due date', el('small', {}, found.dueWords ? `Worked out from “${found.dueWords}”` : 'Leave it empty if none was given'), row.due)));
  };
  const saveStory = () => {
    const keep = rows.filter(row => row.on.checked && row.what.value.trim());
    if (!title.value.trim()) {
      toast('Give the story a name');
      return title.focus();
    }
    if (!keep.length) return toast('Tick or add at least one promise');
    const id = `my${Date.now().toString(36)}`;
    const published = date.value || today();
    const name = title.value.trim();
    store.stories.unshift({
      id, mine: true, title: name, place: place.value.trim(), country: country.value, topics: [], summary: '',
      promises: keep.map((row, i) => ({
        id: `${id}-${i}`, what: row.what.value.trim().replace(/\.$/, ''), who: row.who.value.trim(), due: row.due.value,
        since: published, sinceWords: 'the story was published', evidence: '', evidenceDate: published, ask: '',
        sources: [{ name: `${name}, ${nice(published)}`, url: safeUrl(source.value.trim()) }]
      }))
    });
    setChosen(id, true);
    toast('Saved to your case file');
    location.hash = `p-${id}-0`;
  };
  const find = () => {
    if (!text.value.trim()) {
      toast('Paste a story first');
      return text.focus();
    }
    const found = window.PromiseFinder.findPromises(text.value, date.value || today());
    rows = [];
    const holder = el('div', {}, found.map(resultRow));
    const heading = el('h2', { tabIndex: -1 }, found.length ? `${plural(found.length, 'possible promise')} found` : 'No promises found');
    results.replaceChildren(
      heading,
      el('p', {}, found.length ? 'Check each one against the story. Fix anything wrong, and untick what isn’t a promise.' : 'The finder only understands English and can miss things. You can still add one yourself.'),
      holder,
      el('div', { className: 'row' }, button('Save story', saveStory, 'main'), button('Add one myself', () => holder.append(resultRow({ text: '', who: '', due: '', dueWords: '' }))))
    );
    heading.focus();
  };
  const tryExample = () => {
    const example = window.EXAMPLE;
    Object.entries({ title, place, country, date, text }).forEach(([name, field]) => { field.value = example[name]; });
    find();
  };
  return [
    el('h1', {}, 'Turn an old story into your next one'),
    el('p', { className: 'intro' }, 'Paste a story. The finder points out promises, orders and deadlines, and you decide which to track.'),
    el('div', { className: 'two' }, el('label', {}, 'Story name', title), el('label', {}, 'Place', place), el('label', {}, 'Country', country), el('label', {}, 'Date published', date)),
    el('label', {}, 'Link to the story', source),
    el('label', {}, 'Story text', el('small', {}, 'It stays in this browser.'), text),
    el('div', { className: 'row' }, button('Find promises', find, 'main'), button('Made-up example', tryExample)),
    results
  ];
}

// ---------- Putting the app on a phone ----------
const canInstall = !window.claude && 'serviceWorker' in navigator && window.isSecureContext;
let installOffer = null; // Chrome and Edge give us this when the app can be installed
window.addEventListener('beforeinstallprompt', event => {
  event.preventDefault();
  installOffer = event;
  if (whereAmI().page === 'how') render();
});
async function install() {
  const offer = installOffer;
  installOffer = null; // each offer works once
  await offer.prompt();
  render();
}
function installHelp() {
  if (!canInstall || matchMedia('(display-mode: standalone)').matches) return null;
  return [
    el('h2', {}, 'Put it on your phone'),
    installOffer ? el('div', { className: 'row' }, button('Install the app', install, 'main')) : [
      el('p', {}, el('strong', {}, 'Android: '), 'open this page in Chrome, tap the three dots, then “Add to Home screen” or “Install app”.'),
      el('p', {}, el('strong', {}, 'iPhone: '), 'open this page in Safari, tap Share, then “Add to Home Screen”.')
    ],
    el('p', {}, 'It then opens full screen from its own icon, and works without internet.')
  ];
}

// ---------- How it works ----------
function how() {
  const promises = window.STORIES.flatMap(story => story.promises);
  const passed = promises.filter(p => p.due && days(p.due, today()) > 0).length;
  const sources = new Map(promises.flatMap(p => p.sources).map(source => [source.url, source]));
  return [
    el('h1', {}, 'How it works'),
    el('p', { className: 'intro' }, 'Officials make promises while a story is in the news. We keep those promises open until someone shows what happened.'),
    el('p', {}, `This version follows ${promises.length} promises in ${window.STORIES.length} stories. ${passed} of them have passed their deadline. We chose stories that looked unfinished, so this isn’t a rate for all promises.`),
    el('div', { className: 'split' },
      el('section', {}, el('h2', {}, 'If you’re a journalist'), el('ol', { className: 'asks' }, ['Open a story that fits your work.', 'Check the evidence and ask the questions.', 'Record every reply and every silence.', 'Build a case file, then send it to your editor or hand it to another reporter.'].map(step => el('li', {}, step)))),
      el('section', {}, el('h2', {}, 'If you’re not a reporter'), el('ol', { className: 'asks' }, ['Compare issues and vote.', 'Say if one affects you, and add what you know.', 'Report an issue that’s been ignored.', 'Share it, or ask the office yourself.'].map(step => el('li', {}, step))))),
    el('h2', {}, 'What it can’t do'),
    el('p', {}, 'It can’t make an official answer, and it can’t prove that a promise was broken. “Overdue” means the date has passed and we found no public evidence that it was done.'),
    el('p', {}, 'Votes show interest. They don’t prove that a report is true.'),
    el('p', {}, 'The promise finder follows word patterns and only works in English. It will miss some promises and suggest some wrong ones.'),
    el('h2', {}, 'Who else does this'),
    el('p', {}, 'PromiseTracker and Full Fact already track officials’ promises, and Full Fact follows far more of them than we do. PledgeTracker uses AI to help fact-checkers find evidence. We focus on promises made after a crisis. We match them to a reporter’s work, help build the follow-up, and let another reporter take it over.'),
    el('h2', {}, 'How we use AI'),
    el('p', {}, 'Scoop’s questions, answers and story matching follow simple rules and don’t use AI. The only exception is when this page runs inside Claude. There, Claude answers what you type. It can only show stories that are already in this app, but it can still get details wrong, so check the sources.'),
    installHelp(),
    el('h2', {}, 'Your information'),
    el('p', {}, `Your answers, case file and contact log are saved in this browser. ${Community.shared ? 'Votes, notes and reports are sent to our shared board.' : 'So are your votes, notes and reports in this test version.'} A handover link carries your case file inside the link itself. ${window.claude ? 'Messages you type to Scoop go to Claude.' : 'Messages you type to Scoop stay in this browser.'} Don’t record the names of people who need protection.`),
    el('details', {}, el('summary', {}, `Where the stories come from (${sources.size} sources)`), el('ul', { className: 'sources' }, [...sources.values()].map(source => el('li', {}, outsideLink(source.name, source.url)))))
  ];
}

// ---------- Moving between pages ----------
const PAGES = { start: welcome, desk, community, report: () => community(true), add: addStory, case: caseBuilder, take: () => takeOver(location.hash.slice(6)), how };
// On phones this becomes the bottom menu. It has room for four pages, with Scoop in the middle.
const MENU = { journalist: ['desk', 'community', 'add', 'case', 'how'], public: ['community', 'desk', 'report', 'how'] };
const MENU_WORDS = { desk: 'Stories', community: 'Community', report: 'Report', add: 'Add story', case: 'Case file', how: 'About' };
const ICONS = {
  desk: '<path d="M4 5h16v14H4zM8 9h8M8 12h8M8 15h5"/>',
  community: '<path d="M4 5h16v11h-9l-4 4v-4H4z"/>',
  report: '<path d="M6 21V4h12l-3 4 3 4H6"/>',
  add: '<path d="M12 5v14M5 12h14"/>',
  case: '<path d="M3 6h7l2 2h9v11H3z"/>',
  how: '<circle cx="12" cy="12" r="9"/><path d="M12 11v6M12 7v1"/>'
};
function icon(name) {
  const holder = el('span', { className: 'icon', 'aria-hidden': 'true' });
  holder.innerHTML = `<svg viewBox="0 0 24 24">${ICONS[name]}</svg>`;
  return holder;
}

function whereAmI() {
  const name = location.hash.slice(1) || HOME[store.role] || 'start';
  if (name.startsWith('take-')) return { page: 'take', menu: 'case' };
  const promise = name.startsWith('p-') ? findPromise(name.slice(2)) : null;
  if (promise) return { promise, menu: promise.story.community ? 'community' : 'desk' };
  const page = Object.keys(PAGES).includes(name) ? name : HOME[store.role] || 'start';
  return { page, menu: page };
}
function drawNav() {
  const { menu } = whereAmI();
  const count = chosenStories().length;
  $('menu').replaceChildren(...(MENU[store.role] || MENU.public).map(name => {
    const item = link([icon(name), MENU_WORDS[name], name === 'case' && count > 0 && el('b', { className: 'badge' }, count)], `#${name}`);
    if (name === menu) item.setAttribute('aria-current', 'page');
    return item;
  }));
}
function render() {
  const { promise, page } = whereAmI();
  document.body.className = page === 'start' ? 'welcoming' : '';
  view.replaceChildren(...(promise ? promisePage(promise) : PAGES[page]()).flat(Infinity).filter(Boolean));
  drawNav();
}

window.addEventListener('hashchange', () => {
  render();
  window.scrollTo(0, 0);
  view.focus({ preventScroll: true });
});
setUpChat();
render();
window.appStarted = true;
if (canInstall) navigator.serviceWorker.register('offline.js').catch(() => {}); // without it, the app just needs internet
connectClaude();
Community.load().then(() => {
  // These two views show shared votes and reports, so draw them again once those arrive.
  if (Community.shared && (whereAmI().page === 'desk' || location.hash.startsWith('#p-i-'))) render();
});
