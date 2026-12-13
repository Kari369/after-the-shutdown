// The opening: Scoop introduces itself, asks who you are, then personalises the app.

const HOME = { journalist: 'desk', public: 'community' };

const QUESTIONS = {
  journalist: [
    { title: 'What do you report on?', hint: 'Pick every sector that matters to you.', groups: [{ key: 'topics', values: window.TOPICS, many: true }] },
    { title: 'Where do you report?', hint: 'We’ll put stories from there first.', groups: [{ key: 'region', values: REGION_CHOICES }] },
    {
      title: 'How do you work?',
      hint: 'This shapes the advice in your case file.',
      groups: [
        { key: 'experience', label: 'Your experience', values: ['Just starting', 'A few years', 'Investigations'] },
        { key: 'format', label: 'Where you publish', values: ['Articles', 'Radio or podcast', 'Video', 'Social media'] }
      ]
    }
  ],
  public: [
    { title: 'What matters most to you?', hint: 'Pick as many as you like.', groups: [{ key: 'topics', values: window.TOPICS, many: true }] },
    { title: 'Where do you live?', hint: 'We’ll put issues from there first.', groups: [{ key: 'region', values: REGION_CHOICES }] }
  ]
};

// Scoop: a small reporter with a press card in its hat.
function avatar(className) {
  const holder = el('span', { className: `avatar ${className}`, 'aria-hidden': 'true' });
  holder.innerHTML = `<svg viewBox="0 0 120 112">
    <rect x="22" y="38" width="76" height="66" rx="31" fill="#fff" stroke="#111" stroke-width="5"/>
    <g class="eyes"><circle cx="46" cy="69" r="6" fill="#111"/><circle cx="74" cy="69" r="6" fill="#111"/><circle cx="48" cy="67" r="2" fill="#fff"/><circle cx="76" cy="67" r="2" fill="#fff"/></g>
    <path d="M49 84q11 9 22 0" fill="none" stroke="#111" stroke-width="5" stroke-linecap="round"/>
    <path d="M30 45C29 15 42 6 60 14 78 6 91 15 90 45Z" fill="#111"/>
    <path d="M30 36h60v9H30z" fill="#fff" stroke="#111" stroke-width="2"/>
    <rect x="7" y="43" width="106" height="11" rx="5.5" fill="#111"/>
    <g transform="rotate(10 84 25)"><rect x="66" y="15" width="36" height="20" rx="2" fill="#fff" stroke="#111" stroke-width="2.5"/><text x="84" y="28.6" text-anchor="middle" font-family="Arial,sans-serif" font-weight="700" font-size="10" fill="#111">PRESS</text></g>
  </svg>`;
  return holder;
}

// A row of choices. It changes the profile directly.
function choiceGroup({ key, label, values, many }, profile) {
  const group = el('div', { className: 'chips', role: 'group', 'aria-label': label || key });
  const isOn = value => (many ? (profile[key] || []).includes(value) : profile[key] === value);
  const paint = () => [...group.children].forEach((chip, i) => chip.setAttribute('aria-pressed', String(isOn(values[i]))));
  const pick = value => {
    if (!many) profile[key] = isOn(value) ? '' : value;
    else profile[key] = isOn(value) ? profile[key].filter(other => other !== value) : [...(profile[key] || []), value];
    paint();
  };
  group.append(...values.map(value => button(value, () => pick(value), 'chip')));
  paint();
  return el('div', { className: 'choice' }, label && el('h3', {}, label), group);
}

function welcome() {
  const profile = { ...store.profile };
  let role = '';
  const bubble = el('div', { className: 'bubble' });
  const stage = el('div', { className: 'stage' }, avatar('big'), bubble);

  const say = (...parts) => {
    const inside = el('div', { className: 'pop' }, parts);
    const first = !bubble.childElementCount;
    bubble.replaceChildren(inside);
    if (!first) inside.querySelector('h1')?.focus();
  };

  const hello = () =>
    say(
      el('h1', { tabIndex: -1 }, 'Hi, I’m Scoop.'),
      el('p', {}, 'Officials make promises in the news. I help people check what happened next.'),
      el('p', { className: 'ask-who' }, 'Who are you?'),
      el('div', { className: 'roles' }, roleButton('journalist', 'I’m a journalist', 'Find stories that need a follow-up'), roleButton('public', 'I’m not a reporter', 'Vote on issues or report one'))
    );
  const roleButton = (value, title, detail) =>
    el('button', { type: 'button', className: 'role', onclick: () => { role = value; question(0); } }, el('strong', {}, title), el('span', {}, detail));

  const question = index => {
    const steps = QUESTIONS[role];
    const step = steps[index];
    const next = () => {
      if (index === 0 && !(profile.topics || []).length) toast('Pick at least one');
      else if (index + 1 < steps.length) question(index + 1);
      else personalise();
    };
    say(
      el('p', { className: 'small soft' }, `Question ${index + 1} of ${steps.length}`),
      el('h1', { tabIndex: -1 }, step.title),
      el('p', {}, step.hint),
      step.groups.map(group => choiceGroup(group, profile)),
      el('div', { className: 'row' }, button(index + 1 < steps.length ? 'Next' : 'Open my app', next, 'main'), button('Back', () => (index ? question(index - 1) : hello()), 'plain'))
    );
  };

  const personalise = () => {
    const found = matchStories(profile, window.STORIES).length;
    Object.assign(store, { role, profile });
    save();
    const steps = [`Reading ${window.STORIES.length} checked stories`, `Matching ${profile.topics.join(', ').toLowerCase()}`, `${plural(found, 'story').replace('storys', 'stories')} found for you`];
    say(el('h1', { tabIndex: -1 }, 'Personalising your experience'), el('ul', { className: 'progress' }, steps.map(words => el('li', {}, words))));
    stage.classList.add('busy');
    setTimeout(() => {
      if (!stage.isConnected) return;
      location.hash = HOME[role];
      scoopWaves();
    }, calmMotion() ? 900 : 2800);
  };

  hello();
  return [el('section', { className: 'welcome' }, stage, ticker())];
}

// Real waits from the checked stories, like a news ticker.
function ticker() {
  const items = window.STORIES.map(story => ({ story, ...mostUrgent(story) })).filter(item => item.status.kind === 'late' || item.status.kind === 'open');
  const row = hidden => el('ul', { 'aria-hidden': hidden && 'true' }, items.map(({ story, status }) => el('li', {}, el('b', {}, status.label), ` ${story.title}`)));
  return el('div', { className: 'ticker' }, row(false), row(true));
}
