# Work Terminal – demo

A work dashboard you can show to anyone: inbox, tasks, letters, minutes, expenses, certificates, events, contacts, company papers, payments and a security check.

Everything in it is made up. The company is **Kestrel Bay Logistics, Inc.**, a fictional logistics firm. The person using it is **Alex Rivera**, and the president is **Evelyn Hart**.

**[Open the demo](https://paking823-cpu.github.io/work-terminal-demo/)** (best on a computer, no account needed, answers are scripted)

![Home: one box to ask in, and what matters today](docs/screenshots/home.jpg)

| Financial statements | Accountant |
|---|---|
| ![Finances: money in and out by month for 2025](docs/screenshots/finance.jpg) | ![Accountant: bills read and checked, waiting for approval](docs/screenshots/accountant.jpg) |
| **Security check** | **Create a letter** |
| ![Security: a payment scam email is caught](docs/screenshots/security.jpg) | ![Create: a letter from a short description](docs/screenshots/create.jpg) |

## What it does

- **Simple home:** one box to ask anything, and four plain lines about today. Choose who is using it (Alex, Grace or Evelyn) and the lines change to what that person needs.
- **Finances in the chat:** ask "show me the financial statements for 2025" and get graphs, profit and loss, balance sheet and cash flow, with a spreadsheet or PDF to save. It also does a trial balance, a three-month forecast, the profit margin and "can we hire 2 people at 3,000 a month?".
- **Inbox:** says what each person wants and by when, and lists what needs a reply first.
- **Create:** turns a short request into letters, minutes, attendance sheets, certificates and expense reports, as PDFs.
- **Accountant:** reads the bills that arrive by email, checks them, and lists what to pay. A person approves, pays from the bank, then taps *Mark as paid*. It never pays anyone.
- **Everyday help:** "mark the first task done", "Juniper paid us", "undo that", "what is 15% of 2400", "how do I attach a file", "make the text bigger".
- **Security:** spots payment scams and look-alike addresses, and moves them out of the inbox.
- **Events and company papers:** keeps emails, files and receipts together, and warns before a permit or policy expires.
- **Assistant box:** ask in plain words, such as "Who still owes Kestrel Bay money?"

## Tech stack

Plain HTML, CSS and JavaScript with no build step. PDF.js, pdf-lib, jsPDF, Mammoth, docx-preview and SheetJS handle documents in the browser. Claude does the writing when the page is opened in Claude, with a scripted fallback offline.

## Three ways to open it

**1. As your private Claude page (best for a demo).** Open the page called "Work Terminal – demo" in Claude. Here Claude does the writing for real: type any letter, email, notes or question and it writes from your words. The top line says **Claude writes live**. The first time, Claude asks you to allow it once: tap Allow. You must be signed in to Claude and online.

**2. As a file, with no internet.** Double-click `index.html` (use Chrome). Everything still works, but the writing comes from a fixed script, so it only looks good on the sample cases. The top line says **scripted answers**. This is your backup if the internet fails.

**3. As a web link.** [Open the demo](https://paking823-cpu.github.io/work-terminal-demo/) in any browser. It works like the file: scripted answers and no account. Anyone with the link can open it.

It opens on the simple home. For every section in one screen, press **All tools**, then **Full view**. **Simple view**, top right, brings you back.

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

## The simple demo (3 minutes)

Before you start: All tools → Settings → *Reset the demo*.

1. Point to the home. "This is the whole app: ask anything, and see today in four lines."
2. At **Using it as**, choose **Evelyn, President**. Now it shows profit, cash, what needs approval and any warning.
3. Press **Brief me**. The whole company on one page.
4. Ask `show me the financial statements for 2025`. Move over the graphs, then open *Balance sheet*.
5. Ask `Can we afford a truck for $60,000?`
6. Ask `What bills do we need to pay?` and press **Approve the 2 with no problems**. Nothing is paid.
7. Choose **Grace** or **Alex** to show that each person gets their own page.

**More to ask:** Trial balance · Forecast the next three months · Where can we save money? · Will we run out of cash? · Save the 2025 statements as PDF · How are we doing this year? · Compare 2024 and 2025 · Second quarter 2025 profit · How much did we spend on fuel? · Who are our biggest customers? · Who still owes us money? · Which invoices are overdue? · What meetings do I have? · What needs my reply today? · What can you do?

The finance figures are made up. Finance answers, bills and the briefing are worked out by the app itself, so they are the same every time, with or without Claude. "Using it as" is a view for the demo. It is not a login and does not hide anything from anyone.

## The Accountant demo (3 minutes)

Before you start: Settings → Demo → *Reset the demo*, then open **Accountant** from *All tools*.

1. "These are bills that came in by email. The app already read them." Open one. The document is on the left, the numbers it read are on the right.
2. Press **Receive the next email**. A new bill arrives and is read. Press it again for the next ones, six in all.
3. Point to the red ones: a bill whose sums are wrong, a bill sent twice, and a scam that changed the bank account. They are stopped and not counted.
4. On the bill with the wrong sum, ask the supplier for a corrected one. It arrives a few seconds later.
5. Press **Approve … with no problems**, then **Save as spreadsheet**.
6. Say: "It prepares the work and you approve it. It never pays anyone."

**Add a PDF or photo** reads your own file. PDFs with real text work offline. Photos and scans need Claude. The emails arrive by button because the mailbox is pretend.

## A 2–3 minute walkthrough of the full view

Press *All tools*, then *Full view* first.

Sound is off at the start. Press *Sound off* at the top to turn it on.

1. **Start (10 s).** "This is one screen for a small office's whole day."
2. **Inbox (25 s).** Point to *Needs reply* and the one-line summaries. "It reads the mail, says what each person wants, and the deadline."
3. **Reply (35 s).** Open *Mail*, open *Keynote slides and travel*, press *Reply*, then *Draft it for me*. Point to the box that checks the address. Press *Send* twice. The number in Priority drops.
4. **A letter (40 s).** In the box at the bottom, type `Write a thank-you letter to Dana Whitlock`. Press *Inspect* on the letter. Then press *Make it shorter*.
5. **Money (15 s).** Ask `Who still owes Kestrel Bay money?`, then press *Remind Juniper Foods*.
6. **Security (35 s).** Open *Security*. "An email with a zero in place of the letter o asked us to pay a new bank account. It was taken out of the inbox before anyone could act on it." For more drama, press *Send demo emails* twice at the bottom. Six of the seven are caught and the alarm sounds.
7. **Close (10 s).** Open *Events* and *Supply Chain Summit*, then tap any file. "Every email, file and receipt for an event, in one place."

**Show that it is real (needs "Claude writes live"):** ask the viewer for any topic. Create → Letter, type their request, Generate. Or paste their own notes into Create → Minutes. Or open *Summarise any email* in the Inbox and paste any email. Do not paste real private emails in front of an audience.

**Good extras:** Create → Expenses → *Try 3 sample receipts* → Generate. Create → Minutes → *Use sample notes* → Generate. *Simple view*, top right, for people who want only a chat.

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
| Bills and suppliers in the Accountant section | `demo-data/invoices.js` |
| Income, costs and customers behind the financial statements | `demo-data/finance.js` |
| Meetings that are coming up | `DATA.calendar` in `demo-data/records.js` |
| Colours | the e-paper section at the end of `app/styles.css` |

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
- `app/simple.js` – the simple home, the briefing and the answers the app gives by itself
- `app/daily.js` – everyday questions: tasks, payments, bills, sums, dates and "how do I"
- `app/finance.js` – financial statements and graphs
- `app/accountant.js` – the Accountant section
- `app/demo-*.js`, `app/start.js` – the stand-in mailbox, files and assistant
- `app/demo-live-ai.js` – lets Claude do the writing when the page is opened in Claude, and falls back to the script when it is not
- `app/vendor/` – nine free code libraries and two fonts, kept here so the demo works offline. Their licences are listed in `app/vendor/LICENSES.md`
