# After the Shutdown

Officials make promises while a story is in the news. After the headlines, who checks? After the Shutdown helps journalists find neglected stories and turn them into the next one.

Built for the Blindspot hackathon, 12 to 13 December 2026.

![The Stories page on a computer. The top story is 387 typhoon homes in Bogo City, 869 days overdue.](images/computer-stories.png)

## What it does

1. **Meet Scoop.** A small reporter asks whether you're a journalist, then what you cover or care about, and personalises the app.
2. **Find a story.** Journalists see unfinished promises that fit their work, with sources.
3. **Follow it up.** Each story has interview questions, a records request, a share image, a radio script and a log for every reply or silence.
4. **Build a case file.** Add your own angle, then copy, save, print, email or send it on WhatsApp. You can also copy a handover link, so another reporter can open the case on their own device and carry on.
5. **Hear from the public.** Anyone can compare issues, vote, say "This affects me", add what they know or report an ignored issue.

| Meet Scoop | Open a story | Ask Scoop | Hear from the public |
|:---:|:---:|:---:|:---:|
| <img src="images/phone-welcome.png" width="170" alt="Scoop asks whether you are a journalist"> | <img src="images/phone-story.png" width="170" alt="One story, with the days overdue, who is responsible and the source"> | <img src="images/phone-scoop.png" width="170" alt="Scoop answers a typed question about homes in the Philippines"> | <img src="images/phone-community.png" width="170" alt="The community page, where people vote on which story to follow up"> |

You can also type to Scoop. It finds stories by country or topic, answers questions about the app, and says so when it can't help.

It starts with nine real stories from nine countries. You can also paste an old news story, and the app will look for promises in it.

## Run it

Put all the files in one folder and open `index.html` in a browser. There is nothing to install.

To put it online with GitHub Pages: open the repository's **Settings**, choose **Pages**, pick the `main` branch and save.

## Put it on your phone

The online version can be installed like an app. It gets its own icon, opens full screen and works without internet after the first visit.

- **Android:** open the page in Chrome, tap the three dots, then **Add to Home screen** or **Install app**.
- **iPhone:** open the page in Safari, tap **Share**, then **Add to Home Screen**.

We tested the install file and offline use in one browser on a computer. We haven't tested installing it on a phone yet.

## Turn on shared votes

Without this step, votes, notes and reports are saved only on your own device. We have not tested these steps with a real database yet.

1. Create a free project at [supabase.com](https://supabase.com).
2. Open the SQL editor, paste in `database.sql` and press **Run**.
3. Copy the project URL and the **publishable** key into `config.js`. Never use the secret key.
4. Vote on one device and check that the total changes on another.
5. Send a test report and a test note. Check that both stay hidden until you approve them.

To approve something, open the `issues` or `updates` table and change `approved` to `true`.

## The AI chat

Scoop answers typed messages with simple rules, not AI. It looks for a country, place or topic in our stories, then for a question about the app. If nothing fits, or someone types nonsense, it says so instead of guessing. It only understands English.

There is one exception. When the page is opened inside Claude, Claude answers instead, using the visitor's own account. That way, the code needs no secret key.

## Files

| File | What it is |
|---|---|
| `index.html`, `style.css` | The page and its look |
| `app.js` | Stories, the add-a-story page and moving between pages |
| `welcome.js` | Scoop's opening questions |
| `assistant.js`, `answers.js` | Scoop's chat, and the rules for typed messages |
| `app.webmanifest`, `offline.js`, `icon-192.png`, `icon-512.png` | Let phones install the app and open it offline |
| `casefile.js` | Questions, letters, share images, contact log and case file |
| `community.js`, `config.js`, `database.sql` | Votes, notes, reports and the shared database |
| `core.js` | Saving, dates, promise status and matching |
| `finder.js` | The promise finder |
| `data.js` | The stories, sources and information laws |
| `embed.html` | A live counter for news websites |
| `images` | Pictures for this page, taken on 13 December 2026 |
| `tests.html` | 61 checks. Open it in a browser to run them. |
| `RESEARCH.md` | Sources, rivals, testing and limits |

## Old code

**We used no code from before the event.** Kickoff was at 7 PM Lagos time on 12 December 2026. The first code file was written at 11:02 AM on 13 December.

We wrote the first versions in a folder without Git, so this repository's history starts when we uploaded them. The only outside material is two free fonts from Google Fonts, Libre Franklin and Source Serif 4. We used no code libraries or templates.

## AI tools

| Tool | What we used it for |
|---|---|
| Claude (Opus 5.5, in the Claude desktop app) | Wrote the code and the first drafts of these documents from our instructions. Also helped with research, checking sources and testing. |
| Claude (a teammate's separate chat) | Reviewed the project against the judging rules |
| Gemini | Gave feedback on the design |

The app itself uses no AI on the public site. When it's opened inside Claude, Claude can answer typed messages. We have not tested those answers yet.

## Feedback from journalists

We contacted newsrooms and multiple journalists. Due to the 24-hour time limit, we were unable to secure responses and feedback. We are actively securing communication with reporters to get their feedback on how the app could help them follow up on old stories.

## Who did what

| Person | What they did |
|---|---|
| Karinate | Directed the app and its design with Claude, tried each version, tested it on a real phone, chose what to change, and contacted journalists and newsrooms |
| Gurman | Team captain. Coordinated the team and its time, evaluated the app and oversaw changes, checked some of our conclusions, contacted a journalist, made the video and submitted the entry |
| Aadi | Helped shape the project and break down the analysis, gave ideas for its development and evaluation, did some of the research and verified some sources |

## Limits

It can't force an official to answer, and it can't prove that a promise was broken. Read [RESEARCH.md](RESEARCH.md) for sources, test results and everything it can't do yet.
