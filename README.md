# Work Terminal – demo

A work dashboard you can show to anyone: inbox, tasks, letters, minutes, expenses, certificates, events, contacts, company papers, payments and a security check.

Everything in it is made up. The company is **Kestrel Bay Logistics, Inc.**, a fictional logistics firm. The person using it is **Alex Rivera**, and the president is **Evelyn Hart**.

![Inbox: new files found, renewal reminder and the priority list](docs/screenshots/inbox.jpg)

| Security check | Create a letter |
|---|---|
| ![Security: a payment scam email is caught](docs/screenshots/security.jpg) | ![Create: a letter from a short description](docs/screenshots/create.jpg) |
| **Mail** | **Events** |
| ![Mail: one-line summaries of each email](docs/screenshots/mail.jpg) | ![Events: files and emails kept together](docs/screenshots/events.jpg) |

## What it does

- **Inbox:** says what each person wants and by when, and lists what needs a reply first.
- **Create:** turns a short request into letters, minutes, attendance sheets, certificates and expense reports, as PDFs.
- **Security:** spots payment scams and look-alike addresses, and moves them out of the inbox.
- **Events and company papers:** keeps emails, files and receipts together, and warns before a permit or policy expires.
- **Assistant box:** ask in plain words, such as "Who still owes Kestrel Bay money?"

## Tech stack

Plain HTML, CSS and JavaScript with no build step. PDF.js, pdf-lib, jsPDF, Mammoth, docx-preview and SheetJS handle documents in the browser. Claude does the writing when the page is opened in Claude, with a scripted fallback offline.

## Two ways to open it

**1. As your private Claude page (best for a demo).** Open the page called "Work Terminal – demo" in Claude. Here Claude does the writing for real: type any letter, email, notes or question and it writes from your words. The top line says **Claude writes live**. The first time, Claude asks you to allow it once: tap Allow. You must be signed in to Claude and online.

**2. As a file, with no internet.** Double-click `index.html` (use Chrome). Everything still works, but the writing comes from a fixed script, so it only looks good on the sample cases. The top line says **scripted answers**. This is your backup if the internet fails.

Press **Enter** on the start screen.

**Start over:** open it in a new browser tab, or use Settings → Demo → *Reset the demo*. Reloading the same tab keeps what you did.

## What is real and what is acted

Say this plainly if someone asks:

- **The screens and tools are real.** PDFs, Word previews, the viewer, the send checks and the security rules all run in the browser.
- **The writing is real when the top line says "Claude writes live".** Letters, replies, summaries, minutes, certificates and answers in the assistant box are written by Claude from what you type. It also reads photos of receipts and sign-in sheets you add. Only made-up sample data and what you type are sent to Claude.
- **There is a safety net.** If Claude is slow or not reachable, the old scripted answer is used so the demo does not stop. The top line then says "backup answer used" for a few seconds.
- **The mailbox, calendar and files are a small stand-in** inside the page. "Send" only adds the email to the pretend Sent folder. Nothing ever leaves the page. Some people then write back by themselves after a few seconds.
- **Some answers are always scripted,** because they are screen actions and should be the same every time: who owes money, payment reminders, the security check, the weekly report, tasks, opening a section.
- **The microphone button does not listen.** It types a sample question, so no sound leaves the computer.
- **The sample buttons are scripted.** *Try 3 sample receipts*, *Try a sample signed sheet* and *Use sample notes* always give the same result, which is useful if you want no surprises.

## New: summarise any email

At the top of the Inbox, open **Summarise any email – paste it here**. Paste any email, or tap *Try a sample email*, then *Summarise*. You get who wants what, by when, and what is still open. *Draft a reply* writes an answer you can copy. Nothing is sent. With no internet you get a simpler summary that only picks out the questions, dates and amounts.

## A 2–3 minute walkthrough

Turn the sound on if the room suits it.

1. **Start (10 s).** Press Enter. "This is one screen for a small office's whole day."
2. **Inbox (25 s).** Point to *Needs reply* and the one-line summaries. "It reads the mail, says what each person wants, and the deadline."
3. **Reply (35 s).** Open *Mail*, open *Keynote slides and travel*, press *Reply*, then *Draft it for me*. Point to the box that checks the address. Press *Send* twice. The number in Priority drops.
4. **A letter (40 s).** In the box at the bottom, type `Write a thank-you letter to Dana Whitlock`. Press *Inspect* on the letter. Then press *Make it shorter*.
5. **Money (15 s).** Ask `Who still owes Kestrel Bay money?`, then press *Remind Juniper Foods*.
6. **Security (35 s).** Open *Security*. "An email with a zero in place of the letter o asked us to pay a new bank account. It was taken out of the inbox before anyone could act on it." For more drama, press *Send demo emails* twice at the bottom. Six of the seven are caught and the alarm sounds.
7. **Close (10 s).** Open *Events* and *Supply Chain Summit*, then tap any file. "Every email, file and receipt for an event, in one place."

**Show that it is real (needs "Claude writes live"):** ask the viewer for any topic. Create → Letter, type their request, Generate. Or paste their own notes into Create → Minutes. Or open *Summarise any email* in the Inbox and paste any email. Do not paste real private emails in front of an audience.

**Good extras:** Create → Expenses → *Try 3 sample receipts* → Generate. Create → Minutes → *Use sample notes* → Generate. *Easy mode*, top right, for people who want only a chat.

**More to ask the assistant:** What needs my reply today? · Find the venue contract · Prep me for the planning meeting · Show me the summit program · Add a task: order name badges · Make an SOA for Tideline Freight Systems, Silver sponsorship, 4,000 · Weekly report · Show the held emails

## Make it your own

| To change | Edit |
|---|---|
| Company name, product name, address, people in charge, bank, currency, main event | `demo-data/company.js` |
| Other people and their companies | `demo-data/people.js` |
| Emails, drafts and the meeting invite | `demo-data/mail.js` |
| Documents and pictures (written as text, drawn when opened) | `demo-data/files.js` |
| Events, tasks, payments, company papers, templates | `demo-data/records.js` |
| What the assistant knows and suggests | `demo-data/assistant.js` |
| Colours | the `:root` lines at the top of `app/styles.css` |

Start with `company.js`. Save, then open a new tab. Every screen, email and PDF follows it.

Tips:

- Change `BOSS`, `BOSS_FULL`, `BOSS_LAST` and `BOSS_EMAIL` together. Do the same for the four `USER_` lines and for `SHORT`, `MARK1` and `MARK2`.
- Keep addresses on `example.com`. Nobody can own it, so nothing can reach a real person.
- The sample story is about a logistics firm. For a different trade, the wording in `mail.js`, `files.js` and `records.js` needs a rewrite as well.
- Dates are counted from today, so the demo never looks old. `D(17)` means "17 days from now".
- If a screen goes blank after an edit, a quote mark or comma is usually missing in the file you changed.

## What is in the folder

- `index.html` – the page
- `demo-data/` – everything made up (edit this)
- `app/app.js`, `app/styles.css` – the product
- `app/demo-*.js`, `app/start.js` – the stand-in mailbox, files and assistant
- `app/demo-live-ai.js` – lets Claude do the writing when the page is opened in Claude, and falls back to the script when it is not
- `app/vendor/` – nine free code libraries and two fonts, kept here so the demo works offline. Their licences are listed in `app/vendor/LICENSES.md`
