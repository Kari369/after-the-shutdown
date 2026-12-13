// The community page: compare issues, vote, say what you know, or report something new.
// With config.js filled in, everything is shared through Supabase (see database.sql).
// Without it, everything is saved on this device only, and the page says so.

const Community = (() => {
  const KEY = 'after-the-shutdown-community-v1';
  const config = window.COMMUNITY || {};
  const shared = /^https:\/\//.test(config.url || '') && Boolean(config.key);
  const mine = { voter: crypto.randomUUID(), voted: {}, issues: [], updates: [] };
  let remote = { issues: [], updates: [], totals: {} };
  let problem = '';

  try {
    Object.assign(mine, JSON.parse(localStorage.getItem(KEY)) || {});
  } catch {
    // Saving may be blocked. Votes still work for this visit.
  }
  function keep() {
    try {
      localStorage.setItem(KEY, JSON.stringify(mine));
    } catch {
      toast('Your browser blocked saving, so this may be lost.');
    }
  }

  async function request(path, body) {
    const headers = { apikey: config.key };
    if (body) Object.assign(headers, { 'Content-Type': 'application/json', Prefer: 'return=minimal' });
    const reply = await fetch(`${config.url.replace(/\/$/, '')}/rest/v1/${path}`, { method: body ? 'POST' : 'GET', headers, body: body && JSON.stringify(body) });
    if (!reply.ok) throw Object.assign(new Error('The community database refused the request'), { status: reply.status });
    return body ? null : reply.json();
  }

  async function load() {
    if (!shared) return;
    try {
      const [issues, updates, totals] = await Promise.all([
        request('issues?select=id,title,details,place,country,topic,since,source,created_at&order=created_at.desc&limit=200'),
        request('updates?select=id,item,body,created_at&order=created_at.desc&limit=500'),
        request('vote_totals?select=item,total')
      ]);
      remote = { issues, updates, totals: Object.fromEntries(totals.map(row => [row.item, row.total])) };
      problem = '';
    } catch {
      problem = 'The shared board can’t be reached right now. Try again in a minute.';
    }
  }

  // One vote per browser for each item. Status 409 means this browser already voted.
  async function add(item) {
    if (mine.voted[item]) return;
    if (shared) {
      try {
        await request('votes', { item, voter: mine.voter });
        remote.totals[item] = (remote.totals[item] || 0) + 1;
      } catch (error) {
        if (error.status !== 409) throw error;
      }
    }
    mine.voted[item] = true;
    keep();
  }

  async function post(kind, entry) {
    if (shared) return request(kind, entry);
    mine[kind].unshift({ ...entry, id: crypto.randomUUID(), created_at: new Date().toISOString() });
    keep();
  }

  function removeIssue(id) {
    const item = `i-${id}`;
    mine.issues = mine.issues.filter(issue => issue.id !== id);
    mine.updates = mine.updates.filter(update => update.item !== item);
    delete mine.voted[item];
    delete mine.voted[`me-${item}`];
    keep();
  }

  return {
    shared,
    load,
    add,
    removeIssue,
    problem: () => problem,
    issues: () => (shared ? remote.issues : mine.issues),
    updates: item => (shared ? remote.updates : mine.updates).filter(update => update.item === item),
    has: item => Boolean(mine.voted[item]),
    count: item => (shared ? remote.totals[item] || 0 : Number(Boolean(mine.voted[item]))),
    report: issue => post('issues', issue),
    addUpdate: (item, body) => post('updates', { item, body })
  };
})();

// A report becomes a story like any other, but it is always marked as not checked.
function issueAsStory(issue) {
  const id = `i-${issue.id}`;
  return {
    id,
    community: true,
    title: issue.title,
    place: issue.place,
    country: issue.country,
    region: '',
    topics: [issue.topic],
    summary: issue.details,
    added: issue.created_at || '',
    promises: [
      {
        id: `${id}-0`,
        what: issue.title,
        who: '',
        due: '',
        since: issue.since || '',
        sinceWords: issue.since ? 'the date given in the report' : '',
        evidence: `Community report, not checked: ${issue.details}`,
        evidenceDate: '', // a report is not evidence until someone checks it
        ask: '',
        sources: [{ name: issue.source ? 'Link given in the report' : 'Community report, no source given', url: safeUrl(issue.source) }]
      }
    ]
  };
}
const itemOf = story => (story.community ? story.id : `s-${story.id}`);
const boardStories = () => [...window.STORIES, ...Community.issues().map(issueAsStory)];

// ---------- Buttons that count people ----------
function tallyButton(item, words, className, changed) {
  const count = el('b');
  const label = el('span');
  const paint = () => {
    const done = Community.has(item);
    count.textContent = number(Community.count(item));
    label.textContent = done ? words.done : words.ask;
    node.setAttribute('aria-pressed', String(done));
  };
  const node = el('button', { type: 'button', className, onclick: async () => {
    if (Community.has(item)) return toast('You’ve already added this');
    try {
      await Community.add(item);
      toast(words.thanks);
    } catch {
      toast('That didn’t go through. Try again.');
    }
    paint();
    if (changed) changed();
  } }, count, label);
  paint();
  return { node, paint };
}
const voteButton = (story, changed) => tallyButton(itemOf(story), { ask: 'Vote', done: 'Voted', thanks: 'Vote added' }, 'vote', changed);
const affectedButton = (story, changed) => tallyButton(`me-${itemOf(story)}`, { ask: 'This affects me', done: 'Affects you', thanks: 'Added. Thank you for telling us.' }, 'affected', changed);

// ---------- Compare two issues ----------
function duel(changed) {
  const picks = matchStories(store.profile, boardStories()).map(match => match.story);
  let order = [...picks, ...boardStories().filter(story => !picks.some(pick => pick.id === story.id))].map(story => story.id);
  const box = el('section', { className: 'duel', 'aria-live': 'polite' });

  const draw = () => {
    const open = order.map(findStory).filter(story => story && !Community.has(itemOf(story)));
    if (open.length < 2) {
      box.replaceChildren(el('h2', {}, 'You’ve compared every issue'), el('p', {}, 'See where they stand below, or report one that’s missing.'));
      return;
    }
    const [first, second] = open;
    const toEnd = (...ids) => { order = [...order.filter(id => !ids.includes(id)), ...ids]; };
    const card = (story, other) => {
      const { status, promise } = mostUrgent(story);
      const node = el('button', { type: 'button', className: 'fighter', onclick: async () => {
        box.querySelectorAll('button').forEach(b => { b.disabled = true; });
        try {
          await Community.add(itemOf(story));
        } catch {
          toast('Your vote didn’t go through. Try again.');
          return draw();
        }
        node.classList.add('won');
        toast('Vote added');
        toEnd(other.id);
        setTimeout(() => { draw(); changed(); }, calmMotion() ? 0 : 650);
      } }, statusFlag(status), el('strong', {}, story.title), el('span', {}, story.community ? 'Community report, not checked yet' : promise.what), el('span', { className: 'pick' }, 'Vote for this'));
      return node;
    };
    box.replaceChildren(
      el('h2', {}, 'Which should reporters follow up first?'),
      el('div', { className: 'ring' }, card(first, second), el('span', { className: 'or', 'aria-hidden': 'true' }, 'or'), card(second, first)),
      open.length > 2 && button('Show me two others', () => { toEnd(first.id, second.id); draw(); }, 'plain')
    );
  };
  draw();
  return { node: box, draw };
}

// ---------- One row on the board ----------
function boardRow(story, changed, removed) {
  const item = itemOf(story);
  const { promise, status } = mostUrgent(story);
  const vote = voteButton(story, changed);
  const affected = affectedButton(story, changed);
  const rank = el('span', { className: 'rank' });
  const bar = el('i');
  const notes = el('ul', { className: 'notes' });
  const noteCount = el('summary');
  const note = el('textarea', { required: true, minLength: 10, maxLength: 600 });

  const paint = (place, most) => {
    vote.paint();
    affected.paint();
    rank.textContent = place;
    const count = Community.count(item);
    bar.parentElement.hidden = !count;
    bar.style.width = `${count ? (count / most) * 100 : 0}%`;
    const updates = Community.updates(item);
    noteCount.textContent = updates.length ? `What people know (${updates.length})` : 'Add what you know';
    notes.replaceChildren(...updates.map(update => el('li', {}, update.body, el('small', {}, `${nice(update.created_at.slice(0, 10))}. Not checked.`))));
  };
  const form = el('form', { onsubmit: async event => {
    event.preventDefault();
    try {
      await Community.addUpdate(item, note.value.trim());
      form.reset();
      toast(Community.shared ? 'Sent. It will appear after a check.' : 'Saved on this device');
      changed();
    } catch {
      toast('That didn’t go through. Try again.');
    }
  } }, el('label', {}, 'What has changed, or what have you seen?', el('small', {}, 'Don’t include names or private details.'), note), el('button', { type: 'submit' }, 'Add this'));

  const node = el('li', { 'data-story': story.id },
    rank,
    el('div', {},
      el('p', { className: 'tags' }, statusTag(status), story.community && el('span', { className: 'tag' }, 'Not checked yet')),
      el('h3', {}, link(story.title, `#p-${promise.id}`)),
      el('p', { className: 'soft small' }, placeOf(story)),
      el('p', {}, story.community ? story.summary : `${promise.what}.`),
      el('div', { className: 'meter', 'aria-hidden': 'true' }, bar),
      el('div', { className: 'row' },
        vote.node, affected.node,
        button('Share', () => share(postText(promise))),
        store.role === 'journalist' && caseToggle(story.id),
        story.community && !Community.shared && button('Remove my report', () => { Community.removeIssue(story.id.slice(2)); toast('Report removed'); removed(); }, 'plain')),
      el('details', {}, noteCount, notes, form)));
  return { story, node, paint };
}

// ---------- Report an issue ----------
function reportDialog(sent) {
  const field = {
    title: el('input', { required: true, minLength: 8, maxLength: 140 }),
    details: el('textarea', { required: true, minLength: 20, maxLength: 2000 }),
    place: el('input', { required: true, minLength: 2, maxLength: 120 }),
    country: el('input', { required: true, minLength: 2, maxLength: 60 }),
    topic: el('select', {}, options(window.TOPICS)),
    since: el('input', { type: 'date', max: today() }),
    source: el('input', { type: 'url', placeholder: 'https://' })
  };
  const send = el('button', { type: 'submit', className: 'main' }, 'Send report');
  const form = el('form', { onsubmit: async event => {
    event.preventDefault();
    send.disabled = true;
    try {
      const text = name => field[name].value.trim();
      await Community.report({ title: text('title'), details: text('details'), place: text('place'), country: text('country'), topic: field.topic.value, since: field.since.value || null, source: safeUrl(text('source')) });
      form.reset();
      box.close();
      toast(Community.shared ? 'Sent. It will appear after a check.' : 'Saved on this device');
      sent();
    } catch {
      toast('Your report didn’t go through. Try again.');
    }
    send.disabled = false;
  } },
    el('h2', {}, 'Report an ignored issue'),
    el('p', {}, 'Tell us what was promised, or what has been ignored.'),
    el('label', {}, 'What is the issue?', el('small', {}, 'One short sentence'), field.title),
    el('label', {}, 'What happened, and who should fix it?', field.details),
    el('div', { className: 'two' },
      el('label', {}, 'Town or area', field.place), el('label', {}, 'Country', field.country),
      el('label', {}, 'Topic', field.topic), el('label', {}, 'Waiting since (optional)', field.since)),
    el('label', {}, 'News link or document (optional)', field.source),
    el('label', { className: 'tick' }, el('input', { type: 'checkbox', required: true }), el('span', {}, 'I haven’t included anyone’s private details, or anything that could put someone in danger.')),
    el('div', { className: 'row' }, send, button('Cancel', () => box.close(), 'plain')));
  const box = el('dialog', { 'aria-label': 'Report an ignored issue' }, form);
  return box;
}

// ---------- The page ----------
const SORTS = {
  'Most votes': (a, b) => Community.count(itemOf(b)) - Community.count(itemOf(a)) || waitingSince(a).localeCompare(waitingSince(b)),
  'Longest wait': (a, b) => waitingSince(a).localeCompare(waitingSince(b)),
  'Newest reports': (a, b) => (b.added || '').localeCompare(a.added || '')
};

const SHORT_LIST = 5; // long lists start with this many items

function community(reporting) {
  let openAll = false;
  const list = el('ol', { className: 'board' });
  const more = button('', () => {
    openAll = true;
    arrange();
    list.children[SHORT_LIST].querySelector('a').focus();
  });
  const note = el('p', { className: 'notice' });
  const sort = el('select', {}, options(Object.keys(SORTS)));
  const topic = el('select', {}, options(['All topics', ...window.TOPICS]));
  let rows = [];

  const build = () => { rows = boardStories().map(story => boardRow(story, refresh, rebuild)); };
  const arrange = () => {
    const shown = rows.filter(row => topic.value === 'All topics' || row.story.topics.includes(topic.value)).sort((a, b) => SORTS[sort.value](a.story, b.story));
    const most = Math.max(0, ...shown.map(row => Community.count(itemOf(row.story))));
    const active = document.activeElement;
    const before = new Map([...list.children].map(node => [node, node.getBoundingClientRect().top]));
    shown.forEach((row, i) => row.paint(i + 1, most));
    more.hidden = openAll || shown.length <= SHORT_LIST;
    more.textContent = `Show all ${shown.length}`;
    list.replaceChildren(...shown.slice(0, more.hidden ? shown.length : SHORT_LIST).map(row => row.node));
    if (list.contains(active)) active.focus({ preventScroll: true });
    if (!calmMotion()) slide(before);
    note.textContent = Community.problem() || (Community.shared ? 'New reports and notes appear after our team has checked them for private details.' : 'Test version: what you add is saved on this device only.');
  };
  const slide = before => {
    for (const [node, top] of before) {
      const move = node.isConnected ? top - node.getBoundingClientRect().top : 0;
      if (move) node.animate([{ transform: `translateY(${move}px)` }, { transform: 'none' }], { duration: 400, easing: 'ease-out' });
    }
  };
  const compare = duel(() => arrange());
  function refresh() { arrange(); compare.draw(); }
  function rebuild() { build(); refresh(); }

  // Show people the report they just sent. On the shared board it stays hidden until it is checked.
  const reportSent = () => {
    openAll = true;
    topic.value = 'All topics';
    rebuild();
    if (!Community.shared) list.querySelector(`[data-story="i-${Community.issues()[0].id}"]`).scrollIntoView({ block: 'center' });
  };
  const dialog = reportDialog(reportSent);
  sort.addEventListener('change', arrange);
  topic.addEventListener('change', arrange);
  rebuild();
  Community.load().then(() => { if (Community.shared) rebuild(); });

  // "#report" in the menu opens this page with the form already showing.
  if (reporting) setTimeout(() => { if (dialog.isConnected) dialog.showModal(); });
  dialog.addEventListener('close', () => {
    if (location.hash !== '#report') return;
    history.replaceState(null, '', '#community');
    drawNav();
  });

  return [
    el('div', { className: 'title' },
      el('div', {}, el('h1', {}, 'You decide what gets followed up'), el('p', { className: 'intro' }, 'Vote, share what you know, or report an issue.')),
      button('Report an issue', () => dialog.showModal(), 'main')),
    compare.node,
    el('div', { className: 'bar' }, el('h2', {}, 'The people’s list'), el('label', {}, 'Sort by', sort), el('label', {}, 'Topic', topic)),
    note,
    list,
    el('div', { className: 'row after' }, more),
    dialog
  ];
}
