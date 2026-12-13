// Promise finder: suggests sentences in a news story that look like official promises or orders.
// It uses simple rules, not an AI model, so the story never leaves the reader's browser.
// Every suggestion must be checked by a person before it is saved.

(function () {
  const MONTH = '(?:jan(?:uary)?|feb(?:ruary)?|mar(?:ch)?|apr(?:il)?|may|june?|july?|aug(?:ust)?|sept?(?:ember)?|oct(?:ober)?|nov(?:ember)?|dec(?:ember)?)\\.?';
  const MONTHS = ['jan', 'feb', 'mar', 'apr', 'may', 'jun', 'jul', 'aug', 'sep', 'oct', 'nov', 'dec'];
  const NUMBERS = { one: 1, two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8, nine: 9, ten: 10, twelve: 12, thirty: 30, sixty: 60, ninety: 90 };
  const BEFORE = '(?:by|before|no later than|on or before|until|deadline of|deadline is|due)\\s+(?:the\\s+)?';

  const PROMISED = /\b(promised|promises|pledged|pledges|vowed|vows|committed to|commits to|undertook to|guaranteed|guarantees|assured)\b/i;
  const ORDERED = /\b(ordered|orders|directed|directs|instructed|must|is to|are to|has to|have to|shall|required to)\b/i;
  const AGREED = /\b(agreed to|agrees to|set aside|approved|approves|earmarked|allocated|announced plans|announced a plan|plans to|aims to)\b|\btold\b.{0,40}\bto expect\b/i;
  const FUTURE = /\b(will|would)\b/i;
  const ACTION = /\b(pay|paid|payment|compensat\w*|clean\w*|remov\w*|relocat\w*|rehabilitat\w*|resettl\w*|releas\w*|publish\w*|build\w*|rebuild\w*|repair\w*|replac\w*|test\w*|treat\w*|clos\w*|shut\w*|install\w*|provid\w*|complet\w*|finish\w*|fund\w*|investigat\w*|refund\w*|restor\w*|deliver\w*|submit\w*|file|mov\w*|plant\w*|drill\w*|rehous\w*|improv\w*|hire|set up|results?)\b/i;
  const ACTOR = /\b(government|ministry|minister|court|judge|agency|authority|council|commissioner|governor|president|company|companies|factory|factories|board|commission|treasury|officials?|state|parliament|committee|department|corporation|mayor|senator|cabinet|operator|owners?)\b/i;
  const AMOUNT = /(?:[$€£₦₹]\s?\d|\b(?:Sh|KSh|Rs|N|US\$)\.?\s?\d|\b\d[\d,.]*\s(?:million|billion|crore|lakh|families|homes|houses|people|residents|households|wells|schools)\b)/i;
  const UNSURE = /\b(could|might|likely|probably|forecast|hopes?|if|may be able)\b/i;
  const PERSONAL = /\b(I|we|you|my|fans|season|match|weather|rain)\b/;

  const iso = d => d.toISOString().slice(0, 10);
  const utc = (y, m, d) => new Date(Date.UTC(y, m, d));
  const monthIndex = s => MONTHS.indexOf(s.toLowerCase().slice(0, 3));
  const lastDay = (y, m) => utc(y, m + 1, 0);

  // Turns words such as "by 15 December 2026" or "within 90 days" into a date.
  function findDeadline(sentence, storyDate) {
    const start = new Date(storyDate + 'T00:00:00Z');
    const year = start.getUTCFullYear();
    const roll = make => { const d = make(year); return d < start ? make(year + 1) : d; };
    let m;

    m = sentence.match(new RegExp(BEFORE + '(' + MONTH + ')\\s+(\\d{1,2})(?:st|nd|rd|th)?(?:,?\\s+(\\d{4}))?\\b', 'i'));
    if (m) { const mo = monthIndex(m[1]), d = +m[2]; return { date: iso(m[3] ? utc(+m[3], mo, d) : roll(y => utc(y, mo, d))), words: m[0] }; }

    m = sentence.match(new RegExp(BEFORE + '(\\d{1,2})(?:st|nd|rd|th)?\\s+(?:of\\s+)?(' + MONTH + ')(?:,?\\s+(\\d{4}))?\\b', 'i'));
    if (m) { const mo = monthIndex(m[2]), d = +m[1]; return { date: iso(m[3] ? utc(+m[3], mo, d) : roll(y => utc(y, mo, d))), words: m[0] }; }

    m = sentence.match(new RegExp(BEFORE + '(?:end of\\s+)?(' + MONTH + ')\\s+(\\d{4})\\b', 'i'));
    if (m) return { date: iso(lastDay(+m[2], monthIndex(m[1]))), words: m[0] };

    m = sentence.match(/\bwithin\s+(?:the\s+next\s+)?(\d+|[a-z]+)\s+(day|week|month|year)s?\b/i);
    if (m) {
      const n = +m[1] || NUMBERS[m[1].toLowerCase()];
      if (n) {
        const d = new Date(start);
        const unit = m[2].toLowerCase();
        if (unit === 'day') d.setUTCDate(d.getUTCDate() + n);
        if (unit === 'week') d.setUTCDate(d.getUTCDate() + n * 7);
        if (unit === 'month') d.setUTCMonth(d.getUTCMonth() + n);
        if (unit === 'year') d.setUTCFullYear(d.getUTCFullYear() + n);
        return { date: iso(d), words: m[0] };
      }
    }

    m = sentence.match(new RegExp(BEFORE + '(?:end of\\s+)?(20\\d{2})\\b', 'i'));
    if (m) return { date: iso(utc(+m[1], 11, 31)), words: m[0] };

    if ((m = sentence.match(/\bby (?:the )?end of (?:the|this) year\b/i))) return { date: iso(utc(year, 11, 31)), words: m[0] };
    if ((m = sentence.match(/\bby (?:the )?end of next year\b/i))) return { date: iso(utc(year + 1, 11, 31)), words: m[0] };
    if ((m = sentence.match(/\bby (?:the )?end of (?:the|this) month\b/i))) return { date: iso(lastDay(year, start.getUTCMonth())), words: m[0] };

    m = sentence.match(new RegExp('\\b(?:by|before)\\s+last\\s+(' + MONTH + ')(?=[\\s,.;]|$)', 'i'));
    if (m) { const mo = monthIndex(m[1]); const d = lastDay(year, mo); return { date: iso(d < start ? d : lastDay(year - 1, mo)), words: m[0] }; }

    m = sentence.match(new RegExp(BEFORE + '(?:end of\\s+)?(' + MONTH + ')(?=[\\s,.;]|$)', 'i'));
    if (m) return { date: iso(roll(y => lastDay(y, monthIndex(m[1])))), words: m[0] };

    return null;
  }

  function findWho(sentence) {
    let m = sentence.match(/^(.{3,160}?)\s+(?:was|were|is|are|been)\s+(?:also\s+)?(?:ordered|directed|instructed|required|told)\b/i);
    if (m) return tidy(m[1]);
    m = sentence.match(/\b(?:ordered|directed|instructed)\s+(?:that\s+)?(?!to\b)(.{3,90}?)\s+(?:to|must)\b/i);
    if (m) return tidy(m[1]);
    m = sentence.match(/^(.{3,110}?)\s+(?:has |have |had |also |now )*(?:promised|promises|pledged|pledges|vowed|vows|committed|commits|undertook|guaranteed|agreed|agrees|approved|approves|allocated|earmarked|announced|set aside|will|would|must|shall|is to|are to|has to|have to)\b/i);
    return m ? tidy(m[1]) : '';
  }

  // Keeps the last part of a long opening, so "Officials said the state" becomes "the state".
  const tidy = s => s.split(/\b(?:after|because|while|when|said|says|that)\b/i).pop().trim().replace(/^(?:on|in|last|this|after|earlier)\b[^,]{0,40},\s*/i, '').replace(/^["“]/, '').trim();

  function splitSentences(text) {
    return text
      .replace(/\b(Dr|Mr|Mrs|Ms|Prof|Rs|No|St|Hon|Gov|Sen|Inc|Ltd|Co|vs|Sh)\./g, '$1․')
      .split(/(?<=[.!?]["”’)]?)\s+(?=["“‘(]?[A-Z0-9$₦₹])|\n+/)
      .map(s => s.replace(/․/g, '.').trim())
      .filter(s => s.length > 25);
  }

  function score(sentence, deadline) {
    const trigger = PROMISED.test(sentence) ? 3 : ORDERED.test(sentence) || AGREED.test(sentence) ? 2 : FUTURE.test(sentence) ? 1 : 0;
    const action = ACTION.test(sentence);
    if (!trigger || (!action && !deadline)) return 0;
    let n = trigger + (action ? 1 : 0);
    if (deadline) n += 2;
    if (ACTOR.test(sentence)) n += trigger === 1 ? 2 : 1; // "the council will repair" needs a named body to count
    if (AMOUNT.test(sentence)) n += 1;
    if (!deadline && /\bwithin (?:days|weeks|months|a year)\b/i.test(sentence)) n += 1;
    if (UNSURE.test(sentence)) n -= 1;
    if (PERSONAL.test(sentence)) n -= 2;
    if (sentence.endsWith('?')) n -= 3;
    return n;
  }

  function findPromises(text, storyDate) {
    return splitSentences(text).map(sentence => {
      const deadline = findDeadline(sentence, storyDate);
      return { text: sentence, who: findWho(sentence), due: deadline ? deadline.date : '', dueWords: deadline ? deadline.words : '', score: score(sentence, deadline) };
    }).filter(p => p.score >= 4).sort((a, b) => b.score - a.score);
  }

  window.PromiseFinder = { findPromises, findDeadline, splitSentences };
})();
