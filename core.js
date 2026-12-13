// Shared tools: saving, dates, promise status and story matching. No page code lives here.

// ---------- Saving (in this browser only) ----------
const STORE_KEY = 'after-the-shutdown-v1';
const store = { role: '', profile: {}, stories: [], logs: {}, chosen: [], talk: [], caseTitle: '', angle: '' };
try {
  Object.assign(store, JSON.parse(localStorage.getItem(STORE_KEY)) || {});
} catch {
  // Saving may be blocked. The app still works for this visit.
}

function save() {
  try {
    localStorage.setItem(STORE_KEY, JSON.stringify(store));
  } catch {
    toast('Your browser blocked saving. Copy anything you need.');
  }
}

// ---------- Page helpers ----------
const $ = id => document.getElementById(id);

// Builds page elements. Text is always added as text, so pasted stories can't run code.
function el(tag, props, ...children) {
  const node = document.createElement(tag);
  for (const [name, value] of Object.entries(props || {})) {
    if (value === undefined || value === null || value === false) continue;
    if (name.startsWith('on')) node.addEventListener(name.slice(2), value);
    else if (name in node && name !== 'list') node[name] = value;
    else node.setAttribute(name, value);
  }
  node.append(...children.flat(Infinity).filter(child => child || child === 0));
  return node;
}

const button = (label, onclick, className = '') => el('button', { type: 'button', className, onclick }, label);
const link = (label, href, className = '') => el('a', { href, className }, label);
const outsideLink = (label, href, className = '') => el('a', { href, className, target: '_blank', rel: 'noopener' }, label);
const options = values => values.map(value => el('option', { value }, value));
const calmMotion = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

let toastTimer;
function toast(words) {
  $('toast').textContent = words;
  $('toast').className = 'on';
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    $('toast').className = '';
  }, 2600);
}

async function copy(text) {
  try {
    await navigator.clipboard.writeText(text);
    toast('Copied');
  } catch {
    toast('Copying was blocked. Select the text and copy it yourself.');
  }
}

async function share(text) {
  try {
    await navigator.share({ text });
  } catch (error) {
    if (!error || error.name !== 'AbortError') copy(text); // sharing isn't available here, so copy instead
  }
}

const safeUrl = url => (/^https?:\/\//i.test(url || '') ? url : '');

// ---------- Dates and words ----------
const DAY = 86400000;
const pad = n => String(n).padStart(2, '0');
const asTime = date => Date.parse(date + 'T00:00:00Z');
const days = (from, to) => Math.round((asTime(to) - asTime(from)) / DAY);
const addDays = (date, n) => new Date(asTime(date) + n * DAY).toISOString().slice(0, 10);
const number = n => n.toLocaleString('en');
const plural = (n, word) => `${number(n)} ${word}${n === 1 ? '' : 's'}`;
const lower = words => words.charAt(0).toLowerCase() + words.slice(1);

function today() {
  const now = new Date();
  return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
}
function nice(date) {
  return new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' }).format(asTime(date));
}

// ---------- Stories and promises ----------
const REGION_CHOICES = [...window.REGIONS, 'Anywhere'];
const savedStories = () => [...store.stories, ...window.STORIES];
const everyStory = () => [...savedStories(), ...Community.issues().map(issueAsStory)];
const findStory = id => everyStory().find(story => story.id === id);
const promisesOf = story => story.promises.map(promise => ({ ...promise, story }));
const findPromise = id => everyStory().flatMap(promisesOf).find(promise => promise.id === id);
const isChecked = story => !story.mine && !story.community;
const placeOf = story => [story.place, story.country === 'Other' ? '' : story.country].filter(Boolean).join(', ');
const promiseText = p => (isChecked(p.story) ? lower(p.what) : p.what); // pasted sentences keep their own capitals

const logOf = id => store.logs[id] || [];

// A new date from an official replaces the old one, but the old one stays in the log.
function dueOf(promise) {
  const moved = logOf(promise.id).filter(entry => entry.result === 'newdate' && entry.newDue);
  return moved.length ? moved[moved.length - 1].newDue : promise.due;
}

// "rank" sorts the most urgent first: due soon, overdue, waiting, missed, due later, no date, kept.
function statusOf(promise) {
  const due = dueOf(promise);
  if (logOf(promise.id).some(entry => entry.result === 'kept')) {
    return { kind: 'kept', label: 'Kept', note: 'Marked as kept in your log', number: null, rank: 9 };
  }
  if (promise.outcome === 'missed') {
    return { kind: 'missed', label: 'Missed', note: `Ended ${nice(due)}`, number: null, rank: 2 };
  }
  if (due) {
    const late = days(due, today());
    if (late > 0) {
      return { kind: 'late', label: `${plural(late, 'day')} overdue`, note: `Due ${nice(due)}`, number: late, unit: late === 1 ? 'day overdue' : 'days overdue', rank: 1 };
    }
    if (late === 0) return { kind: 'soon', label: 'Due today', note: nice(due), number: 0, unit: 'days left: due today', rank: 0 };
    const soon = late >= -30;
    return { kind: soon ? 'soon' : 'ahead', label: `Due in ${plural(-late, 'day')}`, note: nice(due), number: -late, unit: late === -1 ? 'day left' : 'days left', rank: soon ? 0 : 3 };
  }
  if (promise.since) {
    const waiting = days(promise.since, today());
    return { kind: 'open', label: `Waiting ${plural(waiting, 'day')}`, note: 'No deadline was given', number: waiting, unit: waiting === 1 ? 'day waiting' : 'days waiting', rank: 1.5 };
  }
  return { kind: 'open', label: 'No deadline given', note: 'Ask for a date', number: null, rank: 4 };
}

// Overdue promises put the longest wait first. Promises due soon put the nearest date first.
function byUrgency(a, b) {
  if (a.status.rank !== b.status.rank) return a.status.rank - b.status.rank;
  const gap = (a.status.number || 0) - (b.status.number || 0);
  return a.status.rank === 0 || a.status.rank === 3 ? gap : -gap;
}
const withStatus = promise => ({ promise, status: statusOf(promise) });
const mostUrgent = story => promisesOf(story).map(withStatus).sort(byUrgency)[0];
const waitingSince = story => story.promises.map(p => p.due || p.since).filter(date => date && days(date, today()) > 0).sort()[0] || '9999';

function silenceOf(promise) {
  const log = logOf(promise.id);
  const asked = log.filter(entry => entry.result === 'asked' || entry.result === 'silent');
  if (!asked.length) return '';
  if (log.some(entry => ['replied', 'newdate', 'kept'].includes(entry.result))) return `Last update ${nice(log[log.length - 1].date)}.`;
  return asked.length === 1 ? `Asked on ${nice(asked[0].date)}. No reply recorded.` : `Asked ${asked.length} times since ${nice(asked[0].date)}. No reply recorded.`;
}

// ---------- Matching ----------
// Simple on purpose, so we can explain it: topic first, then region, then what suits the reporter.
function matchStories(profile, stories) {
  const wanted = profile.topics || [];
  return stories
    .map(story => {
      const topics = (story.topics || []).filter(topic => wanted.includes(topic));
      const inRegion = Boolean(profile.region) && [].concat(story.region || []).includes(profile.region);
      let score = topics.length * 3 + (inRegion ? 4 : 0);
      if (profile.experience === 'Just starting' && story.promises.length === 1) score += 1;
      if (profile.experience === 'Investigations' && story.promises.length > 1) score += 1;
      return { story, score, reasons: [...topics, inRegion && profile.region].filter(Boolean) };
    })
    .filter(match => match.score && match.reasons.some(reason => wanted.includes(reason)))
    .sort((a, b) => b.score - a.score || byUrgency(mostUrgent(a.story), mostUrgent(b.story)));
}
