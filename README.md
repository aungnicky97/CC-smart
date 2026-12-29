# Actual Spend

See where your money went, without a bank login.

**Try it: [actualspend.com](https://actualspend.com)**

Drop in your card statements and get one receipt for all of them. Then get roasted for it, if you want.

This is my first project ever. I built it with the help of AI, and feedback is very welcome.

## What it does

- Puts all your cards into one total
- Sorts purchases into categories like groceries, eating out and travel
- Shows your spending month by month
- Points out recurring bills, big one-time costs and possible double charges
- Lets you update, rename or remove a statement anytime
- Makes a receipt you can share
- Roasts your spending (optional)

There is sample data, so you can look around without using your own.

## How to use it

1. Download a statement from your bank. CSV or Excel is the most exact. PDFs and photos work too.
2. Open [actualspend.com](https://actualspend.com) and choose your file. You can pick several at once.
3. Check the total against your bank.

## Your privacy

- **Your statement stays on your device.** Your browser reads the file. It is never uploaded.
- **No account and no bank login.**
- **Nothing is saved unless you ask.** If you turn on "Remember my spending on this device", a copy is kept in your browser. "Clear everything" removes it.
- **Roasts are optional.** If you ask for one, a category name, its rounded total, the number of purchases and the tone you picked go to Cloudflare AI. Shop names and individual purchases are not sent.
- **Visits are counted with GoatCounter, without cookies.** It counts page views and a few actions, like opening the sample. It never gets your amounts, shop names or file names.

## Good to know

- Banks all format their files differently, so a total can be off. Always compare it with your statement.
- PDFs and photos are harder to read than CSV files, so check those closely.
- Bank account PDFs with a running balance are not supported. Use the CSV instead.
- This is for information only. It is not financial advice.

## Run it yourself

There is nothing to install or build. Download this repo, open a terminal in its folder and run:

```
python3 -m http.server 8000
```

Then open `http://localhost:8000`. AI roasts only work on the live site, so you will see the built-in jokes instead.

## What's in here

| File | What it does |
|---|---|
| `index.html` | The page and most of its styles |
| `opening.css` | Styles for the top bar and the opening |
| `intro.css` | Styles for the demo, statements list and buttons |
| `app.js` | The receipt, charts, categories list and roasts |
| `read.js` | Reads statements, sorts purchases and avoids double counting |
| `pdf.js` | Reads PDF files, loaded only when needed |
| `feedback.js` | The feedback form |
| `roast-config.js` | The address of the roast service |
| `CNAME` | Connects the site to actualspend.com. Don't delete it |
| `robots.txt`, `sitemap.xml` | Help search engines find the site |

Built with plain HTML, CSS and JavaScript. It also uses [PDF.js](https://mozilla.github.io/pdf.js/) for PDFs, [Tesseract.js](https://github.com/naptha/tesseract.js) for photos, [GoatCounter](https://www.goatcounter.com) for visit counts and [Cloudflare Workers AI](https://developers.cloudflare.com/workers-ai/) for roasts.

## Feedback

Found a wrong total, or a shop in the wrong category? Email [support.actualspend@gmail.com](mailto:support.actualspend@gmail.com) with the name of your bank and what the line said.

**Please don't send your statement or account numbers.**
